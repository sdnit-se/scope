#!/usr/bin/env bun
// A company larger than a real one of nine people stands in an object, and a program comes that changes the floor under it. How long whoever asks first waits, and what is there
// when the runtime is killed at any moment while it does.
//
//     bun cloud/prove/floor.ts NOW.wasm NEXT.wasm [--times=12]
//
// NEXT is built from the same tree with steps of its own in `ground.blood` (`b.floor`), such as those at the end of this.
import { Database } from "bun:sqlite"
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { filled } from "../bill/filled.ts"
import { office, type Office } from "../bill/started.ts"
import { holding } from "./stood.ts"

const [now, next, ...more] = process.argv.slice(2), times = Number(more.find((one) => one.startsWith("--times="))?.slice(8) ?? 12), LINES = 300_000
const dir = mkdtempSync(`${tmpdir()}/floor-`), kept = `${dir}/kept`, port = 20_000 + Math.floor(Math.random() * 9_000), { is, failed } = (() => { const it = holding(); return { is: it.is, failed: () => it.failed } })()

/** The database of the object, wherever the runtime has laid it. */
const file = (at: string) => {
  const all = (readdirSync(at, { recursive: true }) as string[]).filter((one) => one.endsWith(".sqlite") && !/metadata/.test(one)).map((one) => `${at}/${one}`)
  return all.sort((a, b) => Bun.file(b).size - Bun.file(a).size)[0]!
}
/** What is in every table, whatever columns it has: how many rows, and the sum of their numbers. And which of the steps are done. */
const holds = (at: string) => {
  // A copy, since reading writes the log of what was cut off into the file.
  const own = `${dir}/looked-at`; rmSync(own, { recursive: true, force: true }); cpSync(at, own, { recursive: true })
  const db = new Database(file(own))
  try {
    const tables = (db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT GLOB '_cf_*' AND name NOT GLOB 'sqlite_*' AND name NOT GLOB 'search*' ORDER BY name").all() as { name: string }[]).map((one) => one.name)
    const has_number = new Set((db.query("SELECT name FROM pragma_table_list WHERE NOT wr").all() as { name: string }[]).map((one) => one.name))
    const rows = Object.fromEntries(tables.filter((one) => !["once", "self"].includes(one)).map((one) => [one, Object.values(db.query(`SELECT count(*) AS n, ${has_number.has(one) ? "total(rowid)" : "0"} AS sum FROM "${one}"`).get() as object).join(" ")]))
    return { rows, onces: (db.query("SELECT group_concat(name, '|') AS all_of FROM (SELECT name FROM once ORDER BY name)").get() as { all_of: string }).all_of, layout: (db.query("SELECT group_concat(sql, char(10)) AS it FROM (SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT GLOB '_cf_*' ORDER BY type, name)").get() as { it: string }).it, whole: (db.query("PRAGMA integrity_check(1)").get() as { integrity_check: string }).integrity_check, loose: db.query("PRAGMA foreign_key_check").all().length }
  } finally { db.close() }
}
const killed = () => {
  const mine = Bun.spawnSync(["pgrep", "-f", "workerd"]).stdout.toString().trim().split("\n").filter((pid) => { try { return readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1]!.split(" ")[1] === `${process.pid}` } catch { return false } })
  for (const pid of mine) process.kill(Number(pid), "SIGKILL")
  return mine.length
}
const stops = (it: Office) => Promise.race([it.ends().catch(() => {}), Bun.sleep(3_000)])
const asks = async (cookie: string, step: object) => { const at = `http://127.0.0.1:${port}`, got = await fetch(`${at}/do`, { method: "POST", headers: { cookie, origin: at, "content-type": "application/json" }, body: JSON.stringify({ steps: [step] }), signal: AbortSignal.timeout(120_000) }); return { status: got.status, said: await got.text() } }
const list = { do: "find", with: { kind: "company", fields: ["name", "city", "people"], order: ["name"], limit: 20 } }

let it = await office(now!, undefined, { port, keeps: kept })
await it.ask("/graphql")
const { cookie } = await filled(it)
await it.sql(`WITH RECURSIVE n (i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ${LINES / 100}) INSERT INTO act (at, via) SELECT strftime('%Y-%m-%dT%H:%M:%S.000000Z', 'now'), 'import' FROM n`)
await it.sql(`WITH RECURSIVE n (i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM n WHERE i < ${LINES - 1}), c AS (SELECT id, row_number() OVER (ORDER BY id) - 1 AS k, count(*) OVER () AS many FROM company_all), a AS (SELECT max(id) AS last FROM act)
  INSERT INTO change (id, record, was) SELECT (a.last - n.i / 100) * 1048576 + n.i % 100 + 1000, c.id, json_object('city', 'Stad ' || n.i, 'street', 'Gatan ' || n.i) FROM n CROSS JOIN a JOIN c ON c.k = n.i % c.many`)
const said = (await asks(cookie, list)).said
await stops(it)
const before = holds(kept), bytes = Bun.file(file(kept)).size
console.log(`${Object.values(before.rows).reduce((sum, one) => sum + Number(one.split(" ")[0]), 0)} rows in ${Object.keys(before.rows).length} tables, ${before.rows.change!.split(" ")[0]} of them lines of history, ${(bytes / 1e6).toFixed(0)} MB`)
is("the company is whole before", before.whole === "ok" && !before.loose, before)

/** Starts a program on a copy of the company and asks it one thing, and says how long that took. */
const first = async (program: string, at: string) => { it = await office(program, undefined, { port, keeps: at }); const began = performance.now(), got = await asks(cookie, list); return { ms: performance.now() - began, ...got } }
const fresh = () => { const at = `${dir}/trial`; rmSync(at, { recursive: true, force: true }); cpSync(kept, at, { recursive: true }); return at }

const same = await first(now!, fresh()); await stops(it)
let at = fresh(); const came = await first(next!, at), again = await asks(cookie, list); await stops(it)
const after = holds(at), bare = (text: string) => JSON.stringify(JSON.parse(text).answers)
console.log(`Whoever asks first waits ${same.ms.toFixed(0)} ms where nothing changes, and ${came.ms.toFixed(0)} ms with the steps.`)
is("the first question is answered, as before", came.status === 200 && bare(came.said) === bare(said) && bare(again.said) === bare(said), came.said.slice(0, 300))
is("the steps are done", after.onces !== before.onces && after.layout !== before.layout)
is("the same rows are there", Object.entries(before.rows).every(([table, rows]) => table === "job" || ["kind_all", "field_all", "rights_all", "setting_all", "act", "record", "change"].includes(table) ? Number(after.rows[table]?.split(" ")[0]) >= Number(rows.split(" ")[0]) : after.rows[table] === rows), { before: before.rows, after: after.rows })
is("it is whole, and every link leads somewhere", after.whole === "ok" && !after.loose, after)

const ends = { before: 0, done: 0 }
for (let n = 0; n < times; n++) {
  at = fresh(); it = await office(next!, undefined, { port, keeps: at })
  const wait = (came.ms * 1.05 * (n + Math.random())) / times, asked = asks(cookie, list).catch(() => undefined)
  await Bun.sleep(wait)
  const dead = killed(); await asked; await stops(it)
  const there = holds(at), untouched = there.onces === before.onces && there.layout === before.layout && JSON.stringify(there.rows) === JSON.stringify(before.rows), done = there.onces === after.onces && there.layout === after.layout
  ends[done ? "done" : "before"]++
  is(`killed after ${wait.toFixed(0)} ms (${dead}): ${done ? "all of it is done" : "nothing of it is"}`, dead > 0 && (untouched || done) && there.whole === "ok" && !there.loose, { untouched, done, whole: there.whole, loose: there.loose })
  const next_time = await first(next!, at); await stops(it)
  const healed = holds(at)
  is("  and the next start does it and answers", next_time.status === 200 && bare(next_time.said) === bare(said) && healed.onces === after.onces && healed.layout === after.layout && healed.whole === "ok" && !healed.loose, next_time.said.slice(0, 300))
}
console.log(`${times} deaths: ${ends.before} times all was as before, ${ends.done} times all was done. ${failed() ? `${failed()} do not hold` : "All of it holds"}.`)
rmSync(dir, { recursive: true, force: true }); process.exit(failed() ? 1 : 0)
