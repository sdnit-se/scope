import { Database } from "bun:sqlite"
import { asks_by_hand } from "../../cloud/hands.ts"

const { SCOPE_DATABASE: file, SCOPE: program, SCOPE_SERVER: server } = process.env
let open: Database | undefined

export async function past_the_door<T>(server: string, question: string): Promise<T[]> {
  const got = await fetch(`${server}/bill`, { method: "POST", body: JSON.stringify([question]) })
  if (!got.ok) throw new Error(`${question}: ${await got.text()}`)
  return ((await got.json()) as T[][])[0]!
}
export async function at_hands(server: string, word: string, words: string[]): Promise<string> {
  const got = await asks_by_hand(`${server}/hands`, word, { method: "POST", body: JSON.stringify({ words }) }), said = (await got.text()).trim()
  if (!got.ok) throw new Error(`scope ${words.join(" ")}: ${got.status} ${said}`)
  return said
}

export async function reads<T>(question: string): Promise<T[]> {
  return file ? (open ??= new Database(file, { readonly: true })).query<T, []>(question).all() : past_the_door(server!, question)
}

export async function by_hand(...words: string[]): Promise<string> {
  if (!program) return at_hands(server!, process.env.SCOPE_SECRET!, words)
  const it = Bun.spawn([program, ...words], { env: { ...process.env, LD_PRELOAD: process.env.MOVER }, stdout: "pipe", stderr: "pipe" })
  const [said, sorry] = await Promise.all([new Response(it.stdout).text(), new Response(it.stderr).text()])
  if (await it.exited) throw new Error(`scope ${words.join(" ")}: ${sorry.slice(-600)}`)
  return said.trim()
}

let key: Promise<string> | undefined
export async function as_scope(name: string, input: object): Promise<any> {
  const got = await fetch(`${server}/do`, { method: "POST", headers: { authorization: `Bearer ${await (key ??= by_hand("key", "trial", "scope"))}`, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: name, with: input }] }) })
  const said = await got.text()
  if (!got.ok) throw new Error(`${name}: ${said.slice(0, 600)}`)
  return JSON.parse(said).answers[0]
}
