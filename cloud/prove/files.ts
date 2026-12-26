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
  const call = async (name: string, input: unknown) => { const got = await fetch(`${it.at}/do`, { method: "POST", headers: { ...mine, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: name, with: input }] }) }); return { status: got.status, said: await got.text() } }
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
} finally { await it.ends() }
process.exit(failed ? 1 : 0)
