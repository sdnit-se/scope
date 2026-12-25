#!/usr/bin/env bun
// Brings over a company that is as bad as a real one can be, and holds what comes of it against what was there by a road of its own: the layout's
// map, and not the mover's own proof.
//
//     bun over/worst.ts                 a day of work, then every kind of odd value in every column that takes it, some at a time
//     bun over/worst.ts cut             the mover is ended at any moment, twenty times, and begun again
//     bun over/worst.ts opens           whether everything that is sealed opens in the program itself. `./same over` does the rest of it
//     bun over/worst.ts --as-far-as-it-goes   while an area is missing in the new program: its kinds are left out on both sides
//     bun over/worst.ts --seed=7 --rounds=12 --times=10
//
// It needs Docker and what `./same` needs. SCOPE_OWN is a build of `own`, which makes the empty file and is what is started; without it one is built.
// LAYOUT is a folder with the map.json of whoever laid the database out.
import { Database } from "bun:sqlite"
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs"
import { Chance } from "../stand/same/chance.ts"
import { flows } from "../stand/same/flows.ts"
import { Pair, tools } from "../stand/same/pair.ts"
import { HOME, root, said, SECRET, Side } from "../stand/same/side.ts"
import { image, Postgres, Today } from "../stand/same/today.ts"
import { Types } from "../stand/same/types.ts"
import { Work } from "../stand/same/work.ts"
import { held, mapped, rows, sorts } from "./held.ts"

const flag = (name: string, other: string) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? other
const what = process.argv[2]?.startsWith("--") ? "" : (process.argv[2] ?? ""), seed = flag("seed", "1"), rounds = Number(flag("rounds", "8")), times = Number(flag("times", "1"))
const folder = `${process.env.TMPDIR ?? "/tmp"}/worst-${process.pid}`, layout = process.env.LAYOUT ?? `${root}/.look`, book = JSON.parse(readFileSync(`${root}/stand/same/book.json`, "utf8"))
const map = mapped(layout), lax = process.argv.includes("--as-far-as-it-goes")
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

interface Odd { table: string; column: string; id: string; type: string; value: string }
interface Ran { code: number; out: string }
const empty = `${folder}/empty.sqlite`
const mover = (name: string, to: string, more: string[] = []) => Bun.spawn(["bun", "over/over.ts", `${pg.url}/${name}?sslmode=disable`, empty, to, `--files=${to}.files`, ...(lax ? ["--as-far-as-it-goes"] : []), ...more], { cwd: root, stdout: "pipe", stderr: "pipe" })
async function moved(name: string, to: string): Promise<Ran> {
  rmSync(`${to}.files`, { recursive: true, force: true })
  const child = mover(name, to), [out, sorry] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text()])
  const code = await child.exited
  // What is known is somebody else's to settle, and the file is looked at all the same.
  if (code && existsSync(`${to}.part`) && /^NOT WHOLE/m.test(out)) renameSync(`${to}.part`, to)
  return { code, out: out + sorry }
}

/** Every line of what is in a file, to hold two against each other. */
const written = (file: string) => { const db = new Database(file, { readonly: true }), sum = new Bun.CryptoHasher("sha256"); for (const { name } of db.query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' AND sql NOT LIKE 'CREATE VIRTUAL%' ORDER BY name").all()) for (const row of db.query(`SELECT * FROM "${name}"`).iterate()) sum.update(JSON.stringify([name, row])); db.close(); return sum.digest("hex") }

/** What the mover says itself, and whose it is to settle. */
const KNOWN: RegExp[] = [...(process.argv.includes("--as-far-as-it-goes") ? [/^ {3}(sorted|label)\b/, /LEFT BEHIND, as this is a trial/, /setting sorting was filled in/] : [])]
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
  const own = process.env.SCOPE_OWN ? `${root}/${process.env.SCOPE_OWN}` : `${folder}/own`
  if (!process.env.SCOPE_OWN) await said([`${root}/try`, "program", "own", own])
  // With another word than the company's, as whoever makes it may have.
  await said([own, "settle"], words(empty, "another word, that the empty one was made with"))
  { const db = new Database(empty); db.run("PRAGMA wal_checkpoint(TRUNCATE)"); db.run("PRAGMA journal_mode = DELETE"); db.close() }

  // What is under way when nobody may write any more, and no day of a trial leaves behind.
  {
    const sql = connect("old"), one = (uid: string, more: string) => sql.unsafe(`INSERT INTO call (id, via, ${more.split(" | ")[0]}) VALUES ('0a0b0c0d-0000-4000-8ccc-${uid.padStart(12, "0")}', 'Scope', ${more.split(" | ")[1]})`)
    await sql.unsafe("SET session_replication_role = replica")
    await one("1", `steps, due | '[{"do":"mail.find","with":{"note":"0a0b0c0d-0000-4000-800c-000000000002"}}]', now() + interval '3 days'`)
    await one("2", `steps, due, tries, trouble | '[{"do":"letter.send","with":{"letter":"0a0b0c0d-0000-4000-800c-000000000001"}}]', NULL, 8, 'It was refused.'`)
    // One that is done and wrote nothing, one of a website that has just been answered, and one of more than a week ago.
    await one("3", `asked, answer | NULL, '{"answers":[null]}'`)
    await one("4", `asked, answer | encode(sha256('x'), 'hex'), '{"answers":[{"form":1.10}],"seen":"abc"}'`)
    await one("5", `asked, answer, at | encode(sha256('y'), 'hex'), '{}', now() - interval '30 days'`)
    // A file that was cut otherwise, as one from an earlier program can be, over the end of a megabyte.
    await sql.unsafe("UPDATE part SET bytes = decode(repeat('00ff10', 300000), 'hex') WHERE record = (SELECT min(record::text)::uuid FROM part) AND n = 0; INSERT INTO part (record, n, bytes) SELECT record, 1 + i, decode(repeat(lpad(to_hex(i), 2, '0'), 700001 + i), 'hex') FROM (SELECT min(record::text)::uuid AS record FROM part) x, generate_series(1, 5) i")
    await sql.unsafe("UPDATE file f SET size = (SELECT sum(length(bytes)) FROM part p WHERE p.record = f.id) WHERE id = (SELECT min(record::text)::uuid FROM part); UPDATE picture f SET size = (SELECT sum(length(bytes)) FROM part p WHERE p.record = f.id) WHERE id IN (SELECT record FROM part)")
    // A round that was due while nobody was there, and one that has failed.
    await sql.unsafe("UPDATE call SET due = now() - interval '2 hours' WHERE timer = (SELECT min(timer) FROM call WHERE timer IS NOT NULL AND answer IS NULL)")
    await sql.unsafe("UPDATE call SET due = NULL, tries = 8, trouble = 'Nobody answered.' WHERE timer = (SELECT max(timer) FROM call WHERE timer IS NOT NULL AND answer IS NULL)")
    await sql.close()
  }

  if (lax) { const db = new Database(empty, { readonly: true }); for (const [kind, one] of Object.entries(map)) if (one.goes?.endsWith("_all") && !db.query("SELECT 1 FROM sqlite_master WHERE name = ?").get(one.goes)) { step(`      ${kind} has no place yet`); delete map[kind] } db.close() }
  const plain = await moved("old", `${folder}/plain.sqlite`), first = connect("old")
  console.log(plain.out.trimEnd())
  if (plain.code && says(plain).length) throw new Error("Even the good company does not come over")
  const missing = (line: string) => lax && /round sort\.|^setting.*(b63bb60e|sorting)/.test(line), good = (await held(first, `${folder}/plain.sqlite`, map)).filter((line) => !missing(line)); await first.close()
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
    // `./same over` plays a day with it in the program itself. What nobody there would notice is a sealed text that stands in another place.
    const file = `${folder}/plain.sqlite`, wrong: string[] = []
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
        const sql = connect("worst"); for (const line of await held(sql, to, map)) tell(`${came.code && says(came).length ? "" : "WITHOUT A WORD: "}${line}`); await sql.close()
        for (const line of came.out.split("\n").filter((one) => /^Not to the last digit/.test(one))) step(`      ${line.slice(0, 400)}`)
      }
      step(`round ${round + 1}: ${odd.length} odd values`)
    }
    bad += told.size
    step(`${took} odd values stood in the old one, and ${refused} it would not take. ${told.size} sorts of things are otherwise`)
  }
  code = bad ? 1 : 0
} catch (e) { console.log(e) } finally { await end(code) }
