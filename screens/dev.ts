#!/usr/bin/env bun
// The screens while somebody writes them: `./start company -- screens/dev.ts` says where they stand, with the invented company behind them, and whatever is changed is there in some
// seconds with the state as it was. `screens/dev.ts still` gives out what `screens/make` has made, packed as people get it.
import { existsSync, watch } from 'node:fs'

const here = import.meta.dir, server = process.env.SCOPE_SERVER!, play = process.argv[2] === 'play', still = play || process.argv.includes('still'), listeners = new Set<(what: string) => void>()
const kinds: Record<string, string> = { js: 'text/javascript', wasm: 'application/wasm', html: 'text/html; charset=utf-8', first: 'text/html; charset=utf-8', txt: 'text/plain; charset=utf-8', woff2: 'font/woff2', svg: 'image/svg+xml' }

const makes = async () => {
  const began = performance.now(), it = Bun.spawn([`${here}/make`, 'quick'], { stdout: 'pipe', stderr: 'pipe' })
  const said = (await Promise.all([new Response(it.stdout).text(), new Response(it.stderr).text()])).join('')
  const good = (await it.exited) === 0
  console.log(good ? `made in ${Math.round(performance.now() - began)} ms` : said)
  return good
}

const file = async (name: string, take: string) => {
  const it = Bun.file(`${here}/dist/${name}`), type = kinds[name.split('.').at(-1)!]!
  if (!(await it.exists())) return new Response('', { status: 404 })
  if (name.endsWith('html') && !still) return new Response((await it.text()).replace('/next/', '/').replace('<html', '<html data-writes'), { headers: { 'content-type': type } })
  // Packed by `make`, unless that was the quick one.
  const small = Bun.file(`${here}/dist/${name}.br`)
  if (still && take.includes('br') && (await small.exists()) && small.lastModified >= it.lastModified) return new Response(small, { headers: { 'content-type': type, 'content-encoding': 'br' } })
  return new Response(it, { headers: { 'content-type': type } })
}

type Line = { data: { to: WebSocket; waits: string[] }; send: (text: string) => void; close: () => void }
const serving = Bun.serve({
  port: play ? 0 : Number(process.env.SCREENS_PORT ?? 0), hostname: '127.0.0.1', idleTimeout: 0,
  async fetch(request: Request, self: { upgrade: (request: Request, how: Pick<Line, 'data'>) => boolean }) {
    const { pathname, search } = new URL(request.url)
    if (pathname === '/version') return fetch(`${server}/version`)
    if (pathname.startsWith('/next/')) {
      const path = pathname.slice(6), own = `${path.split('/')[0] || 'index'}.first`
      const asset = !path.includes('/') && Object.hasOwn(kinds, path.split('.').at(-1)!)
      return file(asset ? path : still && existsSync(`${here}/dist/${own}`) ? own : 'index.html', request.headers.get('accept-encoding') ?? '')
    }
    if (pathname === '/live') {
      const to = new WebSocket(`${server.replace('http', 'ws')}/live${search}`, { headers: { cookie: request.headers.get('cookie') ?? '', origin: process.env.SCREENS! } } as unknown as string[])
      return self.upgrade(request, { data: { to, waits: [] } }) ? undefined : new Response('', { status: 400 })
    }
    if (pathname === '/changed') return new Response(new ReadableStream({ start(it) { const tell = (what: string) => { try { it.enqueue(`data: ${what}\n\n`) } catch { listeners.delete(tell) } }; listeners.add(tell); it.enqueue(': here\n\n') } }), { headers: { 'content-type': 'text/event-stream' } })
    if (pathname.startsWith('/file/') || pathname.startsWith('/platform/') || pathname === '/logo' || pathname.startsWith('/images/')) return fetch(`${server}${pathname}${search}`, { method: request.method, ...(request.method === 'POST' && { body: await request.arrayBuffer() }), headers: { cookie: request.headers.get('cookie') ?? '', origin: process.env.SCREENS! } })
    // Signing in and out is the server's, and leads back here.
    if (pathname.startsWith('/auth/') || pathname === '/privacy') return fetch(`${server}${pathname}${search}`, { method: request.method, redirect: 'manual', ...(request.method === 'POST' && { body: await request.text() }), headers: { 'content-type': 'application/json', cookie: request.headers.get('cookie') ?? '', origin: process.env.SCREENS! } })
    if (pathname === '/do') return fetch(`${server}/do`, { method: 'POST', body: await request.text(), decompress: false, headers: { 'content-type': 'application/json', 'accept-encoding': request.headers.get('accept-encoding') ?? 'identity', cookie: request.headers.get('cookie') ?? '', origin: process.env.SCREENS! } } as RequestInit)
    const own = `${pathname.split('/')[1] || 'index'}.first`
    return file(/\.\w+$/.test(pathname) ? pathname.slice(1) : still && existsSync(`${here}/dist/${own}`) ? own : 'index.html', request.headers.get('accept-encoding') ?? '')
  },
  websocket: {
    open(line: Line) { line.data.to.onmessage = ({ data }) => { line.send(String(data)) }; line.data.to.onclose = () => { line.close() } },
    message(line: Line, text: unknown) { line.data.to.send(String(text)) },
    close(line: Line) { line.data.to.close() },
  },
})

if (!still) {
  if (!(await makes())) process.exit(1)
  let waits: ReturnType<typeof setTimeout> | undefined, busy = Promise.resolve()
  watch(here, { recursive: true }, (_, name) => {
    if (!name || /^(dist|page\/every)/.test(name) || !/\.(blood|ts|txt|html|svg)$/.test(name)) return
    clearTimeout(waits)
    waits = setTimeout(() => { busy = busy.then(async () => { if (await makes()) for (const tell of listeners) tell(/\.(blood|txt)$/.test(name) ? 'program' : 'page') }) }, 30)
  })
}
console.log(`the screens: http://localhost:${serving.port}`)

if (play) {
  process.env.SCREENS_AT = `http://localhost:${serving.port}`
  process.argv.splice(2, 1)
  await import('./books.ts')
  if (process.argv[2] === '--keys') await import('./measure.ts')
  else if (process.argv[2] === '--heads') await import('./heads.ts')
  else if (process.argv[2] === '--kept') { process.argv.splice(2, 1); await import('./kept.ts') }
  else if (process.argv[2] === '--wraps') { await import('./winter.ts'); await import('./wraps.ts') }
  else await import('./play.ts')
}
