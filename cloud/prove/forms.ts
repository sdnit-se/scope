#!/usr/bin/env bun
// Every form of letter that Scope sends, out of a real object through Amazon's web door, and read back by a program that knows nothing of ours:
// Python's `email`. Then the largest that may go and the largest mails that come, in the memory that a program has there, and what Amazon says no to.
//
//     bun cloud/prove/forms.ts scope.wasm stand
import { createHash } from "node:crypto"
import { AMAZON, holding, INFO, stood, until } from "./stood.ts"

const READ = `
import email, email.policy, hashlib, json, sys, time
def read(raw):
    m = email.message_from_bytes(raw.encode(), policy=email.policy.default)
    text, page = m.get_body(("plain",)), m.get_body(("html",))
    return {
        "from": [[a.display_name, a.addr_spec] for a in m["From"].addresses], "to": [a.addr_spec for h in ("To", "Cc") for a in (m[h].addresses if m[h] else [])], "reply_to": m["Reply-To"] and str(m["Reply-To"]),
        "subject": m["Subject"], "text": text and text.get_content().replace("\\r\\n", "\\n"), "html": page and page.get_content().replace("\\r\\n", "\\n"),
        "pictures": [[p["Content-ID"], p.get_content_type(), p.get_content_disposition(), hashlib.sha256(p.get_content()).hexdigest()] for p in m.walk() if p.get_content_maintype() == "image"],
        "files": [[p.get_filename(), p.get_content_type(), hashlib.sha256(p.get_payload(decode=True)).hexdigest()] for p in m.iter_attachments()] if m.get_content_type() == "multipart/mixed" else [],
        "shape": [p.get_content_type() for p in m.walk()], "headers": {k: str(m[k]) for k in ("Message-ID", "In-Reply-To", "References", "List-Unsubscribe", "List-Unsubscribe-Post", "Bcc") if m[k]},
        "defects": [str(d) for p in m.walk() for d in p.defects], "age": time.time() - m["Date"].datetime.timestamp() if m["Date"] else None, "widest": max(len(line) for line in raw.split("\\r\\n")),
    }
print(json.dumps([read(raw) for raw in json.load(sys.stdin)]))`
const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex"), flat = (text: string) => text.replace(/\s+/g, " "), MEGABYTE = 1_048_576
const read_back = async (raws: string[]): Promise<any[]> => {
  const python = Bun.spawn(["python3", "-I", "-c", READ], { stdin: new Blob([JSON.stringify(raws)]), stdout: "pipe", stderr: "inherit" })
  return JSON.parse(await new Response(python.stdout).text())
}

const it = await stood(process.argv[2]!, process.argv[3]!), { tell, does, find, change, sven, owner, taken, letters } = it, all_is = holding(), { is } = all_is
try {
  const inside = await it.key("scope")
  /** Writes letters as Scope does, past the operations that each area has for its own. */
  const write = async (all: any[]) => {
    const made = all.map(({ text = "Hej", html, pictures, files, way_out, headers, ...set }) => ({ kind: "letter", id: crypto.randomUUID(), make: true, set: { recipient: "kim@kund.example.test", goes_by: "letter.send", content: JSON.stringify({ text, html, pictures, files, way_out, headers }), ...set } }))
    await change(made, inside)
    return made.map((one) => one.id)
  }
  const ends = (one: string, how: string, seconds = 30) => until(async () => (await letters()).get(one)?.state === how, seconds)
  const picture = async (cid: string, bytes: Buffer) => {
    const mark = sha(bytes), much = 900_000, parts = Math.ceil(bytes.length / much)
    for (let part = 0; part < parts; part++) await does(owner, { do: "picture.add", with: { sha: mark, part, parts, data: bytes.subarray(part * much, (part + 1) * much).toString("base64") } })
    return { of: (await find(owner, "picture", { fields: ["sha"], where: { field: "sha", is: mark } }))[0].id as string, cid, kind: "image/png", bytes }
  }
  const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64")
  const large = (size: number) => { const all = Buffer.alloc(size); for (let i = 0; i < size; i += 65_536) crypto.getRandomValues(all.subarray(i, i + 65_536)); PNG.copy(all, 0, 0, 8); return all }
  const pictures = [await picture("logo@1", PNG), await picture("large", large(5 * MEGABYTE - PNG.length)), await picture("other", large(5 * MEGABYTE - 9))]
  const [logo, big, other] = pictures as [any, any, any]
  const file = (from: any, name: string, kind: string) => ({ of: from.of, name, kind }), long = "å".repeat(12_000), way_out = `https://crm.example.test/out/${"a".repeat(43)}`
  const shown = (some: any[]) => some.map(({ bytes, ...one }) => one), files = [file(big, "Offert på båten, 1 (räksmörgås).pdf", "application/pdf"), file(logo, 'a"b;c.txt', "text/csv")]
  const forms: any[] = [
    { subject: "Möte på fredag om båten, räksmörgåsen och allt annat som vi inte hann med förra gången 🚤", text: "Vi ses på fredag.\n.\n..\nHälsningar\n\n.\n" },
    { subject: "Plain, but as long as nobody ever writes a subject and longer still, so that it has to go on to another line", text: `${long}\n${"x".repeat(12_000)}` },
    { subject: "With a page", text: "Hej", html: `<p>Räksmörgås ${long}</p>\n.\n`, way_out, sender: "hello@scope.example.test" },
    { subject: "With a picture", text: "Hej", html: '<p><img src="cid:logo@1"></p>', pictures: [logo], copies: ["bo@kund.example.test"], hidden_copy: "crm@scope.example.test", reply_to: "crm@scope.example.test" },
    { subject: "With five megabytes", text: "Hej", html: '<p><img src="cid:logo@1"><img src="cid:large"></p>', pictures: [logo, big] },
    { subject: "With files", text: "Hej", html: '<p><img src="cid:logo@1"></p>', pictures: [logo], files },
    { subject: 'Re: "Båten"', text: "Ja.", sender_name: 'Sven "Svenne" Säljare, Scope', headers: [{ name: "In-Reply-To", value: "<1@kund.example.test>" }, { name: "References", value: Array.from({ length: 10 }, (_, i) => `<${i}${"r".repeat(60)}@kund.example.test>`).join(" ") }] },
    { subject: "Hi\r\nBcc: spy@example.test\r\n\r\nx", text: "Hej", sender_name: "x\r\nBcc: spy@example.test" },
    { subject: "The largest that there may be", text: "Hej", html: '<p><img src="cid:logo@1"><img src="cid:large"></p>', pictures: [logo, big], files: [file(big, "1.pdf", "application/pdf"), file(other, "2.pdf", "application/pdf")] },
  ]
  const ids = await write(forms.map((form) => ({ ...form, pictures: form.pictures && shown(form.pictures) })))
  const went = (await Promise.all(ids.map((one) => ends(one, "sent", 60)))), all = await taken(), now = await letters(), wrong: unknown[] = []
  const read = await read_back(ids.map((one) => all.get(one)?.[0].sent ?? "From: nobody <x@x.x>\r\nSubject: none\r\n\r\n"))
  for (const [i, form] of forms.entries()) {
    const one = all.get(ids[i]!)?.[0], got = read[i], mine = now.get(ids[i]!)
    const is_so = (what: string, a: unknown, b: unknown) => { if (JSON.stringify(a) !== JSON.stringify(b)) wrong.push(`${form.subject.slice(0, 20)}: ${what}: ${JSON.stringify(a)?.slice(0, 200)} and not ${JSON.stringify(b)?.slice(0, 200)}`) }
    is_so("it went", [went[i], mine?.state], [true, "sent"])
    is_so("times", all.get(ids[i]!)?.length, 1)
    is_so("what breaks the rules for mail", [...one?.odd ?? [], ...got.defects], [])
    is_so("a line of 998 at most", got.widest <= 998, true)
    is_so("a time of now", Math.abs(got.age) < 300, true)
    is_so("from", got.from, [[form.sender_name ? flat(form.sender_name) : form.sender ? "Åsa på Scope" : "", form.sender ?? "crm@scope.example.test"]])
    is_so("to", got.to, ["kim@kund.example.test", ...form.copies ?? []])
    is_so("handed over for", one?.to, ["kim@kund.example.test", ...form.copies ?? [], ...form.hidden_copy ? [form.hidden_copy] : []])
    is_so("answers", got.reply_to, form.reply_to ?? null)
    is_so("subject", got.subject, flat(form.subject))
    is_so("text", got.text, form.text)
    is_so("page", got.html, form.html ?? null)
    is_so("pictures", got.pictures, (form.pictures ?? []).map((p: any) => [`<${p.cid}>`, p.kind, "inline", sha(p.bytes)]))
    is_so("files", got.files, (form.files ?? []).map((one: any) => [one.name, one.kind, sha(pictures.find((p) => p.of === one.of)!.bytes)]))
    is_so("shape", got.shape, form.files ? ["multipart/mixed", "multipart/alternative", "text/plain", "multipart/related", "text/html", ...form.pictures.map(() => "image/png"), ...form.files.map((one: any) => one.kind)] : form.pictures ? ["multipart/alternative", "text/plain", "multipart/related", "text/html", ...form.pictures.map(() => "image/png")] : form.html ? ["multipart/alternative", "text/plain", "text/html"] : ["text/plain"])
    is_so("headers", got.headers, {
      "Message-ID": `<${mine?.known_as}@eu-north-1.amazonses.com>`, ...Object.fromEntries((form.headers ?? []).map((one: any) => [one.name, one.value])),
      ...form.way_out ? { "List-Unsubscribe": `<${form.way_out}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : {},
    })
    is_so("what Amazon said", mine?.said, one?.said)
  }
  is(`${forms.length} forms of letter go through Amazon and are read back as they were written, the largest with 15 MB in it`, !wrong.length, wrong)
  const log = it.now().log()
  is("the log tells of every letter and of nothing that one says", log.split("letter.send").length > forms.length && !log.includes("crm.example.test/out/") && !log.includes("cid:"))

  // ── What Amazon says no to, and what breaks off ──

  for (const [what, way, how, there] of [
    ["comes too fast", { how: "refuse", status: 429, reason: "TooManyRequestsException" }, "waiting", 0], ["comes while Amazon is away", { how: "refuse", status: 503 }, "waiting", 0], ["is no good", { how: "refuse", status: 400, reason: "MessageRejected" }, "waiting", 0],
    ["breaks Amazon", { how: "refuse", status: 500 }, "unsure", 0], ["gets no answer though it was taken", { how: "lose" }, "unsure", 1], ["gets half an answer", { how: "cut" }, "unsure", 1], ["gets another answer", { how: "garble" }, "unsure", 1], ["gets no answer and was not taken", { how: "drop" }, "unsure", 0],
  ] as const) {
    await tell("ways", { to: AMAZON, ...way })
    const [one] = await write([{ subject: what }]) as [string], times = async () => (await taken()).get(one)?.length ?? 0
    const job = async () => (await it.now().sql(`SELECT tries, due, trouble FROM job WHERE input LIKE '%${one}%'`))[0]![0] as any
    const ended = await until(async () => { const mine = await job(); return mine?.tries > 0 && mine.trouble !== "It has not come to an end." && (await letters()).get(one)?.state === how }, 20), before = await times(), why = (await job())?.trouble
    await it.now().sql(`UPDATE job SET due = '2026-01-01T00:00:00.000000Z' WHERE input LIKE '%${one}%'`); await does(owner, { do: "me", with: {} })
    if (how === "waiting") await ends(one, "sent"); else await Bun.sleep(700)
    const after = await times(), state = (await letters()).get(one)?.state
    is(`one that ${what} ${how === "waiting" ? "goes later, once" : "does not go again by itself"}`, ended && before === there && after === (how === "waiting" ? 1 : there) && state === (how === "waiting" ? "sent" : "unsure"), { ended, before, after, state, why })
  }

  // ── What comes in ──

  await Bun.sleep(500)
  for (const megabytes of [5, 15, 25, 30, 39]) {
    const bytes = large(Math.floor(megabytes * MEGABYTE * 57 / 78)), inside_it = bytes.toString("base64").replace(/.{76}/g, "$&\r\n")
    await it.comes(megabytes, inside_it, false)
    const id = `question-${megabytes}@kund.example.test`
    const came = await until(async () => (await find(sven, "message", { fields: ["message_id"], where: { field: "message_id", is: id } })).length === 1, 60)
    const [mine] = await find(sven, "message", { fields: ["message_id", "left_out"], where: { field: "message_id", is: id } }), [kept] = mine ? await find(sven, "file", { fields: ["name", "size"], where: { all: [{ field: "on", is: mine.id }, { field: "name", is: `${megabytes}.pdf` }] } }) : []
    const got = kept && await fetch(`${it.at}/file/${kept.id}`, { headers: sven }).then((got) => got.arrayBuffer()), same = got && sha(new Uint8Array(got)) === sha(bytes)
    is(`a mail of ${megabytes} MB is here, ${kept ? "with its file as it was" : `and says that ${mine?.left_out} did not come along`}`, came && (kept ? same : mine.left_out.join() === `${megabytes}.pdf`), { mine, kept, jobs: await it.now().sql("SELECT does, tries, due, trouble FROM job WHERE every IS NULL AND does LIKE 'mail.%'") })
  }
} catch (e) { all_is.failed++; console.log("FAIL", e, it.log()) } finally { await it.ends() }
console.log(all_is.failed ? `${all_is.failed} did not hold` : "all of it holds")
process.exit(all_is.failed ? 1 : 0)
