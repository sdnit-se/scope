// A company that has worked in today's Scope goes over to the new one, and then both are asked the same: every record with every field as everybody
// may see it, the history of all that was touched, and a thousand questions besides. Whoever was signed in before is so afterwards.
import { mkdirSync } from "node:fs"
import type { Book } from "./book.ts"
import { Chance } from "./chance.ts"
import { flows } from "./flows.ts"
import type { Difference } from "./match.ts"
import { mark, MEANT, meant, shown } from "./meant.ts"
import { Own, program } from "./own.ts"
import { Pair, tools, type Step } from "./pair.ts"
import { root, said, SECRET, Side } from "./side.ts"
import { image, Postgres, Today } from "./today.ts"
import { Types } from "./types.ts"
import { Work } from "./work.ts"

const WORKED = ["ground", "customers", "activity", "files", "forms", "recruitment", "mailbox", "mailings", "many", "signin", "agents", "kleer"]

export async function over(areas: string[], book: Book, seed: string, folder: string): Promise<number> {
  const stands = await tools(folder), [built, own] = await Promise.all([image(book.commit), program(folder)])
  const postgres = new Postgres(`scope-same-over-${process.pid}`, folder, stands.clock, stands.mover), began = performance.now(), say = (what: string) => console.log(`${((performance.now() - began) / 1000).toFixed(0).padStart(4)} s  ${what}`)
  const day = new Pair(new Side("old", new Today(postgres, built), `${folder}/old`, stands), new Side("twin", new Today(postgres, built), `${folder}/twin`, stands), stands.clock)
  day.how = Object.fromEntries(Object.entries(book.does).map(([name, does]) => [name, does.how]))
  let moved: Side | undefined
  try {
    await postgres.begin(); await day.begin()
    await day.company((await said([stands.stand, "company"])).split("\n"))
    const types = new Types(await said([`${built}/scope`, "types"])), chance = new Chance(seed)
    let steps = 0
    for (const area of areas.length ? areas : WORKED) {
      const work = new Work(chance, day.old, book, types, area)
      await work.looks()
      const takes = async (step: Parameters<Pair["does"]>[0]) => { const came = await day.does(step); steps++; if (came.lines.length) work.learns(came.lines as never, step.who) }
      for (const flow of flows[area] ?? []) for (const step of await flow(work)) await takes(step)
      for (let i = 0; i < 60; i++) { const step = await work.change(work.who()); if (step) await takes(step) }
    }
    await day.quiet()
    say(`${steps} steps in today's`)

    const empty = `${folder}/empty.sqlite`, file = `${folder}/moved.sqlite`
    await said([own, "settle"], { SCOPE_DATABASE: empty, SCOPE_SECRET: SECRET, SCOPE_ADDRESS: "http://localhost:8791" })
    console.log(await said([process.execPath, `${root}/over/over.ts`, `${postgres.url}/old?sslmode=disable`, empty, file, `--files=${folder}/files`, "--as-far-as-it-goes"]))
    say("moved")
    console.log(await said([own, "anew"], { SCOPE_DATABASE: file, SCOPE_SECRET: SECRET, SCOPE_ADDRESS: "http://localhost:8791" }))
    await said(["cp", file, `${root}/.look/moved.sqlite`])
    say("made anew what is worked out")
    mkdirSync(`${folder}/new`, { recursive: true })
    moved = new Side("new", new Own(folder, file), `${folder}/new`, stands)
    await moved.begin()
    // The ways in came along, so everybody comes with the one that they had.
    for (const [who, head] of day.old.heads) moved.heads.set(who, head)
    const both = new Pair(day.old, moved, stands.clock)
    await both.compares()
    if (both.absent.size) console.log(`Left out, since the new one has not got it: ${[...both.absent].join(", ")}`)

    const found = new Map<string, { times: number; one: Difference; step?: Step }>()
    const put = (step: Step | string, all: Difference[]) => {
      for (const one of all) {
        const it = mark(step, one), there = found.get(it)
        if (meant(it)) continue
        if (there) there.times++; else found.set(it, { times: 1, one, ...(typeof step === "string" ? {} : { step }) })
      }
    }
    let rows = 0
    put("everything", await both.sweep((_, old) => { rows += old }))
    say(`${rows} records held against each other, ${found.size} sorts of differences`)
    let asked = 0
    const work = new Work(chance, day.old, book, types, "customers", new Set(), both.absent)
    await work.looks()
    // The history of some that were touched, as three people see it.
    const touched = chance.some([...new Set((await day.old.must<{ changes: { id: string }[] }>("scope", "changes", { after: Math.max(0, (await last(day.old)) - 900) })).changes.map((one) => one.id))], 60)
    const asks = async (step: Step) => { put(step, (await both.does(step)).differs); asked++ }
    for (const record of touched) for (const who of ["scope", "seller", "recruiter"]) for (const [name, more] of [["changes", { around: true }], ["timeline", {}]] as const) await asks({ who, call: { steps: [{ do: name, with: { record, ...more } }] } })
    for (let i = 0; i < 1000; i++) {
      const step = await chance.weighed([[6, () => work.find(work.who())], [2, () => work.total(work.who())], [1, () => work.beside(work.who())], [1, () => work.search(work.who())]] as const)()
      if (step) await asks(step)
    }
    say(`${asked} questions, and ${touched.length} records with their history`)
    for (const [it, { times, one, step }] of [...found].sort((a, b) => b[1].times - a[1].times)) {
      console.log(`\n${times} times: ${it}${step ? `\n   ${step.who}: ${shown(step.call?.steps, 700)}` : ""}`)
      console.log(`   at ${one.at}: old ${shown(one.old, 300)}\n   ${" ".repeat(one.at.length + 4)}new ${shown(one.new, 300)}`)
    }
    for (const { why, times } of MEANT) if (times) console.log(`Meant, ${times} times: ${why}.`)
    console.log(found.size ? `${found.size} sorts of differences.` : "The company is the same.")
    return found.size ? 1 : 0
  } catch (e) {
    console.log((await Bun.file(`${folder}/new/log`).text().catch(() => "")).split("\n").filter((line) => /"error"/.test(line)).slice(-3).join("\n").slice(0, 2500))
    throw e
  } finally { await moved?.end().catch(() => {}); await day.end().catch(() => {}); await postgres.end() }
}
const last = async (side: Side) => { for (let after = 0; ; ) { const { changes } = await side.must<{ changes: { n: number }[] }>("scope", "changes", { after }); if (!changes.length) return after; after = changes.at(-1)!.n } }
