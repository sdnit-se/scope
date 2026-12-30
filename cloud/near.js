import { ran } from "./run.js"

const said = (status, body = null) => new Response(body, { status })

const AT_ONCE = 12

export const listed = async (bucket, prefix) => {
  const all = []
  let cursor
  do { const some = await bucket.list({ prefix, cursor }); for (const { key, size } of some.objects) all.push({ key, size }); cursor = some.truncated ? some.cursor : undefined } while (cursor)
  return all
}

export const near = async (from, method, url, headers, body) => {
  const { env, ctx } = from, { protocol, host, pathname } = new URL(url), key = decodeURIComponent(pathname.slice(1))
  if (protocol === "run:") return ran(from, body)
  if (protocol === "object:") {
    if (!host.startsWith("put-back-")) return said(403)
    const { exports: { Company } } = ctx, it = (env.JURISDICTION ? Company.jurisdiction(env.JURISDICTION) : Company).getByName(host)
    if (method === "DELETE") { await it.emptied(); return said(204) }
    const { status, said: words } = await it.commanded(JSON.parse(new TextDecoder().decode(body)))
    return said(status, words)
  }
  const bucket = env[host]
  if (protocol !== "r2:" || !bucket) return said(501)
  switch (method) {
    case "PUT": await bucket.put(key, body ?? ""); return said(204)
    case "DELETE": {
      const keys = body?.length ? JSON.parse(new TextDecoder().decode(body)) : [key]
      for (let i = 0; i < keys.length; i += 1000) await bucket.delete(keys.slice(i, i + 1000))
      return said(204)
    }
    case "LIST": return Response.json(await listed(bucket, key))
    case "COPY": {
      const to = new URL(headers.find(([name]) => name === "to")[1]), other = decodeURIComponent(to.pathname.slice(1)), one = async (rest) => { const it = await bucket.get(key + rest); if (it) await env[to.host].put(other + rest, it.body); return !!it }
      if (!body?.length) return said((await one("")) ? 204 : 404)
      const rests = JSON.parse(new TextDecoder().decode(body))
      await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let rest; (rest = rests.pop()) !== undefined; ) await one(rest) }))
      return said(204)
    }
    default: {
      const range = headers.find(([name]) => name === "range"), it = await bucket.get(key, range && { range: new Headers([range]) })
      return it ? said(200, it.body) : said(404)
    }
  }
}
