// Whoever has a page open sees what is there now. An answer says which kinds it rests on, and the page asks again when it hears of one of them. So
// when an answer has become another one, something must have been said that it rests on, or somebody looks at what is no longer so.
import type { Difference } from "./match.ts"
import type { Step } from "./pair.ts"
import { wait, type Got, type Side } from "./side.ts"

interface Open { step: Step; does: string; said: string; rests: string[]; heard: Set<string> }
const MANY = 24, EACH = 3

export class Screens {
  private open: Open[] = []
  private windows = new Map<string, AbortController>()
  private turn = 0
  constructor(private readonly side: () => Side) {}

  /** Somebody has asked this, and leaves the page open. */
  shows(step: Step, got: Got) {
    const one = step.call?.steps.length === 1 ? step.call.steps[0] : undefined, answer = (got.body as { answers?: unknown[] } | undefined)?.answers?.[0]
    const rests = (answer as { rests?: string[] } | undefined)?.rests, head = this.side().heads.get(step.who)
    // What goes by the clock is asked again by it.
    if (!one || got.status !== 200 || !rests || !head?.cookie || rests.some((it) => it === "*" || it.startsWith("clock"))) return
    if (!this.windows.has(step.who)) this.windows.set(step.who, this.side().hears(head, (words) => { for (const it of this.open) if (it.step.who === step.who) for (const word of words) it.heard.add(word) }))
    const its = { step, does: `${one.do} ${(one.with as { kind?: string } | undefined)?.kind ?? ""}`.trim(), said: said(answer), rests, heard: new Set<string>() }
    if (this.open.length < MANY) this.open.push(its); else this.open[this.turn++ % MANY] = its
  }

  /** Looks at some of them again after something was written. */
  async stand(): Promise<Difference[]> {
    const out: Difference[] = []
    for (let i = 0; i < Math.min(EACH, this.open.length); i++) {
      const it = this.open[this.turn++ % this.open.length], asks = async () => await this.side().do(it.step.who, it.step.call)
      const knows = () => it.heard.has("*") || it.rests.some((one) => it.heard.has(one))
      const got = await asks(), answer = (got.body as { answers?: unknown[] } | undefined)?.answers?.[0]
      if (got.status !== 200) { this.open = this.open.filter((one) => one !== it); continue }
      for (const since = performance.now(); said(answer) !== it.said && !knows() && performance.now() - since < 1_000; ) await wait(20)
      if (said(answer) !== it.said && !knows()) out.push({ at: "screen", old: `${it.step.who} asked ${JSON.stringify(it.step.call!.steps)}, which rests on ${it.rests.join(" ")}`, new: `heard ${[...it.heard].join(" ") || "nothing"}, and the answer is ${apart(it.said, said(answer))}`, why: "The answer is another one now, and no open page would ask for it again.", of: it.does })
      if (said(answer) !== it.said || knows()) { it.said = said(answer); it.rests = (answer as { rests: string[] }).rests; it.heard.clear() }
    }
    return out
  }

  close() { for (const one of this.windows.values()) one.abort(); this.windows.clear(); this.open = [] }
}

/** An answer without what it rests on, and without what is written down in passing. */
const said = (answer: unknown) => JSON.stringify(answer, (name, value) => (name === "rests" || name === "used_at" ? undefined : value))
const apart = (a: string, b: string) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return `${b.slice(Math.max(0, i - 60), i + 80)} where it was ${a.slice(Math.max(0, i - 60), i + 80)}` }
