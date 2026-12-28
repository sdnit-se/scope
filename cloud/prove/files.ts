#!/usr/bin/env bun
// A file from the browser to R2 and back, through the real door, the real object and all of Scope, in Cloudflare's own runtime:
//
//     bun cloud/prove/files.ts scope.wasm
import { filled } from "../bill/filled.ts"
import { office } from "../bill/started.ts"

const it = await office(process.argv[2]!), PART = 1_048_576
let failed = 0
const is = (what: string, holds: unknown, more: unknown = "") => { if (!holds) failed++; console.log(holds ? "ok  " : "FAIL", what, holds ? "" : more) }
try {
  await it.ask("/graphql")
  const { cookie } = await filled(it), mine = { cookie, origin: it.at }, on = "0a0b0c0d-0000-4000-800c-000000000007", id = crypto.randomUUID()
  const call = async (name: string, input: unknown, signal?: AbortSignal) => { const got = await fetch(`${it.at}/do`, { method: "POST", signal, headers: { ...mine, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: name, with: input }] }) }); return { status: got.status, said: await got.text() } }
  const send = (n: number, bytes: Uint8Array, headers: Record<string, string> = mine) => fetch(`${it.at}/file/${id}/${n}`, { method: "POST", headers, body: bytes })
  const get = (headers: Record<string, string> = {}, method = "GET", query = "") => fetch(`${it.at}/file/${id}${query}`, { method, headers: { cookie, ...headers } })
  const seeds = crypto.getRandomValues(new Uint8Array(65_536)), whole = new Uint8Array(3 * PART + 12_345).map((_, i) => seeds[(i * 7 + (i >> 16)) & 65_535]!)
  whole.set(new TextEncoder().encode("%PDF-1.7\n"))

  const made = await call("change", { changes: [{ kind: "file", id, make: true, set: { name: "Avtal (påskrivet).pdf" } }] })
  is("a file begins with its name", made.status === 200, made.said)
  is("somebody who is not signed in sends no part of it", (await send(0, whole.slice(0, 9), {})).status === 404)
  const sent = await Promise.all([3, 1, 0, 2].map(async (n) => (await send(n, whole.slice(n * PART, (n + 1) * PART))).status))
  is("its parts come at once and in any order", sent.every((one) => one === 200), sent)
  is("a part that is too large is not taken", (await send(4, new Uint8Array(PART + 1))).status === 413)
  is("nobody can say themselves where a part lies", (await fetch(`${it.at}/file/${id}/4`, { method: "POST", headers: { ...mine, "x-scope-has": "5", "x-scope-takes": `${id}/4` } })).status === 411)
  is("until the last word nobody gets it", (await get()).status === 404)
  const less = await call("file.done", { id, on, size: whole.length - 1 })
  is("one that is not whole is refused", less.status === 400, less.said)
  const done = await call("file.done", { id, on, size: whole.length })
  is("and then it is on its record", done.status === 200, done.said)

  const got = await get(), bytes = new Uint8Array(await got.arrayBuffer())
  is("it comes back as it was", got.status === 200 && Bun.hash(bytes) === Bun.hash(whole) && got.headers.get("content-type") === "application/pdf", [got.status, bytes.length])
  is("with its name, and nothing of what the door was told", got.headers.get("content-disposition")?.includes("Avtal%20%28p%C3%A5skrivet%29.pdf") && ![...got.headers.keys()].some((one) => one.startsWith("x-scope-")), [...got.headers])
  const some = await get({ range: `bytes=${PART - 5}-${2 * PART + 4}` }), piece = new Uint8Array(await some.arrayBuffer())
  is("a piece of it over three parts", some.status === 206 && Bun.hash(piece) === Bun.hash(whole.slice(PART - 5, 2 * PART + 5)), [some.status, piece.length])
  const head = await get({}, "HEAD")
  is("whoever asks for the head hears how large it is", head.status === 200 && head.headers.get("content-length") === `${whole.length}`, [head.status, ...head.headers])
  is("who has it already gets nothing", (await get({ "if-none-match": `"${id}"` })).status === 304)
  is("a stranger gets nothing either", (await fetch(`${it.at}/file/${id}`)).status === 404)
  is("it is never written over", (await send(0, whole.slice(0, 9))).status === 409)
  const logo = await fetch(`${it.at}/logo`, { redirect: "manual" })
  is("who has no logo is shown Scope's own mark", logo.status === 302 && logo.headers.get("location") === "/images/scope/mark.svg", [logo.status, await logo.text()])
  is("the object heard no bytes of it", !it.log().includes("broke"), it.log().slice(-2000))
  const one = async (does: string, input: unknown) => {
    const reply = await call(does, input)
    if (reply.status !== 200) throw Error(`${does} failed with ${reply.status}`)
    return JSON.parse(reply.said).answers[0]
  }
  const start = async (name: string) => {
    const file = crypto.randomUUID()
    await one("change", { changes: [{ kind: "file", id: file, make: true, set: { name } }] })
    return file
  }
  const upload = async (name: string, bytes: Uint8Array) => {
    const file = await start(name)
    for (let at = 0; at < bytes.length; at += PART) {
      const url = (await one("file.upload", { id: file, part: at / PART })).url
      const part = await fetch(url, { method: "POST", body: bytes.slice(at, at + PART) })
      if (part.status !== 200) throw Error(`part ${at / PART} failed with ${part.status}`)
    }
    await one("file.done", { id: file, on, size: bytes.length })
    return file
  }

  // A large delimited file can expand to three times its size. Only a prefix of its first part is needed.
  const text = new Uint8Array(8_000_000).fill(128)
  for (let i = 99; i < text.length; i += 100) text[i] = 10
  const csv = await upload("Prices.csv", text)
  await it.bill()
  const answers = await Promise.all(Array.from({ length: 4 }, () => one("file.read", { id: csv })))
  const bill = await it.bill(), peak = bill.readers!
  is("four simultaneous previews finish in turn", peak.calls === 4 && peak.peak === 1 && peak.active === 0 && bill.files.b === 4, peak)
  is("the beginning is decoded and the rest stays in storage", answers.every(a => a.text?.includes("€") && a.download && Buffer.byteLength(a.text) <= 64_000))
  console.log("CSV reader peak in bytes", peak)
  is("the reader grows by at most 16 MiB", peak.growth <= 16 * PART, peak)

  // Stall before the headers, then after the first bytes. Only real readers may queue.
  const waitFor = async (count: number) => {
    for (let n = 0; n < 100; n++) {
      const now = JSON.parse(await it.ask("/bill?waitingForFiles", { method: "POST", body: "null" }))
      if (now.reading && now.queued === count) return
      await Bun.sleep(20)
    }
    throw Error(`expected ${count} waiting readers`)
  }
  for (const where of ["headers", "body"]) {
    await it.bill()
    await it.ask("/bill?stall", { method: "POST", body: JSON.stringify(where) })
    const stuck = call("file.read", { id: csv })
    await waitFor(0)
    const link = await one("file.read", { id: csv, link: true })
    is(`a link bypasses a stalled read (${where})`, !!link.download)
    const gone = new AbortController()
    const abandoned = call("file.read", { id: csv }, gone.signal).catch(() => undefined)
    await waitFor(1)
    gone.abort()
    await abandoned
    await waitFor(0)
    const others = Array.from({ length: 14 }, () => call("file.read", { id: csv }))
    const first = await Promise.race(others)
    is("full queue tells the next caller to try later", first.status === 503 && JSON.parse(first.said).code === "busy", first.status)
    is("a stalled read times out", (await stuck).status === 503)
    const finished = await Promise.all(others)
    const counts = await it.bill()
    const ok = finished.filter(x => x.status === 200).length
    is("only live readers reached storage and the next succeeded", ok > 0 && ok <= 12 && counts.files.b === 1 + ok && counts.readers!.active === 0, [ok, counts.files.b])
  }

  const officeFile = (name: string) => {
    const made = Bun.spawnSync(["python3", "-I", "-c", `
import io, sys, zipfile
b = io.BytesIO()
with zipfile.ZipFile(b, "w", zipfile.ZIP_DEFLATED) as z:
    if sys.argv[1] == "docx":
        z.writestr("word/document.xml", "<document><p><t>Hello</t></p>" + '<blip embed="one"/>' * 16 + "</document>")
        z.writestr("word/_rels/document.xml.rels", '<Relationships><Relationship Id="one" Target="media/a.png"/></Relationships>')
        z.writestr("word/media/a.png", bytes(5_000_000))
    else:
        z.writestr("xl/workbook.xml", '<workbook><sheet name="Values" r:id="one"/></workbook>')
        z.writestr("xl/_rels/workbook.xml.rels", '<Relationships><Relationship Id="one" Target="worksheets/one.xml"/></Relationships>')
        z.writestr("xl/sharedStrings.xml", "<sst><si><t>" + "x" * 8000 + "</t></si></sst>")
        z.writestr("xl/worksheets/one.xml", "<worksheet><sheetData>" + '<row><c t="s"><v>0</v></c></row>' * 2000 + "</sheetData></worksheet>")
sys.stdout.buffer.write(b.getvalue())
`, name])
    if (made.exitCode !== 0) throw Error(made.stderr.toString())
    return made.stdout
  }
  for (const kind of ["docx", "xlsx"]) {
    const file = await upload(`Visit.${kind}`, officeFile(kind))
    await it.bill()
    const result = await one("file.read", { id: file })
    const { readers, files } = await it.bill()
    console.log(kind, "reader peak in bytes", readers)
    is(`${kind} reads each part once within the same bound`, readers!.calls === 1 && readers!.growth <= 16 * PART && files.b === 1, readers)
    is(`${kind} gives only the text that fits`, kind === "docx" ? result.text?.trim() === "Hello" && !result.image : result.text?.startsWith("Values") && result.download && Buffer.byteLength(result.text) <= 64_000)
  }

  await it.bill()
  const once = (await one("file.read", { id, link: true })).download.url
  const pdf = await one("file.read", { id })
  const links = await it.bill()
  is("plain links and files without previews use neither a reader nor R2", pdf.download && !links.readers!.calls && !links.files.b, links.readers)
  const preview = await fetch(once, { headers: { "sec-purpose": "prefetch" } })
  is("a prefetch is refused without caching", preview.status === 404 && preview.headers.get("cache-control")?.includes("no-store"))
  is("the link still gives the file", (await fetch(once)).status === 200)
  const lost = async (step: string) => {
    const url = step === "download" ? (await one("file.read", { id, link: true })).download.url
      : (await one("file.upload", { id: await start("Note.txt") })).url
    await it.ask("/bill?lose", { method: "POST", body: JSON.stringify(step) })
    const response = await fetch(url, step === "download" ? {} : { method: "POST", body: "hello" })
    is(`a lost ${step} answer is never asked for twice`, response.status === 503, response.status)
  }
  for (const step of ["download", "begin", "finish"]) await lost(step)
  for (const step of ["begin", "finish"]) {
    const file = await start("Again.txt")
    const post = () => fetch(`${it.at}/file/${file}/0`, { method: "POST", headers: mine, body: "hello" })
    await it.ask("/bill?lose", { method: "POST", body: JSON.stringify(step) })
    const first = await post(), second = await post(), over = await call("file.done", { id: file, on, size: 5 })
    is(`the browser can retry a part after a lost ${step}`, first.status === 503 && second.ok && over.status === 200, [first.status, second.status, over.status])
  }
} finally { await it.ends() }
process.exit(failed ? 1 : 0)
