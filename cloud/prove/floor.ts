#!/usr/bin/env bun
// bun cloud/prove/floor.ts OLD NEXT [deaths per host]. Each program is an own binary with its .wasm beside it.
// NEXT adds record.weight = length(kind), job.lane with job_lane, and rebuilds answer adding held with default 0.
import assert from "node:assert/strict"
import { Database } from "bun:sqlite"
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { filled } from "../bill/filled.ts"
import { office } from "../bill/started.ts"

const [old, next, times = "36", only] = process.argv.slice(2), dir = mkdtempSync(`${tmpdir()}/floor-`), kept = `${dir}/kept`, trial = `${dir}/trial`, settings = { SCOPE_OUTSIDE: "nowhere" }
assert(old && next && Number.isInteger(Number(times)) && Number(times) > 0 && (!only || ["own", "workerd"].includes(only)))
const seed = await office(old + ".wasm", undefined, { keeps: kept, settings })
await seed.ask("/graphql")
const { cookie } = await filled(seed, { lines: 300_000 })
// Keep alarms and the five-minute last-use stamp from changing the company between runs.
await seed.sql("INSERT OR IGNORE INTO answer (act, asked, said) SELECT id, 'find', '{}' FROM act LIMIT 10000", "UPDATE job SET due = NULL", "UPDATE pass_used SET at = datetime('now', '+1 day')")
await seed.ends()
const file = (at: string) => readdirSync(at, { recursive: true }).map((s) => `${at}/${s}`).find((s) => s.endsWith(".sqlite") && Bun.file(s).size > 10_000_000)!
const fresh = () => { rmSync(trial, { force: true, recursive: true }); cpSync(kept, trial, { recursive: true }) }
const sql = (at: string, check: (db: Database) => void) => { const db = new Database(file(at)); try { check(db) } finally { db.close() } }
sql(kept, (db) => console.log(db.query("SELECT (SELECT count(*) FROM record) records, (SELECT count(*) FROM change) history, (SELECT count(*) FROM answer) answers").get()))

// Recover the actual WAL. Compare the schema and every value, including step names, the book mark and the search index's own tables.
const matches = (at: string, expected: string, original = false) => sql(at, (db) => {
  assert.deepEqual(db.query("PRAGMA integrity_check(1)").values(), [["ok"]])
  assert.deepEqual(db.query("PRAGMA foreign_key_check").values(), [])
  db.run("ATTACH ? AS wanted", [file(expected)])
  for (const [table] of db.query("SELECT name FROM pragma_table_list WHERE schema = 'main' AND type IN ('table', 'shadow') AND name NOT GLOB '_cf_*' AND name NOT GLOB 'sqlite_*'").values()) {
    const columns = original && ["record", "answer", "job"].includes(String(table)) ? db.query(`SELECT name FROM pragma_table_xinfo(?, 'wanted')`).values(table).map(([name]) => `"${name}"`).join() : "*"
    const where = original && table === "self" ? " WHERE name <> 'book'" : ""
    const rows = (schema: string) => `SELECT ${columns} FROM ${schema}."${table}"${where}`
    assert.equal(db.query(`${rows("wanted")} EXCEPT ${rows("main")} LIMIT 1`).get(), null, String(table))
    if (!original || table !== "once") assert.equal(db.query(`${rows("main")} EXCEPT ${rows("wanted")} LIMIT 1`).get(), null, String(table))
  }
  const layout = (schema: string) => db.query(`SELECT name, sql FROM ${schema}.sqlite_schema WHERE name NOT GLOB '_cf_*' ORDER BY name`).values()
  if (!original) assert.deepEqual(layout("main"), layout("wanted"))
})
const ask = async (at: string) => {
  const got = await fetch(at + "/do", { method: "POST", headers: { cookie, origin: at, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: "find", with: { kind: "company", fields: ["name", "city"], order: ["name"], limit: 20 } }] }) })
  const said = await got.json() as { answers: [{ rows: unknown[] }] }
  assert.equal(got.status, 200, JSON.stringify(said))
  assert.equal(said.answers[0].rows.length, 20)
  return said.answers
}

const read = (file: string) => readFileSync(file, "utf8").trim()
const cpu = (pid: number) => read(`/proc/${pid}/stat`).split(" ").slice(13, 15).reduce((a, n) => a + Number(n), 0)
const ticks = Number(Bun.spawnSync(["getconf", "CLK_TCK"]).stdout.toString())
for (const cloud of [true, false]) {
  const host = cloud ? "workerd" : "own", after = `${dir}/${host}`
  if (only && only !== host) continue
  const first = async (program: string, kill?: number) => {
    const it = cloud ? await office(program + ".wasm", undefined, { keeps: trial, settings }) : undefined
    const began = performance.now()
    const own = it ? undefined : Bun.spawn([program, "serve"], { stderr: "pipe", env: { ...settings, SCOPE_SECRET: "a word that keeps nothing secret here", SCOPE_DATABASE: file(trial), SCOPE_LISTEN: "127.0.0.1:0" } })
    const pid = own?.pid ?? Number(read("/proc/thread-self/children"))
    if (it) assert.equal(read(`/proc/${pid}/comm`), "workerd")
    const used = cpu(pid)
    let killed = false
    const death = kill === undefined ? undefined : Bun.sleep(kill).then(() => { process.kill(pid, "SIGKILL"); killed = true })
    try {
      let at = it?.at, log = ""
      if (own) for await (const part of own.stderr) {
        log += new TextDecoder().decode(part)
        const port = log.match(/"msg":"listening".*?"port":(\d+)/)
        if (port) { at = `http://127.0.0.1:${port[1]}`; break }
      }
      if (!at) throw Error(log)
      const said = await ask(at), ms = performance.now() - began
      const usedMs = (cpu(pid) - used) * 1000 / ticks, memory = (await it?.bill())?.memory
      await death
      return { said, ms, usedMs, memory }
    } catch (e) {
      if (!killed) throw e
      return { said: [], ms: 0, usedMs: 0, memory: 0 }
    } finally {
      if (own) { if (kill === undefined) own.kill(); await own.exited; if (kill !== undefined) assert.equal(own.signalCode, "SIGKILL") }
      if (it) await it.ends()
    }
  }
  fresh()
  const same = await first(old)
  fresh()
  const came = await first(next)
  assert.deepEqual(came.said, same.said)
  sql(trial, (db) => {
    assert.deepEqual(db.query("SELECT count(*) FROM once WHERE name IN ('weight', 'lane', 'answers')").values(), [[3]])
    assert.deepEqual(db.query("SELECT count(*) FROM record WHERE weight IS NOT length(kind)").values(), [[0]])
    assert.deepEqual(db.query("SELECT count(*) FROM answer WHERE held = 0").values(), [[10000]])
    assert.deepEqual(db.query("SELECT name FROM pragma_index_info('job_lane')").values(), [["lane"]])
  })
  matches(trial, kept, true)
  cpSync(trial, after, { recursive: true })
  console.log(host, `same ${same.ms.toFixed(0)} ms, steps ${came.ms.toFixed(0)} ms, process CPU ${came.usedMs} ms, wasm ${came.memory ?? "-"} bytes`)
  assert.deepEqual((await first(old)).said, same.said)
  assert.deepEqual((await first(next)).said, same.said)
  let done = 0
  for (let i = 0; i < Number(times); i++) {
    fresh()
    const wait = Math.round(came.ms * 1.15 * (i + 0.5) / Number(times))
    await first(next, wait)
    const copy = `${dir}/stopped`
    cpSync(trial, copy, { recursive: true })
    let changed = false
    sql(copy, (db) => { changed = !!db.query("SELECT 1 FROM pragma_table_info('record') WHERE name = 'weight'").get() })
    matches(copy, changed ? after : kept)
    rmSync(copy, { recursive: true })
    assert.deepEqual((await first(next)).said, same.said)
    matches(trial, after)
    done += Number(changed)
    console.log(host, wait, changed ? "after" : "before")
  }
  console.log(host, Number(times) - done, "before,", done, "after")
}
rmSync(dir, { recursive: true })
