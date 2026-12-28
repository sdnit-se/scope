// An invented company of the size that a real one of nine people has after some years, laid into an object past the meter. It goes by the tables and columns that are there, so
// it need not be told when an area adds one. Its records have the addresses that the invented company of `stand` has, so what a browser asked there can be asked here.
import { createHash } from "node:crypto"
import type { Office } from "./started.ts"

/** How many there are of each, the middle of the addresses that they have, and what stands in their fields, by the row's number `i`. A field that is not there is passed over. */
const at = (days: string) => `strftime('%Y-%m-%dT%H:%M:%S.', 'now', '-' || (${days}) || ' days') || printf('%06dZ', i)`
const word = (n: number, i = "i") => `CASE (${i}) * ${n} % 7 WHEN 0 THEN 'möte' WHEN 1 THEN 'offert' WHEN 2 THEN 'avtal' WHEN 3 THEN 'flytt' WHEN 4 THEN 'budget' WHEN 5 THEN 'drift' ELSE 'support' END`
type Kind = { n: number; code: string; name?: string; set: Record<string, string> }
export const KINDS = (id: (kind: string, i: string) => string): Record<string, Kind> => ({
  member: { n: 9, code: "001", name: "'Kollega ' || i", set: { given: "'Kollega'", family: "'' || i", email: "'kollega' || i || '@scope.example.test'", zone: "'Europe/Stockholm'" } },
  company: { n: 380, code: "00c", name: "'Bolag ' || printf('%03d', i * 37 % 380) || ' AB'", set: { name: "'Bolag ' || printf('%03d', i * 37 % 380) || ' AB'", domain: "'bolag' || i || '.example'", city: "'Stockholm'", owner: id("member", "1 + i % 9"), sort: "'consulting'", customer: "'current'" } },
  person: { n: 1270, code: "00b", name: "'Person ' || i || ' Efternamn'", set: { given: "'Person ' || i", family: "'Efternamn'", email: "'person' || i || '@bolag' || (1 + i % 380) || '.example'", phone: "'+46700' || printf('%06d', i)", title: "'Inköpare'", company: id("company", "1 + i % 380"), known_as: `CASE WHEN i % 9 = 0 THEN '["recruitment"]' ELSE '["customer"]' END` } },
  deal: { n: 152, code: "00d", name: "'Affär ' || i", set: { name: "'Affär ' || i", company: id("company", "1 + i % 380"), contact: id("person", "1 + i * 7 % 1270"), owner: id("member", "1 + i % 9"), stage: "CASE i % 5 WHEN 0 THEN 'won' WHEN 1 THEN 'lost' WHEN 2 THEN 'proposal' WHEN 3 THEN 'lead' ELSE 'meeting' END", amount: "i * 10000", amount_in: "'SEK'", closes: "date('now', (i % 90) || ' days')" } },
  note: { n: 6450, code: "00e", name: `${word(3)} || ' ' || i`, set: { heading: `${word(3)} || ' ' || i`, sort: "'note'", happened: at("i / 6") } },
  task: { n: 100, code: "00a", name: "'Uppgift ' || i", set: { title: "'Uppgift ' || i", owner: id("member", "1 + i % 9"), state: "CASE WHEN i % 3 = 0 THEN 'done' ELSE 'todo' END", due: "strftime('%Y-%m-%dT08:00:00.000000Z', 'now', (i % 40 - 10) || ' days')" } },
  about: { n: 9860, code: "ab0", set: { item: id("note", "1 + i % 6450"), target: `CASE i % 5 WHEN 0 THEN ${id("deal", "1 + i * 11 % 152")} WHEN 1 THEN ${id("person", "1 + i * 7 % 1270")} WHEN 2 THEN ${id("person", "1 + i * 13 % 1270")} ELSE ${id("company", "1 + i * 3 % 380")} END` } },
  file: { n: 3880, code: "f11", name: "'Fil ' || i || '.pdf'", set: { name: "'Fil ' || i || '.pdf'", type: "'application/pdf'", size: "20000 + i", on: id("note", "1 + i % 6450") } },
  list: { n: 90, code: "012", name: "'Lista ' || i", set: { name: "'Lista ' || i" } },
  listed: { n: 12050, code: "1ed", set: { list: id("list", "1 + i % 90"), person: id("person", "1 + (i / 90 + i * 11) % 1270") } },
  application: { n: 20, code: "011", name: "'Ansökan ' || i", set: { name: "'Ansökan ' || i", person: id("person", "9 * i"), stage: "'application'", owner: id("member", "1 + i % 9") } },
  thread: { n: 200, code: "710", set: { subject: "'Question ' || i" } },
  message: { n: 500, code: "711", set: { thread: id("thread", "1 + (i - 1) % 200"), direction: "'received'", at: at("i / 4"), sender: "'writer' || ((i - 1) / 2) || '@bolag' || (1 + (i - 1) / 2 % 380) || '.example'" } },
  submission: { n: 30, code: "5b0", name: "'Besökare ' || i", set: { source: "'website'", state: "CASE WHEN i < 5 THEN 'open' ELSE 'done' END", received: at("i") } },
})
const TEXTS: Record<string, [table: string, set: string]> = { note: ["note_text", `(id, body) SELECT ID, ${word(3)} || ' om ' || ${word(5)} || ' med kunden, och sedan ' || ${word(2)} || ' nummer ' || i || replace(printf('%0200d', i), '0', ' ord') FROM n`] }

/** Numbers that are made as base makes them: the act in front, and what it wrote behind. Four of five records came with an import, and somebody wrote the others by hand. */
const BITS = 20, PER = 5
const TOKEN = "start-kollega1"

/** `times` as large, with so many `lines` of history. */
export const filled = async (it: Office, { times = 1, lines: LINES = 15_000 } = {}) => {
  const [cols] = await it.sql("SELECT m.name AS t, c.name AS c, c.hidden AS h FROM sqlite_master m JOIN pragma_table_xinfo(m.name) c WHERE m.type = 'table' AND substr(m.name, 1, 4) <> '_cf_'")
  const has = new Map<string, Set<string>>(), made = new Set<string>()
  for (const { t, c, h } of cols as { t: string; c: string; h: number }[]) { if (!has.has(t)) has.set(t, new Set()); if (h === 0) has.get(t)!.add(c); else made.add(`${t}.${c}`) }
  // Acts have no gaps and stand in the order of time, and base goes by that. So each kind has those after the ones of the kind before it.
  // Nine colleagues stay nine. Everything that leads to one of so many leads to one of as many as there are then.
  const larger = (text: string) => text.replace(/% (380|1270|152|6450)\b/g, (_, many) => `% ${many * times}`)
  const sized = (all: Record<string, Kind>) => Object.fromEntries(Object.entries(all).map(([kind, one]) => [kind, { ...one, n: kind === "member" ? one.n : one.n * times, ...(one.name && { name: larger(one.name) }), set: Object.fromEntries(Object.entries(one.set).map(([c, x]) => [c, larger(x)])) }]))
  const start = ((await it.sql("SELECT max(id) AS n FROM act"))[0]![0]!.n as number) + 1, begins = new Map<string, number>()
  let next_act = start
  for (const [kind, { n }] of Object.entries(sized(KINDS(() => "0")))) { begins.set(kind, next_act); next_act += Math.floor(n / PER) + 1 }
  const lines = next_act, last = lines + LINES / PER + 1
  const id = (kind: string, i: string) => `(((${begins.get(kind)} + (${i}) / ${PER}) << ${BITS}) | ((${i}) % ${PER} + 1))`
  const kinds = sized(KINDS(id)), n = (many: number) => `WITH RECURSIVE n (i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ${many})`
  const texts: string[] = ["PRAGMA defer_foreign_keys = ON"], left: string[] = []
  const by = `iif(i % 5 = 0, ${id("member", "1 + i % 9")}, NULL)`
  texts.push(`${n(last)} INSERT INTO act (id, at, by, via) SELECT i, strftime('%Y-%m-%dT%H:%M:%S.000000Z', 'now', '-' || ((${last} - i) * 1008000 / ${last - start}) || ' minutes'), ${by}, iif(i % 5 = 0, NULL, 'import') FROM n WHERE i >= ${start}`)
  for (const [kind, one] of Object.entries(kinds)) {
    const table = has.get(`${kind}_all`)
    if (!table) { left.push(kind); continue }
    const act = `(${id(kind, "i")} >> ${BITS})`, spread = { made: act, changed: act }
    const into = (name: string, set: Record<string, string>) => {
      const own = Object.entries(set).filter(([c]) => has.get(name)!.has(c) && !made.has(`${name}.${c}`))
      texts.push(`${n(one.n)} INSERT OR IGNORE INTO "${name}" (${own.map(([c]) => `"${c}"`).join(", ")}) SELECT ${own.map(([, x]) => x).join(", ")} FROM n`)
    }
    into("record", { id: id(kind, "i"), uid: `printf('0a0b0c0d-0000-4000-8${one.code}-%012d', i)`, kind: `'${kind}'`, name: one.name ?? "NULL", ...spread })
    // A link to a kind that nobody has brought yet leads to nothing.
    into(`${kind}_all`, { id: id(kind, "i"), ...Object.fromEntries(Object.entries(one.set).filter(([, x]) => Object.keys(kinds).every((k) => has.has(`${k}_all`) || !x.includes(`(${begins.get(k)} +`)))) })
    const text = TEXTS[kind]
    if (text && has.has(text[0])) texts.push(`${n(one.n)} INSERT INTO ${text[0]} ${text[1].replace("ID", id(kind, "i"))}`)
  }
  // The words by which records are found, near enough to what base keeps to cost the same: a name, and what a note says.
  if (has.has("search")) for (const kind of ["company", "person", "deal", "note"]) texts.push(`INSERT INTO search (rowid, ${kind === "note" ? "title" : "name"}, marked) SELECT id, ' ' || lower(name) || ' ', '${kind}' FROM record WHERE kind = '${kind}'`)
  if (has.has("search_long")) texts.push("INSERT INTO search_long (rowid, text, marked) SELECT id, lower(body), 'note' FROM note_text")
  if (has.has("person_email")) texts.push("INSERT OR IGNORE INTO person_email (email, person, hash) SELECT email, id, hex(email) FROM person_all WHERE email IS NOT NULL")
  if (has.has("latest")) texts.push("INSERT OR IGNORE INTO latest (id, at, candidate) SELECT a.target, max(n.happened), 0 FROM about_all a JOIN note_all n ON n.id = a.item GROUP BY a.target")
  if (has.has("new_writer")) {
    texts.push("INSERT INTO new_writer (id, source, domain, at) SELECT id, 'message', substr(sender, instr(sender, '@') + 1), at FROM message_all")
    // Some have written back on a logged conversation, most of them long ago.
    texts.push(`${n(6450 * times)} INSERT INTO note_mail (id, direction, thread_id, sender, mailed_at)
      SELECT ${id("note", "i")}, iif(i % 2, 'received', 'sent'), 'thread' || ((i + 1) / 2), 'writer' || i || '@bolag' || (1 + i % 380) || '.example', ${at("(i + 1) / 6 + (1 - i % 2)")} FROM n`)
    texts.push("INSERT INTO new_writer (id, source, domain, at) SELECT id, 'note', substr(sender, instr(sender, '@') + 1), mailed_at FROM note_mail WHERE direction = 'received'")
  }
  // What stood there before: of a company, a person or a deal, some hundred thousand lines in a real one of which these are left since a record that is made has none.
  const line = `(((${lines} + i / ${PER}) << ${BITS}) | (i % ${PER} + 1))`, old = `CASE i % 3 WHEN 0 THEN ${id("company", "1 + i % 380")} WHEN 1 THEN ${id("person", "1 + i % 1270")} ELSE ${id("deal", "1 + i % 152")} END`, before = larger(old)
  if (has.has("change")) texts.push(`${n(LINES)} INSERT INTO change (id, record, was) SELECT ${line}, ${before}, json_object('city', 'Stad ' || i) FROM n`)
  // The first colleague may do everything, and is signed in as a browser is.
  const hash = createHash("sha256").update(TOKEN).digest("hex"), first = id("member", "1"), next = (k: number) => `((${last} << ${BITS}) | ${k})`
  const row = (k: number, kind: string, set: Record<string, string>) => {
    const record = { id: next(k), uid: `printf('0a0b0c0d-0000-4000-8fff-%012d', ${k})`, kind: `'${kind}'`, made: `${last}`, changed: `${last}` }, own = Object.entries(record).filter(([c]) => !made.has(`record.${c}`))
    texts.push(`INSERT INTO record (${own.map(([c]) => c).join(", ")}) VALUES (${own.map(([, x]) => x).join(", ")})`, `INSERT INTO ${kind}_all (id, ${Object.keys(set).join(", ")}) VALUES (${next(k)}, ${Object.values(set).join(", ")})`)
  }
  for (const [k, role] of ["seller", "recruiter", "admin"].entries()) row(k + 1, "holds", { member: first, role: `'${role}'` })
  row(10, "pass", { hash: `'${hash}'`, member: first, ends_at: "'2036-01-01T00:00:00.000000Z'" })
  texts.push(`INSERT INTO pass_used (id, at) VALUES (${next(10)}, strftime('%Y-%m-%dT%H:%M:%S.000000Z', 'now'))`)
  // Statements one after the other in one transaction, or an object would keep half of it.
  await it.sql(...texts)
  return { cookie: `twenty-session=${TOKEN}`, left }
}
