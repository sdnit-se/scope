// Tries how long anybody waits for a copy, in Cloudflare's own runtime on this machine, with a R2 that takes its time: `bun cloud/prove/alone.ts PROGRAM.wasm`, where the program is
// cloud/prove. The files of the first copy take twenty seconds, and the page of the second one is never written. It takes a minute and a half.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { createHmac } from "node:crypto"
import { tmpdir } from "node:os"
import { laid, MODULES } from "../config.ts"
import { started } from "../local.ts"

const cloud = `${import.meta.dir}/..`, dir = mkdtempSync(`${tmpdir()}/alone-`), SECRET = "a word for trials that is long enough"
writeFileSync(`${dir}/near.js`, `import { near as real, listed } from "./real.js"
export { listed }
const copies = new Set()
export const near = async (from, method, url, headers, body) => {
  if (method === "COPY") await scheduler.wait(20_000)
  if (method === "PUT" && url.startsWith("r2://COPIES/db/")) { copies.add(url.split("/")[4]); if (copies.size > 1) await scheduler.wait(600_000) }
  return real(from, method, url, headers, body)
}`)
Object.assign(MODULES, { "real.js": "esm" }); mkdirSync(`${dir}/front`); writeFileSync(`${dir}/front/index.html`, "")
laid(dir, { name: "scope-trial", address: "http://127.0.0.1", object: "company" }, "one", `${dir}/front`, Object.fromEntries(Object.keys(MODULES).map((one) => [one, one === "scope.wasm" ? process.argv[2]! : one === "near.js" ? `${dir}/near.js` : one === "real.js" ? `${cloud}/near.js` : `${cloud}/${one}`])))
let failed = 0, said = ""
const it = await started(dir, { secrets: { SCOPE_SECRET: SECRET }, says: (line) => (said += line) }), is = (what: string, holds: unknown, more: unknown = "") => { if (!holds) failed++; console.log(holds ? "ok  " : "FAIL", what, JSON.stringify(more)) }
type Copy = { name: string; ended: number | null; tried: number | null; trouble: string | null }
const ask = async (path: string, body = "") => (await fetch(`${it.address}/s/${path}`, { method: "POST", body })).json() as any
/** Works on until something holds, and gives how long the longest call took. */
const works = async (until: (all: Copy[]) => unknown, seconds: number) => { let most = 0; for (const end = Date.now() + seconds * 1000; Date.now() < end; await Bun.sleep(100)) { const since = Date.now(); await ask("left", "a job"); most = Math.max(most, Date.now() - since); if (until(await ask("copies"))) return most } return Infinity }
try {
  await ask("rows", "2000")
  await Promise.all(Array.from({ length: 450 }, (_, n) => fetch(`${it.address}/hands/FILES/f${n}/0`, { method: "PUT", body: `${n}`, headers: { "x-hands": createHmac("sha256", SECRET).update("scope: hands").digest("hex") } })))
  await fetch(`${it.address}/healthz`)
  const start = Date.now(), waited = await works((all) => all[0]?.tried || all[0]?.trouble, 120), took = Date.now() - start
  is("nobody waits for the files of a copy", waited < 3_000 && took > 40_000 && !(await ask("copies"))[0].trouble, { waited, took })
  await ask("later"); await Bun.sleep(300)
  const late = await works(() => false, 75), second = (await ask("copies")).at(-1) as Copy
  is("nobody waits longer than a minute for one that never ends, and the copy is given up", late === Infinity && !second.ended, second)
  const since = Date.now(); await ask("left", "a job"); is("and then everybody goes on", Date.now() - since < 1_000 && said.includes("alone for too long"), Date.now() - since)
} catch (e) { failed++; console.log("FAIL", e) } finally { if (failed) console.log(said.slice(-2_000)); await it.ends(); rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `${failed} did not hold` : "all of it holds"); process.exit(failed ? 1 : 0)
