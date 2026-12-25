// The new Scope as Cloudflare runs it: the real modules in workerd on this machine, with the object's own database in a folder.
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
  window = true
  /** An object has no line to a mail server, so its letters go to Amazon over the web. */
  mail = () => "https://AKIAEXAMPLESMTP@email.eu-north-1.amazonaws.com"
  private running?: Bun.Subprocess<"pipe", "pipe", "pipe">
  constructor(readonly folder: string) {}

  private async start(at: Place) {
    // It is a process of its own, so that its clock can be moved, and so that it can be stopped at once.
    this.running = Bun.spawn([process.execPath, `${import.meta.dir}/object-runs.ts`, await program(this.folder), `${at.folder}/kept`, String(at.port), at.env.SCOPE_OUTSIDE, HOME], { cwd: root, env: { ...process.env, LD_PRELOAD: at.env.LD_PRELOAD, CLOCK: at.env.CLOCK, SCOPE_SECRET: SECRET }, stdin: "pipe", stdout: "pipe", stderr: Bun.file(`${at.folder}/log`) as never })
    for (const since = performance.now(); performance.now() - since < 60_000; await wait(20)) if ((await fetch(`http://127.0.0.1:${at.port}/version`).catch(() => undefined))?.ok) return
    throw new Error(`The object does not answer. See ${at.folder}/log`)
  }
  private async stop() { this.running?.kill("SIGTERM"); await this.running?.exited }

  async begin(at: Place) { rmSync(`${at.folder}/kept`, { recursive: true, force: true }); mkdirSync(`${at.folder}/kept`, { recursive: true }); await this.start(at) }
  async keep(at: Place) { await this.stop(); rmSync(`${at.folder}/at-first`, { recursive: true, force: true }); cpSync(`${at.folder}/kept`, `${at.folder}/at-first`, { recursive: true }); await this.start(at) }
  async again(at: Place) { await this.stop(); rmSync(`${at.folder}/kept`, { recursive: true, force: true }); cpSync(`${at.folder}/at-first`, `${at.folder}/kept`, { recursive: true }); await this.start(at) }
  async key(at: Place, name: string, role: string) {
    const got = await fetch(`http://127.0.0.1:${at.port}/command`, { method: "POST", headers: { "x-scope-secret": SECRET }, body: JSON.stringify(["key", name, role]) }), text = (await got.text()).trim()
    if (!got.ok) throw new Error(`No key for ${role}: ${got.status} ${text}`)
    return text
  }
  async end() { await this.stop() }
}
export default (folder: string): Program => new InAnObject(folder)
