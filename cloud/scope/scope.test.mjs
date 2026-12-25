// All of Scope in an object, with the database that it has there: PROGRAM=FILE.wasm node --test cloud/scope
import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { world } from "../trial/world.mjs"

const COMPANY = "00000000-0000-4000-8000-000000000001"
let it, key
const asks = async (step, who = key) => {
  const got = await it.ask("/do", { method: "POST", headers: { "content-type": "application/json", ...(who && { authorization: `Bearer ${who}` }) }, body: JSON.stringify({ steps: [step] }) })
  return { status: got.status, ...JSON.parse(got.text) }
}
before(async () => { it = await world(process.env.PROGRAM); await it.start() })
after(() => it.end())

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
