// The real modules with the meter on them, run on this machine. `program` is scope.wasm.
import { mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { laid, MODULES } from "../config.ts"
import { asks_by_hand } from "../hands.ts"
import { started } from "../local.ts"

const cloud = `${import.meta.dir}/..`, WORD = "a word that keeps nothing secret here"
/** A port that nobody has, since several stand side by side. */
const free = () => { const it = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: () => new Response() }), port = it.port!; it.stop(true); return port }
export type Office = Awaited<ReturnType<typeof office>>

/** `more.port` and `more.keeps` have it stand where it stood and go on with what it had, and `more.settings` are what a place sets. */
export const office = async (program: string, front?: string, more: { port?: number; keeps?: string; settings?: Record<string, string> } = {}) => {
  const dir = mkdtempSync(`${tmpdir()}/office-`)
  let port = more.port ?? free(), at = `http://127.0.0.1:${port}`
  if (!front) { mkdirSync(`${dir}/front`); writeFileSync(`${dir}/front/index.html`, "<title>Scope</title>") }
  Object.assign(MODULES, { "real.js": "esm" })
  const own = Object.fromEntries(readdirSync(cloud).filter((one) => one.endsWith(".js") && one !== "main.js").map((one) => [one, `${cloud}/${one}`]))
  for (const name of Object.keys(own)) Object.assign(MODULES, { [name]: "esm" })
  let said = "", it: Awaited<ReturnType<typeof started>>
  for (let tries = 1; ; tries++) {
    laid(dir, { name: "scope-trial", address: at, object: "company" }, "one", front ?? `${dir}/front`, { ...own, "main.js": `${import.meta.dir}/meter.js`, "real.js": `${cloud}/main.js`, "scope.wasm": program })
    try { it = await started(dir, { port, keeps: more.keeps, secrets: { SCOPE_SECRET: WORD, ...more.settings }, says: (line) => (said += line) }); break } catch (e) {
      // Somebody else can take a free port before this one stands there.
      if (more.port || tries === 5 || (e as { code?: string }).code !== "ERR_ADDRESS_IN_USE") throw e
      port = free(); at = `http://127.0.0.1:${port}`
    }
  }
  const ask = async (path: string, how: RequestInit = {}) => { const got = await fetch(at + path, how), text = await got.text(); if (!got.ok) throw new Error(`${path} ${got.status}: ${text.slice(0, 600)}\n${said.slice(-1500)}`); return text }
  return {
    at, ask, log: () => said,
    command: async (...words: string[]) => { const got = await asks_by_hand(`${at}/hands`, WORD, { method: "POST", body: JSON.stringify({ words }) }), text = await got.text(); if (!got.ok) throw new Error(`/hands ${got.status}: ${text.slice(0, 600)}\n${said.slice(-1500)}`); return text.trim() },
    sql: async (...texts: string[]) => JSON.parse(await ask("/bill", { method: "POST", body: JSON.stringify(texts) })) as Record<string, unknown>[][],
    /** What each of these questions costs, and how SQLite goes about it. */
    tried: async (...texts: string[]) => JSON.parse(await ask("/bill?tried", { method: "POST", body: JSON.stringify(texts) })) as { rows: number; read: number; written: number; plan: string[] }[],
    /** Lets the program break off by itself the next times that an errand's text matches this. */
    breaks: async (says: string, times = 1) => { await ask("/bill?broken", { method: "POST", body: JSON.stringify({ says, times }) }) },
    bill: async () => JSON.parse(await ask("/bill", { method: "DELETE" })) as import("./bill.ts").Bill,
    ends: async () => { await it.ends(); rmSync(dir, { recursive: true, force: true }) },
  }
}
