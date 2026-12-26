#!/usr/bin/env bun
// Brings a company from today's PostgreSQL over to one SQLite file, and shows that everything has come along.
//
//     bun over/over.ts postgres://.../scope EMPTY.sqlite NEW.sqlite --files=FOLDER
//
// With --map=FILE it says where that goes another way than the layout's own map, with --why what stays behind and why, and with --gaps each line
// that had to be written because something had been changed past history.
//
// EMPTY is a database that the new program has made and nobody has used. NEW is what comes of it. FOLDER gets the bytes of files in parts of
// 1 MB, by the names that they have in R2. Nothing is written to PostgreSQL, and all of it is read as it stood at one moment.
//
// NEW gets its name when all of it is there and has been held against the old. Until then, or when something is otherwise, it is NEW.part, so it can
// be ended at any moment and begun again.
//
// What goes where: a field of a kind goes to the column of its name, in the table of its kind or in one beside it. What goes elsewhere stands in
// `ELSEWHERE`, and what goes nowhere in `NOWHERE` with the reason. A column in PostgreSQL that is in neither, and one here that must have a value and
// gets none, stop it before anything is written.
//
// What describes the company's kinds, fields, roles and rights comes along as people have changed it. What a release has said of them, such as how a
// figure is worked out, the new program says anew when it first starts with the file, as after any release. What came with a release of today's and is
// in none of the new one's stays behind.
//
// What is worked out is not brought: names, search, who was last in touch. The new program makes those anew when it starts with the file.
import { Database } from "bun:sqlite"
import { closeSync, copyFileSync, existsSync, fsyncSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { asked, hundredths, moment, number, rounded, same, tight, told, type Json } from "./values.ts"

const HOUSE = ["id", "made_at", "made_by", "made_via", "changed_at", "changed_by", "changed_via", "trashed_at"]
/** Columns whose place has another name, or that need more than their type says. What does it stands in `special`. */
const ELSEWHERE: Record<string, string> = {
  "company.kleer_said": "company_books.said", "connection.place": "sorting_place.place", "connection.checked_at": "sorting_place.checked_at", "address.ways_out": "way_out", "mailing.figures": "mailing_result", "mailing.counted": "mailing_result", "pass.used_at": "pass_used.at",
  "reply.recipient": "letter_all", "reply.copies": "letter_all", "reply.sender": "letter_all", "reply.sender_name": "letter_all", "reply.ended": "letter_all", "reply.known_as": "letter_all",
}
const NOWHERE: Record<string, string> = {
  "message.outsiders": "it is the one that a message answers to and the addresses in `others`, and was always filled from those", "entry.hides": "takes_away came in its place, and it was never used",
  "mailed.email": "its letter says to whom it went, and of one that was held back nobody needs it",
  "delivery.*": "it only said that a mail had come, and the mail is here itself", "resting.*": "no old program stands beside this one any more", "word.*": "search is made anew", "latest.*": "it is worked out anew", "once.*": "what was done once in PostgreSQL says nothing of SQLite",
  "backup.*": "it is about copies of PostgreSQL", "change.kind": "the record says it", "change.now": "it is what the next line about the field has, or what stands there now",
}

/** What today works out each time that somebody looks, and the new program writes down once, so nobody would work it out again. In SQL there. */
const FIGURES: Record<string, { type: string; is: string }> = {
  // Without it nobody knows when the papers of somebody who once applied have to go.
  "application.closed_at": { type: "timestamptz", is: "(CASE WHEN t.confirmed_at IS NOT NULL THEN case_closed(t.id, t.stage, t.closed_on) END)" },
}

/** Records of a kind that comes along which do not: what they say is said elsewhere. That a letter arrived is a line beside it. */
// Those that a mailing still has to go to stand in its jobs, and get their line when it goes. One that has a line and no letter counts as having got it.
const ALIVE = "SELECT id FROM mailing WHERE stopped_at IS NULL AND figures IS NULL"
const APART: Record<string, string> = { mailed: `letter IS NULL AND held IS NULL AND trashed_at IS NULL AND mailing IN (${ALIVE})`, report: "what = 'sent' OR (what = 'delivered' AND letter IS NOT NULL)" }
const all_of = (kind: string) => (APART[kind] ? `(SELECT * FROM "${kind}" WHERE NOT (${APART[kind]}))` : `"${kind}"`)

/** What has to be so for a reason above to be true. Each asks for those of which it is not. */
const BELIEFS: [string, string, string][] = [
  ["report.what", "SELECT count(*)::text FROM report p JOIN letter l ON l.id = p.letter WHERE p.what = 'sent' AND l.sent_at IS NULL", "letters were sent, as Amazon says, and say nothing of it themselves"],
  ["entry.hides", "SELECT count(*)::text FROM entry WHERE hides IS NOT NULL", "menu entries hide something in the way that was before"],
  ["resting.area", "SELECT count(*)::text FROM resting", "areas are still done by the old program"],
  ["call.answer", "SELECT count(*)::text FROM call WHERE began IS NOT NULL AND began::text = '{}' AND answer IS NULL AND due IS NOT NULL", "jobs have been begun outside and nobody knows how they ended, so somebody has to look first"],
]

/** What each mailing came to that this program sent, which today is counted whenever somebody looks. A no belongs to the last mailing before it. */
const CAME_OF = `
  WITH copy AS (SELECT c.id, c.mailing, c.address, l.id AS letter, l.sent_at FROM mailed c JOIN letter l ON l.id = c.letter WHERE l.sent_at IS NOT NULL),
    said AS (SELECT p.*, r.what, coalesce(r.words, '') AS words FROM copy p JOIN report r ON r.letter = p.letter),
    arrived AS (SELECT letter FROM said WHERE what = 'delivered'),
    no AS (SELECT DISTINCT ON (k.id) k.id, k.address, k.happened, p.mailing, p.sent_at FROM consent k JOIN copy p ON p.address = k.address AND p.sent_at <= k.happened WHERE k.about = 'newsletters' AND k.said = 'no' ORDER BY k.id, p.sent_at DESC),
    seen AS (SELECT p.mailing, x.opened_at, coalesce(x.clicks, '[]') AS clicks FROM measured x JOIN copy p ON p.id = x.mailed)
  SELECT m.id::text, json_strip_nulls(json_build_object('gone', (SELECT count(*) FROM copy p WHERE p.mailing = m.id),
    'delivered', (SELECT count(DISTINCT letter) FROM said s WHERE s.mailing = m.id AND what = 'delivered'), 'complained', (SELECT count(DISTINCT letter) FROM said s WHERE s.mailing = m.id AND what = 'complained'),
    'bounced', (SELECT count(DISTINCT letter) FROM said s WHERE s.mailing = m.id AND (what = 'bounced' OR what IN ('passing', 'unclear') AND NOT (words ~ '^(General|Undetermined)' AND letter IN (SELECT letter FROM arrived)))),
    'left', (SELECT count(DISTINCT n.address) FROM no n WHERE n.mailing = m.id), 'measured', (SELECT nullif(count(*), 0) FROM seen x WHERE x.mailing = m.id),
    'opened', (SELECT nullif(count(*), 0) - count(*) FILTER (WHERE opened_at IS NULL AND clicks = '[]') FROM seen x WHERE x.mailing = m.id), 'clicked', (SELECT nullif(count(*), 0) - count(*) FILTER (WHERE clicks = '[]') FROM seen x WHERE x.mailing = m.id),
    'links', (SELECT json_agg(json_build_object('link', link, 'people', people) ORDER BY people DESC, link) FROM (SELECT k ->> 'link' AS link, count(*) AS people FROM seen x, jsonb_array_elements(x.clicks) k WHERE x.mailing = m.id AND k ->> 'link' IS NOT NULL GROUP BY 1) y)))::text
  FROM mailing m WHERE m.id IN (SELECT mailing FROM copy)`

const [from, empty, to] = process.argv.slice(2).filter((one) => !one.startsWith("--")), flag = (name: string) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3)
if (!from || !empty || !to) { console.error("usage: bun over/over.ts postgres://.../DATABASE EMPTY.sqlite NEW.sqlite [--files=FOLDER]"); process.exit(2) }
const began = performance.now()
process.on("uncaughtException", (e) => { console.error(e instanceof Stop ? `STOPPED: ${e.message}` : e); process.exit(1) })
const step = (what: string) => console.log(`${((performance.now() - began) / 1000).toFixed(1).padStart(6)} s  ${what}`)
class Stop extends Error {}
/** For a trial while the new program has not got everything yet: what has no place is left behind and named, with whatever cannot be without it. A
 * real company is never brought so. */
const lax = process.argv.includes("--as-far-as-it-goes"), behind: string[] = []

const old = new Bun.SQL(from, { max: 1 })
const ask = async (text: string): Promise<(string | null)[][]> => (await old.unsafe(text).values()) as (string | null)[][]
const making = `${to}.part`
for (const one of [to, making, `${making}-journal`]) if (existsSync(one)) rmSync(one)
copyFileSync(empty, making)
const now = new Database(making, { strict: true })
now.run("PRAGMA foreign_keys = OFF"); now.run("PRAGMA journal_mode = OFF"); now.run("PRAGMA synchronous = OFF"); now.run("PRAGMA cache_size = -200000")

// ── What there is on both sides ──

interface Column { name: string; type: string; needed: boolean }
const there = new Map<string, Map<string, Column>>(), tables = new Map<string, Map<string, { type: string; needed: boolean; to?: string; made?: boolean }>>(), beside = new Map<string, string[]>()
await ask("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY")
for (const [table, name, type, nullable, given] of await ask("SELECT c.table_name, c.column_name, c.udt_name, c.is_nullable, c.column_default FROM information_schema.columns c JOIN information_schema.tables t USING (table_schema, table_name) WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE' ORDER BY 1, c.ordinal_position"))
  there.set(table!, (there.get(table!) ?? new Map()).set(name!, { name: name!, type: type!, needed: nullable === "NO" && given === null }))
for (const { name } of now.query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) {
  const columns = new Map<string, { type: string; needed: boolean; to?: string; made?: boolean }>()
  // `made` is one that the table works out itself, so nobody writes it.
  for (const one of now.query<{ name: string; type: string; notnull: number; dflt_value: string | null; pk: number; hidden: number }, []>(`PRAGMA table_xinfo("${name}")`).all()) columns.set(one.name, { type: one.type, needed: !!one.notnull && one.dflt_value === null && !one.pk && one.hidden === 0, made: one.hidden > 1 })
  for (const one of now.query<{ from: string; table: string }, []>(`PRAGMA foreign_key_list("${name}")`).all()) { const column = columns.get(one.from); if (column) column.to = one.table }
  tables.set(name, columns)
  // One that stands beside a kind leads to its table, or to the record itself and has the kind's name before its own.
  const kind = columns.get("id")?.to?.match(/^(.+)_all$/)?.[1] ?? (columns.get("id")?.to === "record" && !name.endsWith("_all") ? name.match(/^([a-z]+)_/)?.[1] : undefined)
  if (kind) beside.set(kind, [...(beside.get(kind) ?? []), name])
}
interface Field { type: string; links: string | null; formula: boolean }
const fields = new Map<string, Map<string, Field>>(), kinds: string[] = []
for (const [name] of await ask("SELECT name FROM kind ORDER BY made_at, name")) { kinds.push(name!); fields.set(name!, new Map()) }
for (const [kind, name, type, links, formula] of await ask("SELECT kind, name, type, links, (formula IS NOT NULL)::text FROM field")) fields.get(kind!)!.set(name!, { type: type!, links, formula: formula === "true" })
// On the way back these are what the company has made in the new one, of which the old one has the places and no word yet.
if (flag("plan")) {
  for (const { name } of now.query<{ name: string }, []>("SELECT name FROM kind_all WHERE name GLOB 'c_*'").all()) if (!fields.has(name) && there.has(name)) { kinds.push(name); fields.set(name, new Map()) }
  for (const one of now.query<{ kind: string; name: string; type: string; links: string | null; formula: number }, []>("SELECT kind, name, type, links, formula IS NOT NULL AS formula FROM field_all WHERE name GLOB 'c_*'").all()) { const all = fields.get(one.kind); if (all && !all.has(one.name)) all.set(one.name, { type: one.type, links: one.links, formula: !!one.formula }) }
}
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

interface Goes { column: string; type: string; table: string; at: string; holds?: Field; is?: string }
const plan = new Map<string, Goes[]>(), special = new Set<string>(), nowhere: [string, string][] = [], lost: string[] = []
const said = (path: string) => NOWHERE[path] ?? NOWHERE[`${path.split(".")[0]}.*`]
for (const [kind, all] of fields) for (const [name, field] of all) {
  // A figure there that has a column of its own here.
  const path = `${kind}.${name}`, place = [`${kind}_all`, ...(beside.get(kind) ?? [])].find((one) => tables.get(one)?.has(name) && !tables.get(one)!.get(name)!.made)
  if (!field.formula || !place || said(`${kind}.*`) || there.get(kind)?.has(name) || ELSEWHERE[path] || !tables.has(`${kind}_all`)) continue
  const one = FIGURES[path]
  if (one) plan.set(kind, [...(plan.get(kind) ?? []), { column: name, type: one.type, table: place, at: name, holds: field, is: one.is }])
  else if (place === `${kind}_all`) lost.push(`${path}, a figure that the new program writes down`)
}
for (const kind of kinds) if (!said(`${kind}.*`) && !tables.has(`${kind}_all`)) { NOWHERE[`${kind}.*`] = "the new program has no such kind yet"; behind.push(kind) }
const FLOOR = new Set(["record", "change", "call", "part", "naming"])
for (const [table, columns] of there) for (const { name, type } of columns.values()) {
  const path = `${table}.${name}`, why = kinds.includes(table) && tables.get(`${table}_all`)?.has(name) ? undefined : said(path)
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
if (lax) for (const path of lost.splice(0)) { NOWHERE[path] = "the new program has no place for it yet"; nowhere.push([path, NOWHERE[path]]); behind.push(path) }
if (lost.length) throw new Stop(`Nobody has said where these go, so nothing is brought: ${lost.join(", ")}`)
step(`${there.size} tables with ${[...there.values()].reduce((sum, one) => sum + one.size, 0)} columns there, ${tables.size} here. ${nowhere.length} columns go nowhere, each with a reason`)

/** Where all the money in a row is of one currency, that stands there once. */
const shares = (goes: Goes) => goes.type === "price" && !tables.get(goes.table)!.has(`${goes.at}_in`)

// The way back goes by the same.
if (flag("plan")) {
  writeFileSync(flag("plan")!, JSON.stringify({ each: Number(now.query<{ sql: string }, []>("SELECT sql FROM sqlite_master WHERE name = 'record'").get()!.sql.match(/\(id \/ (\d+)\)/)?.[1] ?? 0), kinds: kinds.filter((kind) => !said(`${kind}.*`) && tables.has(`${kind}_all`)), apart: APART,
    plan: Object.fromEntries([...plan].map(([kind, all]) => [kind, all.filter((one) => !one.is).map(({ column, type, table, at }) => ({ column, type, table, at, currency: type !== "price" ? undefined : shares({ column, type, table, at }) ? "currency" : `${at}_in` }))])) }))
  now.close(); await old.close(); rmSync(making); process.exit(0)
}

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

/** Where the table says the currency by itself, only the amount is written, and the proof sees whether what it says is so. */
const says_itself = (goes: Goes) => goes.type === "price" && !!tables.get(goes.table)!.get(`${goes.at}_in`)?.made
const columns_in = (its: Goes[]) => [...its.flatMap((one) => (one.type === "price" && !shares(one) && !says_itself(one) ? [one.at, `${one.at}_in`] : [one.at])), ...(its.some(shares) ? ["currency"] : [])]

// ── Records and acts ──

interface Rec { uid: string; kind: string; madeAt: string; madeBy: string | null; madeVia: string | null; changedAt: string | null; changedBy: string | null; changedVia: string | null; trashedAt: string | null; id: number; made?: Act; changed?: Act; trashed?: Act; lines: Line[] }
interface Act { at: string; by: string | null; via: string | null; why: string | null; acted: boolean; uid?: string; first?: Act; whole?: string; stays?: string; n: number; id: number; many?: number; given?: number }
interface Line { n: number; acted: boolean; act: Act; was: Record<string, Json> | null; now: Record<string, Json>; rule: boolean }
const records = new Map<string, Rec>(), acts: Act[] = [], time = (column: string) => asked(column, "timestamptz")[0]
for (const kind of kinds) for (const [uid, madeAt, madeBy, madeVia, changedAt, changedBy, changedVia, trashedAt] of await ask(`SELECT t.id::text, ${time("made_at")}, t.made_by::text, t.made_via, ${time("changed_at")}, t.changed_by::text, t.changed_via, ${time("trashed_at")} FROM ${all_of(kind)} t`))
  if (!said(`${kind}.*`)) records.set(uid!, { uid: uid!, kind, madeAt: madeAt!, madeBy, madeVia, changedAt, changedBy, changedVia, trashedAt, id: 0, lines: [] })
/** Settings that somebody has filled in and that the new program has none of by that name, with what came instead. Any other of them is told of, or a key
 * or an address would be gone without a word. */
const SETTINGS_GONE: Record<string, string> = {}
/** Figures of mailings that no program shows. The first Scope counted them, and the next one brought them along unread. */
const FIGURES_GONE = ["failed", "skipped"]
const filled = new Set(there.has("setting") ? (await ask("SELECT name FROM setting WHERE trashed_at IS NULL AND (secret IS NOT NULL OR value IS NOT NULL AND value::text NOT IN ('null', '\"\"', '[]', '{}'))")).map(([name]) => name!) : []), unread: string[] = []
// They are known by name. Their ids are made with a key that comes from the word that Scope was first started with, and the empty one may have had another.
const outdated = new Map<string, string[]>()
for (const [kind, name] of [["kind", "name"], ["field", "kind || '.' || name"], ["role", "name"], ["rights", "role || '.' || kind"], ["setting", "name"], ["brand", "'the one there is'"]]) {
  const brought = new Set(tables.has(`${kind}_all`) ? now.query<{ called: string }, []>(`SELECT ${name} AS called FROM "${kind}_all"`).all().map((one) => one.called) : [])
  for (const [uid, called, own] of await ask(`SELECT id::text, ${name}, (${/^(kind|field)$/.test(kind) ? "name LIKE 'c\\_%'" : "made_via IS DISTINCT FROM 'release'"})::text FROM "${kind}"`)) {
    if (own === "true" || brought.has(called!) || !records.delete(uid!)) continue
    outdated.set(kind, [...(outdated.get(kind) ?? []), uid!])
    if (kind === "setting" && filled.has(called!) && !SETTINGS_GONE[called!]) unread.push(called!)
    if (process.argv.includes("--why")) console.log(`   left there: the ${kind} ${called}, which no release has any more`)
  }
}
/** What the new program does by itself again and again. */
const rounds = new Set(tables.get("job")?.has("every") ? now.query<{ every: string }, []>("SELECT every FROM job WHERE every IS NOT NULL").all().map((one) => one.every) : [])
const known = new Map<string, number>()
for (const [kind, count] of await ask("SELECT kind, count(*)::text FROM record GROUP BY 1")) known.set(kind!, Number(count))
const apart = new Map<string, string>()
for (const [kind, which] of Object.entries(APART)) if (there.has(kind)) for (const [id] of await ask(`SELECT id::text FROM "${kind}" WHERE ${which}`)) { apart.set(id!, kind); known.set(kind, known.get(kind)! - 1) }

// A reply from before Scope sent letters itself says to whom it went. That is said by a letter now, so each of those gets one.
interface Bare { reply: string; letter: string; subject: string | null; recipient: string; copies: string | null; sender: string; senderName: string | null; ended: string | null; knownAs: string | null; at: string }
const bare: Bare[] = []
if (special.has("reply.recipient")) for (const [reply, subject, recipient, copies, sender, senderName, ended, knownAs, at] of await ask(`SELECT t.id::text, h.subject, t.recipient, to_json(t.copies)::text, t.sender, t.sender_name, t.ended, t.known_as, ${time("made_at")} FROM reply t JOIN thread h ON h.id = t.thread WHERE t.letter IS NULL`)) {
  const hex = new Bun.CryptoHasher("sha256").update(`the letter of ${reply}`).digest("hex"), letter = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`, it = records.get(reply!)!
  bare.push({ reply: reply!, letter, subject, recipient: recipient!, copies, sender: sender!, senderName, ended, knownAs, at: at! })
  records.set(letter, { ...it, uid: letter, kind: "letter", lines: [], changedAt: null, trashedAt: null })
}
const letter_of = new Map(bare.map((one) => [one.reply, one.letter]))

/** So many numbers an act has to give to what it writes. Which act it was is worked out from the number then. Elsewhere there is no end to them. */
const [, shift, share] = now.query<{ sql: string }, []>("SELECT sql FROM sqlite_master WHERE name = 'record'").get()!.sql.match(/\(id (?:>> (\d+)|\/ (\d+))\)/) ?? [], each = shift ? 2 ** Number(shift) : Number(share ?? 0), room = each ? each - 1 : Infinity

const calls = new Map<string, Act>(), erased: [string, string, Act][] = [], left = { gone: 0, empty: 0, gaps: 0 }
/** An act is what one hand writes in one go. When another hand has written in between, or a rule, the next is a new one, and so it is when one has
 * written as much as its numbers have room for. */
const strangers = new Map<string, number>()
let current: { mark: string; act: Act; many: number } | undefined
const callers = new Map((await ask("SELECT id::text, by::text, via FROM call WHERE asked IS NOT NULL OR steps IS NOT NULL")).map(([id, by, via]) => [id!, { by, via }]))
const act_of = (call: string | null, at: string, by: string | null, via: string | null, why: string | null, acted: boolean, n: number): Act => {
  const mark = [call ?? at, by, via, why, acted].join("|")
  if (current?.mark === mark && current.many < room - 1) { current.many++; return current.act }
  let first = call ? calls.get(call) : undefined
  if (call && !first) {
    // Whose call it is says the call. Its first line can be another's, such as what was put off and is written when its time comes.
    const own = callers.get(call) ?? { by, via }
    first = { at, by: own.by, via: own.via, why: null, acted: false, uid: call, n: n - 0.5, id: 0 }; calls.set(call, first); acts.push(first)
    if (!why && !acted && own.by === by && own.via === via) { current = { mark, act: first, many: 1 }; return first }
  }
  const act: Act = { at, by, via, why, acted, first, n, id: 0 }
  acts.push(act); current = { mark, act, many: 1 }
  return act
}
const alone = new Map<string, Act>()
/** A record says in one word through what it was made: the reason that Scope had, or else the agent or key. History knows which of these words are reasons, and
 * the program asks whether it was a release that wrote something, or somebody by hand. */
const reasons = new Set(["release", ...(await ask("SELECT DISTINCT rule FROM change WHERE rule IS NOT NULL")).map(([one]) => one!)])
const through = (word: string | null) => (word !== null && reasons.has(word) ? { why: word, via: null } : { why: null, via: word })
/** An act that nothing in history tells of, such as when somebody brought a record along from an earlier program. `untold` is one that made a record of
 * which no line says that it was made: the program then tells nobody either. */
const unsaid = (at: string, by: string | null, via: string | null, stays?: "untold"): Act => { const mark = `${at}|${by}|${via}|${stays}`; let act = alone.get(mark); if (!act || (act.many ?? 0) >= room - 1) { act = { at, by, ...through(via), acted: false, stays, n: -1, id: 0 }; alone.set(mark, act); acts.push(act) } act.many = (act.many ?? 0) + 1; return act }
for (let after = "0"; ; ) {
  const lines = await ask(`SELECT t.n::text, ${time("at")}, t.call::text, t.by::text, t.via, t.rule, t.acted::text, t.kind, t.record::text, t.was::text, t.now::text FROM change t WHERE t.n > ${after} ORDER BY t.n LIMIT 20000`)
  for (const [n, at, call, by, via, rule, acted, kind, record, was, now_] of lines) {
    const act = act_of(call, at!, by, via, rule, acted === "true", Number(n)), next = JSON.parse(now_ ?? "{}")
    if (next.erased === true) { erased.push([record!, kind!, act]); continue }
    const it = records.get(record!)
    if (!it) { if (!said(`${kind}.*`) && !apart.has(record!) && !outdated.get(kind!)?.includes(record!)) strangers.set(kind!, (strangers.get(kind!) ?? 0) + 1); left.gone++; continue }
    if (was === null && letter_of.has(record!)) next.letter = letter_of.get(record!)
    it.lines.push({ n: Number(n), acted: acted === "true", act, was: was === null ? null : JSON.parse(was), now: next, rule: rule !== null })
  }
  if (lines.length < 20_000) break
  after = lines.at(-1)![0]!
}
// A call that is done is never done again, also one that wrote nothing: a job is known by it, and so is whoever sends the same once more. Within a week
// they get the same answer.
const answers: [Act, string, string][] = []
for (const [id, at, by, via, asked, answer] of await ask(`SELECT t.id::text, ${time("at")}, t.by::text, t.via, t.asked, t.answer::text FROM call t WHERE answer IS NOT NULL AND timer IS NULL`)) {
  let act = calls.get(id!)
  if (!act) { act = { at: at!, by, via, why: null, acted: false, uid: id!, n: -1, id: 0 }; calls.set(id!, act); acts.push(act) }
  if (asked !== null && answer!.length > 2) answers.push([act, asked, tight(answer!)])
}
// What a call was a part of. Where an act can say why it is never taken back, it also says so of the call that left it to be done.
const stays = tables.get("act")!.has("stays")
for (const [id, cause] of await ask(`SELECT c.id::text, c.cause::text FROM call c WHERE cause IS NOT NULL${stays ? "" : " AND NOT EXISTS (SELECT FROM change x WHERE x.call = c.cause)"}`)) { const act = calls.get(id!); if (act) act.whole = cause! }
if (stays) { for (const [id] of await ask("SELECT id::text FROM call WHERE began IS NOT NULL")) { const act = calls.get(id!); if (act) act.stays = "sent" } for (const [, , act] of erased) (act.first ?? act).stays = "erased" }
/** Lines about a record that is not there and that nobody has erased, by its kind. Somebody has taken it away past Scope. */
if (strangers.size) step(`Lines of history lead to records that are not there, and stay behind: ${[...strangers].map(([kind, n]) => `${kind} ${n}`).join(", ")}`)
const near = (one: string | null, other: string | null) => one !== null && other !== null && Math.abs(Date.parse(one) - Date.parse(other)) < 1_000
for (const it of records.values()) {
  const first = it.lines.find((one) => one.was === null)
  // A record says when it was written and its line when the call began, which may have taken its time.
  // Through what a link was made is seen nowhere but in the timeline, which goes by history.
  const by_it = first && first.act.by === it.madeBy && ((first.act.why ?? first.act.via) === it.madeVia || it.kind === "about") && Date.parse(it.madeAt) >= Date.parse(first.act.at) - 1_000
  // Nothing was changed before it was made, whatever a clock said, or history would be told in another order.
  const earliest = it.lines[0]?.act.at
  it.made = by_it ? first!.act : unsaid(earliest !== undefined && earliest < it.madeAt ? earliest : it.madeAt, it.madeBy, it.madeVia, first ? undefined : "untold")
  const last = it.lines.findLast((one) => !one.rule && one.act.at === it.changedAt)
  it.changed = last?.act ?? (it.changedAt === null || near(it.changedAt, it.madeAt) ? it.made : unsaid(it.changedAt, it.changedBy, it.changedVia))
  if (it.trashedAt) it.trashed = it.lines.findLast((one) => one.now.trashed_at)?.act ?? unsaid(it.trashedAt, it.changedBy, it.changedVia)
}
// Those that wrote stand in the order in which they wrote. By the clock, one that had waited for its turn would stand before what it found there.
// The others come in between them by the clock.
const in_order = () => {
  const wrote = acts.filter((one) => one.n >= 0).sort((a, b) => a.n - b.n), silent = acts.filter((one) => one.n < 0).sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
  acts.length = 0
  for (const one of wrote) { while (silent.length && silent[0].at < one.at) acts.push(silent.shift()!); acts.push(one) }
  acts.push(...silent)
  acts.forEach((one, i) => { one.id = i + 1 })
}
in_order()
// Clocks differ, and history that came from an earlier program was written in another order than it happened. A record is made before anything is changed
// in it all the same, so where the making would stand after that, it gets an act of its own just before.
for (const it of records.values()) {
  const first = it.lines[0]?.act
  if (!first || it.made!.id <= first.id) continue
  const made: Act = { at: it.madeAt < first.at ? it.madeAt : first.at, by: it.madeBy, ...through(it.madeVia), acted: false, stays: it.made!.stays, n: first.n - 0.75, id: 0 }
  if (it.changed === it.made) it.changed = made
  it.made = made; acts.push(made)
}
in_order()
step(`${records.size} records, ${acts.length} acts and ${erased.length} that were erased. ${answers.length} calls get their answer again. ${[...outdated].map(([kind, all]) => `${all.length} of ${kind}`).join(", ") || "Nothing"} came with a release and is in none any more`)

// ── What each record holds ──

/** What stands in a column, as it is written here. */
function value(text: string | null, goes: Goes, at: string): unknown {
  if (text === null) return null
  if (goes.type === "uuid") { const id = records.get(text)?.id; if (id === undefined && lax) return null; if (id === undefined) throw new Stop(`${at} leads to ${text}, which is no record`); return id }
  if (goes.type === "bool") return Number(text)
  if (goes.type === "numeric" || goes.type === "int4" || goes.type === "int8") return number(text, at)
  // How somebody put something aside ends in the moment that it stood at.
  if (goes.column === "dismissed_as") return text.replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\S*$/, moment)
  if (goes.type === "jsonb" || goes.type === "json" || goes.type.startsWith("_")) { return tight(text) }
  return text
}
/** The same as somebody at the door is told it, for history and for the proof. */
function shown(text: string | null, goes: Goes, currency?: string | null): Json {
  if (goes.holds?.type === "secret") return text === null ? null : true
  if (text === null) return null
  if (goes.type === "price") return { amount: hundredths(text, "") / 100, currency: currency! }
  if (goes.type === "bool") return text === "1"
  if (/^_|^json/.test(goes.type)) { return JSON.parse(text) as Json }
  if (/numeric|int/.test(goes.type)) return Number(text)
  return goes.column === "dismissed_as" ? text.replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\S*$/, moment) : text
}
const rows = new Map<string, (string | null)[][]>(), states = new Map<string, Record<string, Json>>()
for (const kind of kinds) {
  if (said(`${kind}.*`)) continue
  const all = plan.get(kind) ?? [], picks = all.flatMap((one) => asked(one.is ?? one.column, one.type)), its: (string | null)[][] = []
  for (let after = "00000000-0000-0000-0000-000000000000"; ; ) {
    const some = await ask(`SELECT t.id::text${picks.map((one) => `, ${one}`).join("")} FROM ${all_of(kind)} t WHERE t.id > '${after}' ORDER BY t.id LIMIT 5000`)
    for (const row of some) {
      if (!records.has(row[0]!)) continue
      const it = records.get(row[0]!)!, state: Record<string, Json> = { trashed_at: it.trashedAt }
      let i = 1
      for (const one of all) { if (kind === "reply" && one.column === "letter") row[i] ??= letter_of.get(it.uid) ?? null; state[one.column] = one.type === "price" ? shown(row[i], one, row[i + 1]) : shown(row[i], one); i += one.type === "price" ? 2 : 1 }
      states.set(it.uid, state); its.push(row)
    }
    if (some.length < 5000) break
    after = some.at(-1)![0]!
  }
  rows.set(kind, its)
}
if (lax) {
  let away = 0
  for (let went = true; went; ) {
    went = false
    for (const [kind, its] of rows) {
      let i = 1
      const needs = (plan.get(kind) ?? []).flatMap((one) => { const at = i; i += one.type === "price" ? 2 : 1; return one.type === "uuid" && tables.get(one.table)!.get(one.at)!.needed ? [at] : [] })
      const stay = its.filter((row) => needs.every((at) => row[at] === null || records.has(row[at]!)))
      if (stay.length === its.length) continue
      const ids = new Set(stay.map((row) => row[0]))
      for (const row of its) if (!ids.has(row[0])) { records.delete(row[0]!); states.delete(row[0]!); away++ }
      rows.set(kind, stay); went = true
    }
  }
  // A link to what stays behind is empty, in history too.
  const links = (value: Json) => (typeof value === "string" && /^[0-9a-f-]{36}$/.test(value) && !records.has(value) ? null : value)
  for (const it of records.values()) {
    const leads = (name: string) => /^(link|any)$/.test(fields.get(it.kind)!.get(name)?.type ?? "")
    for (const all of [states.get(it.uid) ?? {}, ...it.lines.flatMap((line) => [line.now, line.was ?? {}])]) for (const name of Object.keys(all)) if (leads(name)) all[name] = links(all[name])
  }
  console.log(`   LEFT BEHIND, as this is a trial: ${behind.join(", ")}, and ${away} records that cannot be without them`)
}
step(`${[...rows.values()].reduce((sum, one) => sum + one.length, 0)} rows of ${rows.size} kinds read`)

// ── History ──

/** A line holds only what stood there before, so each has to join on to the next. Where something was written past history, such as by the program
 * that brought the company over the last time, a line of its own says so in between. Of what the first line of a record does not say it was made with, nobody hears
 * today either, so that is no line: people would see it as somebody's first change of six thousand notes. */
interface Written { act: Act; record: Rec; was: string | null; n: number; id: number }
const written: Written[] = [], gaps = new Map<string, number>()
const telling = (it: Rec) => { const types = fields.get(it.kind)!; return (name: string, one: Json) => told(one, name === "trashed_at" ? "time" : (types.get(name)?.type ?? "text")) }
for (const it of records.values()) {
  const tell = telling(it), state = { ...(states.get(it.uid) ?? {}) }, is_own = (name: string) => name === "trashed_at" || (name in state && name !== "used_at")
  for (const name of Object.keys(state)) state[name] = tell(name, state[name])
  for (const line of [...it.lines].reverse()) {
    const names = Object.keys(line.now).filter(is_own), gap: Record<string, Json> = {}, after = { ...state }
    for (const name of names) { const then = tell(name, line.now[name] ?? null); if (!same(then, state[name])) { gap[name] = then; state[name] = then } }
    if (Object.keys(gap).length) {
      left.gaps++
      for (const name of Object.keys(gap)) gaps.set(`${it.kind}.${name}`, (gaps.get(`${it.kind}.${name}`) ?? 0) + 1)
      if (process.argv.includes("--gaps")) console.log(`   ${it.kind} ${it.uid} line ${line.n}: ${JSON.stringify(gap)} became ${JSON.stringify(Object.keys(gap).map((name) => after[name]))}`)
      written.push({ act: line.act, record: it, was: JSON.stringify(gap), n: line.n + 0.5, id: 0 })
    }
    if (line.was === null) { written.push({ act: line.act, record: it, was: null, n: line.n, id: 0 }); continue }
    const was: Record<string, Json> = {}
    for (const name of names) { was[name] = tell(name, line.was[name] ?? null); state[name] = was[name] }
    if (names.length) written.push({ act: line.act, record: it, was: JSON.stringify(was), n: line.n, id: 0 }); else left.empty++
  }
}
written.sort((a, b) => a.n - b.n)

// ── Numbers ──

/** The next number that an act gives to what it writes, records and lines in one count. */
const numbered = (one: Act) => { one.given = (one.given ?? 0) + 1; if (one.given > room) throw new Stop(`An act of ${one.at} has written more than ${room} things`); return one.id * each + one.given }
const by_making = [...records.values()].sort((a, b) => a.made!.id - b.made!.id || (a.madeAt < b.madeAt ? -1 : a.madeAt > b.madeAt ? 1 : (a.lines[0]?.n ?? 0) - (b.lines[0]?.n ?? 0) || (a.uid < b.uid ? -1 : 1)))
if (each) {
  for (const one of written) if (one.was === null && one.record.made === one.act) one.record.id = numbered(one.act); else if (one.was !== null) one.id = numbered(one.act)
  for (const one of by_making) if (!one.id) one.id = numbered(one.made!)
  // What is linked to something stands in the order in which the links were made, and today those of one moment stand by their id. So the numbers that such ones have got between them
  // go to them in that order. One that was changed in the very same act keeps its own, or its history would begin before it.
  const changed_at_once = new Set(written.filter((one) => one.was !== null && one.record.made === one.act).map((one) => one.record)), alike = new Map<string, Rec[]>()
  for (const one of by_making) if (!changed_at_once.has(one)) { const key = `${one.made!.id} ${one.kind}`, all = alike.get(key); if (all) all.push(one); else alike.set(key, [one]) }
  for (const all of alike.values()) if (all.length > 1) {
    const numbers = all.map((one) => one.id).sort((a, b) => a - b); all.sort((a, b) => (a.madeAt < b.madeAt ? -1 : a.madeAt > b.madeAt ? 1 : a.uid < b.uid ? -1 : 1)).forEach((one, i) => { one.id = numbers[i] })
  }
  by_making.sort((a, b) => a.id - b.id)
  // The same for what one thing is linked to, when its links came moments apart: the program that brought them the last time wrote them in another order than they were made in.
  const of_one = new Map<string, Rec[]>()
  for (const one of records.values()) if (one.kind === "about" && one.lines.length <= 1) { const item = states.get(one.uid)?.item as string; of_one.set(item, [...(of_one.get(item) ?? []), one]) }
  for (const all of of_one.values()) {
    all.sort((a, b) => (a.madeAt < b.madeAt ? -1 : a.madeAt > b.madeAt ? 1 : a.uid < b.uid ? -1 : 1))
    if (all.length < 2 || Date.parse(all.at(-1)!.madeAt) - Date.parse(all[0].madeAt) > 60_000 || all.every((one, i) => !i || all[i - 1].id < one.id)) continue
    const places = all.map((one) => ({ id: one.id, made: one.made! })).sort((a, b) => a.id - b.id)
    all.forEach((one, i) => { if (one.changed === one.made) one.changed = places[i].made; one.id = places[i].id; one.made = places[i].made })
  }
} else { by_making.forEach((one, i) => { one.id = i + 1 }); written.forEach((one, i) => { one.id = i + 1 }) }

// ── Writing ──

const insert = (table: string, columns: string[]) => now.prepare(`INSERT INTO "${table}" (${columns.map((one) => `"${one}"`).join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`)
now.run("BEGIN")
// The empty one has the release's own records. The company has the same ones by the same ids, with what people have changed in them.
for (const [name, columns] of tables) if (columns.get("id")?.to || ["change", "act", "record", "erased", "answer", "job"].includes(name)) now.run(`DELETE FROM "${name}"`)
const member = (uid: string | null) => (uid === null ? null : (records.get(uid)?.id ?? null))
const act_has = ["id", "uid", "at", "by", "via", "why", "acted", "call", "whole", "stays"].filter((one) => tables.get("act")!.has(one)), act = insert("act", act_has)
const act_written = (all: Record<string, unknown>) => act.run(...(act_has.map((name) => all[name] ?? null) as never[]))
for (const one of acts) act_written({ id: one.id, uid: one.uid, at: one.at, by: member(one.by), via: one.via, why: one.why, acted: one.acted ? 1 : 0, call: one.first?.id, whole: one.whole, stays: one.stays })
const answered = insert("answer", ["act", "asked", "said"])
for (const [one, asked, said] of answers) answered.run(one.id, asked, said)
const record = insert("record", ["id", "uid", "kind", ...(each ? [] : ["made"]), "changed", "trashed"])
for (const one of by_making) record.run(one.id, one.uid, one.kind, ...(each ? [] : [one.made!.id]), one.changed!.id, one.trashed?.id ?? 0)
const gone = insert("erased", each ? ["id", "uid", "kind"] : ["uid", "kind", "act"])
for (const [uid, kind, one] of new Map(erased.map((one) => [one[0], one])).values()) if (!records.has(uid)) gone.run(...((each ? [numbered(one), uid, kind] : [uid, kind, one.id]) as never[]))
const change = insert("change", ["id", ...(each ? [] : ["act"]), "record", "was"])
for (const one of written) if (!each || one.was !== null) change.run(...([one.id, ...(each ? [] : [one.act.id]), one.record.id, one.was] as never[]))
step(`${written.length} lines of history. ${left.gaps} of them join what was written past it${gaps.size ? ` (${[...gaps].map(([name, n]) => `${name} ${n}`).join(", ")})` : ""}, ${left.empty} said only what fields had that are gone, and ${left.gone} were about kinds that go nowhere`)

if (bare.length) { const letter = insert("letter_all", ["id", "trashed", "subject", "recipient", "copies", "sender", "sender_name", "goes_by", "sent_at", "held", "known_as"]); for (const one of bare) letter.run(records.get(one.letter)!.id, 0, one.subject ? `Re: ${one.subject}` : "", one.recipient, one.copies === null ? null : tight(one.copies), one.sender, one.senderName, "reply.send", one.ended === "sent" ? one.at : null, one.ended === "sent" ? null : one.ended === "held" ? "held" : "Nobody knows how it ended.", one.knownAs) }
for (const [kind, its] of rows) {
  const all = plan.get(kind) ?? [], own = `${kind}_all`, places = [own, ...new Set(all.map((one) => one.table).filter((one) => one !== own))]
  const writes = new Map(places.map((place) => [place, insert(place, ["id", ...(place === own ? ["trashed"] : []), ...columns_in(all.filter((one) => one.table === place))])]))
  for (const row of its) {
    const it = records.get(row[0]!)!, values = new Map<string, unknown[]>(places.map((place) => [place, []])), its_currency = new Map<string, string>()
    let i = 1
    for (const one of all) {
      const at = `${kind}.${one.column} of ${it.uid}`, text = row[i++]
      if (one.type !== "price") { values.get(one.table)!.push(value(text, one, at)); continue }
      const amount = text === null ? null : hundredths(text, at), currency = row[i++]
      values.get(one.table)!.push(amount, ...(shares(one) || says_itself(one) ? [] : [amount === null ? null : currency]))
      if (shares(one) && amount !== null) { const before = its_currency.get(one.table); if (before && before !== currency) throw new Stop(`${at} is in ${currency}, and the rest of it in ${before}`); its_currency.set(one.table, currency!) }
    }
    try {
      for (const place of places) {
        const them = values.get(place)!
        if (all.some((one) => one.table === place && shares(one))) them.push(its_currency.get(place) ?? null)
        if (place === own) writes.get(place)!.run(it.id, it.trashed?.id ?? 0, ...(them as never[])); else if (them.some((one) => one !== null)) writes.get(place)!.run(it.id, ...(them as never[]))
      }
    } catch (e) { throw new Stop(`The ${kind} ${it.uid} does not fit: ${(e as Error).message}`) }
  }
}
step("all rows written")

// ── What has a place of its own ──

if (tables.has("letter_delivered") && there.has("report")) { const arrived = insert("letter_delivered", ["id", "at"]); for (const [letter, at] of await ask(`SELECT t.letter::text, to_char(min(t.happened) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') FROM report t WHERE what = 'delivered' AND letter IS NOT NULL GROUP BY 1`)) if (records.has(letter!)) arrived.run(records.get(letter!)!.id, at) }
if (special.has("address.ways_out")) { const way = insert("way_out", ["token", "address"]); for (const [id, token] of await ask("SELECT id::text, unnest(ways_out) FROM address WHERE ways_out IS NOT NULL")) way.run(token, records.get(id!)!.id) }
if (special.has("mailing.figures")) {
  const names = [...tables.get("mailing_result")!.keys()].filter((one) => one !== "id"), result = insert("mailing_result", ["id", ...names])
  let unshown = 0
  const came = new Map((await ask(CAME_OF)).map(([id, figures]) => [id!, JSON.parse(figures!) as Record<string, Json>]))
  for (const [id, figures, counted] of await ask("SELECT id::text, figures::text, counted::text FROM mailing WHERE coalesce(figures, counted) IS NOT NULL OR EXISTS (SELECT FROM mailed c WHERE c.mailing = mailing.id AND c.letter IS NOT NULL)")) {
    const all = { ...came.get(id!), ...JSON.parse(counted ?? "{}"), ...JSON.parse(figures ?? "{}") } as Record<string, Json>, odd = Object.keys(all).filter((one) => !names.includes(one) && !FIGURES_GONE.includes(one))
    if (Object.keys(all).some((one) => FIGURES_GONE.includes(one) && all[one])) unshown++
    if (odd.length) throw new Stop(`The figures of the mailing ${id} have ${odd.join(", ")}, which nobody has given a place`)
    result.run(records.get(id!)!.id, ...(names.map((one) => { const it = all[one] ?? null; return it !== null && typeof it === "object" ? JSON.stringify(it) : it }) as never[]))
  }
  if (unshown) step(`Of ${unshown} mailings the first Scope had also counted ${FIGURES_GONE.join(" and ")}, which nobody can see today, and that stays behind`)
}
if (tables.has("naming")) { now.run("DELETE FROM naming"); for (const [key, word] of await ask("SELECT key, word FROM naming")) insert("naming", ["key", "word"]).run(key, word) }
if (tables.has("self") && there.has("naming")) for (const [key, word] of await ask("SELECT key, word FROM naming")) { const self = insert("self", ["name", "value"]); now.run("DELETE FROM self WHERE name IN ('key', 'word')"); self.run("key", key); if (word) self.run("word", word) }

// Work that is still to be done. What comes round by itself the new program leaves for itself, but it has to know when one was due that nobody has done
// yet. One that has failed stays behind: without a time it would never come again.
if (tables.get("job")!.has("every")) {
  const round = insert("job", ["uid", "does", "input", "every", "due"])
  // Mail was sorted by a round of its own, and is now by the one of the night, which gives itself its next time. So the first one comes when that round would have.
  for (const [id, timer, due] of await ask(`SELECT DISTINCT ON (timer) id, timer, due FROM (SELECT t.id::text AS id, CASE timer WHEN 'sort.round' THEN 'sort.night' ELSE timer END AS timer, ${time("due")} AS due FROM call t WHERE timer IS NOT NULL AND answer IS NULL AND due IS NOT NULL) x ORDER BY timer, due`)) if (rounds.has(timer!)) round.run(id, timer, "{}", timer, due)
}
/** What can wait here under the same name and with the same words. */
const SAME_JOBS = ["form.sort", "gmail.end", "letter.send", "mail.fetch", "mail.find", "mail.send", "measuring.forget", "reply.send", "reports.clear", "reports.fetch", "sort.apply", "sort.names", "sort.read"]
const MAILING_JOBS = ["mailing.draw", "mailing.fill", "mailing.send"], jobs_wrong: string[] = []
const jobs = await ask(`SELECT t.id::text, t.via, t.role, t.cause::text, t.steps::text, ${time("due")}, t.tries::text, t.away::int::text, t.began::text, t.trouble, ${time("at")}, t.by::text FROM call t WHERE steps IS NOT NULL AND answer IS NULL AND timer IS NULL ORDER BY at, id`)
const job_has = ["uid", "does", "input", "record", "act", "role", "due", "tries", "away", "began", "trouble"].filter((one) => tables.get("job")!.has(one)), job = insert("job", job_has)
const waits = (all: Record<string, unknown>) => job.run(...(job_has.map((name) => all[name] ?? null) as never[]))
let next_act = acts.length, waiting = 0
/** The act of whoever left it, with whose rights it is done. */
const left_by = (cause: string | null, at: string, by: string | null, via: string | null) => {
  const act = cause ? calls.get(cause)?.id : undefined; if (act) return act
  act_written({ id: ++next_act, at, by: member(by), via, acted: 0 }); return next_act
}
const mailings = new Map<string, { by: number; role: string | null; filled: string[]; due: string | null; trouble: string | null; tries: number }>()
for (const [uid, via, role, cause, steps, due, tries, away, began_, trouble, at, by] of jobs) {
  const [one, ...more] = JSON.parse(steps!) as { do: string; with?: Record<string, Json> }[]
  if (MAILING_JOBS.includes(one.do) && began_ === null) {
    // Today a mailing waits as a line for each and a job that draws them, here as jobs that say to whom. The first that wants to do something says when.
    const mailing = (one.with!.mailing as string | undefined) ?? (await ask(`SELECT mailing::text FROM mailed WHERE letter = '${one.with!.letter}'`))[0]?.[0]
    if (!mailing) { jobs_wrong.push(`${one.do} ${uid} waits, and leads to no mailing`); continue }
    const it = mailings.get(mailing) ?? { by: left_by(cause, at!, by, via), role, filled: [], due: null, trouble: null, tries: 0 }
    if (one.do === "mailing.fill") it.filled.push(...(one.with!.people as string[])); else if (due !== null && (it.due === null || due < it.due)) it.due = due
    if (due === null) { it.trouble = trouble; it.tries = Number(tries) }
    mailings.set(mailing, it); continue
  }
  if (more.length || !SAME_JOBS.includes(one.do)) jobs_wrong.push(`the job ${uid} waits to do ${[one, ...more].map((it) => it.do).join(" and ")}, which the new program does not know that way`)
  const about = Object.values(one.with ?? {}).find((id): id is string => typeof id === "string" && records.has(id))
  waits({ uid, does: one.do, input: JSON.stringify(one.with ?? {}), record: about ? records.get(about)!.id : null, act: left_by(cause, at!, by, via), role, due, tries: Number(tries), away: Number(away), began: tables.get("job")!.get("began")?.type === "INTEGER" ? (began_ ? 1 : 0) : began_, trouble }); waiting++
}
if (there.has("mailed")) {
  // As fast as letters may leave: `pace` in letters/bulk.blood.
  const [[pause]] = await ask("SELECT coalesce((SELECT value #>> '{}' FROM setting WHERE name = 'mail.pause' AND value IS NOT NULL), '0.1')"), slow = Number(pause), many = slow * 50 <= 30 ? 50 : Math.max(1, Math.floor(30 / slow))
  for (const [mailing, goes_at] of await ask(`SELECT t.id::text, ${time("goes_at")} FROM mailing t WHERE id IN (${ALIVE}) ORDER BY id`)) {
    const left = await ask(`SELECT c.person::text, lower(a.key) FROM mailed c JOIN address a ON a.id = c.address LEFT JOIN letter l ON l.id = c.letter WHERE c.mailing = '${mailing}' AND c.held IS NULL AND c.trashed_at IS NULL
      AND (c.letter IS NULL OR l.sent_at IS NULL AND l.held IS NULL AND EXISTS (SELECT FROM call j WHERE j.steps -> 0 -> 'with' ->> 'letter' = c.letter::text AND j.answer IS NULL AND j.began IS NULL)) ORDER BY c.id`)
    const it = mailings.get(mailing!)
    if (it?.filled.length) left.push(...(await ask(`SELECT p.id::text, encode(sha256(convert_to(lower(btrim(p.email)), 'UTF8')), 'hex') FROM person p WHERE p.id IN (${[...new Set(it.filled)].map((one) => `'${one}'`).join(", ")}) AND p.email IS NOT NULL ORDER BY p.id`)))
    const to = [...new Map(left.map(([person, key]) => [key!, { ...(person ? { person } : {}), key: key! }])).values()]
    if (!to.length) continue
    if (!it) { jobs_wrong.push(`the mailing ${mailing} still has to go to ${to.length}, and no job of it waits`); continue }
    const from = it.due ?? goes_at!
    for (let i = 0; i * many < to.length; i++) {
      const at = new Date(Date.parse(from) + Math.round(i * slow * 1000 * many)).toISOString().replace("Z", "000Z"), hex = new Bun.CryptoHasher("sha256").update(`the part ${i} of ${mailing}`).digest("hex")
      waits({ uid: `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`, does: "mailing.send", input: JSON.stringify({ mailing, to: to.slice(i * many, (i + 1) * many) }), record: records.get(mailing!)!.id, act: it.by, role: it.role, due: it.due === null && it.trouble ? null : at, tries: it.tries, away: 0, trouble: it.trouble }); waiting++
    }
    step(`The mailing ${mailing} still goes to ${to.length}, from ${from} on`)
  }
}

// Up to here it is what came along. The way back takes what was written after it.
if (tables.has("self")) insert("self", ["name", "value"]).run("moved", JSON.stringify({ act: now.query<{ n: number }, []>("SELECT max(id) AS n FROM act").get()!.n }))

// The program goes by these when it asks whether it has brought its book already, and what the company has made of it. Without them it brings the book and looks for itself. What is
// worked out of all this (whose address is whose, and what words find what) the program makes before it lets anybody in, since `unmade` says that nobody has yet.
if (tables.has("self")) insert("self", ["name", "value"]).run("unmade", "1")
now.run("DELETE FROM self WHERE name IN ('book', 'shape')")

// The bytes of files lie beside the database, and which part a byte is in follows from where it stands. So each file is cut anew, however it was cut before.
const folder = flag("files"), PART = 1_048_576, bytes_wrong: string[] = []
let bytes = 0, files = 0, on_their_way = 0
for (const [id, kind, size, under_way, all, sum] of await ask("SELECT p.id::text, r.kind, coalesce(f.size, c.size)::text, (f.id IS NOT NULL AND f.type IS NULL OR c.id IS NOT NULL AND c.size IS NULL)::text, p.all_of_it::text, p.sum FROM (SELECT record AS id, sum(length(bytes)) AS all_of_it, encode(sha256(string_agg(bytes, ''::bytea ORDER BY n)), 'hex') AS sum FROM part GROUP BY 1) p LEFT JOIN record r ON r.id = p.id LEFT JOIN file f ON f.id = p.id LEFT JOIN picture c ON c.id = p.id ORDER BY 1")) {
  if (!records.has(id!)) { bytes_wrong.push(`${all} bytes belong to ${id}, a ${kind} that does not come along`); continue }
  // One that was on its way when nobody could write any more does not go on, since the program looks at how a file begins while that part comes. It
  // knows that something has come, so whoever sends it hears that not all has, and sends it again.
  if (under_way === "true") { if (kind === "file" && tables.has("sent")) insert("sent", ["id", "parts"]).run(records.get(id!)!.id, "[0]"); on_their_way++; continue }
  if (size !== null && Number(size) !== Number(all)) bytes_wrong.push(`the ${kind} ${id} says that it has ${size} bytes, and ${all} are there`)
  files++; bytes += Number(all)
  if (!folder) continue
  const at = `${folder}/${id}`
  // One that lies there from the last time is not read again when it is the same to the last byte.
  if (existsSync(at)) {
    const has = new Bun.CryptoHasher("sha256"), parts = readdirSync(at).length, whole = Math.max(1, Math.ceil(Number(all) / PART))
    if (parts === whole && Array.from({ length: parts }, (_, i) => `${at}/${i}`).every((one, i) => existsSync(one) && Bun.file(one).size === (i < parts - 1 ? PART : Number(all) - PART * (parts - 1)) && has.update(readFileSync(one))) && has.digest("hex") === sum) continue
  }
  rmSync(at, { recursive: true, force: true }); mkdirSync(at, { recursive: true })
  let n = 0, rest = Buffer.alloc(0)
  for (const [part] of await ask(`SELECT n::text FROM part WHERE record = '${id}' ORDER BY n`)) {
    const [[data]] = (await old.unsafe(`SELECT bytes FROM part WHERE record = '${id}' AND n = ${part}`).values()) as Uint8Array[][]
    rest = Buffer.concat([rest, data])
    while (rest.length >= PART) { writeFileSync(`${at}/${n++}`, rest.subarray(0, PART)); rest = rest.subarray(PART) }
  }
  if (rest.length || !n) writeFileSync(`${at}/${n++}`, rest)
  const back = new Bun.CryptoHasher("sha256"); for (let i = 0; i < n; i++) back.update(readFileSync(`${at}/${i}`))
  if (back.digest("hex") !== sum) bytes_wrong.push(`the ${kind} ${id} has other bytes than it had`)
}
if (files && !folder) bytes_wrong.push(`${files} files with ${bytes} bytes stay behind, since nobody has said where they go: --files=FOLDER`)
now.run("COMMIT")
step(`${waiting} jobs, and ${files} files with ${(bytes / 1048576).toFixed(1)} MB${folder ? `, in ${folder}` : ""}${on_their_way ? `. ${on_their_way} were on their way, and have to be sent again` : ""}`)

// ── The proof ──

const await_mail = there.has("setting") ? await ask("SELECT value #>> '{}' FROM setting WHERE name = 'mail' AND value IS NOT NULL") : []
const wrong: string[] = [...jobs_wrong, ...bytes_wrong, ...unread.map((name) => `the setting ${name} was filled in, and the new program has none of that name`)]
for (const [path, question, what] of BELIEFS) { const [table, column] = path.split("."); if (!there.get(table)?.has(column)) continue; const [[n]] = await ask(question); if (n !== "0") wrong.push(`${n} ${what}`) }
const says = (what: string, there_: unknown, here: unknown) => { if (String(there_) !== String(here)) wrong.push(`${what}: ${there_} there and ${here} here`) }
for (const one of now.query<{ table: string; rowid: number; parent: string }, []>("PRAGMA foreign_key_check").all().slice(0, 20)) wrong.push(`${one.table} ${one.rowid} leads to nothing in ${one.parent}`)
for (const one of now.query<{ integrity_check: string }, []>("PRAGMA integrity_check").all()) if (one.integrity_check !== "ok") wrong.push(one.integrity_check)
for (const [kind, { length: count }] of lax ? [] : rows) { says(`rows of ${kind}`, count + (kind === "letter" ? bare.length : 0), now.query<{ n: number }, []>(`SELECT count(*) AS n FROM "${kind}_all"`).get()!.n); says(`records of ${kind}`, (known.get(kind) ?? 0) - (outdated.get(kind)?.length ?? 0) + (kind === "letter" ? bare.length : 0), now.query<{ n: number }, [string]>("SELECT count(*) AS n FROM record WHERE kind = ?").get(kind)!.n) }
// Each column by itself, added up by PostgreSQL there and by SQLite here: how many have something, and a sum over all of what it is.
for (const [kind, all] of lax ? [] : plan) for (const one of all) {
  const it = one.is ?? `t."${one.column}"`, at = `x."${one.at}"`, blank = one.type === "price" ? `(${it}).amount` : it
  const [[filled, sum]] = await ask(`SELECT count(${blank})::text, ${one.type === "text" ? `coalesce(sum(length(${it})), 0)::text` : one.type === "numeric" ? `coalesce(round(sum(${it}), 3), 0)::text` : one.type === "price" ? `coalesce(sum(round((${it}).amount * 100)), 0)::text` : one.type === "bool" ? `count(*) FILTER (WHERE ${it})::text` : "'0'"} FROM ${all_of(kind)} t${outdated.has(kind) ? ` WHERE t.id <> ALL ('{${outdated.get(kind)!.join()}}')` : ""}`)
  const here = now.query<{ filled: number; sum: number }, []>(`SELECT count(${at}) AS filled, ${one.type === "text" ? `coalesce(sum(length(${at})), 0)` : one.type === "numeric" ? `coalesce(round(sum(${at}), 3), 0)` : one.type === "price" || one.type === "bool" ? `coalesce(sum(${at}), 0)` : "0"} AS sum FROM "${one.table}" x`).get()!
  if (kind === "letter" && bare.length || kind === "reply" && one.column === "letter") continue // which have more here than there, and are held against each other one by one
  says(`${kind}.${one.column} filled`, filled, here.filled); if (Math.abs(Number(sum) - here.sum) > 0.01) says(`${kind}.${one.column} added up`, sum, here.sum)
}
// And every row by itself: what PostgreSQL says of it, against what is read back out of the file.
for (const [kind, all] of plan) {
  const own = `${kind}_all`, others = [...new Set(all.map((one) => one.table).filter((one) => one !== own))]
  const back = now.query<Record<string, unknown>, []>(`SELECT r.uid AS "uid of it"${all.map((one, i) => { const at = `${one.table === own ? "t" : `"${one.table}"`}."${one.at}"`; return one.type === "uuid" ? `, (SELECT uid FROM record WHERE id = ${at}) AS "c${i}"` : one.type === "price" ? `, ${at} AS "c${i}", ${shares(one) ? `"${one.table}".currency` : `${at.slice(0, -1)}_in"`} AS "i${i}"` : `, ${at} AS "c${i}"` }).join("")} FROM "${own}" t JOIN record r ON r.id = t.id${others.map((one) => ` LEFT JOIN "${one}" ON "${one}".id = t.id`).join("")}`)
  for (const row of back.iterate()) {
    const state = states.get(row["uid of it"] as string)
    if (!state) { if (!bare.some((one) => one.letter === row["uid of it"])) wrong.push(`${kind} ${row["uid of it"]} is here and not there`); continue }
    all.forEach((one, i) => {
      const has = row[`c${i}`], is = has === null || has === undefined ? shown(null, one) : one.type === "price" ? { amount: Number(has) / 100, currency: String(row[`i${i}`]) } : shown(String(has), one)
      if (!same(is, state[one.column])) wrong.push(`${kind}.${one.column} of ${row["uid of it"]}: ${JSON.stringify(state[one.column])?.slice(0, 80)} there and ${JSON.stringify(is)?.slice(0, 80)} here`)
    })
  }
}
// History as the new program tells it: what came instead of something is what the next line has, or what stands there now.
{
  const lines = new Map<string, { id: number; was: string | null; at: string; by: string | null; via: string | null; why: string | null; acted: number; call: string | null }[]>()
  for (const one of now.query<any, []>(`SELECT c.id, r.uid, c.was, a.at, b.uid AS by, a.via, a.why, a.acted, coalesce(f.uid, a.uid) AS call FROM (SELECT id, act, record, was FROM change${each ? " UNION ALL SELECT id, made, id, NULL FROM record" : ""}) c JOIN record r ON r.id = c.record JOIN act a ON a.id = c.act LEFT JOIN act f ON f.id = a.call LEFT JOIN record b ON b.id = a.by ORDER BY c.id`).iterate()) lines.set(one.uid, [...(lines.get(one.uid) ?? []), one])
  let last = 0, made = 0, untold = 0
  const silent = new Set(now.query<{ uid: string }, []>("SELECT r.uid FROM record r JOIN act a ON a.id = r.made WHERE a.stays = 'untold'").all().map((one) => one.uid))
  for (const it of records.values()) {
    const state = { ...(states.get(it.uid) ?? {}) }, tell = telling(it)
    for (const name of Object.keys(state)) state[name] = tell(name, state[name])
    if (it.lines.every((one) => one.was !== null) !== silent.has(it.uid)) wrong.push(`${it.kind} ${it.uid}: that it was made is told ${silent.has(it.uid) ? "there and not here" : "here and not there"}`)
    if (silent.has(it.uid)) untold++
    const mine = (lines.get(it.uid) ?? []).toReversed(), theirs = it.lines.toReversed()
    let i = 0
    for (const line of theirs) {
      const names = Object.keys(line.now).filter((name) => name in state && name !== "used_at")
      if (line.was !== null && !names.length) continue
      // Who made a record, and when, is said once now. Where its first line says it otherwise, what the record says stands, since people see that.
      if (each && line.was === null && it.made !== line.act) { made++; if (process.argv.includes("--gaps")) console.log(`   ${it.kind} ${it.uid} was made ${JSON.stringify([it.madeAt, it.madeBy, it.madeVia])}, and its first line says ${JSON.stringify([line.act.at, line.act.by, line.act.via, line.act.why])}`); continue }
      // Those that only join two others are passed, and each of them has to bring the state to where this line left it.
      let one = mine[i++]
      while (one && one.was !== null && !(line.was !== null && Object.keys(JSON.parse(one.was)).sort().join() === names.toSorted().join() && names.every((name) => same(JSON.parse(one!.was!)[name] ?? null, tell(name, line.was![name] ?? null)) && same(state[name], tell(name, line.now[name] ?? null))))) { Object.assign(state, JSON.parse(one.was)); one = mine[i++] }
      last++
      const at = `history of ${it.kind} ${it.uid}, line ${line.n}`
      if (!one) { wrong.push(`${at} has not come along`); break }
      for (const name of names) if (!same(state[name], tell(name, line.now[name] ?? null))) wrong.push(`${at}: ${name} became ${JSON.stringify(line.now[name])?.slice(0, 80)} there and ${JSON.stringify(state[name])?.slice(0, 80)} here`)
      if (one.was !== null) Object.assign(state, JSON.parse(one.was))
      const hand = line.act, by = hand.by !== null && records.has(hand.by) ? hand.by : null
      if (one.at !== hand.at || one.by !== by || one.via !== hand.via || one.why !== hand.why || !!one.acted !== line.acted || one.call !== ((hand.first ?? hand).uid ?? null)) wrong.push(`${at}: another hand, ${JSON.stringify([hand.at, by, hand.via, hand.why])} there and ${JSON.stringify([one.at, one.by, one.via, one.why])} here`)
    }
  }
  step(`${last} lines of history told again${wrong.length ? "" : ", and the same"}${made ? `. Of ${made} records the first line said something else about their making than they do themselves, and what they say stands` : ""}${untold ? `. Of ${untold} nothing says that they were made, there and here` : ""}`)
}
if (each) { const { n } = now.query<{ n: number }, []>("SELECT count(*) AS n FROM change WHERE id < record").get()!; if (n) wrong.push(`${n} lines of history stand before the making of what they are about`) }
for (const [uid] of erased) if (!records.has(uid) && !now.query("SELECT 1 FROM erased WHERE uid = ?").get(uid)) wrong.push(`${uid} was erased, and nothing says so here`)
// No ANALYZE: where a column is empty in all rows SQLite would think its index worthless.
if (folder && existsSync(folder)) { const own = new Set((await ask("SELECT DISTINCT record::text FROM part")).map(([id]) => id)), other = readdirSync(folder).filter((one) => !own.has(one)); if (other.length) wrong.push(`${folder} has ${other.length} more that are no files of this company, such as from the last time, and one of them may have been erased since: ${other.slice(0, 3).join(" ")}`) }
now.run("VACUUM"); now.close(); await old.close()
{ const all = openSync(making, "r+"); fsyncSync(all); closeSync(all) }
step(`the file has ${(Bun.file(making).size / 1048576).toFixed(1)} MB`)
for (const [path, why] of nowhere) if (process.argv.includes("--why")) console.log(`   left there: ${path}, since ${why}`)
if (there.has("setting")) {
  const [[mail]] = (await_mail.length ? await_mail : [[null]])
  if (mail && !/^https:/.test(mail)) console.log("TO DO, or no letter leaves: the setting `mail` was an SMTP server. Here it is Amazon's door for the web, https://KEY@email.REGION.amazonaws.com, with that key's own secret, which cannot be had from the password for SMTP.")
}
if (rounded.length) console.log(`Not to the last digit, ${rounded.length} times: ${rounded.slice(0, 10).join("; ")}`)
if (wrong.length) { console.log(`NOT WHOLE. ${wrong.length} things are otherwise:\n   ${wrong.slice(0, 40).join("\n   ")}\nIt stays ${making}`); process.exit(1) }
renameSync(making, to)
console.log(lax ? "Everything that has a place here is here." : "Everything that was there is here.")
