#!/usr/bin/env bun
// What a new company gets must also reach one on the live layout. Try the steps in SQLite, then check what
// the book brings by itself. "bun cloud/floor.ts lives" records the layout after a release has gone live.
import { Database } from "bun:sqlite"
import { copyFileSync, existsSync, readFileSync } from "node:fs"

const root = `${import.meta.dir}/../server`, now = `${root}/layout.sql`, live = `${root}/layout.live.sql`
if (process.argv[2] === "lives") { copyFileSync(now, live); process.exit() }
if (!existsSync(live)) process.exit()

const laid = (file: string) => {
  const [, floor, kinds, worked] = readFileSync(file, "utf8").split(/^-- ── .* ──$/m)
  const db = new Database(":memory:")
  db.exec("PRAGMA foreign_keys = ON;" + floor)
  const steps = [...floor!.matchAll(/^-- Step (\{.*\})$/gm)].map((match) => match[1]!)
  const tables = new Map<string, { kind: boolean; lines: string[] }>()
  for (const [kind, text] of [[true, kinds!], [false, worked!]] as const) {
    const plain = text.replace(/^--.*| {3}-- .*$/gm, "")
    for (const [whole, name] of plain.matchAll(/^CREATE TABLE (\S+)[\s\S]*?;$/gm)) tables.set(name!, { kind, lines: whole.split("\n").map((line) => line.replace(/,$/, "")) })
  }
  return { db, steps, tables }
}

// ALTER may quote the table name or move a comma. Compare the SQL tokens, keeping quoted text intact.
const words = (sql: string) => sql.replace(/^CREATE TABLE "(\w+)"/, "CREATE TABLE $1").match(/'(?:''|[^'])*'|"(?:""|[^"])*"|\w+|\S/g)?.join(" ")
const floor = (db: Database) => new Map(db.query<{ name: string; sql: string }, []>(
  "SELECT name, sql FROM sqlite_schema WHERE sql IS NOT NULL AND tbl_name NOT IN (SELECT name FROM pragma_table_list WHERE type = 'shadow')"
).all().map(({ name, sql }) => [name, words(sql)]))

const there = laid(live), here = laid(now), wrong: string[] = []
if (there.steps.some((step, i) => step !== here.steps[i])) throw Error("A floor step already live was changed or removed. Add a step instead.")
there.db.transaction(() => {
  for (const step of here.steps.slice(there.steps.length)) there.db.exec(JSON.parse(step).text)
})()
const after = floor(there.db), expected = floor(here.db)
for (const name of new Set([...after.keys(), ...expected.keys()])) if (after.get(name) !== expected.get(name)) wrong.push(`the floor steps do not give ${name} as a new company gets it`)

// Kinds gain columns and their indexes and views are drawn anew. What is worked out was laid only once.
for (const [name, { kind, lines }] of there.tables) {
  const own = here.tables.get(name)?.lines
  if (!own) wrong.push(`${name} is gone`)
  else if (kind) { for (const line of lines.slice(1, -1)) if (!own.includes(line)) wrong.push(`${name} no longer has "${line.trim()}"`) }
  else if (own.join() !== lines.join()) wrong.push(`${name} is kept in another way`)
}
if (wrong.length) {
  console.error(`The company that is live would break on this: ${wrong.join("; ")}. See server/LAYOUT.md.`)
  process.exit(1)
}
