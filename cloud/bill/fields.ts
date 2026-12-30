import { office } from "./started.ts"
import { filled } from "./filled.ts"
const it = await office(process.argv[2]!)
try {
  await it.ask("/graphql"); const { cookie } = await filled(it)
  const does = async (step: object) => { const got = await fetch(`${it.at}/do`, { method: "POST", headers: { cookie, origin: it.at, "content-type": "application/json" }, body: JSON.stringify({ steps: [step] }) }); return await got.json() as any }
  const kinds = (await does({ do: "kinds", with: {} })).answers[0].kinds as { name: string; fields: { name: string; formula?: string }[] }[]
  await does({ do: "me", with: {} })
  const out: [number, string][] = []
  for (const kind of kinds) {
    const [row] = await it.sql(`SELECT uid FROM record WHERE kind = '${kind.name}' ORDER BY id LIMIT 1 OFFSET 7`), uid = (row![0] as any)?.uid
    if (!uid) continue
    const cost = async (fields: string[]) => { await it.bill(); const got = await does({ do: "find", with: { kind: kind.name, fields, where: { field: "id", is: uid } } }); if (got.code) return -1; const b = (await it.bill()).bill; return Object.values(b).reduce((s, one) => s + one.read, 0) }
    const base = await cost([])
    for (const field of kind.fields) { const n = await cost([field.name]); if (n - base > 60) out.push([n - base, `${kind.name}.${field.name}`]) }
  }
  for (const [n, what] of out.sort((a, b) => b[0] - a[0]).slice(0, 30)) console.log(String(n).padStart(7), what)
} finally { await it.ends() }
