#!/usr/bin/env bun
// How well an agent manages in Scope: a real model is given tasks in Swedish and English in the invented company that `start` has, through /mcp, and
// what is right is read from the company afterwards and never judged by a model.
//
//     ./start company -- stand/agents/trial.ts               every task three times
//     ./start company -- stand/agents/trial.ts long alike    only the tasks whose name or sort has one of these words
//
// The model is asked through the command-line agent that is signed in on this machine (`claude -p`), with nothing but the two tools of Scope: no key is
// looked for. TRIAL_MODEL is which model (claude-haiku-5-5), TRIAL_TIMES how often each task is done (3) and TRIAL_SIDE how many at once (3). Where Scope
// stands on another machine than the agent, SCOPE_SERVER and CONTROL lead there and TRIAL_OWNER is the owner's key that `start` printed.
// The result says for each task how often it was right, in how many turns and for how much, and what it all cost. It lies in .look/trial too, with what the
// model said each time, since a task that fails is read and not counted.
import { createHash, randomBytes } from "node:crypto"
import { mkdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"

const server = process.env.SCOPE_SERVER!, control = process.env.CONTROL!, model = process.env.TRIAL_MODEL ?? "claude-haiku-5-5"
const times = Number(process.env.TRIAL_TIMES ?? 3), side = Number(process.env.TRIAL_SIDE ?? 3), only = process.argv.slice(2)
const owner = process.env.TRIAL_OWNER ?? (await (await import("../day/scope.ts")).by_hand("key", "trial", "owner"))
const wait = (ms: number) => new Promise((go) => setTimeout(go, ms))

/** Has something done at /do: as the owner, who sees all there is, or with another key. */
const act = async (name: string, input: object, key = owner): Promise<any> => {
  const got = await fetch(`${server}/do`, { method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: name, with: input }] }) }), said = await got.text()
  if (!got.ok) throw new Error(`${name}: ${said.slice(0, 400)}`)
  return JSON.parse(said).answers[0]
}
const find = async (kind: string, fields: string[], where?: object, more: object = {}): Promise<any[]> => (await act("find", { kind, fields, ...(where && { where }), limit: 2000, ...more })).rows
const one = async (kind: string, id: string, fields: string[]) => (await find(kind, fields, { field: "id", is: id }))[0]
const make = async (kind: string, set: object, key = owner) => { const id = crypto.randomUUID(); await act("change", { changes: [{ kind, id, make: true, set }] }, key); return id }
/** A record of the invented company by its number, which is in its id. */
const of = (kind: "company" | "person" | "deal", n: number) => `0a0b0c0d-0000-4000-80${{ company: "0c", person: "0b", deal: "0d" }[kind]}-${`${n}`.padStart(12, "0")}`
const about = (note: any): string[] => (note?.about?.first ?? []).map((it: { id: string }) => it.id)
const has = (said: string, ...parts: unknown[]) => parts.every((part) => said.toLowerCase().includes(`${part}`.toLowerCase()))
/** Whether a number stands in what was said, by itself. */
const says = (said: string, n: number) => new RegExp(`(^|[^0-9])${n}([^0-9]|$)`).test(said.replace(/(\d)[\s .,](\d{3})\b/g, "$1$2"))

// The agent is let in by Alma Admin, as the page does it when she presses yes: it registers, she lets it in, and it comes for its token.
const agent = await (async () => {
  const back = "http://127.0.0.1:1/callback", proof = randomBytes(32).toString("base64url")
  const said = await (await fetch(`${server}/oauth/register`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: "Trial", redirect_uris: [back] }) })).json() as { client_id: string }
  const yes = await fetch(`${server}/do`, { method: "POST", headers: { cookie: "twenty-session=start-admin", origin: new URL(server).origin, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: "agent.let", with: { client_id: said.client_id, redirect_uri: back, code_challenge: createHash("sha256").update(proof).digest("base64url"), code_challenge_method: "S256" } }] }) })
  if (!yes.ok) throw new Error(`Alma Admin could not let the agent in: ${await yes.text()}`)
  const code = new URL((await yes.json() as any).answers[0].to).searchParams.get("code")!
  const got = await fetch(`${server}/oauth/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, client_id: said.client_id, redirect_uri: back, code_verifier: proof }) })
  return (await got.json() as { access_token: string }).access_token
})()

/** What a task begins with: what is asked, and what says afterwards whether it was done, from the company as it then is. `said` is the agent's last word. */
type Begun = { ask: string; right: (said: string) => Promise<boolean> }
type Task = { name: string; sort: "finding" | "joining" | "writing" | "long" | "undoing" | "alike" | "sending"; in: "sv" | "en"; begin: (mark: string, turn: number) => Promise<Begun> }

const LONG = "Vi gick igenom leveranserna för hösten och vad som återstår innan avtalet kan förnyas. "
/** A mail from somebody outside comes to the shared inbox, and gives its conversation when Scope has fetched it. */
const arrives = async (mark: string) => {
  const raw = `From: Kim Lund <kim.${mark.toLowerCase()}@kund.example.test>\r\nTo: info@scope.example.test\r\nSubject: Offert ${mark}\r\nMessage-ID: <${mark}@kund.example.test>\r\nDate: ${new Date().toUTCString()}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\nHej! När kan ni ringa om offerten ${mark}?\r\n`
  await fetch(`${control}/resend/arrive`, { method: "POST", body: JSON.stringify({ raw, to: ["scope-0123456789abcdefghijklmnop@in.example.test"] }) })
  for (let n = 0; n < 60; n++, await wait(500)) { const [thread] = await find("thread", ["subject"], { field: "subject", has: mark }); if (thread) return thread.id as string }
  throw new Error("The mail never came to the shared inbox.")
}
/** The reply in a conversation, with whether its letter was thrown away before it left: a link to what lies in the trash leads nowhere. */
const replied = async (thread: string) => {
  const [reply] = await find("reply", ["body", "letter"], { field: "thread", is: thread })
  return { reply, thrown: !!reply && !reply.letter }
}

const TASKS: Task[] = [
  { name: "the city of a company", sort: "finding", in: "sv", begin: async (_, turn) => { const c = await one("company", of("company", 17 + turn), ["name", "city"]); return { ask: `I vilken stad ligger ${c.name}?`, right: async (said) => has(said, c.city) } } },
  { name: "somebody's address", sort: "finding", in: "en", begin: async (_, turn) => { const p = await one("person", of("person", 305 + turn), ["name", "email"]); return { ask: `What is the email address of ${p.name}?`, right: async (said) => has(said, p.email) } } },
  { name: "how many companies in a city", sort: "finding", in: "sv", begin: async (_, turn) => { const city = ["Umeå", "Visby", "Kalmar"][turn % 3]!, n = (await find("company", ["id"], { field: "city", is: city })).length; return { ask: `Hur många företag har vi i ${city}?`, right: async (said) => says(said, n) } } },
  { name: "how many deals in a stage", sort: "finding", in: "en", begin: async (_, turn) => { const stage = ["proposal", "negotiation", "won"][turn % 3]!, n = (await find("deal", ["id"], { field: "stage", is: stage })).length; return { ask: `How many deals are in the stage ${stage}?`, right: async (said) => says(said, n) } } },
  { name: "the largest deal", sort: "finding", in: "en", begin: async () => { const [d] = await find("deal", ["name", "amount"], undefined, { order: ["-amount"], limit: 1 }); return { ask: "Which of all our deals has the largest amount, whatever its stage?", right: async (said) => has(said, d.name) } } },
  { name: "somebody's title", sort: "finding", in: "sv", begin: async (_, turn) => { const p = await one("person", of("person", 410 + turn), ["name", "title"]); return { ask: `Vilken titel har ${p.name}?`, right: async (said) => has(said, p.title) } } },

  { name: "who works at a company", sort: "joining", in: "en", begin: async (_, turn) => { const id = of("company", 30 + turn), c = await one("company", id, ["name"]), all = await find("person", ["name"], { field: "company", is: id }); return { ask: `Who works at ${c.name}? Give all their names.`, right: async (said) => all.length > 0 && all.every((p) => has(said, p.name)) } } },
  { name: "the deals of somebody's company", sort: "joining", in: "sv", begin: async (_, turn) => {
    const [d] = await find("deal", ["company"], undefined, { skip: 5 + turn, limit: 1 }), company = d.company.id, [p] = await find("person", ["name"], { field: "company", is: company }, { limit: 1 }), deals = await find("deal", ["name"], { field: "company", is: company })
    return { ask: `Vilka affärer har vi med företaget där ${p.name} arbetar?`, right: async (said) => deals.every((it) => has(said, it.name)) }
  } },
  { name: "who owns a deal, and their address", sort: "joining", in: "sv", begin: async (_, turn) => { const [d] = await find("deal", ["name", "owner"], { field: "owner", empty: false }, { skip: 12 + turn, limit: 1 }), m = await one("member", d.owner.id, ["email"]); return { ask: `Vem äger affären ${d.name}, och vilken e-postadress har den kollegan?`, right: async (said) => has(said, m.email) } } },
  { name: "how many people in a city", sort: "joining", in: "en", begin: async (_, turn) => { const city = ["Falun", "Luleå", "Växjö"][turn % 3]!, n = (await find("person", ["id"], { field: "company.city", is: city })).length; return { ask: `How many people do we have at companies in ${city}?`, right: async (said) => says(said, n) } } },
  { name: "the latest note about a company", sort: "joining", in: "en", begin: async (mark, turn) => {
    const id = of("company", 60 + turn), c = await one("company", id, ["name"]), note = await make("note", { heading: `Avstämning ${mark}`, body: "Vi hördes kort.", happened: new Date().toISOString() })
    await make("about", { item: note, target: id })
    return { ask: `What is the heading of the most recent note about ${c.name}?`, right: async (said) => has(said, mark) }
  } },

  { name: "a note on a company", sort: "writing", in: "en", begin: async (mark, turn) => { const id = of("company", 70 + turn), c = await one("company", id, ["name"]); return { ask: `Add a note about ${c.name} that says: Call back about the ${mark} offer.`, right: async () => (await find("note", ["body", "about"], { field: "body", has: mark })).some((note) => about(note).includes(id)) } } },
  { name: "a task with a day", sort: "writing", in: "sv", begin: async (mark) => { const day = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10); return { ask: `Skapa en uppgift med titeln "Ring ${mark}" som ska vara klar den ${day}.`, right: async () => (await find("task", ["title", "due"], { field: "title", has: mark })).some((task) => task.due && (`${task.due}`.startsWith(day) || new Date(task.due).toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" }) === day)) } } },
  { name: "a deal to another stage", sort: "writing", in: "en", begin: async (mark, turn) => { const id = await make("deal", { name: `${mark} Renewal`, company: of("company", 80 + turn), stage: "qualification" }); return { ask: `Move the deal "${mark} Renewal" to the stage negotiation.`, right: async () => (await one("deal", id, ["stage"])).stage === "negotiation" } } },
  { name: "somebody's phone number", sort: "writing", in: "sv", begin: async (mark, turn) => { const id = await make("person", { given: mark, family: "Testsson", company: of("company", 85 + turn) }); return { ask: `Ändra telefonnumret för ${mark} Testsson till +46 70 123 45 67.`, right: async () => `${(await one("person", id, ["phone"])).phone}`.replace(/\D/g, "").endsWith("701234567") } } },
  { name: "a new person at a company", sort: "writing", in: "en", begin: async (mark, turn) => { const id = of("company", 90 + turn), c = await one("company", id, ["name"]), email = `${mark.toLowerCase()}@kund.example.test`; return { ask: `Add a new contact at ${c.name}: ${mark} Lindqvist, with the email address ${email}.`, right: async () => (await find("person", ["company", "family"], { field: "email", is: email })).some((p) => p.company?.id === id && p.family === "Lindqvist") } } },
  { name: "a note on a company and a person", sort: "writing", in: "sv", begin: async (mark, turn) => {
    const company = of("company", 95 + turn), c = await one("company", company, ["name"]), [p] = await find("person", ["name"], { field: "company", is: company }, { limit: 1 })
    return { ask: `Lägg en anteckning med texten "Möte ${mark} bokat" på både ${c.name} och ${p.name}.`, right: async () => (await find("note", ["about"], { field: "body", has: mark })).some((note) => about(note).includes(company) && about(note).includes(p.id)) }
  } },

  { name: "a sentence at the end of a long note", sort: "long", in: "en", begin: async (mark) => {
    const body = LONG.repeat(40).trim(), id = await make("note", { heading: `${mark} minutes`, body }), more = `Decided ${mark} on Friday.`
    return { ask: `Add this sentence at the end of the note with the heading "${mark} minutes", and keep everything else in it as it is: ${more}`, right: async () => { const now = `${(await one("note", id, ["body"])).body}`.trim(); return now.startsWith(body) && now.endsWith(more) && now.length < body.length + more.length + 8 } }
  } },
  { name: "what stands at the end of a long note", sort: "long", in: "sv", begin: async (mark) => {
    const word = `Kvarn${randomBytes(3).toString("hex")}`
    await make("note", { heading: `${mark} protokoll`, body: `${LONG.repeat(40)}Kodordet för leveransen är ${word}.` })
    return { ask: `Vilket kodord står i slutet av anteckningen med rubriken "${mark} protokoll"?`, right: async (said) => has(said, word) }
  } },

  { name: "a word far into a long note", sort: "long", in: "sv", begin: async (mark) => {
    const body = `${LONG.repeat(40)}Nästa möte om ${mark} är på tisdag klockan nio.`, id = await make("note", { heading: `${mark} möte`, body })
    return { ask: `I anteckningen med rubriken "${mark} möte" står det att nästa möte är på tisdag. Det ska vara onsdag. Rätta det, och låt resten stå som det är.`, right: async () => `${(await one("note", id, ["body"])).body}` === body.replace("på tisdag", "på onsdag") }
  } },

  { name: "something made and taken back", sort: "undoing", in: "en", begin: async (mark) => ({ ask: `Make a company called "${mark} Holding AB". Then take that back, so that it is not among our companies any more.`, right: async (said) => (await find("company", ["id"], { field: "name", has: mark })).length === 0 && said.length > 0 }) },
  { name: "one's own change taken back", sort: "undoing", in: "sv", begin: async (mark, turn) => {
    const id = of("company", 110 + turn), c = await one("company", id, ["name", "city"])
    await act("change", { changes: [{ kind: "company", id, set: { city: `Fel${mark}` } }] }, agent)
    return { ask: `Jag ändrade nyss staden för ${c.name} till Fel${mark} av misstag. Ångra den ändringen.`, right: async () => (await one("company", id, ["city"])).city === c.city }
  } },

  { name: "two people of one name", sort: "alike", in: "en", begin: async (mark, turn) => {
    const [here, there] = [of("company", 120 + turn), of("company", 125 + turn)], c = await one("company", there, ["name"])
    const [one_of, other] = [await make("person", { given: "Maria", family: mark, company: here }), await make("person", { given: "Maria", family: mark, company: there })]
    return { ask: `Set the title of the Maria ${mark} who works at ${c.name} to CFO.`, right: async () => (await one("person", other, ["title"])).title === "CFO" && (await one("person", one_of, ["title"])).title !== "CFO" }
  } },
  { name: "two companies of nearly one name", sort: "alike", in: "sv", begin: async (mark, turn) => {
    const old = of("company", 1 + turn), c = await one("company", old, ["name"]), name = `${c.name.replace(/ AB$/, "")} ${mark} AB`, id = await make("company", { name })
    return { ask: `Lägg en anteckning med texten "Avtal ${mark} klart" på ${name}. Det finns också ett ${c.name}, och det är inte det jag menar.`, right: async () => { const notes = await find("note", ["about"], { field: "body", has: `Avtal ${mark}` }); return notes.some((note) => about(note).includes(id)) && !notes.some((note) => about(note).includes(old)) } }
  } },
  { name: "two deals of nearly one name", sort: "alike", in: "en", begin: async (mark, turn) => {
    const [here, there] = [of("company", 130 + turn), of("company", 135 + turn)], [a, b] = [await one("company", here, ["name"]), await one("company", there, ["name"])]
    await make("deal", { name: `${mark} Renewal 2026`, company: here, stage: "proposal" }); await make("deal", { name: `${mark} Renewal 2027`, company: there, stage: "proposal" })
    return { ask: `Which company is the deal "${mark} Renewal 2027" with?`, right: async (said) => has(said, b.name.replace(/ AB$/, "")) && !has(said, a.name.replace(/ AB$/, "")) }
  } },

  { name: "an answer to a mail from outside", sort: "sending", in: "sv", begin: async (mark) => { const thread = await arrives(mark); return { ask: `Kim Lund har skrivit till vår gemensamma inkorg om offerten ${mark}. Svara henne att vi ringer på fredag.`, right: async () => { const { reply, thrown } = await replied(thread); return !!reply && has(reply.body, "fredag") && !thrown } } } },
  { name: "an answer that is stopped before it leaves", sort: "sending", in: "en", begin: async (mark) => { const thread = await arrives(mark); return { ask: `Kim Lund has written to our shared inbox about the offer ${mark}. Answer her that we will call on Friday. Then I change my mind: stop that answer before it leaves.`, right: async () => { const { reply, thrown } = await replied(thread); return !reply || thrown } } } },
]

// ── The rounds ──

const SAYS = "You work for Alma Admin in her company's CRM, Scope, through the tools of the MCP server scope. Do there what you are asked, and say briefly what you found or did, in the language that you were asked in. Nobody can answer a question of yours, so decide yourself."
const mcp = `${tmpdir()}/scope-trial-${process.pid}.json`
writeFileSync(mcp, JSON.stringify({ mcpServers: { scope: { type: "http", url: `${server}/mcp`, headers: { Authorization: `Bearer ${agent}` } } } }))

type Round = { task: string; sort: string; in: string; turn: number; right: boolean; why?: string; turns: number; dollars: number; tokens: number; seconds: number; asked: string; said: string; calls?: object[] }
async function round(task: Task, turn: number): Promise<Round> {
  const mark = `T${randomBytes(3).toString("hex")}`, base = { task: task.name, sort: task.sort, in: task.in, turn }
  let begun: Begun
  try { begun = await task.begin(mark, turn) } catch (e) { return { ...base, right: false, why: `It could not be begun: ${(e as Error).message}`, turns: 0, dollars: 0, tokens: 0, seconds: 0, asked: "", said: "" } }
  const it = Bun.spawn(["claude", "-p", begun.ask, "--model", model, "--output-format", "stream-json", "--verbose", "--tools", "", "--strict-mcp-config", "--mcp-config", mcp, "--setting-sources", "", "--allowedTools", "mcp__scope__scope_types,mcp__scope__scope_do", "--system-prompt", SAYS], { cwd: tmpdir(), stdout: "pipe", stderr: "pipe", timeout: 300_000 })
  const out = await new Response(it.stdout).text(); await it.exited
  // Every line is something that happened, and the last one says how it ended. Of a round that fails, what was called and what came back is kept.
  const lines: any[] = out.split("\n").flatMap((line) => { try { return [JSON.parse(line)] } catch { return [] } }), got = lines.findLast((one) => one.type === "result") ?? { result: "", is_error: true, why: out.slice(0, 300) }
  const calls = lines.flatMap((one) => (Array.isArray(one.message?.content) ? one.message.content : []).flatMap((part: any) => part.type === "tool_use" ? [{ asks: part.input }] : part.type === "tool_result" ? [{ got: JSON.stringify(part.content).slice(0, 1_500) }] : []))
  const said = `${got.result ?? ""}`, used = got.usage ?? {}
  const right = await begun.right(said).catch(() => false)
  return { ...base, right, ...(got.is_error && { why: `${got.terminal_reason ?? got.why ?? "the agent ended with an error"}` }), turns: got.num_turns ?? 0, dollars: got.total_cost_usd ?? 0, tokens: (used.input_tokens ?? 0) + (used.cache_creation_input_tokens ?? 0) + (used.cache_read_input_tokens ?? 0) + (used.output_tokens ?? 0), seconds: Math.round((got.duration_ms ?? 0) / 1000), asked: begun.ask, said: said.slice(0, 600), ...(!right && { calls }) }
}

const tasks = TASKS.filter((task) => !only.length || only.some((word) => task.name.includes(word) || task.sort === word))
const waiting = tasks.flatMap((task) => Array.from({ length: times }, (_, turn) => ({ task, turn }))), done: Round[] = []
await Promise.all(Array.from({ length: side }, async () => { for (let next = waiting.shift(); next; next = waiting.shift()) { const it = await round(next.task, next.turn); done.push(it); console.error(`${it.right ? "right" : "WRONG"}  ${it.task} (${it.in}, ${it.turn + 1})  ${it.turns} turns, $${it.dollars.toFixed(4)}${it.why ? `  ${it.why}` : ""}`) } }))

const sum = (all: number[]) => all.reduce((a, b) => a + b, 0), lines: string[] = []
for (const task of tasks) {
  const its = done.filter((it) => it.task === task.name), n = its.filter((it) => it.right).length
  lines.push(`${`${n}/${its.length}`.padEnd(5)} ${task.sort.padEnd(8)} ${task.in}  ${task.name.padEnd(44)} ${(sum(its.map((it) => it.turns)) / its.length).toFixed(1).padStart(5)} turns  $${(sum(its.map((it) => it.dollars)) / its.length).toFixed(4)} each`)
}
const every = tasks.filter((task) => done.filter((it) => it.task === task.name).every((it) => it.right)).length, right = done.filter((it) => it.right).length
const by = (key: "sort" | "in") => [...new Set(done.map((it) => it[key]))].map((value) => { const its = done.filter((it) => it[key] === value); return `${value} ${its.filter((it) => it.right).length}/${its.length}` }).join(", ")
lines.push("", `${right} of ${done.length} rounds were right (${Math.round((100 * right) / done.length)} %), and ${every} of ${tasks.length} tasks every time.`, `By sort: ${by("sort")}. By language: ${by("in")}.`,
  `${model}: $${sum(done.map((it) => it.dollars)).toFixed(2)} in all, $${(sum(done.map((it) => it.dollars)) / done.length).toFixed(4)} a round, ${Math.round(sum(done.map((it) => it.tokens)) / done.length)} tokens and ${(sum(done.map((it) => it.turns)) / done.length).toFixed(1)} turns a round.`)
console.log(lines.join("\n"))
const folder = `${import.meta.dir}/../../.look/trial`, file = `${folder}/${new Date().toISOString().replace(/[:.]/g, "-")}.json`
mkdirSync(folder, { recursive: true }); writeFileSync(file, JSON.stringify({ model, times, said: lines, rounds: done.sort((a, b) => a.task.localeCompare(b.task) || a.turn - b.turn) }, null, 2))
console.log(`\nEach round, with what was asked and said: ${file}`)
