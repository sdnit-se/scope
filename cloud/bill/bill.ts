// Says what a day costs at Cloudflare, by what caused it, and whether that is more than it was.
//
//     bun cloud/bill/bill.ts COUNTED.json                  what each operation and job cost, and what of it the free plan carries
//     bun cloud/bill/bill.ts COUNTED.json --questions=5    with the five dearest questions of each
//     bun cloud/bill/bill.ts COUNTED.json --holds          ends with 1 when something costs more than budget.json allows, and says which question it is
//     bun cloud/bill/bill.ts COUNTED.json --keeps          writes budget.json anew, for whoever means it
//
// COUNTED.json is what `/bill` of meter.js gave after the day. `--days=N` says for how many such days a month is reckoned, 21 when nothing is said.
import { readFileSync, writeFileSync } from "node:fs"

/** What Cloudflare gives and takes, from its pages of 23 December 2026. Of the free plan it is for a day, of the paid one (5 dollars) for a month, with the price of a million more. */
export const PLANS = {
  requests: { free: 100_000, paid: 1_000_000, more: 0.15 },
  read: { free: 5_000_000, paid: 25_000_000_000, more: 0.001 },
  written: { free: 100_000, paid: 50_000_000, more: 1 },
  /** GB-s, of an object that is taken for 128 MB whatever it uses. */
  awake: { free: 13_000, paid: 400_000, more: 12.5 },
}
/** How long the object is awake for a call, in seconds. The runtime on a machine of ours cannot show it: on the real one, on 25 December 2026, half of 1,900 calls took less than 24 ms, and nearly all less than 80. */
const AWAKE = 0.05
/** A program that an agent sends runs in a Dynamic Worker, made for it and thrown away: 1,000 of them a month are in the paid plan, and each one more costs this. Its calls are no requests, and their rows are counted like any others. */
export const programs = (a_month: number) => Math.max(0, a_month - 1_000) * 0.002
/** Of R2 it is for a month in both plans. */
export const FILES = { a: { free: 1_000_000, more: 4.5 }, b: { free: 10_000_000, more: 0.36 } }

export interface Counted { calls: number; read: number; written: number; asked: number; questions: Record<string, { times: number; read: number; written: number }> }
export interface Bill { bill: Record<string, Counted>; files: { a: number; b: number }; logged: number; requests: number; begun: number; memory?: number; programs?: number; readers?: { calls: number; active: number; peak: number; bytes: number; growth: number }; /** Putting a copy back, which is done once a week and is of no day. */ back?: Counted }

/** Cloudflare counts begun millions as whole ones. */
const dearer = (used: number, { paid, more }: { paid: number; more: number }) => Math.ceil(Math.max(0, used - paid) / 1e6) * more

export const month = (day: { requests: number; read: number; written: number; awake: number; a: number; b: number }, days: number) =>
  (["requests", "read", "written", "awake"] as const).reduce((sum, one) => sum + dearer(day[one] * days, PLANS[one]), 0) + (["a", "b"] as const).reduce((sum, one) => sum + dearer(day[one] * days, { paid: FILES[one].free, more: FILES[one].more }), 0)

export const whole = ({ bill, files, requests }: Bill) => {
  const sum = (what: "read" | "written") => Object.values(bill).reduce((all, one) => all + one[what], 0)
  return { requests, read: sum("read"), written: sum("written"), awake: requests * AWAKE * 0.128, ...files }
}

const n = (value: number) => Math.round(value).toLocaleString("en-US").replaceAll(",", " ")
const share = (value: number, of: number) => `${((value / of) * 100).toFixed(value / of < 0.01 ? 2 : 1)} %`

/** What one time of each may read and write. */
export type Budget = Record<string, { read: number; written: number }>
/** What is not in the budget yet may cost so much before anybody has to look at it. */
const NEW = { read: 600, written: 40 }
/** How much more than its budget something may cost: an answer has a row more or less from one day to the next. */
const allowed = (budget: number) => budget * 1.15 + 5

export const each = ({ bill }: Bill): Budget => Object.fromEntries(Object.entries(bill).sort(([x], [y]) => x.localeCompare(y)).map(([what, one]) => [what, { read: Math.round(one.read / one.calls), written: Math.round((one.written / one.calls) * 10) / 10 }]))

/** What costs more than it may, each with the question that costs the most of it. */
export const dearer_than = (counted: Bill, budget: Budget) =>
  Object.entries(each(counted)).flatMap(([what, now]) =>
    (["read", "written"] as const).filter((one) => now[one] > (budget[what] ? allowed(budget[what]![one]) : NEW[one])).map((one) => {
      const [text, its] = Object.entries(counted.bill[what]!.questions).sort(([, x], [, y]) => y[one] - x[one])[0]!
      return `${what} has ${now[one]} rows ${one} each time, and ${budget[what] ? `${budget[what]![one]} is what it had` : `nobody has said yet what it may have`}. Most of them, ${Math.round(its[one] / counted.bill[what]!.calls)}, are for: ${text.replace(/\s+/g, " ").slice(0, 400)}`
    }))

if (import.meta.main) {
  const said = (name: string) => process.argv.find((one) => one.startsWith(`--${name}=`))?.split("=")[1], days = Number(said("days") ?? 21), questions = Number(said("questions") ?? 0)
  const counted: Bill = await Bun.file(process.argv[2]!).json(), all = whole(counted)
  console.log(`${"".padEnd(34)}${"times".padStart(8)}${"read".padStart(12)}${"written".padStart(10)}${"read each".padStart(11)}${"written each".padStart(14)}`)
  for (const [what, one] of Object.entries(counted.bill).sort(([, x], [, y]) => y.read / PLANS.read.free + y.written / PLANS.written.free - x.read / PLANS.read.free - x.written / PLANS.written.free)) {
    console.log(`${what.slice(0, 33).padEnd(34)}${n(one.calls).padStart(8)}${n(one.read).padStart(12)}${n(one.written).padStart(10)}${n(one.read / one.calls).padStart(11)}${(one.written / one.calls).toFixed(1).padStart(14)}`)
    for (const [text, its] of Object.entries(one.questions).sort(([, x], [, y]) => y.read + 50 * y.written - x.read - 50 * x.written).slice(0, questions)) console.log(`      ${n(its.times).padStart(6)} times ${n(its.read).padStart(9)} read ${n(its.written).padStart(7)} written  ${text.replace(/\s+/g, " ").slice(0, 150)}`)
  }
  console.log(`\nOf what the free plan gives a day: ${share(all.requests, PLANS.requests.free)} of the requests (${n(all.requests)}), ${share(all.read, PLANS.read.free)} of the rows read (${n(all.read)}), ${share(all.written, PLANS.written.free)} of the rows written (${n(all.written)}), ${share(all.awake, PLANS.awake.free)} of the GB-s (${n(all.awake)})`)
  console.log(`R2: ${all.a} written or listed, ${all.b} read. The log: ${n(counted.logged / 1000)} KB. The program began ${counted.begun} times.`)
  if (counted.back) console.log(`Once a week a copy is put back to see that it can be: ${n(counted.back.read)} rows read and ${n(counted.back.written)} written. On the free plan it is only read, since that would be more than a day has.`)
  console.log(`On the paid plan: 5 dollars a month and ${(month(all, days) + programs((counted.programs ?? 0) * days)).toFixed(2)} more${counted.programs ? `, with ${n(counted.programs * days)} programs of agents in it` : ""}`)

  const kept = `${import.meta.dir}/budget.json`
  if (process.argv.includes("--keeps")) writeFileSync(kept, `{\n${Object.entries(each(counted)).map(([what, one]) => `  ${JSON.stringify(what)}: ${JSON.stringify(one)}`).join(",\n")}\n}\n`)
  if (process.argv.includes("--holds")) {
    const more = dearer_than(counted, JSON.parse(readFileSync(kept, "utf8")))
    for (const one of more) console.log(`\nDEARER: ${one}`)
    console.log(more.length ? "\nWhoever means it runs this with --keeps and says why in the commit." : "\nNothing costs more than it may.")
    if (more.length) process.exit(1)
  }
}
