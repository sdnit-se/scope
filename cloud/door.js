// What stands before the company's object: the Worker that everybody meets first, in whichever city they are. It keeps nothing and knows nobody. It takes a
// body whole before the object hears of it, so that a slow line costs the object nothing, it pours files between a browser and R2, which the object
// has said yes to but never holds, and it turns away whoever asks for too much.
import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { listed } from "./near.js"
import PATHS from "./paths.js"

/** The largest input that is not a file, which is a whole part of one in base64 with the call around it, and the parts that a file comes and lies in. */
const LARGEST = 1_441_792, PART = 1_048_576
/** The largest that comes from whoever has not said who they are: what Amazon tells of a letter is a quarter of a megabyte at the most. */
const SMALL = 524_288
const SENT = /^\/file\/[^/]+\/\d+$/
/** Lines between this and the object, which nobody else may write or see. */
const OURS = "x-scope-", CALL = `${OURS}call`, POURS = `${OURS}pours`, TAKES = `${OURS}takes`, HAS = `${OURS}has`, CANCEL = `${OURS}cancel`
// A website chooses how the two lines begin that it signs with. One that chose this would otherwise lose what its visitors write.
const SIGNED = [`${OURS}key`, `${OURS}signature`]

const no = (status, code, sentence, headers = {}) => Response.json({ code, sentence }, { status, headers: { "cache-control": "no-store", ...headers } })
const late = () => no(503, "busy", "The server could not answer in time. Try again.", { "retry-after": "1" })

/** Whoever has one of six billion addresses at home has all of them, so of the long ones only the first half counts. */
export const from = (address) => (address.includes(":") ? address.split("::")[0].split(":").slice(0, 4).join(":") : address)

export default {
  async fetch(request, env, ctx) {
    try { return await met(request, env, ctx) } catch (e) {
      console.error(JSON.stringify({ msg: "the door broke", path: new URL(request.url).pathname, why: e.stack }))
      // Whoever has the word for a trial builds it.
      return no(500, "broken", `Something went wrong on the server. It has been logged.${env.GATE && same(request.headers.get("x-gate"), env.GATE) ? ` ${e.stack}` : ""}`)
    }
  },
}

/** What somebody meets until then. A page asks again by itself, and one that was open before keeps what was typed in it and sends it later, as when a version changes. */
const waits = (request) => {
  if (!/text\/html/.test(request.headers.get("accept") ?? "")) return no(503, "busy", "Scope is being put in order. Try again in a minute.", { "retry-after": "20" })
  const sv = /^sv\b/i.test(request.headers.get("accept-language") ?? ""), says = sv ? "Scope flyttar och är tillbaka om några minuter." : "Scope is moving, and is back in a few minutes."
  return new Response(`<!doctype html><html lang="${sv ? "sv" : "en"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="10"><title>Scope</title><style>:root{color-scheme:light dark}body{display:grid;place-items:center;min-height:90vh;margin:16px;font:18px system-ui,sans-serif;text-align:center}</style><p>${says}</p></html>`,
    { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "10" } })
}

const met = async (request, env, ctx) => {
  const url = new URL(request.url), address = asks_from(request, env)
  // A company has one address that is its own. Any other leads there, but for what `./deploy` asks. A browser would keep that for good if it were not told otherwise.
  const own = new URL(env.SCOPE_ADDRESS), leads = env.OBJECT && url.hostname !== own.hostname && !/^\/(version|hands|readyz)(\/|$)/.test(url.pathname)
  if (leads || (url.protocol === "http:" && own.protocol === "https:")) return new Response(null, { status: 308, headers: { location: `${own.origin}${url.pathname}${url.search}`, "cache-control": "no-store" } })
  // Somebody writes it without the slash, and the page finds its files from there.
  if (url.pathname === "/next") return new Response(null, { status: 302, headers: { location: `/next/${url.search}`, "cache-control": "no-store" } })
  if (url.pathname === "/in") return comes_in(url, env, ctx)
  // A phone asks for the name and the sign on its home screen without saying who it is, and where the world is open, so do Amazon and a website, each with a word of its own.
  if (env.GATE && !opened(request, env) && !(env.SCOPE_OUTSIDE !== "nowhere" && /^\/(webhooks|marketing)\//.test(url.pathname)) && !/^\/(manifest\.json|images\/scope\/[\w-]+\.(png|svg))$/.test(url.pathname)) return same(url.pathname, `/gate/${env.GATE}`) ? let_in(env) : no(403, "forbidden", "This is a trial, and it opens with a word.")
  if (/^\/hands(\/|$)/.test(url.pathname)) return by_hand(url, request, env, ctx)
  // Nobody meets a company that is on its way here, or back in time.
  if (!env.OBJECT || env.HELD) return url.pathname === "/version" ? Response.json({ revision: env.REVISION, blood: env.BLOOD, object: env.OBJECT ? (await company(env, ctx).stands()).object : "" }) : waits(request)
  const next = (request.method === "GET" || request.method === "HEAD") && url.pathname.startsWith("/next/")
  const ours = next || PATHS.some((one) => (one.endsWith("*") ? url.pathname.startsWith(one.slice(0, -1)) : url.pathname === one))
  if (!ours) { const page = await paged(url, request, env); if (page) return page }

  // Nobody shuts the others out: strangers have a limit of their own, each by where they come from.
  const who = carried(request, url), place = from(address), known = who !== undefined && (taken_lately.has(who) || !(refused.get(place) > Date.now()))
  const turn = await (known ? env.EACH : env.STRANGERS)?.limit({ key: place })
  if (turn && !turn.success) return no(429, "busy", "That is more than one address may ask for at once. Try again in a moment.", { "retry-after": "10" })

  if (!ours) return missing(url, request, env)

  const headers = new Headers(request.headers)
  for (const name of [...headers.keys()]) if (name.startsWith(OURS) && !SIGNED.includes(name)) headers.delete(name)
  headers.set("x-forwarded-for", address)
  // What a call goes by, so that it can be sent again when the object has moved or taken up a new version meanwhile. It is done once all the same.
  headers.set(CALL, crypto.randomUUID())
  const ask = { url, method: request.method, headers }
  if (url.pathname === "/version") return Response.json({ revision: env.REVISION, blood: env.BLOOD, ...(await company(env, ctx).stands()) })
  // Only news come by a line of their own. Whatever else is asked for like that is answered as always, or the lines that are ours would go along.
  if (url.pathname === "/live") {
    if (request.headers.get("upgrade")?.toLowerCase() !== "websocket") return no(426, "invalid", "News come by a WebSocket.", { upgrade: "websocket" })
    return heard(who, place, await company(env, ctx).fetch(new Request(request, { headers })), env)
  }
  if (request.method === "POST" && SENT.test(url.pathname)) return heard(who, place, await taken(request, env, ctx, ask), env, true)

  const body = request.body && (await whole(request, who === undefined ? SMALL : LARGEST))
  if (body === false) return no(413, "invalid", "That is more than Scope takes at once.")
  // A file link can already be spent if its answer is lost.
  const again = !url.searchParams.has("once") && (["GET", "HEAD"].includes(request.method) || ["/do", "/mcp"].includes(url.pathname))
  const answer = await asked(env, ctx, { ...ask, body, signal: request.signal }, again)
  await heard(who, place, answer, env, next || url.pathname.startsWith("/file/"))
  if (next) {
    const file = answer.headers.get("x-scope-next")
    if (answer.ok && file) {
      // Only after Scope has named the file may the store answer "unchanged".
      const tag = request.headers.get("if-none-match")
      const asset = (name) => env.ASSETS.fetch(new URL(`/next/${name}`, url), { method: request.method, headers: tag ? { "if-none-match": tag } : {} })
      const headers = dressed(answer, null).headers, br = request.headers.get("accept-encoding")?.split(",").some((one) => one.trim() === "br")
      // Most pages have a first file of their own. It names their program, so that a browser fetches both at once.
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
/** What another program gives there, which never sees who asks. An address without a dot is a page. Without such a program the screens here are
 *  all there is, and they know what an address under `/old` was (`led` in screens/part/before.blood). */
const paged = async (url, request, env) => {
  const page = !url.pathname.split("/").pop().includes(".")
  if (!["GET", "HEAD"].includes(request.method)) return page ? new Response(null, { status: 405, headers: { allow: "GET, HEAD" } }) : undefined
  if (!env.PAGES) return page && !url.pathname.startsWith("/next/") ? new Response(null, { status: 302, headers: { location: `/next${url.pathname === "/" ? "" : "/old"}${url.pathname}${url.search}`, "cache-control": "no-store" } }) : undefined
  const at = new URL(url.origin)
  if (!page) at.pathname = url.pathname
  const there = await env.PAGES.fetch(at.href, { method: request.method, headers: Object.fromEntries(HEARD.filter((one) => request.headers.has(one)).map((one) => [one, request.headers.get(one)])) })
  return there.status === 404 ? undefined : there
}

/** The sessions and keys that the object has let in lately, and until when an address is a stranger's that has come with too many that it has not. */
const taken_lately = new Set(), refused = new Map()
/** What somebody shows who asks for what is not for everybody. Elsewhere it does not matter what they carry, and there they are a stranger like any other. */
const carried = (request, { pathname }) => (/^\/(do|mcp|live|scope\.ts|file\/.*|assets\/.*|next\/.*)$/.test(pathname) ? request.headers.get("authorization") ?? /(?:^|; )(?:__Host-)?twenty-session=([^;]+)/.exec(request.headers.get("cookie"))?.[1] : undefined)
/** Anybody can write a key that is none, and to find that out costs the object as much as an answer. So those count as a stranger's. A `file` says only that it is not there. */
const heard = async (who, place, answer, env, file = false) => {
  if (who === undefined) return answer
  if (answer.status === 200 && !file) { if (taken_lately.size > 10_000) taken_lately.clear(); taken_lately.add(who) }
  if (answer.status === 401) taken_lately.delete(who)
  else if (answer.status !== 404 || !file || taken_lately.has(who)) return answer
  if (!((await env.STRANGERS?.limit({ key: place }))?.success ?? true)) { if (refused.size > 10_000) refused.clear(); refused.set(place, Date.now() + 10_000) }
  return answer
}

/** While some areas are still on their way here, the screens ask a trial for what it does not know yet, and whoever looks at it is told so. */
const not_yet = async (answer) => {
  const said = await answer.text(), it = JSON.parse(said)
  return dressed(answer, /^There is (nothing|no kind of record) called/.test(it.sentence) ? JSON.stringify({ ...it, sentence: "Den här delen är inte klar i provet än." }) : said)
}

const YEAR = 31_536_000, SESSION_DAYS = 90, HANDS_LAST = 60_000
/** Kept by a browser for this address alone. No other site can set it, and no script can read it. */
const cookie = (env, name, value, seconds) => `${env.SCOPE_ADDRESS?.startsWith("http:") ? "" : "__Host-"}${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; SameSite=Lax${env.SCOPE_ADDRESS?.startsWith("http:") ? "" : "; Secure"}`
const goes_to_the_page = (...cookies) => new Response(null, { status: 303, headers: [["location", "/"], ["cache-control", "no-store"], ["referrer-policy", "no-referrer"], ...cookies.map((one) => ["set-cookie", one])] })

// A trial has a word before it. Whoever comes by the address with the word in it has it as a cookie from then on.
const opened = (request, env) => [request.headers.get("x-gate"), ...[...(request.headers.get("cookie") ?? "").matchAll(/(?:^|; )(?:__Host-)?gate=([^;]*)/g)].map(([, word]) => word)].some((word) => same(word, env.GATE))
const let_in = (env) => goes_to_the_page(cookie(env, "gate", env.GATE, YEAR))

const same = (given, ours) => {
  // One letter may be several bytes, and then the two are not of one length.
  const [one, other] = [given ?? "", ours].map((text) => Buffer.from(text))
  return one.length === other.length && timingSafeEqual(one, other)
}

/** What only somebody can know who has the word that Scope was put here with. The word itself never travels. */
const signs = (env, what, given) => !!env.SCOPE_SECRET && !!given && same(given, marked(env, what))
const marked = (env, what) => createHmac("sha256", env.SCOPE_SECRET).update(`scope: ${what}`).digest("hex")

/**
 * Where somebody asks from. While another server of ours stands before this one, all of them come from there, and it says in `x-forwarded-for` who it was, last of all. (What
 * it says in `x-real-ip` never comes here: Cloudflare writes its own in that.) Anybody can write such a line, so it counts only with the word that both know, `./deploy NAME front`.
 */
const asks_from = (request, env) => {
  const there = request.headers.get("cf-connecting-ip") ?? ""
  if (!signs(env, "front", request.headers.get(`${OURS}front`))) return there
  return (request.headers.get("x-forwarded-for") ?? "").split(",").map((one) => one.trim()).filter((one) => one && one !== there).pop() ?? there
}

/** A link that `./deploy` has made for a colleague, for as long as it says: into a new company, or for whoever has lost every other way. */
const comes_in = async (url, env, ctx) => {
  const [who, until, proof] = ["who", "until", "proof"].map((name) => url.searchParams.get(name) ?? "")
  // With another word for a trial none of the links to it holds any more.
  if (!env.OBJECT || !signs(env, `in ${who} ${until} ${env.GATE ?? ""}`, proof) || !(Date.now() < Number(until))) return no(403, "forbidden", "This link holds no longer. Ask whoever gave it to you for a new one.")
  const { status, said } = await company(env, ctx).commanded(["in", who])
  if (status !== 200) return new Response(said, { status, headers: { "content-type": "application/json", "cache-control": "no-store" } })
  const lasts = SESSION_DAYS * 86_400, opens = Math.ceil((Number(until) - Date.now()) / 1000)
  return goes_to_the_page(cookie(env, "twenty-session", said.trim(), env.GATE ? Math.min(opens, lasts) : lasts), ...(env.GATE ? [cookie(env, "gate", env.GATE, opens)] : []))
}

const objects = ({ JURISDICTION: where }, { exports: { Company } }) => (where ? Company.jurisdiction(where) : Company)
const company = (env, ctx) => objects(env, ctx).getByName(env.OBJECT)

/**
 * What `./deploy` has done here, and whoever else has the word that the company was put here with: what the program does when it is told so at a server's own keyboard,
 * what only Cloudflare can do, and what lies in R2, as `/hands/COPIES/KEY`.
 */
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
    // To any moment of the last thirty days. What it answers with leads back again.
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

/**
 * An object stays for good where it first came to be, and Cloudflare does not always put it near whoever asked: of the first ones, asked for from Stockholm, one stood in
 * Milan. This says what several would be like that are not there yet, and `./deploy` takes the nearest. Those not taken have kept nothing and are gone.
 */
const candidates = async (env, ctx) => {
  const all = await Promise.all(Array.from({ length: 12 }, async () => {
    const name = `company-${crypto.randomUUID().slice(0, 8)}`, it = objects(env, ctx).getByName(name), { place } = await it.stands(), since = Date.now()
    for (let n = 0; n < 10; n++) await it.stands()
    return { name, place, ms: (Date.now() - since) / 10 }
  }))
  return Response.json(all.sort((a, b) => a.ms - b.ms))
}

/** Asks the object. One that has just moved, or has taken up a new version, hangs up on whoever is there, and then it is asked `again` when that does no harm. */
const asked = async (env, ctx, { url, ...ask }, again) => {
  for (const wait of [100, 400, 1500, 0]) {
    try {
      // Where the object leads somebody, such as to Google, is for the browser to follow.
      return await company(env, ctx).fetch(new Request(url, { ...ask, redirect: "manual" }))
    } catch (e) {
      console.error(JSON.stringify({ msg: "the object did not answer", path: url.pathname, why: e.message, again: again && wait > 0 && !e.overloaded }))
      if (!again || wait === 0 || e.overloaded || ask.signal?.aborted) return late()
      await scheduler.wait(wait)
    }
  }
}

/** The body in one piece, or `false` when it is more than `most`. */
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

/** What the browser gets, without the lines that were meant for this. */
const dressed = (answer, body = answer.body) => {
  if (answer.webSocket) return answer
  const headers = new Headers(answer.headers)
  for (const name of [...headers.keys()]) if (name.startsWith(OURS)) headers.delete(name)
  headers.set("strict-transport-security", "max-age=31536000")
  return new Response(body, { status: answer.status, headers })
}

/** Whoever asks for the head alone hears how much there would be. */
const measured = (answer) => {
  const [, start, end] = answer.headers.get(POURS)?.split(" ") ?? [], out = dressed(answer, null)
  if (end) out.headers.set("content-length", `${end - start}`)
  return out
}

/** The part of a file that the object says goes out, `FILE FROM TO`. It lies in R2 in parts, and is passed on without being read here. */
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
  // Before the first word has gone out it can still be said that there is nothing.
  let part = await next()
  if (!part) throw new Error(`${pours} is not in R2`)
  const { readable, writable } = new FixedLengthStream(to - Number(start))
  ctx.waitUntil((async () => {
    for (;;) {
      // The one after it is asked for while this one goes out.
      const after = at < to ? next() : undefined
      await part.body.pipeTo(writable, { preventClose: true })
      if (!after) return writable.close()
      part = await after
      if (!part) throw new Error(`${pours} is not whole in R2`)
    }
  })().catch((e) => writable.abort(e).catch(() => {})))
  return readable
}

/** A part of a file on its way in. All of it is here before a place is kept for it, so a connection that is cut off or slow leaves nothing behind and has spent no link. */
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
  // When the object has lost its answer nobody knows whether it kept the place, or took the part. Only this call can give the place back, and doing so twice does no harm.
  const gone = async (answer) => {
    if (answer.status >= 500) { ask.headers.delete(TAKES); ask.headers.set(CANCEL, "yes"); await asked(env, ctx, ask, true) }
    return dressed(answer)
  }
  // Both steps change what is kept, so neither is asked twice.
  const may = await asked(env, ctx, ask, false), key = may.headers.get(TAKES)
  if (!key) return gone(may)
  try { await env.FILES.put(key, bytes) } catch (e) {
    console.error(JSON.stringify({ msg: "a part of a file cannot be kept", why: e.message }))
    return gone(late())
  }
  // What a file is shows in how it begins, and only the object can tell.
  ask.headers.set(TAKES, key)
  return gone(await asked(env, ctx, { ...ask, body: key.endsWith("/0") ? bytes.slice(0, 1024) : new ArrayBuffer(0) }, false))
}

/**
 * A file of the front end that this version does not have. Those of older versions are kept for windows that have been open for long, so this is
 * mostly one of a version that is on its way here: a new one reaches some cities seconds before others.
 */
const missing = async (url, request, env, named = false) => {
  if ((named || url.pathname.startsWith("/assets/")) && ["GET", "HEAD"].includes(request.method) && !request.headers.has(`${OURS}again`)) {
    const headers = new Headers({ [`${OURS}again`]: "1" })
    // Only Scope can let a named file through, also on the next attempt.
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
