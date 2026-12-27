// A program that an agent has written, run beside the company. It gets a Dynamic Worker of its own, made for this run and thrown away after it, with no way
// to the network and no key, secret or address of ours inside. All that it is given is one thing to call, and each call goes into Scope as a call of whoever
// sent the program, where it is asked for its rights like any other. So whatever a mail or a form has talked a program into, it gets no further than the operations do.
import { RpcTarget } from "cloudflare:workers"

/** What one run may take: seconds from beginning to end, calls, milliseconds of processor, and characters of the program, of what it gives back and of what it printed. */
const SECONDS = 30, CALLS = 1_000, PROCESSOR = 5_000, LONGEST = 100_000, GIVES = 24_000, PRINTED = 4_000
/** The most that one call of a program sends, which is what the door takes from anybody (`LARGEST` in door.js), and how many of its calls are out at the same time: each that
 *  goes outside has a copy of the program of its own in the object's memory. */
const SENDS = 1_310_720, SIDE = 4
/** Cloudflare lets one object have ten Dynamic Workers at work, and this is how many of them are programs. */
const AT_ONCE = 8
let at_work = 0
/** The runs that are at work, by their ids, so that one which is sent again meanwhile does not run beside itself. */
const running = new Set()

const SLOW = `The program ran for more than ${SECONDS} seconds and was stopped. Do less in one run: let \`find\` test and sort and \`total\` count instead of a loop, ask for many rows in one call instead of one call for each record, or do a part now and the rest in a second run.`
const MANY = `The program made more than ${CALLS} calls and was stopped. Ask for many records in one call: \`find\` takes a test and gives up to 2,000 rows, and \`scope.all\` takes many steps at once.`
const HEAVY = `The program reckoned for more than ${PROCESSOR / 1000} seconds and was stopped. Let \`find\` test and sort and \`total\` count, which is quicker than a loop over every row.`
const LARGE = "The program took more memory than a run has and was stopped. Ask for fewer rows or fewer fields at a time, and keep only what you need of each."
const HUNG = "The program waits for something that never comes. Await only what `scope` gives."
const no = (code, sentence) => Response.json({ code, sentence }, { status: code === "busy" ? 503 : 400 })
const cut = (text, most) => (text.length > most ? `${text.slice(0, most)}… (${text.length - most} more characters)` : text)

/** All that a program has of ours. Only `do` can be called from inside. */
class Door extends RpcTarget {
  constructor(again, run, preview, stops) {
    super()
    Object.assign(this, { run, stops, calls: 0, changed: {}, blind: 0, open: new Set(), waits: [], out: 0, waiting: [] })
    /** One call as `/do` takes and answers it, a part of the run, with what it wrote counted. */
    this.asked = async (steps) => {
      const said = await again(JSON.stringify({ id: crypto.randomUUID(), part_of: run, preview, steps }))
      // A look ends like this, and most calls are looks: the others are read here for what they wrote.
      if (said.endsWith('"changes":[],"later":[]}')) return said
      const { changes = [], waits } = JSON.parse(said)
      for (const { kind } of changes) this.changed[kind] = (this.changed[kind] ?? 0) + 1
      // A mail that a call of the program left waits, and whoever sent the program hears so, with the job that stops it, however the program ends.
      if (waits) this.waits.push(waits)
      if (preview && changes.length) this.would = true
      return said
    }
  }

  /** Some steps as one call, all or none. Every call of a run is a part of it, so one `undo` takes all of them back. */
  async do(steps) {
    if (this.calls === CALLS) this.stops(MANY)
    // What runs on after its end waits for an answer that never comes, and the runtime ends it.
    if (this.over) return new Promise(() => {})
    // In bytes, as the door counts it, and before any of it is read.
    const size = steps.length > SENDS ? steps.length : new TextEncoder().encode(steps).length
    if (size > SENDS) throw new Error(`A call of ${size} bytes is more than Scope takes at once, which is ${SENDS}. Send it in parts.`)
    const list = JSON.parse(steps)
    this.calls++
    if (!Array.isArray(list)) throw new Error("scope.all takes a list of steps.")
    if (this.would) this.blind++
    // Only so many are out at once, and the others wait for their turn. One whose turn comes when the run is over is not sent.
    while (this.out >= SIDE && !this.over) await new Promise((turn) => this.waiting.push(turn))
    if (this.over) return new Promise(() => {})
    this.out++
    // Whoever says what became of the run waits for all of this, so that a call which was on its way is counted when it has written.
    const whole = this.asked(list).finally(() => { this.out--; this.waiting.shift()?.() })
    this.open.add(whole)
    return whole.finally(() => this.open.delete(whole))
  }
}

/** The program as a module. It stands from the second line on, so a line of it is one less than the runtime says. */
const around = (code) => `import { WorkerEntrypoint } from "cloudflare:workers"; export default class extends WorkerEntrypoint { async run(door) { const printed = [], console = Object.fromEntries(["log", "info", "warn", "error", "debug"].map((how) => [how, (...all) => { printed.push(all.map((one) => (typeof one === "string" ? one : JSON.stringify(one))).join(" ")) }])); const all = async (steps) => { const got = JSON.parse(await door.do(JSON.stringify(steps))); if (got.code) throw Object.assign(new Error(got.sentence), got); return got.answers }; const scope = Object.assign(async (name, input = {}) => (await all([{ do: name, with: input }]))[0], { all }); try { return { printed, gives: JSON.stringify(await (async () => {
${code}
})()) ?? "null" } } catch (e) { return { printed, threw: String(e?.message ?? e), line: [...String(e?.stack).matchAll(/main\\.js:(\\d+):/g)].map(([, line]) => line - 1).find((line) => line > 0 && line <= ${code.split("\n").length}) } } } }`

/** What became of a run that ended before its end, in words that say what to do instead. */
const broke = (e) => {
  const why = `${e?.message ?? e}`, line = /main\.js:(\d+)/.exec(why)?.[1]
  if (/CPU time limit/.test(why)) return HEAVY
  if (/memory limit/.test(why)) return LARGE
  if (/had hung/.test(why)) return HUNG
  if (/limited to 32MiB/.test(why)) return much(33_554_432)
  if (/SyntaxError/.test(why)) return `The program cannot be read${line > 1 ? `, at line ${line - 1}` : ""}: ${/SyntaxError: [^\n]*/.exec(why)[0]}. It is the body of an async function: statements, and a \`return\` for what it gives.`
  return `The program could not be run: ${cut(why, 300)}`
}
const much = (length) => `What the program gives back is ${length} characters, and ${GIVES} is the most. Count or pick in the program and give back only what you need: fewer fields, sums, or the first rows and how many there are.`

/** Runs what `{ id, code, preview }` says, as whoever `again` asks for. Answers as another server would: with what it gave, or with a refusal. */
export const ran = async ({ env, again }, body) => {
  if (!env.LOADER || !again) return new Response(null, { status: 501 })
  const { id, code, preview = false } = JSON.parse(new TextDecoder().decode(body))
  if (code.length > LONGEST) return no("invalid", `The program is ${code.length} characters, and ${LONGEST} is the most. A program reads what it needs from Scope, so no data has to stand in it.`)
  if (running.has(id)) return no("busy", "A run with this id is at work at this moment, and nothing is done twice. Its answer goes to whoever sent it first. Sent again in a few seconds, it says what it wrote.")
  if (at_work >= AT_ONCE) return no("busy", `${AT_ONCE} programs run in this company at this moment. Try again in a few seconds.`)
  const began = Date.now()
  let timer, door, got, why, given
  at_work++
  running.add(id)
  try {
    const stopped = new Promise((go) => { door = new Door(again, id, preview, (sentence) => { door.over ??= sentence; go() }); timer = setTimeout(() => door.stops(SLOW), SECONDS * 1000) })
    const program = env.LOADER.load({ compatibilityDate: "2026-12-01", mainModule: "main.js", modules: { "main.js": around(code) }, env: {}, globalOutbound: null, limits: { cpuMs: PROCESSOR } })
    got = await Promise.race([program.getEntrypoint().run(door), stopped])
  } catch (e) { why = broke(e) } finally { clearTimeout(timer) }
  why ??= door.over
  door.over ??= "ended"
  // A call that was on its way when the program was stopped is done or not done, and what is said of the run waits to know which. Until then it has its place among
  // those that are at work, since its calls still are.
  for (const turn of door.waiting.splice(0)) turn()
  await Promise.allSettled([...door.open])
  at_work--
  running.delete(id)
  const { printed, threw, line, gives } = got ?? {}, said = Array.isArray(printed) ? printed.join("\n") : ""
  if (threw !== undefined) why ??= `The program threw${Number.isInteger(line) ? ` at line ${line}` : ""}: ${cut(`${threw}`, 600)}`
  else if (typeof gives !== "string") why ??= "The program gave nothing back that can be read."
  else if (gives.length > GIVES) why ??= much(gives.length)
  else try { given = JSON.parse(gives) } catch { why ??= "The program gave nothing back that can be read." }
  const kinds = Object.keys(door.changed).length > 0, wrote = kinds && !preview
  console.log(JSON.stringify({ level: "info", msg: "ran", id, calls: door.calls, ms: Date.now() - began, program: code.length, gives: why ? 0 : gives.length, wrote, preview, ok: !why }))
  // What a program wrote before it was stopped stands, since each call is whole by itself, and whoever sent it has to know.
  if (why) return no("invalid", `${why}${wrote ? ` What it had written by then stands: lines of history by kind ${JSON.stringify(door.changed)}, in ${door.calls} calls.${door.waits.length ? "" : ` \`undo\` with the call ${id} takes all of it back.`} A run after that takes a new id.` : ""}${door.waits.length ? ` ${door.waits.join(" ")}` : ""}${said && ` It printed: ${cut(said, 1_000)}`}`)
  const shown = preview && (door.blind ? `Nothing was written. After its first change the program made ${door.blind} more ${door.blind === 1 ? "call" : "calls"}, and those saw Scope as it is and not as that change would have left it. So from there on a real run may read, and then do, something else.` : "Nothing was written. This is what a run would change now.")
  return Response.json({ id, gives: given, ...(said && { printed: cut(said, PRINTED) }), calls: door.calls, ...(kinds && { changed: door.changed }), ...(door.waits.length && { waits: door.waits.join(" ") }), ...(shown && { preview: shown }) })
}
