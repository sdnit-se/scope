// The new Scope as Cloudflare runs it: the real modules in workerd on this machine, with the object's own database in a folder.
import { createHash, createHmac, randomUUID } from "node:crypto"
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs"
import { HOME, root, said, SECRET, wait, type Place, type Program } from "./side.ts"

let building: Promise<string> | undefined
/** The program, built once for all pairs of a trial. */
const program = (folder: string) => (building ??= (async () => {
  if (process.env.SCOPE_WASM) return process.env.SCOPE_WASM
  const wasm = `${folder}/../scope.wasm`
  await said(["npm", "install", "--silent", "--no-audit", "--no-fund", "--prefix", `${root}/cloud`])
  await said(["./try", "blood", "build", "cloud/scope", "--emit", "cdylib", "--target", "wasm32-unknown-unknown", "-o", wasm], { BLOOD_WASM_LD: `${root}/cloud/wasm-ld` })
  // With its book in it a program stands up quicker, and without it does the same.
  if (existsSync(`${root}/cloud/ready.mjs`)) await said(["node", "cloud/ready.mjs", wasm]).catch(() => {})
  return wasm
})())

class InAnObject implements Program {
  what = "the new one, in an object"
  up = "version"
  window = true
  /** An object has no line to a mail server, so its letters go to Amazon over the web. */
  mail = () => ["https://AKIAEXAMPLEQUEUE@email.eu-north-1.amazonaws.com", "queue-secret"] as const
  private running?: Bun.Subprocess<"pipe", "pipe", "pipe">
  constructor(readonly folder: string) {}

  private async start(at: Place) {
    // It is a process of its own, so that its clock can be moved, and so that it can be stopped at once.
    this.running = Bun.spawn([process.execPath, `${import.meta.dir}/object-runs.ts`, await program(this.folder), `${at.folder}/kept`, String(at.port), at.env.SCOPE_OUTSIDE, HOME], { cwd: root, env: { ...process.env, LD_PRELOAD: at.env.LD_PRELOAD, CLOCK: at.env.CLOCK, SCOPE_SECRET: SECRET }, stdin: "pipe", stdout: "pipe", stderr: Bun.file(`${at.folder}/log`) as never })
    for (const since = performance.now(); performance.now() - since < 300_000; await wait(20)) if ((await fetch(`http://localhost:${at.port}/version`).catch(() => undefined))?.ok) return
    throw new Error(`The object does not answer. See ${at.folder}/log`)
  }
  private async stop() { this.running?.kill("SIGTERM"); await this.running?.exited }

  async begin(at: Place) { rmSync(`${at.folder}/kept`, { recursive: true, force: true }); mkdirSync(`${at.folder}/kept`, { recursive: true }); await this.start(at) }
  async keep(at: Place) { await this.stop(); rmSync(`${at.folder}/at-first`, { recursive: true, force: true }); cpSync(`${at.folder}/kept`, `${at.folder}/at-first`, { recursive: true }); await this.start(at) }
  async again(at: Place) { await this.stop(); rmSync(`${at.folder}/kept`, { recursive: true, force: true }); cpSync(`${at.folder}/at-first`, `${at.folder}/kept`, { recursive: true }); await this.start(at) }
  async key(at: Place, name: string, role: string) {
    // A question that is answered comes first: what one that is refused has begun is taken back, the laying out of the database too.
    await this.knock(at)
    const got = await fetch(`http://localhost:${at.port}/hands`, { method: "POST", headers: { "x-hands": createHmac("sha256", SECRET).update("scope: hands").digest("hex") }, body: JSON.stringify({ words: ["key", name, role] }) }), text = (await got.text()).trim()
    if (got.ok && text) return text
    return await this.past_the_door(at, name, role)
  }
  private async knock(at: Place) { const got = await fetch(`http://localhost:${at.port}/.well-known/oauth-protected-resource`); if (!got.ok) throw new Error(`The first question is answered with ${got.status} ${await got.text()}`) }
  /** For as long as the program cannot make a key by itself: a line in its database, as it would write one. */
  private async past_the_door(at: Place, name: string, role: string, member?: string): Promise<string> {
    const ask = async (...texts: string[]) => { const got = await fetch(`http://localhost:${at.port}/bill`, { method: "POST", body: JSON.stringify(texts) }), text = await got.text(); if (!got.ok) throw new Error(`${texts}: ${text.slice(0, 500)}`); return JSON.parse(text) as Record<string, any>[][] }
    const key = member ? `sess_${member.replace(/\W/g, "-")}` : `scope_${name.replaceAll(" ", "-")}-${role}`, hash = createHash("sha256").update(key).digest("hex"), now = "strftime('%Y-%m-%dT%H:%M:%S.000000Z', 'now')"
    const [[{ sql }]] = await ask("SELECT sql FROM sqlite_master WHERE name = 'record'"), bits = Number(sql.match(/id >> (\d+)/)?.[1] ?? 0)
    const [[{ id: act }]] = await ask(`INSERT INTO act (at, via, why, acted) VALUES (${now}, 'Scope', 'by hand', 1) RETURNING id`), id = bits ? act * 2 ** bits + 1 : undefined
    const [[{ id: record }]] = await ask(`INSERT INTO record (${bits ? "id, " : "made, "}uid, kind, changed) VALUES (${id ?? act}, '${randomUUID()}', 'pass', ${act}) RETURNING id`)
    await ask(`INSERT INTO pass_all (id, name, hash, role, member) VALUES (${record}, ${member ? "NULL" : `'${name}'`}, '${hash}', ${member ? "NULL" : `'${role}'`}, ${member ? `(SELECT id FROM member_all WHERE email = '${member}')` : "NULL"})`)
    return key
  }
  /** A session for a colleague, for as long as nobody can be asked outside. */
  async session(at: Place, email: string) { return await this.past_the_door(at, "", "", email) }
  async wakes(at: Place) { await this.stop(); await this.start(at) }
  async end() { await this.stop() }
}
export default (folder: string): Program => new InAnObject(folder)
