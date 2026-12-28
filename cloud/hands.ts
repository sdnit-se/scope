import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"

const LASTS = 30_000
type Asks = Omit<RequestInit, "body" | "headers"> & { body?: string | ArrayBuffer | Uint8Array<ArrayBuffer>; headers?: Record<string, string> }

const marked = (word: string, what: string) => createHmac("sha256", word).update(`scope: ${what}`).digest("hex")

export const hands = (word: string, method: string, url: URL, body: Asks["body"] = "", now = Date.now()) => {
  const until = Math.floor(now) + LASTS, once = randomBytes(8).toString("hex"), sum = createHash("sha256").update(typeof body === "string" ? body : new Uint8Array(body)).digest("hex")
  return [until, once, sum, marked(word, ["hands", method.toUpperCase(), url.pathname + url.search, until, once, sum].join(" "))].join(".")
}

const told_by_the_door = (word: string, mark: string, said: string | null) => {
  const [now = "", proof = ""] = (said ?? "").split("."), ours = marked(word, `hands-now ${mark.split(".")[1]} ${now}`)
  return /^\d{13}$/.test(now) && proof.length === ours.length && timingSafeEqual(Buffer.from(proof), Buffer.from(ours)) ? Number(now) : undefined
}

const ahead = new Map<string, number>()
export const asks_by_hand = async (to: string, word: string, ask: Asks = {}): Promise<Response> => {
  const url = new URL(to), goes = (mark: string) => fetch(url, { ...ask, headers: { ...ask.headers, "x-hands": mark } })
  const signed = () => hands(word, ask.method ?? "GET", url, ask.body, Date.now() + (ahead.get(url.origin) ?? 0)), mark = signed(), got = await goes(mark)
  if (got.status !== 403) return got
  const now = told_by_the_door(word, mark, got.headers.get("x-hands-now"))
  if (now !== undefined) { ahead.set(url.origin, now - Date.now()); return goes(signed()) }
  return process.env.SCOPE_DOOR_BEFORE ? goes(marked(word, "hands")) : got
}
