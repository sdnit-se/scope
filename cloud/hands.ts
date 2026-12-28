import { createHash, createHmac, randomBytes } from "node:crypto"

const LASTS = 30_000, DOOR_TAKES = 60_000
type Asks = Omit<RequestInit, "body" | "headers"> & { body?: string | ArrayBuffer | Uint8Array<ArrayBuffer>; headers?: Record<string, string> }

const marked = (word: string, what: string) => createHmac("sha256", word).update(`scope: ${what}`).digest("hex")

export const hands = (word: string, method: string, url: URL, body: Asks["body"] = "", now = Date.now()) => {
  const until = Math.floor(now) + LASTS, once = randomBytes(8).toString("hex"), sum = createHash("sha256").update(typeof body === "string" ? body : new Uint8Array(body)).digest("hex")
  return [until, once, sum, marked(word, ["hands", method, url.pathname + url.search, until, once, sum].join(" "))].join(".")
}

let ahead = 0
export const asks_by_hand = async (to: string, word: string, ask: Asks = {}): Promise<Response> => {
  const url = new URL(to), goes = (mark: string) => fetch(url, { ...ask, headers: { ...ask.headers, "x-hands": mark } })
  const signed = () => hands(word, ask.method ?? "GET", url, ask.body, Date.now() + ahead), mark = signed(), got = await goes(mark)
  if (got.status !== 403) return got
  const now = got.headers.get("x-hands-now"), left = Number(mark.split(".")[0]) - Number(now)
  if (now) {
    if (left > 0 && left <= DOOR_TAKES) return got
    ahead = Number(now) - Date.now()
    return goes(signed())
  }
  return (await got.clone().text()).includes("That is not the word that Scope was put here with.") ? goes(marked(word, "hands")) : got
}
