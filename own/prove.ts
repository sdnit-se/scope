#!/usr/bin/env bun
// A server of one's own, tried from outside: ended at any moment, attacked, flooded, and copied while people work. Each part has a server and a
// file of its own, and all go side by side.
//
//     own/prove.ts            all of it, in half a minute
//     own/prove.ts killing    the parts that have this in their name
import { Database } from "bun:sqlite"
import { mkdtempSync, rmSync } from "node:fs"
import { connect as line } from "node:net"
import { tmpdir } from "node:os"
import { connect, Refused, type Id } from "../server/client/scope.ts"

const root = `${import.meta.dir}/..`, here = mkdtempSync(`${tmpdir()}/own-`), scope = `${here}/scope`, only = process.argv[2] ?? ""
const HOME = "https://crm.example.test", SECRET = "a sealing word that is long enough to be one"
const wait = (ms: number) => new Promise((go) => setTimeout(go, ms)), id = () => crypto.randomUUID() as Id
const until = async (holds: () => Promise<boolean> | boolean, ms = 15_000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(20)) if (await holds()) return true; return false }
const some = <T>(all: T[]) => all[Math.floor(Math.random() * all.length)]

let failed = 0
const is = (what: string, holds: boolean, more: unknown = "") => { if (!holds) failed++; console.log(holds ? "ok  " : "FAIL", what, typeof more === "string" ? more : JSON.stringify(more)) }

let ports = 20_000 + Math.floor(Math.random() * 9_000)
const free = () => { for (;;) { const port = ports++; try { Bun.listen({ hostname: "127.0.0.1", port, socket: { data() {} } }).stop(true); return port } catch { /* somebody has it */ } } }

/** One Scope, with its file in a folder of its own. */
class Own {
  readonly folder = mkdtempSync(`${here}/one-`)
  readonly port = free()
  readonly base = `http://127.0.0.1:${this.port}`
  child?: Bun.Subprocess
  constructor(readonly file = `${this.folder}/scope.db`) {}

  env(more: Record<string, string> = {}) { return { ...process.env, SCOPE_DATABASE: this.file, SCOPE_SECRET: SECRET, SCOPE_ADDRESS: HOME, SCOPE_OUTSIDE: "nowhere", SCOPE_LISTEN: `127.0.0.1:${this.port}`, ...more } }
  start(more: Record<string, string> = {}) { return (this.child = Bun.spawn([scope, "serve"], { env: this.env(more), stdout: "ignore", stderr: Bun.file(`${this.folder}/log`) })) }
  async up(more: Record<string, string> = {}) { this.start(more); if (!(await until(() => this.ready()))) throw new Error(`it does not start: ${await this.log()}`); return this }
  ready() { return fetch(`${this.base}/readyz`, { signal: AbortSignal.timeout(2_000) }).then((r) => r.ok, () => false) }
  async end(signal: NodeJS.Signals = "SIGTERM") { this.child!.kill(signal); await this.child!.exited; return this.child!.exitCode }
  log() { return Bun.file(`${this.folder}/log`).text() }
  /** What `scope` says when it is told to do this, beside the server. */
  async says(words: string[], comes = "", more: Record<string, string> = {}) { const it = Bun.spawn([scope, ...words], { env: this.env(more), stdin: new Blob([comes]), stdout: "pipe", stderr: "pipe" }), [out, sorry] = await Promise.all([new Response(it.stdout).text(), new Response(it.stderr).text()]); return { code: await it.exited, said: out.trim(), sorry } }
  async key(name = "owner", role = "owner") { return (await this.says(["key", name, role])).said }
  /** Looks for itself, past the server. */
  sql(text: string, ...values: any[]) { const it = new Database(this.file, { readonly: true }); it.run("PRAGMA busy_timeout = 5000"); try { return it.query(text).values(...values) as any[][] } finally { it.close() } }
  async memory() { return Number((await Bun.file(`/proc/${this.child!.pid}/status`).text()).match(/VmRSS:\s+(\d+)/)![1]) / 1024 }
}
const company = async (more: Record<string, string> = {}) => { const it = await new Own().up(more), token = await it.key(); return { it, token, owner: connect(it.base, token), seller: await it.key("seller", "seller") } }

/** One call with no second try, and how long it took. */
async function call(base: string, token: string, steps: unknown[], more = {}) {
  const start = performance.now(), got = await fetch(`${base}/do`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ steps, ...more }) }).then(async (r) => ({ status: r.status, text: await r.text() }), (e) => ({ status: 0, text: String(e) }))
  return { ...got, ms: performance.now() - start }
}
const task = (title: string) => ({ do: "change", with: { changes: [{ kind: "task", id: id(), make: true, set: { title } }] } })

/** Callers who each make three tasks a call, until they are told to stop. */
function crowd(it: Own, token: string, how = 8) {
  const answered: string[] = [], refused: Record<string, number> = {}
  let going = true
  const all = Promise.all(Array.from({ length: how }, async () => {
    const s = connect(it.base, token)
    while (going) {
      const one = id()
      await s.change([0, 1, 2].map((n) => ({ kind: "task" as const, id: id(), make: true, set: { title: `${one} ${n}` } })), { id: one }).then(() => answered.push(one), async (e) => {
        const why = e instanceof Refused ? e.refusal.sentence : String(e); refused[why] = (refused[why] ?? 0) + 1; await wait(20)
      })
    }
  }))
  const busy = () => until(() => answered.length > 60, 20_000)
  return {
    busy,
    async stop() { await busy(); going = false; await all },
    /** Nothing that was answered is missing, and nothing is half there or there twice. */
    check(what: string, most = Infinity) {
      const there = new Map(it.sql("SELECT substr(title, 1, 36), count(*) FROM task GROUP BY 1").map(([one, n]) => [one, n])), no = Object.values(refused).reduce((a, b) => a + b, 0)
      const missing = answered.filter((one) => there.get(one) !== 3).length, half = [...there.values()].filter((n) => n !== 3).length
      is(what, answered.length > 20 && !missing && !half && no <= most, `${answered.length} answered, ${no} refused, ${missing} missing, ${half} half there${no ? ` ${JSON.stringify(refused)}` : ""}`)
    },
  }
}

const parts: Record<string, () => Promise<void>> = {
  async "starting"() {
    let came = 0
    for (let i = 0; i < 12; i++) {
      const cut = new Own(); cut.start(); await wait(5 + Math.random() * 400); await cut.end("SIGKILL")
      await cut.up(); if ((await call(cut.base, await cut.key(), [{ do: "me" }])).status === 200) came++; await cut.end()
    }
    is("a first start that is killed at a random moment does not stand in the way of the second", came === 12, `${came} of 12`)
    const one = new Own(), wrong = async (more: Record<string, string>) => { const code = await Promise.race([one.start(more).exited, wait(5_000)]); one.child!.kill("SIGKILL"); return { code, said: await one.log() } }
    const short = await wrong({ SCOPE_SECRET: "too short" }), unsaid = await wrong({ SCOPE_OUTSIDE: "somewhere" }), taken = await wrong({ SCOPE_LISTEN: "nowhere at all" })
    is("a wrong setting stops the start with its name, and a secret is never said", short.code === 1 && short.said.includes("SCOPE_SECRET must be") && !short.said.includes("too short") && unsaid.code === 1 && unsaid.said.includes("SCOPE_OUTSIDE") && taken.code === 1 && taken.said.includes("SCOPE_LISTEN"), [short.code, unsaid.code, taken.code])
    await one.up({ SCOPE_REVISION: "of a trial" }); const token = await one.key()
    is("it says which version it is", (await fetch(`${one.base}/version`).then((r) => r.json())).revision === "of a trial")
    const again = Bun.spawn([scope, "serve"], { env: one.env({ SCOPE_LISTEN: `127.0.0.1:${free()}` }), stderr: "pipe" }), ended = await Promise.race([again.exited, wait(3_000)]); again.kill("SIGKILL")
    is("a second server on the same file does not start, or each letter would go twice", ended === 1 && (await call(one.base, token, [{ do: "me" }])).status === 200, await new Response(again.stderr).text())
    is("asked to stop, it leaves with 0", (await one.end()) === 0)
  },

  async "letting somebody in"() {
    const it = await new Own().up(), link = async (who: string) => (await it.says(["link", who])).said, comes = async (to: string) => { const got = await fetch(to.replace(HOME, it.base), { redirect: "manual" }); return { status: got.status, to: got.headers.get("location"), cookie: got.headers.get("set-cookie") ?? "", said: await got.text() } }
    const me = async (cookie: string) => { const got = await fetch(`${it.base}/do`, { method: "POST", headers: { cookie: cookie.split(";")[0], "content-type": "application/json", origin: HOME }, body: '{"steps":[{"do":"me"}]}' }); return got.ok ? (await got.json()).answers[0].roles.join() : `${got.status}` }
    const first = await link("kim@example.test"), kim = await comes(first)
    is("the first who comes by a link owns the new company", first.startsWith(`${HOME}/in?`) && kim.status === 303 && kim.to === "/" && /^__Host-twenty-session=.*HttpOnly.*Secure/.test(kim.cookie) && (await me(kim.cookie)) === "owner")
    const bo = await comes(await link("bo@example.test"))
    is("after that a link is for whoever works there", bo.status === 404 && !bo.cookie && bo.said.includes("Nobody who works here"), bo.said)
    const bent = [first.replace("kim", "tim"), first.replace(/until=\d+/, `until=${Date.now() + 9e9}`), first.replace(/proof=\w{4}/, "proof=0000"), `${HOME}/in`, first.replace(/until=\d+/, "until=1")]
    const all = await Promise.all(bent.map(comes))
    is("one that somebody has changed holds no longer", all.every((one) => one.status === 403 && !one.cookie), all.map((one) => one.status)); await it.end()
  },

  async "the client"() {
    const { it, token, owner } = await company(), [deal, acme] = [id(), id()], other = connect(it.base, await it.key("other")), waits: number[] = []
    await owner.change([{ kind: "company", id: acme, make: true, set: { name: "Acme" } }, { kind: "deal", id: deal, make: true, set: { name: "First", company: acme } }])
    let shown: any, at = 0
    const listens = () => owner.watch(() => owner.find("deal", { fields: ["name", "company"] }), (now) => { shown = now; at = performance.now() })
    // Each on a page that has just opened, since one that hears of twenty in a row gathers them.
    for (let i = 0; i < 20; i++) {
      shown = undefined; const stop = listens()
      await until(() => !!shown); await wait(i ? 30 : 300)
      const start = performance.now(); await other.set("deal", deal, { name: `Heard ${i}` })
      await until(() => shown.rows[0].name === `Heard ${i}`, 3_000); waits.push(at - start); stop()
    }
    waits.sort((a, b) => a - b)
    is("a colleague's list shows a change", waits[19] < 1_000, `middle ${waits[10].toFixed(0)} ms, slowest ${waits[19].toFixed(0)} ms after the press`)
    shown = undefined; const stop = listens(); await until(() => !!shown)
    await other.set("company", acme, { name: "Acme AB" })
    is("and the new name of what it links to", await until(() => shown.rows[0].company?.name === "Acme AB", 3_000)); stop()
    // A session belongs to a colleague, which a key does not.
    const mia = id(); await owner.change([{ kind: "member", id: mia, make: true, set: { given: "Mia", email: "mia@example.test" } }, { kind: "holds", id: id(), make: true, set: { member: mia, role: "owner" } }])
    const session = (await it.says(["in", "mia@example.test"])).said, cookie = `__Host-twenty-session=${session}`
    const as = (origin: string) => fetch(`${it.base}/do`, { method: "POST", headers: { cookie, "content-type": "application/json", origin }, body: '{"steps":[{"do":"me"}]}' }).then((r) => r.status)
    is("a session counts on our own pages only", (await as("https://evil.test")) === 403 && (await as(HOME)) === 200)
    const open = (headers: Record<string, string>) => { const page = { heard: "", over: 0 }, window = new WebSocket(`${it.base.replace("http", "ws")}/live`, { headers } as never); window.onmessage = ({ data }) => { page.heard += data }; window.onclose = () => { page.over = Date.now() }; return page }
    const [hers, ours, strange] = [open({ cookie, origin: HOME }), open({ authorization: `Bearer ${token}` }), open({ cookie, origin: "https://evil.test" })]
    await until(() => !!strange.over); await wait(200)
    await owner.set("deal", deal, { name: "Both hear" })
    is("a page that is open hears of what happens, and one of another site is not let in", await until(() => hers.heard.includes("deal") && ours.heard.includes("deal"), 3_000) && !!strange.over && !strange.heard)
    await owner.act("member.leave", { member: mia } as any).catch(() => owner.set("member", mia, { left_at: new Date().toISOString() } as any))
    is("it is hung up on when its colleague leaves, and lets nobody in after that", await until(() => !!hers.over, 3_000) && (await as(HOME)) === 401)
    const last = open({ authorization: `Bearer ${token}` }); await wait(200); const asked = Date.now(); await it.end()
    is("a page that is open does not hold up the end of the server", Date.now() - asked < 5_000 && await until(() => !!last.over, 1_000), `${Date.now() - asked} ms`)
  },

  async "many who write in the same fields"() {
    const { it, token } = await company(), deals = [id(), id(), id()], people = Array.from({ length: 6 }, () => connect(it.base, token)), added = Object.fromEntries(deals.map((one) => [one, 0]))
    await people[0].change(deals.map((one) => ({ kind: "deal", id: one, make: true, set: { name: "Everybody's", place: 0 } })))
    let going = true, moved = 0
    const all = people.map(async (me) => {
      while (going) {
        const deal = some(deals), one = id(), saw = (await me.find("deal", { fields: ["place"], where: { field: "id", is: deal } })).rows[0].place as unknown as number
        // Sometimes twice at once.
        const add = () => me.set("deal", deal, { place: saw + 1 } as any, { place: saw } as any, { id: one }).then(() => "done", (e) => (e as Refused).refusal?.code)
        const said = await Promise.all(Math.random() < 0.3 ? [add(), add()] : [add()])
        if (said.includes("done")) added[deal]++; else moved++
      }
    })
    await wait(3_000); going = false; await Promise.all(all)
    const there = it.sql("SELECT r.uid, d.place, (SELECT count(*) FROM change c WHERE c.record = r.id) FROM deal d JOIN record r ON r.id = d.id")
    is("nobody writes over what they have not seen, and each change is done once", there.every(([one, place, lines]) => place === added[one] && lines === added[one]) && moved > 0, `${Object.values(added).join(" + ")} changes, ${moved} times somebody else was first`)
    await it.end()
  },

  async "what stands on the screens"() {
    const { it, token, owner: me } = await company(), companies = Array.from({ length: 6 }, id), people = Array.from({ length: 12 }, id)
    await me.change(companies.map((one, n) => ({ kind: "company", id: one, make: true, set: { name: `Company ${n}` } })))
    await me.change(people.map((one, n) => ({ kind: "person", id: one, make: true, set: { given: "Person", family: `${n}`, company: some(companies) } })))
    const asks: [string, any][] = [
      ["find", { kind: "person", fields: ["name", "company", "responsible", "latest"], order: ["company", "name"] }], ["find", { kind: "company", fields: ["name", "people", "sort"], where: { field: "sort", is: ["public", "telecom"] } }],
      ["find", { kind: "person", fields: ["name"], where: { field: "company.sort", not: "public" } }], ["find", { kind: "company", fields: ["name"], trashed: true }],
      ["total", { kind: "person", by: "company" }], ["total", { kind: "person", by: "company.sort" }], ["total", { kind: "company", by: "sort", figures: [{ works: "filled", field: "city" }] }], ...companies.map((record): [string, any] => ["timeline", { record }]),
    ]
    // Each on a page of its own, as different people have them.
    const shown = asks.map(() => undefined as any), pages = asks.map(() => connect(it.base, token))
    const stops = asks.map(([does, input], n) => pages[n].watch(() => pages[n].act(does as any, input).then(({ answer }) => answer as any), (answer) => { shown[n] = answer }))
    let going = true, done = 0
    const busy = Promise.all(Array.from({ length: 4 }, async () => {
      while (going) await me.change([some<any>([
        { kind: "company", id: some(companies), set: { sort: some(["public", "private", null]), city: some(["Lund", null]) } }, { kind: "company", id: some(companies), trash: Math.random() < 0.4 }, { kind: "person", id: some(people), set: { company: some(companies) } },
        { kind: "company", id: some(companies), set: { name: `Company ${id().slice(0, 4)}` } }, { kind: "person", id: some(people), set: { given: id().slice(0, 4) } },
      ])]).then(() => done++, () => wait(20))
    }))
    for (let i = 0; i < 3; i++) { await wait(1_200); await it.end("SIGKILL"); await wait(300); await it.up() }
    await until(() => done > 15, 20_000); going = false; await busy
    let left: string[] = []
    const same = async () => { left = []; for (const [n, [does, input]] of asks.entries()) if (JSON.stringify((await me.act(does as any, input)).answer) !== JSON.stringify(shown[n])) left.push(`${does} ${JSON.stringify(input)}`); return !left.length }
    is("after the server was killed three times, every open page shows what is so", await until(same, 20_000) && done > 15, `${done} changes, ${asks.length} open questions ${left.join("; ")}`)
    stops.forEach((stop) => stop()); await it.end()
  },

  async "killing it"() {
    const { it, token } = await company(), many = crowd(it, token)
    for (let i = 0; i < 6; i++) { await wait(200 + Math.random() * 400); await it.end("SIGKILL"); await it.up() }
    await many.stop(); many.check("killed six times, what was answered is there, and nothing is half there")
    const more = crowd(it, token); await more.busy(); const code = await it.end(); await it.up(); await more.stop()
    is("asked to stop, it finishes what is in hand and leaves with 0", code === 0, `it left with ${code}`)
    more.check("and nothing that it answered is missing")
    is("the file is whole", it.sql("PRAGMA integrity_check")[0][0] === "ok" && it.sql("PRAGMA foreign_key_check").length === 0); await it.end()
  },

  async "hostile input"() {
    const { it, token, owner } = await company(), headers = { authorization: `Bearer ${token}`, "content-type": "application/json" }, one = id()
    await owner.make("task", { title: "Innocent" }, one)
    const calm = (async () => { let ok = 0; for (let i = 0; i < 100; i++) { await owner.find("task", { fields: ["title"] }).then(() => ok++, () => {}); await wait(20) } return ok })()
    const does = (name: string, input: string) => `{"steps":[{"do":"${name}","with":${input}}]}`, change = (set: string, kind = "task", which: string = one, make = false) => does("change", `{"changes":[{"kind":"${kind}","id":"${which}","make":${make},"set":${set}}]}`)
    const bodies = [
      "", "null", "[]", "{", '{"steps":null}', '{"steps":[{"do":1}]}', `{"steps":${"[".repeat(100_000)}`, does("find", '{"all":['.repeat(20_000)),
      does("find", '{"kind":"task","where":{"field":"title","has":"\\u0000"}}'), does("find", '{"kind":"task\\" UNION SELECT","fields":["a"]}'), does("find", '{"kind":"task","fields":["title; DROP TABLE task"]}'),
      does("find", `{"kind":"task","where":{"field":"title","is":"'; DROP TABLE task; --"}}`), does("find", '{"kind":"task","limit":18446744073709551615}'), does("find", '{"kind":"task","limit":-1}'),
      does("find", '{"kind":"task","where":{"field":"due","from":"99999999999d"}}'), does("find", `{"kind":"task","after":"${id()}","order":["-title","title","-due"]}`), does("find", '{"kind":"deal","where":{"field":"chance","is":1e999}}'),
      does("find", `{"kind":"task","where":${'{"all":['.repeat(400)}{"field":"title","is":"x"}${"]}".repeat(400)}}`), does("search", `{"words":"${"a & | ! ( ) :* ".repeat(500)}"}`), does("search", '{"words":"\\" OR * NEAR( ^ \'"}'), does("undo", `{"call":"${id()}"}`),
      change('{"chance":1e99999}', "deal", id(), true), change(`{"chance":${"9".repeat(5_000)}}`, "deal", id(), true), change(`{"id":"${id()}"}`), change('{"made_at":"2020-01-01T00:00:00Z"}'), change('{"trashed_at":null}'),
      change(`{"title":"${"x".repeat(20_000)}"}`), change('{"kind":"x"}', "record"), change('{"steps":"x"}', "job"), change("[]"), change('{"title":{"$gt":""}}'), change('{"title":"\\ud800"}', "task", id(), true),
      '{"steps":[{"do":"calls.tidy"}]}', '{"steps":[{"do":"letter.send","with":{"letter":"x"}}]}', "ÿþ".repeat(100),
    ]
    const codes = await Promise.all(bodies.map((body) => fetch(`${it.base}/do`, { method: "POST", headers, body }).then(async (r) => ({ status: r.status, said: (await r.text()).slice(0, 80) }), (e) => ({ status: 0, said: String(e) }))))
    const faults = codes.map((c, i) => ({ ...c, body: bodies[i].slice(0, 90) })).filter((c) => c.status === 0 || c.status >= 500)
    is(`${bodies.length} calls that no screen would send get an answer and not a fault`, !faults.length, faults.length ? faults : "")
    const raw = (text: string, hold = 1_500) => new Promise<string>((done) => { let got = ""; const s = line(it.port, "127.0.0.1", () => { s.write(text); setTimeout(() => { s.destroy(); done(got) }, hold) }); s.on("data", (d) => { got += d }); s.on("close", () => done(got)); s.on("error", () => done(got)) })
    const lines = await Promise.all([
      "GET / HTTP/9.9\r\n\r\n", "\0\0\0\0", "POST /do HTTP/1.1\r\nHost: x\r\nContent-Length: -5\r\n\r\n", "POST /do HTTP/1.1\r\nHost: x\r\nContent-Length: 5\r\nTransfer-Encoding: chunked\r\n\r\n0\r\n\r\n", `GET /${"a".repeat(20_000)} HTTP/1.1\r\nHost: x\r\n\r\n`,
      `GET / HTTP/1.1\r\nHost: x\r\n${Array.from({ length: 200 }, (_, i) => `x-${i}: y\r\n`).join("")}\r\n`, "GET /../../etc/passwd HTTP/1.1\r\nHost: x\r\n\r\n", "GET /%2e%2e/%2e%2e/etc/passwd HTTP/1.1\r\nHost: x\r\n\r\n", "GET /assets/%2e%2e/%2e%2e/etc/passwd HTTP/1.1\r\nHost: x\r\n\r\n", "POST /do HTTP/1.1\r\nHost: x\r\nContent-Length: 99999999999\r\n\r\n",
    ].map((text) => raw(text)))
    is("broken HTTP is refused", lines.every((l) => l === "" || /^HTTP\/1\.1 (4|5)\d\d/.test(l)) && !lines.join("").includes("root:"), lines.map((l) => l.slice(9, 12) || "-").join(" "))
    // What stands before Scope says to it by lines that begin with x-scope-, and nobody else may.
    const forged = await fetch(`${it.base}/command`, { method: "POST", headers: { "x-scope-secret": "a guess" }, body: '["key","thief","owner"]' })
    is("nobody makes themselves a key by guessing", forged.status >= 400 && !(await forged.text()).includes("scope_"), `${forged.status}`)
    const slow = Array.from({ length: 200 }, () => raw("POST /do HTTP/1.1\r\nHost: x\r\nContent-Length: 1000\r\n\r\n{", 7_000)); await wait(500)
    is("two hundred strangers who stop in the middle keep nobody out", await owner.act("me", {}).then(() => true, () => false)); await Promise.all(slow)
    is("a colleague worked on all the while", (await calm) === 100)
    is("nothing was changed, the server never stopped, and the log holds no key", it.sql("SELECT title FROM task WHERE title = 'Innocent'").length === 1 && it.child!.exitCode === null && !(await it.log()).includes(token)); await it.end()
  },

  async "nobody shuts the others out"() {
    const { it, owner, seller } = await company(), tove = await it.key("Tove", "seller")
    for (let i = 0; i < 6; i++) await owner.change(Array.from({ length: 500 }, (_, n) => ({ kind: "note", id: id(), make: true, set: { heading: `n${i * 500 + n}`, body: "lorem ipsum ".repeat(100) } } as any)))
    const saving = async (ms: number) => { const took: number[] = []; let no = 0; for (const end = Date.now() + ms; Date.now() < end; await wait(50)) { const one = await call(it.base, seller, [task("x")]); one.status === 200 ? took.push(one.ms) : no++ } took.sort((a, b) => a - b); return { no, good: took.length, said: `${took.length} saved, ${no} refused, middle ${took[took.length >> 1]?.toFixed(0)} ms, slowest ${took.at(-1)?.toFixed(0)} ms` } }
    let going = true
    const flood = (many: number, work: () => Promise<unknown>) => { going = true; return Promise.all(Array.from({ length: many }, async () => { while (going) await work().catch(() => wait(50)) })) }
    const quiet = await saving(1_500), strangers = flood(60, () => fetch(`${it.base}/do`, { method: "POST", headers: { authorization: "Bearer scope_nobody" }, body: "{}" }).then((r) => r.arrayBuffer())); await wait(300)
    const meanwhile = await saving(4_000); going = false; await strangers
    is("60 strangers who knock all the time refuse nobody a save", !meanwhile.no && meanwhile.good > 15, `${meanwhile.said}; when it was quiet: ${quiet.said}`)
    const heavy = { any: Array.from({ length: 5 }, (_, i) => ({ field: "body", has: `zz${i}` })) }, asking = flood(4, () => call(it.base, tove, [{ do: "find", with: { kind: "note", fields: ["heading"], where: heavy } }])); await wait(500)
    const beside = await saving(5_000); going = false; await asking
    is("nor does one key that reads all that is written, four times at once", !beside.no && beside.good >= 3, beside.said); await it.end()
  },

  async "large answers and slow readers"() {
    const { it, owner, seller, token } = await company()
    for (let i = 0; i < 20; i++) await owner.make("note", { heading: `large ${i}`, body: "x".repeat(1_000_000) } as any)
    const large = (limit: number) => ({ do: "find", with: { kind: "note", fields: ["body"], order: ["-made_at"], limit } }), whole = await call(it.base, token, [large(7)]), over = [await call(it.base, token, [large(9)]), await call(it.base, token, [large(18)])]
    is("an answer of 7 MB comes whole, and a larger one is refused with a sentence", whole.status === 200 && JSON.parse(whole.text).answers[0].rows.length === 7 && over.every((one) => one.status === 400 && one.text.includes("Ask for fewer")), over.map((one) => `${one.status} ${one.text.slice(0, 120)}`))
    const body = JSON.stringify({ steps: [large(5)] }), before = await it.memory()
    const slow = Array.from({ length: 40 }, () => { const s = line(it.port, "127.0.0.1", () => s.write(`POST /do HTTP/1.1\r\nHost: x\r\nAuthorization: Bearer ${token}\r\nContent-Type: application/json\r\nContent-Length: ${body.length}\r\n\r\n${body}`)); s.on("error", () => {}); s.pause(); return s })
    let most = 0, small = 0
    for (let i = 0; i < 30; i++) { most = Math.max(most, await it.memory()); if ((await call(it.base, seller, [{ do: "me" }])).status === 200) small++; await wait(200) }
    slow.forEach((s) => s.destroy())
    is("forty readers who do not read keep nobody else waiting", most < 500 && small === 30 && it.child!.exitCode === null, `${before.toFixed(0)} MB before, ${most.toFixed(0)} MB at most, ${small} of 30 answered`); await it.end()
  },

  async "a large file in and out"() {
    const { it, token, owner, seller } = await company({ SCOPE_OUTSIDE: "" }), PART = 1_048_576, size = 80 * PART + 17, on = id(), file = id(), headers = { authorization: `Bearer ${seller}` }, sven = connect(it.base, seller)
    const bytes = (n: number) => new Uint8Array(Math.min(PART, size - n * PART)).fill((n % 251) + 1), before = await it.memory()
    await sven.make("company", { name: "Fjäll" }, on); await sven.make("file", { name: "film.bin" } as any, file)
    let most = 0, slowest = 0, busy = true, next = 0, bad = 0
    const others = (async () => { while (busy) { const one = await call(it.base, token, [task("x")]); slowest = Math.max(slowest, one.status === 200 ? one.ms : 1e6); most = Math.max(most, await it.memory()); await wait(50) } })()
    await Promise.all([0, 1, 2].map(async () => { while (next * PART < size) { const n = next++; if (!(await fetch(`${it.base}/file/${file}/${n}`, { method: "POST", headers, body: bytes(n) })).ok) bad++ } }))
    await sven.act("file.done", { id: file, on, size, picture: false } as any)
    const hash = new Bun.CryptoHasher("sha256"), same = new Bun.CryptoHasher("sha256")
    for await (const part of (await fetch(`${it.base}/file/${file}`, { headers })).body!) hash.update(part)
    for (let n = 0; n * PART < size; n++) same.update(bytes(n))
    busy = false; await others
    is("80 MB come in and go out the same while others save, and the server keeps little of them", !bad && hash.digest("hex") === same.digest("hex") && most < before + 120 && slowest < 2_000, `slowest save ${slowest.toFixed(0)} ms, ${before.toFixed(0)} MB before and ${most.toFixed(0)} MB at most`)
    const piece = await fetch(`${it.base}/file/${file}`, { headers: { ...headers, range: `bytes=${PART - 2}-${3 * PART}` } }), got = new Uint8Array(await piece.arrayBuffer())
    is("a player gets the piece it asks for", piece.status === 206 && got.length === 2 * PART + 3 && got[0] === 1 && got[2] === 2 && piece.headers.get("content-range") === `bytes ${PART - 2}-${3 * PART}/${size}`)
    const top = await fetch(`${it.base}/file/${file}`, { method: "HEAD", headers })
    is("and whoever asks for the head alone hears how much there is", top.headers.get("content-length") === String(size) && top.headers.get("accept-ranges") === "bytes")
    const last = await fetch(`${it.base}/file/${file}`, { headers: { ...headers, range: `bytes=0-${24 * PART - 1}` } }), stopping = wait(100).then(() => it.end())
    let came = 0; for await (const one of last.body!) { came += one.length; await wait(1) }
    is("what has begun goes out whole when the server is asked to stop", came === 24 * PART && (await stopping) === 0, `${came} of ${24 * PART} bytes`)
    await it.up({ SCOPE_OUTSIDE: "" }); await owner.act("erase", { id: on } as any)
    const there = async () => (await fetch(`${it.base}/file/${file}`, { headers })).status, parts = () => [...new Bun.Glob("**/*").scanSync(`${it.file}-files`)].length
    is("it is gone with its record", (await there()) === 404 && await until(() => !parts()), `${await there()}, ${parts()} parts are left ${JSON.stringify(it.sql("SELECT does, due, trouble FROM job WHERE every IS NULL"))}`); await it.end()
  },

  async "a whole copy on another machine"() {
    const { it, token, owner } = await company({ SCOPE_COPIES: "", SCOPE_OUTSIDE: "" }), on = id(), file = id(), headers = { authorization: `Bearer ${token}` }, copies = `${it.folder}/copies`, sent = "what somebody has sent"
    await it.end(); await it.up({ SCOPE_COPIES: copies, SCOPE_OUTSIDE: "" })
    await owner.make("company", { name: "Fjäll" }, on); await owner.make("file", { name: "a.txt" } as any, file)
    await fetch(`${it.base}/file/${file}/0`, { method: "POST", headers, body: sent }); await owner.act("file.done", { id: file, on, size: sent.length, picture: false } as any)
    const made = await it.says(["copy"], "", { SCOPE_COPIES: copies }); await wait(1_100) // Each is called after its second.
    const again = await it.says(["copy"], "", { SCOPE_COPIES: copies })
    is("a copy is made at once, as often as somebody likes", made.code === 0 && again.code === 0 && made.said !== again.said, `${made.said} ${again.said} ${made.sorry}`)
    // A file that comes after that copy and is erased again, but not before another copy has it.
    const later = id(); await owner.make("file", { name: "b.txt" } as any, later); await fetch(`${it.base}/file/${later}/0`, { method: "POST", headers, body: "erased since" })
    await owner.act("file.done", { id: later, on, size: 12, picture: false } as any); await wait(1_100); await it.says(["copy"], "", { SCOPE_COPIES: copies }); await owner.act("erase", { id: later } as any)
    const gone = (await it.says(["erased"])).said
    // The first copy is put back for a trial, by this same program, and that has to leave nothing beside the copies.
    const lies = () => [...new Bun.Glob("*").scanSync({ cwd: copies, onlyFiles: false })].filter((one) => !["db", "files", "gone"].includes(one))
    const tried = () => it.sql("SELECT count(*) FROM copy WHERE tried IS NOT NULL")[0][0] > 0
    is("the trial of a copy leaves nothing behind", await until(tried) && !lies().length, lies().join())
    await it.end(); const other = new Own(), there = { SCOPE_COPIES: copies, SCOPE_OUTSIDE: "" }, put = await other.says(["put-back", again.said], "", there), files = await other.says(["files-back"], gone, there); await other.up({ SCOPE_COPIES: copies, SCOPE_OUTSIDE: "" })
    const theirs = await other.key(), got = await fetch(`${other.base}/file/${file}`, { headers: { authorization: `Bearer ${theirs}` } })
    is("with the word and the copies alone another machine has the company with its files, but for what was erased since", put.code === 0 && files.said === "1" && (await connect(other.base, theirs).find("company", { fields: ["name"] })).rows[0]?.name === "Fjäll" && got.status === 200 && (await got.text()) === sent, `${files.said} files ${put.sorry}`.slice(-200))
    rmSync(`${other.file}-files`, { recursive: true }); is("a file that is lost is not there, and the line does not break", (await fetch(`${other.base}/file/${file}`, { headers: { authorization: `Bearer ${theirs}` } })).status === 404); await other.end()
  },

  async "a copy"() {
    const { it, owner, token } = await company(), many = crowd(it, token, 3)
    await owner.change(Array.from({ length: 50 }, (_, i) => ({ kind: "person", id: id(), make: true, set: { given: "Person", family: `${i}`, email: `p${i}@example.test` } } as any)))
    await many.busy(); const other = new Own(), done = await it.says(["copy", other.file]); await many.stop(); many.check("nobody who works notices that a copy is made", 0)
    await other.up(); const restored = connect(other.base, await other.key()), people = async (s: typeof owner) => ((await s.act("total", { kind: "person" } as any)).answer as any).groups[0].count
    is("a copy that was made meanwhile is a whole Scope, beside the first", done.code === 0 && (await people(restored)) === 50 && other.sql("PRAGMA integrity_check")[0][0] === "ok", done.sorry)
    // Since then somebody has asked to be forgotten. Its list of ids is applied to the copy before anybody comes in.
    const { rows: [gone] } = await owner.find("person", { fields: ["name"], where: { field: "email", is: "p7@example.test" } }); await owner.act("erase", { id: gone.id } as any)
    const list = (await it.says(["erased"])).said; await other.end(); const said = await other.says(["restored"], list); await other.up()
    is("whoever was erased since is erased there too", list.includes(gone.id) && said.code === 0 && (await people(restored)) === 49 && !other.sql("SELECT 1 FROM change WHERE was LIKE '%p7@example.test%'").length, `${said.said}${said.sorry}`.slice(-300)); await other.end(); await it.end()
  },
}

const build = Bun.spawn(["./try", "program", "own", scope], { cwd: root, stdout: "inherit", stderr: "inherit" })
if (await build.exited) process.exit(1)
const chosen = Object.entries(parts).filter(([name]) => name.includes(only)), queue = [...chosen]
if (!chosen.length) { console.error(`There is no such part. There are: ${Object.keys(parts).join(", ")}`); process.exit(2) }
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let one; (one = queue.shift()); ) { const [name, does] = one, start = Date.now(); await does().catch((e) => is(name, false, String(e?.stack ?? e))); console.log(`— ${name}: ${((Date.now() - start) / 1000).toFixed(0)} s`) }
}))
rmSync(here, { recursive: true, force: true })
console.log(failed ? `failed: ${failed}` : "ok: the server holds")
process.exit(failed ? 1 : 0)
