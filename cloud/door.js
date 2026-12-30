import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { listed } from "./near.js"
import PATHS from "./paths.js"

const LARGEST = 1_441_792, PART = 1_048_576
const SMALL = 524_288
const SENT = /^\/file\/[^/]+\/\d+$/
const OURS = "x-scope-", CALL = `${OURS}call`, POURS = `${OURS}pours`, TAKES = `${OURS}takes`, HAS = `${OURS}has`, CANCEL = `${OURS}cancel`
const SIGNED = [`${OURS}key`, `${OURS}signature`]

const no = (status, code, sentence, headers = {}) => Response.json({ code, sentence }, { status, headers: { "cache-control": "no-store", ...headers } })
const late = () => no(503, "busy", "The server could not answer in time. Try again.", { "retry-after": "1" })

export const from = (address) => (address.includes(":") ? address.split("::")[0].split(":").slice(0, 4).join(":") : address)

export default {
  async fetch(request, env, ctx) {
    try { return await met(request, env, ctx) } catch (e) {
      console.error(JSON.stringify({ msg: "the door broke", path: new URL(request.url).pathname, why: e.stack }))
      return no(500, "broken", `Something went wrong on the server. It has been logged.${env.GATE && same(request.headers.get("x-gate"), env.GATE) ? ` ${e.stack}` : ""}`)
    }
  },
}

const waits = (request) => {
  if (!/text\/html/.test(request.headers.get("accept") ?? "")) return no(503, "busy", "Scope is being put in order. Try again in a minute.", { "retry-after": "20" })
  const sv = /^sv\b/i.test(request.headers.get("accept-language") ?? ""), says = sv ? "Scope flyttar och är tillbaka om några minuter." : "Scope is moving, and is back in a few minutes."
  return new Response(`<!doctype html><html lang="${sv ? "sv" : "en"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="10"><title>Scope</title><style>:root{color-scheme:light dark}body{display:grid;place-items:center;min-height:90vh;margin:16px;font:18px system-ui,sans-serif;text-align:center}</style><p>${says}</p></html>`,
    { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "10" } })
}

const met = async (request, env, ctx) => {
  const url = new URL(request.url), address = asks_from(request, env)
  const own = new URL(env.SCOPE_ADDRESS), leads = env.OBJECT && url.hostname !== own.hostname && !/^\/(version|hands|readyz)(\/|$)/.test(url.pathname)
  if (leads || (url.protocol === "http:" && own.protocol === "https:")) return new Response(null, { status: 308, headers: { location: `${own.origin}${url.pathname}${url.search}`, "cache-control": "no-store" } })
  if (url.pathname === "/next") return new Response(null, { status: 302, headers: { location: `/next/${url.search}`, "cache-control": "no-store" } })
  if (url.pathname === "/in") return comes_in(url, env, ctx)
  if (env.GATE && !opened(request, env) && !(env.SCOPE_OUTSIDE !== "nowhere" && /^\/(webhooks|marketing)\//.test(url.pathname)) && !/^\/(manifest\.json|images\/scope\/[\w-]+\.(png|svg))$/.test(url.pathname)) return same(url.pathname, `/gate/${env.GATE}`) ? let_in(env) : no(403, "forbidden", "This is a trial, and it opens with a word.")
  if (/^\/hands(\/|$)/.test(url.pathname)) return by_hand(url, request, env, ctx)
  if (!env.OBJECT || env.HELD) return url.pathname === "/version" ? Response.json({ revision: env.REVISION, blood: env.BLOOD, object: env.OBJECT ? (await company(env, ctx).stands()).object : "" }) : waits(request)
  const next = (request.method === "GET" || request.method === "HEAD") && url.pathname.startsWith("/next/")
  const ours = next || PATHS.some((one) => (one.endsWith("*") ? url.pathname.startsWith(one.slice(0, -1)) : url.pathname === one))
  if (!ours) { const page = await paged(url, request, env); if (page) return page }

  const who = carried(request, url), place = from(address), known = who !== undefined && (taken_lately.has(who) || !(refused.get(place) > Date.now()))
  const turn = await (known ? env.EACH : env.STRANGERS)?.limit({ key: place })
  if (turn && !turn.success) return no(429, "busy", "That is more than one address may ask for at once. Try again in a moment.", { "retry-after": "10" })

  if (!ours) return missing(url, request, env)

  const headers = new Headers(request.headers)
  for (const name of [...headers.keys()]) if (name.startsWith(OURS) && !SIGNED.includes(name)) headers.delete(name)
  headers.set("x-forwarded-for", address)
  headers.set(CALL, crypto.randomUUID())
  const ask = { url, method: request.method, headers }
  if (url.pathname === "/version") return Response.json({ revision: env.REVISION, blood: env.BLOOD, ...(await company(env, ctx).stands()) })
  if (url.pathname === "/live") {
    if (request.headers.get("upgrade")?.toLowerCase() !== "websocket") return no(426, "invalid", "News come by a WebSocket.", { upgrade: "websocket" })
    return heard(who, place, await company(env, ctx).fetch(new Request(request, { headers })), env)
  }
  if (request.method === "POST" && SENT.test(url.pathname)) return heard(who, place, await taken(request, env, ctx, ask), env, true)

  const body = request.body && (await whole(request, who === undefined ? SMALL : LARGEST))
  if (body === false) return no(413, "invalid", "That is more than Scope takes at once.")
  const again = !url.searchParams.has("once") && (["GET", "HEAD"].includes(request.method) || ["/do", "/mcp"].includes(url.pathname))
  const answer = await asked(env, ctx, { ...ask, body, signal: request.signal }, again)
  await heard(who, place, answer, env, next || url.pathname.startsWith("/file/"))
  if (next) {
    const file = answer.headers.get("x-scope-next")
    if (answer.ok && file) {
      const tag = request.headers.get("if-none-match")
      const asset = (name) => env.ASSETS.fetch(new URL(`/next/${name}`, url), { method: request.method, headers: tag ? { "if-none-match": tag } : {} })
      const headers = dressed(answer, null).headers, br = request.headers.get("accept-encoding")?.split(",").some((one) => one.trim() === "br")
      for (const name of file === "index.html" ? [`${url.pathname.split("/")[2] || "index"}.first`, file] : [file]) {
        const packed = br && (await asset(`${name}.br`))
        const small = packed && (packed.ok || packed.status === 304)
        const found = small ? packed : await asset(name === "index.html" ? "" : name)
        if (!found.ok && found.status !== 304) continue
        if (found.headers.has("etag")) headers.set("etag", found.headers.get("etag"))
        if (small) headers.set("content-encoding", "br")
        return new Response(found.body, { status: found.status, headers, ...(small && { encodeBody: "manual" }) })
      }
      return missing(url, request, env, /^[a-f0-9]{20}\./.test(file))
    }
    if (answer.status === 404) return (await paged(url, request, env)) ?? missing(url, request, env)
  }
  if (env.GATE && answer.status === 404 && url.pathname === "/do") return not_yet(answer)
  return request.method === "HEAD" ? measured(answer) : dressed(answer, await poured(answer, env, ctx))
}

const HEARD = ["accept", "accept-encoding", "accept-language", "if-none-match", "if-modified-since", "range", "if-range"]
const paged = async (url, request, env) => {
  const page = !url.pathname.split("/").pop().includes(".")
  if (!["GET", "HEAD"].includes(request.method)) return page ? new Response(null, { status: 405, headers: { allow: "GET, HEAD" } }) : undefined
  if (!env.PAGES) return page && !url.pathname.startsWith("/next/") ? new Response(null, { status: 302, headers: { location: `/next${url.pathname === "/" ? "" : "/old"}${url.pathname}${url.search}`, "cache-control": "no-store" } }) : undefined
  const at = new URL(url.origin)
  if (!page) at.pathname = url.pathname
  const there = await env.PAGES.fetch(at.href, { method: request.method, headers: Object.fromEntries(HEARD.filter((one) => request.headers.has(one)).map((one) => [one, request.headers.get(one)])) })
  return there.status === 404 ? undefined : there
}

const taken_lately = new Set(), refused = new Map()
const carried = (request, { pathname }) => (/^\/(do|mcp|live|scope\.ts|file\/.*|assets\/.*|next\/.*)$/.test(pathname) ? request.headers.get("authorization") ?? /(?:^|; )(?:__Host-)?twenty-session=([^;]+)/.exec(request.headers.get("cookie"))?.[1] : undefined)
const heard = async (who, place, answer, env, file = false) => {
  if (who === undefined) return answer
  if (answer.status === 200 && !file) { if (taken_lately.size > 10_000) taken_lately.clear(); taken_lately.add(who) }
  if (answer.status === 401) taken_lately.delete(who)
  else if (answer.status !== 404 || !file || taken_lately.has(who)) return answer
  if (!((await env.STRANGERS?.limit({ key: place }))?.success ?? true)) { if (refused.size > 10_000) refused.clear(); refused.set(place, Date.now() + 10_000) }
  return answer
}

const not_yet = async (answer) => {
  const said = await answer.text(), it = JSON.parse(said)
  return dressed(answer, /^There is (nothing|no kind of record) called/.test(it.sentence) ? JSON.stringify({ ...it, sentence: "Den här delen är inte klar i provet än." }) : said)
}

const YEAR = 31_536_000, SESSION_DAYS = 90, HANDS_LAST = 60_000
const cookie = (env, name, value, seconds) => `${env.SCOPE_ADDRESS?.startsWith("http:") ? "" : "__Host-"}${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; SameSite=Lax${env.SCOPE_ADDRESS?.startsWith("http:") ? "" : "; Secure"}`
const goes_to_the_page = (...cookies) => new Response(null, { status: 303, headers: [["location", "/"], ["cache-control", "no-store"], ["referrer-policy", "no-referrer"], ...cookies.map((one) => ["set-cookie", one])] })

const opened = (request, env) => [request.headers.get("x-gate"), ...[...(request.headers.get("cookie") ?? "").matchAll(/(?:^|; )(?:__Host-)?gate=([^;]*)/g)].map(([, word]) => word)].some((word) => same(word, env.GATE))
const let_in = (env) => goes_to_the_page(cookie(env, "gate", env.GATE, YEAR))

const same = (given, ours) => {
  const [one, other] = [given ?? "", ours].map((text) => Buffer.from(text))
  return one.length === other.length && timingSafeEqual(one, other)
}

const signs = (env, what, given) => !!env.SCOPE_SECRET && !!given && same(given, marked(env, what))
const marked = (env, what) => createHmac("sha256", env.SCOPE_SECRET).update(`scope: ${what}`).digest("hex")

const asks_from = (request, env) => {
  const there = request.headers.get("cf-connecting-ip") ?? ""
  if (!signs(env, "front", request.headers.get(`${OURS}front`))) return there
  return (request.headers.get("x-forwarded-for") ?? "").split(",").map((one) => one.trim()).filter((one) => one && one !== there).pop() ?? there
}

const comes_in = async (url, env, ctx) => {
  const [who, until, proof] = ["who", "until", "proof"].map((name) => url.searchParams.get(name) ?? "")
  if (!env.OBJECT || !signs(env, `in ${who} ${until} ${env.GATE ?? ""}`, proof) || !(Date.now() < Number(until))) return no(403, "forbidden", "This link holds no longer. Ask whoever gave it to you for a new one.")
  const { status, said } = await company(env, ctx).commanded(["in", who])
  if (status !== 200) return new Response(said, { status, headers: { "content-type": "application/json", "cache-control": "no-store" } })
  const lasts = SESSION_DAYS * 86_400, opens = Math.ceil((Number(until) - Date.now()) / 1000)
  return goes_to_the_page(cookie(env, "twenty-session", said.trim(), env.GATE ? Math.min(opens, lasts) : lasts), ...(env.GATE ? [cookie(env, "gate", env.GATE, opens)] : []))
}

const objects = ({ JURISDICTION: where }, { exports: { Company } }) => (where ? Company.jurisdiction(where) : Company)
const company = (env, ctx) => objects(env, ctx).getByName(env.OBJECT)

const by_hand = async (url, request, env, ctx) => {
  const now = Date.now(), shown = (request.headers.get("x-hands") ?? "").split("."), [until, once, sum, mark] = shown, left = Number(until) - now, refused = (why, head) => no(403, "forbidden", why, head)
  if (shown.length !== 4 || !/^\d{13}$/.test(until) || !signs(env, ["hands", request.method, url.pathname + url.search, until, once, sum].join(" "), mark)) return refused("That is not the word that Scope was put here with.")
  if (!(left > 0 && left <= HANDS_LAST)) return refused("That was signed too long ago, or for a time to come.", { "x-hands-now": `${now}.${marked(env, `hands-now ${once} ${now}`)}` })
  const [, , place, ...parts] = url.pathname.split("/"), key = parts.map(decodeURIComponent).join("/")
  if (place) {
    const bucket = ["FILES", "COPIES"].includes(place) && env[place]
    if (!bucket) return no(404, "unset", "R2 is not switched on in the account at Cloudflare.")
    if (request.method === "DELETE") {
      if (!env.GATE) return no(405, "forbidden", "Only a trial can be emptied.")
      const all = await listed(bucket, key)
      for (let i = 0; i < all.length; i += 1000) await bucket.delete(all.slice(i, i + 1000).map((one) => one.key))
      return new Response(null, { status: 204 })
    }
    if (!key) return Response.json(await listed(bucket, ""))
    if (request.method === "PUT") { await bucket.put(key, request.body ?? "", { sha256: sum }); return new Response(null, { status: 204 }) }
    const it = await bucket.get(key)
    return it ? new Response(it.body, { headers: { "cache-control": "no-store" } }) : no(404, "unknown", "There is nothing of that name.")
  }
  const text = await request.text()
  if (!same(createHash("sha256").update(text).digest("hex"), sum)) return refused("That was signed for something else.")
  const { words: [what, ...words], comes, object = env.OBJECT } = JSON.parse(text), it = object && objects(env, ctx).getByName(object)
  if (object === "hands") return no(400, "invalid", "That object only remembers what was done by hand.")
  const first = await objects(env, ctx).getByName("hands").once(mark, Number(until)).catch((e) => { if (/does not implement/.test(e.message)) return "elsewhere"; throw e })
  if (first === "elsewhere") return new Response(first, { status: 503 })
  if (!first) return refused("That has been done already.")
  switch (what) {
    case "candidates": return candidates(env, ctx)
    case "back-to": {
      const undo = await it.backTo(words[0])
      await it.anew().catch(() => {})
      return Response.json({ undo })
    }
    case "emptied": await it.emptied(); return new Response(null, { status: 204 })
    default: {
      const { status, said } = await it.commanded([what, ...words], comes, object !== env.OBJECT).catch((e) => { if (e.message === "elsewhere") return { status: 503, said: "elsewhere" }; throw e })
      return new Response(said, { status })
    }
  }
}

const candidates = async (env, ctx) => {
  const all = await Promise.all(Array.from({ length: 12 }, async () => {
    const name = `company-${crypto.randomUUID().slice(0, 8)}`, it = objects(env, ctx).getByName(name), { place } = await it.stands(), since = Date.now()
    for (let n = 0; n < 10; n++) await it.stands()
    return { name, place, ms: (Date.now() - since) / 10 }
  }))
  return Response.json(all.sort((a, b) => a.ms - b.ms))
}

const asked = async (env, ctx, { url, ...ask }, again) => {
  for (const wait of [100, 400, 1500, 0]) {
    try {
      return await company(env, ctx).fetch(new Request(url, { ...ask, redirect: "manual" }))
    } catch (e) {
      console.error(JSON.stringify({ msg: "the object did not answer", path: url.pathname, why: e.message, again: again && wait > 0 && !e.overloaded }))
      if (!again || wait === 0 || e.overloaded || ask.signal?.aborted) return late()
      await scheduler.wait(wait)
    }
  }
}

const whole = async (request, most) => {
  if (Number(request.headers.get("content-length")) > most) return false
  const parts = []
  let size = 0
  for await (const part of request.body) {
    if ((size += part.length) > most) return false
    parts.push(part)
  }
  return new Blob(parts).arrayBuffer()
}

const dressed = (answer, body = answer.body) => {
  if (answer.webSocket) return answer
  const headers = new Headers(answer.headers)
  for (const name of [...headers.keys()]) if (name.startsWith(OURS)) headers.delete(name)
  headers.set("strict-transport-security", "max-age=31536000")
  return new Response(body, { status: answer.status, headers })
}

const measured = (answer) => {
  const [, start, end] = answer.headers.get(POURS)?.split(" ") ?? [], out = dressed(answer, null)
  if (end) out.headers.set("content-length", `${end - start}`)
  return out
}

const poured = async (answer, env, ctx) => {
  const pours = answer.headers.get(POURS)
  if (!pours) return undefined
  const [file, start, end] = pours.split(" "), to = Number(end)
  let at = Number(start)
  const next = () => {
    const offset = at % PART, length = Math.min(PART - offset, to - at), key = `${file}/${Math.floor(at / PART)}`
    at += length
    return env.FILES.get(key, { range: { offset, length } })
  }
  let part = await next()
  if (!part) throw new Error(`${pours} is not in R2`)
  const { readable, writable } = new FixedLengthStream(to - Number(start))
  ctx.waitUntil((async () => {
    for (;;) {
      const after = at < to ? next() : undefined
      await part.body.pipeTo(writable, { preventClose: true })
      if (!after) return writable.close()
      part = await after
      if (!part) throw new Error(`${pours} is not whole in R2`)
    }
  })().catch((e) => writable.abort(e).catch(() => {})))
  return readable
}

const taken = async (request, env, ctx, ask) => {
  const size = Number(request.headers.get("content-length"))
  if (!env.FILES) return no(400, "unset", "Files have no place to lie yet. R2 has to be switched on in the account at Cloudflare.")
  if (!size || size > PART) return no(size ? 413 : 411, "invalid", `A file is sent in parts of ${PART} bytes, the last one maybe less.`)
  const bytes = await whole(request, PART)
  if (bytes.byteLength !== size) return late()
  const sending = stored(env, ctx, ask, size, bytes)
  ctx.waitUntil(sending)
  return sending
}

const stored = async (env, ctx, ask, size, bytes) => {
  ask.headers.set(HAS, `${size}`)
  ask.headers.delete("content-length")
  const gone = async (answer) => {
    if (answer.status >= 500) { ask.headers.delete(TAKES); ask.headers.set(CANCEL, "yes"); await asked(env, ctx, ask, true) }
    return dressed(answer)
  }
  const may = await asked(env, ctx, ask, false), key = may.headers.get(TAKES)
  if (!key) return gone(may)
  try { await env.FILES.put(key, bytes) } catch (e) {
    console.error(JSON.stringify({ msg: "a part of a file cannot be kept", why: e.message }))
    return gone(late())
  }
  ask.headers.set(TAKES, key)
  return gone(await asked(env, ctx, { ...ask, body: key.endsWith("/0") ? bytes.slice(0, 1024) : new ArrayBuffer(0) }, false))
}

const missing = async (url, request, env, named = false) => {
  if ((named || url.pathname.startsWith("/assets/")) && ["GET", "HEAD"].includes(request.method) && !request.headers.has(`${OURS}again`)) {
    const headers = new Headers({ [`${OURS}again`]: "1" })
    if (named) for (const key of ["cookie", "x-gate", "accept-encoding", "if-none-match"]) if (request.headers.has(key)) headers.set(key, request.headers.get(key))
    for (const wait of [500, 1500, 3000]) {
      await scheduler.wait(wait)
      const there = await fetch(`${env.SCOPE_ADDRESS}${url.pathname}`, { headers, method: request.method, redirect: "manual" }).catch(() => undefined)
      if (there?.ok || there?.status === 304) return there
      await there?.body?.cancel()
    }
  }
  return no(404, "unknown", "There is nothing at this address.")
}
