// All of Scope in an object, with the database that it has there: PROGRAM=FILE.wasm node --test cloud/scope
import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { world } from "../trial/world.mjs"

const COMPANY = "00000000-0000-4000-8000-000000000001"
let it, key
const asks = async (step, who = key) => {
  const got = await it.ask("/do", { method: "POST", headers: { "content-type": "application/json", ...(who && { authorization: `Bearer ${who}` }) }, body: JSON.stringify({ steps: [step] }) })
  return { status: got.status, ...JSON.parse(got.text) }
}
before(async () => { it = await world(process.env.PROGRAM); await it.start() })
after(() => it.end())

test("what was built says which Blood made it", () => {
  assert.match(readFileSync(process.env.PROGRAM.replace(/[^/]*$/, "program.by"), "utf8"), /^blood \d+\.\d+\.\d+/)
})

test("whoever is refused as the very first leaves a database that the next one can use", async () => {
  assert.equal((await asks({ do: "me", with: {} }, "nobody")).status, 401)
  const { status, said } = await it.commanded(["key", "look", "owner"]); assert.equal(status, 200, said); key = said
  assert.deepEqual((await asks({ do: "me", with: {} })).answers[0].roles, ["owner"])
})
test("a record is made once, found, and a refusal in the middle of a call leaves nothing of it", async () => {
  const made = { do: "change", with: { changes: [{ kind: "company", id: COMPANY, make: true, set: { name: "Fjäll AB" } }] } }
  assert.equal((await asks(made)).status, 200)
  const both = await asks({ do: "change", with: { changes: [{ kind: "company", id: COMPANY, set: { name: "Other" } }, { kind: "company", id: COMPANY, set: { nonsense: 1 } }] } })
  assert.ok(both.status >= 400, JSON.stringify(both))
  assert.deepEqual((await asks({ do: "find", with: { kind: "company", fields: ["name"] } })).answers[0].rows, [{ id: COMPANY, name: "Fjäll AB" }])
})
test("what it knew is there again after it has gone and come back", async () => {
  await it.stop(); await it.start()
  assert.equal((await asks({ do: "find", with: { kind: "company", fields: ["name"] } })).answers[0].rows.length, 1)
})
test("an address without anybody behind it says so, and a line for news is let in only from our own pages", async () => {
  assert.equal((await it.ask("/nowhere")).status, 404)
  assert.equal((await it.ask("/readyz")).text, "ready")
  assert.equal((await it.ask("/live")).status, 401)
})

// ── A program that an agent sends ──

let n = 0
const says = async (method, params, who = key) => {
  const got = await it.ask("/mcp", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${who}` }, body: JSON.stringify({ jsonrpc: "2.0", id: ++n, method, params }) })
  return JSON.parse(got.text).result
}
/** What a program came to: its answer, or the sentence that it was refused with. */
const runs = async (code, how = {}, who = key) => { const { isError, content: [{ text }] } = await says("tools/call", { name: "scope_run", arguments: { code, ...how } }, who), said = JSON.parse(text); return isError ? said.sentence : said }
const companies = async () => (await asks({ do: "find", with: { kind: "company", fields: ["name"], order: ["name"] } })).answers[0].rows.map((one) => one.name)
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`

test("a program reads in loops, counts and gives back one value, and has nothing but the calls it makes", async () => {
  assert.deepEqual((await says("tools/list", {})).tools.map((one) => one.name), ["scope_types", "scope_do", "scope_run"])
  const made = await runs(`
    const [first, second] = await Promise.all([10, 11].map((n) => scope("change", { changes: [{ kind: "company", id: "${uuid(0)}".slice(0, -2) + n, make: true, set: { name: "Run " + n } }] })))
    const { rows } = await scope("find", { kind: "company", fields: ["name"] })
    console.log("there are", rows.length, { first, second })
    return { names: rows.map((one) => one.name).sort(), way: await fetch("https://example.com").then(() => "out", (e) => e.message), has: Object.keys(this.env) }`)
  assert.deepEqual(made.gives.names, ["Fjäll AB", "Run 10", "Run 11"])
  assert.match(made.gives.way, /not permitted to access the internet/)
  assert.deepEqual([made.gives.has, made.calls, made.changed, made.printed], [[], 3, { company: 2 }, 'there are 3 {"first":{"touched":1},"second":{"touched":1}}'])
  // What it wrote in two calls is taken back by one undo, with the id of the run.
  assert.equal((await asks({ do: "undo", with: { call: made.id } })).status, 200)
  assert.deepEqual(await companies(), ["Fjäll AB"])
})

test("a run is done once: sent again under its id it is not begun anew, however it would read now, and is told what it wrote", async () => {
  const id = uuid(900), counts = `
    const { rows } = await scope("find", { kind: "company", fields: ["name"] })
    for (const _ of rows) await scope("me", {})
    await scope("change", { changes: [{ kind: "company", id: crypto.randomUUID(), make: true, set: { name: "Counted " + rows.length } }] })
    return rows.length`
  assert.equal((await runs(counts, { id })).gives, 1)
  // It would read two now, make another number of calls before it writes, and write another company.
  assert.match(await runs(counts, { id }), /A run with this id has run already, and nothing is done twice\. What it wrote stands: lines of history, 1 of company\./)
  assert.deepEqual(await companies(), ["Counted 1", "Fjäll AB"])
  // Sent again while it is still at work, as when a line dropped, it does not run beside itself.
  const slow = `
    for (let n = 0; n < 40; n++) await scope("find", { kind: "company", fields: ["name"] })
    await scope("change", { changes: [{ kind: "company", id: crypto.randomUUID(), make: true, set: { name: "Slow" } }] })
    return 1`
  const both = await Promise.all([runs(slow, { id: uuid(990) }), runs(slow, { id: uuid(990) })])
  assert.deepEqual([both.filter((one) => one.gives === 1).length, both.filter((one) => /at work at this moment/.test(one)).length, (await companies()).filter((one) => one === "Slow").length], [1, 1, 1])
  assert.equal((await asks({ do: "undo", with: { call: uuid(990) } })).status, 200)
  // To look at what it would do is no run, and one that only read is run again.
  assert.equal((await runs(counts, { id, preview: true })).gives, 2)
  const reads = `return (await scope("find", { kind: "company", fields: ["name"] })).rows.length`
  assert.deepEqual([(await runs(reads, { id: uuid(901) })).gives, (await runs(reads, { id: uuid(901) })).gives], [2, 2])
})

test("a call of a program is no larger than anybody's, and many at once all come back", async () => {
  assert.match(await runs(`await scope("change", { changes: [{ kind: "note", id: crypto.randomUUID(), make: true, set: { body: "x".repeat(1_400_000) } }] })`), /The program threw.*more than Scope takes at once, which is 1310720\. Send it in parts\./)
  // It is counted in bytes, as the door counts it: a million letters of three bytes each are too many.
  assert.match(await runs(`await scope("change", { changes: [{ kind: "note", id: crypto.randomUUID(), make: true, set: { body: "漢".repeat(1_000_000) } }] })`), /A call of 30\d+ bytes is more than Scope takes at once/)
  const many = await runs(`return (await Promise.all(Array.from({ length: 25 }, () => scope("find", { kind: "company", fields: ["name"] })))).map((one) => one.rows.length)`)
  assert.deepEqual([many.gives.length, new Set(many.gives).size, many.calls], [25, 1, 25])
})

test("a program is whoever sent it: one that may only look can only look", async () => {
  await asks({ do: "change", with: { changes: [{ kind: "rights", id: uuid(30), make: true, set: { role: "looker", kind: "company", may: ["see"] } }] } })
  const { said: looker } = await it.commanded(["key", "peek", "looker"])
  const got = await runs(`
    const { rows } = await scope("find", { kind: "company", fields: ["name"] })
    try { await scope("change", { changes: [{ kind: "company", id: rows[0].id, set: { name: "Taken over" } }] }) } catch (e) { return { saw: rows.length, code: e.code, said: e.message } }`, {}, looker)
  assert.deepEqual([got.gives.saw, got.gives.code, got.changed], [2, "forbidden", undefined])
  assert.ok(!(await companies()).includes("Taken over"))
})

test("a preview writes nothing, and says so when the program read on after what it would have changed", async () => {
  const one = await runs(`return (await scope("change", { changes: [{ kind: "company", id: "${COMPANY}", set: { name: "Other" } }] })).touched`, { preview: true })
  assert.deepEqual([one.gives, one.changed, one.preview], [1, { company: 1 }, "Nothing was written. This is what a run would change now."])
  const two = await runs(`
    await scope("change", { changes: [{ kind: "company", id: "${COMPANY}", set: { name: "Other" } }] })
    return (await scope("find", { kind: "company", fields: ["name"], where: { field: "name", is: "Other" } })).rows.length`, { preview: true })
  assert.equal(two.gives, 0)
  assert.match(two.preview, /made 1 more call, and those saw Scope as it is/)
  assert.ok((await companies()).includes("Fjäll AB"))
})

test("a program that throws says where, what it printed comes along, and each limit says what to do instead", async () => {
  assert.equal(await runs(`console.log("before")\nconst nobody = undefined\nreturn nobody.name`), "The program threw at line 3: Cannot read properties of undefined (reading 'name') It printed: before")
  assert.match(await runs(`await scope("find", { kind: "nonsense" })`), /^The program threw at line 1: .*nonsense/)
  assert.match(await runs(`const a = = 1`), /^The program cannot be read.*SyntaxError: Unexpected token '='/)
  assert.match(await runs(`return "x".repeat(30000)`), /^What the program gives back is 30002 characters, and 24000 is the most\. Count or pick/)
  assert.match(await runs(`await new Promise(() => {})`), /waits for something that never comes/)
  // What it wrote before it was stopped stands, and the refusal says how to take it back.
  // Finish the write first. Ask for the next thousand together so that the call limit wins even on a slow machine.
  const many = await runs(`
    await scope("change", { changes: [{ kind: "company", id: "${uuid(40)}", make: true, set: { name: "Before the end" } }] })
    await Promise.all(Array.from({ length: 1000 }, () => scope("me")))`, { id: uuid(902) })
  assert.match(many, /^The program made more than 1000 calls and was stopped\. Ask for many records in one call/)
  assert.match(many, new RegExp(`stands: lines of history by kind {"company":1}, in 1000 calls\\. \`undo\` with the call ${uuid(902)} takes all of it back\\. A run after that takes a new id`))
  assert.equal((await asks({ do: "undo", with: { call: uuid(902) } })).status, 200)
  assert.equal((await runs(`console.log("x".repeat(5000)); return 1`)).printed.length, 4000 + "… (1000 more characters)".length)
})

test("what is closed to an agent is as closed to its program, in the same words", async () => {
  const way_in = { do: "change", with: { changes: [{ kind: "pass", id: uuid(50), make: true, set: { name: "stays", role: "owner" } }] } }, direct = await asks(way_in)
  assert.ok(direct.status >= 400, JSON.stringify(direct))
  assert.equal((await runs(`try { await scope.all([${JSON.stringify(way_in)}]) } catch (e) { return e.message }`)).gives, direct.sentence)
})

test("a call that is on its way when the program is stopped is counted with what it wrote", async () => {
  // A thousand and one calls at once: the last one that is let through writes, and the one after it stops the program while all of them are on their way.
  const stopped = await runs(`await Promise.all(Array.from({ length: 1001 }, (_, n) => n === 999 ? scope("change", { changes: [{ kind: "company", id: "${uuid(70)}", make: true, set: { name: "On its way" } }] }) : scope("me")))`, { id: uuid(904) })
  assert.match(stopped, /^The program made more than 1000 calls and was stopped\..*stands: lines of history by kind {"company":1}, in 1000 calls/)
  assert.ok((await companies()).includes("On its way"))
})

test("a program that takes too long is stopped: what it wrote stands and is said, and it writes nothing after that", async () => {
  // Only this trial needs a short deadline. The ones that count calls get the usual thirty seconds.
  await it.stop()
  await it.start([], { seconds: 2 })
  const slow = await runs(`
    await scope("change", { changes: [{ kind: "company", id: "${uuid(60)}", make: true, set: { name: "In time" } }] })
    await new Promise((go) => setTimeout(go, 3000))
    await scope("change", { changes: [{ kind: "company", id: "${uuid(61)}", make: true, set: { name: "Too late" } }] })`, { id: uuid(903) })
  assert.match(slow, /^The program ran for more than 2 seconds and was stopped\. Do less in one run/)
  assert.match(slow, new RegExp(`stands: lines of history by kind {"company":1}, in 1 calls\\. \`undo\` with the call ${uuid(903)}`))
  await new Promise((go) => setTimeout(go, 2000))
  const now = await companies()
  assert.deepEqual([now.includes("In time"), now.includes("Too late")], [true, false])
})
