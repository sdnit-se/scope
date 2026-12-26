#!/usr/bin/env bun
// What some tasks over many records cost an agent in the invented company: done with scope_do, as an agent would that puts all it can into one call, and as one program
// with scope_run. It counts the calls, the characters the agent writes and the characters it has to read, and tokens at some 3.6 characters each. Both ways have to
// come to the same, or it ends with 1. What writes is only previewed.
//
//     ./start company object -- stand/runs/measure.ts
import { by_hand } from "../day/scope.ts"

const server = process.env.SCOPE_SERVER!, key = await by_hand("key", "runs-measure", "owner")
type Cost = { calls: number; written: number; read: number }
const tool = async (cost: Cost, name: string, input: object) => {
  const got = await fetch(`${server}/mcp`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${key}` }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: input } }) })
  const { result } = JSON.parse(await got.text()), text: string = result.content[0].text
  cost.calls++; cost.written += JSON.stringify(input).length; cost.read += text.length
  if (result.isError) throw new Error(`${name}: ${text}`)
  return name === "scope_types" ? text : JSON.parse(text)
}
const step = (does: string, input: object) => ({ do: does, with: input })
const SIGGE = "Sigge Säljare", KERSTIN = "Kerstin Kollega", OPEN = { field: "stage", not: ["won", "lost"] }, WEEK = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10) + "T08:00:00Z"
const id = (n: number) => `0a0b0c0d-0000-4000-8fff-${String(n).padStart(12, "0")}`

type Task = { name: string; calls: (cost: Cost) => Promise<unknown>; program: string; preview?: boolean }
const tasks: Task[] = [
  {
    // The other way round: one question about one record, which is what scope_do is for.
    name: "the phone and the company of one person",
    calls: async (cost) => (await tool(cost, "scope_do", { steps: [step("find", { kind: "person", fields: ["phone", "company"], where: { field: "name", is: "Ida Backlund" } })] })).answers[0].rows,
    program: `return (await scope("find", { kind: "person", fields: ["phone", "company"], where: { field: "name", is: "Ida Backlund" } })).rows`,
  },
  {
    name: "which current customers have no note in 30 days",
    calls: async (cost) => {
      const { answers: [customers, notes] } = await tool(cost, "scope_do", { steps: [step("find", { kind: "company", fields: ["name"], where: { field: "customer", is: "current" }, limit: 2000 }), step("find", { kind: "note", fields: ["about"], where: { field: "at", from: "-30d" }, limit: 2000 })] })
      const heard = new Set(notes.rows.flatMap((note: any) => note.about.first.map((one: any) => one.id)))
      return customers.rows.filter((one: any) => !heard.has(one.id)).map((one: any) => one.name).sort()
    },
    program: `const { rows: customers } = await scope("find", { kind: "company", fields: ["name"], where: { field: "customer", is: "current" }, limit: 2000 })
const { rows: notes } = await scope("find", { kind: "note", fields: ["about"], where: { field: "at", from: "-30d" }, limit: 2000 })
const heard = new Set(notes.flatMap((note) => note.about.first.map((one) => one.id)))
return customers.filter((one) => !heard.has(one.id)).map((one) => one.name).sort()`,
  },
  {
    name: "how many people at each company lack a phone",
    calls: async (cost) => Object.fromEntries((await tool(cost, "scope_do", { steps: [step("total", { kind: "person", by: "company", where: { field: "phone", empty: true } })] })).answers[0].groups.map((one: any) => [one.key?.name ?? "no company", one.count])),
    program: `const { groups } = await scope("total", { kind: "person", by: "company", where: { field: "phone", empty: true } })
return Object.fromEntries(groups.map((one) => [one.key?.name ?? "no company", one.count]))`,
  },
  {
    name: "move all open tasks of one colleague to another",
    preview: true,
    calls: async (cost) => {
      const { answers: [{ rows }] } = await tool(cost, "scope_do", { steps: [step("find", { kind: "member", fields: ["name"], where: { field: "name", is: [SIGGE, KERSTIN] } })] }), of = (name: string) => rows.find((one: any) => one.name === name).id
      return (await tool(cost, "scope_do", { preview: true, steps: [step("change", { changes: [{ kind: "task", where: { all: [{ field: "owner", is: of(SIGGE) }, { field: "state", not: "done" }] }, set: { owner: of(KERSTIN) } }] })] })).answers[0]
    },
    program: `const { rows } = await scope("find", { kind: "member", fields: ["name"], where: { field: "name", is: ["${SIGGE}", "${KERSTIN}"] } })
const of = (name) => rows.find((one) => one.name === name).id
return await scope("change", { changes: [{ kind: "task", where: { all: [{ field: "owner", is: of("${SIGGE}") }, { field: "state", not: "done" }] }, set: { owner: of("${KERSTIN}") } }] })`,
  },
  {
    name: "a task about each open deal that nobody owns",
    preview: true,
    calls: async (cost) => {
      const { answers: [{ rows }] } = await tool(cost, "scope_do", { steps: [step("find", { kind: "deal", fields: ["name"], where: { all: [OPEN, { field: "owner", empty: true }] }, order: ["name"], limit: 2000 })] })
      return (await tool(cost, "scope_do", { preview: true, steps: [step("change", { changes: rows.flatMap((deal: any, n: number) => [{ kind: "task", id: id(n), make: true, set: { title: `Ge ${deal.name} en ägare`, due: WEEK } }, { kind: "about", id: id(1000 + n), make: true, set: { item: id(n), target: deal.id } }]) })] })).answers[0].touched / 2
    },
    program: `const { rows } = await scope("find", { kind: "deal", fields: ["name"], where: { all: [{ field: "stage", not: ["won", "lost"] }, { field: "owner", empty: true }] }, order: ["name"], limit: 2000 })
const id = (n) => "0a0b0c0d-0000-4000-8fff-" + String(n).padStart(12, "0")
const { touched } = await scope("change", { changes: rows.flatMap((deal, n) => [{ kind: "task", id: id(n), make: true, set: { title: "Ge " + deal.name + " en ägare", due: "${WEEK}" } }, { kind: "about", id: id(1000 + n), make: true, set: { item: id(n), target: deal.id } }]) })
return touched / 2`,
  },
  {
    name: "the ten open deals that close first, each with the notes about its company",
    calls: async (cost) => {
      const { answers: [{ rows }] } = await tool(cost, "scope_do", { steps: [step("find", { kind: "deal", fields: ["name", "company", "owner", "amount", "closes"], where: { all: [OPEN, { field: "closes", empty: false }] }, order: ["closes", "name"], limit: 10 })] })
      const { answers } = await tool(cost, "scope_do", { steps: rows.flatMap((deal: any) => [step("total", { kind: "note", where: { all: [{ field: "about", is: deal.company.id }, { field: "at", from: "-60d" }] } }), step("find", { kind: "note", fields: ["heading", "at"], where: { field: "about", is: deal.company.id }, order: ["-at"], limit: 1 })]) })
      return rows.map((deal: any, n: number) => ({ deal: deal.name, company: deal.company.name, owner: deal.owner?.name ?? null, amount: deal.amount?.amount ?? null, closes: deal.closes, notes: answers[2 * n].groups[0]?.count ?? 0, latest: answers[2 * n + 1].rows[0]?.heading ?? null }))
    },
    program: `const { rows } = await scope("find", { kind: "deal", fields: ["name", "company", "owner", "amount", "closes"], where: { all: [{ field: "stage", not: ["won", "lost"] }, { field: "closes", empty: false }] }, order: ["closes", "name"], limit: 10 })
const out = []
for (const deal of rows) {
  const about = { field: "about", is: deal.company.id }
  const [count, latest] = await scope.all([{ do: "total", with: { kind: "note", where: { all: [about, { field: "at", from: "-60d" }] } } }, { do: "find", with: { kind: "note", fields: ["heading", "at"], where: about, order: ["-at"], limit: 1 } }])
  out.push({ deal: deal.name, company: deal.company.name, owner: deal.owner?.name ?? null, amount: deal.amount?.amount ?? null, closes: deal.closes, notes: count.groups[0]?.count ?? 0, latest: latest.rows[0]?.heading ?? null })
}
return out`,
  },
]

const tokens = (characters: number) => Math.round(characters / 3.6), none = (): Cost => ({ calls: 0, written: 0, read: 0 })
let wrong = 0, lacking: string | undefined
try {
  // Everybody in the invented company has a phone, so some lose theirs for as long as this runs.
  lacking = (await tool(none(), "scope_do", { steps: [step("change", { changes: [{ kind: "person", where: { field: "given", is: ["Ida", "Adam"] }, set: { phone: null } }] })] })).id
  const list = none(), both = (await tool(list, "scope_types", { names: ["find", "total", "change", "company", "note", "person", "task", "deal", "member", "about"] }), list.read)
  const all = await (await fetch(`${server}/mcp`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${key}` }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) })).json()
  const described = JSON.stringify(all.result.tools.find((one: any) => one.name === "scope_run")).length
  console.log(`To know the tool costs ${described} characters, about ${tokens(described)} tokens, in every session. The types of what these tasks need cost ${both} characters, about ${tokens(both)} tokens, either way.\n`)
  console.log(`${"".padEnd(74)}${"calls".padStart(6)}${"written".padStart(9)}${"read".padStart(8)}${"tokens".padStart(8)}`)
  for (const { name, calls, program, preview } of tasks) {
    const [one, other] = [none(), none()], by_calls = await calls(one), ran = await tool(other, "scope_run", { code: program, ...(preview && { preview }) })
    const same = JSON.stringify(by_calls) === JSON.stringify(ran.gives)
    if (!same) { wrong++; console.log(`NOT THE SAME: ${JSON.stringify(by_calls).slice(0, 400)}\n          and ${JSON.stringify(ran.gives).slice(0, 400)}`) }
    console.log(`${name}: ${JSON.stringify(ran.gives).slice(0, 70)}\n${"  scope_do".padEnd(74)}${`${one.calls}`.padStart(6)}${`${one.written}`.padStart(9)}${`${one.read}`.padStart(8)}${`${tokens(one.written + one.read)}`.padStart(8)}`)
    console.log(`${`  scope_run, with ${ran.calls} calls inside`.padEnd(74)}${`${other.calls}`.padStart(6)}${`${other.written}`.padStart(9)}${`${other.read}`.padStart(8)}${`${tokens(other.written + other.read)}`.padStart(8)}`)
  }
} finally {
  if (lacking) await tool(none(), "scope_do", { steps: [step("undo", { call: lacking })] })
  await by_hand("key", "end", "runs-measure")
}
process.exit(wrong ? 1 : 0)
