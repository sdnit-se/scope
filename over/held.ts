#!/usr/bin/env bun
// Holds a company that came over against what it was, by the map of whoever laid the new database out and not by the mover's own proof: each field of
// each record, each part of each file, each way in, all work that is left, and that nobody's call can be done twice.
//
//     bun over/held.ts postgres://.../scope NEW.sqlite MAP.json      the parts of files are looked for in NEW.sqlite.files
import { Database } from "bun:sqlite"
import { existsSync, readFileSync } from "node:fs"

export type Sql = InstanceType<typeof Bun.SQL>
type Row = (string | null)[]
export const rows = async (sql: Sql, text: string) => (await sql.unsafe(text).values()) as Row[]
type Map_ = Record<string, { goes: string | null; columns: Record<string, { to: string | string[] | null }> }>
export const mapped = (layout: string) => JSON.parse(readFileSync(layout.endsWith(".json") ? layout : `${layout}/map.json`, "utf8")).old as Map_

/** JSON with its numbers as they are written, its names in order and no spaces, so that two that say the same are the same text. */
export const plainly = (text: string) => {
  const quoted = text.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g, (one) => (one[0] === '"' ? one : `{"\\u0000number":"${one}"}`))
  const order = (it: unknown): unknown => (Array.isArray(it) ? it.map(order) : it && typeof it === "object" ? Object.entries(it).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, one]) => [`${name}:`, order(one)]) : it)
  return JSON.stringify(order(JSON.parse(quoted)))
}
/** A moment in millionths of a second. */
const micros = (text: string) => { const [, day, clock, part] = text.match(/^(\d{4}-\d\d-\d\d)T(\d\d:\d\d:\d\d)\.(\d{6})Z$/) ?? []; return day ? (BigInt(Date.parse(`${day}T${clock}Z`)) * 1000n + BigInt(part)).toString() : `no moment: ${text}` }

/** What is otherwise in the new one, by the layout's map. */
export async function held(sql: Sql, file: string, map: Map_): Promise<string[]> {
  const db = new Database(file, { readonly: true, safeIntegers: true }), wrong: string[] = []
  const types = new Map((await rows(sql, "SELECT table_name || '.' || column_name, udt_name FROM information_schema.columns WHERE table_schema = 'public'")).map(([path, type]) => [path!, type!]))
  const tables = new Map<string, Set<string>>()
  for (const { name } of db.query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table'").all()) tables.set(name, new Set(db.query<{ name: string }, []>(`SELECT name FROM pragma_table_xinfo('${name}')`).all().map((one) => one.name)))
  for (const [table, { goes, columns }] of Object.entries(map)) {
    if (!goes?.endsWith("_all")) continue
    if (!tables.has(goes)) { wrong.push(`${table} has no place in the new program`); continue }
    const from = table === "mailed" ? `(SELECT * FROM mailed WHERE NOT (letter IS NULL AND held IS NULL AND trashed_at IS NULL AND mailing IN (SELECT id FROM mailing WHERE stopped_at IS NULL AND figures IS NULL)))` : table === "report" ? `(SELECT * FROM report WHERE NOT (what = 'sent' OR (what = 'delivered' AND letter IS NOT NULL)))` : `"${table}"` // that a letter arrived stands beside it
    // What a release says of kinds, fields, roles, rights and settings is the new one's to say. What people have made or filled in there comes along.
    const released = ["kind", "field", "role", "rights", "setting"].includes(table) ? new Set((await rows(sql, `SELECT id::text FROM "${table}" WHERE made_via = 'release'${table === "setting" ? " AND secret IS NULL AND (value IS NULL OR value::text IN ('null', '\"\"', '[]', '{}'))" : ""}`)).map(([id]) => id!)) : new Set<string>()
    const ids = new Set((await rows(sql, `SELECT id::text FROM ${from} t`)).map(([id]) => id!)), here = new Map(db.query<{ uid: string; id: bigint }, []>(`SELECT r.uid, r.id FROM "${goes}" t JOIN record r ON r.id = t.id`).all().map((one) => [one.uid, one.id]))
    for (const id of ids) if (!here.has(id) && !released.has(id)) wrong.push(`${table} ${id} has not come along`)
    for (const [name, { to }] of Object.entries(columns)) {
      const type = types.get(`${table}.${name}`), path = `${table}.${name}`
      // By what name the mail server knows it stands with its letter now, and a reply only had it when it had none.
      if (path === "reply.known_as" || path === "mailed.email") continue
      if (typeof to !== "string" || !type) continue
      const [place, at] = to.split(".")
      if (!at || place === "record" || place === "act" || name === "trashed_at" || !tables.get(place)?.has(at) || !tables.get(place)!.has("id")) continue
      const it = `t."${name}"`, money = type === "price"
      const text = money ? `CASE WHEN (${it}).amount IS NULL THEN NULL ELSE round((${it}).amount * 100)::text END` : type === "timestamptz" ? `CASE WHEN isfinite(${it}) THEN trim_scale(extract(epoch FROM ${it}) * 1000000)::text ELSE ${it}::text END` : type === "bool" ? `${it}::int::text` : /^_/.test(type) ? `to_json(${it})::text` : type === "numeric" ? `trim_scale(${it})::text` : `${it}::text`
      const old = new Map((await rows(sql, `SELECT id::text, ${text}${money ? `, (${it}).currency` : ""} FROM ${from} t`)).map((row) => [row[0]!, row]))
      const own_currency = tables.get(place)!.has(`${at}_in`) ? `"${at}_in"` : tables.get(place)!.has("currency") ? "currency" : "NULL"
      const now = new Map(db.query<{ uid: string; it: unknown; kind: string; currency: string | null; real: string | null }, []>(`SELECT r.uid, ${type === "uuid" ? `(SELECT uid FROM record WHERE id = t."${at}")` : `t."${at}"`} AS it, typeof(t."${at}") AS kind, ${money ? own_currency : "NULL"} AS currency, CASE WHEN typeof(t."${at}") = 'real' THEN printf('%!.17g', t."${at}") END AS real FROM ${place === "letter_all" && table !== "letter" ? `"${goes}" own JOIN record r ON r.id = own.id JOIN letter_all t ON t.id = own.letter` : `"${place}" t JOIN record r ON r.id = t.id`}`).all().map((one) => [one.uid, one]))
      for (const [id, row] of old) {
        if (released.has(id) && (table !== "setting" || !here.has(id))) continue
        const then = row[1], one = now.get(id), is = one?.it ?? null, say = (why: string) => wrong.push(`${path} of ${id}: ${JSON.stringify(then)?.slice(0, 70)} there, ${typeof is === "bigint" ? is : JSON.stringify(is)?.slice(0, 70)} here${why && `, ${why}`}`)
        const nothing = then === null
        if (nothing || is === null) { if (nothing !== (is === null)) say(""); continue }
        if (money) { if (one!.kind !== "integer" || String(is) !== then || one!.currency !== row[2]) say(`${one!.kind} in ${one!.currency}, and ${row[2]} there`) }
        else if (type === "numeric" || /^int/.test(type)) { if (one!.kind === "text") say("as a text"); else if (one!.kind === "integer" ? String(is) !== then : Number(is) !== Number(then)) say(one!.kind) }
        else if (type === "timestamptz") { if (micros(String(is)) !== then) say("") }
        else if (type === "bool") { if (String(is) !== then) say("") }
        else if (/^_|^json/.test(type)) { let same = false; try { same = plainly(String(is)) === plainly(then) } catch { /* it is no JSON */ } if (!same) say("") }
        else if (one!.kind !== (type === "uuid" ? "integer" : "text")) say(`as ${one!.kind}`)
        else if (is !== then) say("")
      }
    }
  }
  for (const [letter, at] of await rows(sql, "SELECT letter::text, trim_scale(extract(epoch FROM min(happened)) * 1000000)::text FROM report WHERE what = 'delivered' AND letter IS NOT NULL GROUP BY 1")) {
    const one = tables.has("letter_delivered") ? db.query<{ at: string }, [string]>("SELECT d.at FROM letter_delivered d JOIN record r ON r.id = d.id WHERE r.uid = ?").get(letter!) : undefined
    if (one === null || (one && micros(one.at) !== at)) wrong.push(`the letter ${letter} arrived, and nothing says so`)
  }
  // Every session and key has to be known again by the same hash, and every sealed text to stand in the record it was sealed for.
  for (const [hash, id] of await rows(sql, "SELECT hash, id::text FROM pass WHERE hash IS NOT NULL")) if (!db.query("SELECT 1 FROM pass_all p JOIN record r ON r.id = p.id WHERE p.hash = ? AND r.uid = ?").get(hash!, id!)) wrong.push(`the way in ${id} is not known any more`)
  // Each file byte for byte, in parts of 1 MB from the first on, or the program would read on in the wrong place.
  for (const [id, sum, size] of await rows(sql, "SELECT record::text, encode(sha256(string_agg(bytes, ''::bytea ORDER BY n)), 'hex'), sum(length(bytes))::text FROM part WHERE record NOT IN (SELECT id FROM file WHERE type IS NULL UNION ALL SELECT id FROM picture WHERE size IS NULL) GROUP BY 1")) {
    const n = Math.max(1, Math.ceil(Number(size) / 1_048_576)), all = new Bun.CryptoHasher("sha256"), at = (i: number) => `${file}.files/${id}/${i}`
    let good = !existsSync(at(n))
    for (let i = 0; i < n && good; i++) { if (!existsSync(at(i))) { good = false; break } const part = readFileSync(at(i)); all.update(part); if (i < n - 1 && part.length !== 1_048_576) good = false }
    if (!good || all.digest("hex") !== sum) wrong.push(`the file ${id} has not come along byte for byte`)
  }
  // Work that is still to be done, one by one.
  const jobs = new Map(db.query<{ uid: string; does: string; due: string | null }, []>("SELECT uid, does, due FROM job").all().map((one) => [one.uid, one]))
  for (const [id, timer, steps, due, trouble] of await rows(sql, "SELECT id::text, timer, steps::text, due::text, trouble FROM call WHERE steps IS NOT NULL AND answer IS NULL")) {
    const all = JSON.parse(steps!) as { do: string }[], one = jobs.get(id!)
    if (timer && ["sort.round", "sort.forget", "logos.fetch", "reports.fetch"].includes(timer)) continue // these do not come round any more
    if (timer) { const it = db.query<{ due: string | null }, [string]>("SELECT due FROM job WHERE every = ?").get(timer); if (due !== null && !it) wrong.push(`the round ${timer} that is due at ${due} is forgotten`); else if (it && it.due === null) wrong.push(`the round ${timer} had failed (${trouble}), and would never come again`); continue }
    if (/^mailing\./.test(all[0]?.do)) continue // held below, by who has not got it yet
    if (!one) wrong.push(`the job ${all[0]?.do} ${id} has not come along`)
    else if (all.length !== 1 || one.does !== all[0].do) wrong.push(`the job ${id} had ${all.map((one) => one.do)} to do, and has ${one.does}`)
  }
  // A mailing goes to all that it still has to go to, to each once, and to nobody else.
  const goes = db.query<{ input: string }, []>("SELECT input FROM job WHERE does = 'mailing.send'").all().map((one) => JSON.parse(one.input) as { mailing: string; to: { key: string }[] }).flatMap((one) => one.to.map((it) => `${one.mailing} ${it.key}`)), twice = goes.length - new Set(goes).size
  const due = (await rows(sql, `SELECT DISTINCT c.mailing || ' ' || lower(a.key) FROM mailed c JOIN mailing m ON m.id = c.mailing AND m.stopped_at IS NULL AND m.figures IS NULL JOIN address a ON a.id = c.address LEFT JOIN letter l ON l.id = c.letter
    WHERE c.held IS NULL AND c.trashed_at IS NULL AND (c.letter IS NULL OR (l.sent_at IS NULL AND l.held IS NULL AND l.handed_at IS NULL))`)).map(([one]) => one!)
  if (twice) wrong.push(`${twice} would get a mailing twice`)
  for (const one of due) if (!goes.includes(one)) wrong.push(`the mailing ${one} is not to go any more to somebody who has not got it`)
  // Whoever sends the same call once more gets the same answer, and what is done is never done again.
  for (const [id, asked, answer, by, via] of await rows(sql, "SELECT id::text, asked, answer::text, by::text, via FROM call WHERE answer IS NOT NULL AND timer IS NULL")) {
    const act = db.query<{ id: bigint; by: string | null; via: string | null }, [string]>("SELECT a.id, r.uid AS by, a.via FROM act a LEFT JOIN record r ON r.id = a.by WHERE a.uid = ?").get(id!)
    if (!act) { wrong.push(`nothing says that the call ${id} was done, so it can be done again`); continue }
    if (answer === "{}" || asked === null) continue
    const kept = db.query<{ asked: string; said: string }, [bigint]>("SELECT asked, said FROM answer WHERE act = ?").get(act.id)
    if (!kept || kept.asked !== asked || plainly(kept.said) !== plainly(answer!)) wrong.push(`the call ${id} does not get its answer again: ${kept ? kept.said.slice(0, 80) : "there is none"}`)
    else if (act.via !== via || act.by !== (db.query("SELECT 1 FROM record WHERE uid = ?").get(by ?? "") ? by : null)) wrong.push(`the call ${id} is another's: ${act.by} ${act.via} here, ${by} ${via} there`)
  }
  db.close()
  return wrong
}

/** One of each sort, and how many there are. */
export const sorts = (all: string[]) => { const met = new Map<string, [string, number]>(); for (const one of all) { const mark = one.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "…").replace(/:.*/, ""); met.set(mark, [met.get(mark)?.[0] ?? one, (met.get(mark)?.[1] ?? 0) + 1]) } return [...met.values()].slice(0, 60).map(([one, n]) => `${n} times: ${one}`) }

/** What is otherwise in one file than in another, whatever numbers things have in each: every record with all that stands in it and beside it, who made and
 * changed it and when, its history line by line, what was erased, what was answered and what waits. */
export function alike(one: string, other: string, but: RegExp = /$^/): string[] {
  const wrong: string[] = [], read = (file: string) => {
    const db = new Database(file, { readonly: true }), all = <T>(text: string) => db.query<T, []>(text).all(), out = new Map<string, string>()
    const uid = new Map(all<{ id: number; uid: string }>("SELECT id, uid FROM record").map((it) => [it.id, it.uid])), act = new Map(all<Record<string, any>>("SELECT * FROM act").map((it) => [it.id, it])), hand = (id: number) => { const it = act.get(id); return it ? [it.at, uid.get(it.by) ?? null, it.via, it.why, it.acted, (it.call ? act.get(it.call)!.uid : it.uid) ?? null] : null }
    const worth = (it: Json_): Json_ => (Array.isArray(it) ? it.map(worth) : it && typeof it === "object" ? Object.fromEntries(Object.entries(it).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, one]) => [name, worth(one)])) : it), text = (it: unknown) => (typeof it === "string" && /^[[{]/.test(it) ? (() => { try { return worth(JSON.parse(it)) } catch { return it } })() : it)
    for (const it of all<Record<string, any>>("SELECT id, uid, kind, made, changed, trashed FROM record")) { const made = hand(it.made)!, changed = hand(it.changed)!; out.set(`record ${it.kind} ${it.uid}`, JSON.stringify([made.slice(0, 4), changed.slice(0, 4), it.trashed ? hand(it.trashed)![0] : null])) }
    for (const { name } of all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT GLOB 'sqlite_*' AND sql NOT LIKE 'CREATE VIRTUAL%'")) {
      const columns = all<{ name: string }>(`SELECT name FROM pragma_table_xinfo('${name}')`).map((it) => it.name), links = new Set(all<{ from: string }>(`SELECT "from" FROM pragma_foreign_key_list('${name}')`).map((it) => it.from))
      if (columns[0] !== "id" || !links.has("id")) continue
      for (const row of all<Record<string, unknown>>(`SELECT * FROM "${name}"`)) out.set(`${name} ${uid.get(row.id as number)}`, JSON.stringify(Object.fromEntries(columns.slice(1).map((one) => [one, one === "trashed" ? !!row[one] : links.has(one) ? (uid.get(row[one] as number) ?? null) : text(row[one])]))))
    }
    const lines = new Map<string, string[]>()
    for (const it of all<{ id: number; act: number; record: number; was: string }>("SELECT id, act, record, was FROM change ORDER BY id")) lines.set(uid.get(it.record)!, [...(lines.get(uid.get(it.record)!) ?? []), JSON.stringify([hand(it.act), text(it.was)])])
    for (const [id, its] of lines) out.set(`history ${id}`, its.join("\n"))
    for (const it of all<{ uid: string; kind: string }>("SELECT uid, kind FROM erased")) out.set(`erased ${it.uid}`, it.kind)
    for (const it of all<{ act: number; asked: string; said: string }>("SELECT act, asked, said FROM answer")) if (it.said?.length > 2) out.set(`answer ${act.get(it.act)!.uid}`, JSON.stringify([it.asked, text(it.said)]))
    for (const it of all<Record<string, any>>("SELECT does, input, due, trouble, record FROM job WHERE every IS NULL")) out.set(`job ${it.does} ${JSON.stringify(text(it.input))}`, JSON.stringify([it.due, it.trouble]))
    db.close(); return out
  }
  const [a, b] = [read(one), read(other)]
  for (const [what, is] of a) if (!but.test(what)) { const it = b.get(what); if (it !== is) { let at = 0; while (it && it[at] === is[at]) at++; wrong.push(it === undefined ? `${what} is only in the first` : `${what}: …${is.slice(Math.max(0, at - 60), at + 90)} and …${it.slice(Math.max(0, at - 60), at + 90)}`) } }
  for (const what of b.keys()) if (!a.has(what) && !but.test(what)) wrong.push(`${what} is only in the second`)
  return wrong
}
type Json_ = null | boolean | number | string | Json_[] | { [name: string]: Json_ }

if (import.meta.main) {
  const [from, file, map] = process.argv.slice(2), sql = new Bun.SQL(from, { max: 1 }), wrong = await held(sql, file, mapped(map))
  await sql.close()
  console.log(wrong.length ? `${wrong.length} things are otherwise:\n   ${sorts(wrong).join("\n   ")}` : "By the layout's map everything that was there is here.")
  process.exit(wrong.length ? 1 : 0)
}
