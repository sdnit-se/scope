// A whole Scope on this machine, started, commanded and ended by the same words whatever it stands on, for `start` and for every trial that wants one.
import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { createHash, createHmac } from "node:crypto"
import { laid, MODULES } from "../cloud/config.ts"

const root = `${import.meta.dir}/..`, cloud = `${root}/cloud`, built = `${cloud}/build`

export interface Place {
  /** Where everything of it lies. What is there already it goes on from. */
  folder: string
  port: number
  /** SCOPE_ADDRESS, SCOPE_SECRET and SCOPE_OUTSIDE, SSL_CERT_FILE, and LD_PRELOAD with CLOCK where its clock is to be moved. */
  env: Record<string, string>
  says?: (line: string) => void
}

export interface Scope {
  /** Has it do what somebody does with their own hands, such as `["key", NAME, ROLE]`, and gives what it says. */
  commanded(words: string[], comes?: string): Promise<string>
  ends(): Promise<void>
}

export interface Kind {
  what: string
  /** Builds what is not built already, and gives a mark that is another one when that has changed. */
  build(): Promise<string>
  begin(at: Place): Promise<Scope>
  /** Where its database lies as a file, for whoever wants to look into it. */
  database(at: Place): string
}

export async function run(command: string[], env: Record<string, string> = {}, input?: string): Promise<string> {
  const it = Bun.spawn(command, { cwd: root, env: { ...process.env, ...env }, stdin: input === undefined ? "ignore" : new Blob([input]), stdout: "pipe", stderr: "pipe" })
  const [out, sorry] = await Promise.all([new Response(it.stdout).text(), new Response(it.stderr).text()])
  if (await it.exited) throw new Error(`${command.slice(0, 4).join(" ")}: ${`${out}\n${sorry}`.trim().slice(-3_000)}`)
  return out.trim()
}

const mark = (text: string | Uint8Array) => createHash("sha1").update(text).digest("hex").slice(0, 12)

/** In an object as at Cloudflare, by Cloudflare's own runtime, with the front door, the files of the front end and a stand-in for R2. */
export const object: Kind = {
  what: "in an object, as at Cloudflare",
  async build() {
    if (!existsSync(`${cloud}/node_modules/miniflare`)) await run(["npm", "ci", "--silent", "--no-audit", "--no-fund", "--prefix", cloud])
    return (await run(["./deploy", "build", "--quick"])).split("\n").at(-1)!.split(" ")[0]!
  },
  async begin(at) {
    const { folder, port, env: { SCOPE_ADDRESS, SCOPE_SECRET, SCOPE_OUTSIDE, LD_PRELOAD, CLOCK }, says } = at
    mkdirSync(folder, { recursive: true })
    const modules = Object.fromEntries(Object.keys(MODULES).map((one) => [one, one === "scope.wasm" ? `${built}/quick.wasm` : `${cloud}/${one}`]))
    laid(folder, { name: "scope", address: SCOPE_ADDRESS!, object: "company", vars: { SCOPE_OUTSIDE: SCOPE_OUTSIDE! } }, readFileSync(`${built}/quick.made`, "utf8"), `${built}/front`, modules)
    if (LD_PRELOAD) {
      // Only the runtime's clock is moved, and not that of whoever starts it.
      const moved = `${folder}/workerd`
      writeFileSync(moved, `#!/bin/sh\nLD_PRELOAD='${LD_PRELOAD}' CLOCK='${CLOCK}' exec '${cloud}/node_modules/workerd/bin/workerd' "$@"\n`); chmodSync(moved, 0o755)
      process.env.MINIFLARE_WORKERD_PATH = moved
    }
    // What it needs is there only once `build` has fetched it.
    const { started } = await import("../cloud/local.ts"), it = await started(folder, { port, keeps: `${folder}/kept`, secrets: { SCOPE_SECRET: SCOPE_SECRET! }, says })
    return {
      ends: it.ends,
      // Whoever has the word that everything is sealed with comes in by a door of their own, as `./deploy` does. The word itself does not travel.
      async commanded(words, comes = "") {
        const got = await fetch(`http://127.0.0.1:${port}/hands`, { method: "POST", headers: { "x-hands": createHmac("sha256", SCOPE_SECRET!).update("scope: hands").digest("hex") }, body: JSON.stringify({ words, comes }) }), said = await got.text()
        if (!got.ok) throw new Error(`${words.join(" ")}: ${got.status} ${said}`)
        return said.trim()
      },
    }
  },
  // The others are objects that were only asked where they are.
  database: ({ folder }) => [...new Bun.Glob("do/*-Company/*.sqlite").scanSync({ cwd: `${folder}/kept`, absolute: true })].sort((a, b) => statSync(b).size - statSync(a).size)[0]!,
}

/** As a server of one's own: one program and one file. */
export const own: Kind = {
  what: "as a server of one's own",
  async build() {
    mkdirSync(built, { recursive: true })
    const [, screens] = await Promise.all([run(["./try", "program", "own", `${built}/own`]), run(["./deploy", "build", "--screens"])])
    return mark(mark(readFileSync(`${built}/own`)) + screens.split("\n").at(-1))
  },
  async begin({ folder, port, env, says = () => {} }) {
    mkdirSync(folder, { recursive: true })
    const all = { ...env, SCOPE_LISTEN: `127.0.0.1:${port}`, SCOPE_DATABASE: `${folder}/scope.db`, SCOPE_FILES: `${folder}/files`, SCOPE_FRONT: `${built}/front` }
    const it = Bun.spawn([`${built}/own`, "serve"], { env: { ...process.env, ...all }, stdout: "ignore", stderr: "pipe" })
    void it.stderr.pipeThrough(new TextDecoderStream()).pipeTo(new WritableStream({ write: says }))
    while (!(await fetch(`http://127.0.0.1:${port}/readyz`).catch(() => undefined))?.ok) { if (it.exitCode !== null) throw new Error("The server ended as soon as it had begun."); await Bun.sleep(20) }
    return { ends: async () => { it.kill(); await it.exited }, commanded: (words, comes) => run([`${built}/own`, ...words], all, comes) }
  },
  database: ({ folder }) => `${folder}/scope.db`,
}

/** The pretended world around it: Google, mail, Kleer and whoever else Scope talks to. It gives where its doors are. */
export async function world(at: { folder: string; program: string; address: string; cert: string; clock?: { mover: string; file: string }; seed?: string }) {
  mkdirSync(at.folder, { recursive: true })
  const setup = JSON.parse(readFileSync(`${root}/stand/world.json`, "utf8").replaceAll("http://localhost:8791", at.address))
  if (!existsSync(at.cert)) await run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "3650", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost", "-out", at.cert, "-keyout", `${at.cert}.key`])
  if (at.seed) setup.seed = at.seed
  setup.resend.tells = `${at.address}/webhooks/messaging/resend`
  writeFileSync(`${at.folder}/world.json`, JSON.stringify(setup))
  const it = Bun.spawn([at.program, `${at.folder}/world.json`], { env: { ...process.env, STAND_CERT: at.cert, ...(at.clock && { LD_PRELOAD: at.clock.mover, CLOCK: at.clock.file }) }, stdout: "pipe", stderr: Bun.file(`${at.folder}/stand.log`) })
  const { value } = await it.stdout.getReader().read()
  if (!value) throw new Error(`The world outside does not stand: ${readFileSync(`${at.folder}/stand.log`, "utf8")}`)
  const doors = JSON.parse(new TextDecoder().decode(value)) as Record<"http" | "smtp" | "smtps" | "control", string>
  return { doors, outside: `${doors.http} ${doors.smtp}`.replaceAll("127.0.0.1", "localhost"), ends: async () => { it.kill(); await it.exited } }
}
