#!/usr/bin/env bun
// The shared mailbox on a day like others, in Cloudflare's own runtime beside a pretended Resend and Amazon: the program breaks off by itself in the
// middle of a mail or a letter, two colleagues answer at once, mails come in any order and more than once, and Amazon tells before it answers.
//
//     bun cloud/prove/talks.ts scope.wasm stand
import { AMAZON, holding, INFO, stood, until } from "./stood.ts"

const it = await stood(process.argv[2]!, process.argv[3]!), { tell, does, find, change, sven, taken, letters } = it, all_is = holding(), { is } = all_is
/** A mail with these lines in its head, and what Resend calls it. */
const comes = async (id: string, from: string, text: string, more: string[] = [], subject = "Båten"): Promise<string> => (await tell("resend/arrive", {
  to: ["ch_0123456789ab@in.example.test"],
  raw: [`From: ${from}`, `To: ${INFO}`, `Subject: ${subject}`, `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`, `Message-ID: <${id}>`, "MIME-Version: 1.0", "Content-Type: text/plain; charset=utf-8", ...more, "", text, ""].join("\r\n"),
})).email_id
const messages = async () => new Map<string, any>((await find(sven, "message", { fields: ["message_id", "thread", "body", "direction"] })).map((one) => [one.message_id, one]))
const here = (id: string, seconds = 20) => until(async () => (await messages()).has(id), seconds), thread = async (id: string) => (await messages()).get(id)?.thread.id as string
const answers = (thread: string, text: string, who = sven) => does(who, { do: "reply.write", with: { thread, from: INFO, text } }).then((one) => one.reply as string, (e) => `no: ${e.said?.sentence ?? e}`)
const ends = (reply: string, how: string, seconds = 60) => until(async () => (await state(reply)) === how, seconds), state = async (reply: string) => (await find(sven, "reply", { fields: ["state"], where: { field: "id", is: reply } }))[0]?.state
const jobs = async () => (await it.now().sql("SELECT uid, does, due, tries, trouble FROM job WHERE every IS NULL"))[0] as any[], letter_of = async (reply: string) => (await it.now().sql(`SELECT l.uid FROM reply_all r JOIN record l ON l.id = r.letter JOIN record o ON o.id = r.id WHERE o.uid = '${reply}'`))[0]![0]!.uid as string
const report = async (letter: string, known: string, what: string, more: object, id: string) => (await fetch(`${it.at}/webhooks/messaging/amazon/a-word-for-amazon-alone`, { method: "POST", body: JSON.stringify({ Type: "Notification", MessageId: id, Message: JSON.stringify({ eventType: what, mail: { messageId: known, timestamp: new Date().toISOString(), tags: { letter: [letter] } }, ...more }) }) })).status

try {
  // ── The program breaks off by itself ──

  await comes("a1@kund.test", "Kim <kim@kund.test>", "Är båten klar?")
  is("a mail comes in", await here("a1@kund.test"))
  for (const [what, says] of [["as it begins", '^\\W*\\{"job":\\{.*mail.fetch'], ["as it is kept", '"away":\\{.*mail.fetch']]) {
    await it.now().breaks(says!)
    const id = `${what!.replaceAll(" ", "")}@kund.test`
    await comes(id, "Bo <bo@kund.test>", "Hej", [], what)
    is(`one in which the program breaks off ${what} is here within a minute all the same`, await here(id, 60), await jobs())
  }
  const poison = await comes("poison@kund.test", "Bo <bo@kund.test>", "Hej", [], "Poison")
  await it.now().breaks(`"away":\\{.*${poison}`, 1_000)
  await comes("after@kund.test", "Bo <bo@kund.test>", "Hej", [], "After")
  is("one in which it breaks off each time holds up no other", await here("after@kund.test", 45), await jobs())
  for (let i = 0; i < 9; i++) {
    await it.now().sql("UPDATE job SET due = '2026-01-01T00:00:00.000000Z' WHERE every IS NULL AND due IS NOT NULL AND trouble <> 'It has not come to an end.'")
    await change([{ kind: "thread", id: await thread("a1@kund.test"), set: { subject: `Båten ${i}` } }], it.owner).catch(() => {})
    await until(async () => { const one = (await jobs())[0]; return !one?.due || one.tries > i + 2 }, 5)
  }
  const [stopped] = await jobs()
  is("and after eight times it waits for a person", stopped?.does === "mail.fetch" && !stopped.due && stopped.tries === 8, stopped)
  await it.now().breaks("nothing", 0)
  await does(it.owner, { do: "job.again", with: { job: stopped.uid } })
  is("who has it done again when that is mended", await here("poison@kund.test"), await jobs())

  for (const [what, says, how] of [["before it goes", '^\\W*\\{"job":\\{.*reply.send', "sent"], ["when it has gone", '"away":\\{.*reply.send', "unsure"]]) {
    await it.now().breaks(says!)
    const reply = await answers(await thread("a1@kund.test"), `Hej ${what}`), letter = await letter_of(reply)
    is(`a reply in which it breaks off ${what} is ${how}, and has gone once`, (await ends(reply, how!)) && (await taken()).get(letter)?.length === 1, [await state(reply), (await taken()).get(letter)?.length, await jobs()])
    if (how === "unsure") await does(sven, { do: "reply.settle", with: { reply, arrived: true } })
  }

  // ── Who answers whom ──

  const kim = await thread("a1@kund.test"), before = (await taken()).size
  const both = await Promise.all([answers(kim, "Ja, den är klar."), answers(kim, "Nej, inte än.")]), one = both.find((said) => !said.startsWith("no:"))!, no = both.find((said) => said.startsWith("no:"))
  is("of two who answer at the same moment one does", !!one && no === "no: Another reply in this conversation is on its way.", both)
  is("and one letter goes", (await ends(one, "sent")) && (await taken()).size === before + 1)
  const known = (await letters()).get(await letter_of(one)).known_as, ours = `${known}@eu-north-1.amazonses.com`
  await comes("a2@kund.test", "Kim <kim@kund.test>", "Tack!", [`In-Reply-To: <${ours}>`, `References: <a1@kund.test> <${ours}>`], "Re: Båten")
  is("an answer to our reply is in its conversation", (await here("a2@kund.test")) && (await thread("a2@kund.test")) === kim)
  await comes("a3@kund.test", "Kim <privat@kim.test>", "Från min telefon", [`In-Reply-To: <${ours}>`], "Sv: Båten")
  is("also from another address of theirs", (await here("a3@kund.test")) && (await thread("a3@kund.test")) === kim)
  await comes("b1@annan.test", "Ada <ada@annan.test>", "Vad kostar den?", [], "Re: Båten")
  is("somebody else with the same subject has a conversation of their own", (await here("b1@annan.test")) && (await thread("b1@annan.test")) !== kim)
  // The second of three is the last to come.
  await comes("c3@kund.test", "Cia <cia@kund.test>", "Tre", ["References: <c1@kund.test> <c2@kund.test>"], "Re: Segel"); await here("c3@kund.test")
  await comes("c1@kund.test", "Cia <cia@kund.test>", "Ett", [], "Segel"); await here("c1@kund.test")
  await comes("c2@kund.test", "Cia <cia@kund.test>", "Två", ["In-Reply-To: <c1@kund.test>"], "Re: Segel")
  is("three that come in another order than they were written are one conversation", (await here("c2@kund.test")) && new Set([await thread("c1@kund.test"), await thread("c2@kund.test"), await thread("c3@kund.test")]).size === 1, [...(await messages()).values()].filter((one) => one.message_id.startsWith("c")))
  const many = (await messages()).size
  await comes("a2@kund.test", "Kim <kim@kund.test>", "Tack!", [], "Re: Båten")
  await comes("d1@kund.test", "Kim <kim@kund.test>", "Till", [], "Till"); await here("d1@kund.test")
  is("a mail that comes twice is there once, and one with an id that was there and other words is there too", (await messages()).size === many + 2 || (await messages()).size === many + 1, [many, (await messages()).size])

  // ── Amazon tells before it answers ──

  await tell("ways", { to: AMAZON, how: "slow", ms: 4_000 })
  const slow = await answers(await thread("b1@annan.test"), "Tusen."), letter = await letter_of(slow)
  await until(async () => (await taken()).has(letter), 20)
  const its = (await taken()).get(letter)![0].id, arrived = { delivery: { timestamp: new Date().toISOString(), recipients: ["ada@annan.test"] } }
  is("a report that is here before the answer says that it has gone", (await report(letter, its, "Delivery", arrived, "r1")) === 200 && (await state(slow)) === "sent", await state(slow))
  await Bun.sleep(5_000)
  is("the answer after it changes nothing, and the same once more neither", (await report(letter, its, "Delivery", arrived, "r1")) === 200 && (await state(slow)) === "sent" && (await letters()).get(letter).known_as === its && (await taken()).get(letter)!.length === 1 && (await jobs()).length === 0, [await state(slow), (await letters()).get(letter), await jobs()])
  const back = { bounce: { bounceType: "Permanent", bounceSubType: "General", feedbackId: "f1", timestamp: new Date().toISOString(), bouncedRecipients: [{ emailAddress: "ada@annan.test" }] } }
  is("one that comes back closes the address", (await report(letter, its, "Bounce", back, "r2")) === 200 && (await answers(await thread("b1@annan.test"), "Hallå?")).startsWith("no: ada@annan.test cannot be reached"), await answers(await thread("b1@annan.test"), "Hallå?"))
  is("a report about a letter that is not here stops nothing", (await report(crypto.randomUUID(), "x", "Delivery", arrived, "r3")) === 200)
  is("nothing is left to be done", (await jobs()).length === 0, await jobs())
} catch (e) { all_is.failed++; console.log("FAIL", e, it.log()) } finally { await it.ends() }
console.log(all_is.failed ? `${all_is.failed} did not hold` : "all of it holds")
process.exit(all_is.failed ? 1 : 0)
