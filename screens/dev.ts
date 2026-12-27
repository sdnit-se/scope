#!/usr/bin/env bun
// The screens while somebody writes them: `./start company -- screens/dev.ts` says where they stand, with the invented company behind them, and whatever is changed is there in some
// seconds with the state as it was. `screens/dev.ts still` gives out what `screens/make` has made, packed as people get it.
import { watch } from 'node:fs'
import { brotliCompressSync } from 'node:zlib'

const here = import.meta.dir, server = process.env.SCOPE_SERVER!, still = process.argv.includes('still'), listeners = new Set<(what: string) => void>()
const kinds: Record<string, string> = { wasm: 'application/wasm', html: 'text/html; charset=utf-8', txt: 'text/plain; charset=utf-8', woff2: 'font/woff2' }
const packed = new Map<string, Uint8Array<ArrayBuffer>>()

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
  if (name.endsWith('html') && !still) return new Response((await it.text()).replace('<html', '<html data-writes'), { headers: { 'content-type': type } })
  if (!still || name.endsWith('woff2') || !take.includes('br')) return new Response(it, { headers: { 'content-type': type } })
  const key = `${name} ${it.lastModified}`
  if (!packed.has(key)) packed.set(key, new Uint8Array(brotliCompressSync(await it.bytes())))
  return new Response(packed.get(key)!, { headers: { 'content-type': type, 'content-encoding': 'br' } })
}

type Line = { to: WebSocket; waits: string[] }
const serving = Bun.serve<Line, never>({
  port: Number(process.env.SCREENS_PORT ?? 0), hostname: '127.0.0.1', idleTimeout: 0,
  async fetch(request, self) {
    const { pathname, search } = new URL(request.url)
    if (pathname === '/live') {
      const to = new WebSocket(`${server.replace('http', 'ws')}/live${search}`, { headers: { cookie: request.headers.get('cookie') ?? '' } } as unknown as string[])
      return self.upgrade(request, { data: { to, waits: [] } }) ? undefined : new Response('', { status: 400 })
    }
    if (pathname === '/changed') return new Response(new ReadableStream({ start(it) { const tell = (what: string) => { try { it.enqueue(`data: ${what}\n\n`) } catch { listeners.delete(tell) } }; listeners.add(tell); it.enqueue(': here\n\n') } }), { headers: { 'content-type': 'text/event-stream' } })
    if (pathname === '/do') return fetch(`${server}/do`, { method: 'POST', body: await request.text(), headers: { 'content-type': 'application/json', cookie: request.headers.get('cookie') ?? '' } })
    return file(/\.\w+$/.test(pathname) ? pathname.slice(1) : 'index.html', request.headers.get('accept-encoding') ?? '')
  },
  websocket: {
    open(line) { line.data.to.onmessage = ({ data }) => { line.send(String(data)) }; line.data.to.onclose = () => { line.close() } },
    message(line, text) { line.data.to.send(String(text)) },
    close(line) { line.data.to.close() },
  },
})

if (!still) {
  if (!(await makes())) process.exit(1)
  let waits: ReturnType<typeof setTimeout> | undefined, busy = Promise.resolve()
  watch(here, { recursive: true }, (_, name) => {
    if (!name || /^(dist|page\/every|\.every)/.test(name) || !/\.(blood|ts|txt|html)$/.test(name)) return
    clearTimeout(waits)
    waits = setTimeout(() => { busy = busy.then(async () => { if (await makes()) for (const tell of listeners) tell(/\.(blood|txt)$/.test(name) ? 'program' : 'page') }) }, 30)
  })
}
console.log(`the screens: http://localhost:${serving.port}`)
