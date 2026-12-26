// The new Scope as a server of one's own: one program and one SQLite file.
import { copyFileSync, cpSync, existsSync, rmSync } from "node:fs"
import { root, said, wait, type Place, type Program } from "./side.ts"

let building: Promise<string> | undefined
/** The program, built once for all pairs of a trial. */
export const program = (folder: string) => (building ??= (async () => { if (process.env.SCOPE_OWN) return process.env.SCOPE_OWN; const file = `${folder}/../own`; await said([`${root}/try`, "program", "own", file]); return file })())

export class Own implements Program {
  what = "the new one, a server of one's own"
  window = true
  /** Its letters go to Amazon over the web, wherever it runs. */
  mail = (): [string, string] => ["https://AKIAEXAMPLEQUEUE@email.eu-north-1.amazonaws.com", "queue-secret"]
  private running?: Bun.Subprocess
  /** With `from` it begins with that file, and with the files in FILE-files, and not with nothing. */
  constructor(readonly folder: string, readonly from?: string) {}

  file(at: Place) { return `${at.folder}/scope.sqlite` }
  env(at: Place) { return { ...at.env, SCOPE_DATABASE: this.file(at) } }
  /** Has the program do one thing and gives what it says. */
  async has(at: Place, ...words: string[]) { return await said([await program(this.folder), ...words], this.env(at)) }

  async start(at: Place) {
    this.running = Bun.spawn([await program(this.folder), "serve"], { env: { ...process.env, ...this.env(at) }, stdout: "ignore", stderr: Bun.file(`${at.folder}/log`) })
    for (const since = performance.now(); performance.now() - since < 300_000; await wait(5)) {
      if (this.running.exitCode !== null) throw new Error(`The new one ended as soon as it had begun: ${(await Bun.file(`${at.folder}/log`).text()).slice(-1500)}`)
      if ((await fetch(`http://127.0.0.1:${at.port}/readyz`).catch(() => undefined))?.ok) return
    }
    throw new Error(`The new one did not come up. See ${at.folder}/log`)
  }
  async stop() { this.running?.kill("SIGTERM"); await this.running?.exited }
  private copied(from: string, to: string) { for (const end of ["", "-wal", "-shm"]) { rmSync(to + end, { force: true }); if (existsSync(from + end)) copyFileSync(from + end, to + end) } }

  async begin(at: Place) { for (const end of ["", "-wal", "-shm"]) rmSync(this.file(at) + end, { force: true }); if (this.from) { copyFileSync(this.from, this.file(at)); if (existsSync(`${this.from}-files`)) cpSync(`${this.from}-files`, `${this.file(at)}-files`, { recursive: true }) } await this.start(at) }
  async keep(at: Place) { await this.stop(); this.copied(this.file(at), `${this.file(at)}.kept`); await this.start(at) }
  async again(at: Place) { await this.stop(); this.copied(`${this.file(at)}.kept`, this.file(at)); await this.start(at) }
  async key(at: Place, name: string, role: string) { return await this.has(at, "key", name, role) }
  async session(at: Place, email: string) { return await this.has(at, "in", email) }
  async wakes(at: Place) { await this.stop(); await this.start(at) }
  async end() { await this.stop() }
}
export default (folder: string): Program => new Own(folder)
