// Which questions read more than they answer, and which read whole tables: bun cloud/bill/questions.ts [FILE] [--all]
//
//     SCOPE_BILL=$PWD/.look/bill.tsv ./try server/AREA && bun cloud/bill/questions.ts
//
// FILE is what SQLite wrote down where SCOPE_BILL named it: each question that a test or a server has asked, with the rows read and written that Cloudflare would
// count. A test has some ten records, so what is told is what the same question would read in a company of nine people.
import { readFileSync } from "node:fs"

/** How many there are of each in a real company of nine people after some years. Of what is not here there are few. */
const ROWS: Record<string, number> = {
  act: 60_000, record: 45_000, change: 110_000, answer: 2_000, note: 6_450, note_text: 6_450, about: 9_860, listed: 12_050, file: 3_880, part: 3_900, person: 1_270, person_email: 1_300, address: 1_120, company: 380, company_books: 380, deal: 152,
  report: 690, letter: 700, month: 640, consent: 330, assignment: 230, field: 660, rights: 300, task: 100, list: 90, mailing: 110, latest: 1_800, measured: 700, mailed: 700, message: 500, thread: 200, way_out: 1_100, sorted: 2_000,
}
/** From here on it is worth a look. */
const MANY = 300

const file = process.argv.slice(2).find((one) => !one.startsWith("--")) ?? ".look/bill.tsv", all = process.argv.includes("--all")
interface Asked { times: number; read: number; written: number; rows: number; steps: number; whole: string[] }
const asked = new Map<string, Asked>()
for (const line of readFileSync(file, "utf8").split("\n")) {
  const [read, written, rows, steps, whole, ...text] = line.split("\t")
  if (text.length === 0) continue
  const it = text.join(" ").replace(/\s+/g, " ").trim(), one = asked.get(it) ?? { times: 0, read: 0, written: 0, rows: 0, steps: 0, whole: whole!.trim().split(" ").filter(Boolean) }
  one.times++; one.read += Number(read); one.written += Number(written); one.rows += Number(rows); one.steps += Number(steps)
  asked.set(it, one)
}

/** What stands behind a short name in a question, as far as its text says. */
const table = (name: string, text: string) => (name in ROWS ? name : text.match(new RegExp(`(?:FROM|JOIN|,|\\()\\s*"?(\\w+)"?\\s+(?:AS\\s+)?${name}\\b`, "i"))?.[1] ?? name).replace(/_all$/, "")
/** Whoever takes the first of what lies in the right order stops there, but what is sorted first is read to its end. And some of what is planned never comes, as when no key is broken. */
const stops = (text: string, { whole, steps }: Asked) => steps === 0 || /\bLIMIT\b/i.test(text) && !whole.includes("+sorts")
const reads = [...asked].map(([text, one]) => ({ text, ...one, would: stops(text, one) ? [] : one.whole.filter((name) => /^\w+$/.test(name)).map((name) => [table(name, text), ROWS[table(name, text)] ?? 0] as const).filter(([, n]) => n > 0) })).map((one) => ({ ...one, sum: one.would.reduce((sum, [, n]) => sum + n, 0) }))
const large = reads.filter((one) => all || one.sum >= MANY).sort((x, y) => y.sum - x.sum)
for (const one of large) console.log(`${String(one.sum).padStart(7)} rows each time, ${one.times} times here: ${one.would.map(([name, n]) => `${name} ${n}`).join(", ")}\n        ${one.text.slice(0, 700)}\n`)
const written = reads.reduce((sum, one) => sum + one.written, 0)
console.log(`${asked.size} questions, ${reads.reduce((sum, one) => sum + one.times, 0)} times. ${large.length} of them read ${MANY} rows or more in a company of nine. Written: ${written} rows.`)
