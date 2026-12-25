#!/usr/bin/env bun
// Whatever ends the runtime, and whenever: no letter goes twice, none that was promised is lost without a word, and each mail that was told of is
// here once. All of Scope in Cloudflare's own runtime, killed again and again with nothing said beforehand, beside a pretended Resend and Amazon
// that live on and know what they were asked.
//
//     bun cloud/prove/letters.ts scope.wasm stand [HOW MANY] [SEED]
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { office, type Office } from "../bill/started.ts"

const [program, stand, many = "40", seed = `${Date.now() % 100_000}`] = process.argv.slice(2), N = Number(many)
const dir = mkdtempSync(`${tmpdir()}/letters-`), keeps = `${dir}/kept`, port = 20_000 + Math.floor(Math.random() * 9_000)
let failed = 0, dice = Number(seed) + 1
const is = (what: string, holds: unknown, more: unknown = "") => { if (!holds) failed++; console.log(holds ? "ok  " : "FAIL", what, holds ? "" : JSON.stringify(more)) }
const chance = (most: number) => { dice = (dice * 48_271) % 2_147_483_647; return dice % most }
const until = async (holds: () => Promise<unknown>, seconds: number) => {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await Bun.sleep(50)) if (await holds()) return true
  return false
}

// ── The world outside ──

const world = JSON.parse(readFileSync(`${import.meta.dir}/../../stand/world.json`, "utf8"))
world.resend.tells = `http://127.0.0.1:${port}/webhooks/messaging/resend`
writeFileSync(`${dir}/world.json`, JSON.stringify(world))
const outside = Bun.spawn([stand!, `${dir}/world.json`], { stdout: "pipe", stderr: "inherit" })
const first = await outside.stdout.getReader().read(), doors = JSON.parse(new TextDecoder().decode(first.value))
const tell = async (what: string, body?: unknown, method = body === undefined ? "GET" : "POST"): Promise<any> => {
  const got = await fetch(`${doors.control}/${what}`, { method, body: body === undefined ? undefined : JSON.stringify(body) })
  if (!got.ok) throw new Error(`${what}: ${await got.text()}`)
  return got.json()
}
/** The letters that Amazon has taken, by the id that Scope gives each. */
const taken = async () => {
  const all = new Map<string, any[]>()
  for (const one of await tell("letters")) { const id = one.raw.match(/^Message-ID: <([0-9a-f-]{36})@/m)![1]; all.set(id, [...(all.get(id) ?? []), one]) }
  return all
}

// ── Scope, which dies ──

let it: Office, deaths = 0
const starts = async () => { it = await office(program!, undefined, { port, keeps, settings: { SCOPE_OUTSIDE: doors.http } }) }
const dies = async () => {
  deaths++
  const all = Bun.spawnSync(["pgrep", "-f", "workerd"]).stdout.toString().trim().split("\n")
  const mine = all.filter((pid) => { try { return readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1]!.split(" ")[1] === `${process.pid}` } catch { return false } })
  if (!mine.length) throw new Error("there is no runtime to end")
  for (const pid of mine) process.kill(Number(pid), "SIGKILL")
  await Promise.race([it.ends().catch(() => {}), Bun.sleep(2_000)])
}
const dies_and_starts = async () => { await dies(); await starts() }

type Step = { do: string; with: unknown }
/** Asks as somebody who does not give up: the same call with the same id, until there is an answer. */
const does = async (who: Record<string, string>, step: Step, id: string = crypto.randomUUID()): Promise<any> => {
  for (let tries = 0; ; tries++) {
    try {
      const headers = { ...who, origin: `http://127.0.0.1:${port}`, "content-type": "application/json" }
      const got = await fetch(`http://127.0.0.1:${port}/do`, { method: "POST", headers, body: JSON.stringify({ id, steps: [step] }), signal: AbortSignal.timeout(20_000) })
      const said: any = await got.json()
      if (got.ok) return said.answers[0]
      if (got.status !== 503) throw Object.assign(new Error(`${step.do}: ${JSON.stringify(said)}`), { said })
    } catch (e: any) { if (e.said || tries > 200) throw e }
    await Bun.sleep(100)
  }
}
const find = async (who: Record<string, string>, kind: string, more: object = {}) => (await does(who, { do: "find", with: { kind, limit: 1000, ...more } })).rows as any[]

try {
  await starts()
  await it!.ask("/graphql")
  const owner = { authorization: `Bearer ${await it!.command("key", "proof", "owner")}` }, member = crypto.randomUUID(), mailbox = crypto.randomUUID()
  const settings = await find(owner, "setting", { fields: ["name"] }), change = (changes: unknown[]) => does(owner, { do: "change", with: { changes } })
  const fill = (name: string, set: object) => ({ kind: "setting", id: settings.find((one) => one.name === name)?.id ?? stop(`There is no setting ${name}.`), set })
  await change([
    fill("mail", { value: "https://AKIAEXAMPLEQUEUE@email.eu-north-1.amazonaws.com", secret: "queue-secret" }), fill("mail.from", { value: "crm@scope.example.test" }),
    fill("mail.senders", { value: ["Info <info@scope.example.test>", "scope.example.test"] }), fill("mail.set", { value: "letters" }), fill("mail.pause", { value: 0.02 }), fill("reports.word", { secret: "a-word-for-amazon-alone" }),
    fill("resend", { value: "stand", secret: "re_example" }), fill("delivery.key", { value: "stand", secret: "whsec_c2VjcmV0" }),
    { kind: "mailbox", id: mailbox, make: true, set: { name: "Info", address: "info@scope.example.test", forwards_to: "ch_0123456789ab@in.example.test" } },
    { kind: "member", id: member, make: true, set: { given: "Sven", family: "Säljare", email: "seller@scope.example.test" } }, { kind: "holds", id: crypto.randomUUID(), make: true, set: { member, role: "seller" } },
  ])
  const sven = { cookie: `twenty-session=${await it!.command("in", "seller@scope.example.test")}` }
  const comes = (i: number, file = "") => tell("resend/arrive", {
    to: ["ch_0123456789ab@in.example.test"],
    raw: [`From: Kund ${i} <kund${i}@kund.example.test>`, "To: info@scope.example.test", `Subject: Fråga ${i}`, `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`, `Message-ID: <fråga-${i}@kund.example.test>`.replace("å", "a"), "MIME-Version: 1.0",
      'Content-Type: multipart/mixed; boundary="b"', "", "--b", "Content-Type: text/plain; charset=utf-8", "", `Hej, det är ${i}.`, "--b", "Content-Type: application/pdf", `Content-Disposition: attachment; filename="${i}.pdf"`, "", `%PDF-1 ${i} ${file}`, "--b--", ""].join("\r\n"),
  })
  const replies = (thread: string, text: string): Step => ({ do: "reply.write", with: { thread, from: "info@scope.example.test", text } })
  const letters = async () => new Map<string, any>((await find(owner, "letter", { fields: ["state", "known_as", "sent_at", "subject"] })).map((one) => [one.id, one]))

  // ── Mails come while it dies ──

  let arriving = true
  const killer = (async () => { while (arriving) { await Bun.sleep(30 + chance(900)); await dies_and_starts() } })()
  for (let i = 0; i < N; i++) { await comes(i, "x".repeat(chance(2_000_000))); await Bun.sleep(chance(300)) }
  arriving = false; await killer
  const told = async () => (await tell("resend/told")) as any[], heard = async () => (await told()).filter((one) => one.statuses.includes(200)).length
  // It tells again after five seconds, and after minutes: those have not been promised yet.
  await Bun.sleep(7_000)
  const promised = await heard(), here = async () => find(sven, "message", { fields: ["message_id", "thread"] })
  await until(async () => (await here()).length >= promised, 60)
  const messages = await here(), files = await find(sven, "file", { fields: ["name", "size"] })
  is(`${promised} mails of ${N} were promised, and each is here once, with its file and as it came, after ${deaths} deaths`, promised > 0 && messages.length >= promised && new Set(messages.map((one) => one.message_id)).size === messages.length && files.length === 2 * messages.length, { messages: messages.length, files: files.map((one) => `${one.name} ${one.size}`), told: (await told()).map((one) => one.statuses), jobs: await it!.sql("SELECT does, due, tries, trouble FROM job WHERE every IS NULL") })

  // ── One letter, and what may happen to it ──

  const threads = messages.map((one) => one.thread.id as string), one = threads.shift()!, two = threads.shift()!, three = threads.shift()!, four = threads.shift()!
  await does(sven, replies(one, "Den första."))
  await dies_and_starts()
  // Nobody asks anything now: the alarm is what wakes it.
  is("a letter that was written goes though it died at once, and nobody has to call", await until(async () => (await taken()).size === 1, 30), [...(await taken()).keys()])

  await change([fill("mail.pause", { value: 10 })])
  await does(sven, replies(two, "Den andra."))
  await until(async () => (await it!.sql("SELECT count(*) AS n FROM job WHERE began IS NOT NULL"))[0]![0]!.n === 1, 10)
  await dies_and_starts()
  await until(async () => [...(await letters()).values()].some((one) => one.state === "unsure"), 10)
  const waited = [...(await letters()).values()].filter((one) => one.state === "unsure")
  is("one that waited for its turn has not gone, and somebody is asked", waited.length === 1 && (await taken()).size === 1, [waited, (await taken()).size])
  await change([fill("mail.pause", { value: 0.02 })])
  const settle = (thread: string, arrived: boolean) => find(sven, "reply", { fields: ["state"], where: { field: "thread", is: thread } }).then((all) => does(sven, { do: "reply.settle", with: { reply: all[0].id, arrived } }))
  await settle(two, false)
  is("and goes when they say that it has not arrived", await until(async () => (await taken()).size === 2, 30))

  await tell("ways", { to: "POST email.eu-north-1.amazonaws.com", how: "slow", ms: 60_000 })
  await does(sven, replies(three, "Den tredje."))
  await until(async () => (await taken()).size === 3, 30)
  await dies_and_starts()
  const gone = [...(await taken())].at(-1)!, ended = async (state: string) => (await letters()).get(gone[0])?.state === state
  is("one that Amazon took without a word heard is one that nobody knows the end of", await until(() => ended("unsure"), 10), (await letters()).get(gone[0]))
  await Bun.sleep(1_500)
  is("and does not go again by itself", (await taken()).get(gone[0])!.length === 1)
  const reports = (id: string, letter: string, known: string) => {
    const event = { eventType: "Delivery", mail: { messageId: known, timestamp: new Date().toISOString(), tags: { letter: [letter] } }, delivery: { timestamp: new Date().toISOString(), recipients: ["kund@kund.example.test"] } }
    return fetch(`http://127.0.0.1:${port}/webhooks/messaging/amazon/a-word-for-amazon-alone`, { method: "POST", body: JSON.stringify({ Type: "Notification", MessageId: id, Message: JSON.stringify(event) }) }).then((got) => got.status)
  }
  const statuses = [await reports("m1", gone[0], gone[1][0].id), await reports("m1", gone[0], gone[1][0].id)]
  is("until Amazon tells that it arrived, as often as it likes", statuses.every((one) => one === 200) && (await letters()).get(gone[0])?.state === "sent", [statuses, (await letters()).get(gone[0])])

  await tell("ways", { to: "POST email.eu-north-1.amazonaws.com", how: "lose" })
  await does(sven, replies(four, "Den fjärde."))
  is("one whose answer is lost is known as such at once", await until(async () => [...(await letters()).values()].some((one) => one.state === "unsure"), 20), [...(await letters()).values()])
  await settle(four, true)

  // ── Many letters while it dies ──

  // Amazon takes half a second to say so, which is when it matters most.
  await tell("ways", { to: "POST email.eu-north-1.amazonaws.com", how: "slow", ms: 500, times: 0 })
  const before = deaths
  let writing = true
  const again = (async () => { while (writing) { await Bun.sleep(20 + chance(1_200)); await dies_and_starts() } })()
  await Promise.all(threads.map(async (thread, i) => { await Bun.sleep(i * 120 + chance(300)); await does(sven, replies(thread, `Svar ${i}.`)) }))
  await Bun.sleep(3_000)
  writing = false; await again; await tell("ways", undefined, "DELETE")
  await until(async () => ![...(await letters()).values()].some((one) => ["waiting", "sending"].includes(one.state)), 90)
  const [all, went] = [await letters(), await taken()], unsure = [...all].filter(([, one]) => one.state === "unsure"), lost = unsure.filter(([id]) => !went.has(id))
  const states = Object.fromEntries(["sent", "unsure", "waiting", "sending", "held", "stopped"].map((state) => [state, [...all.values()].filter((one) => one.state === state).length]))
  is(`${threads.length} replies were written while it died ${deaths - before} times, each with one letter`, all.size === threads.length + 4, [all.size, threads.length + 4])
  is("no letter went twice", [...went.values()].every((one) => one.length === 1), [...went].filter(([, one]) => one.length > 1).map(([id]) => id))
  is("each that is said to have gone has gone", [...all].filter(([, one]) => one.state === "sent").every(([id]) => went.has(id)))
  is(`and of each other somebody is asked: ${JSON.stringify(states)}, ${lost.length} of them not gone`, states.sent + states.unsure === all.size, states)
  is("Amazon has nothing that Scope does not know of", [...went.keys()].every((id) => all.has(id)))
  for (const [id] of unsure) await does(owner, { do: "letter.settle", with: { letter: id, arrived: went.has(id) } })
  is("whoever is asked says how it ended, and then all of them have gone, once", await until(async () => { const now = await taken(); return now.size === all.size && [...now.values()].every((one) => one.length === 1) }, 60), (await taken()).size)
  is("nothing is left to be done", await until(async () => (await it!.sql("SELECT count(*) AS n FROM job WHERE every IS NULL AND due IS NOT NULL"))[0]![0]!.n === 0, 30), await it!.sql("SELECT does, due, tries, trouble FROM job WHERE every IS NULL"))
} catch (e) { failed++; console.log("FAIL", e, it!?.log().split("\n").filter((line) => !/"outcome":"ok"|200 OK|bringing|works out/.test(line)).slice(-30).join("\n")) } finally { await Promise.race([it!?.ends().catch(() => {}), Bun.sleep(3_000)]); outside.kill(); rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `${failed} did not hold, with the seed ${seed}` : "all of it holds")
process.exit(failed ? 1 : 0)

function stop(why: string): never { throw new Error(why) }
