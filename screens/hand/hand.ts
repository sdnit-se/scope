#!/usr/bin/env bun
// Has many hands press at random (`hand.blood`), each by a number of its own, and says what broke with as few steps as it takes. It leaves steps out until it no longer breaks.
//
//     screens/hand/press                                twenty seconds, from a number that is new each time. It builds PROGRAM first
//     bun screens/hand/hand.ts PROGRAM 300             so many seconds
//     bun screens/hand/hand.ts PROGRAM 20 4711         from this number on. What it says when something breaks begins with the number that breaks it
//     bun screens/hand/hand.ts PROGRAM again 4711      this one alone, cut down
//     bun screens/hand/hand.ts PROGRAM known           the same eight each time, for the checks of a change: what falls there fell because of that change
import { availableParallelism } from 'node:os'

/** Each has found something once: words that were gone, a page that stopped, two things with one key, a colleague who was two groups. */
const KNOWN = [32, 253, 453, 1086, 5138, 7222, 20273, 70009]
const [program = '', how = '20', from] = process.argv.slice(2), STEPS = Number(process.env.HAND_STEPS ?? 400), many = Math.max(2, Math.min(16, Number(process.env.HAND_JOBS ?? availableParallelism())))
type Ran = { lines: string[]; why: string; sort: string }
/** Why it broke, or nothing, and of what sort that is: without the words, the numbers and the ids that are others each time. */
const run = async (args: string[], steps?: string[]): Promise<Ran> => {
  const it = Bun.spawn([program, ...args], { stdin: steps ? new Blob([steps.join('\n') + '\n']) : 'ignore', stdout: 'pipe', stderr: 'pipe' })
  const late = setTimeout(() => it.kill(), 60_000)
  const [out, err, code] = await Promise.all([new Response(it.stdout).text(), new Response(it.stderr).text(), it.exited])
  clearTimeout(late)
  const all = out.split('\n').filter(Boolean), lines = all.filter((one) => one.startsWith('{'))
  if (code === 0) return { lines, why: '', sort: '' }
  if (code === 2) throw new Error(err)
  const why = all.find((one) => one.startsWith('BAD '))?.slice(4) ?? err.split('\n').find((one) => /trap|assert|failure/.test(one)) ?? (it.signalCode ? 'it does not end within a minute' : `it ended with ${code}: ${err.slice(0, 300)}`)
  // Typed words go by the field that they stood in and by what was done.
  const typed = /^what was typed in "([^":]*).*" is gone after (\w+)/.exec(why)
  // Notes, tasks and mails are written in the same way, so what is lost there is one thing whatever the field is called.
  return { lines, why, sort: typed ? (typed[2] === 'write' ? 'typed in a text' : `typed ${typed[1]} ${typed[2]}`) : why.replace(/"[^"]*"/g, '"."').replace(/zq\d+k|[0-9a-f-]{36}/g, '').replace(/\d+/g, 'N').replace(/ (shows|opens as) .*/, ' $1').replace(/^asks for (\S+), .*/, 'asks for $1').slice(0, 200) }
}
/** Takes parts out, large ones first, for as long as it breaks in the same way. */
const cut = async (first: Ran) => {
  let steps = first.lines.slice(1), size = Math.ceil(steps.length / 2), left = 400
  const start = first.lines[0]!, breaks = async (some: string[]) => (await run(['again'], [start, ...some])).sort === first.sort
  if (!(await breaks(steps))) return { steps, whole: true }
  while (size >= 1 && left > 0) {
    const parts = Array.from({ length: Math.ceil(steps.length / size) }, (_, i) => i).reverse()
    let took = false
    for (let i = 0; i < parts.length && left > 0; i += many) {
      const some = parts.slice(i, i + many).map((n) => steps.filter((_, at) => at < n * size || at >= (n + 1) * size)); left -= some.length
      const held = await Promise.all(some.map(breaks)), at = held.indexOf(true)
      if (at >= 0) { steps = some[at]!; took = true; break }
    }
    if (!took) size = size === 1 ? 0 : Math.ceil(size / 2); else size = Math.min(size, Math.max(1, steps.length))
  }
  return { steps, whole: false }
}
const told = async (number: number | string, ran: Ran, times: number) => {
  const { steps, whole } = await cut(ran), start = JSON.parse(ran.lines[0]!)
  console.log(`\n${number}: ${ran.why}${times > 1 ? `  (${times} times)` : ''}\n  ${start.who} at ${start.address}, ${start.wide} wide${whole ? ', and it does not break when its steps are done again' : ''}`)
  console.log(`  root: ${ran.sort}`)
  for (const line of whole ? steps.slice(-8) : steps) { const { what, name, nth, key, text, n } = JSON.parse(line); console.log(`    ${what}${name !== undefined ? ` "${name}"${nth ? ` (${nth + 1})` : ''}` : ''}${key ? ` ${key}` : ''}${text !== undefined ? ` ${JSON.stringify(text.length > 80 ? `${text.slice(0, 80)}…` : text)}` : ''}${n ? ` ${n}` : ''}`) }
  if (process.env.HAND_KEEPS) await Bun.write(`${process.env.HAND_KEEPS}/${number}.steps`, [ran.lines[0], ...steps].join('\n') + '\n')
}

if (how === 'again') { const ran = await run([from!, String(STEPS)]); if (ran.why) await told(from!, ran, 1); else console.log(`${from} holds.`); process.exit(ran.why ? 1 : 0) }
const begun = Date.now(), ends = how === 'known' ? Infinity : begun + Number(how) * 1000, first = from ? Number(from) : how === 'known' ? 0 : Math.floor(Math.random() * 1e9), broke = new Map<string, { number: number; ran: Ran; times: number }>(), lacks = new Set<string>()
let next = first, held = 0, steps = 0
await Promise.all(Array.from({ length: many }, async () => {
  while (Date.now() < ends) {
    const number = how === 'known' ? KNOWN[next++ - first] : next++; if (number === undefined) { next--; return }
    const ran = await run([String(number), String(STEPS)])
    steps += ran.lines.length
    if (!ran.why) { held++; continue }
    const there = broke.get(ran.sort)
    // The shortest of its sort is the quickest to cut down.
    if (!there) broke.set(ran.sort, { number, ran, times: 1 }); else { there.times++; if (ran.lines.length < there.ran.lines.length) { there.number = number; there.ran = ran } }
  }
}))
for (const { number, ran, times } of [...broke.values()].sort((a, b) => b.times - a.times)) await told(number, ran, times)
console.log(`\n${steps} steps by ${next - first} hands ${how === 'known' ? 'that are the same each time' : `from ${first} on`}: ${held} held${broke.size ? `, and ${broke.size} things broke. One of them again: screens/hand/press again NUMBER` : '.'}`)
process.exit(broke.size ? 1 : 0)
