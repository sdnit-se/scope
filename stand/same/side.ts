import { mkdirSync, writeFileSync, readFileSync } from "node:fs"
import { join } from "node:path"

export const root = join(import.meta.dir, "../..")
export const wait = (ms: number) => new Promise((go) => setTimeout(go, ms))
export const REPORTS = "a-word-for-amazon-that-nobody-guesses"
export const HOME = "http://localhost:8791"
export const SECRET = "a word that keeps nothing secret here"

export interface Program {
  what: string
  up?: string
  window?: boolean
  mail?: (outside: Record<string, string>) => readonly [value: string, secret: string]
  begin(at: Place): Promise<void>
  keep(at: Place): Promise<void>
  again(at: Place): Promise<void>
  wakes?(at: Place): Promise<void>
  key(at: Place, name: string, role: string): Promise<string>
  session?(at: Place, email: string): Promise<string>
  end(at: Place): Promise<void>
}

export interface Place { name: string; folder: string; port: number; env: Record<string, string> }

export interface Got { status: number; head: Record<string, string>; body: unknown; ms: number }
export interface Heard { n: number; at: string; what: string; lines: { name: string; value: string }[]; body: string; base64: boolean; status: number }
export interface Letter { server: string; at: string; from: string; to: string[]; raw: string; sent: string }

const HEADERS = ["content-type", "location", "set-cookie", "content-disposition", "cache-control", "www-authenticate", "allow", "content-security-policy", "x-content-type-options", "etag", "content-range", "accept-ranges", "content-language", "referrer-policy", "vary"]

let ports = 21_000 + (process.pid % 900) * 8
async function free(): Promise<number> {
  for (;;) {
    const port = ports++
    try { Bun.listen({ hostname: "127.0.0.1", port, socket: { data() {} } }).stop(true); return port } catch { }
  }
}

export async function said(command: string[], env: Record<string, string> = {}, input?: string): Promise<string> {
  const child = Bun.spawn(command, { cwd: root, env: { ...process.env, ...env }, stdin: input === undefined ? "ignore" : new Blob([input]), stdout: "pipe", stderr: "pipe" })
  const [out, sorry] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text()])
  if (await child.exited) throw new Error(`${command.slice(0, 3).join(" ")}: ${sorry.slice(-1500)}${out.slice(-500)}`)
  return out.trim()
}

export class Side {
  place!: Place
  control = ""
  outside: Record<string, string> = {}
  heads = new Map<string, Record<string, string>>()
  news = new Set<string>()
  heardAt = 0
  broke = 0
  private stand?: Bun.Subprocess
  private listening?: AbortController
  private asked = 0
  private letters = 0

  constructor(readonly name: string, readonly program: Program, readonly folder: string, readonly tools: { stand: string; clock: string; mover: string }) {}

  async begin() {
    mkdirSync(this.folder, { recursive: true })
    const port = await free()
    this.place = { name: this.name, folder: this.folder, port, env: {} }
    await this.world()
    Object.assign(this.place.env, {
      SCOPE_SECRET: SECRET, SCOPE_ADDRESS: HOME, SCOPE_LISTEN: `127.0.0.1:${port}`, SSL_CERT_FILE: `${this.folder}/../cert.pem`,
      SCOPE_OUTSIDE: `${this.outside.http} ${this.outside.smtp}`.replaceAll("127.0.0.1", "localhost"), LD_PRELOAD: this.tools.mover, CLOCK: this.tools.clock,
    })
    await this.program.begin(this.place)
    await this.ready()
  }

  private async world() {
    const setup = JSON.parse(await Bun.file(join(root, "stand/world.json")).text())
    setup.seed = "same"
    setup.resend.tells = `http://localhost:${this.place.port}/webhooks/messaging/resend`
    writeFileSync(`${this.folder}/world.json`, JSON.stringify(setup))
    this.stand = Bun.spawn([this.tools.stand, `${this.folder}/world.json`], { env: { ...process.env, STAND_CERT: `${this.folder}/../cert.pem`, LD_PRELOAD: this.tools.mover, CLOCK: this.tools.clock }, stdout: "pipe", stderr: Bun.file(`${this.folder}/stand.log`) })
    const first = await (this.stand.stdout as ReadableStream<Uint8Array>).getReader().read()
    this.outside = JSON.parse(new TextDecoder().decode(first.value))
    this.control = this.outside.control
  }

  async ready() {
    for (const since = performance.now(); performance.now() - since < 300_000; await wait(10)) {
      if ((await fetch(`http://127.0.0.1:${this.place.port}/${this.program.up ?? "readyz"}`).catch(() => undefined))?.status === 200) return this.listen()
    }
    throw new Error(`${this.name} did not come up in five minutes. See ${this.folder}/log`)
  }

  async again() {
    this.listening?.abort()
    await Promise.all([this.program.again(this.place), fetch(`${this.control}/over`, { method: "POST" })])
    this.asked = 0; this.letters = 0; this.news.clear()
    await this.ready()
  }

  async keep() { this.listening?.abort(); await this.program.keep(this.place) }

  async wakes() { if (this.program.wakes) { this.listening?.abort(); await this.program.wakes(this.place); await this.ready() } }

  async end() { this.listening?.abort(); this.stand?.kill(); await this.program.end(this.place) }

  listen() {
    this.listening?.abort()
    const head = this.heads.get("scope")
    if (head) this.listening = this.hears(head, (kinds) => { for (const kind of kinds) if (!kind.endsWith(".brief")) this.news.add(kind); this.heardAt = performance.now() })
  }

  hears(head: Record<string, string>, told: (words: string[]) => void): AbortController {
    const says = (text: string) => told(text.trim().split(" ").filter(Boolean)), stop = new AbortController()
    if (this.program.window) {
      const open = (ago: number, tries: number) => {
        const line = new WebSocket(`ws://localhost:${this.place.port}/live?ago=${ago}`, { headers: { ...head, origin: HOME } } as never), ends = () => line.close()
        let since = performance.now(), heard = false, left = false
        const back = () => { if (left) return; left = true; stop.signal.removeEventListener("abort", ends); if (!stop.signal.aborted && tries < 5) setTimeout(() => { if (!stop.signal.aborted) open(Math.round(performance.now() - since), heard ? 0 : tries + 1) }, 10 + tries * 200) }
        line.onmessage = ({ data }) => { heard = true; since = performance.now(); if (data === "bye") { line.close(); back() } else if (data !== "pong") says(String(data)) }
        line.onclose = back
        stop.signal.addEventListener("abort", ends)
      }
      open(0, 0)
      return stop
    }
    void (async () => {
      const line = await fetch(`http://localhost:${this.place.port}/live`, { headers: head, signal: stop.signal })
      const words = line.body!.pipeThrough(new TextDecoderStream()).getReader()
      for (let rest = ""; ; ) {
        const { value, done } = await words.read()
        if (done) return
        rest += value
        const all = rest.split("\n\n"); rest = all.pop()!
        for (const one of all) if (one.startsWith("data: ")) says(one.slice(6))
      }
    })().catch(() => {})
    return stop
  }

  async ask(method: string, path: string, head: Record<string, string> = {}, body?: string | Uint8Array): Promise<Got> {
    const since = performance.now()
    const got = await fetch(`http://localhost:${this.place.port}${path}`, { method, headers: head, body: body as BodyInit | undefined, redirect: "manual" })
    const bytes = new Uint8Array(await got.arrayBuffer()), kept: Record<string, string> = {}
    for (const name of HEADERS) { const value = name === "set-cookie" ? got.headers.getSetCookie().join("\n") : got.headers.get(name); if (value) kept[name] = value }
    let read: unknown
    try { const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); read = /json/.test(kept["content-type"] ?? "") && text ? JSON.parse(text) : text } catch { read = `base64 ${Buffer.from(bytes).toString("base64")}` }
    return { status: got.status, head: kept, body: read, ms: performance.now() - since }
  }

  async do(who: string, call: unknown): Promise<Got> {
    const once = () => this.ask("POST", "/do", { "content-type": "application/json", ...this.heads.get(who) }, JSON.stringify(call))
    let got = await once()
    for (let i = 1; (got.status === 503 || (got.status >= 500 && !got.body)) && i <= 8; i++) { await wait(i * 250); got = await once() }
    if (got.status !== 500 || (got.body as { code?: string }).code !== "broken") return got
    const again = await once()
    if (again.status !== 500) this.broke++
    return again
  }

  async must<T>(who: string, name: string, input: unknown = {}, more: object = {}): Promise<T> {
    const got = await this.do(who, { steps: [{ do: name, with: input }], ...more })
    if (got.status !== 200) throw new Error(`${this.name} refused ${name} to ${who}: ${got.status} ${JSON.stringify(got.body)}`)
    return (got.body as { answers: T[] }).answers[0]
  }

  async tell(path: string, body?: unknown, method = body === undefined ? "GET" : "POST"): Promise<unknown> {
    const got = await fetch(`${this.control}/${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) })
    const text = await got.text()
    if (!got.ok) throw new Error(`The stand of ${this.name} says to ${path}: ${text}`)
    if (path === "amazon/report" && this.program.window) await this.reports(body as { message: string; kind: string; recipient: string })
    return JSON.parse(text)
  }

  private async reports({ message, kind, recipient }: { message: string; kind: string; recipient: string }) {
    const letter = ((await this.tell("letters")) as Letter[]).find((one) => one.id === message), tag = letter?.raw.match(/letter=([0-9a-f-]{36})/i)?.[1], now = new Date(Date.now() + Number(readFileSync(this.tools.clock, "utf8")) * 1000).toISOString()
    if (!tag) throw new Error(`The letter ${message} does not say which one it is`)
    const all: Record<string, [string, object]> = {
      Bounce: ["bounce", { bounceType: "Permanent", bounceSubType: "General", bouncedRecipients: [{ emailAddress: recipient, diagnosticCode: "smtp; 550 5.1.1 user unknown" }], timestamp: now, feedbackId: `f-${message}` }],
      Complaint: ["complaint", { complainedRecipients: [{ emailAddress: recipient }], timestamp: now, feedbackId: `f-${message}` }], Delivery: ["delivery", { timestamp: now, recipients: [recipient] }],
    }
    const [field, detail] = all[kind], event = { eventType: kind, mail: { messageId: message, timestamp: now, destination: [recipient], tags: { letter: [tag] } }, [field]: detail }
    const got = await this.ask("POST", `/webhooks/messaging/amazon/${REPORTS}`, { "content-type": "text/plain; charset=UTF-8" }, JSON.stringify({ Type: "Notification", MessageId: crypto.randomUUID(), Message: JSON.stringify(event) }))
    if (got.status !== 200) throw new Error(`The new one takes no report: ${got.status} ${JSON.stringify(got.body)}`)
  }

  async went(): Promise<{ asked: Heard[]; letters: Letter[] }> {
    const [asked, letters] = (await Promise.all([this.tell(`asked?after=${this.asked}`), this.tell("letters")])) as [Heard[], Letter[]]
    for (const one of asked) this.asked = Math.max(this.asked, one.n)
    const fresh = letters.slice(this.letters)
    this.letters = letters.length
    return { asked, letters: fresh }
  }

  async signsIn(who: string, email: string, back = "/", more: Record<string, string> = {}): Promise<Got> {
    const jar: Record<string, string> = {}, head = () => ({ cookie: Object.entries(jar).map(([name, value]) => `${name}=${value}`).join("; "), "user-agent": "Same", ...more })
    const takes = (got: Got) => { for (const one of (got.head["set-cookie"] ?? "").split("\n")) { const [, name, value] = one.match(/^([^=]+)=([^;]*)/) ?? []; if (name && value) jar[name] = value; else if (name) delete jar[name] } }
    const begun = await this.ask("GET", `/auth/google?back=${encodeURIComponent(back)}`, head()); takes(begun)
    const google = begun.head.location?.replace("/auth?", "/choose?")
    if (!google?.startsWith("http")) return begun
    const chosen = await fetch(`${google}&${email === "nobody" ? "cancel=1" : `account=${encodeURIComponent(email)}`}`, { redirect: "manual" }), to = chosen.headers.get("location")
    if (!to) return { status: chosen.status, head: {}, body: await chosen.text(), ms: 0 }
    const met = await this.ask("GET", to.slice(HOME.length), head()); takes(met)
    if (jar["twenty-session"]) this.heads.set(who, { cookie: `twenty-session=${jar["twenty-session"]}`, origin: HOME })
    if (jar["scope-way"]) this.heads.set(`${who} on the way`, { cookie: `scope-way=${jar["scope-way"]}`, origin: HOME })
    return met
  }

  enters(who: string, got: Got) { const [, token] = (got.head["set-cookie"] ?? "").match(/twenty-session=([^;]+)/) ?? []; if (token) this.heads.set(who, { cookie: `twenty-session=${token}`, origin: HOME }) }
}
