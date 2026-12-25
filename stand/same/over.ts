// A company that has worked in today's Scope goes over to the new one, and then both are asked the same: every record with every field as everybody
// may see it, the history of all that was touched, and a thousand questions besides. Whoever was signed in before is so afterwards.
//
// With `back` they work for a day in the new one first, and over/back.ts writes that into today's. So then it is today's that has to be the same.
import { mkdirSync } from "node:fs"
import type { Book } from "./book.ts"
import { Chance } from "./chance.ts"
import { flows } from "./flows.ts"
import type { Difference } from "./match.ts"
import { mark, MEANT, meant, shown } from "./meant.ts"
import { Own, program } from "./own.ts"
import { Pair, tools, type Step } from "./pair.ts"
import { root, said, SECRET, Side, type Letter } from "./side.ts"
import { image, Postgres, Today } from "./today.ts"
import { Types } from "./types.ts"
import { Work } from "./work.ts"

const WORKED = ["ground", "customers", "activity", "files", "forms", "recruitment", "mailbox", "mailings", "many", "signin", "agents", "kleer"]

export async function over(areas: string[], book: Book, seed: string, folder: string, back = false): Promise<number> {
  const stands = await tools(folder), [built, own] = await Promise.all([image(book.commit), program(folder)])
  const postgres = new Postgres(`scope-same-over-${process.pid}`, folder, stands.clock, stands.mover), began = performance.now(), say = (what: string) => console.log(`${((performance.now() - began) / 1000).toFixed(0).padStart(4)} s  ${what}`)
  const today = new Today(postgres, built), day = new Pair(new Side("old", today, `${folder}/old`, stands), new Side("twin", new Today(postgres, built), `${folder}/twin`, stands), stands.clock)
  day.how = Object.fromEntries(Object.entries(book.does).map(([name, does]) => [name, does.how]))
  let moved: Side | undefined, beside: Side | undefined
  try {
    await postgres.begin(); await day.begin()
    await day.company((await said([stands.stand, "company"])).split("\n"))
    const types = new Types(await said([`${built}/scope`, "types"])), chance = new Chance(seed)
    let steps = 0
    for (const area of areas.length ? areas : WORKED) {
      const work = new Work(chance, day.old, book, types, area)
      await work.looks()
      const takes = async (step: Parameters<Pair["does"]>[0]) => { const came = await day.does(step); steps++; if (came.lines.length) work.learns(came.lines as never, step.who) }
      // What a flow makes has the same ids each time, so with `back` they are for the day in the new one.
      if (!back) for (const flow of flows[area] ?? []) for (const step of await flow(work)) await takes(step)
      for (let i = 0; i < 60; i++) { const step = await work.change(work.who()); if (step) await takes(step) }
    }
    await day.quiet()
    say(`${steps} steps in today's`)

    const empty = `${folder}/empty.sqlite`, file = `${folder}/moved.sqlite`
    await said([own, "settle"], { SCOPE_DATABASE: empty, SCOPE_SECRET: SECRET, SCOPE_ADDRESS: "http://localhost:8791" })
    console.log(await said([process.execPath, `${root}/over/over.ts`, `${postgres.url}/old?sslmode=disable`, empty, file, `--files=${file}-files`]))
    say("moved")
    await said([own, "settle"], { SCOPE_DATABASE: file, SCOPE_SECRET: SECRET, SCOPE_ADDRESS: "http://localhost:8791" })
    await said(["cp", file, `${root}/.look/moved.sqlite`])
    say("made anew what is worked out")
    mkdirSync(`${folder}/new`, { recursive: true })
    const theirs = new Own(folder, file)
    moved = new Side("new", theirs, `${folder}/new`, stands)
    await moved.begin()
    // The ways in came along, so everybody comes with the one that they had.
    for (const [who, head] of day.old.heads) moved.heads.set(who, head)
    if (back) {
      await today.stop(day.old.place)
      // Each step is done in two of the new ones, since that is how a pair does it. Only one of them goes back.
      beside = new Side("beside", new Own(folder, file), `${folder}/beside`, stands)
      await beside.begin()
      for (const [who, head] of moved.heads) beside.heads.set(who, head)
      const there = new Pair(moved, beside, stands.clock), did = new Map<string, number>()
      there.how = day.how
      // Letters go to Amazon in another way there, so that is filled in on the evening.
      const [value, secret] = theirs.mail()
      await there.both(async (side) => { const { rows } = await side.must<{ rows: { id: string; name: string }[] }>("scope", "find", { kind: "setting", fields: ["name"], limit: 2000 }); await side.must("scope", "change", { changes: [{ kind: "setting", id: rows.find((one) => one.name === "mail")!.id, set: { value, secret } }] }) })
      for (const area of areas.length ? areas : WORKED) {
        const work = new Work(chance, moved, book, types, area)
        await work.looks()
        const takes = async (step: Step | undefined) => { if (!step) return; const came = await there.does(step); if (came.old?.status === 200) for (const one of step.call?.steps ?? []) did.set(one.do, (did.get(one.do) ?? 0) + 1); if (came.lines.length) work.learns(came.lines as never, step.who) }
        for (const flow of flows[area] ?? []) for (const step of await flow(work)) await takes(step)
        for (let i = 0; i < 40; i++) { await takes(await work.change(work.who())); if (i % 8 === 3) await takes(work.undo(work.who())); if (i % 20 === 7) await takes(work.erase("admin")) }
      }
      await there.quiet()
      const sent = (await moved.tell("letters")) as Letter[], name = ({ to, raw }: Letter) => `${to.join()} ${/^subject: (.*)$/im.exec(raw)?.[1]}`
      await day.old.went()
      await beside.end(); await theirs.stop()
      say(`a day in the new one, with ${sent.length} letters: ${[...did].filter(([one]) => day.how[one] !== "reads").map(([one, n]) => `${one} ${n}`).join(", ")}`)

      const from = theirs.file(moved.place), url = `${postgres.url}/old?sslmode=disable`, words = [process.execPath, `${root}/over/back.ts`, from, url, `--files=${from}-files`]
      const asks_there = (text: string) => said(["docker", "exec", postgres.name, "psql", "--username", "postgres", "--tuples-only", "--no-align", "old", "-c", text])
      const stands_there = () => asks_there(["record", "change", "call", "part"].map((one) => `SELECT count(*), md5(string_agg(t::text, '|' ORDER BY t::text)) FROM "${one}" t`).join(" UNION ALL ")), was = await stands_there(), until = await asks_there("SELECT max(n) FROM change")
      const cut = Bun.spawn(words, { stdout: "pipe", stderr: "inherit" })
      let heard = ""
      for await (const some of cut.stdout) { heard += new TextDecoder().decode(some); if (heard.includes("lines of history")) { cut.kill("SIGKILL"); break } }
      await cut.exited
      if (!heard.includes("lines of history") || heard.includes("has gone back")) throw new Error(`It was not cut off in the middle:\n${heard}`)
      if ((await stands_there()) !== was) throw new Error("It was cut off in the middle, and something had gone back")
      say("cut off in the middle, and nothing had gone back")
      console.log(await said(words))
      // Whoever takes something back in today's is refused when a line does not begin, letter by letter, with what the one before it left.
      const torn = await asks_there(`SELECT kind || '.' || key || ' ' || before || ' ' || was FROM (SELECT c.n, c.kind, k.key, c.was IS NULL AS made, c.was -> k.key AS was, lag(c.n) OVER w AS last, lag(c.now -> k.key) OVER w AS before FROM change c, LATERAL (SELECT jsonb_object_keys(coalesce(c.was, '{}') || c.now) AS key) k WINDOW w AS (PARTITION BY c.record, k.key ORDER BY c.n)) x WHERE n > ${until} AND last IS NOT NULL AND NOT made AND before IS DISTINCT FROM was LIMIT 5`)
      if (torn) throw new Error(`History does not join: ${torn}`)
      today.start(day.old.place); await Promise.all([day.old.ready(), theirs.start(moved.place)]); moved.listen()
      await new Pair(day.old, moved, stands.clock).quiet()
      const again = (await day.old.went()).letters.map(name), twice = again.filter((one) => sent.some((it) => name(it) === one))
      if (twice.length) throw new Error(`These went twice: ${twice.join("; ")}`)
      say(`today's is awake again. ${again.length} letters that had waited have gone, and none that went before`)
    }
    return await alike(new Pair(day.old, moved, stands.clock), new Work(chance, day.old, book, types, "customers"), say, back)
  } catch (e) {
    console.log((await Bun.file(`${folder}/new/log`).text().catch(() => "")).split("\n").filter((line) => /"error"/.test(line)).slice(-3).join("\n").slice(0, 2500))
    throw e
  } finally { await moved?.end().catch(() => {}); await beside?.end().catch(() => {}); await day.end().catch(() => {}); await postgres.end() }
}
const last = async (side: Side) => { for (let after = 0; ; ) { const { changes } = await side.must<{ changes: { n: number }[] }>("scope", "changes", { after }); if (!changes.length) return after; after = changes.at(-1)!.n } }

/** Asks both the same, and says what is otherwise: everything that is there, the history of what was touched last, and a thousand questions. */
export async function alike(both: Pair, by: Work, say: (what: string) => void, back = false): Promise<number> {
  // Whoever has lost their way in on a day of work is asked about by a key of their role, if neither lets them in.
  if (back) for (const who of ["admin", "seller", "colleague", "recruiter", "marketer"]) {
    const come = await both.both(async (side) => { side.heads.delete(who); await side.signsIn(who, `${who}@scope.example.test`); return side.heads.has(who) })
    if (come[0] !== come[1]) throw new Error(`${who} comes in at one of them only`)
    if (!come[0]) for (const side of [both.old, both.now]) side.heads.set(who, side.heads.get(`key of ${who}`) ?? side.heads.get("key of seller")!)
  }
  both.match.byMaking = true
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
  const chance = by.chance, work = new Work(chance, both.old, by.book, by.types, by.area, new Set(), both.absent)
  await work.looks()
  // The history of some that were touched, as three people see it.
  const touched = chance.some([...new Set((await both.old.must<{ changes: { id: string }[] }>("scope", "changes", { after: Math.max(0, (await last(both.old)) - 900) })).changes.map((one) => one.id))], back ? 300 : 60)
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
}
