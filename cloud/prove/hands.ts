import { Database } from "bun:sqlite"
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { createHmac } from "node:crypto"
import { tmpdir } from "node:os"
import { laid } from "../config.ts"
import { asks_by_hand, hands } from "../hands.ts"
import { database_with, started } from "../local.ts"

const here = import.meta.dir, dir = mkdtempSync(`${tmpdir()}/hands-`), port = 20_000 + Math.floor(Math.random() * 9_000), at = `http://127.0.0.1:${port}`, WORD = "a word"
let failed = 0, said = ""
const is = (what: string, holds: unknown, more: unknown = "") => { if (!holds) failed++; console.log(holds ? "ok  " : "FAIL", what, holds ? "" : JSON.stringify(more)) }
mkdirSync(`${dir}/front`); writeFileSync(`${dir}/front/index.html`, "<title>Scope</title>")
laid(dir, { name: "scope-trial", address: at, jurisdiction: "eu", object: "company" }, "one", `${dir}/front`, Object.fromEntries(["main.js", "door.js", "paths.js", "near.js", "run.js", "rim.js"].map((one) => [one, one === "rim.js" ? `${here}/company.js` : `${here}/../${one}`])))
const begins = (word = WORD) => started(dir, { port, keeps: `${dir}/kept`, secrets: { SCOPE_SECRET: word }, says: (line) => (said += line) })
let it = await begins()
try {
  const said_by_hand = (words: string[]) => JSON.stringify({ words }), with_mark = (path: string, mark: string, ask: RequestInit = {}) => fetch(`${at}/hands${path}`, { ...ask, headers: { "x-hands": mark } })
  const hand = (words: string[], mark?: string) => mark === undefined ? asks_by_hand(`${at}/hands`, WORD, { method: "POST", body: said_by_hand(words) }) : with_mark("", mark, { method: "POST", body: said_by_hand(words) })
  const place = new URL(`${at}/hands`), makes = (now?: number, body = said_by_hand(["key"]), method = "POST", url = place) => hands(WORD, method, url, body, now), mark = makes()
  is("what was signed for one question does it once", (await hand(["key"], mark)).status === 200 && (await hand(["key"], mark)).status === 403)
  await it.ends(); it = await begins()
  is("also when the object has begun anew meanwhile", (await hand(["key"], mark)).status === 403)
  is("and two that are alike are two", (await Promise.all(Array.from({ length: 20 }, () => hand(["key"])))).every((one) => one.status === 200))
  is("of twenty that come with the same at once one is let in", (await Promise.all(Array.from({ length: 20 }, ((mark) => () => hand(["key"], mark))(makes())))).filter((one) => one.status === 200).length === 1)
  is("it ends by itself, and none lasts for long", (await hand(["key"], makes(Date.now() - 30_001))).status === 403 && (await hand(["key"], makes(Date.now() + 40_000))).status === 403)
  is("it is good for nothing else", (await hand(["in", "eve@example.com"], makes())).status === 403 && (await with_mark("/COPIES", makes())).status === 403 && (await with_mark("/COPIES", makes(undefined, "", "PUT", new URL(`${at}/hands/COPIES`)))).status === 403)
  is("the one that was the same each time opens nothing", (await hand(["key"], createHmac("sha256", WORD).update("scope: hands").digest("hex"))).status === 403)
  const clock = Date.now
  try { Date.now = () => clock() + 7 * 86_400_000; is("somebody whose clock is wrong is told so, and comes in", (await hand(["key"])).status === 200 && (await hand(["key"])).status === 200) } finally { Date.now = clock }
  is("and with the right one again", (await hand(["key"])).status === 200)
  const twice = JSON.stringify({ words: ["emptied"], object: "put-back-twice" }), empties = makes(undefined, twice), emptied = () => with_mark("", empties, { method: "POST", body: twice })
  is("what empties an object does not forget that it was asked", (await emptied()).status === 204 && (await emptied()).status === 403)
  const inside = async (...words: string[]) => (await asks_by_hand(`${at}/hands`, WORD, { method: "POST", body: JSON.stringify({ words, object: "hands" }) })).status
  is("and nobody has the object that remembers it do anything", (await Promise.all([inside("emptied"), inside("put-back", "one"), inside("back-to", "2026-12-28"), inside("key", "Kim", "owner")])).every((one) => one === 400) && (await emptied()).status === 403)
  is("a mark has four parts, and its time is written in one way", (await hand(["key"], `${makes()}.more`)).status === 403 && (await hand(["key"], makes().replace(/^/, "+"))).status === 403)
  const time_of = async (mark: string) => (await hand(["key"], mark)).headers.get("x-hands-now")
  is("only who has the word is told the time", !(await time_of("x".repeat(64))) && !(await time_of(makes().replace(/.$/, "x"))) && /^\d{13}\.[0-9a-f]{64}$/.test((await time_of(makes(Date.now() - 60_000))) ?? ""))

  const heard: string[] = [], tomorrow = Date.now() + 86_400_000, lies: Record<string, string>[] = [{ "x-hands-now": `${tomorrow}` }, { "x-hands-now": `${tomorrow}.${"0".repeat(64)}` }, { "x-hands-now": (await time_of(makes(Date.now() - 60_000)))! }, { "x-hands-now": "NaN" }, { "x-hands-now": `${tomorrow}.${"\u00e9".repeat(64)}` }, {}]
  const between = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: (request) => { heard.push(request.headers.get("x-hands") ?? ""); return Response.json({ sentence: "That is not the word that Scope was put here with." }, { status: 403, headers: lies[heard.length - 1] }) } })
  for (const _ of lies) await asks_by_hand(`http://127.0.0.1:${between.port}/hands`, WORD, { method: "POST", body: said_by_hand(["key"]) })
  const by_themselves = heard.splice(0)
  process.env.SCOPE_DOOR_BEFORE = "1"
  try { await asks_by_hand(`http://127.0.0.1:${between.port}/hands`, WORD) } finally { delete process.env.SCOPE_DOOR_BEFORE; between.stop(true) }
  is("a door from before is met by whoever says so", heard.length === 2 && heard[1] === createHmac("sha256", WORD).update("scope: hands").digest("hex"))
  is("nobody in between gets a mark for another day, or the one from before", by_themselves.length === lies.length && by_themselves.every((one) => one.split(".").length === 4 && Math.abs(Number(one.split(".")[0]) - Date.now()) < 40_000), by_themselves)
  is("and the next one at the door comes in", (await hand(["key"])).status === 200)
  const sheet = new URL(`${at}/hands/COPIES/db/two/00001`)
  await with_mark("/COPIES/db/two/00001", makes(undefined, "a page", "PUT", sheet), { method: "PUT", body: "others" })
  is("other bytes than those that were signed are not kept", (await asks_by_hand(`${sheet}`, WORD)).status === 404)
  await asks_by_hand(`${sheet}`, WORD, { method: "PUT", body: "a page" })
  is("and those that were are", (await (await asks_by_hand(`${sheet}`, WORD)).text()) === "a page")
  await fetch(`${at}/healthz`); await it.ends()
  const lie = (readdirSync(`${dir}/kept`, { recursive: true }) as string[]).filter((one) => /[0-9a-f]{64}\.sqlite$/.test(one)), company = database_with("heard", `${dir}/kept`)?.at
  is("the company's database is told from that of the object that remembers", lie.length > 1 && company && new Database(company).query("SELECT count(*) AS n FROM part").get() && !database_with("nowhere", `${dir}/kept`), lie)
  it = await begins("")
  const later = `${clock() + 9_000}`, by_nothing = createHmac("sha256", "").update(`scope: in a ${later} `).digest("hex")
  is("a door that was given no word lets nobody in by an empty one", (await hand(["key"], hands("", "POST", place, said_by_hand(["key"])))).status === 403 && (await fetch(`${at}/in?${new URLSearchParams({ who: "a", until: later, proof: by_nothing })}`)).status === 403)
} finally { await it.ends().catch(() => {}); rmSync(dir, { recursive: true, force: true }) }
if (failed) { console.log(said.slice(-2_000)); process.exit(1) }
