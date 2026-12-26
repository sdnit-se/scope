// Asks two programs the same at their doors, today's and the new one that has the same company, and says how often they answer otherwise and how long each takes.
//     bun over/asked.ts http://OLD KEY http://NEW KEY [--times=30] [--seed=1] [--of=200] [--show]
// GATE opens the new one when it is a trial behind a word.
// Nothing that stands in a record is printed: of what differs it says the kind, the field and how often. `--show` tells the first of each too, for an invented company.
const flags = Object.fromEntries(process.argv.slice(2).filter((one) => one.startsWith("--")).map((one) => { const [, name, value] = one.match(/^--(\w+)=?(.*)$/)!; return [name, value || "1"] })), words = process.argv.slice(2).filter((one) => !one.startsWith("--"))
const [there, there_key, here, here_key] = words, times = Number(flags.times ?? 30), of = Number(flags.of ?? 200)
if (!here_key) { console.error("Say where today's stands and its key, and where the new one stands and its key."); process.exit(1) }
type Row = Record<string, unknown> & { id: string }
type Place = { at: string; key: string }
const old: Place = { at: there.replace(/\/$/, ""), key: there_key }, now: Place = { at: here.replace(/\/$/, ""), key: here_key }

let asked = 0
const ask = async (side: Place, name: string, input: unknown): Promise<{ ok: boolean; answer: any; ms: number }> => {
  asked++
  const since = performance.now(), got = await fetch(`${side.at}/do`, { method: "POST", headers: { authorization: `Bearer ${side.key}`, ...(side === now && process.env.GATE && { "x-gate": process.env.GATE }), "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: name, ...(input ? { with: input } : {}) }] }) })
  const text = await got.text(), ms = performance.now() - since, said = (() => { try { return JSON.parse(text) } catch { return { why: text.slice(0, 80) } } })()
  return { ok: got.ok, answer: got.ok ? (said.answers?.[0] ?? said) : { refused: said.code ?? said.why ?? got.status }, ms }
}
const both = async (name: string, input: unknown) => { const a = await ask(old, name, input), b = await ask(now, name, input); return [a, b] as const }

/** The same value written the same way: the order of names in an object says nothing, and an empty text or list is what it is. */
const MOMENT = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,6}))?(?:Z|\+00:00)$/
const plain = (it: unknown): string => JSON.stringify(it, (_, value) => (typeof value === "string" && MOMENT.test(value) ? value.replace(MOMENT, (_all, whole, part = "") => `${whole}.${part.padEnd(6, "0")}Z`) : value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1))) : value)) ?? "null"
const met = new Map<string, { times: number; first: string }>()
const differs = (where: string, a: unknown, b: unknown) => { const it = met.get(where); if (it) it.times++; else met.set(where, { times: 1, first: `${plain(a).slice(0, 160)} there and ${plain(b).slice(0, 160)} here` }) }
/** A count of three digits at most, since whoever reads this through a veil sees no longer number. */
const many = (n: number) => (n < 1000 ? `${n}` : `${Math.floor(n / 1000)} thousand`)
const tells = (what: string) => { console.log(met.size ? `BAD  ${what}. Otherwise are:` : `ok   ${what}, all the same`); for (const [where, { times, first }] of [...met].sort((a, b) => b[1].times - a[1].times).slice(0, 40)) console.log(`       ${many(times).padStart(11)} times ${where}${flags.show ? `: ${first}` : ""}`); const bad = met.size; met.clear(); return bad }
/** All that one call did is of one moment here, and today's gives each thing in it its own. So who asks when something was made is content with some seconds. */
const at_once = (a: unknown, b: unknown) => typeof a === "string" && typeof b === "string" && MOMENT.test(a) && MOMENT.test(b) && Math.abs(Date.parse(a) - Date.parse(b)) < 60_000
/** Two answers held against each other as deep as they go. Places in a list are left out of what is said. */
const held = (where: string, a: any, b: any): void => {
  if (plain(a) === plain(b)) return
  if (Array.isArray(a) && Array.isArray(b)) { if (a.length !== b.length) differs(`${where}, how many`, a.length, b.length); for (let i = 0; i < Math.min(a.length, b.length); i++) held(where, a[i], b[i]); return }
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) { for (const name of new Set([...Object.keys(a), ...Object.keys(b)])) held(`${where}.${/^[a-z_]+$/.test(name) ? name : "…"}`, a[name], b[name]); return }
  differs(where, a, b)
}

let seed = Number(flags.seed ?? 1)
const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
const some = <T,>(all: T[], count: number): T[] => { const left = [...all], out: T[] = []; while (left.length && out.length < count) out.push(left.splice(Math.floor(chance() * left.length), 1)[0]); return out }

let bad = 0
// ── What there is, and every field of every record, in the trash too ──
type Kind = { name: string; may?: string; fields: { name: string; type: string }[] }
const [kinds, kinds_now] = (await both("kinds", undefined)).map((one) => one.answer.kinds as Kind[])
held("kinds", kinds.map((one) => [one.name, one.may ?? null, one.fields.map((field) => field.name)]).sort(), kinds_now.map((one) => [one.name, one.may ?? null, one.fields.map((field) => field.name)]).sort())
for (const kind of kinds) { const other = kinds_now.find((one) => one.name === kind.name); if (other) for (const field of kind.fields) held(`kinds.${kind.name}.${field.name}`, field, other.fields.find((one) => one.name === field.name)) }
bad += tells(`${kinds.length} kinds with ${kinds.reduce((sum, one) => sum + one.fields.length, 0) >> 0} fields, as this key sees them`)

const all = new Map<string, Row[]>()
const whole = async (side: Place, kind: string, fields: string[], trashed: boolean) => { const out: Row[] = []; for (;;) { const { ok, answer } = await ask(side, "find", { kind, fields, trashed, limit: 500, ...(out.length ? { after: out.at(-1)!.id } : {}) }); if (!ok) return answer.refused as string; out.push(...answer.rows); if (answer.rows.length < 500) return out } }
let count = 0, values = 0
for (const kind of kinds) {
  const other = kinds_now.find((one) => one.name === kind.name)
  // When a way in was used last is of this trial, and its own key is in each of them alone.
  const fields = kind.fields.map((one) => one.name).filter((name) => name !== "used_at" && other?.fields.some((one) => one.name === name))
  if (!other || !fields.length || kind.name === "pass") continue
  for (const trashed of [false, true]) {
    const [a, b] = await Promise.all([whole(old, kind.name, fields, trashed), whole(now, kind.name, fields, trashed)])
    if (typeof a === "string" || typeof b === "string") { if (a !== b) differs(`${kind.name}, asked for all`, a, b); continue }
    if (!trashed) all.set(kind.name, a)
    const mine = new Map(b.map((row) => [row.id, row])); count += a.length; values += a.length * fields.length
    for (const row of a) { const it = mine.get(row.id); if (!it) { differs(`${kind.name}${trashed ? " in the trash" : ""} that is not here`, row.id, null); continue } mine.delete(row.id); for (const name of fields) if (plain(row[name]) !== plain(it[name]) && !(/^(made|changed|trashed)_at$/.test(name) && at_once(row[name], it[name]))) differs(`${kind.name}.${name}`, row[name], it[name]) }
    for (const id of mine.keys()) differs(`${kind.name}${trashed ? " in the trash" : ""} that is only here`, null, id)
  }
}
bad += tells(`${many(count)} records with ${many(values)} values`)

// ── History and the page of some of them ──
const kept = [...all].filter(([kind]) => ["company", "person", "deal", "note", "task", "application", "mailing", "file"].includes(kind))
for (const [kind, rows] of kept) for (const row of some(rows, Math.ceil(of / kept.length))) {
  const [a, b] = await both("changes", { record: row.id }), bare = (one: any) => ({ ...one, n: undefined, call: undefined, at: Math.round(Date.parse(one.at) / 60_000) })
  if (a.ok !== b.ok) { differs(`changes of a ${kind}`, a.answer, b.answer); continue }
  if (a.ok) held(`changes of a ${kind}`, a.answer.changes.map(bare), b.answer.changes.map(bare))
  if (["company", "person", "deal", "application"].includes(kind)) { const [c, d] = await both("timeline", { record: row.id }); held(`timeline of a ${kind}`, { ...c.answer, rests: 0 }, { ...d.answer, rests: 0 }) }
}
bad += tells(`the history and the timeline of ${of} of them`)

// ── What people type into the search: names, a slip of a letter, the end of a number, a word out of a note ──
const texts = (kind: string, field: string) => (all.get(kind) ?? []).map((row) => row[field]).filter((one): one is string => typeof one === "string" && one.length > 3)
const slip = (word: string) => { const i = 1 + Math.floor(chance() * (word.length - 2)); return word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2) }
const long = (text: string) => some(text.split(/[^\p{L}]+/u).filter((one) => one.length > 5), 1)[0]
const typed: Record<string, string[]> = {
  "the name of a company": some(texts("company", "name"), 12), "the name of a person": some(texts("person", "name"), 12), "how a name begins": some(texts("person", "name"), 12).map((one) => one.slice(0, 4)),
  "a name with a slip": some([...texts("company", "name"), ...texts("person", "name")].filter((one) => /^\p{L}{5,}/u.test(one)), 12).map((one) => slip(one.match(/^\p{L}+/u)![0])),
  "the end of a phone number": some(texts("person", "phone"), 12).map((one) => one.replace(/\D/g, "").slice(-6)), "a mail address": some(texts("person", "email"), 8), "a word out of a note": some(texts("note", "body"), 16).map(long).filter(Boolean) as string[],
  "two words out of a note": some(texts("note", "body"), 12).map((one) => [long(one), long(one)].filter(Boolean).join(" ")).filter(Boolean),
}
console.log("\nSearches")
const middle = (all: number[]) => all.sort((a, b) => a - b)[all.length >> 1] ?? 0
for (const [what, list] of Object.entries(typed)) {
  let of_theirs = 0, first = 0, near = 0, none = [0, 0]; const ms: [number[], number[]] = [[], []]
  for (const one of list) {
    const [a, b] = await both("search", { words: one, limit: 200 }), ids = [a, b].map((it) => ((it.answer.hits ?? []) as { id: string }[]).map((hit) => hit.id)); ms[0].push(a.ms); ms[1].push(b.ms)
    const mine = new Set(ids[1]); of_theirs += ids[0].length && ids[1].length < 200 ? ids[0].filter((id) => mine.has(id)).length / ids[0].length : 1; if (ids[0][0] === ids[1][0]) first++; if (!ids[0].length || ids[1].slice(0, 10).includes(ids[0][0])) near++; ids.forEach((all, i) => { if (!all.length) none[i]++ })
    if (ids[0].length && !ids[1].length) differs(`found nothing for ${what}`, one, null)
  }
  console.log(`${what.padEnd(26)} asked ${list.length}, ${Math.round((100 * of_theirs) / Math.max(1, list.length))} % found here too, the first the same ${first}, its first among our ten ${near}, nothing there ${none[0]}, nothing here ${none[1]}, ${Math.round(middle(ms[0]))} ms there, ${Math.round(middle(ms[1]))} ms here`)
}
bad += tells("what today's finds is found here too")

// ── The questions of LAYOUT's bench, each some times, and the same ones in both ──
const ids = (kind: string, count: number) => some(all.get(kind) ?? [], count).map((one) => one.id), most = (kind: string, field: string) => { const by = new Map<string, number>(); for (const row of all.get(kind) ?? []) for (const one of [row[field]].flat()) if (typeof one === "string") by.set(one, (by.get(one) ?? 0) + 1); return [...by].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([id]) => id) }
const written = most("about", "target").filter((id) => all.get("company")?.some((one) => one.id === id)), company = written.length ? written : ids("company", 20), busy = most("person", "company"), notes = ids("note", 20), member = ids("member", 10), lists = most("listed", "list"), names = typed["how a name begins"]
const F = (kind: string, more: object = {}) => ["find", { kind, ...more }] as const, nth = <T,>(all: T[], i: number) => all[i % all.length]
const questions: Record<string, (i: number) => readonly [string, unknown]> = {
  "companies by name": () => F("company", { fields: ["name", "domain", "customer", "city", "owner", "latest"], order: ["name"], limit: 60 }),
  "companies by latest activity": () => F("company", { fields: ["name", "domain", "customer", "owner", "latest"], order: ["-latest"], limit: 60 }),
  "how many companies": () => ["total", { kind: "company" }],
  "people by name": () => F("person", { fields: ["name", "email", "phone", "title", "company", "known_as", "latest"], order: ["name"], limit: 60 }),
  "a column of the board of deals": (i) => F("deal", { fields: ["name", "amount", "closes", "place", "company", "owner"], where: { field: "stage", is: [nth(["qualification", "meeting", "proposal", "won"], i)] }, order: ["place"], limit: 60 }),
  "deals by stage, added up": () => ["total", { kind: "deal", by: "stage", sum: ["amount"] }],
  "the latest notes": () => F("note", { fields: ["title", "sort", "at", "made_by", "about"], order: ["-happened"], limit: 60 }),
  "notes by sort, counted": () => ["total", { kind: "note", by: "sort" }],
  "the page of a company": (i) => F("company", { where: { field: "id", is: [nth(company, i)] } }),
  "the people of a company": (i) => F("person", { fields: ["name", "title", "email", "phone"], where: { field: "company", is: [nth(busy, i)] }, order: ["name"], limit: 60 }),
  "what is written about a company": (i) => F("note", { fields: ["title", "sort", "happened", "body", "made_by"], where: { field: "about", is: [nth(company, i)] }, order: ["-happened"], limit: 20 }),
  "the timeline of a company": (i) => ["timeline", { record: nth(company, i) }],
  "a note, whole": (i) => F("note", { where: { field: "id", is: [nth(notes, i)] } }),
  "what somebody has to do": (i) => F("task", { fields: ["title", "state", "due", "about"], where: { all: [{ field: "owner", is: [nth(member, i)] }, { field: "state", not: ["done"] }] }, order: ["due"], limit: 100 }),
  "search for a name": (i) => ["search", { words: nth(names, i) }],
  "search for a word in what is written": (i) => ["search", { words: nth(["rekrytering", "offert", "budget", "faktura", "molnflytt"], i) }],
  "notes with a part of a word in them": (i) => F("note", { fields: ["title", "sort", "happened"], where: { words: nth(["krytering", "offer", "udget", "flytt"], i) }, order: ["-happened"], limit: 60 }),
  "who is on a mailing list": (i) => F("person", { fields: ["name", "email", "company"], where: { field: "lists", is: [nth(lists, i)] }, order: ["name"], limit: 60 }),
  "where a company stands in its list": (i) => ["beside", { id: nth(company, i), list: { kind: "company", order: ["name"] } }],
  "which records have a picture": () => ["pictures", { of: company.slice(0, 20) }],
  "invoiced by month, added up": () => ["total", { kind: "month", by: "month", then: "area", sum: ["amount"] }],
  "the kinds, fields and rights": () => ["kinds", undefined],
  "who somebody is": () => ["me", undefined],
}
console.log("\nAsked of both")
const slow = (all: number[]) => all.sort((a, b) => a - b)[Math.floor(all.length * 0.95)] ?? 0
for (const [what, question] of Object.entries(questions)) {
  const ms: [number[], number[]] = [[], []]; let other = 0, refused = ""
  for (let i = 0; i < times + 4; i++) {
    const [name, input] = question(i); if (/:\[null\]|"(record|id|words)":null|\{"kind":"[a-z]+","where":\{"field":"\w+","is":\[\]/.test(JSON.stringify(input) ?? "")) { refused = "nobody to ask about"; break }
    const [a, b] = await both(name, input)
    if (!a.ok || !b.ok) { refused = `${a.ok ? "ok" : plain(a.answer.refused)} there, ${b.ok ? "ok" : plain(b.answer.refused)} here`; break }
    // The first ones work out what this key may see.
    if (i >= 4) { ms[0].push(a.ms); ms[1].push(b.ms); const bare = (it: any) => ({ ...it, ...(it.pictures && { pictures: it.pictures.toSorted((a: any, b: any) => (a.of < b.of ? -1 : 1)) }), rests: undefined, clock: undefined, seen: undefined }); if (name !== "me" && name !== "kinds" && name !== "search" && plain(bare(a.answer)) !== plain(bare(b.answer))) { other++; held(what, bare(a.answer), bare(b.answer)) } }
  }
  console.log(`${what.padEnd(38)} ${refused || `${Math.round(middle(ms[0]))} ms there (slow ones ${Math.round(slow(ms[0]))} ms), ${Math.round(middle(ms[1]))} ms here (slow ones ${Math.round(slow(ms[1]))} ms), otherwise ${other}`}`)
}
bad += tells("what those questions are answered with")
console.log(`${many(asked)} questions asked`)
process.exit(bad ? 1 : 0)
