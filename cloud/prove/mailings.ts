#!/usr/bin/env bun
// A mailing to very many with heavy pictures, in Cloudflare's own runtime: who gets it is exactly who the page said, less whoever may not have it any
// more when it leaves, how long it takes, how long others wait meanwhile, and that nobody gets it twice when the runtime is killed in the middle.
//
//     bun cloud/prove/mailings.ts scope.wasm stand [HOW MANY] [MB OF PICTURES] [SEED]
import { createHash } from "node:crypto"
import { AMAZON, holding, stood, until, type Step } from "./stood.ts"

const [program, stand, many = "1200", heavy = "4.8", seed = `${Date.now() % 100_000}`] = process.argv.slice(2), N = Number(many)
const it = await stood(program!, stand!), { tell, does, find, change, fill, owner } = it, all_is = holding(), { is } = all_is
let dice = Number(seed) + 1
const chance = (most: number) => { dice = (dice * 48_271) % 2_147_483_647; return dice % most }
const id = () => crypto.randomUUID(), made = (kind: string, one: string, set: object) => ({ kind, id: one, make: true, set })
const FROM = "crm@scope.example.test", GOES = (at: number) => `p${at}@kund${at % 40}.example.test`

/** To whom a letter has gone, and how often. */
const gone = async () => { const all = new Map<string, number>(); for (const one of await tell("letters")) all.set(one.to[0], (all.get(one.to[0]) ?? 0) + 1); return all }
/** Amazon calls with what it says of each letter that it took, as it does, and again when nobody answered. */
const heard = new Set<string>(), reports = async () => (await tell("amazon/queue")).waiting as { id: string; body: string }[]
const call = (one: { id: string; body: string }) => fetch(`${it.at}/webhooks/messaging/amazon/a-word-for-amazon-alone`, { method: "POST", body: JSON.stringify({ Type: "Notification", MessageId: one.id, Message: one.body }) }).then((got) => got.status === 200 && heard.add(one.id), () => {})
let telling = true
const tells = (async () => { while (telling) { for (const one of await reports().catch(() => [])) if (!heard.has(one.id)) await call(one); await Bun.sleep(200) } })()
const jobs = async () => (await it.now().sql("SELECT count(*) AS n FROM job WHERE every IS NULL AND due IS NOT NULL"))[0]![0]!.n as number

try {
  const olga = id()
  await change([made("member", olga, { given: "Olga", email: "olga@scope.example.test" }), made("holds", id(), { member: olga, role: "owner" }), fill("mailings", { value: "on" }), fill("mail.pause", { value: 0.1 })])
  const her = async () => ({ cookie: `twenty-session=${await it.now().command("in", "olga@scope.example.test")}` }), who = await her()

  // ── A list, a picture and a mail ──

  const list = id(), people = Array.from({ length: N }, id), on = people.map(id)
  await change([made("list", list, { name: "Alla" })])
  for (let from = 0; from < N; from += 200)
    await change(people.slice(from, from + 200).flatMap((person, i) => [made("person", person, { given: `P${from + i}`, email: GOES(from + i) }), made("listed", on[from + i]!, { list, person })]))
  const says = (at: number, yes: boolean): Step => ({ do: "consent.record", with: { person: people[at], email: GOES(at), yes, source: "Sagt i telefon", happened: "2026-11-01T10:00:00Z" } })
  for (const at of [1, 2, 3]) await does(owner, says(at, false))
  const bytes = Buffer.alloc(Math.round(Number(heavy) * 1_000_000), 7), part = 600_000, parts = Math.ceil(bytes.length / part)
  Buffer.from("89504e470d0a1a0a", "hex").copy(bytes)
  const sha = createHash("sha256").update(bytes).digest("hex")
  for (let n = 0; n < parts; n++) await does(who, { do: "picture.add", with: { sha, name: "Kusten", part: n, parts, data: bytes.subarray(n * part, (n + 1) * part).toString("base64") } })
  const mail = async (name: string) => {
    const draft = id(), text = [{ t: "text", text: "Hej", marks: { bold: false, italic: false, link: null } }]
    const cols = [{ id: "c", share: 1, parts: [{ id: "h", type: "heading", level: 1, text }, { id: "i", type: "image", src: sha, width: 100 }] }]
    await change([made("draft", draft, { name, list, ground: "business", content: { subject: "Hej {{firstName|du}}", preheader: "", sections: [{ id: "s", cols }] } })], who)
    const look = await does(who, { do: "mailing.look", with: { draft } })
    return { draft, look, gets: new Set<string>(look.people.filter((one: any) => !one.business).map((one: any) => one.email)) }
  }

  // ── It goes, while somebody works ──

  const one = await mail("Vår")
  is(`the page says that ${N - 3} of ${N} get it`, one.look.gets === N - 3 && one.gets.size === N - 3, [one.look.gets, one.look.stops])
  let working = true
  const waits: number[] = []
  const works = (async () => { while (working) { const from = performance.now(); await does(owner, { do: "find", with: { kind: "company", fields: ["name"], limit: 50 } }); waits.push(performance.now() - from); await Bun.sleep(100) } })()
  const began = performance.now(), press = async (it_is: Awaited<ReturnType<typeof mail>>) => (await does(who, { do: "mailing.write", with: { draft: it_is.draft, from: FROM, seen: it_is.look.seen } })).mailing as string
  const mailing = await press(one), pressed = performance.now() - began
  await until(async () => (await gone()).size >= Math.min(50, N - 3), 60, 500)
  // Now some are taken off the list, and some say no, that have their turn last.
  const late = Array.from({ length: Math.min(10, Math.floor(N / 10)) }, (_, i) => N - 1 - i), order = one.look.people.map((it: any) => it.email), last = late.map((i) => order[order.length - 1 - (N - 1 - i)] as string)
  const at = (email: string) => Number(email.match(/^p(\d+)@/)![1])
  await change(last.slice(0, 5).map((email) => ({ kind: "listed", id: on[at(email)], trash: true })))
  for (const email of last.slice(5)) await does(owner, says(at(email), false))
  await until(async () => (await jobs()) === 0, 1_200, 1_000)
  const took = performance.now() - began; working = false; await works
  const went = await gone(), wanted = new Set([...one.gets].filter((email) => !last.includes(email)))
  is("each who was to get it has it, once", [...wanted].every((email) => went.get(email) === 1), [...wanted].filter((email) => went.get(email) !== 1).slice(0, 5))
  is("and nobody else, not those who left the list or said no meanwhile either", [...went.keys()].every((email) => wanted.has(email)), [...went.keys()].filter((email) => !wanted.has(email)).slice(0, 5))
  const [said] = await find(who, "mailing", { fields: ["state", "gone", "people"], where: { field: "id", is: mailing } })
  is(`it says so itself: ${JSON.stringify(said)}`, said.state === "sent" && said.gone === went.size && said.people === N - 3, [said, went.size])
  waits.sort((a, b) => a - b)
  console.log(`     pressed in ${Math.round(pressed)} ms, and ${went.size} had it after ${Math.round(took / 1000)} s. Somebody who asked meanwhile waited ${Math.round(waits[Math.floor(waits.length / 2)]!)} ms in the middle, ${Math.round(waits[Math.floor(waits.length * 0.95)]!)} at 95 % and ${Math.round(waits.at(-1)!)} at most, of ${waits.length} times`)

  // ── And again while it dies ──

  await tell("over", undefined, "POST")
  const two = await mail("Höst"), deaths = it.deaths()
  let dying = true
  // Twice it dies for certain while fifty are handed over: when Amazon has not got them yet, and when it has them and has not said so.
  const handed = (n: number) => until(async () => (await it.now().sql("SELECT 1 FROM job WHERE began IS NOT NULL"))[0]!.length >= n, 60, 20)
  await tell("ways", [{ to: AMAZON, how: "drop", ms: 5_000 }, { to: AMAZON, how: "slow", ms: 5_000 }])
  const second = await press(two)
  await handed(1); await it.dies()
  await handed(2); await until(async () => (await gone()).size, 10); await it.dies()
  const killer = (async () => { while (dying) { await Bun.sleep(500 + chance(4_000)); await it.dies() } })()
  // What broke off waits for somebody, so the mailing itself says when all others have gone, and then Amazon has told of all that it took.
  const stands = async () => (await find(owner, "mailing", { fields: ["state", "gone", "people"], where: { field: "id", is: second } }))[0]
  await until(async () => (await gone()).size > two.gets.size * 0.6 || (await stands()).state === "sent", 600, 1_000)
  dying = false; await killer
  await until(async () => (await stands()).state === "sent", 600, 1_000)
  await until(async () => (await reports()).every((one) => heard.has(one.id)), 60, 500)
  const copies = async () => (await it.now().sql(`SELECT r.uid, l.recipient, l.sent_at IS NOT NULL AS sent FROM mailed_all c JOIN record m ON m.id = c.mailing JOIN letter_all l ON l.id = c.letter JOIN record r ON r.id = l.id WHERE m.uid = '${second}'`))[0] as { uid: string; recipient: string; sent: number }[]
  const once = async () => { const all = await gone(), more = [...all].filter(([, n]) => n > 1); is("nobody has it twice, and nobody whom the page did not name", !more.length && [...all.keys()].every((email) => two.gets.has(email)), more.slice(0, 5)); return all }
  const first = await once(), rows = await copies(), open = rows.filter((one) => !one.sent)
  is(`after ${it.deaths() - deaths} deaths ${rows.length - open.length} are said to have it, and have it`, rows.filter((one) => one.sent).every((one) => first.has(one.recipient)))
  is(`nobody is forgotten: of ${open.length} it says that nobody knows, and Amazon took none of them`, [...two.gets].every((email) => rows.some((one) => one.recipient === email)) && !open.some((one) => first.has(one.recipient)))

  // ── Then somebody presses once for each that broke off ──

  const broke = (await it.now().sql("SELECT uid FROM job WHERE does = 'mailing.send'"))[0] as { uid: string }[]
  is(`some broke off before Amazon had them and some after: ${open.length} lack it, and ${broke.length} jobs wait for somebody`, open.length >= 50 && broke.length >= 2)
  for (const { uid } of broke) await does(owner, { do: "job.again", with: { job: uid, once_more: true } })
  await until(async () => (await it.now().sql("SELECT count(*) AS n FROM job WHERE does = 'mailing.send'"))[0]![0]!.n === 0, 600, 1_000)
  const all = await once(), itself = await stands()
  is(`and after ${broke.length} presses each whom the page named has it, once, as it says itself: ${JSON.stringify(itself)}`, [...two.gets].every((email) => all.get(email) === 1) && itself.gone === all.size, [two.gets.size, all.size, (await it.now().sql("SELECT DISTINCT trouble FROM job WHERE does = 'mailing.send'"))[0]])
} catch (e) { all_is.failed++; console.log("FAIL", e, it.log()) } finally { telling = false; await tells; await it.ends() }
console.log(all_is.failed ? `${all_is.failed} did not hold, with the seed ${seed}` : "all of it holds")
process.exit(all_is.failed ? 1 : 0)
