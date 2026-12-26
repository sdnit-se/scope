#!/usr/bin/env bun
// The way back: writes what a company has done in the new Scope into the PostgreSQL that it came from, which has slept since then.
//
//     bun over/back.ts NEW.sqlite postgres://.../scope --files=FOLDER          FOLDER has the parts of files as over.ts wrote them, with those since
//     bun over/back.ts NEW.sqlite postgres://.../scope --files=FOLDER --look   says what would go back, and changes nothing
//
// Only what was written since the move goes back: `self` has the number of the last act that came along. Records, their history with who and when, what was
// erased, calls that were done, work that is still to be done, and files. Everything in one transaction, so it can be cut off anywhere: then nothing has gone
// back, and it is begun again. Done twice it does nothing the second time.
//
// The triggers of PostgreSQL rest meanwhile, since they would say that all of it was written now. So what they keep is kept here: history, the words that are
// searched, and who was last in touch. Whatever a release says of its own kinds, fields, roles, rights and settings stays each program's own.
import { Database } from "bun:sqlite"
import { createHmac } from "node:crypto"
import { existsSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"

type Json = null | boolean | number | string | Json[] | { [name: string]: Json }
const [file, to] = process.argv.slice(2).filter((one) => !one.startsWith("--")), flag = (name: string) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3), look = process.argv.includes("--look")
if (!file || !to) { console.error("usage: bun over/back.ts NEW.sqlite postgres://.../DATABASE --files=FOLDER [--look]"); process.exit(2) }
const began = performance.now(), step = (what: string) => console.log(`${((performance.now() - began) / 1000).toFixed(1).padStart(6)} s  ${what}`)
class Stop extends Error {}
process.on("uncaughtException", (e) => { console.error(e instanceof Stop ? `STOPPED: ${e.message}` : e); process.exit(1) })

const now = new Database(file, { readonly: true }), sql = new Bun.SQL(to, { max: 1 }), run = async (text: string, ...more: unknown[]) => (await sql.unsafe(text, more as never[])) as Record<string, any>[]
const one_of = <T>(text: string, ...more: unknown[]) => now.query(text).get(...(more as never[])) as T | null, all_of = <T>(text: string, ...more: unknown[]) => now.query(text).all(...(more as never[])) as T[]
const moved = JSON.parse(one_of<{ value: string }>("SELECT value FROM self WHERE name = 'moved'")?.value ?? "null") as { act: number } | null
if (!moved) throw new Stop("This company has not come from PostgreSQL, so there is nowhere to go back to")
const word = one_of<{ value: string }>("SELECT value FROM self WHERE name = 'key'")!.value
if ((await run("SELECT key FROM naming"))[0]?.key !== word) throw new Stop("That is another company")
// Whether a letter that waits here would leave there once, and not twice or never, nobody has tried. So none may wait.
const waiting = one_of<{ n: number }>("SELECT count(*) AS n FROM job WHERE does IN ('letter.send', 'mailing.send', 'reply.send', 'mail.send') AND due IS NOT NULL")!.n
if (waiting && !process.argv.includes("--anyway")) throw new Stop(`${waiting === 1 ? "One letter or part of a mailing waits" : `${waiting} letters or parts of mailings wait`} to leave. Let them leave or stop them, and then once more. With --anyway they go back as they are`)
const left: string[] = [], note = (what: string) => left.push(what)

await run("BEGIN"); await run("SET LOCAL session_replication_role = replica"); await run("SET LOCAL TIME ZONE 'UTC'"); await run("SET CONSTRAINTS ALL DEFERRED")
// Nobody may be at work there, or both would write.
if ((await run("SELECT count(*)::int AS n FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid() AND application_name = 'scope'"))[0].n) throw new Stop("Today's Scope is awake")

// ── Kinds and fields that the company has made since then ──

const TYPES: Record<string, string> = { text: "text", prose: "text", email: "text", phone: "text", web: "text", choice: "text", secret: "text", number: "numeric", money: "price", flag: "boolean", time: "timestamptz", date: "date", link: "uuid", any: "uuid", choices: "text[]", emails: "text[]", phones: "text[]", data: "jsonb" }
{
  const kinds = new Set((await run("SELECT name FROM kind")).map((one) => one.name)), fields = new Set((await run("SELECT kind || '.' || name AS name FROM field")).map((one) => one.name))
  const HOUSE = "id uuid PRIMARY KEY REFERENCES record ON DELETE CASCADE, made_at timestamptz NOT NULL, made_by uuid, made_via text, changed_at timestamptz, changed_by uuid, changed_via text, trashed_at timestamptz"
  // Their places are made before all else and stay when this is cut off, so the next time they may be there and empty.
  const places = new Set((await run("SELECT table_name || '.' || column_name AS name FROM information_schema.columns WHERE table_schema = 'public'")).map((one) => one.name))
  for (const { name } of all_of<{ name: string }>("SELECT name FROM kind_all WHERE name GLOB 'c_*'")) if (!kinds.has(name) && !places.has(`${name}.id`)) await run(`CREATE TABLE "${name}" (${HOUSE}); CREATE TRIGGER keep BEFORE INSERT OR UPDATE ON "${name}" FOR EACH ROW EXECUTE FUNCTION keep(); CREATE TRIGGER gone AFTER DELETE ON "${name}" FOR EACH ROW EXECUTE FUNCTION gone()`)
  for (const one of all_of<{ kind: string; name: string; type: string; links: string | null; formula: string | null; one: number }>("SELECT kind, name, type, links, formula, one FROM field_all WHERE name GLOB 'c_*'")) {
    if (fields.has(`${one.kind}.${one.name}`) || places.has(`${one.kind}.${one.name}`) || one.formula || one.type === "links") continue
    const type = TYPES[one.type]; if (!type) throw new Stop(`The field ${one.kind}.${one.name} is of a sort that today's does not have: ${one.type}`)
    await run(`ALTER TABLE "${one.kind}" ADD COLUMN IF NOT EXISTS "${one.name}" ${type}${one.type === "link" ? ` REFERENCES "${one.links}"(id) ON DELETE SET NULL` : one.type === "any" ? " REFERENCES record(id) ON DELETE CASCADE" : ""}`)
    if (one.type === "link" || one.type === "any") await run(`CREATE INDEX ON "${one.kind}" ("${one.name}")`)
    if (one.one) await run(`CREATE UNIQUE INDEX IF NOT EXISTS "${one.kind}.${one.name}" ON "${one.kind}" (lower("${one.name}"::text))`)
  }
}

// ── Where each column stands, as the mover says it ──

interface Goes { column: string; type: string; table: string; at: string; currency?: string }
const place = `${tmpdir()}/back-${process.pid}`
await run("COMMIT; BEGIN") // for the mover, which looks from outside. An empty column in somebody's own field does no harm if this ends here.
{ const child = Bun.spawn([process.execPath, `${import.meta.dir}/over.ts`, to, file, place, `--plan=${place}.json`], { stdout: "ignore", stderr: "pipe" }), sorry = await new Response(child.stderr).text(); if (await child.exited) throw new Stop(`The mover cannot say where everything goes: ${sorry.slice(-600)}`) }
await run("SET LOCAL session_replication_role = replica"); await run("SET LOCAL TIME ZONE 'UTC'"); await run("SET CONSTRAINTS ALL DEFERRED")
const { each, kinds, plan } = JSON.parse(readFileSync(`${place}.json`, "utf8")) as { each: number; kinds: string[]; plan: Record<string, Goes[]> }
rmSync(`${place}.json`, { force: true })
if (!each) throw new Stop("The numbers of this database do not say who wrote what")
const since = (moved.act + 1) * each

// ── Who did what ──

interface Act { id: number; uid: string | null; at: string; by: string | null; via: string | null; why: string | null; acted: number; call: number | null; whole: string | null; stays: string | null }
const acts = new Map(all_of<Act>("SELECT a.id, a.uid, a.at, (SELECT uid FROM record WHERE id = a.by) AS by, a.via, a.why, a.acted, a.call, a.whole, a.stays FROM act a").map((one) => [one.id, one]))
const call_of = (act: Act) => (act.call === null ? act : acts.get(act.call)!).uid
const RELEASE = new Set(["kind", "field", "role", "rights", "setting", "brand"])
/** What the new release has written by itself says how it is made, and not what the company did. */
const by_release = (act: Act | undefined) => act?.why === "release" || act?.via === "release"
const types = new Map<string, string>(), secrets = new Set<string>()
for (const one of await run("SELECT table_name, column_name, udt_name FROM information_schema.columns WHERE table_schema = 'public'")) types.set(`${one.table_name}.${one.column_name}`, one.udt_name)
for (const one of await run("SELECT kind || '.' || name AS name FROM field WHERE type = 'secret'")) secrets.add(one.name)

// ── Records ──

// Today's was awake for half a minute after the move once, and sorted mail that the new one sorted too. What it made by itself since then gives way, since the new one has done that
// work, and one mail is not sorted twice. What a person has made there nobody but a person can weigh.
{
  const until = [...acts.values()].reduce((last, one) => (one.id <= moved.act && one.at > last ? one.at : last), ""), known = new Set([...all_of<{ uid: string }>("SELECT uid FROM record"), ...all_of<{ uid: string }>("SELECT uid FROM erased")].map((one) => one.uid))
  for (const kind of kinds) {
    const alone = (await run(`SELECT id::text AS id, made_by::text AS by FROM "${kind}" WHERE made_at > $1::text::timestamptz`, until)).filter((one) => !known.has(one.id)), ids = alone.map((one) => one.id)
    if (alone.some((one) => one.by)) throw new Stop(`Somebody has made ${alone.filter((one) => one.by).length} of ${kind} in today's Scope since the move, and the new one does not know them. Look at them first`)
    if (!ids.length) continue
    for (const [table, by] of [["change", "record"], ["word", "record"], ["latest", "id"], [kind, "id"], ["record", "id"]]) await run(`DELETE FROM "${table}" WHERE "${by}" IN (SELECT (json_array_elements_text($1::text::json))::uuid)`, JSON.stringify(ids))
    for (const _ of ids) note(`of ${kind}, what today's had made by itself since the move, which the new one has done too`)
  }
}

const bare = new Set((await run("SELECT encode(sha256(convert_to('the letter of ' || id::text, 'UTF8')), 'hex') AS hex FROM reply WHERE letter IS NULL")).map(({ hex }) => `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`))
const mail_there = (await run("SELECT value #>> '{}' AS is FROM setting WHERE name = 'mail'"))[0]?.is as string | undefined
const touched = new Set<string>(), made = new Set<string>(), skipped = new Set<string>()
/** A value as PostgreSQL reads it out of JSON. Numbers go as they are written, to the last digit. */
class Raw { constructor(readonly text: string) {} }
const written = (value: unknown): string => value instanceof Raw ? value.text : Array.isArray(value) ? `[${value.map(written).join()}]` : value && typeof value === "object" ? `{${Object.entries(value).map(([name, one]) => `${JSON.stringify(name)}:${written(one)}`).join()}}` : JSON.stringify(value ?? null)
const kronor = (hundredths: number) => new Raw((hundredths < 0 ? "-" : "") + `${Math.trunc(Math.abs(hundredths) / 100)}.${String(Math.abs(hundredths) % 100).padStart(2, "0")}`)
const as = (type: string, value: unknown, currency?: unknown): unknown => value === null || value === undefined ? null : type === "price" ? { amount: kronor(Number(value)), currency } : type === "bool" ? !!value : /^_|^json/.test(type) ? new Raw(String(value)) : /^(numeric|int)/.test(type) ? new Raw(String(value)) : value
const counts: Record<string, number> = {}
/** To whom a reply went and from whom is said by its letter here, and there by the reply too. */
const OF_LETTER = ["recipient", "copies", "sender", "sender_name"]
const letter_of = new Map(all_of<{ uid: string; letter: string } & Record<string, string | null>>("SELECT r.uid, (SELECT uid FROM record WHERE id = l.id) AS letter, l.recipient, l.copies, l.sender, l.sender_name FROM reply_all t JOIN record r ON r.id = t.id JOIN letter_all l ON l.id = t.letter").map((one) => [one.uid, one]))

for (const kind of kinds) {
  const all = (plan[kind] ?? []).filter((one) => types.has(`${kind}.${one.column}`)), beside = [...new Set(all.map((one) => one.table))].filter((one) => one !== `${kind}_all`), quoted = (one: Goes) => `${one.table === `${kind}_all` ? "t" : `"${one.table}"`}."${one.at}"`
  const from = `FROM "${kind}_all" t JOIN record r ON r.id = t.id${beside.map((one) => ` LEFT JOIN "${one}" ON "${one}".id = t.id`).join("")}`
  // What stands beside a record can be written without a line of history, so those are looked at as well.
  const rows = all_of<Record<string, any>>(`SELECT r.uid AS "#uid", r.made AS "#made", r.changed AS "#changed", r.trashed AS "#trashed", (SELECT max(id) FROM change c WHERE c.record = r.id) AS "#line"${all.map((one, i) => `, ${one.type === "uuid" ? `(SELECT uid FROM record WHERE id = ${quoted(one)})` : quoted(one)} AS "c${i}"${one.currency ? `, ${one.table === `${kind}_all` ? "t" : `"${one.table}"`}."${one.currency}" AS "m${i}"` : ""}`).join("")} ${from}`)
  const there = new Set((await run(`SELECT id::text AS id FROM "${kind}"`)).map((one) => one.id)), out: string[] = [], quiet: string[] = [], columns = [...all.map((one) => one.column), ...(kind === "reply" ? OF_LETTER : [])]
  for (const row of rows) {
    const uid = row["#uid"] as string, is_new = row["#made"] > moved.act, was_touched = is_new || row["#changed"] > moved.act || row["#trashed"] > moved.act || (row["#line"] ?? 0) >= since
    if (kind === "letter" && bare.has(uid)) continue
    if (RELEASE.has(kind) && ((is_new && by_release(acts.get(row["#made"]))) || !there.has(uid) && !is_new)) { skipped.add(uid); continue }
    if (!is_new && !there.has(uid)) { note(`the ${kind} ${uid} came along and is not there any more`); continue }
    if (RELEASE.has(kind) && !is_new && by_release(acts.get(row["#changed"]))) { skipped.add(uid); continue }
    if (!was_touched && !beside.length) continue
    const made_by = acts.get(row["#made"])!, changed_by = acts.get(row["#changed"])!, it: Record<string, unknown> = { id: uid }
    if (is_new) Object.assign(it, { made_at: made_by.at, made_by: made_by.by, made_via: made_by.why ?? made_by.via })
    if (was_touched) Object.assign(it, { changed_at: changed_by.at, changed_by: changed_by.by, changed_via: changed_by.why ?? changed_by.via, trashed_at: row["#trashed"] ? acts.get(row["#trashed"])!.at : null })
    all.forEach((one, i) => { it[one.column] = as(one.type, row[`c${i}`], row[`m${i}`]) })
    const its = kind === "reply" ? letter_of.get(uid) : undefined
    if (its) { for (const name of OF_LETTER) it[name] = as(types.get(`reply.${name}`)!, its[name]); if (bare.has(its.letter)) it.letter = null }
    // What a letter says is let go here once it has gone. There each has to say something, and nobody opens that of one that has gone.
    if (kind === "letter" && is_new) it.content ??= ""
    // Where letters go is said in another way in each of the two.
    if (kind === "setting" && it.name === "mail" && mail_there?.startsWith("smtp")) { delete it.value; delete it.secret; skipped.add(uid) }
    ;(was_touched ? out : quiet).push(written(it))
    if (was_touched) { touched.add(uid); if (is_new) made.add(uid) }
  }
  // The same, unless both only write it in another way: an öre that was rounded, or a number with more digits than SQLite has.
  const kept = (name: string) => { const type = types.get(`${kind}.${name}`), k = `k."${name}"`, n = `n."${name}"`; if (kind === "letter" && name === "content" || kind === "reply" && OF_LETTER.includes(name)) return `coalesce(${n}, ${k})`; return type === "price" ? `CASE WHEN round((${k}).amount, 2) = (${n}).amount AND (${k}).currency = (${n}).currency THEN ${k} ELSE ${n} END` : type === "numeric" ? `CASE WHEN ${k}::float8 = ${n}::float8 THEN ${k} ELSE ${n} END` : n }
  const same = (name: string) => (/^json$/.test(types.get(`${kind}.${name}`)!) ? `k."${name}"::text IS DISTINCT FROM (${kept(name)})::text` : `k."${name}" IS DISTINCT FROM (${kept(name)})`)
  for (const [lines, stamps] of [[out, ["changed_at", "changed_by", "changed_via", "trashed_at"]], [quiet, []]] as const) for (let i = 0; i < lines.length; i += 2000) {
    const some = `[${lines.slice(i, i + 2000).join(",\n")}]`, changing = columns.filter((one) => one !== "id" && !(kind === "setting" && (one === "value" || one === "secret")))
    const fresh = lines === out
    if (fresh) {
      await run(`INSERT INTO record (id, kind) SELECT (x ->> 'id')::uuid, '${kind}' FROM json_array_elements($1::text::json) x WHERE x ->> 'made_at' IS NOT NULL ON CONFLICT DO NOTHING`, some)
      const names = ["id", "made_at", "made_by", "made_via", ...stamps, ...columns].map((one) => `"${one}"`).join(", ")
      await run(`INSERT INTO "${kind}" (${names}) SELECT ${names} FROM json_populate_recordset(NULL::"${kind}", $1::text::json) n WHERE n.made_at IS NOT NULL ON CONFLICT (id) DO NOTHING`, some)
    }
    const set = [...changing.map((one) => `"${one}" = ${kept(one)}`), ...stamps.map((one) => `"${one}" = n."${one}"`), ...(kind === "setting" ? ["value", "secret"].map((one) => `"${one}" = CASE WHEN k.name = 'mail' AND k.value #>> '{}' LIKE 'smtp%' THEN k."${one}" ELSE n."${one}" END`) : [])]
    const differs = [...changing, ...(kind === "setting" ? ["value", "secret"] : [])].map(same).concat(stamps.map((one) => `k."${one}" IS DISTINCT FROM n."${one}"`))
    if (set.length) counts[`${kind}${fresh ? "" : ", beside"}`] = (counts[`${kind}${fresh ? "" : ", beside"}`] ?? 0) + (await run(`UPDATE "${kind}" k SET ${set.join(", ")} FROM json_populate_recordset(NULL::"${kind}", $1::text::json) n WHERE k.id = n.id AND (${differs.join(" OR ")}) RETURNING 1`, some)).length
  }
}
step(`${made.size} records are new, and ${touched.size - made.size} were changed`)

// What only today's keeps in the record itself.
// How a reply ended that went before Scope sent letters itself: somebody may have looked for it since.
for (const { uid, letter } of letter_of.values()) if (bare.has(letter)) {
  const one = one_of<{ sent_at: string | null; held: string | null; known_as: string | null }>("SELECT sent_at, held, known_as FROM letter_all l JOIN record r ON r.id = l.id WHERE r.uid = ?1 AND EXISTS (SELECT 1 FROM change c WHERE c.record = l.id AND c.id >= ?2)", letter, since)
  if (one) await run("UPDATE reply SET ended = $2::text, known_as = coalesce($3::text, known_as) WHERE id = $1::text::uuid", uid, one.sent_at ? "sent" : one.held === "Nobody knows how it ended." ? "unsure" : "held", one.known_as)
}
await run("UPDATE mailed c SET email = l.recipient FROM letter l WHERE l.id = c.letter AND c.email IS NULL")
await run("UPDATE mailed c SET email = p.email FROM person p WHERE p.id = c.person AND c.email IS NULL AND c.letter IS NULL")
await run("UPDATE message SET outsiders = array_remove(array_prepend(answer_to, ARRAY(SELECT o ->> 'address' FROM json_array_elements(coalesce(others::json, '[]')) o)), NULL) WHERE outsiders IS NULL AND id = ANY ($1::text::uuid[])", `{${[...made].join()}}`)
if (one_of("SELECT 1 FROM sqlite_master WHERE name = 'way_out'")) await run("UPDATE address a SET ways_out = w.all_of_them FROM (SELECT (x ->> 0)::uuid AS id, array_agg(x ->> 1) AS all_of_them FROM json_array_elements($1::text::json) x GROUP BY 1) w WHERE w.id = a.id AND (a.ways_out IS NULL OR NOT a.ways_out @> w.all_of_them)", JSON.stringify(all_of<{ uid: string; token: string }>("SELECT r.uid, w.token FROM way_out w JOIN record r ON r.id = w.address").map((one) => [one.uid, one.token])))
// That a letter arrived is a record there.
{
  const all = all_of<{ uid: string; at: string }>("SELECT r.uid, d.at FROM letter_delivered d JOIN record r ON r.id = d.id"), had = new Set((await run("SELECT letter::text AS id FROM report WHERE what = 'delivered' AND letter IS NOT NULL")).map((one) => one.id))
  const fresh = all.filter((one) => !had.has(one.uid) && !bare.has(one.uid)).map((one) => ({ id: named(`report:delivered ${one.uid}`), letter: one.uid, at: one.at }))
  await run("INSERT INTO record (id, kind) SELECT (x ->> 'id')::uuid, 'report' FROM json_array_elements($1::text::json) x", JSON.stringify(fresh))
  await run("INSERT INTO report (id, made_at, made_via, changed_at, changed_via, what, letter, address, happened) SELECT (x ->> 'id')::uuid, (x ->> 'at')::timestamptz, 'reports', (x ->> 'at')::timestamptz, 'reports', 'delivered', l.id, (SELECT id FROM address WHERE key = encode(sha256(convert_to(lower(btrim(l.recipient)), 'UTF8')), 'hex')), (x ->> 'at')::timestamptz FROM json_array_elements($1::text::json) x JOIN letter l ON l.id = (x ->> 'letter')::uuid", JSON.stringify(fresh))
  if (fresh.length) counts["report, that a letter arrived"] = fresh.length
}

// ── What was erased ──

const gone = all_of<{ uid: string; kind: string; id: number }>("SELECT uid, kind, id FROM erased WHERE id >= ?", since), gone_there = gone.length ? (await run("SELECT id::text AS id, kind FROM record WHERE id = ANY ($1::text::uuid[])", `{${gone.map((one) => one.uid).join()}}`)) : []
for (const { id, kind } of gone_there) {
  // As `gone()` does it: what was asked and answered about it goes too, and nothing more is done for it.
  await run(`UPDATE call SET steps = NULL, answer = '{}', due = NULL, began = CASE WHEN began IS NOT NULL THEN '{}'::json END WHERE id IN (SELECT call FROM change WHERE record = '${id}' UNION SELECT id FROM call WHERE steps IS NOT NULL AND strpos(concat(steps, began), '${id}') > 0)`)
  for (const text of [`DELETE FROM change WHERE record = '${id}'`, `DELETE FROM word WHERE record = '${id}'`, `DELETE FROM part WHERE record = '${id}'`, `DELETE FROM latest WHERE id = '${id}'`, `DELETE FROM "${kind}" WHERE id = '${id}'`, `DELETE FROM record WHERE id = '${id}'`]) await run(text)
}
if (gone_there.length) step(`${gone_there.length} were erased since`)

// ── History ──

{
  interface Line { id: number; uid: string; kind: string; was: string | null }
  const lines = all_of<Line>("SELECT c.id, r.uid, r.kind, c.was FROM change c JOIN record r ON r.id = c.record WHERE c.id >= ?1 UNION ALL SELECT id, uid, kind, NULL FROM record WHERE id >= ?1 ORDER BY 1", since)
  // What came instead is what the next line has, or what stands there now. So each record is gone through from its last line on.
  const by_record = new Map<string, Line[]>(); for (const one of lines) if (kinds.includes(one.kind) && !skipped.has(one.uid) && !bare.has(one.uid)) by_record.set(one.uid, [...(by_record.get(one.uid) ?? []), one])
  // Today's program holds what a line left against what stands there letter by letter, so a moment is written as PostgreSQL writes one.
  const moment = (kind: string, name: string, value: Json) => (typeof value === "string" && types.get(`${kind}.${name}`) === "timestamptz" ? value.replace(/(\.\d*?)0*Z$/, "$1").replace(/\.$|Z$/, "") + "+00:00" : value)
  const out: { id: number; line: string }[] = []
  for (const [uid, its] of by_record) {
    const kind = its[0].kind, [{ row }] = await run(`SELECT to_jsonb(t) - '{id,made_at,made_by,made_via,changed_at,changed_by,changed_via,used_at}'::text[] AS row FROM "${kind}" t WHERE id = '${uid}'`)
    const state = (typeof row === "string" ? JSON.parse(row) : row) as Record<string, Json>
    const hides = (name: string, value: Json) => (secrets.has(`${kind}.${name}`) ? value !== null && value !== false : value)
    for (const line of its.toReversed()) {
      const act = acts.get(Math.floor(line.id / each))!, was: Record<string, Json> = {}, then: Record<string, Json> = {}
      if (line.was === null) for (const [name, value] of Object.entries(state)) { if (value !== null) then[name] = hides(name, value) }
      else for (const [name, stood] of Object.entries(JSON.parse(line.was) as Record<string, Json>)) { if (!(name in state)) continue; const value = moment(kind, name, stood); was[name] = hides(name, value); then[name] = hides(name, state[name]); state[name] = value }
      if (line.was !== null && !Object.keys(was).length) continue
      out.push({ id: line.id, line: JSON.stringify({ at: act.at, call: call_of(act), by: act.by, via: act.via, rule: act.why, acted: !!act.acted, kind, record: uid, was: line.was === null ? null : was, now: then }) })
    }
  }
  for (const one of gone) { const act = acts.get(Math.floor(one.id / each))!; out.push({ id: one.id, line: JSON.stringify({ at: act.at, call: call_of(act), by: act.by, via: act.via, rule: act.why, acted: !!act.acted, kind: one.kind, record: one.uid, was: null, now: { erased: true } }) }) }
  out.sort((a, b) => a.id - b.id)
  // Begun a second time it finds all of them there.
  const had = new Set((await run("SELECT md5(concat_ws('|', extract(epoch FROM at)::text, call, kind, record, was::text, now::text)) AS mark FROM change WHERE at >= $1::text::timestamptz", out.reduce((first, { id }) => { const { at } = acts.get(Math.floor(id / each))!; return at < first ? at : first }, "9999-01-01"))).map((one) => one.mark))
  let fresh = 0
  for (let i = 0; i < out.length; i += 2000) fresh += (await run(`INSERT INTO change (at, call, by, via, rule, acted, kind, record, was, now) SELECT at, call, by, via, rule, acted, kind, record, nullif(was, 'null'), now FROM (SELECT x.* FROM ROWS FROM (json_to_recordset($1::text::json) AS (at timestamptz, call uuid, by uuid, via text, rule text, acted boolean, kind text, record uuid, was jsonb, now jsonb)) WITH ORDINALITY x (at, call, by, via, rule, acted, kind, record, was, now, nr)) x
    WHERE md5(concat_ws('|', extract(epoch FROM at)::text, call, kind, record, nullif(was, 'null')::text, now::text)) <> ALL ($2::text::text[]) ORDER BY nr RETURNING 1`, `[${out.slice(i, i + 2000).map((one) => one.line).join(",\n")}]`, `{${[...had].join()}}`)).length
  step(`${fresh} lines of history`)
}

// ── Calls that were done, and work that is still to be done ──

/** As `id_of` makes it in both programs. */
function named(why: string) { const hex = createHmac("sha256", Buffer.from(word, "hex")).update(why).digest("hex"); return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(12, 15)}-8${hex.slice(15, 18)}-${hex.slice(18, 30)}` }
{
  const answers = new Map(all_of<{ act: number; asked: string; said: string }>("SELECT act, asked, said FROM answer").map((one) => [one.act, one]))
  const done = [...acts.values()].filter((one) => one.uid && one.id > moved.act).map((one) => { const kept = answers.get(one.id); return JSON.stringify({ id: one.uid, at: one.at, by: one.by, via: one.via, cause: one.whole, asked: kept?.asked ?? null, answer: JSON.parse(kept?.said || "{}"), began: one.stays === "sent" ? {} : null }) })
  for (let i = 0; i < done.length; i += 2000) await run(`INSERT INTO call (id, at, by, via, cause, asked, answer, began) SELECT id, at, by, via, cause, asked, answer, nullif(began::text, 'null')::json FROM json_to_recordset($1::text::json) AS x (id uuid, at timestamptz, by uuid, via text, cause uuid, asked text, answer json, began json)
    ON CONFLICT (id) DO UPDATE SET steps = NULL, due = NULL, trouble = NULL, asked = excluded.asked, answer = excluded.answer, began = coalesce(excluded.began, call.began)`, `[${done.slice(i, i + 2000).join(",\n")}]`)
  const jobs = all_of<{ uid: string; does: string; input: string; act: number | null; role: string | null; every: string | null; due: string | null; tries: number; away: number; began: string | null; trouble: string | null }>("SELECT uid, does, input, act, role, every, due, tries, away, began, trouble FROM job"), waits = jobs.filter((one) => !one.every)
  // What waited at the move and does not any more has been done, or somebody has given it up.
  const still = new Set(waits.map((one) => one.uid))
  const over = (await run("SELECT id::text AS id FROM call WHERE steps IS NOT NULL AND answer IS NULL AND timer IS NULL")).filter((one) => !still.has(one.id)).map((one) => one.id)
  if (over.length) await run("UPDATE call SET steps = NULL, due = NULL, answer = '{}' WHERE id = ANY ($1::text::uuid[])", `{${over.join()}}`)
  const leaves = async (one: (typeof jobs)[0], id: string, does: string, input: unknown, due = one.due) => { const act = one.act === null ? undefined : acts.get(one.act)
    await run(`INSERT INTO call (id, at, by, via, role, cause, steps, due, tries, away, began, trouble) SELECT id, at, by, via, role, cause, steps, due, tries, away, nullif(began::text, 'null')::json, trouble FROM json_to_record($1::text::json) AS x (id uuid, at timestamptz, by uuid, via text, role text, cause uuid, steps json, due timestamptz, tries int, away boolean, began json, trouble text)
      ON CONFLICT (id) DO UPDATE SET steps = excluded.steps, due = excluded.due, tries = excluded.tries, away = excluded.away, began = excluded.began, trouble = excluded.trouble, answer = NULL`, JSON.stringify({ id, at: act?.at ?? new Date().toISOString(), by: act?.by ?? null, via: act?.via ?? null, role: one.role, cause: act ? call_of(act) : null, steps: [{ do: does, with: input }], due, tries: one.tries, away: !!one.away, began: one.began === null ? null : {}, trouble: one.trouble })) }
  const BOTH = ["form.sort", "gmail.end", "letter.send", "mail.fetch", "mail.find", "mail.send", "measuring.forget", "reply.send", "reports.clear", "reports.fetch", "sort.apply", "sort.names", "sort.read"]
  let count = 0
  for (const one of waits) {
    const input = JSON.parse(one.input || "{}")
    if (BOTH.includes(one.does)) { await leaves(one, one.uid, one.does, input); count++; continue }
    if (one.does !== "mailing.send") { note(`${one.does} waits, which today's does by itself or has no use for`); continue }
    // There each has a line before anything goes, and one job draws those that have no letter yet.
    const { mailing, to } = input as { mailing: string; to: { person?: string; key: string }[] }, keys = to.map((it) => it.key), [{ at, moment }] = await run(`SELECT to_json(goes_at) #>> '{}' AS at, to_char(goes_at, 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS moment FROM mailing WHERE id = '${mailing}'`), addresses = new Map((await run("SELECT key, id::text AS id FROM address WHERE key = ANY ($1::text::text[])", `{${keys.join()}}`)).map((it) => [it.key, it.id]))
    for (const it of to) {
      const address = addresses.get(it.key); if (!address) { note(`somebody whom the mailing ${mailing} is to go to has no address there`); continue }
      const id = named(`mailed:${mailing}:${address}`)
      await run("INSERT INTO record (id, kind) VALUES ($1::text::uuid, 'mailed') ON CONFLICT DO NOTHING", id)
      await run("INSERT INTO mailed (id, made_at, made_via, changed_at, changed_via, mailing, person, address, email) SELECT $1::text::uuid, now(), 'mailing', now(), 'mailing', $2::text::uuid, p.id, $3::text::uuid, p.email FROM (SELECT 1) o LEFT JOIN person p ON p.id = $4::text::uuid ON CONFLICT (id) DO NOTHING", id, mailing, address, it.person ?? null)
      const [{ letter }] = await run("SELECT letter::text AS letter FROM mailed WHERE id = $1::text::uuid", id)
      if (letter) await leaves(one, named(`letter ${letter} again`), "mailing.send", { letter })
    }
    await leaves(one, named(`mailing:${mailing}:back`), "mailing.draw", { mailing, at }, moment); count++
  }
  // A round that was due while it slept is not made up for: the other one has done it. Each comes next when it does there.
  for (const one of jobs) if (one.every && one.due) await run("UPDATE call SET due = $2::text::timestamptz, tries = 0, trouble = NULL WHERE timer = $1 AND answer IS NULL AND began IS NULL", one.every, one.due)
  await run("UPDATE call SET due = due + ceil(extract(epoch FROM now() - due) / 86400) * interval '1 day' WHERE timer IS NOT NULL AND answer IS NULL AND began IS NULL AND due < now()")
  step(`${done.length} calls were done, ${over.length} jobs of then are over, and ${count} wait`)
}

// ── Files ──

{
  const folder = flag("files"), PART = 1_048_576, there = new Set((await run("SELECT DISTINCT record::text AS id FROM part")).map((one) => one.id)); let files = 0, bytes = 0
  for (const { uid, size, kind } of [...all_of<{ uid: string; size: number; kind: string }>("SELECT r.uid, t.size, 'file' AS kind FROM file_all t JOIN record r ON r.id = t.id WHERE t.type IS NOT NULL"), ...all_of<{ uid: string; size: number; kind: string }>("SELECT r.uid, t.size, 'picture' AS kind FROM picture_all t JOIN record r ON r.id = t.id WHERE t.size IS NOT NULL")]) {
    if (there.has(uid) || skipped.has(uid) || !size) continue
    for (let n = 0; n * PART < size; n++) {
      const at = `${folder}/${uid}/${n}`, wanted = Math.min(PART, size - n * PART); if (!folder || !existsSync(at) || Bun.file(at).size !== wanted) throw new Stop(`Part ${n} of the ${kind} ${uid} is not in ${folder ?? "any folder: --files=FOLDER"}`)
      await run("INSERT INTO part (record, n, bytes) VALUES ($1::text::uuid, $2::text::int, decode($3::text, 'base64'))", uid, String(n), readFileSync(at).toString("base64"))
    }
    files++; bytes += size
  }
  if (files) step(`${files} files with ${(bytes / PART).toFixed(1)} MB`)
}

// ── What is worked out there ──

for (const kind of kinds) {
  const names = (await run("SELECT name FROM field WHERE kind = $1 AND searched AND formula IS NULL", kind)).map((one) => one.name), its = `{${[...touched].join()}}`
  for (const name of names) if (types.has(`${kind}.${name}`)) await run(`INSERT INTO word SELECT id, '${name}', '${kind}', words("${name}"::text) FROM "${kind}" WHERE id = ANY ($1::text::uuid[]) ON CONFLICT (record, field) DO UPDATE SET words = excluded.words`, its)
}
await run("DELETE FROM latest"); await run("SELECT keep_latest('{}', array(SELECT DISTINCT target FROM about))")
step("what is searched and who was last in touch are worked out")

// ── The proof ──

// The triggers that see to it that every link leads somewhere rested too.
const wrong: string[] = []
for (const one of await run("SELECT conrelid::regclass::text AS from_, confrelid::regclass::text AS to_, (SELECT attname FROM pg_attribute WHERE attrelid = conrelid AND attnum = conkey[1]) AS name, (SELECT attname FROM pg_attribute WHERE attrelid = confrelid AND attnum = confkey[1]) AS key FROM pg_constraint WHERE contype = 'f' AND cardinality(conkey) = 1")) {
  const [{ n }] = await run(`SELECT count(*)::int AS n FROM ${one.from_} a WHERE a."${one.name}" IS NOT NULL AND NOT EXISTS (SELECT FROM ${one.to_} b WHERE b."${one.key}" = a."${one.name}")`)
  if (n) wrong.push(`${n} of ${one.from_}.${one.name} lead to nothing in ${one.to_}`)
}
for (const [kind, n] of Object.entries(counts)) if (n) console.log(`          ${kind}: ${n}`)
for (const [what, n] of [...left.reduce((all, one) => { const mark = one.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "…"); return all.set(mark, (all.get(mark) ?? 0) + 1) }, new Map<string, number>())]) console.log(`   stays behind, ${n} times: ${what}`)
if (wrong.length || look) await run("ROLLBACK"); else await run("COMMIT")
await sql.close(); now.close()
if (wrong.length) { console.log(`NOTHING HAS GONE BACK. ${wrong.length} things would be otherwise:\n   ${wrong.slice(0, 40).join("\n   ")}`); process.exit(1) }
step(look ? "It was only a look, and nothing has changed" : "Everything that was written since has gone back")
