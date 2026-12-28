// The Scope that `start` has, for whoever tries it from outside: what is stored there, and ways in that need no page.
import { Database } from "bun:sqlite"
import { createHmac } from "node:crypto"

const { SCOPE_DATABASE: file, SCOPE: program, SCOPE_SERVER: server } = process.env
let open: Database | undefined

/** Has the database of an object answer something, through the meter that stands around it in a trial. */
export async function past_the_door<T>(server: string, question: string): Promise<T[]> {
  const got = await fetch(`${server}/bill`, { method: "POST", body: JSON.stringify([question]) })
  if (!got.ok) throw new Error(`${question}: ${await got.text()}`)
  return ((await got.json()) as T[][])[0]!
}
/** Has the program in an object do something, for whoever knows the word that it was put there with. */
export async function at_hands(server: string, word: string, words: string[]): Promise<string> {
  const got = await fetch(`${server}/hands`, { method: "POST", headers: { "x-hands": createHmac("sha256", word).update("scope: hands").digest("hex") }, body: JSON.stringify({ words }) }), said = (await got.text()).trim()
  if (!got.ok) throw new Error(`scope ${words.join(" ")}: ${got.status} ${said}`)
  return said
}

/** What its database answers, while others write there. */
export async function reads<T>(question: string): Promise<T[]> {
  return file ? (open ??= new Database(file, { readonly: true })).query<T, []>(question).all() : past_the_door(server!, question)
}

/** Has the program do something, as somebody does by hand on the server, and gives what it says. */
export async function by_hand(...words: string[]): Promise<string> {
  if (!program) return at_hands(server!, process.env.SCOPE_SECRET!, words)
  const it = Bun.spawn([program, ...words], { env: { ...process.env, LD_PRELOAD: process.env.MOVER }, stdout: "pipe", stderr: "pipe" })
  const [said, sorry] = await Promise.all([new Response(it.stdout).text(), new Response(it.stderr).text()])
  if (await it.exited) throw new Error(`scope ${words.join(" ")}: ${sorry.slice(-600)}`)
  return said.trim()
}

let key: Promise<string> | undefined
/** Has an operation done as Scope itself, whom no rule holds back and who sees all there is. */
export async function as_scope(name: string, input: object): Promise<any> {
  const got = await fetch(`${server}/do`, { method: "POST", headers: { authorization: `Bearer ${await (key ??= by_hand("key", "trial", "scope"))}`, "content-type": "application/json" }, body: JSON.stringify({ steps: [{ do: name, with: input }] }) })
  const said = await got.text()
  if (!got.ok) throw new Error(`${name}: ${said.slice(0, 600)}`)
  return JSON.parse(said).answers[0]
}
