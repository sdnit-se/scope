#!/usr/bin/env bun
// Whether this release fits the company that is there already. A release brings new kinds, fields, indexes and questions by itself. What it does not
// do is change how something is kept that stands there: it would go on with a database that it takes for another one. So how the live company was laid
// out stands in server/layout.live.sql, and this release's own way is held against it. Without that file nobody has a company yet, and all fits.
//
//     bun cloud/floor.ts          says what does not fit, and ends with 1
//     bun cloud/floor.ts lives    this release is what is live now, and the next is held against it. Commit what it writes
import { copyFileSync, existsSync, readFileSync } from "node:fs"

const root = `${import.meta.dir}/..`, now = `${root}/server/layout.sql`, live = `${root}/server/layout.live.sql`
if (process.argv[2] === "lives") { copyFileSync(now, live); process.exit() }
if (!existsSync(live)) process.exit()

/** Every table and index by its name, in the part of the file that it stands in: the floor, the kinds, what is worked out, and the questions. */
const laid_out = (file: string) => {
  const all = new Map<string, { part: number; lines: string[] }>()
  readFileSync(file, "utf8").split(/^-- ── .* ──$/m).slice(1).forEach((text, part) => {
    const plain = text.split("\n").map((line) => line.replace(/^--.*| {3}-- .*$/, "").trimEnd()).join("\n")
    for (const [whole, , name] of plain.matchAll(/^CREATE (?:UNIQUE |VIRTUAL )?(TABLE|INDEX) (\S+)[\s\S]*?;$/gm)) all.set(name, { part, lines: whole.split("\n").map((line) => line.replace(/,$/, "")) })
  })
  return all
}
const FLOOR = 0, KINDS = 1, there = laid_out(live), here = laid_out(now), wrong: string[] = []
for (const [name, { part, lines }] of there) {
  const own = here.get(name)?.lines
  // An index of a kind is drawn anew by each release.
  if (part !== FLOOR && lines[0].includes(" INDEX ")) continue
  if (!own) wrong.push(`${name} is gone`)
  else if (part === KINDS) { for (const line of lines.slice(1, -1)) if (!own.includes(line)) wrong.push(`${name} no longer has "${line.trim()}"`) }
  else if (own.join() !== lines.join()) wrong.push(`${name} is kept in another way`)
}
for (const [name, { part }] of here) if (part === FLOOR && !there.has(name)) wrong.push(`${name} is new on the floor, and only a new company would get it`)
if (wrong.length) {
  console.error(`The company that is live would break on this: ${wrong.join("; ")}. A release does not change by itself what stands there. The way to do it is on the branch wave/cloud-floor: a step that brings a company over.`)
  process.exit(1)
}
