#!/usr/bin/env bun
// Brings over a company that is as bad as a real one can be, and holds what comes of it against what was there by a road of its own: the layout's
// map, and not the mover's own proof.
//
//     bun over/worst.ts                 a day of work, then every kind of odd value in every column that takes it, some at a time
//     bun over/worst.ts cut             the mover is ended at any moment, twenty times, and begun again
//     bun over/worst.ts opens           the program itself starts with what came over: whoever was signed in still is, what is sealed opens, and each kind
//                                       answers as it does in today's
//     bun over/worst.ts --seed=7 --rounds=12 --times=10
//
// It needs Docker and what `./same` needs. SCOPE_OWN is a build of `own`, which makes the empty file and is what is started; without it one is built.
// LAYOUT is a folder with the map.json of whoever laid the database out. Where layout.sql is there too, only `opens` needs the program.
import { Database } from "bun:sqlite"
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { Chance } from "../stand/same/chance.ts"
import { flows } from "../stand/same/flows.ts"
import { Pair, tools } from "../stand/same/pair.ts"
import { HOME, root, said, SECRET, Side, wait } from "../stand/same/side.ts"
import { image, Postgres, Today } from "../stand/same/today.ts"
import { Types } from "../stand/same/types.ts"
import { Work } from "../stand/same/work.ts"

const flag = (name: string, other: string) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? other
const what = process.argv[2]?.startsWith("--") ? "" : (process.argv[2] ?? ""), seed = flag("seed", "1"), rounds = Number(flag("rounds", "8")), times = Number(flag("times", "1"))
const folder = `${process.env.TMPDIR ?? "/tmp"}/worst-${process.pid}`, layout = process.env.LAYOUT ?? `${root}/.look`, book = JSON.parse(readFileSync(`${root}/stand/same/book.json`, "utf8"))
mkdirSync(folder, { recursive: true })
const began = performance.now(), step = (text: string) => console.log(`${((performance.now() - began) / 1000).toFixed(1).padStart(6)} s  ${text}`)

// ── What there can be ──

const ERASED = "0dd0dd0d-0000-4000-8000-00000000dead"
/** By the type of the column in PostgreSQL. Each is SQL. */
const ODD: Record<string, string[]> = {
  text: ["''", "' '", "'null'", "'[]'", "'{}'", "'0012'", "'1e5'", "'0x10'", "'12345678901234567890'", "'1.10'", "'true'", "'2026-12-25'", "E'a\\nb\\r\\nc\\td'", "E'\\u0001\\u001f\\u007f'", "E'\\u00a0\\u200b\\ufeffx'", "E'\\U0001F468\\u200D\\U0001F469\\u200D\\U0001F467'", "E'A\\u030angstro\\u0308m'", "'ÅÄÖ åäö ß İ ı ſ'",
    "E'\\u202Eabc\\u202C'", "E'\\ufffd\\ufffe\\uffff'", "'\"''\\`; DROP TABLE act; --'", "'<script>&amp;'", "'%_\\%'", "repeat('å', 300000)", "E'\\u2028\\u2029'", "'  trailing  '", "'«citat»'"],
  numeric: ["0", "-0.0", "0.1", "0.3", "1e-20", "123456789012345678901234567890", "9007199254740993", "-9007199254740993", "99999999999999.99", "100.10", "33.333333333333336", "0.12345678901234567890123", "'NaN'", "'Infinity'", "-1", "1e15"],
  int4: ["0", "-1", "2147483647", "-2147483648"], int8: ["0", "9007199254740993", "-9223372036854775808", "9223372036854775807"],
  bool: ["true", "false"],
  price: ["ROW(0, 'SEK')", "ROW(-0.01, 'SEK')", "ROW(0.005, 'SEK')", "ROW(12.345, 'EUR')", "ROW(1e15, 'SEK')", "ROW(90071992547409.93, 'SEK')", "ROW(123456789012345678.91, 'SEK')", "ROW(100, 'JPY')", "ROW(NULL, 'SEK')", "ROW(5, NULL)", "ROW('NaN', 'SEK')"],
  timestamptz: ["'infinity'", "'-infinity'", "'1900-01-01 00:00:00+00'", "'1969-12-31 23:59:59.999999+00'", "'9999-12-31 23:59:59.999999+00'", "'2026-03-29 02:30:00+01'", "'2026-10-25 02:30:00+02'", "'0044-03-15 12:00+00'", "'12026-01-01 00:00+00'", "'0044-03-15 12:00+00 BC'"],
  date: ["'infinity'", "'1900-02-28'", "'2028-02-29'", "'9999-12-31'", "'0001-01-01'", "'12026-01-01'", "'0044-03-15 BC'"],
  _text: ["'{}'", "'{\"\"}'", "'{a,a,a}'", "'{NULL}'", "'{a,NULL,b}'", "ARRAY['a,b','\"c\"','{d}','\\']", "ARRAY['null','1','true']", "ARRAY[E'\\U0001F600', 'ÅÄÖ']"],
  jsonb: ["'null'", "'[]'", "'{}'", "'\"\"'", "'0'", "'false'", "'[null]'", "'{\"\": 1, \"a b\": {\"\\\"\": []}}'", "'{\"n\": 1.10, \"m\": 1e400, \"i\": 12345678901234567890}'", "'{\"__proto__\": {\"a\": 1}, \"constructor\": 2}'", "'{\"b\": 1, \"a\": 2, \"aa\": 3}'", "'[1.0, 1, 1.00]'", "'\"\\u0001\\u2028\"'", "'{\"d\": \" : , [ ] \"}'"],
  json: ["'null'", "'[]'", "'{}'", "'[ 1,  2 ]'", "'{\"a\": 1, \"a\": 2}'", "'{\"n\": 1.10}'"],
}
const HOUSE = ["id", "made_at", "changed_at", "trashed_at"]

// ── A company with a day behind it ──

const [t, built] = await Promise.all([tools(folder), image(book.commit)])
const pg = new Postgres(`scope-worst-${process.pid}`, folder, t.clock, t.mover)
const pair = new Pair(new Side("old", new Today(pg, built), `${folder}/old`, t), new Side("now", new Today(pg, built), `${folder}/now`, t), t.clock)
pair.how = Object.fromEntries(Object.entries(book.does).map(([name, does]) => [name, (does as { how: string }).how]))
let code = 1
const end = async (code: number) => { await pair.end().catch(() => {}); await pg.end(); rmSync(folder, { recursive: true, force: true }); process.exit(code) }
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => void end(1))

const connect = (name: string) => new Bun.SQL(`${pg.url}/${name}?sslmode=disable`, { max: 1 })
type Sql = InstanceType<typeof Bun.SQL>
type Row = (string | null)[]
const rows = async (sql: Sql, text: string) => (await sql.unsafe(text).values()) as Row[]

interface Odd { table: string; column: string; id: string; type: string; value: string }
interface Ran { code: number; out: string }
const empty = `${folder}/empty.sqlite`
const mover = (name: string, to: string, more: string[] = []) => Bun.spawn(["bun", "over/over.ts", `${pg.url}/${name}?sslmode=disable`, empty, to, `--files=${to}.files`, ...more], { cwd: root, stdout: "pipe", stderr: "pipe" })
async function moved(name: string, to: string): Promise<Ran> {
  rmSync(`${to}.files`, { recursive: true, force: true })
  const child = mover(name, to), [out, sorry] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text()])
  const code = await child.exited
  // What is known is somebody else's to settle, and the file is looked at all the same.
  if (code && existsSync(`${to}.part`) && /^NOT WHOLE/m.test(out)) renameSync(`${to}.part`, to)
  return { code, out: out + sorry }
}

const map = JSON.parse(readFileSync(`${layout}/map.json`, "utf8")).old as Record<string, { goes: string | null; columns: Record<string, { to: string | string[] | null; how?: string; why?: string }> }>

/** JSON with its numbers as they are written, its names in order and no spaces, so that two that say the same are the same text. */
const plainly = (text: string) => {
  const quoted = text.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g, (one) => (one[0] === '"' ? one : `{"\\u0000number":"${one}"}`))
  const order = (it: unknown): unknown => (Array.isArray(it) ? it.map(order) : it && typeof it === "object" ? Object.entries(it).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, one]) => [`${name}:`, order(one)]) : it)
  return JSON.stringify(order(JSON.parse(quoted)))
}
/** A moment in millionths of a second. */
const micros = (text: string) => { const [, day, clock, part] = text.match(/^(\d{4}-\d\d-\d\d)T(\d\d:\d\d:\d\d)\.(\d{6})Z$/) ?? []; return day ? (BigInt(Date.parse(`${day}T${clock}Z`)) * 1000n + BigInt(part)).toString() : `no moment: ${text}` }

/** What is otherwise in the new one, by the layout's map. */
async function held(sql: Sql, file: string): Promise<string[]> {
  const db = new Database(file, { readonly: true, safeIntegers: true }), wrong: string[] = []
  const types = new Map((await rows(sql, "SELECT table_name || '.' || column_name, udt_name FROM information_schema.columns WHERE table_schema = 'public'")).map(([path, type]) => [path!, type!]))
  const tables = new Map<string, Set<string>>()
  for (const { name } of db.query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table'").all()) tables.set(name, new Set(db.query<{ name: string }, []>(`SELECT name FROM pragma_table_info('${name}')`).all().map((one) => one.name)))
  for (const [table, { goes, columns }] of Object.entries(map)) {
    if (!goes?.endsWith("_all")) continue
    const ids = new Set((await rows(sql, `SELECT id::text FROM "${table}"`)).map(([id]) => id!)), here = new Map(db.query<{ uid: string; id: bigint }, []>(`SELECT r.uid, r.id FROM "${goes}" t JOIN record r ON r.id = t.id`).all().map((one) => [one.uid, one.id]))
    for (const id of ids) if (!here.has(id)) wrong.push(`${table} ${id} has not come along`)
    for (const [name, { to }] of Object.entries(columns)) {
      const type = types.get(`${table}.${name}`), path = `${table}.${name}`
      // By what name the mail server knows it stands with its letter now, and a reply only had it when it had none.
      if (path === "reply.known_as") continue
      if (typeof to !== "string" || !type) continue
      const [place, at] = to.split(".")
      if (!at || place === "record" || place === "act" || name === "trashed_at" || !tables.get(place)?.has(at) || !tables.get(place)!.has("id")) continue
      const it = `t."${name}"`, money = type === "price"
      const text = money ? `CASE WHEN (${it}).amount IS NULL THEN NULL ELSE round((${it}).amount * 100)::text END` : type === "timestamptz" ? `CASE WHEN isfinite(${it}) THEN trim_scale(extract(epoch FROM ${it}) * 1000000)::text ELSE ${it}::text END` : type === "bool" ? `${it}::int::text` : /^_/.test(type) ? `to_json(${it})::text` : type === "numeric" ? `trim_scale(${it})::text` : `${it}::text`
      const old = new Map((await rows(sql, `SELECT id::text, ${text}${money ? `, (${it}).currency` : ""} FROM "${table}" t`)).map((row) => [row[0]!, row]))
      const own_currency = tables.get(place)!.has(`${at}_in`) ? `"${at}_in"` : tables.get(place)!.has("currency") ? "currency" : "NULL"
      const now = new Map(db.query<{ uid: string; it: unknown; kind: string; currency: string | null; real: string | null }, []>(`SELECT r.uid, ${type === "uuid" ? `(SELECT uid FROM record WHERE id = t."${at}")` : `t."${at}"`} AS it, typeof(t."${at}") AS kind, ${money ? own_currency : "NULL"} AS currency, CASE WHEN typeof(t."${at}") = 'real' THEN printf('%!.17g', t."${at}") END AS real FROM ${place === "letter_all" && table !== "letter" ? `"${goes}" own JOIN record r ON r.id = own.id JOIN letter_all t ON t.id = own.letter` : `"${place}" t JOIN record r ON r.id = t.id`}`).all().map((one) => [one.uid, one]))
      for (const [id, row] of old) {
        const then = row[1], one = now.get(id), is = one?.it ?? null, say = (why: string) => wrong.push(`${path} of ${id}: ${JSON.stringify(then)?.slice(0, 70)} there, ${typeof is === "bigint" ? is : JSON.stringify(is)?.slice(0, 70)} here${why && `, ${why}`}`)
        const nothing = then === null || ((/^_|^json/).test(type) && then.replace(/\s/g, "") === "[]")
        if (nothing || is === null) { if (nothing !== (is === null) && !(then !== null && String(is) === "[]")) say(""); continue }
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
  // Every session and key has to be known again by the same hash, and every sealed text to stand in the record it was sealed for.
  for (const [hash, id] of await rows(sql, "SELECT hash, id::text FROM pass WHERE hash IS NOT NULL")) if (!db.query("SELECT 1 FROM pass_all p JOIN record r ON r.id = p.id WHERE p.hash = ? AND r.uid = ?").get(hash!, id!)) wrong.push(`the way in ${id} is not known any more`)
  // Each part of each file, byte for byte.
  for (const [id, n, sum] of await rows(sql, "SELECT record::text, n::text, encode(sha256(bytes), 'hex') FROM part")) {
    const at = `${file}.files/${id}/${n}`
    if (!existsSync(at)) wrong.push(`part ${n} of the file ${id} has not come along`)
    else if (new Bun.CryptoHasher("sha256").update(readFileSync(at)).digest("hex") !== sum) wrong.push(`part ${n} of the file ${id} has other bytes`)
  }
  // Work that is still to be done, one by one.
  const jobs = new Map(db.query<{ uid: string; does: string; due: string | null }, []>("SELECT uid, does, due FROM job").all().map((one) => [one.uid, one]))
  for (const [id, timer, steps, due, trouble] of await rows(sql, "SELECT id::text, timer, steps::text, due::text, trouble FROM call WHERE steps IS NOT NULL AND answer IS NULL")) {
    const all = JSON.parse(steps!) as { do: string }[], one = jobs.get(id!)
    if (timer) { const it = db.query<{ due: string | null }, [string]>("SELECT due FROM job WHERE every = ?").get(timer); if (due !== null && !it) wrong.push(`the round ${timer} that is due at ${due} is forgotten`); else if (it && it.due === null) wrong.push(`the round ${timer} had failed (${trouble}), and would never come again`); continue }
    if (!one) wrong.push(`the job ${all[0]?.do} ${id} has not come along`)
    else if (all.length !== 1 || one.does !== all[0].do) wrong.push(`the job ${id} had ${all.map((one) => one.do)} to do, and has ${one.does}`)
  }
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
const sorts = (all: string[]) => { const met = new Map<string, [string, number]>(); for (const one of all) { const mark = one.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "…").replace(/:.*/, ""); met.set(mark, [met.get(mark)?.[0] ?? one, (met.get(mark)?.[1] ?? 0) + 1]) } return [...met.values()].slice(0, 60).map(([one, n]) => `${n} times: ${one}`) }

/** Every line of what is in a file, to hold two against each other. */
const written = (file: string) => { const db = new Database(file, { readonly: true }), sum = new Bun.CryptoHasher("sha256"); for (const { name } of db.query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' AND sql NOT LIKE 'CREATE VIRTUAL%' ORDER BY name").all()) for (const row of db.query(`SELECT * FROM "${name}"`).iterate()) sum.update(JSON.stringify([name, row])); db.close(); return sum.digest("hex") }

/** What the mover says itself, and whose it is to settle. */
const KNOWN = [/copies of mailings say an address that no letter of theirs has/]
const says = (one: Ran) => one.out.split("\n").filter((line) => /^ {3}\S/.test(line) || /STOPPED|rror/.test(line)).filter((line) => !/^ *[\d.]+ s {2}/.test(line) && !KNOWN.some((it) => it.test(line)))

// It takes some minutes to make the company, so it is kept for the next time.
const kept = `${process.env.XDG_CACHE_HOME ?? `${process.env.HOME}/.cache`}/scope-worst`, company = `${kept}/${new Bun.CryptoHasher("sha1").update([seed, times, flag("areas", ""), flag("steps", ""), book.commit, "2"].join()).digest("hex").slice(0, 12)}.dump`
async function made() {
  await pair.begin()
  const one = (await said([t.stand, "company"])).split("\n")
  await pair.company(one)
  for (let n = 1; n < times; n++) for (const call of one) {
    const text = call.replaceAll("0a0b0c0d-0000-", `0a0b0c0d-00${String(n).padStart(2, "0")}-`).replaceAll(".example.test", `.n${n}.example.test`).replaceAll("@example.test", `@n${n}.example.test`).replaceAll('"website:', `"n${n}:`), got = await pair.old.do("owner", JSON.parse(text))
    if (got.status !== 200) throw new Error(JSON.stringify(got.body))
  }
  const types = new Types(await said([`${built}/scope`, "types"])), chance = new Chance(seed)
  for (const area of flag("areas", "ground,signin,customers,files,forms,intake,mailbox,mailings,recruitment,many,activity,kleer,designer,gmail,sorting").split(",").filter((one) => book.areas[one])) {
    const work = new Work(chance, pair.old, book, types, area); await work.looks()
    const take = async (it: Parameters<Pair["does"]>[0]) => { const came = await pair.does(it); if (came.lines?.length) work.learns(came.lines as never, it.who) }
    for (const flow of flows[area] ?? []) for (const it of await flow(work)) await take(it)
    for (let i = 0; i < Number(flag("steps", "40")); i++) { const it = await work.change(work.who()); if (it) await take(it) }
  }
  // Who is let in by what, which nobody could tell from the database.
  writeFileSync(`${company}.heads`, JSON.stringify([...pair.old.heads]))
  // Nobody is at work while the company moves.
  await pair.end().catch(() => {})
  mkdirSync(kept, { recursive: true })
  await said(["bash", "-c", `docker exec ${pg.name} pg_dump --username postgres --format custom old > ${company}.new`]); renameSync(`${company}.new`, company)
}

try {
  await pg.begin()
  if (existsSync(company)) { await pg.run("CREATE DATABASE old"); await said(["bash", "-c", `docker exec --interactive ${pg.name} pg_restore --username postgres --dbname old < ${company}`]) } else await made()
  step(`a company ${times > 1 ? `${times} times over, ` : ""}with a day behind it`)
  const words = (file: string, secret = SECRET) => ({ SCOPE_DATABASE: file, SCOPE_FILES: `${file}.files`, SCOPE_SECRET: secret, SCOPE_ADDRESS: HOME, SCOPE_OUTSIDE: "nowhere" })
  const own = process.env.SCOPE_OWN ? `${root}/${process.env.SCOPE_OWN}` : `${folder}/own`, laid = `${layout}/layout.sql`
  if (what !== "opens" && existsSync(laid)) { const db = new Database(empty, { create: true }); db.exec(readFileSync(laid, "utf8")); db.close() } else {
  if (!process.env.SCOPE_OWN) await said([`${root}/try`, "program", "own", own])
  await said([own, "settle"], words(empty))
  { const db = new Database(empty); db.run("PRAGMA wal_checkpoint(TRUNCATE)"); db.run("PRAGMA journal_mode = DELETE"); db.close() }
  }

  // What is under way when nobody may write any more, and no day of a trial leaves behind.
  {
    const sql = connect("old"), one = (uid: string, more: string) => sql.unsafe(`INSERT INTO call (id, via, ${more.split(" | ")[0]}) VALUES ('0a0b0c0d-0000-4000-8ccc-${uid.padStart(12, "0")}', 'Scope', ${more.split(" | ")[1]})`)
    await sql.unsafe("SET session_replication_role = replica")
    await one("1", `steps, due | '[{"do":"logos.fetch","with":{}}]', now() + interval '3 days'`)
    await one("2", `steps, due, tries, trouble | '[{"do":"letter.send","with":{"letter":"0a0b0c0d-0000-4000-800c-000000000001"}}]', NULL, 8, 'It was refused.'`)
    // One that is done and wrote nothing, one of a website that has just been answered, and one of more than a week ago.
    await one("3", `asked, answer | NULL, '{"answers":[null]}'`)
    await one("4", `asked, answer | encode(sha256('x'), 'hex'), '{"answers":[{"form":1.10}],"seen":"abc"}'`)
    await one("5", `asked, answer, at | encode(sha256('y'), 'hex'), '{}', now() - interval '30 days'`)
    // A round that was due while nobody was there, and one that has failed.
    await sql.unsafe("UPDATE call SET due = now() - interval '2 hours' WHERE timer = (SELECT min(timer) FROM call WHERE timer IS NOT NULL AND answer IS NULL)")
    await sql.unsafe("UPDATE call SET due = NULL, tries = 8, trouble = 'Nobody answered.' WHERE timer = (SELECT max(timer) FROM call WHERE timer IS NOT NULL AND answer IS NULL)")
    await sql.close()
  }

  const plain = await moved("old", `${folder}/plain.sqlite`), first = connect("old")
  console.log(plain.out.trimEnd())
  if (plain.code && says(plain).length) throw new Error("Even the good company does not come over")
  const good = await held(first, `${folder}/plain.sqlite`); await first.close()
  step(good.length ? `BAD  ${good.length} things of the good company are otherwise:\n   ${sorts(good).join("\n   ")}` : "ok   by the layout's map the good company is the same")
  let bad = good.length

  if (what === "cut") {
    const whole = written(`${folder}/plain.sqlite`), again = await moved("old", `${folder}/again.sqlite`)
    if ((again.code && says(again).length) || written(`${folder}/again.sqlite`) !== whole) { bad++; step("BAD  the same company brought over twice is not the same") } else step("ok   the same company brought over twice is the same to the last value")
    const lasts = Number(plain.out.match(/([\d.]+) s {2}the file has/)?.[1] ?? 3) * 1000 + 300, to = `${folder}/cut.sqlite`
    for (let i = 0; i < 20; i++) {
      const child = mover("old", to); await Bun.sleep((lasts * (i + 0.5)) / 20); child.kill("SIGKILL"); await child.exited
      if (!existsSync(to)) continue
      let is = ""; try { is = written(to) } catch (e) { is = (e as Error).message }
      if (is !== whole) { bad++; step(`BAD  ended after ${((lasts * (i + 0.5)) / 20000).toFixed(1)} s it leaves a file that looks done and is not: ${is.slice(0, 80)}`) }
    }
    const last = await moved("old", to); if ((last.code && says(last).length) || written(to) !== whole) { bad++; step(`BAD  begun again after twenty ends it does not come out the same: ${last.out.slice(-300)}`) } else step("ok   begun again after it was ended twenty times, it comes out the same")
  } else if (what === "opens") {
    // Today's stands as it was when nobody could write any more, and leads nowhere, so that it goes on doing nothing.
    const file = `${folder}/plain.sqlite`, ports = [24_000 + (process.pid % 5000) * 2, 24_001 + (process.pid % 5000) * 2]
    const started = [Bun.spawn([`${built}/scope`, "serve"], { env: { ...process.env, SCOPE_DATABASE_URL: `${pg.url}/old?sslmode=disable`, SCOPE_SECRET: SECRET, SCOPE_ADDRESS: HOME, SCOPE_OUTSIDE: "nowhere", SCOPE_LISTEN: `127.0.0.1:${ports[0]}`, SCOPE_FRONT: `${built}/front` }, stdout: "ignore", stderr: Bun.file(`${folder}/old.log`) }),
      Bun.spawn([own, "serve"], { env: { ...process.env, ...words(file), SCOPE_LISTEN: `127.0.0.1:${ports[1]}` }, stdout: "ignore", stderr: Bun.file(`${folder}/new.log`) })]
    const wrong: string[] = []
    try {
      for (const [i, port] of ports.entries()) for (const since = performance.now(); ; await wait(20)) {
        if ((await fetch(`http://127.0.0.1:${port}/readyz`).catch(() => undefined))?.ok) break
        if (started[i].exitCode !== null || performance.now() - since > 60_000) throw new Error(`${i ? "The new one" : "Today's"} does not start with it: ${readFileSync(`${folder}/${i ? "new" : "old"}.log`, "utf8").slice(-1500)}`)
      }
      step("ok   the new program starts with what came over")
      const heads = new Map(JSON.parse(readFileSync(`${company}.heads`, "utf8")) as [string, Record<string, string>][])
      const asks = async (i: number, who: string, does: string, input: unknown = {}): Promise<{ status: number; body: any }> => { const got = await fetch(`http://127.0.0.1:${ports[i]}/do`, { method: "POST", headers: { "content-type": "application/json", ...heads.get(who) }, body: JSON.stringify({ steps: [{ do: does, with: input }] }) }); return { status: got.status, body: await got.json().catch(() => null) } }
      /** What both say the same in another way: a moment, and something that is empty or left out. */
      const plain_ = (it: unknown): unknown => Array.isArray(it) ? (it.length ? it.map(plain_) : undefined) : it && typeof it === "object" ? Object.fromEntries(Object.entries(it).filter(([, one]) => one !== null && !(Array.isArray(one) && !one.length)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, one]) => [name, plain_(one)]))
        : typeof it === "string" && /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d(:?\d\d)?)$/.test(it) ? new Date(it.replace(/([+-]\d\d)$/, "$1:00")).toISOString() : it === null ? undefined : it
      const same_ = (a: unknown, b: unknown) => JSON.stringify(plain_(a)) === JSON.stringify(plain_(b))
      for (const who of heads.keys()) { const [a, b] = await Promise.all([asks(0, who, "me"), asks(1, who, "me")]); if (a.status !== b.status || (a.status === 200 && !same_(a.body.answers[0].member ?? a.body.answers[0].id, b.body.answers[0].member ?? b.body.answers[0].id))) wrong.push(`${who} is ${a.status} in today's and ${b.status} in the new one: ${JSON.stringify(b.body).slice(0, 200)}`) }
      step(`${wrong.length ? "BAD " : "ok  "} ${heads.size} who were signed in, had a key or had none are met as before`)
      // Each kind as Scope itself sees it, all of its records, field by field.
      let met = 0
      for (const kind of Object.keys(map).filter((one) => map[one].goes?.endsWith("_all"))) {
        const all: [Map<string, any>, Map<string, any>] = [new Map(), new Map()]
        for (const i of [0, 1]) for (let from: string | undefined; ; ) {
          const got = await asks(i, "scope", "find", { kind, limit: 500, trashed: false, ...(from ? { after: from } : {}) })
          if (got.status !== 200) { wrong.push(`find ${kind} is refused by ${i ? "the new one" : "today's"}: ${JSON.stringify(got.body).slice(0, 240)}`); break }
          const { rows, next } = got.body.answers[0]; for (const row of rows) all[i].set(row.id, row)
          if (!next || !rows.length) break; from = next
        }
        for (const [id, row] of all[0]) {
          const other = all[1].get(id); if (!other) { wrong.push(`${kind} ${id} is not found in the new one`); continue }
          met++
          for (const name of new Set([...Object.keys(row), ...Object.keys(other)])) if (!same_(row[name], other[name])) wrong.push(`${kind}.${name} of ${id}: ${JSON.stringify(row[name])?.slice(0, 90)} in today's, ${JSON.stringify(other[name])?.slice(0, 90)} in the new one`)
        }
        for (const id of all[1].keys()) if (!all[0].has(id)) wrong.push(`${kind} ${id} is only in the new one`)
      }
      step(`${met} records were found in both`)
    } finally { for (const one of started) { one.kill("SIGTERM"); await one.exited } }
    // What is sealed opens where it stands. The program says so itself when everything is sealed again with another word.
    const sql = connect("old"); let sealed = 0
    for (const [kind, name] of await rows(sql, "SELECT kind, name FROM field WHERE type = 'secret' AND formula IS NULL")) if (map[kind!]?.goes?.endsWith("_all")) sealed += Number((await rows(sql, `SELECT count("${name}")::text FROM "${kind}"`))[0][0])
    await sql.close()
    const again = Bun.spawn([own, "settle"], { env: { ...process.env, ...words(file, `${SECRET}, and another`), SCOPE_SECRET_BEFORE: SECRET }, stdout: "pipe", stderr: "pipe" }), log = await new Response(again.stderr).text(); await again.exited
    const [, line] = log.match(/^(.*sealed again.*)$/m) ?? [], count = line ? JSON.parse(line).fields : undefined
    if (!count || count.lost !== 0 || count.count !== sealed) wrong.push(`sealed: ${sealed} there, and here ${JSON.stringify(count) ?? log.slice(-300)}`)
    step(wrong.some((one) => one.startsWith("sealed")) ? "BAD  not all that is sealed opens" : `ok   all ${sealed} sealed fields open`)
    if (wrong.length) step(`BAD  ${wrong.length} things are otherwise:\n   ${sorts(wrong).join("\n   ")}`)
    bad += wrong.length
  } else {
    const columns: [string, string, string][] = []
    const kinds = Object.entries(map).filter(([name, one]) => one.goes?.endsWith("_all") && name !== "kind" && name !== "field").map(([name]) => name)
    { const sql = connect("old"); for (const [table, column, type] of await rows(sql, "SELECT table_name, column_name, udt_name FROM information_schema.columns WHERE table_schema = 'public' AND is_generated = 'NEVER' ORDER BY 1, ordinal_position")) if (kinds.includes(table!) && !HOUSE.includes(column!) && (ODD[type!] || column === "made_by" || column === "changed_by")) columns.push([table!, column!, type!]); await sql.close() }
    const told = new Map<string, number>(), tell = (text: string) => { const mark = text.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "…").replace(/^([^=]*?\w+)\.\w+ of …/, "$1"); if (!told.has(mark)) step(`BAD  ${text.slice(0, 400)}`); told.set(mark, (told.get(mark) ?? 0) + 1) }
    let took = 0, refused = 0
    /** The good company with these values in it. What a rule would refuse today may have come in before there was the rule, or with the last mover. What
     * the table itself refuses cannot be there. */
    const with_these = async (all: Odd[]): Promise<Odd[]> => {
      await pg.run("DROP DATABASE IF EXISTS worst WITH (FORCE)"); await pg.run("CREATE DATABASE worst TEMPLATE old")
      const sql = connect("worst"), stand: Odd[] = []
      await sql.unsafe("SET session_replication_role = replica")
      for (const one of all) try { await sql.unsafe(`UPDATE "${one.table}" SET "${one.column}" = ${one.value} WHERE id = '${one.id}'`); stand.push(one) } catch { refused++ }
      await sql.close()
      return stand
    }
    const to = `${folder}/worst.sqlite`, ended = (one: Ran) => /^(NOT WHOLE|Everything that was there)/m.test(one.out)
    const why = (one: Ran) => (one.out.match(/(?:STOPPED|\w*[eE]rror)[^\n]*/)?.[0] ?? one.out.slice(-200)).slice(0, 260)
    for (let round = 0; round < rounds; round++) {
      let odd: Odd[] = []
      const look = connect("old")
      for (const [table, column, type] of columns) {
        const all = (await rows(look, `SELECT id::text FROM "${table}" ORDER BY md5(id::text || '${seed} ${round} ${column}') LIMIT 6`)).map(([id]) => id!), values = type === "uuid" ? [`'${ERASED}'`] : ODD[type]
        for (const [i, id] of all.entries()) odd.push({ table, column, id, type, value: values[(round * all.length + i) % values.length] })
      }
      await look.close()
      odd = await with_these(odd); took += odd.length
      let came = await moved("worst", to)
      for (let left = 30; left && !ended(came); left--) {
        // Which one it is that stops it: the row that it names, or else by halves.
        const said_ = why(came), [, id] = said_.match(/([0-9a-f]{8}-[0-9a-f-]{27})/) ?? []
        let among = id ? odd.filter((one) => one.id === id) : odd
        if (!among.length) among = odd
        while (among.length > 1) {
          const half = among.slice(0, among.length >> 1); await with_these(half)
          const one = await moved("worst", to)
          among = ended(one) ? among.slice(among.length >> 1) : half
        }
        const [one] = among; if (!one) { tell(`it stops, and nobody knows for what: ${said_}`); break }
        tell(`it stops at ${one.table}.${one.column} = ${one.value.slice(0, 60)}: ${said_}`)
        // The others like it would stop it for the same reason.
        odd = await with_these(odd.filter((it) => !(it.type === one.type && it.value === one.value) || (it.table !== one.table && one.type === "text")))
        came = await moved("worst", to)
      }
      if (ended(came)) {
        for (const line of says(came).slice(0, 60)) tell(`it says itself: ${line.trim()}`)
        const sql = connect("worst"); for (const line of await held(sql, to)) tell(`${came.code && says(came).length ? "" : "WITHOUT A WORD: "}${line}`); await sql.close()
        for (const line of came.out.split("\n").filter((one) => /^Not to the last digit/.test(one))) step(`      ${line.slice(0, 400)}`)
      }
      step(`round ${round + 1}: ${odd.length} odd values`)
    }
    bad += told.size
    step(`${took} odd values stood in the old one, and ${refused} it would not take. ${told.size} sorts of things are otherwise`)
  }
  code = bad ? 1 : 0
} catch (e) { console.log(e) } finally { await end(code) }
