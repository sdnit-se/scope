#!/usr/bin/env bun
// A day of the invented company, asked of all of Scope in Cloudflare's own runtime with the meter on it.
//
//     bun cloud/bill/office.ts scope.wasm [COUNTED.json]        then `bun cloud/bill/bill.ts COUNTED.json`
//
// What is asked is asked.jsonl: every question that the screens put in the day of `stand/day`, with how often. What is written is what a colleague writes, below. What an
// area does not know yet that has not come over is passed over and named. Every round of a night is run once too, in an object of its own.
import { readFileSync } from "node:fs"
import type { Counted } from "./bill.ts"
import { filled } from "./filled.ts"
import { office } from "./started.ts"

const [program, out = ".look/counted.json"] = process.argv.slice(2), it = await office(program!)
const AT_REST = "UPDATE job SET due = '2099-01-01T00:00:00.000000Z' WHERE every IS NOT NULL"
const id = (code: string, n: number) => `0a0b0c0d-0000-4000-8${code}-${String(n).padStart(12, "0")}`
/** What each round costs. Nothing leaves here, or that would hang on whoever answers outside: one that asks others shows only what it takes to begin. */
const rounds = async () => {
  const own = await office(program!, undefined, { settings: { SCOPE_OUTSIDE: "nowhere" } })
  try {
    await own.ask("/graphql"); const { cookie } = await filled(own)
    const wakes = (city: string) => fetch(`${own.at}/do`, { method: "POST", headers: { cookie, origin: own.at, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: "change", with: { changes: [{ kind: "company", id: id("00c", 8), set: { city } }] } }] }) }).then((got) => got.text())
    await wakes("Kväll")
    const names = async (more = "") => (await own.sql(`SELECT does FROM job WHERE every IS NOT NULL ${more}`))[0]!.map((one) => `job ${one.does}`), all = await names(), old = "AND due < '2026-01-02'"
    await own.sql("UPDATE job SET due = '2026-01-01T00:00:00.000000Z' WHERE every IS NOT NULL"); await own.bill(); await wakes("Natt")
    for (let n = 0; n < 600 && (await names(old)).length; n++) await Bun.sleep(100)
    const late = await names(old), { bill: { change: _, ...ran }, requests } = await own.bill(), missed = all.filter((one) => late.includes(one) || !ran[one])
    if (!all.length || missed.length) { console.log(`NOT EVERY ROUND OF A NIGHT RAN: ${missed.join(", ") || "there is none"}`); process.exitCode = 1 }
    // One of them is what woke it.
    return { requests: requests - 1, bill: Object.fromEntries(Object.entries(ran).map(([what, one]) => [all.includes(what) ? what : `the rounds of a night (${what})`, one])) }
  } finally { await own.ends() }
}
try {
  const ran = rounds()
  // The first question makes the database, and has to be one that is answered.
  await it.ask("/graphql")
  const begun = await it.bill(), { cookie, left } = await filled(it)
  const refused = new Map<string, number>()
  const does = async (step: { do: string; with: unknown }) => {
    const got = await fetch(`${it.at}/do`, { method: "POST", headers: { cookie, origin: it.at, "content-type": "application/json" }, body: JSON.stringify({ steps: [step] }) }), said = await got.text()
    if (!got.ok) { const why = `${step.do}: ${said.slice(0, 160)}`; refused.set(why, (refused.get(why) ?? 0) + 1) }
    return got.ok
  }
  const set = (kind: string, record: string, fields: object) => does({ do: "change", with: { changes: [{ kind, id: record, set: fields }] } })
  const make = (kind: string, fields: object, record = crypto.randomUUID()) => ({ kind, id: record, make: true, set: fields })
  await does({ do: "me", with: {} })
  // Each round has its minute of the night. A trial that crossed one had it on the meter with whatever stood there just then, and the copy of a night cost 17 rows in place of 7.
  await it.sql(AT_REST); await it.bill()

  let asked = 0
  for (const line of readFileSync(`${import.meta.dir}/asked.jsonl`, "utf8").trim().split("\n")) {
    const [times, step] = JSON.parse(line) as [number, { do: string; with: unknown }]
    // One that is asked a hundred times costs a hundred times what it costs ten times.
    for (let n = 0; n < times; n++) { asked++; if (!(await does(step))) break }
  }
  const day = await it.bill()

  for (let n = 0; n < 10; n++) await does({ do: "inbox", with: { contacts: true } })
  day.bill["proposed contacts"] = (await it.bill()).bill.inbox!

  // What a colleague writes, each ten times, so that one sees what one of them costs.
  const written: Record<string, () => Promise<unknown>> = {
    "a field of a company": () => set("company", id("00c", 7), { city: `Stad ${Math.random()}` }),
    "a deal goes to another stage": async () => { await set("deal", id("00d", 7), { stage: "meeting" }); await set("deal", id("00d", 7), { stage: "proposal" }) },
    "a note about a company and a person": () => { const note = crypto.randomUUID(); return does({ do: "change", with: { changes: [make("note", { heading: "Samtal", sort: "call", body: "Hon vill ha en offert på drift före jul." }, note), make("about", { item: note, target: id("00c", 9) }), make("about", { item: note, target: id("00b", 9) })] } }) },
    "a note is written on": () => set("note", id("00e", 6000), { body: `Hon vill ha en offert på drift före jul, och ${Math.random()}` }),
    "a task": () => does({ do: "change", with: { changes: [make("task", { title: "Ring upp", owner: "me", state: "todo", due: "2026-12-30T08:00:00Z" })] } }),
    "a person": () => does({ do: "change", with: { changes: [make("person", { given: "Nora", family: "Nykund", email: `nora${Math.random()}@example.com`, company: id("00c", 9) })] } }),
  }
  for (const [what, how] of Object.entries(written)) {
    for (let n = 0; n < 10; n++) await how()
    for (const [does, one] of Object.entries((await it.bill()).bill)) day.bill[`${what}${does === "change" ? "" : ` (${does})`}`] = one
  }
  // The copy of a night. The last one was made ten days ago, so the next call wakes whoever makes it, and it is put back into another object to see that it can be.
  await it.sql("UPDATE copy SET begun = begun - 864000000, ended = coalesce(ended, begun) - 864000000, tried = tried - 864000000")
  const last = async () => (await it.sql("SELECT id, ended, bytes, pages, tried, trouble FROM copy ORDER BY id DESC LIMIT 1"))[0]![0] as { id: number; ended: number | null; bytes: number; pages: number; tried: number | null; trouble: string | null }
  const { id: before } = await last()
  await does({ do: "change", with: { changes: [{ kind: "company", id: id("00c", 8), set: { city: "Kväll" } }] } })
  let made = await last()
  for (let n = 0; n < 1800 && !(made.id > before && (made.tried || made.trouble)); n++) { await Bun.sleep(100); made = await last() }
  const { bill: { change: _, "a copy is put back": back, ...parts }, files, requests } = await it.bill(), night: Counted = { calls: 1, read: 0, written: 0, asked: 0, questions: {} }
  for (const one of Object.values(parts)) { for (const what of ["read", "written", "asked"] as const) night[what] += one[what]; Object.assign(night.questions, one.questions) }
  day.bill["the copy of a night"] = night; day.back = back; day.files.a += files.a; day.files.b += files.b; day.requests += requests
  console.log(`The copy of a night: ${made.ended ? `${(made.bytes / 1e6).toFixed(1)} MB in ${made.pages} pages` : "never ended"}, and ${made.tried ? "it could be put back" : `IT COULD NOT BE PUT BACK: ${made.trouble}`}.`)
  if (!made.tried) process.exitCode = 1
  const nightly = await ran
  Object.assign(day.bill, nightly.bill); day.requests += nightly.requests
  await Bun.write(out, JSON.stringify(day))
  await Bun.write(out.replace(".json", "-begun.json"), JSON.stringify(begun))
  console.log(`${asked} questions of the day asked.${left.length ? ` Not there yet: ${left.join(", ")}.` : ""}`)
  for (const [why, n] of refused) console.log(`  ${n} times refused: ${why}`)
  for (const line of new Set(it.log().split("\n").filter((one) => /"level":"(error|warn)"/.test(one)))) console.log(`  the log: ${line.slice(0, 700)}`)
  // Nothing that is only not there yet is `broken`, and an instance that answers a thousand calls has to answer the next one too.
  if ([...refused.keys()].some((why) => why.includes('"broken"'))) { console.log("Something broke off."); process.exitCode = 1 }
} finally { await it.ends() }
