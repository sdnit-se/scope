// Tries what stands around the object, in Cloudflare's own runtime on this machine: `bun cloud/prove/around.ts`. No account is needed.
import { get } from "node:http"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createHmac } from "node:crypto"
import { tmpdir } from "node:os"
import { brotliCompressSync } from "node:zlib"
import { laid } from "../config.ts"
import { asks_by_hand } from "../hands.ts"
import { given_from, started } from "../local.ts"

const here = import.meta.dir, dir = mkdtempSync(`${tmpdir()}/around-`), port = 20_000 + Math.floor(Math.random() * 9_000), at = `http://127.0.0.1:${port}`
let failed = 0, said = ""
const is = (what: string, holds: unknown, more: unknown = "") => { if (!holds) failed++; console.log(holds ? "ok  " : "FAIL", what, holds ? "" : typeof more === "string" ? more : JSON.stringify(more)) }
const put = (file: string, text: string) => { mkdirSync(`${dir}/front/${file}`.replace(/\/[^/]*$/, ""), { recursive: true }); writeFileSync(`${dir}/front/${file}`, text) }

put("index.html", "<title>Scope</title>"); put("assets/index-one.js", "export {}".padEnd(5_000)); put("assets/index-one.js.br", "packed"); put("build-version.txt", "/assets/index-one.js\n")
mkdirSync(`${dir}/next`)
const marked = "ff74017893b62243a803.host.js"
for (const name of ["host.js", "host.js.br", "index.html", "index.first", "people.first", marked, marked + ".br"]) writeFileSync(`${dir}/next/${name}`, name.endsWith("br") ? brotliCompressSync("for named colleagues") : name.endsWith("js") ? "for named colleagues" : name)
const modules = { "main.js": `${here}/../main.js`, "door.js": `${here}/../door.js`, "paths.js": `${here}/../paths.js`, "near.js": `${here}/../near.js`, "run.js": `${here}/../run.js`, "rim.js": `${here}/company.js` }
const begins = async (place = {}, secrets = {}, limit = 0) => {
  const one = laid(dir, { name: "scope-trial", address: at, jurisdiction: "eu", object: "company", pages: "scope-trial-pages", vars: { BLOOD: "blood 9.9.9" }, ...place }, "one", modules, `${dir}/next`)
  if (limit) {
    const file = `${one}/worker.config.json`, config = JSON.parse(readFileSync(file, "utf8"))
    config.env.STRANGERS.simple.limit = limit
    writeFileSync(file, JSON.stringify(config))
  }
  return started(dir, { port, pages: (request) => { asked_there.push(Object.fromEntries((request as unknown as Request).headers)); return given_from(`${dir}/front`)(request) }, secrets: { SCOPE_SECRET: "a word", ...secrets }, says: (line) => (said += line) })
}
const asked_there: Record<string, string>[] = []
/** `fetch` tidies an address up before it asks. */
const as_written = (path: string) => new Promise<string>((done, fails) => get({ host: new URL(at).hostname, port, path }, (there) => { there.resume(); done(`${there.statusCode} ${there.headers.location ?? ""}`.trim()) }).on("error", fails))
let it = await begins()
try {
  const heard = async () => (await (await fetch(`${at}/healthz`)).json()) as { method: string; path: string; head: Record<string, string>; size: number }[]
  // What a browser says of a page that somebody goes to, and of a file that a page asks for.
  const browses = { headers: { "sec-fetch-mode": "navigate", accept: "text/html" } }, loads = { headers: { "sec-fetch-mode": "cors" } }

  // ── The pages that another Worker gives ──
  const page = await fetch(`${at}/objects/companies`, browses), file = await fetch(`${at}/assets/index-one.js`)
  is("an address of the screens is the page", (await page.text()).includes("<title>Scope"))
  is("whoever gives the pages never hears who asks", asked_there.length > 0 && asked_there.every((head) => !Object.keys(head).some((one) => /cookie|authorization|x-scope|x-gate|forwarded|connecting/.test(one))), asked_there)
  is("the first page is given by the Worker too", (await (await fetch(at, browses)).text()).includes("<title>Scope"))
  const other = await fetch(`http://localhost:${port}/objects/companies?view=1`, { redirect: "manual" }), first = await fetch(`http://localhost:${port}/`, { redirect: "manual" })
  is("another name leads to the company's own, with all that stands behind it", other.status === 308 && other.headers.get("location") === `${at}/objects/companies?view=1` && first.status === 308 && first.headers.get("location") === `${at}/`, [other.status, ...other.headers, first.status])
  is("and no browser keeps that for good", other.headers.get("cache-control") === "no-store")
  is("a built file is kept for a year", file.headers.get("cache-control") === "public, max-age=31536000, immutable", file.headers.get("cache-control"))
  is("whoever is no browser gets the page too", (await (await fetch(`${at}/objects/companies`, loads)).text()).includes("<title>Scope"))
  is("none of that has come to the object", (await heard()).length === 0)
  const version = (await (await fetch(`${at}/version`)).json()) as any
  is("a version says which one it is, and which Blood made its program", version.revision === "one" && version.blood === "blood 9.9.9", version)
  is("a browser that goes to one of the object's addresses gets there", (await (await fetch(`${at}/auth/google`, browses)).json() as any).is === "the object")
  const crooked = await Promise.all(["//a:b/x.js", "//elsewhere.example/assets/index-one.js"].map(as_written)), sent = performance.now(), posted = await fetch(`${at}/assets/nope.js`, { method: "POST" })
  is("an address with two slashes stays an address here", crooked.join() === "404,404", crooked)
  is("nobody waits for a file that they send something to", posted.status === 404 && performance.now() - sent < 400)
  is("nothing is at an address with a dot", (await fetch(`${at}/wp-login.php`, loads)).status === 404)

  // ── Asking the object ──
  const asks = await fetch(`${at}/do`, { method: "POST", body: "{}", headers: { "content-type": "application/json", "x-scope-takes": "mine/0", "x-forwarded-for": "6.6.6.6", "x-scope-key": "site-1", "x-scope-signature": "t=1,v1=ab" } })
  const last = (await heard()).at(-1)!
  is("a call gets there whole", asks.ok && last.size === 2 && last.method === "POST")
  is("nobody can write the lines that are ours", last.head["x-scope-takes"] === undefined && last.head["x-forwarded-for"] !== "6.6.6.6" && last.head["x-scope-call"]?.length === 36, last.head)
  is("but for the two that a website may sign with", last.head["x-scope-key"] === "site-1" && last.head["x-scope-signature"] === "t=1,v1=ab", last.head)
  const through = async (word: string) => { await fetch(`${at}/do`, { method: "POST", body: "{}", headers: { "x-forwarded-for": "6.6.6.6, 203.0.113.9", "x-scope-front": word } }); return (await heard()).at(-1)!.head }
  const told = await through(createHmac("sha256", "a word").update("scope: front").digest("hex")), made_up = await through("x".repeat(64))
  is("a server of ours that stands in front says who asks, and nobody else does", told["x-forwarded-for"] === "203.0.113.9" && made_up["x-forwarded-for"] !== "203.0.113.9" && told["x-scope-front"] === undefined, [told, made_up])
  is("and none of them goes out", ![...asks.headers.keys()].some((one) => one.startsWith("x-scope-")) && asks.headers.has("strict-transport-security"))
  is("too much is refused before the object hears of it", (await fetch(`${at}/do`, { method: "POST", body: "x".repeat(1_400_000) })).status === 413 && (await heard()).length === 4)
  const stream = new ReadableStream({ start: (c) => { for (let i = 0; i < 30; i++) c.enqueue(new Uint8Array(65_536)); c.close() } })
  is("a stranger is heard for less than that", (await fetch(`${at}/webhooks/messaging/amazon/x`, { method: "POST", body: "x".repeat(600_000) })).status === 413 && (await heard()).length === 4)
  is("also when nobody says how much it is", (await fetch(`${at}/do`, { method: "POST", body: stream, duplex: "half" } as any)).status === 413)
  is("nobody hears the lines that are ours by asking for a line of news", !(await fetch(`${at}/file/big`, { headers: { upgrade: "websocket", connection: "upgrade" } }).then((r) => [...r.headers.keys()], () => [])).some((one) => one.startsWith("x-scope-")) && (await fetch(`${at}/live`)).status === 426)
  const falls = await fetch(`${at}/do?falls`, { method: "POST", body: "{}" })
  is("a call is made again when the object goes away under it, by the same name", falls.status === 200 && (await falls.json() as any).times === 2, falls.status)

  for (const name of ["host.js", "host.js.br", marked, marked + ".br"]) {
    const denied = await fetch(`${at}/next/${name}`), unknown = await fetch(`${at}/absent/${name}`)
    is(`the Worker sees /next/${name} before the asset store`, denied.status === 404 && await denied.text() === await unknown.text() && (await heard()).at(-1)?.path === `/next/${name}`)
  }
  const bare = await fetch(`${at}/next?a=1`, { redirect: "manual" })
  is("the address without its slash leads to the one with it", bare.status === 302 && bare.headers.get("location") === "/next/?a=1")
  const given = async (path: string) => (await fetch(`${at}/next/${path}`, { headers: { cookie: "twenty-session=named" } })).text(), pages = [await given(""), await given("people/one?sort=name"), await given("unknown"), await given("host.js")]
  is("a page has its own first file, and one without has the common one", pages.join() === "index.first,people.first,index.html,for named colleagues", pages)
  for (const name of ["people", "unknown", marked]) {
    const url = `${at}/next/${name}`, cookie = "twenty-session=named"
    const tag = (await fetch(url, { headers: { cookie } })).headers.get("etag")
    const headers = { cookie, "if-none-match": tag ?? "" }, same = await fetch(url, { headers })
    is(`only a named colleague hears that ${name} is unchanged`, tag && same.status === 304 && same.headers.get("etag") === tag && !(await same.text()), [tag, same.status, ...same.headers])
    const denied = await fetch(url, { headers: { ...headers, cookie: "twenty-session=former" } })
    is("a validator cannot stand in for permission", denied.status !== 304 && denied.headers.get("etag") !== tag)
  }
  const gone = "/next/1234567890abcdef1234.today.wasm"
  const late = await fetch(at + gone, { headers: { cookie: "twenty-session=named" } })
  const trials = (await heard()).filter((one) => one.path === gone)
  is("a missing named file is asked for again as the same colleague", late.status === 404 && trials.length === 4 && trials.every((one) => one.head.cookie === "twenty-session=named"), trials.length)
  const stranger = await fetch(at + gone)
  is("an unknown address makes no such attempts", stranger.status === 404 && (await heard()).filter((one) => one.path === gone).length === 5)
  for (const method of ["POST", "PUT"]) {
    const answer = await fetch(`${at}/next/customers`, { method, body: "hello" })
    is(`${method} at the new screens is like any other unknown address`, answer.status === 405 && answer.status === (await fetch(`${at}/absent`, { method, body: "hello" })).status, answer.status)
  }

  // ── Files ──
  const PART = 1_048_576, bytes = crypto.getRandomValues(new Uint8Array(65_536)), large = new Uint8Array(26 * PART + 12_345).map((_, i) => bytes[(i * 7 + (i >> 16)) & 65_535])
  const send = (id: string, n: number, part: Uint8Array) => fetch(`${at}/file/${id}/${n}`, { method: "POST", body: part })
  const start = performance.now()
  for (let n = 0; n * PART < large.length; n += 3) await Promise.all([n, n + 1, n + 2].filter((one) => one * PART < large.length).map(async (one) => { const r = await send("big", one, large.slice(one * PART, (one + 1) * PART)); if (!r.ok) throw new Error(`${one}: ${r.status} ${await r.text()}`) }))
  console.log(`     26 MB went up in ${Math.round(performance.now() - start)} ms`)
  const parts = (await heard()).filter((one) => one.path.startsWith("/file/big/"))
  is("the object heard of each part twice, and held at most 1 KB of one", parts.length === 54 && Math.max(...parts.map((one) => one.size)) === 1024, parts.length)
  const began = performance.now(), down = await fetch(`${at}/file/big`), got = new Uint8Array(await down.arrayBuffer())
  console.log(`     and came down in ${Math.round(performance.now() - began)} ms`)
  is("the file is what it was", Bun.hash(got) === Bun.hash(large) && down.headers.get("content-length") === `${large.length}` && down.headers.get("content-type") === "application/pdf", [got.length, ...down.headers])
  const some = await fetch(`${at}/file/big`, { headers: { range: `bytes=${PART - 5}-${3 * PART + 4}` } }), piece = new Uint8Array(await some.arrayBuffer())
  is("a piece of it over several parts", some.status === 206 && Bun.hash(piece) === Bun.hash(large.slice(PART - 5, 3 * PART + 5)), piece.length)
  is("what the object says no to is not taken", (await send("closed", 0, large.slice(0, 10))).status === 403)
  is("a part that is too large is not taken", (await send("big", 0, large.slice(0, PART + 1))).status === 413)
  is("a file that is not there", (await fetch(`${at}/file/none`)).status === 404)
  const stops = new AbortController(), left = await fetch(`${at}/file/big`, { signal: stops.signal }); await left.body!.getReader().read(); stops.abort()

  // ── What is due for ever ──
  const woken = async () => Number(await (await fetch(`${at}/readyz`)).text())
  let times = await woken(), was = -1
  for (const end = Date.now() + 300_000; times !== was && Date.now() < end; ) { was = times; await Bun.sleep(1_500); times = await woken() }
  // It counts anew when the clock strikes.
  is("an object that is woken all the time sleeps for a minute at last", times === was && times >= 3_000 && times < 6_010, [was, times])

  // ── Too much ──
  // However slow the machine is, some ten seconds have more than they allow.
  const many: number[] = []
  while (!many.includes(429) && many.length < 5_000) many.push(...(await Promise.all(Array.from({ length: 450 }, () => fetch(`${at}/marketing/intake/v1/submissions`, { method: "POST", body: "{}" }).then((r) => r.status)))))
  is("a stranger who asks for too much is told to wait", many.includes(429) && many.includes(200), many.filter((one) => one === 429).length)
  is("and somebody who is signed in is not", (await fetch(`${at}/do`, { method: "POST", body: "{}", headers: { cookie: "__Host-twenty-session=abc" } })).status === 200)
  const wrong: number[] = [], key_that_is_none = () => fetch(`${at}/do`, { method: "POST", body: "{}", headers: { authorization: "Bearer none" } }).then((r) => r.status)
  for (let n = 0; n < 20 || (n < 100 && !wrong.includes(429)); n++) wrong.push(...(await Promise.all(Array.from({ length: 50 }, key_that_is_none))))
  is("whoever comes with keys that are none is a stranger", wrong.includes(401) && wrong.includes(429), wrong.filter((one) => one === 401).length)
  is("and whoever has come in from there goes on", (await fetch(`${at}/do`, { method: "POST", body: "{}", headers: { cookie: "__Host-twenty-session=abc" } })).status === 200)
  is("a key makes nobody less of a stranger where none is asked for", (await Promise.all(Array.from({ length: 450 }, () => fetch(`${at}/marketing/intake/v1/submissions`, { method: "POST", body: "{}", headers: { authorization: "x" } }).then((r) => r.status)))).includes(429))
  is("a file of a version that is gone", (await fetch(`${at}/assets/index-old.js`, { headers: { ...loads.headers, cookie: "__Host-twenty-session=abc" } })).status === 404)

  // ── By hand ──
  const signed = (what: string) => createHmac("sha256", "a word").update(`scope: ${what}`).digest("hex"), with_mark = (path: string, mark: string, ask: RequestInit = {}) => fetch(`${at}/hands${path}`, { ...ask, headers: { "x-hands": mark, "x-gate": "sesame" } })
  const shelf = (path: string, ask: Parameters<typeof asks_by_hand>[2] = {}, word = "") => word ? with_mark(`/${path}`, word, ask as RequestInit) : asks_by_hand(`${at}/hands/${path}`, "a word", { ...ask, headers: { "x-gate": "sesame" } })
  const said_by_hand = (words: string[]) => JSON.stringify({ words, comes: "and this" }), hand = (words: string[], mark?: string) => mark === undefined ? asks_by_hand(`${at}/hands`, "a word", { method: "POST", body: said_by_hand(words) }) : with_mark("", mark, { method: "POST", body: said_by_hand(words) })
  const key = await hand(["key", "Kim", "owner"])
  is("whoever put the company here has the program do something", key.status === 200 && (await key.text()) === "key Kim owner and this")
  is("and nobody else", (await hand(["key"], "x".repeat(64))).status === 403 && (await hand(["key"], "")).status === 403 && (await hand(["key"], "é".repeat(64))).status === 403)
  await shelf("COPIES/db/one/00001", { method: "PUT", body: "a page" })
  is("a copy is laid there by hand, and taken again", (await (await shelf("COPIES/db/one/00001")).text()) === "a page" && JSON.stringify(await (await shelf("COPIES")).json()) === '[{"key":"db/one/00001","size":6}]')
  is("and nothing empties a company", (await shelf("COPIES", { method: "DELETE" })).status === 405 && (await shelf("COPIES/db/one/00001")).status === 200)
  is("by nobody else, and nowhere else", (await shelf("COPIES", {}, "x".repeat(64))).status === 403 && (await shelf("ASSETS/index.html")).status === 404 && (await shelf("COPIES/none")).status === 404)
  const link = (who: string, until: number, proof = signed(`in ${who} ${until} `)) => fetch(`${at}/in?${new URLSearchParams({ who, until: `${until}`, proof })}`, { redirect: "manual" }), soon = Date.now() + 60_000
  const comes = await link("kim@example.com", soon)
  const days = Number(/SESSION_DAYS: u64 = (\d+)/.exec(readFileSync(`${here}/../../server/base/lasts.blood`, "utf8"))?.[1])
  is("a link lets in whom it was made for", comes.status === 303 && comes.headers.get("location") === "/" && /twenty-session=in kim@example.com; Path=\/; .*HttpOnly/.test(comes.headers.get("set-cookie") ?? ""), [...comes.headers])
  is("and for as long as whoever signs in", days > 0 && (comes.headers.get("set-cookie") ?? "").includes(`; Max-Age=${days * 86_400};`), [days, ...comes.headers])
  is("for as long as it says, and nobody else", (await link("kim@example.com", Date.now() - 1)).status === 403 && (await link("eve@example.com", soon, signed(`in kim@example.com ${soon} `))).status === 403 && (await link("kim@example.com", soon + 1, signed(`in kim@example.com ${soon} `))).status === 403)
  await it.ends()
  for (const name of [marked, marked + ".br"]) rmSync(`${dir}/next/${name}`)
  it = await begins()
  is("a tab from before still finds its file, which is still private", await given(marked) === "for named colleagues" && (await fetch(`${at}/next/${marked}`)).status === 404)
  await it.ends(); it = await begins({ held: true })
  is("while a company goes back in time nobody gets in", (await fetch(`${at}/do`, { method: "POST", body: "{}" })).status === 503 && (await hand(["key"])).status === 200)

  // ── A trial that opens with a word ──
  await it.ends(); it = await begins({ gated: true }, { GATE: "sesame" })
  const shut = await fetch(`${at}/do`, { method: "POST", body: "{}" }), opens = await fetch(`${at}/gate/sesame`, { redirect: "manual" }), cookie = opens.headers.get("set-cookie")?.split(";")[0] ?? ""
  is("nobody comes in without the word", shut.status === 403 && (await fetch(`${at}/gate/other`)).status === 403)
  is("whoever has the address with the word in it does", opens.status === 303 && (await fetch(`${at}/do`, { method: "POST", body: "{}", headers: { cookie } })).status === 200, [opens.status, cookie])
  is("the front end's own files are behind it too", (await fetch(`${at}/assets/index-one.js`)).status === 403 && (await fetch(`${at}/releases.json`)).status === 403)
  const mine = await fetch(`${at}/assets/index-one.js`, { headers: { cookie } })
  is("but for the name and the sign on a phone's home screen", (await fetch(`${at}/manifest.json`)).status !== 403 && (await fetch(`${at}/images/scope/icon-180.png`)).status !== 403)
  await shelf("FILES/a/0", { method: "PUT", body: "a part" })
  is("Amazon and a website do not get into one from which nothing leaves", (await fetch(`${at}/webhooks/messaging/amazon/word`, { method: "POST", body: "{}" })).status === 403)
  is("a trial can be emptied", (await shelf("FILES", { method: "DELETE" })).status === 204 && (await (await shelf("FILES")).text()) === "[]")
  is("and whoever has it gets them as anywhere", mine.status === 200 && mine.headers.get("cache-control") === "public, max-age=31536000, immutable" && (await fetch(`${at}/assets/index-old.js`, { headers: { cookie } })).status === 404, [mine.status, ...mine.headers])
  const trial = await link("kim@example.com", soon, signed(`in kim@example.com ${soon} sesame`))
  is("a colleague's link opens a trial as well, for as long as the link holds", trial.headers.getSetCookie().some((one) => one.startsWith(cookie) && /Max-Age=[1-6]?\d;/.test(one)), trial.headers.getSetCookie())
  const far = Date.now() + 120 * 86_400_000, long = (await link("kim@example.com", far, signed(`in kim@example.com ${far} sesame`))).headers.getSetCookie(), lasts = (name: string) => Number(long.find((one) => one.includes(`${name}=`))?.match(/Max-Age=(\d+)/)?.[1])
  is("and with a link that holds for longer than a session the session ends as ever, and the gate with the link", lasts("twenty-session") === days * 86_400 && lasts("gate") > 119 * 86_400 && lasts("gate") <= 120 * 86_400, long)
  await it.ends(); it = await begins({ gated: true, world: true }, { GATE: "sesame" })
  is("but they do where the world is open, and nobody else", (await fetch(`${at}/webhooks/messaging/amazon/word`, { method: "POST", body: "{}" })).status === 200 && (await fetch(`${at}/do`, { method: "POST", body: "{}" })).status === 403)
  is("and one that was made for another word does not", (await link("kim@example.com", soon, signed(`in kim@example.com ${soon} other`))).status === 403)
  await it.ends(); it = await begins({ pages: undefined })
  const alone = await Promise.all(["/", "/objects/companies?view=1", "//elsewhere.example/a", "/next/a.b/c", "/a.js", "/assets/../next/a.b/"].map(as_written))
  is("where nobody else gives pages an address leads to the screens here, once, and never to another site", alone.join() === "302 /next/,302 /next/old/objects/companies?view=1,302 /next/old//elsewhere.example/a,404,404,404", alone)
  is("and nothing can be sent to a page", (await fetch(`${at}/objects/companies`, { method: "POST" })).status === 405)

  await it.ends(); it = await begins({}, {}, 1)
  const denied = await fetch(`${at}/next/host.js`, { headers: { cookie: "twenty-session=former" } })
  is("a refused screen file counts against the stranger limit", denied.status === 404 && (await fetch(`${at}/absent.js`)).status === 429)
} catch (e) { failed++; console.log("FAIL", e); console.log(said.slice(-3_000)) } finally { await it.ends(); rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `${failed} did not hold` : "all of it holds")
process.exit(failed ? 1 : 0)
