// Has the invented company move into a trial that is empty, by its door as people would: `stand company > FILE`, `./deploy NAME anew` and then
//
//     bun cloud/prove/invented.ts NAME FILE
//
// Afterwards `./deploy NAME in seller@scope.example.test 48` gives a link for a phone.
import { readFileSync } from "node:fs"
import { arrange } from "../../stand/day/arranged.ts"

const [name, file] = process.argv.slice(2), root = `${import.meta.dir}/../..`
const it = JSON.parse(readFileSync(`${process.env.XDG_CONFIG_HOME ?? `${process.env.HOME}/.config`}/scope/${name}.json`, "utf8"))
if (!it.gated) throw new Error(`${name} is no trial.`)
const by_hand = async (...words: string[]) => (await new Response(Bun.spawn([`${root}/deploy`, name!, "do", ...words], { stdin: null }).stdout).text()).trim()
const as = (who: Record<string, string>) => async (body: string): Promise<any> => {
  const got = await fetch(`${it.address}/do`, { method: "POST", headers: { "x-gate": it.secrets.GATE, ...who, "content-type": "application/json" }, body }), text = await got.text()
  // For half a minute after it was emptied some are still sent to the object from before, and hear that they shall come again.
  if (got.status === 503) { await Bun.sleep(2_000); return as(who)(body) }
  if (!got.ok) throw new Error(`${got.status} ${text.slice(0, 600)}\n${body.slice(0, 300)}`)
  return JSON.parse(text)
}
const key = as({ authorization: `Bearer ${await by_hand("key", "invented", "owner")}` }), calls = readFileSync(file!, "utf8").trim().split("\n"), start = performance.now(), took: number[] = []
// What an area has that has not come over yet is left out, and told.
const knows = new Map((await key('{"steps":[{"do":"kinds","with":{}}]}')).answers[0].kinds.map((one: any) => [one.name, new Set(one.fields.map((field: any) => field.name))]) as [string, Set<string>][]), left = new Set<string>()
for (const call of calls) {
  const { steps } = JSON.parse(call), changes = steps[0].with.changes.filter((one: any) => knows.has(one.kind) || (left.add(one.kind), false))
  for (const one of changes) for (const field of Object.keys(one.set)) if (!knows.get(one.kind)!.has(field)) { left.add(`${one.kind}.${field}`); delete one.set[field] }
  const since = performance.now()
  if (changes.length) await key(JSON.stringify({ steps: [{ do: "change", with: { changes } }] }))
  took.push(performance.now() - since)
}
if (left.size) console.log(`left out, since nothing knows it yet: ${[...left].join(", ")}`)
console.log(`${calls.length} calls with ${calls.reduce((sum, one) => sum + JSON.parse(one).steps[0].with.changes.length, 0)} records in ${((performance.now() - start) / 1000).toFixed(1)} s, the longest ${Math.round(Math.max(...took))} ms`)
// Pages and lists are arranged by whoever works there, since a key has none of its own.
const admin = as({ cookie: `__Host-twenty-session=${await by_hand("in", "admin@scope.example.test")}`, origin: it.address })
await arrange(async (what, input) => (await admin(JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: what, with: input }] }))).answers[0])
console.log("and it is arranged as one that has worked here for years")
