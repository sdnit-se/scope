#!/usr/bin/env bun
// Whatever ends the runtime, and whenever: no letter goes twice, none that was promised is lost without a word, and each mail that was told of is
// here once. All of Scope in Cloudflare's own runtime, killed again and again with nothing said beforehand, beside a pretended Resend and Amazon
// that live on and know what they were asked.
//
//     bun cloud/prove/letters.ts scope.wasm stand [HOW MANY] [SEED]
import { AMAZON, holding, INFO, stood, until, type Step } from "./stood.ts"

const [program, stand, many = "40", seed = `${Date.now() % 100_000}`] = process.argv.slice(2), N = Number(many)
const it = await stood(program!, stand!), { tell, does, find, change, fill, sven, owner, taken, letters } = it, all_is = holding(), { is } = all_is
let dice = Number(seed) + 1
const chance = (most: number) => { dice = (dice * 48_271) % 2_147_483_647; return dice % most }
const replies = (thread: string, text: string): Step => ({ do: "reply.write", with: { thread, from: INFO, text } })

try {
  // ── Mails come while it dies ──

  let arriving = true
  const killer = (async () => { while (arriving) { await Bun.sleep(30 + chance(900)); await it.dies() } })()
  for (let i = 0; i < N; i++) { await it.comes(i, `%PDF-1 ${"x".repeat(chance(2_000_000))}`); await Bun.sleep(chance(300)) }
  arriving = false; await killer
  const told = async () => (await tell("resend/told")) as any[], heard = async () => (await told()).filter((one) => one.statuses.includes(200)).length
  // It tells again after five seconds, and after minutes: those have not been promised yet.
  await Bun.sleep(7_000)
  const promised = await heard(), here = async () => find(sven, "message", { fields: ["message_id", "thread"] })
  await until(async () => (await here()).length >= promised, 60)
  const messages = await here(), files = await find(sven, "file", { fields: ["name", "size"] })
  is(`${promised} mails of ${N} were promised, and each is here once, with its file and as it came, after ${it.deaths()} deaths`, promised > 0 && messages.length >= promised && new Set(messages.map((one) => one.message_id)).size === messages.length && files.length === 2 * messages.length, { messages: messages.length, files: files.map((one) => `${one.name} ${one.size}`), told: (await told()).map((one) => one.statuses), jobs: await it.now().sql("SELECT does, due, tries, trouble FROM job WHERE every IS NULL") })

  // ── One letter, and what may happen to it ──

  const threads = messages.map((one) => one.thread.id as string), one = threads.shift()!, two = threads.shift()!, three = threads.shift()!, four = threads.shift()!
  await does(sven, replies(one, "Den första."))
  await it.dies()
  // Nobody asks anything now: the alarm is what wakes it.
  is("a letter that was written goes though it died at once, and nobody has to call", await until(async () => (await taken()).size === 1, 30), [...(await taken()).keys()])

  await change([fill("mail.pause", { value: 10 })])
  await does(sven, replies(two, "Den andra."))
  await until(async () => (await it.now().sql("SELECT count(*) AS n FROM job WHERE began IS NOT NULL"))[0]![0]!.n === 1, 10)
  await it.dies()
  await until(async () => [...(await letters()).values()].some((one) => one.state === "unsure"), 10)
  const waited = [...(await letters()).values()].filter((one) => one.state === "unsure")
  is("one that waited for its turn has not gone, and somebody is asked", waited.length === 1 && (await taken()).size === 1, [waited, (await taken()).size])
  await change([fill("mail.pause", { value: 0.02 })])
  const settle = (thread: string, arrived: boolean) => find(sven, "reply", { fields: ["state"], where: { field: "thread", is: thread } }).then((all) => does(sven, { do: "reply.settle", with: { reply: all[0].id, arrived } }))
  await settle(two, false)
  is("and goes when they say that it has not arrived", await until(async () => (await taken()).size === 2, 30))

  await tell("ways", { to: AMAZON, how: "slow", ms: 60_000 })
  await does(sven, replies(three, "Den tredje."))
  await until(async () => (await taken()).size === 3, 30)
  await it.dies()
  const gone = [...(await taken())].at(-1)!, ended = async (state: string) => (await letters()).get(gone[0])?.state === state
  is("one that Amazon took without a word heard is one that nobody knows the end of", await until(() => ended("unsure"), 10), (await letters()).get(gone[0]))
  await Bun.sleep(1_500)
  is("and does not go again by itself", (await taken()).get(gone[0])!.length === 1)
  const reports = (id: string, letter: string, known: string) => {
    const event = { eventType: "Delivery", mail: { messageId: known, timestamp: new Date().toISOString(), tags: { letter: [letter] } }, delivery: { timestamp: new Date().toISOString(), recipients: ["kund@kund.example.test"] } }
    return fetch(`${it.at}/webhooks/messaging/amazon/a-word-for-amazon-alone`, { method: "POST", body: JSON.stringify({ Type: "Notification", MessageId: id, Message: JSON.stringify(event) }) }).then((got) => got.status)
  }
  const statuses = [await reports("m1", gone[0], gone[1][0].id), await reports("m1", gone[0], gone[1][0].id)]
  is("until Amazon tells that it arrived, as often as it likes", statuses.every((one) => one === 200) && (await letters()).get(gone[0])?.state === "sent", [statuses, (await letters()).get(gone[0])])

  await tell("ways", { to: AMAZON, how: "lose" })
  await does(sven, replies(four, "Den fjärde."))
  is("one whose answer is lost is known as such at once", await until(async () => [...(await letters()).values()].some((one) => one.state === "unsure"), 20), [...(await letters()).values()])
  await settle(four, true)

  // ── Many letters while it dies ──

  // Amazon takes half a second to say so, which is when it matters most.
  await tell("ways", { to: AMAZON, how: "slow", ms: 500, times: 0 })
  const before = it.deaths()
  let writing = true
  const again = (async () => { while (writing) { await Bun.sleep(20 + chance(1_200)); await it.dies() } })()
  await Promise.all(threads.map(async (thread, i) => { await Bun.sleep(i * 120 + chance(300)); await does(sven, replies(thread, `Svar ${i}.`)) }))
  await Bun.sleep(3_000)
  writing = false; await again; await tell("ways", undefined, "DELETE")
  await until(async () => ![...(await letters()).values()].some((one) => ["waiting", "sending"].includes(one.state)), 90)
  const [all, went] = [await letters(), await taken()], unsure = [...all].filter(([, one]) => one.state === "unsure"), lost = unsure.filter(([id]) => !went.has(id))
  const states = Object.fromEntries(["sent", "unsure", "waiting", "sending", "held", "stopped"].map((state) => [state, [...all.values()].filter((one) => one.state === state).length]))
  is(`${threads.length} replies were written while it died ${it.deaths() - before} times, each with one letter`, all.size === threads.length + 4, [all.size, threads.length + 4])
  is("no letter went twice", [...went.values()].every((one) => one.length === 1), [...went].filter(([, one]) => one.length > 1).map(([id]) => id))
  is("each that is said to have gone has gone", [...all].filter(([, one]) => one.state === "sent").every(([id]) => went.has(id)))
  is(`and of each other somebody is asked: ${JSON.stringify(states)}, ${lost.length} of them not gone`, states.sent + states.unsure === all.size, states)
  is("Amazon has nothing that Scope does not know of", [...went.keys()].every((id) => all.has(id)))
  for (const [id] of unsure) await does(owner, { do: "letter.settle", with: { letter: id, arrived: went.has(id) } })
  is("whoever is asked says how it ended, and then all of them have gone, once", await until(async () => { const now = await taken(); return now.size === all.size && [...now.values()].every((one) => one.length === 1) }, 60), (await taken()).size)
  is("nothing is left to be done", await until(async () => (await it.now().sql("SELECT count(*) AS n FROM job WHERE every IS NULL AND due IS NOT NULL"))[0]![0]!.n === 0, 30), await it.now().sql("SELECT does, due, tries, trouble FROM job WHERE every IS NULL"))
} catch (e) { all_is.failed++; console.log("FAIL", e, it.log()) } finally { await it.ends() }
console.log(all_is.failed ? `${all_is.failed} did not hold, with the seed ${seed}` : "all of it holds")
process.exit(all_is.failed ? 1 : 0)
