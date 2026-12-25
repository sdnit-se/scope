#!/usr/bin/env bun
// Brings a company from today's PostgreSQL over to one SQLite file, and shows that everything has come along.
//
//     bun over/over.ts postgres://.../scope EMPTY.sqlite NEW.sqlite --files=FOLDER
//
// With --map=FILE it says where that goes another way than the layout's own map, with --why what stays behind and why, and with --gaps each line
// that had to be written because something had been changed past history.
//
// EMPTY is a database that the new program has made and nobody has used. NEW is what comes of it. FOLDER gets the bytes of files, one for each part,
// by the names that they have in R2. Nothing is written to PostgreSQL, and all of it is read as it stood at one moment.
//
// What goes where: a field of a kind goes to the column of its name, in the table of its kind or in one beside it. What goes elsewhere stands in
// `ELSEWHERE`, and what goes nowhere in `NOWHERE` with the reason. A column in PostgreSQL that is in neither, and one here that must have a value and
// gets none, stop it before anything is written.
//
// What is worked out is not brought: names, search, who was last in touch. The new program makes those anew when it starts with the file.
import { Database } from "bun:sqlite"
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { asked, hundredths, number, rounded, same, tight, told, type Json } from "./values.ts"

const HOUSE = ["id", "made_at", "made_by", "made_via", "changed_at", "changed_by", "changed_via", "trashed_at"]
/** Columns whose place has another name, or that need more than their type says. What does it stands in `special`. */
const ELSEWHERE: Record<string, string> = {
  "company.kleer_said": "company_books.said", "address.ways_out": "way_out", "mailing.figures": "mailing_result", "mailing.counted": "mailing_result", "pass.used_at": "pass_used.at",
  "reply.recipient": "letter_all", "reply.copies": "letter_all", "reply.sender": "letter_all", "reply.sender_name": "letter_all", "reply.ended": "letter_all", "reply.known_as": "letter_all",
}
const NOWHERE: Record<string, string> = {
  "message.outsiders": "it is the one that a message answers to and the addresses in `others`, and was always filled from those", "entry.hides": "takes_away came in its place, and it was never used",
  "delivery.*": "it only said that a mail had come, and the mail is here itself", "resting.*": "no old program stands beside this one any more", "word.*": "search is made anew", "latest.*": "it is worked out anew", "once.*": "what was done once in PostgreSQL says nothing of SQLite",
  "backup.*": "it is about copies of PostgreSQL", "call.asked": "only whoever sends the same call again within a week needs it, and nobody is at work while this is done", "call.answer": "the same", "change.kind": "the record says it", "change.now": "it is what the next line about the field has, or what stands there now",
}

/** What has to be so for a reason above to be true. Each asks for those of which it is not. */
const BELIEFS: [string, string, string][] = [
  ["message.outsiders", "SELECT count(*)::text FROM message WHERE EXISTS (SELECT FROM unnest(outsiders) o WHERE lower(o) IS DISTINCT FROM lower(answer_to) AND strpos(lower(coalesce(others::text, '')), lower(o)) = 0)", "messages have somebody outside who is neither the one that they answer to nor among the others"],
  ["entry.hides", "SELECT count(*)::text FROM entry WHERE hides IS NOT NULL", "menu entries hide something in the way that was before"],
  ["resting.area", "SELECT count(*)::text FROM resting", "areas are still done by the old program"],
  ["call.answer", "SELECT count(*)::text FROM call WHERE began IS NOT NULL AND began::text = '{}' AND answer IS NULL AND due IS NOT NULL", "jobs have been begun outside and nobody knows how they ended, so somebody has to look first"],
]

const [from, empty, to] = process.argv.slice(2).filter((one) => !one.startsWith("--")), flag = (name: string) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3)
if (!from || !empty || !to) { console.error("usage: bun over/over.ts postgres://.../DATABASE EMPTY.sqlite NEW.sqlite [--files=FOLDER]"); process.exit(2) }
const began = performance.now()
process.on("uncaughtException", (e) => { console.error(e instanceof Stop ? `STOPPED: ${e.message}` : e); process.exit(1) })
const step = (what: string) => console.log(`${((performance.now() - began) / 1000).toFixed(1).padStart(6)} s  ${what}`)
class Stop extends Error {}

const old = new Bun.SQL(from, { max: 1 })
const ask = async (text: string): Promise<(string | null)[][]> => (await old.unsafe(text).values()) as (string | null)[][]
if (existsSync(to)) rmSync(to)
copyFileSync(empty, to)
const now = new Database(to, { strict: true })
now.run("PRAGMA foreign_keys = OFF"); now.run("PRAGMA journal_mode = OFF"); now.run("PRAGMA synchronous = OFF"); now.run("PRAGMA cache_size = -200000")

// ── What there is on both sides ──

interface Column { name: string; type: string; needed: boolean }
const there = new Map<string, Map<string, Column>>(), tables = new Map<string, Map<string, { type: string; needed: boolean; to?: string }>>(), beside = new Map<string, string[]>()
await ask("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY")
for (const [table, name, type, nullable, given] of await ask("SELECT c.table_name, c.column_name, c.udt_name, c.is_nullable, c.column_default FROM information_schema.columns c JOIN information_schema.tables t USING (table_schema, table_name) WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE' ORDER BY 1, c.ordinal_position"))
  there.set(table!, (there.get(table!) ?? new Map()).set(name!, { name: name!, type: type!, needed: nullable === "NO" && given === null }))
for (const { name } of now.query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) {
  const columns = new Map<string, { type: string; needed: boolean; to?: string }>()
  for (const one of now.query<{ name: string; type: string; notnull: number; dflt_value: string | null; pk: number }, []>(`PRAGMA table_info("${name}")`).all()) columns.set(one.name, { type: one.type, needed: !!one.notnull && one.dflt_value === null && !one.pk })
  for (const one of now.query<{ from: string; table: string }, []>(`PRAGMA foreign_key_list("${name}")`).all()) { const column = columns.get(one.from); if (column) column.to = one.table }
  tables.set(name, columns)
  const kind = columns.get("id")?.to?.match(/^(.+)_all$/)?.[1]
  if (kind) beside.set(kind, [...(beside.get(kind) ?? []), name])
}
interface Field { type: string; links: string | null; formula: boolean }
const fields = new Map<string, Map<string, Field>>(), kinds: string[] = []
for (const [name] of await ask("SELECT name FROM kind ORDER BY made_at, name")) { kinds.push(name!); fields.set(name!, new Map()) }
for (const [kind, name, type, links, formula] of await ask("SELECT kind, name, type, links, (formula IS NOT NULL)::text FROM field")) fields.get(kind!)!.set(name!, { type: type!, links, formula: formula === "true" })
const kept = new Set(now.query<{ name: string }, []>("SELECT name FROM kind_all").all().map((one) => one.name))

// What a company has made itself gets its place here first, the way that the new program makes one.
const holds = (name: string, field: Field): [string, string][] => field.type === "money" ? [[name, "INTEGER"], [`${name}_in`, "TEXT"]] : field.type === "number" ? [[name, `ANY CHECK (typeof("${name}") <> 'text')`]] : field.type === "flag" ? [[name, `INTEGER CHECK ("${name}" IN (0, 1))`]]
  : field.type === "link" ? [[name, `INTEGER REFERENCES "${field.links}_all" ON DELETE SET NULL`]] : field.type === "any" ? [[name, "INTEGER REFERENCES record ON DELETE CASCADE"]] : field.type === "links" ? [] : [[name, "TEXT"]]
for (const kind of kinds) if (kind.startsWith("c_") && !tables.has(`${kind}_all`)) {
  now.run(`CREATE TABLE "${kind}_all" (id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE, trashed INTEGER NOT NULL DEFAULT 0) STRICT`); now.run(`CREATE VIEW "${kind}" AS SELECT * FROM "${kind}_all" WHERE trashed = 0`)
  tables.set(`${kind}_all`, new Map([["id", { type: "INTEGER", needed: false, to: "record" }], ["trashed", { type: "INTEGER", needed: false }]]))
}
for (const [kind, all] of fields) for (const [name, field] of all) if (name.startsWith("c_") && !field.formula && tables.has(`${kind}_all`)) for (const [column, type] of holds(name, field)) {
  if (tables.get(`${kind}_all`)!.has(column)) continue
  now.run(`ALTER TABLE "${kind}_all" ADD COLUMN "${column}" ${type}`); tables.get(`${kind}_all`)!.set(column, { type, needed: false, to: type.match(/REFERENCES "?(\w+)/)?.[1] })
}

// ── Where each column goes ──

interface Goes { column: string; type: string; table: string; at: string; holds?: Field }
const plan = new Map<string, Goes[]>(), special = new Set<string>(), nowhere: [string, string][] = [], lost: string[] = []
const said = (path: string) => NOWHERE[path] ?? NOWHERE[`${path.split(".")[0]}.*`]
const FLOOR = new Set(["record", "change", "call", "part", "naming"])
for (const [table, columns] of there) for (const { name, type } of columns.values()) {
  const path = `${table}.${name}`, why = said(path)
  if (why) { nowhere.push([path, why]); continue }
  if (FLOOR.has(table)) continue
  if (!kinds.includes(table)) { lost.push(path); continue }
  if (HOUSE.includes(name)) continue
  const field = fields.get(table)!.get(name)
  if (ELSEWHERE[path] && tables.has(ELSEWHERE[path].split(".")[0])) { special.add(path); if (!ELSEWHERE[path].includes(".")) continue }
  const [place, at] = ELSEWHERE[path]?.includes(".") ? ELSEWHERE[path].split(".") : [[`${table}_all`, ...(beside.get(table) ?? [])].find((one) => tables.get(one)?.has(name)), name]
  if (!place || !tables.get(place)?.has(at)) { lost.push(path); continue }
  plan.set(table, [...(plan.get(table) ?? []), { column: name, type, table: place, at, holds: field }])
}
for (const kind of kinds) if (!said(`${kind}.*`) && !tables.has(`${kind}_all`)) lost.push(`${kind}, a whole kind`)
if (lost.length) throw new Stop(`Nobody has said where these go, so nothing is brought: ${lost.join(", ")}`)
step(`${there.size} tables with ${[...there.values()].reduce((sum, one) => sum + one.size, 0)} columns there, ${tables.size} here. ${nowhere.length} columns go nowhere, each with a reason`)

// Whoever laid the database out has written down where each column goes. Where that is something else than here, one of us is wrong.
if (flag("map")) {
  const map = (await Bun.file(flag("map")!).json()).old as Record<string, { columns: Record<string, { to: string | string[] | null }> }>, other: string[] = []
  for (const [table, { columns }] of Object.entries(map)) for (const [name, { to }] of Object.entries(columns)) {
    const path = `${table}.${name}`, mine = plan.get(table)?.find((one) => one.column === name), place = mine ? `${mine.table}.${mine.at}` : said(path) ? null : special.has(path) ? ELSEWHERE[path] : undefined
    if (place === undefined || HOUSE.includes(name) || FLOOR.has(table)) continue
    if (!(to === null && place === null) && ![to].flat().some((one) => one !== null && place !== null && (one === place || one.split(".")[0] === place))) other.push(`${path} to ${place}, and in the map to ${to}`)
  }
  for (const table of plan.keys()) if (!map[table]) other.push(`${table} is not in the map`)
  console.log(other.length ? `Otherwise than the map:\n   ${other.join("\n   ")}` : "Everything goes where the map says.")
}

/** Where all the money in a row is of one currency, that stands there once. */
const shares = (goes: Goes) => goes.type === "price" && !tables.get(goes.table)!.has(`${goes.at}_in`)
const columns_in = (its: Goes[]) => [...its.flatMap((one) => (one.type === "price" && !shares(one) ? [one.at, `${one.at}_in`] : [one.at])), ...(its.some(shares) ? ["currency"] : [])]

// ── Records and acts ──

interface Rec { uid: string; kind: string; madeAt: string; madeBy: string | null; madeVia: string | null; changedAt: string | null; changedBy: string | null; changedVia: string | null; trashedAt: string | null; id: number; made?: Act; changed?: Act; trashed?: Act; lines: Line[] }
interface Act { at: string; by: string | null; via: string | null; why: string | null; acted: boolean; uid?: string; first?: Act; whole?: string; n: number; id: number }
interface Line { n: number; act: Act; was: Record<string, Json> | null; now: Record<string, Json>; rule: boolean }
const records = new Map<string, Rec>(), acts: Act[] = [], time = (column: string) => asked(column, "timestamptz")[0]
for (const kind of kinds) for (const [uid, madeAt, madeBy, madeVia, changedAt, changedBy, changedVia, trashedAt] of await ask(`SELECT t.id::text, ${time("made_at")}, t.made_by::text, t.made_via, ${time("changed_at")}, t.changed_by::text, t.changed_via, ${time("trashed_at")} FROM "${kind}" t`))
  if (!said(`${kind}.*`)) records.set(uid!, { uid: uid!, kind, madeAt: madeAt!, madeBy, madeVia, changedAt, changedBy, changedVia, trashedAt, id: 0, lines: [] })
const known = new Map<string, number>()
for (const [kind, count] of await ask("SELECT kind, count(*)::text FROM record GROUP BY 1")) known.set(kind!, Number(count))

// A reply from before Scope sent letters itself says to whom it went. That is said by a letter now, so each of those gets one.
interface Bare { reply: string; letter: string; subject: string | null; recipient: string; copies: string | null; sender: string; senderName: string | null; ended: string | null; knownAs: string | null; at: string }
const bare: Bare[] = []
if (special.has("reply.recipient")) for (const [reply, subject, recipient, copies, sender, senderName, ended, knownAs, at] of await ask(`SELECT t.id::text, h.subject, t.recipient, to_json(t.copies)::text, t.sender, t.sender_name, t.ended, t.known_as, ${time("made_at")} FROM reply t JOIN thread h ON h.id = t.thread WHERE t.letter IS NULL`)) {
  const hex = new Bun.CryptoHasher("sha256").update(`the letter of ${reply}`).digest("hex"), letter = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`, it = records.get(reply!)!
  bare.push({ reply: reply!, letter, subject, recipient: recipient!, copies, sender: sender!, senderName, ended, knownAs, at: at! })
  records.set(letter, { ...it, uid: letter, kind: "letter", lines: [], changedAt: null, trashedAt: null })
}
const letter_of = new Map(bare.map((one) => [one.reply, one.letter]))

const calls = new Map<string, Act>(), besides = new Map<string, Act>(), erased: [string, string, Act][] = [], left = { gone: 0, empty: 0, gaps: 0 }
const beside_of = (call: string | null, at: string, by: string | null, via: string | null, why: string | null, acted: boolean, n: number): Act => {
  let first = call ? calls.get(call) : undefined
  if (call && !first) { first = { at, by, via, why: null, acted: false, uid: call, n, id: 0 }; calls.set(call, first); acts.push(first) }
  if (first && !why) return first
  const mark = [call ?? "", call ? "" : at, by, via, why, acted].join("|"); let act = besides.get(mark)
  if (!act) { act = { at, by, via, why, acted, first, n: n + 0.5, id: 0 }; besides.set(mark, act); acts.push(act) }
  return act
}
/** An act that nothing in history tells of, such as when somebody brought a record along from an earlier program. */
const alone = new Map<string, Act>()
const unsaid = (at: string, by: string | null, via: string | null): Act => { const mark = `${at}|${by}|${via}`; let act = alone.get(mark); if (!act) { act = { at, by, via, why: null, acted: false, n: 0, id: 0 }; alone.set(mark, act); acts.push(act) } return act }
for (let after = "0"; ; ) {
  const lines = await ask(`SELECT t.n::text, ${time("at")}, t.call::text, t.by::text, t.via, t.rule, t.acted::text, t.kind, t.record::text, t.was::text, t.now::text FROM change t WHERE t.n > ${after} ORDER BY t.n LIMIT 20000`)
  for (const [n, at, call, by, via, rule, acted, kind, record, was, now_] of lines) {
    const act = beside_of(call, at!, by, via, rule, acted === "true", Number(n)), next = JSON.parse(now_ ?? "{}")
    if (next.erased === true) { erased.push([record!, kind!, act]); continue }
    const it = records.get(record!)
    if (!it) { left.gone++; continue }
    if (was === null && letter_of.has(record!)) next.letter = letter_of.get(record!)
    it.lines.push({ n: Number(n), act, was: was === null ? null : JSON.parse(was), now: next, rule: rule !== null })
  }
  if (lines.length < 20_000) break
  after = lines.at(-1)![0]!
}
for (const [id, cause] of await ask("SELECT c.id::text, c.cause::text FROM call c WHERE cause IS NOT NULL AND NOT EXISTS (SELECT FROM change x WHERE x.call = c.cause)")) { const act = calls.get(id!); if (act) act.whole = cause! }
const near = (one: string | null, other: string | null) => one !== null && other !== null && Math.abs(Date.parse(one) - Date.parse(other)) < 1_000
for (const it of records.values()) {
  const first = it.lines.find((one) => one.was === null)
  it.made = first && near(first.act.at, it.madeAt) ? first.act : unsaid(it.madeAt, it.madeBy, it.madeVia)
  const last = it.lines.findLast((one) => !one.rule && one.act.at === it.changedAt)
  it.changed = last?.act ?? (it.changedAt === null || near(it.changedAt, it.madeAt) ? it.made : unsaid(it.changedAt, it.changedBy, it.changedVia))
  if (it.trashedAt) it.trashed = it.lines.findLast((one) => one.now.trashed_at)?.act ?? unsaid(it.trashedAt, it.changedBy, it.changedVia)
}
acts.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.n - b.n))
acts.forEach((one, i) => { one.id = i + 1 })
;[...records.values()].sort((a, b) => (a.madeAt < b.madeAt ? -1 : a.madeAt > b.madeAt ? 1 : (a.lines[0]?.n ?? 0) - (b.lines[0]?.n ?? 0) || (a.uid < b.uid ? -1 : 1))).forEach((one, i) => { one.id = i + 1 })
step(`${records.size} records, ${acts.length} acts and ${erased.length} that were erased`)

// ── Writing ──

const insert = (table: string, columns: string[]) => now.prepare(`INSERT INTO "${table}" (${columns.map((one) => `"${one}"`).join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`)
now.run("BEGIN")
// The empty one has the release's own records. The company has the same ones by the same ids, with what people have changed in them.
for (const [name, columns] of tables) if (columns.get("id")?.to || ["change", "act", "record", "erased", "answer", "job"].includes(name)) now.run(`DELETE FROM "${name}"`)
const member = (uid: string | null) => (uid === null ? null : (records.get(uid)?.id ?? null))
const act = insert("act", ["id", "uid", "at", "by", "via", "why", "acted", "call", "whole"])
for (const one of acts) act.run(one.id, one.uid ?? null, one.at, member(one.by), one.via, one.why, one.acted ? 1 : 0, one.first?.id ?? null, one.whole ?? null)
const record = insert("record", ["id", "uid", "kind", "made", "changed", "trashed"])
for (const one of [...records.values()].sort((a, b) => a.id - b.id)) record.run(one.id, one.uid, one.kind, one.made!.id, one.changed!.id, one.trashed?.id ?? 0)
const gone = insert("erased", ["uid", "kind", "act"])
for (const [uid, kind, one] of new Map(erased.map((one) => [one[0], one])).values()) if (!records.has(uid)) gone.run(uid, kind, one.id)

if (bare.length) { const letter = insert("letter_all", ["id", "trashed", "subject", "recipient", "copies", "sender", "sender_name", "goes_by", "sent_at", "held", "known_as"]); for (const one of bare) letter.run(records.get(one.letter)!.id, 0, one.subject ? `Re: ${one.subject}` : "", one.recipient, one.copies === null || one.copies === "[]" ? null : tight(one.copies), one.sender, one.senderName, "reply.send", one.ended === "sent" ? one.at : null, one.ended === "sent" ? null : one.ended === "held" ? "held" : "Nobody knows how it ended.", one.knownAs) }

/** What stands in a column, as it is written here. */
function value(text: string | null, goes: Goes, at: string): unknown {
  if (text === null) return null
  if (goes.type === "uuid") { const id = records.get(text)?.id; if (id === undefined) throw new Stop(`${at} leads to ${text}, which is no record`); return id }
  if (goes.type === "bool") return Number(text)
  if (goes.type === "numeric" || goes.type === "int4" || goes.type === "int8") return number(text, at)
  if (goes.type === "jsonb" || goes.type === "json" || goes.type.startsWith("_")) { const json = tight(text); return json === "[]" && !tables.get(goes.table)!.get(goes.at)!.needed ? null : json }
  return text
}
const counts = new Map<string, number>(), states = new Map<string, Record<string, Json>>()
for (const kind of kinds) {
  if (said(`${kind}.*`)) continue
  const all = plan.get(kind) ?? [], own = `${kind}_all`, places = [own, ...new Set(all.map((one) => one.table).filter((one) => one !== own))]
  const picks = all.flatMap((one) => asked(one.column, one.type)), writes = new Map(places.map((place) => { const its = all.filter((one) => one.table === place); return [place, insert(place, ["id", ...(place === own ? ["trashed"] : []), ...columns_in(its)])] }))
  let count = 0
  for (let after = "00000000-0000-0000-0000-000000000000"; ; ) {
    const rows = await ask(`SELECT t.id::text${picks.map((one) => `, ${one}`).join("")} FROM "${kind}" t WHERE t.id > '${after}' ORDER BY t.id LIMIT 5000`)
    for (const row of rows) {
      const it = records.get(row[0]!)!, values = new Map<string, unknown[]>(places.map((place) => [place, []])), state: Record<string, Json> = { trashed_at: it.trashedAt }, its_currency = new Map<string, string>()
      let i = 1
      for (const one of all) {
        const at = `${kind}.${one.column} of ${it.uid}`, stood = row[i++], text = stood ?? (kind === "reply" && one.column === "letter" ? letter_of.get(it.uid)! : null)
        if (one.type === "price") { const amount = text === null ? null : hundredths(text, at), currency = row[i++]; values.get(one.table)!.push(amount, ...(shares(one) ? [] : [amount === null ? null : currency]))
          if (shares(one) && amount !== null) { const before = its_currency.get(one.table); if (before && before !== currency) throw new Stop(`${at} is in ${currency}, and the rest of it in ${before}`); its_currency.set(one.table, currency!) }
          state[one.column] = amount === null ? null : { amount: amount / 100, currency: currency! }; continue }
        const it_is = value(text, one, at)
        values.get(one.table)!.push(it_is)
        state[one.column] = one.holds?.type === "secret" ? (text === null ? null : true) : text === null || it_is === null ? null : one.type === "uuid" || !/bool|json|^_|numeric|int/.test(one.type) ? text : one.type === "bool" ? it_is === 1 : /json|^_/.test(one.type) ? JSON.parse(text) : Number(it_is)
      }
      states.set(it.uid, state)
      try { for (const place of places) { const its = values.get(place)!; if (all.some((one) => one.table === place && shares(one))) its.push(its_currency.get(place) ?? null); if (place === own) writes.get(place)!.run(it.id, it.trashed?.id ?? 0, ...(its as never[])); else if (its.some((one) => one !== null)) writes.get(place)!.run(it.id, ...(its as never[])) } } catch (e) { throw new Stop(`The ${kind} ${it.uid} does not fit: ${(e as Error).message}`) }
      count++
    }
    if (rows.length < 5000) break
    after = rows.at(-1)![0]!
  }
  counts.set(kind, count)
}
step(`${[...counts.values()].reduce((sum, one) => sum + one, 0)} rows of ${counts.size} kinds`)

// ── History ──

/** A line holds only what stood there before, so each has to join on to the next. Where one was written past history, such as by the program that
 * brought the company over the last time, a line of its own says so in between. */
interface Written { act: number; record: number; was: string | null; n: number }
const written: Written[] = [], gaps = new Map<string, number>()
for (const it of records.values()) {
  const types = fields.get(it.kind)!, state = { ...states.get(it.uid)! }, is_own = (name: string) => name === "trashed_at" || (name in state && name !== "used_at")
  const type = (name: string) => (name === "trashed_at" ? "time" : (types.get(name)?.type ?? "text")), tell = (name: string, value: Json) => told(value, type(name))
  for (const name of Object.keys(state)) state[name] = tell(name, state[name])
  for (const line of [...it.lines].reverse()) {
    const names = line.was === null ? Object.keys(state).filter(is_own) : Object.keys(line.now).filter(is_own), gap: Record<string, Json> = {}, after = { ...state }
    for (const name of names) { const then = tell(name, line.now[name] ?? null); if (!same(then, state[name])) { gap[name] = then; state[name] = then } }
    if (Object.keys(gap).length) {
      left.gaps++
      for (const name of Object.keys(gap)) gaps.set(`${it.kind}.${name}`, (gaps.get(`${it.kind}.${name}`) ?? 0) + 1)
      if (process.argv.includes("--gaps")) console.log(`   ${it.kind} ${it.uid} line ${line.n}: ${JSON.stringify(gap)} became ${JSON.stringify(Object.keys(gap).map((name) => after[name]))}`)
      written.push({ act: line.act.id, record: it.id, was: JSON.stringify(gap), n: line.n + 0.5 })
    }
    if (line.was === null) { written.push({ act: line.act.id, record: it.id, was: null, n: line.n }); continue }
    const was: Record<string, Json> = {}
    for (const name of names) { was[name] = tell(name, line.was[name] ?? null); state[name] = was[name] }
    if (names.length) written.push({ act: line.act.id, record: it.id, was: JSON.stringify(was), n: line.n }); else left.empty++
  }
}
written.sort((a, b) => a.n - b.n)
const change = insert("change", ["id", "act", "record", "was"])
written.forEach((one, i) => change.run(i + 1, one.act, one.record, one.was))
step(`${written.length} lines of history. ${left.gaps} of them join what was written past it${gaps.size ? ` (${[...gaps].map(([name, n]) => `${name} ${n}`).join(", ")})` : ""}, ${left.empty} said only what fields had that are gone, and ${left.gone} were about kinds that go nowhere`)

// ── What has a place of its own ──

if (special.has("address.ways_out")) { const way = insert("way_out", ["token", "address"]); for (const [id, token] of await ask("SELECT id::text, unnest(ways_out) FROM address WHERE ways_out IS NOT NULL")) way.run(token, records.get(id!)!.id) }
if (special.has("mailing.figures")) {
  const names = [...tables.get("mailing_result")!.keys()].filter((one) => one !== "id"), result = insert("mailing_result", ["id", ...names])
  for (const [id, figures, counted] of await ask("SELECT id::text, figures::text, counted::text FROM mailing WHERE coalesce(figures, counted) IS NOT NULL")) {
    const all = { ...JSON.parse(counted ?? "{}"), ...JSON.parse(figures ?? "{}") } as Record<string, Json>, odd = Object.keys(all).filter((one) => !names.includes(one))
    if (odd.length) throw new Stop(`The figures of the mailing ${id} have ${odd.join(", ")}, which nobody has given a place`)
    result.run(records.get(id!)!.id, ...(names.map((one) => { const it = all[one] ?? null; return it !== null && typeof it === "object" ? JSON.stringify(it) : it }) as never[]))
  }
}
if (tables.has("naming")) { now.run("DELETE FROM naming"); for (const [key, word] of await ask("SELECT key, word FROM naming")) insert("naming", ["key", "word"]).run(key, word) }
if (tables.has("self") && there.has("naming")) for (const [key, word] of await ask("SELECT key, word FROM naming")) { const self = insert("self", ["name", "value"]); now.run("DELETE FROM self WHERE name IN ('key', 'word')"); self.run("key", key); if (word) self.run("word", word) }

// Work that is still to be done. What comes round by itself the new program leaves for itself.
const jobs = await ask(`SELECT t.id::text, t.via, t.role, t.cause::text, t.steps::text, ${time("due")}, t.tries::text, t.away::int::text, t.began::text, t.trouble, ${time("at")}, t.by::text FROM call t WHERE steps IS NOT NULL AND answer IS NULL AND timer IS NULL ORDER BY at, id`)
if (jobs.length) {
  const columns = tables.get("job")!, has = ["uid", "does", "input", "record", "act", "role", "due", "tries", "away", "began", "trouble"].filter((one) => columns.has(one)), job = insert("job", has)
  let n = acts.length
  for (const [uid, via, role, cause, steps, due, tries, away, began_, trouble, at, by] of jobs) {
    const [one] = JSON.parse(steps!) as { do: string; with?: Record<string, Json> }[], about = Object.values(one.with ?? {}).find((id): id is string => typeof id === "string" && records.has(id))
    let left_by = cause ? calls.get(cause)?.id : undefined
    if (!left_by) { left_by = ++n; act.run(n, null, at, member(by), via, null, 0, null, null) }
    const all: Record<string, unknown> = { uid, does: one.do, input: JSON.stringify(one.with ?? {}), record: about ? records.get(about)!.id : null, act: left_by, role, due, tries: Number(tries), away: Number(away), began: columns.get("began")?.type === "INTEGER" ? (began_ ? 1 : 0) : began_, trouble }
    job.run(...(has.map((name) => all[name]) as never[]))
  }
}

const folder = flag("files"), parts = tables.get("part")
let bytes = 0, files = 0
if (parts) {
  const has = ["record", "n", "size", "begins"].filter((one) => parts.has(one)), part = insert("part", has)
  for (const [id, n, size, begins] of await ask("SELECT p.record::text, p.n::text, length(p.bytes)::text, (coalesce(sum(length(p.bytes)) OVER (PARTITION BY p.record ORDER BY p.n ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0))::text FROM part p ORDER BY p.record, p.n")) {
    const it = records.get(id!); if (!it) continue
    const all: Record<string, unknown> = { record: it.id, n: Number(n), size: Number(size), begins: Number(begins) }
    part.run(...(has.map((name) => all[name]) as never[])); bytes += Number(size); files++
    if (folder) { const [[data]] = (await old.unsafe(`SELECT bytes FROM part WHERE record = '${id}' AND n = ${n}`).values()) as Uint8Array[][]; mkdirSync(`${folder}/${id}`, { recursive: true }); writeFileSync(`${folder}/${id}/${n}`, data) }
  }
}
now.run("COMMIT")
step(`${jobs.length} jobs, and ${files} parts of files with ${(bytes / 1048576).toFixed(1)} MB${folder ? `, in ${folder}` : ", which stay behind since no folder was named"}`)

// ── The proof ──

const wrong: string[] = []
for (const [path, question, what] of BELIEFS) { const [table, column] = path.split("."); if (!there.get(table)?.has(column)) continue; const [[n]] = await ask(question); if (n !== "0") wrong.push(`${n} ${what}`) }
const says = (what: string, there_: unknown, here: unknown) => { if (String(there_) !== String(here)) wrong.push(`${what}: ${there_} there and ${here} here`) }
for (const one of now.query<{ table: string; rowid: number; parent: string }, []>("PRAGMA foreign_key_check").all().slice(0, 20)) wrong.push(`${one.table} ${one.rowid} leads to nothing in ${one.parent}`)
for (const one of now.query<{ integrity_check: string }, []>("PRAGMA integrity_check").all()) if (one.integrity_check !== "ok") wrong.push(one.integrity_check)
for (const [kind, count] of counts) { says(`rows of ${kind}`, count + (kind === "letter" ? bare.length : 0), now.query<{ n: number }, []>(`SELECT count(*) AS n FROM "${kind}_all"`).get()!.n); says(`records of ${kind}`, (known.get(kind) ?? 0) + (kind === "letter" ? bare.length : 0), now.query<{ n: number }, [string]>("SELECT count(*) AS n FROM record WHERE kind = ?").get(kind)!.n) }
// Each column by itself, added up by PostgreSQL there and by SQLite here: how many have something, and a sum over all of what it is.
for (const [kind, all] of plan) for (const one of all) {
  const it = `t."${one.column}"`, at = `x."${one.at}"`, blank = /^_/.test(one.type) ? `NULLIF(cardinality(${it}), 0)` : /^json/.test(one.type) ? `NULLIF(${it}::text, '[]')` : one.type === "price" ? `(${it}).amount` : it
  const [[filled, sum]] = await ask(`SELECT count(${blank})::text, ${one.type === "text" ? `coalesce(sum(length(${it})), 0)::text` : one.type === "numeric" ? `coalesce(round(sum(${it}), 3), 0)::text` : one.type === "price" ? `coalesce(sum(round((${it}).amount * 100)), 0)::text` : one.type === "bool" ? `count(*) FILTER (WHERE ${it})::text` : "'0'"} FROM "${kind}" t`)
  const here = now.query<{ filled: number; sum: number }, []>(`SELECT count(${/^_|^json/.test(one.type) ? `nullif(${at}, '[]')` : at}) AS filled, ${one.type === "text" ? `coalesce(sum(length(${at})), 0)` : one.type === "numeric" ? `coalesce(round(sum(${at}), 3), 0)` : one.type === "price" || one.type === "bool" ? `coalesce(sum(${at}), 0)` : "0"} AS sum FROM "${one.table}" x`).get()!
  if (kind === "letter" && bare.length || kind === "reply" && one.column === "letter") continue // which have more here than there, and are held against each other one by one
  says(`${kind}.${one.column} filled`, filled, here.filled); if (Math.abs(Number(sum) - here.sum) > 0.01) says(`${kind}.${one.column} added up`, sum, here.sum)
}
// And every row by itself: what PostgreSQL says of it, against what is read back out of the file.
for (const [kind, all] of plan) {
  const own = `${kind}_all`, others = [...new Set(all.map((one) => one.table).filter((one) => one !== own))]
  const rows = now.query<Record<string, unknown>, []>(`SELECT r.uid AS "uid of it"${all.map((one, i) => { const at = `${one.table === own ? "t" : `"${one.table}"`}."${one.at}"`; return one.type === "uuid" ? `, (SELECT uid FROM record WHERE id = ${at}) AS "c${i}"` : one.type === "price" ? `, ${at} AS "c${i}", ${shares(one) ? `"${one.table}".currency` : `${at.slice(0, -1)}_in"`} AS "i${i}"` : `, ${at} AS "c${i}"` }).join("")} FROM "${own}" t JOIN record r ON r.id = t.id${others.map((one) => ` LEFT JOIN "${one}" ON "${one}".id = t.id`).join("")}`)
  for (const row of rows.iterate()) {
    const state = states.get(row["uid of it"] as string)
    if (!state && bare.some((one) => one.letter === row["uid of it"])) continue
    if (!state) { wrong.push(`${kind} ${row["uid of it"]} is here and not there`); continue }
    all.forEach((one, i) => {
      const has = row[`c${i}`] === "[]" ? null : row[`c${i}`], is: Json = has === null ? null : one.holds?.type === "secret" ? true : one.type === "bool" ? has === 1 : one.type === "price" ? { amount: Number(has) / 100, currency: String(row[`i${i}`]) } : /json|^_/.test(one.type) ? JSON.parse(String(has)) : /numeric|int/.test(one.type) ? Number(has) : String(has)
      const was = /^_|^json/.test(one.type) && Array.isArray(state[one.column]) && !(state[one.column] as Json[]).length ? null : state[one.column]
      if (!same(is, was)) wrong.push(`${kind}.${one.column} of ${row["uid of it"]}: ${JSON.stringify(was)?.slice(0, 80)} there and ${JSON.stringify(is).slice(0, 80)} here`)
    })
  }
}
// History as the new program tells it: what came instead of something is what the next line has, or what stands there now.
{
  const lines = new Map<string, { id: number; was: string | null; at: string; by: string | null; via: string | null; why: string | null; call: string | null }[]>()
  for (const one of now.query<any, []>("SELECT c.id, r.uid, c.was, a.at, b.uid AS by, a.via, a.why, coalesce(f.uid, a.uid) AS call FROM change c JOIN record r ON r.id = c.record JOIN act a ON a.id = c.act LEFT JOIN act f ON f.id = a.call LEFT JOIN record b ON b.id = a.by ORDER BY c.id").iterate()) lines.set(one.uid, [...(lines.get(one.uid) ?? []), one])
  let last = 0
  for (const it of records.values()) {
    const state = { ...(states.get(it.uid) ?? {}) }, types = fields.get(it.kind)!, type = (name: string) => (name === "trashed_at" ? "time" : (types.get(name)?.type ?? "text")), tell = (name: string, value: Json) => told(value, type(name))
    for (const name of Object.keys(state)) state[name] = tell(name, state[name])
    const mine = (lines.get(it.uid) ?? []).toReversed(), theirs = it.lines.toReversed()
    let i = 0
    for (const line of theirs) {
      const names = (line.was === null ? Object.keys(state) : Object.keys(line.now)).filter((name) => name in state && name !== "used_at")
      if (line.was !== null && !names.length) continue
      // Those that only join two others are passed, and each of them has to bring the state to where this line left it.
      let one = mine[i++]
      while (one && one.was !== null && !(line.was !== null && Object.keys(JSON.parse(one.was)).sort().join() === names.toSorted().join() && names.every((name) => same(JSON.parse(one!.was!)[name] ?? null, tell(name, line.was![name] ?? null)) && same(state[name], tell(name, line.now[name] ?? null))))) { Object.assign(state, JSON.parse(one.was)); one = mine[i++] }
      last++
      const at = `history of ${it.kind} ${it.uid}, line ${line.n}`
      if (!one) { wrong.push(`${at} has not come along`); break }
      for (const name of names) if (!same(state[name], tell(name, line.now[name] ?? null))) wrong.push(`${at}: ${name} became ${JSON.stringify(line.now[name])?.slice(0, 80)} there and ${JSON.stringify(state[name])?.slice(0, 80)} here`)
      if (one.was !== null) Object.assign(state, JSON.parse(one.was))
      const hand = line.act, by = hand.by !== null && records.has(hand.by) ? hand.by : null
      if (one.at !== hand.at || one.by !== by || one.via !== hand.via || one.why !== hand.why || one.call !== ((hand.first ?? hand).uid ?? null)) wrong.push(`${at}: another hand, ${JSON.stringify([hand.at, by, hand.via, hand.why])} there and ${JSON.stringify([one.at, one.by, one.via, one.why])} here`)
    }
  }
  step(`${last} lines of history told again${wrong.length ? "" : ", and the same"}`)
}
for (const [uid] of erased) if (!records.has(uid) && !now.query("SELECT 1 FROM erased WHERE uid = ?").get(uid)) wrong.push(`${uid} was erased, and nothing says so here`)
now.run("PRAGMA optimize"); now.run("ANALYZE"); now.run("VACUUM"); now.close(); await old.close()
step(`the file has ${(Bun.file(to).size / 1048576).toFixed(1)} MB`)
for (const [path, why] of nowhere) if (process.argv.includes("--why")) console.log(`   left there: ${path}, since ${why}`)
if (rounded.length) console.log(`Not to the last digit, ${rounded.length} times: ${rounded.slice(0, 10).join("; ")}`)
if (wrong.length) { console.log(`NOT WHOLE. ${wrong.length} things are otherwise:\n   ${wrong.slice(0, 40).join("\n   ")}`); process.exit(1) }
console.log("Everything that was there is here.")
