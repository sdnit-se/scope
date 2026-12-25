// What two answers that differ are called, and which of that is on purpose.
import { readFileSync } from "node:fs"
import type { Difference } from "./match.ts"
import type { Step } from "./pair.ts"

export const shown = (value: unknown, most = 600) => { const text = typeof value === "string" ? value : JSON.stringify(value) ?? "nothing"; return text.length > most ? `${text.slice(0, most)}…` : text }

/** What makes two differences the same one, found by other steps. */
export const mark = (step: Step | string, one: Difference) => {
  const does = typeof step === "string" ? step : step.call ? [...new Set(step.call.steps.map((it) => (/^(find|total)$/.test(it.do) ? `${it.do} ${(it.with as { kind?: string } | undefined)?.kind ?? ""}` : it.do)))].join(" ") : step.visit ? `${step.visit.method} ${step.visit.path.replace(/[0-9a-f-]{36}|[A-Za-z0-9_-]{24,}/g, "…").replace(/\?.*/, "")}` : step.signs ? "somebody signs in" : step.world ? `the world: ${step.world.path}` : "time"
  const where = one.at.replace(/\d+/g, "").replace(/\.+/g, "."), said = where === "sentence" || where === "status" ? `${shown(one.old, 60)} ${shown(one.new, 60)}`.replace(/[0-9a-f-]{36}/g, "…") : ""
  return `${does} · ${where} · ${one.why ?? ""}${said}${one.of ? ` [${one.of}]` : ""}`
}

/** What is otherwise on purpose, with the reason. A line that fits nothing in a whole run is one too many, and is named. */
export const MEANT = (JSON.parse(readFileSync(`${import.meta.dir}/meant.json`, "utf8")) as [string, string][]).map(([like, why]) => ({ like: new RegExp(like), why, times: 0 }))
export const meant = (it: string) => { const one = MEANT.find(({ like }) => like.test(it)); if (one) one.times++; return !!one }
