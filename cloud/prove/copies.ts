// Tries the nightly copy: on this machine, `bun cloud/prove/copies.ts`, or at Cloudflare, where `./deploy scope-trial-around --program cloud/prove` has been,
// with the company's name behind it and, if one wants, how many rows there shall be.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { laid, MODULES } from "../config.ts"
import { started } from "../local.ts"

const [name, many = "40000"] = process.argv.slice(2), cloud = `${import.meta.dir}/..`, dir = mkdtempSync(`${tmpdir()}/copies-`)
let failed = 0, said = "", address: string, headers: Record<string, string> = {}, ends = async () => {}
const begins = async (free: boolean) => {
  laid(dir, { name: "scope-trial", address: "http://127.0.0.1", object: "company", free }, "one", `${dir}/front`, Object.fromEntries(Object.keys(MODULES).map((one) => [one, one === "scope.wasm" ? `${cloud}/build/${one}` : `${cloud}/${one}`])))
  const it = await started(dir, { secrets: { SCOPE_SECRET: "a word for trials that is long enough" }, says: (line) => (said += line) })
  address = it.address; ends = it.ends
}
const is = (what: string, holds: unknown, more: unknown = "") => { if (!holds) failed++; console.log(holds ? "ok  " : "FAIL", what, holds ? "" : JSON.stringify(more)) }
if (name) {
  const it = JSON.parse(readFileSync(`${process.env.XDG_CONFIG_HOME ?? `${process.env.HOME}/.config`}/scope/${name}.json`, "utf8"))
  address = it.address; headers = { "x-gate": it.secrets.GATE ?? "" }
} else {
  mkdirSync(`${dir}/front`); writeFileSync(`${dir}/front/index.html`, "")
  await begins(false)
}
type Copy = { name: string; begun: number; ended: number | null; pages: number; bytes: number; files: number; tried: number | null; trouble: string | null }
const ask = async <T>(path: string, body = ""): Promise<T> => { const got = await fetch(`${address}/s/${path}`, { method: "POST", body, headers }), text = await got.text(); try { return JSON.parse(text) } catch { throw new Error(`${path}: ${got.status} ${text}`) } }
const until = async (holds: (all: Copy[]) => unknown, seconds: number) => { let all = await ask<Copy[]>("copies"); for (const end = Date.now() + seconds * 1000; !holds(all) && Date.now() < end; await Bun.sleep(200)) all = await ask<Copy[]>("copies"); return all }
try {
  await ask("rows", many)
  // The object finds by itself that it has no copy yet, when somebody asks it for the first time.
  await fetch(`${address}/healthz`, { headers })
  const start = Date.now(), first = await until((all) => all.length && (all[0]!.tried || all[0]!.trouble), 120)
  is("a company that has no copy gets one at once, and it is put back to see that it can be", first.length >= 1 && first[0]!.ended && first[0]!.tried && !first[0]!.trouble, first)
  if (first[0]?.ended) console.log(`     ${first[0].pages} pages, ${(first[0].bytes / 1e6).toFixed(2)} MB sealed, in ${first[0].ended - first[0].begun} ms; put back in another object by ${first[0].tried ? first[0].tried - first[0].ended : "?"} ms later`)

  // Whoever writes while a copy is made waits, and is answered.
  const before = (await until(() => true, 1)).length
  await ask("later")
  const waits: number[] = []
  for (const end = Date.now() + 60_000; Date.now() < end; ) {
    const since = Date.now(); await ask("left", "a job"); waits.push(Date.now() - since)
    const all = await ask<Copy[]>("copies"); if (all.length > before && all.at(-1)!.ended) break
  }
  const second = await until((all) => all.length > before && all.at(-1)!.ended, 5)
  is("the next one comes a day later, and nobody who works meanwhile is turned away", second.length === before + 1 && !second.at(-1)!.trouble, second)
  console.log(`     whoever wrote then waited ${Math.max(...waits)} ms at the most, and ${waits.sort((a, b) => a - b)[waits.length >> 1]} in the middle`)
  is("it is not put back again each day", !second.at(-1)!.tried, second)

  // The days go by in the table alone, so it is only the table that is looked at here. Which copies may go has a test of its own.
  for (let day = 0; day < 9; day++) { const n = (await ask<Copy[]>("copies")).at(-1)!.name; await ask("later"); await until((all) => all.at(-1)!.name !== n && all.at(-1)!.ended, 60) }
  await Bun.sleep(1_000)
  const many_days = await ask<Copy[]>("copies")
  is("one is made for each day", many_days.length === before + 10 && many_days.every((one) => one.ended && !one.trouble), many_days)
  is("a week later one is put back again", many_days.filter((one) => one.tried).length >= 1, many_days)

  if (!name) {
    await ends(); await begins(true); await ask("rows", many); await fetch(`${address}/healthz`)
    const [read] = await until((all) => all.length && (all[0]!.tried || all[0]!.trouble), 120)
    is("on the free plan it is only read, page after page, since to write it all once more would use up the day", read?.tried && !read.trouble && !said.includes("put-back"), read)
  }
} catch (e) { failed++; console.log("FAIL", e) } finally { if (failed) console.log(said.slice(-3_000)); await ends(); rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `${failed} did not hold` : "all of it holds")
process.exit(failed ? 1 : 0)
