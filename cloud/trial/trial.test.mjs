// What the object promises to a program, tried in workerd itself: node --test cloud/trial
import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { createCipheriv, createHash, createHmac } from "node:crypto"
import { createServer } from "node:http"
import { connect } from "node:net"
import { world } from "./world.mjs"

let it, outside, url, waiting = 0
const both = Promise.withResolvers(), answer = Promise.withResolvers()
before(async () => {
  it = await world(); await it.start(); assert.equal((await it.ask("/make/2000")).text, "made")
  // Hold the first two requests open until the independent echo has answered.
  outside = createServer(async (asks, answers) => {
    const [, large, unsaid] = /^\/large\/(\d+)(-unsaid)?/.exec(asks.url) ?? []
    if (large) { if (!unsaid) answers.setHeader("content-length", large); for (let left = Number(large); left > 0; left -= 65536) answers.write(Buffer.alloc(Math.min(left, 65536), 120)); return answers.end() }
    if (asks.url === "/drop") { return asks.socket.destroy() }
    let body = ""; for await (const one of asks) body += one
    if (asks.method === "GET" && (asks.url === "/a" || asks.url === "/b")) {
      if (++waiting === 2) both.resolve()
      await answer.promise
      waiting--
    }
    answers.end(`${asks.method} ${asks.headers["x-turn"]}${asks.url}<${body}>`)
  }).listen(0, "127.0.0.1"); await new Promise((r) => outside.on("listening", r)); url = `http://127.0.0.1:${outside.address().port}`
})
after(async () => { outside.close(); await it.end() })
const text = async (path, given) => (await it.ask(path, given)).text

test("a request goes in and an answer comes out with status, headers and body", async () => {
  const got = await it.ask("/echo", { method: "POST", body: "å".repeat(100_000), headers: { "x-one": "1" } })
  assert.equal(got.status, 201); assert.match(got.headers["x-head"], /^\d+$/); assert.equal(got.text, "å".repeat(100_000))
})
test("what somebody wrote does not become a line of its own in the head of an answer", async () => {
  const { headers } = await it.ask("/split")
  assert.equal(headers["x-scope-pours"], undefined); assert.equal(headers["x-two"], undefined); assert.match(headers["x-one"], /^1 .*x-two: 2$/)
})
test("one instance serves everybody, and what an errand took is free again", async () => {
  const before = it.instances(), body = "x".repeat(1_000_000)
  for (let i = 0; i < 100; i++) assert.equal((await text("/echo", { method: "POST", body })).length, body.length)
  assert.equal(it.instances(), before)
})
test("every kind of value goes to the database and comes back", async () => {
  assert.equal(await text("/values"), "[Val.Int { 0: 5 }, Val.Real { 0: 5.5 }, Val.Text { 0: å\0b }, Val.Bytes { 0: [0, 255] }, Val.Null, Val.Int { 0: 1 }, Val.Text { 0: 9223372036854775807 }, Val.Int { 0: 7 }, Val.Text { 0: ? }, Val.Text { 0: integer }, Val.Text { 0: [5,5.5,-7] }, Val.Text { 0: 5 }, Val.Int { 0: 9 }]")
})
test("a refusal says why, in the words of the database", async () => {
  const all = (await text("/refused")).split("\n")
  assert.deepEqual(all.slice(0, 5), ["Why.Alike UNIQUE constraint failed: said.one", "Why.Empty NOT NULL constraint failed: said.what", "Why.Rule CHECK constraint failed: not_long", "Why.Link FOREIGN KEY constraint failed", 'Why.Wrong near "SELEC": syntax error at offset 0'])
  assert.match(all[5], /^Why.Wrong To execute a transaction/)
})
test("what an errand wrote stays, goes, or is done again from the beginning", async () => {
  assert.equal(await text("/stays"), "1 "); assert.equal(await text("/goes"), "gone"); assert.equal(await text("/again"), "1 knows")
  assert.equal(await text("/said"), "stays again")
})
test("what stays goes on by itself, in a transaction of its own", async () => {
  assert.equal(await text("/on"), "further: "); assert.equal(await text("/said"), "stays again on")
})
test("a program that breaks off leaves nothing behind, and the next one finds a new instance", async () => {
  const broken = await it.ask("/traps/5"); assert.equal(broken.status, 500); assert.equal(JSON.parse(broken.text).code, "broken"); assert.equal(await text("/stays"), "2 "); assert.equal(await text("/said"), "stays again on stays")
  assert.match(it.said, /the program broke off/)
})
test("somebody with the word has it do something with their own hands", async () => {
  assert.deepEqual(await it.commanded(["key", "a name", "owner"], "one\ntwo"), { status: 200, said: "3 key+a name+owner<one\ntwo>" })
})
test("two that wait outside do not disturb each other nor anybody else", async () => {
  const two = Promise.all(["/a", "/b"].map((path) => text("/outside", { method: "POST", body: url + path })))
  try {
    // If the outside calls time out first, fail here as well as on their answers.
    await Promise.race([both.promise, two])
    assert.equal(waiting, 2)
    assert.equal(await text("/echo"), "")
  } finally { answer.resolve() }
  assert.deepEqual(await two, ["a: 200 200 POST 2/a<GET 1/a<>>", "b: 200 200 POST 2/b<GET 1/b<>>"])
})
test("a program that may wait can call as deep as any other", async () => {
  assert.equal(await text("/deep/8000"), "4000"); assert.equal(await text("/outside", { method: "POST", body: "deep/8000" }), "8000: 4000")
})
test("a job outside that finds nobody, loses its answer or breaks off comes back and says so", async () => {
  const back = (body) => text("/outside", { method: "POST", body })
  assert.equal(await back("http://nowhere.invalid/a"), "a: Lost.Before"); assert.equal(await back(`${url}/drop`), "drop: Lost.Unsure"); assert.equal(await back(`${url}/trap`), "trap: broke off")
})
test("an answer is read as far as somebody has said, and a large one lies in the program once", async () => {
  const back = async (path) => (await text("/outside", { method: "POST", body: url + path })).split(": ")[1]
  assert.equal(await back("/large/100000"), "200 true 100000"); assert.equal(await back("/large/100000-unsaid"), "200 true 100000"); assert.equal(await back("/large/0"), "200 true 0")
  assert.equal(await back("/large/100001"), "200 false 0"); assert.equal(await back("/large/90000000-unsaid"), "200 false 0")
  assert.equal(await back("/large/30000000"), "200 true 30000000"); assert.doesNotMatch(it.said, /large/)
})
test("an errand that wants more memory than there is breaks off alone, and a large one does not stay large", async () => {
  assert.equal((await it.ask("/memory/200")).status, 500)
  const before = it.memory(); for (let i = 0; i < 30; i++) assert.equal(await text("/memory/50"), `${50 * 2 ** 20}`)
  await new Promise((r) => setTimeout(r, 500)); await text("/echo"); const more = it.memory() - before; assert.ok(more < 120, `${more} MB more`)
})
test("ciphers are those of the rest of the world", async () => {
  const seals = createCipheriv("aes-256-gcm", createHash("sha256").update("key").digest(), createHash("sha1").update("nonce").digest().subarray(0, 12)).setAAD(Buffer.from("here"))
  const sealed = Buffer.concat([seals.update("a secret"), seals.final(), seals.getAuthTag()]).toString("hex")
  assert.equal(await text("/crypto"), `${sealed} a secret true true true ${createHmac("sha256", "key").update("data").digest("hex")} ${createHmac("sha1", "key").update("data").digest("hex")}`)
})
test("the alarm wakes the program, and a window hears of it", async () => {
  // What a window hears comes by a line of its own, so it may be there somewhat later than the answer to whoever caused it.
  const hears = async (window, all) => { for (const end = Date.now() + 10_000; window.heard.length < all.length && Date.now() < end; ) await new Promise((r) => setTimeout(r, 10)); assert.deepEqual(window.heard, all) }
  const window = await it.window("/live"), others = await it.window("/live")
  await text("/goes"); await text("/stays"); await hears(window, ["first", "stays"]); window.send("ping"); await hears(window, ["first", "stays", "pong"])
  assert.equal(await text("/alarm/300"), "set"); await hears(window, ["first", "stays", "pong", "woken"]); await hears(others, ["first", "stays", "woken"]); assert.match(await text("/said"), /woken$/)
  // Each hears of what it was let in for, and whose a thing is stays here. As many kinds as no company has, since what is kept with a window has a limit.
  const own = await it.window("/live/300"); await text("/stays"); await hears(own, ["first", "stays mark.brief"]); await hears(window, ["first", "stays", "pong", "woken", "stays"])
  // The first takes back what it did, so nobody is hung up on, and what comes after it is still heard.
  await text("/hang-up/1"); await text("/stays"); await hears(window, ["first", "stays", "pong", "woken", "stays", "stays"])
  await text("/hang-up/2"); await hears(window, ["first", "stays", "pong", "woken", "stays", "stays", "bye"]); await hears(others, ["first", "stays", "woken", "stays", "stays", "bye"])
  for (const end = Date.now() + 10_000; window.readyState === WebSocket.OPEN && Date.now() < end; ) await new Promise((r) => setTimeout(r, 10)); assert.notEqual(window.readyState, WebSocket.OPEN)
})
test("a window that was hung up on and never says goodbye is in nobody's way", async () => {
  // A telephone that fell asleep: its line stands there until Cloudflare gives it up, and all that others do meanwhile has to be answered.
  const line = connect(it.port, "127.0.0.1"); line.resume()
  line.write(`GET /live HTTP/1.1\r\nhost: 127.0.0.1\r\nupgrade: websocket\r\nconnection: Upgrade\r\nsec-websocket-version: 13\r\nsec-websocket-key: ${Buffer.alloc(16).toString("base64")}\r\n\r\n`)
  await new Promise((good, bad) => { line.once("data", good); line.once("error", bad) })
  for (const path of ["/hang-up/2", "/stays", "/hang-up/2"]) assert.equal((await it.ask(path)).status, 200, path)
  line.destroy()
})
test("an alarm that stands already is not set again, not after a sleep either, and one that has called is", async () => {
  // In a world of its own: a window that another trial has left open would keep the object awake.
  const it = await world(); await it.start(); await it.ask("/make/1"); const text = async (path) => (await it.ask(path)).text
  try {
  const woken = async () => (await text("/said")).split("woken").length, wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const wakes = async (times) => { for (const end = Date.now() + 30_000; await woken() < times && Date.now() < end; ) await wait(100); assert.equal(await woken(), times) }
  // An object that nobody has asked for ten seconds has forgotten everything, and on a busy machine later. Only asking shows whether it has, and keeps it awake, so whoever finds it awake lets it sleep longer.
  let slept = false, moment = 0
  for (const ms of [13_000, 20_000, 30_000, 45_000]) {
    const [alarms, times] = [it.alarms(), await woken()]; moment = Date.now() + ms + 5_000
    for (let i = 0; i < 5; i++) await text(`/alarm-at/${moment}`)
    assert.equal(it.alarms() - alarms, 1)
    const instances = it.instances(); await wait(ms); await text(`/alarm-at/${moment}`); slept = it.instances() > instances
    // A machine that was away for so long that the moment is over says nothing of it.
    if (Date.now() < moment) assert.equal(it.alarms() - alarms, 1); else slept = false
    await wakes(times + 1); if (slept) break
  }
  assert.ok(slept, "it never fell asleep")
  // The same moment is over now, so whoever names it once more is to be woken at once.
  const [alarms, times] = [it.alarms(), await woken()]
  await text(`/alarm-at/${moment}`); assert.equal(it.alarms() - alarms, 1); await wakes(times + 1)
  } finally { await it.end() }
})
