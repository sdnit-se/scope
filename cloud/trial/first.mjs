// node cloud/trial/first.mjs PROGRAM.wasm: what somebody waits for who is the first to ask all of Scope something, with a database that is there already.
import { createHash } from "node:crypto"
import { world } from "./world.mjs"

const it = await world(process.argv[2]), least = (all) => Math.min(...all).toFixed(1), middle = (all) => all.sort((a, b) => a - b)[all.length >> 1].toFixed(1)
const since = performance.now(); await it.start(); const first = await it.ask("/readyz")
console.log(`an empty database is brought to this release: ${(performance.now() - since).toFixed(0)} ms`)
if (first.status >= 500) { console.log(first.status, first.text, it.said.slice(-3000)); await it.end(); process.exit(1) }
const token = "a key for a trial", hash = createHash("sha256").update(token).digest("hex")
await it.sql(`INSERT INTO record (uid, kind, name, made, changed) VALUES ('5c0be000-0000-4000-8000-00000000000f', 'pass', NULL, 1, 1)`)
await it.sql(`INSERT INTO pass_all (id, name, hash, role) SELECT id, 'trial', '${hash}', 'owner' FROM record WHERE uid = '5c0be000-0000-4000-8000-00000000000f'`)
const asks = (step) => it.ask("/do", { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ steps: [step] }) })
const make = await it.ask("/do", { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: "change", with: { changes: Array.from({ length: 100 }, (_, i) => ({ kind: "company", id: `5c0be000-0000-4000-8000-0000000001${String(i).padStart(2, "0")}`, make: true, set: { name: `Company ${i}` } })) } }] }) })
if (make.status !== 200) console.log(make.status, make.text.slice(0, 400), it.said.slice(-1500))
const timed = async (step, anew) => { if (anew) await it.anew(); const since = performance.now(), got = await asks(step); const ms = performance.now() - since; if (got.status !== 200) throw Error(`${got.status} ${got.text.slice(0, 500)}`); return [ms, got.text.length] }
const robots = async (anew) => { if (anew) await it.anew(); const since = performance.now(); await it.ask("/nowhere"); return performance.now() - since }
const several = async (n, ask) => { const all = []; for (let i = 0; i < n; i++) all.push(await ask()); return all }
await several(30, () => robots(true)) // so that V8 has compiled what it will
console.log(`nothing at this address: ${middle(await several(40, () => robots()))} ms, and as the first question ${middle(await several(40, () => robots(true)))}`)
for (const [what, step] of [["100 companies", { do: "find", with: { kind: "company", fields: ["name", "owner"], limit: 100 } }], ["all kinds", { do: "kinds", with: {} }]]) {
  const [, size] = await timed(step).catch((e) => { console.log(what, `${e}`); return [0, 0] }); if (!size) continue
  await several(20, () => timed(step, true))
  console.log(`${what} (${size} bytes): ${middle((await several(40, () => timed(step))).map(([ms]) => ms))} ms, and as the first question ${middle((await several(40, () => timed(step, true))).map(([ms]) => ms))}`)
}
await it.end()
