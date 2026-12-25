// What many runs have shown together, one line for each area: how often it was asked, how much of today's Scope has been met, and what differs still.
// A run that was done again, with the same number and the same areas, counts in place of the one before, so what has been mended leaves the table.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import type { Book } from "./book.ts"
import { meant } from "./meant.ts"
import { Seen } from "./seen.ts"
import { Types } from "./types.ts"

interface Differs { area: string; mark: string; times: number; steps?: number; who: string; last: string; at: string; old: string; new: string }
interface Run { with: string; seed: string; commit: string; at: string; took: number; areas: Record<string, number>; met: string[]; differs: Differs[] }

/** `who` is a file with `[how it is called, who has it, what of it]` for each difference that somebody has taken. */
export function table(folder: string, book: Book, never: Record<string, string>, who?: string): string {
  const all = readdirSync(folder).map((one) => `${folder}/${one}`).filter((one) => existsSync(`${one}/run.json`)), runs = all.map((one) => JSON.parse(readFileSync(`${one}/run.json`, "utf8")) as Run).sort((a, b) => (a.at < b.at ? 1 : -1))
  if (!runs.length) return "Nothing has run yet."
  const has: [RegExp, string, string][] = who && existsSync(who) ? (JSON.parse(readFileSync(who, "utf8")) as [string, string, string][]).map(([like, name, what]) => [new RegExp(like), name, what]) : []
  const seen = new Seen(book, new Types(readFileSync(`${all[0]}/types.txt`, "utf8"))), days = new Map<string, Run>(), open = new Map<string, Differs & { with: Set<string>; seeds: Set<string> }>()
  for (const run of runs) {
    for (const one of run.met) seen.all.add(one)
    for (const area of Object.keys(run.areas)) {
      const day = `${area} ${run.with} ${run.seed}`
      if (days.has(day)) continue
      days.set(day, run)
      for (const one of run.differs) if ((one.area || Object.keys(run.areas)[0]) === area && !meant(one.mark)) {
        const there = open.get(one.mark) ?? { ...one, area, with: new Set<string>(), seeds: new Set<string>() }
        there.with.add(run.with); there.seeds.add(run.seed); open.set(one.mark, there)
      }
    }
  }
  const lines: string[] = [], sum = { own: 0, object: 0 }
  for (const area of Object.keys(book.areas)) {
    const its = [...days].filter(([day]) => day.startsWith(`${area} `)), asked = (how: string) => { const some = its.filter(([, run]) => run.with === how), n = some.reduce((all, [, run]) => all + run.areas[area], 0); if (how in sum) sum[how as "own"] += n; return some.length ? `${n} in ${some.length}` : "–" }
    const left = seen.missing([area], never), rest = (names: string[], of: number) => { const n = names.reduce((all, name) => all + left[name].length, 0); return of ? `${of - Math.min(n, of)} of ${of}` : "–" }
    const fields = Object.values(book.fields).filter((one) => one.area === area), does = Object.values(book.does).filter((one) => one.area === area && one.open !== "Inside").length, refusals = new Set(book.refusals.filter((one) => one.area === area).map((one) => one.words)).size
    const still = [...open.values()].filter((one) => one.area === area), names = [...new Set(still.map((one) => has.find(([like]) => like.test(one.mark))?.[1] ?? "nobody yet"))]
    lines.push(`| ${area} | ${asked("own")} | ${asked("object")} | ${rest(["operations", "doors"], does + book.areas[area].doors.length)} | ${rest(["fields never read"], fields.filter((one) => one.type !== "secret").length)} | ${rest(["fields never written"], fields.filter((one) => !one.figure).length)} | ${rest(["refusals"], refusals)} | ${still.length ? `**${still.length}**: ${names.join(", ")}` : its.length ? "nothing" : ""} |`)
  }
  const last = runs[0], told = [...open.values()].sort((a, b) => (a.area < b.area ? -1 : a.area > b.area ? 1 : b.times - a.times)).map((one) => {
    const it = has.find(([like]) => like.test(one.mark)), cut = (text: string) => text.replaceAll("\n", " ").replaceAll("`", "'")
    return `- **${one.area}** (${[...one.with].join(" and ")}, ${one.times} times, ${one.steps ? `${one.steps} steps` : "not shown again"}) ${it ? `**${it[1]}**: ${it[2]} ` : ""}\`${cut(one.mark)}\`\n  ${one.who}: \`${cut(one.last)}\`\n  today's \`${cut(one.old)}\`, the new one \`${cut(one.new)}\``
  })
  return `| area | asked on \`own\` | asked in the object | operations and doors | fields read | fields written | refusals | differs still |\n|---|---|---|---|---|---|---|---|\n${lines.join("\n")}\n\n${sum.own} steps on \`own\` and ${sum.object} in the object, in ${new Set(runs.map((one) => one.seed)).size} days, the last at ${last.at.slice(0, 16).replace("T", " ")} UTC on ${last.commit || "a commit that nobody said"}.\n\n## What differs still\n\n${told.join("\n") || "Nothing."}`
}
