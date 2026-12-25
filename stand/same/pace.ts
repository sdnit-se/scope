// How quick today's Scope is and how quick the new one, each at its own door and with the same company in it: 40,000 records that came in by the same calls.
//
//     ./same pace                              today's, the new one as a server of one's own, and the new one in an object
//     ./same pace --records=4000 --rounds=5    a smaller one, to see whether it runs
//
// What is asked is `cloud/bill/asked.jsonl`, every question that the screens put in a day of the invented company, with how often, and after that what a colleague writes. Each is asked of all
// three in turns, so that whatever else the machine has to do meanwhile hits them alike, and the middle one of its times counts. PostgreSQL has its data on the disk here and
// makes sure of each call, as it does in earnest. In the other trials it does neither.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { Own, program } from "./own.ts"
import { tools } from "./pair.ts"
import { root, said, Side, wait } from "./side.ts"
import { image, Postgres, POSTGRES, Today } from "./today.ts"

class OnDisk extends Postgres {
  override async begin() {
    await said(["docker", "run", "--detach", "--rm", "--name", this.name, "--publish", "127.0.0.1::5432", "--memory", "4g", "--shm-size", "1g", "--volume", `${this.name}:/var/lib/postgresql`, "--env", "POSTGRES_HOST_AUTH_METHOD=trust", POSTGRES,
      "postgres", "-c", "shared_buffers=1GB", "-c", "effective_cache_size=3GB", "-c", "max_connections=200", "-c", "random_page_cost=1.1"])
    await this.reached()
  }
  async one(text: string) { return Object.values((await this.run(text))[0])[0] as string }
  override async end() { await super.end(); await said(["docker", "volume", "rm", "--force", this.name]).catch(() => {}) }
}

/** The same chance for the same number, so that each gets the same company. */
const chance = (n: number, of: number) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) % of }
const FIRST = ["Anna", "Åsa", "Bo", "Cecilia", "David", "Eva", "Fredrik", "Gun", "Hans", "Ida", "Johan", "Karin", "Lars", "Maria", "Nils", "Olga", "Per", "Ragnhild", "Sven", "Tove", "Ulla", "Örjan"]
const LAST = ["Andersson", "Berg", "Dahl", "Ek", "Fors", "Gran", "Holm", "Isaksson", "Johansson", "Karlsson", "Lind", "Moberg", "Nykund", "Olsson", "Palm", "Rask", "Ström", "Törn", "Åberg", "Öst"]
const TRADE = ["Bygg", "Hamn", "Data", "Åkeri", "Media", "Konsult", "Teknik", "Fjord", "Skog", "Energi", "Vård", "Handel"], TOWN = ["Lund", "Malmö", "Stockholm", "Göteborg", "Umeå", "Örebro", "Kiruna", "Visby"]
const WORDS = "möte offert avtal flytt budget drift support hon vill ha ett pris före jul de ringer igen på måndag och sedan skickar vi underlag till kunden som frågar om leverans i mars med två konsulter".split(" ")
const text = (n: number, words: number) => Array.from({ length: words }, (_, i) => WORDS[chance(n * 131 + i, WORDS.length)]).join(" ")
const address = (code: string, n: number) => `0a0b0c0d-0000-4000-8${code}-${String(n).padStart(12, "0")}`

/** The company, in parts of what there is in a real one of 40,000 records. */
function company(records: number) {
  const part = (of: number) => Math.max(9, Math.round((records * of) / 40_000)), n = { member: 9, company: part(800), person: part(2_700), deal: part(320), task: part(600), note: part(13_000), about: part(20_000), opening: part(20), application: part(60), list: part(40), listed: part(2_450) }
  const one = { member: (i: number) => address("001", i), company: (i: number) => address("00c", i), person: (i: number) => address("00b", i), deal: (i: number) => address("00d", i), task: (i: number) => address("00a", i), note: (i: number) => address("00e", i), opening: (i: number) => address("013", i), application: (i: number) => address("011", i), list: (i: number) => address("012", i) }
  const any = (kind: keyof typeof one, salt: number, i: number) => one[kind](1 + chance(i * 7 + salt, n[kind]))
  const day = (i: number, back: number) => new Date(Date.UTC(2026, 11, 20) - chance(i, back) * 86_400_000 + chance(i * 3, 86_400) * 1_000).toISOString()
  const sets: Record<keyof typeof n, (i: number) => object> = {
    member: (i) => ({ given: "Kollega", family: LAST[i], email: `kollega${i}@scope.example.test`, zone: "Europe/Stockholm" }),
    company: (i) => ({ name: `${LAST[chance(i, LAST.length)]}s ${TRADE[chance(i * 3, TRADE.length)]} ${i} AB`, domain: `bolag${i}.example`, city: TOWN[chance(i * 5, TOWN.length)], owner: any("member", 1, i), customer: ["desired", "current", "former"][chance(i * 7, 3)] }),
    person: (i) => ({ given: FIRST[chance(i, FIRST.length)], family: LAST[chance(i * 3, LAST.length)], email: `person${i}@bolag${1 + chance(i * 7 + 2, n.company)}.example`, phone: `+4670${String(1_000_000 + i)}`, title: ["Inköpare", "VD", "IT-chef", "Ekonom"][chance(i * 5, 4)], company: any("company", 2, i) }),
    deal: (i) => ({ name: `${TRADE[chance(i, TRADE.length)]} till ${TOWN[chance(i * 3, TOWN.length)]} ${i}`, company: any("company", 3, i), contact: any("person", 3, i), owner: any("member", 3, i), stage: ["qualification", "meeting", "proposal", "negotiation", "won", "lost"][chance(i * 5, 6)], amount: { amount: 10_000 * (1 + chance(i * 7, 90)), currency: "SEK" }, closes: day(i, 700).slice(0, 10) }),
    task: (i) => ({ title: text(i, 4), owner: any("member", 4, i), state: chance(i, 3) ? "done" : "todo", due: day(i, 60) }),
    note: (i) => ({ heading: text(i, 4), sort: ["note", "call", "meeting"][chance(i, 3)], body: text(i * 11, 20 + chance(i, 160)), happened: day(i, 1_500) }),
    // The first half gives each note somebody that it is about, and the rest is beside that.
    about: (i) => ({ item: i <= n.note ? one.note(i) : any("note", 6, i), target: i <= n.note ? any(chance(i, 3) ? "person" : "company", 5, i) : any(chance(i, 4) ? "company" : "deal", 7, i) }),
    opening: (i) => ({ name: `Konsult ${i}` }),
    application: (i) => ({ name: `${FIRST[chance(i, FIRST.length)]} ${i}`, person: any("person", 8, i), opening: any("opening", 8, i), stage: "application", owner: any("member", 8, i) }),
    list: (i) => ({ name: `Lista ${i}` }),
    listed: (i) => ({ list: any("list", 9, i), person: any("person", 9, i) }),
  }
  const linked = new Set<string>(), all: { kind: string; id: string; make: true; set: object }[] = []
  for (const kind of Object.keys(n) as (keyof typeof n)[]) for (let i = 1; i <= n[kind]; i++) {
    const set = sets[kind](i)
    // Nothing is linked twice to the same, nor twice on a list.
    if (kind === "about" || kind === "listed") { const pair = JSON.stringify(set); if (linked.has(pair)) continue; linked.add(pair) }
    all.push({ kind, id: kind in one ? one[kind as keyof typeof one](i) : address(kind === "about" ? "ab0" : "1ed", i), make: true, set })
  }
  return { all, n, one }
}

const middle = (all: number[], at = 0.5) => { const some = [...all].sort((a, b) => a - b); return some[Math.min(some.length - 1, Math.floor(some.length * at))]! }
type Ask = { do: string; with: unknown }

export async function pace(commit: string, records: number, rounds: number, folder: string): Promise<number> {
  const stands = await tools(folder), built = await image(commit), file = await program(folder)
  const postgres = new OnDisk(`scope-pace-${process.pid}`, folder, stands.clock, stands.mover)
  const object = (await import("./object.ts")).default(folder)
  const sides = [new Side("old", new Today(postgres, built), `${folder}/old`, stands), new Side("own", new Own(folder), `${folder}/own`, stands), new Side("object", object, `${folder}/object`, stands)]
  /** One call of the owner's program, and how long its answer took to be there whole. */
  const asked = async (side: Side, steps: Ask[]) => {
    const began = performance.now(), got = await fetch(`http://127.0.0.1:${side.place.port}/do`, { method: "POST", headers: { ...side.heads.get("owner"), "content-type": "application/json" }, body: JSON.stringify({ id: crypto.randomUUID(), steps }) }), said = await got.text()
    return { ok: got.ok, ms: performance.now() - began, said }
  }
  const lines: string[] = [], say = (line: string) => { console.log(line); lines.push(line) }
  try {
    await postgres.begin()
    for (const side of sides) { await side.begin(); side.heads.set("owner", { authorization: `Bearer ${await side.program.key(side.place, "pace", "owner")}` }) }
    const { all, n, one } = company(records)
    say(`${all.length} records: ${Object.entries(n).map(([kind, many]) => `${many} ${kind}`).join(", ")}. PostgreSQL ${await postgres.one("SHOW server_version")}, SQLite in a file, SQLite in an object.`)

    const filled = [0, 0, 0], out = [0, 0, 0], busy = [0, 0, 0]
    // A rule may have linked a note already to the company of whoever it is about, so a part that is refused for that is halved until only that one stays out.
    const brings = async (at: number, some: typeof all): Promise<void> => {
      const came = await asked(sides[at]!, [{ do: "change", with: { changes: some } }]); filled[at]! += came.ms
      if (came.ok) return
      // Ten seconds are all that a call gets. Whoever brings something in sends less at a time then.
      const slow = came.said.includes('"busy"') && some.length > 1
      if (slow) busy[at]!++
      if (!slow && !came.said.includes('"taken"')) throw new Error(`${sides[at]!.name} does not take ${JSON.stringify(some[0])}: ${came.said.slice(0, 600)}`)
      if (some.length === 1) { out[at]!++; return }
      await brings(at, some.slice(0, some.length >> 1)); await brings(at, some.slice(some.length >> 1))
    }
    for (let from = 0; from < all.length; from += 250) {
      for (const at of sides.keys()) await brings(at, all.slice(from, from + 250))
      // So quick PostgreSQL does not notice by itself how much there is, and takes the wrong way. Nobody's company grows like that.
      if (from % 2_500 === 0) await postgres.analyze("old")
    }
    if (busy.some((many) => many)) say(`Took longer than the ten seconds that a call has, and was sent again in halves: ${sides.map((side, i) => `${side.name} ${busy[i]}`).join(", ")}`)
    const there = await Promise.all(sides.map(async (side) => (await Promise.all(Object.keys(n).map(async (kind) => `${kind} ${JSON.parse((await asked(side, [{ do: "total", with: { kind } }])).said).answers?.[0]?.groups?.[0]?.count}`))).join(", ")))
    if (new Set(there).size > 1) say(`NOT THE SAME COMPANY:\n${there.map((it, i) => `  ${sides[i]!.name}: ${it}`).join("\n")}`); else say(`All three have ${there[0]}. ${out[0]} links were there by a rule already.`)
    say(`\nBrought in by calls of 250 records: ${sides.map((side, i) => `${side.name} ${(filled[i]! / 1_000).toFixed(1)} s`).join(", ")}`)
    // A company that has been there for a while: PostgreSQL knows how much of what there is, and nobody has anything left to do.
    await wait(5_000); await postgres.analyze("old"); await wait(2_000)

    const inTurns = async (steps: (round: number) => Ask[]) => {
      const times: number[][] = [[], [], []], said = ["", "", ""]
      for (let round = 0; round < rounds + 2; round++) for (let k = 0; k < sides.length; k++) {
        const at = (k + round) % sides.length, came = await asked(sides[at]!, steps(round))
        if (!came.ok) return { refused: `${sides[at]!.name}: ${came.said.slice(0, 140)}` }
        if (round >= 2) times[at]!.push(came.ms); else said[at] = came.said
      }
      return { times, bytes: said.map((it) => it.length) }
    }
    const cell = (ms: number) => ms.toFixed(1).padStart(8), head = `${"".padEnd(46)}${sides.map((side) => side.name.padStart(8)).join("")}     slowest tenth`

    const day = new Map<string, { times: number; ms: number[]; slow: number[] }>(), left = new Map<string, number>()
    for (const line of readFileSync(`${root}/cloud/bill/asked.jsonl`, "utf8").trim().split("\n")) {
      const [often, step] = JSON.parse(line) as [number, Ask], came = await inTurns(() => [step]), name = [step.do, (step.with as { kind?: string }).kind].filter(Boolean).join(" ")
      if (came.refused) { const why = `${name}, ${came.refused}`; left.set(why, (left.get(why) ?? 0) + often); continue }
      const it = day.get(name) ?? { times: 0, ms: [0, 0, 0], slow: [0, 0, 0] }
      it.times += often; came.times!.forEach((all, i) => { it.ms[i]! += middle(all) * often; it.slow[i]! += middle(all, 0.9) * often })
      day.set(name, it)
    }
    say(`\nWhat the screens ask in a day, in ms for one question (the middle of ${rounds})\n${head}`)
    for (const [name, it] of [...day].sort((a, b) => b[1].ms[0]! - a[1].ms[0]!)) say(`${`${name}, ${it.times} times`.padEnd(46)}${it.ms.map((ms) => cell(ms / it.times)).join("")}  ${it.slow.map((ms) => cell(ms / it.times)).join("")}`)
    const sum = [0, 1, 2].map((i) => [...day.values()].reduce((all, it) => all + it.ms[i]!, 0) / 1_000), times = [...day.values()].reduce((all, it) => all + it.times, 0)
    say(`${`all ${times} of them, in seconds`.padEnd(46)}${sum.map(cell).join("")}`)
    if (left.size) say(`\nNot counted, since one of them refuses it:\n${[...left].map(([why, many]) => `${String(many).padStart(5)} times ${why}`).join("\n")}`)

    const some = (kind: keyof typeof one, round: number) => one[kind](1 + chance(round * 37, n[kind]))
    const more: [string, (round: number) => Ask[]][] = [
      ["a customer's page in one call", (r) => { const id = some("company", r); return [{ do: "find", with: { kind: "company", fields: ["name", "city", "owner", "customer", "latest", "people", "deals"], where: { field: "id", is: id } } }, { do: "timeline", with: { record: id } }, { do: "find", with: { kind: "person", where: { field: "company", is: id }, order: ["name"], limit: 500 } }, { do: "find", with: { kind: "deal", where: { field: "company", is: id }, order: ["name"], limit: 500 } }, { do: "find", with: { kind: "note", fields: ["title", "at", "about"], where: { field: "about", is: id }, order: ["-at"], limit: 60 } }] }],
      ["companies by name", () => [{ do: "find", with: { kind: "company", fields: ["name", "owner", "city", "customer", "latest", "people"], order: ["name"], limit: 100 } }]],
      ["companies by who was last in touch", () => [{ do: "find", with: { kind: "company", fields: ["name", "owner", "latest"], order: ["-latest"], limit: 100 } }]],
      ["people whose company is in a town", (r) => [{ do: "find", with: { kind: "person", fields: ["name", "company", "email"], where: { field: "company.city", is: TOWN[r % TOWN.length] }, order: ["name"], limit: 100 } }]],
      ["notes with a word in them", (r) => [{ do: "find", with: { kind: "note", fields: ["title", "at"], where: { words: WORDS[r % 6] }, order: ["-at"], limit: 60 } }]],
      ["search for a name", (r) => [{ do: "search", with: { words: `${FIRST[r % FIRST.length]} ${LAST[(r * 3) % LAST.length]}` } }]],
      ["search for the beginning of one", (r) => [{ do: "search", with: { words: LAST[r % LAST.length]!.slice(0, 3) } }]],
      ["search for words in notes", (r) => [{ do: "search", with: { words: `${WORDS[r % 7]} leverans` } }]],
      ["deals added up by month and stage", () => [{ do: "total", with: { kind: "deal", by: "closes", per: "month", then: "stage", sum: ["amount"] } }]],
      ["notes counted by month", () => [{ do: "total", with: { kind: "note", by: "at", per: "month" } }]],
      ["one field saved", (r) => [{ do: "change", with: { changes: [{ kind: "company", id: some("company", r), set: { city: `Stad ${r} ${records}` } }] } }]],
      ["a note about a company and a person", (r) => { const id = crypto.randomUUID(); return [{ do: "change", with: { changes: [{ kind: "note", id, make: true, set: { heading: "Samtal", sort: "call", body: text(r, 60) } }, { kind: "about", id: crypto.randomUUID(), make: true, set: { item: id, target: some("company", r) } }, { kind: "about", id: crypto.randomUUID(), make: true, set: { item: id, target: some("person", r) } }] } }] }],
      ["a deal goes to another stage", (r) => [{ do: "change", with: { changes: [{ kind: "deal", id: some("deal", r), set: { stage: ["meeting", "proposal", "negotiation"][r % 3], chance: r % 90 } }] } }]],
      ["250 people brought in", (r) => [{ do: "change", with: { changes: Array.from({ length: 250 }, (_, i) => ({ kind: "person", id: crypto.randomUUID(), make: true, set: { given: FIRST[i % 22], family: LAST[i % 20], email: `ny${crypto.randomUUID()}@example.test`, company: some("company", r + i) } })) } }]],
    ]
    say(`\nOne after the other, each time about another record\n${head}`)
    for (const [name, steps] of more) {
      const came = await inTurns(steps)
      say(came.refused ? `${name.padEnd(46)} refused by ${came.refused}` : `${name.padEnd(46)}${came.times!.map((all) => cell(middle(all))).join("")}  ${came.times!.map((all) => cell(middle(all, 0.9))).join("")}`)
    }
    say(`\nThe data: PostgreSQL ${await postgres.one("SELECT pg_size_pretty(pg_database_size('old'))")}, the file ${((Bun.file(`${folder}/own/scope.sqlite`).size) / 1e6).toFixed(1)} MB. Load of the machine ${readFileSync("/proc/loadavg", "utf8").split(" ").slice(0, 3).join(" ")}.`)
    return 0
  } finally {
    mkdirSync(`${root}/.look`, { recursive: true }); writeFileSync(`${root}/.look/pace.txt`, lines.join("\n"))
    await Promise.all(sides.map((side) => side.end().catch(() => {}))); await postgres.end()
  }
}
