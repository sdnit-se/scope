#!/usr/bin/env bun
// What somebody waits for while somebody else does something large: an object does one thing at a time, and everybody hangs on it.
//
//     bun cloud/prove/crowd.ts scope.wasm stand [--times=3] [--only=WORDS] [--rounds=3] [--questions]
//
// The company is as large as a real one of nine people is after some years, or so many times that, with two companies in it that somebody has worked with for ten years. While
// each large thing is done, somebody asks the smallest question there is ten times a second, and another one opens customers, one after the other. What is told is the longest that
// one errand held the object, and what the two others waited. On a machine that others use too the least of some rounds is the truest.
import { randomUUID } from "node:crypto"
import { filled } from "../bill/filled.ts"
import { stood } from "./stood.ts"

const args = process.argv.slice(2), flag = (name: string, usual: string) => { const at = args.findIndex((one) => one.startsWith(`--${name}`)); return at < 0 ? usual : (args.splice(at, 1)[0]!.split("=")[1] ?? "yes") }
const times = Number(flag("times", "1")), only = flag("only", ""), rounds = Number(flag("rounds", "1")), asks_what = flag("questions", ""), [program, stand] = args
const it = await stood(program!, stand!), office = it.now(), id = (code: string, n: number) => `0a0b0c0d-0000-4000-8${code}-${`${n}`.padStart(12, "0")}`
const uuid = () => randomUUID() as string, range = <T>(n: number, of: (i: number) => T) => Array.from({ length: n }, (_, i) => of(i))
type Step = { do: string; with: unknown }
const { cookie } = await filled(office, { times, lines: 100_000 * times }), nora = { cookie, origin: it.at }, owner = it.owner

let largest = 0
/** One call as a browser makes it, that nobody gives up. */
const act = async (who: Record<string, string>, step: Step, call = uuid()): Promise<any> => {
  const got = await fetch(`${it.at}/do`, { method: "POST", headers: { ...who, "content-type": "application/json" }, body: JSON.stringify({ id: call, steps: [step] }) }), text = await got.text()
  largest = Math.max(largest, text.length)
  if (!got.ok) throw new Error(`${step.do}: ${got.status} ${text.slice(0, 300)}`)
  return JSON.parse(text).answers[0]
}
const change = async (changes: unknown[], who: Record<string, string> = owner) => { const call = uuid(); for (let n = 0; n < changes.length || n === 0; n += 500) await act(who, { do: "change", with: { changes: changes.slice(n, n + 500) } }, n ? uuid() : call); return call }
const find = async (kind: string, more: object = {}) => (await act(owner, { do: "find", with: { kind, limit: 2000, ...more } })).rows as any[]
const make = (kind: string, set: object, one = uuid()) => ({ kind, id: one, make: true, set })
const kinds = new Map<string, { name: string; fields: { name: string; type: string }[] }>((await act(owner, { do: "kinds", with: {} })).kinds.map((one: any) => [one.name, one]))
const all_of = (kind: string) => kinds.get(kind)!.fields.map((one) => one.name)
/** A list as a file, the way that the screens make one. */
const exported = async (kind: string, more: object = {}) => { for (let after: string | undefined; ; ) { const rows = await find(kind, { fields: all_of(kind), after, ...more }); if (rows.length < 2000) return; after = rows.at(-1).id } }

/** A company that somebody has worked with for ten years. */
const old_company = async (name: string) => {
  const company = uuid(), people = range(80, () => uuid()), deals = range(40, () => uuid()), notes = range(600, () => uuid())
  await change([make("company", { name, domain: `${name.toLowerCase().replaceAll(" ", "-")}.example` }, company), ...people.map((one, i) => make("person", { given: "Kim", family: `Från ${name} ${i}`, email: `kim${i}@${name.toLowerCase().replaceAll(" ", "-")}.example`, company }, one))])
  await change(deals.map((one, i) => make("deal", { name: `${name} ${i}`, company, contact: people[i], stage: ["proposal", "won", "lost"][i % 3], amount: { amount: 1000 * i, currency: "SEK" } }, one)))
  await change(notes.map((one, i) => make("note", { heading: `Möte ${i}`, body: `Vi gick igenom läget med ${name} och kom överens om nästa steg nummer ${i}. `.repeat(6) }, one)))
  await change(notes.flatMap((item, i) => [make("about", { item, target: company }), make("about", { item, target: people[i % 80] })]))
  await change(range(200, (i) => make("task", { title: `Ring ${name} ${i}`, state: "todo" })))
  for (let i = 0; i < 40; i++) await change([{ kind: "company", id: company, set: { city: `Stad ${i}` } }, { kind: "deal", id: deals[i], set: { stage: "meeting" } }])
  return company
}

// ── Those who only want to go on with their work ──

const CUSTOMER = 7
const page = (): Step[] => {
  const company = id("00c", 1 + Math.floor(Math.random() * 380)), of = { field: "company", is: company }
  return [
    { do: "find", with: { kind: "company", fields: all_of("company"), where: { field: "id", is: company } } }, { do: "beside", with: { id: company, list: { kind: "company", order: ["name"] } } },
    { do: "find", with: { kind: "note", fields: ["title", "heading", "body", "sort", "at", "made_by", "made_via", "origin_owner", "about", "went"], where: { field: "about", is: company }, order: ["-at"], limit: 60 } },
    { do: "find", with: { kind: "person", where: of, order: ["name"], limit: 500, fields: ["name", "given", "family", "company", "title", "email", "more_emails", "phone", "more_phones", "linkedin"] } },
    { do: "find", with: { kind: "deal", where: of, order: ["name"], limit: 500, fields: ["name", "company", "account", "contact", "owner", "sort", "stage", "amount", "chance", "closes", "place", "weighted"] } }, { do: "timeline", with: { record: company } },
  ].slice(0, CUSTOMER)
}
const crowd = () => {
  const waits: number[] = [], pages: number[] = [], bad: string[] = [], open = new Set<Promise<unknown>>()
  let goes = true
  // Each question goes off at its time, whether or not the one before has been answered, or a long wait would be counted once.
  const smallest = (async () => {
    while (goes) {
      const since = performance.now(), one = act(nora, { do: "me", with: {} }).then(() => { waits.push(performance.now() - since) }, (e) => { bad.push(e.message) }).finally(() => open.delete(one))
      open.add(one); await Bun.sleep(100)
    }
  })()
  const opens = (async () => { while (goes) { const since = performance.now(); await Promise.all(page().map((step) => act(nora, step))).then(() => pages.push(performance.now() - since), (e) => { bad.push(e.message) }); await Bun.sleep(500) } })()
  return { over: async () => { goes = false; await Promise.all([smallest, opens, ...open]); return { waits, pages, bad } } }
}
const at = (all: number[], share: number) => all.length ? all.toSorted((a, b) => a - b)[Math.min(all.length - 1, Math.floor(all.length * share))]! : 0

// ── What is large ──

type Large = [what: string, how: () => Promise<unknown>, before?: () => Promise<unknown>]
let last = "", merged: [string, string] = ["", ""]
const undone = () => act(owner, { do: "undo", with: { call: last } })
const many = (n: number) => range(n, (i) => id("00b", 1 + i)), people = 1270 * times
const LARGE: Large[] = [
  ["nothing else", () => Bun.sleep(3_000)],
  ["one field is changed", async () => { last = await change([{ kind: "company", id: id("00c", 8), set: { city: `Stad ${Math.random()}` } }]) }],
  ["and taken back", undone],
  ["all contacts as a file", () => exported("person")],
  ["all companies as a file, with every figure", () => exported("company")],
  ["all notes as a file, with their texts", () => exported("note")],
  ["2,000 people from a file", async () => { last = await change(range(500, (i) => make("person", { given: "Nora", family: `Ny ${i}`, email: `${uuid()}@ny.example`, title: "Chef", phone: "+46701234567" })), nora); await change(range(1500, (i) => make("person", { given: "Nora", family: `Ny ${i}`, email: `${uuid()}@ny.example` })), nora) }],
  ["500 of them taken back", undone],
  ["500 people get another company", async () => { last = uuid(); await act(owner, { do: "change", with: { changes: [{ kind: "person", where: { field: "id", is: many(500) }, set: { company: id("00c", 1 + Math.floor(Math.random() * 380)), title: `VD ${Math.random()}` } }] } }, last) }],
  ["that is taken back", undone],
  ["500 people into the trash", async () => { last = uuid(); await act(owner, { do: "change", with: { changes: [{ kind: "person", where: { field: "id", is: many(500) }, trash: true }] } }, last) }],
  ["and out again", undone],
  ["an agent changes everybody in one call", async () => { last = uuid(); await act(owner, { do: "change", with: { changes: [{ kind: "person", where: { field: "given", words: "Person" }, set: { title: `Alla ${Math.random()}` } }] } }, last) }],
  ["that is taken back too", undone],
  ["two companies with ten years become one", async () => { last = uuid(); await act(owner, { do: "merge", with: { kind: "company", into: merged[0], from: [merged[1]] } }, last) }, async () => { merged = [await old_company(`Fjärran ${uuid().slice(0, 6)}`), await old_company(`Närmre ${uuid().slice(0, 6)}`)] }],
  ["and two again", undone],
  ["one with ten years is opened", () => Promise.all([act(nora, { do: "timeline", with: { record: merged[0] } }), act(nora, { do: "find", with: { kind: "company", fields: all_of("company"), where: { field: "id", is: merged[0] } } })])],
  ["one with ten years is erased", async () => { await change([{ kind: "company", id: merged[1], trash: true }]); await act(owner, { do: "erase", with: { id: merged[1] } }) }],
  ["who may be the same", async () => { for (const kind of ["company", "person"]) await act(owner, { do: "alike", with: { kind } }) }],
  ["1,500 people onto a list", async () => { const list = uuid(); await change([make("list", { name: `Alla ${list}` }, list)]); await act(owner, { do: "list.add", with: { list, where: { field: "given", words: "Person" } } }) }],
  ["an agent asks for everything in a loop", async () => { const until = performance.now() + 6_000; await Promise.all(range(4, async (n) => { for (const kind of [...kinds.keys()].slice(n * 5)) { if (performance.now() > until) return; await act(owner, { do: "find", with: { kind, limit: 2000 } }).catch(() => {}) } })) }],
  ["somebody looks for a word that half of all notes have", async () => { for (const words of ["möte", "offert kund", "person", "a", "kunden sedan nummer"]) { await act(nora, { do: "search", with: { words } }); await act(nora, { do: "find", with: { kind: "note", where: { words } } }) } }],
  ["sums over everything", async () => { for (const kind of ["company", "person", "deal", "note"]) await act(owner, { do: "total", with: { kind, by: "owner", ...(kind === "deal" ? { sum: ["amount", "weighted"] } : {}) } }).catch(() => act(owner, { do: "total", with: { kind } })) }],
  ["a field of one's own, and another choice", async () => {
    const name = `c_f${uuid().slice(0, 6)}`; await change([make("field", { kind: "person", name, words: `Eget ${name}`, type: "text" })])
  }],
  ["all rounds of a night are due", async () => { await office.sql("UPDATE job SET due = '2026-01-01T00:00:00.000000Z' WHERE every IS NOT NULL"); await change([{ kind: "company", id: id("00c", 9), set: { city: `Natt ${Math.random()}` } }]); await it_is_quiet() }],
  ["the copy of a night", () => office.command("copy")],
  ["a new version is there, and its book is brought", async () => { await office.sql("UPDATE self SET value = 'before' WHERE name = 'book'"); await office.ask("/bill?sleeps", { method: "POST", body: "[]" }); await act(nora, { do: "me", with: {} }) }],
  ["all that is worked out is made anew", () => office.command("anew")],
]
const it_is_quiet = async () => { for (let n = 0; n < 600; n++) { const [rows] = await office.sql("SELECT count(*) AS n FROM job WHERE due < strftime('%Y-%m-%dT%H:%M:%S', 'now')"); if (!rows![0]!.n) return; await Bun.sleep(100) } }

const wide = (text: string, n: number) => text.padEnd(n), ms = (n: number) => `${n < 10 ? n.toFixed(1) : Math.round(n)}`.padStart(7)
try {
  const [size] = await office.sql("SELECT (SELECT count(*) FROM record) AS records, (SELECT count(*) FROM change) AS lines")
  console.log(`${size![0]!.records} records with ${size![0]!.lines} lines of history\n${wide("", 54)}  takes   errands  longest   others wait: middle  worst   a customer opens: middle  worst   answer    memory   what held it longest`)
  for (const [what, how, before] of LARGE) {
    if (only && !only.split(",").some((one) => what.includes(one))) continue
    let best: { longest: number; line: string } | undefined
    for (let round = 0; round < (/taken back|again/.test(what) ? 1 : rounds); round++) {
      await before?.(); await office.bill(); largest = 0
      const others = crowd(), since = performance.now()
      let sorry = ""
      await how().catch((e) => { sorry = e.message })
      const took = performance.now() - since, { waits, pages, bad } = await others.over(), { bill, memory } = await office.bill()
      const held = Object.entries(bill).sort(([, a], [, b]) => (b as any).longest - (a as any).longest) as unknown as [string, { calls: number; longest: number; largest: number; questions: Record<string, { times: number; read: number; written: number }> }][]
      const [name, worst] = held[0]!, line = [
        wide(what, 54), ms(took), `${held.reduce((n, [, one]) => n + one.calls, 0)}`.padStart(8), ms(worst.longest), "             ", ms(at(waits, 0.5)), ms(at(waits, 1)), "                   ", ms(at(pages, 0.5)), ms(at(pages, 1)),
        `${(Math.max(largest, ...held.map(([, one]) => one.largest)) / 1e6).toFixed(1)} MB`.padStart(9), `${((memory ?? 0) / 1048576).toFixed(0)} MB`.padStart(7), `  ${name}`, sorry && `  SORRY: ${sorry}`, bad.length ? `  ${bad.length} of the others heard: ${bad[0]!.slice(0, 200)}` : "",
      ].join("")
      if (!best || worst.longest < best.longest) best = { longest: worst.longest, line }
      if (asks_what) for (const [text, one] of Object.entries(worst.questions).sort(([, a], [, b]) => b.times + b.read / 20 + b.written - a.times - a.read / 20 - a.written).slice(0, 25)) console.log(`    ${one.times} times, ${one.read} read, ${one.written} written: ${text.replace(/\s+/g, " ").slice(0, 260)}`)
    }
    console.log(best!.line)
  }
} finally { await it.ends() }
process.exit(0)
