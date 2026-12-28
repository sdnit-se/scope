// What the scripts that look at the screens have in common: a browser, a colleague who is signed in, and as many people as the real company has.
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium, type BrowserContext, type Locator, type Page } from '../front/node_modules/playwright-core/index.mjs'

export type { Locator, Page }
export const at = process.env.SCREENS_AT ?? 'http://localhost:18777', pictures = `${import.meta.dir}/../.look`
/** Which engine: `BROWSER=webkit@1.60.0` is Safari 26.4, and `firefox@1.54.2` Firefox 140, the oldest that the screens have to work in. */
export const engine = (process.env.BROWSER ?? 'chromium').split('@')[0]!
/** `still` is without the beat of a display, for measuring. */
export const starts = async ({ still = false } = {}) => engine !== 'chromium' ? await (await import('../front/browser.ts')).launch(process.env.BROWSER) : await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox', '--font-render-hinting=none', ...(still ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : [])] })
export const ends_by = (seconds: number, says = () => '') => setTimeout(() => { console.log(`it took longer than ${seconds} seconds\n${says()}`); process.exit(1) }, seconds * 1_000)

/** What stands in a text that somebody writes in, line by line. */
export const wrote = (text: Locator) => text.evaluate((here) => [...here.querySelectorAll('[data-line]')].map((line) => line.textContent).join('\n'))

export type How = { as?: string; width?: number; touch?: boolean; dark?: boolean; sv?: boolean; locale?: string; builds?: boolean; zone?: string; apple?: boolean }
export const colleague = async (browser: Awaited<ReturnType<typeof starts>>, { as = 'seller', width = 1440, touch = width < 1000, dark = false, sv = false, locale, builds = false, zone = 'Europe/Stockholm', apple = engine === 'webkit' && width < 1000 }: How = {}): Promise<BrowserContext> => {
  const mine = await browser.newContext({ locale, viewport: { width, height: width < 500 ? 844 : 900 }, hasTouch: touch, ...(engine !== 'firefox' && { isMobile: width < 500 }), colorScheme: dark ? 'dark' : 'light', timezoneId: zone, ...(apple && { userAgent: `Mozilla/5.0 (${width < 500 ? 'iPhone; CPU iPhone OS 18_7 like Mac OS X' : 'Macintosh; Intel Mac OS X 10_15_7'}) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 ${width < 500 ? 'Mobile/15E148 ' : ''}Safari/604.1`, deviceScaleFactor: width < 500 ? 3 : 2 }) })
  // Pressed as on a Mac, where a button does not take the keyboard. Playwright's WebKit is that of Linux.
  if (engine === 'webkit') await (await import('../front/browser.ts')).settle(mine)
  if (apple) await mine.addInitScript(() => {
    // The keyboard lies over the page there: only this hears of it.
    let over = 0
    const port = new class extends EventTarget { get height() { return innerHeight - over } get width() { return innerWidth } get scale() { return 1 } get offsetTop() { return 0 } }()
    Object.defineProperty(window, 'visualViewport', { value: port }); Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 })
    Object.assign(window, { keyboard: (high: number) => { over = high; port.dispatchEvent(new Event('resize')) } })
  })
  await mine.request.get(`${process.env.CONTROL}/in?pass=start-${as}&to=/`, { maxRedirects: 0 })
  if (process.env.FELL) await hears(mine)
  // As whoever writes the screens has them, with a way to their parts.
  if (builds) await mine.route(`${at}/customers`, async (route) => { const page = await route.fetch(); await route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: (await page.text()).replace('<html', '<html data-writes') }) })
  if (sv) await mine.addInitScript(() => { if (!localStorage.getItem('scope.language')) localStorage.setItem('scope.language', 'sv') })
  return mine
}

/** With `FELL=1` all that the program is told is written down, and lies in `.look/` when it falls. Under the name `.look/fell.json` it is told again by `screens/try page/fell_tests.blood`, where Blood says which line it was. What does not fall there is the engine's: the WebKit of Playwright 1.54.2 computes wrongly once in a thousand beginnings. */
const hears = async (mine: BrowserContext) => {
  await mine.exposeFunction('fell', (told: string) => { mkdirSync(pictures, { recursive: true }); const file = `${pictures}/fell-${Date.now()}.json`; writeFileSync(file, told); console.log(`the program fell: ${file}`) })
  await mine.addInitScript(() => {
    const { instantiate } = WebAssembly, decoder = new TextDecoder()
    WebAssembly.instantiate = (async (module: WebAssembly.Module, imports: WebAssembly.Imports) => {
      const its = (await instantiate(module, imports)).exports as any, told: { what: string; body: string; now: number; first?: string }[] = []
      const text = (at: number, size: number) => decoder.decode(new Uint8Array(its.memory.buffer).slice(at, at + size))
      const exports = { ...its,
        screens_begin(at: number, size: number, now: number, body: number, long: number) { told.push({ what: '', body: text(at, size), now, first: text(body, long) }); return its.screens_begin(at, size, now, body, long) },
        screens_happened(app: bigint, at: number, size: number, body: number, long: number) {
          told.push({ what: text(at, size), body: text(body, long), now: 0 })
          try { return its.screens_happened(app, at, size, body, long) } catch (e) { void (globalThis as any).fell(JSON.stringify(told)); throw e }
        } }
      return { exports }
    }) as typeof instantiate
  })
}

/** Brings the invented company up to 1,261 people. */
export const crowd = async (mine: BrowserContext, notes = 0) => {
  const does = async (name: string, input: object) => {
    const said = await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } })
    if (!said.ok()) throw new Error(await said.text())
    return (await said.json()).answers[0]
  }
  const lacks = 1_261 - (await does('find', { kind: 'person', fields: ['title'], limit: 2_000 })).rows.length, names = ['Ada', 'Bo', 'Cilla', 'Dan', 'Elsa', 'Folke', 'Greta'], places = ['Alm', 'Berg', 'Dal', 'Ek', 'Fors', 'Gran', 'Holm', 'Lind', 'Strand']
  for (let n = 0; n < lacks; n += 100) await does('change', { changes: Array.from({ length: Math.min(100, lacks - n) }, (_, i) => ({ kind: 'person', id: crypto.randomUUID(), make: true, set: { given: names[(n + i) % 7], family: `${places[(n + i) % 9]}${places[Math.floor((n + i) / 9) % 9]!.toLowerCase()}`, title: 'Network engineer' } })) })
  if (!notes) return
  const customers = (await does('find', { kind: 'company', fields: [], where: { field: 'customer', is: 'current' }, order: ['name'], limit: 2_000 })).rows as { id: string }[]
  const more = notes - (await does('total', { kind: 'note' })).groups[0].count
  for (let n = 0; n < more; n += 100) await does('change', { changes: Array.from({ length: Math.min(100, more - n) }, (_, i) => {
    const id = crypto.randomUUID(), happened = new Date(Date.now() - (400 + ((n + i) % 700)) * 86_400_000).toISOString()
    return [{ kind: 'note', id, make: true, set: { body: `**From:** Sales\n\nCall again next week.\n\n---\n\nLetter ${n + i}`, happened } },
      { kind: 'about', id: crypto.randomUUID(), make: true, set: { item: id, target: customers[(n + i) % customers.length]!.id } }]
  }).flat() })
}

/** A cold visit at a quarter of the processor on Fast 4G. Count until the frame showing the names has been painted. */
export const firstVisit = async (page: Page) => {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: 8.1e6 / 8, uploadThroughput: 1.35e6 / 8, latency: 165 })
  await page.addInitScript(() => {
    const { instantiate } = WebAssembly
    WebAssembly.instantiate = (async (module: WebAssembly.Module, imports: WebAssembly.Imports) => {
      const it = await instantiate(module, imports)
      performance.mark('ready')
      return it
    }) as typeof instantiate
    const seen = () => {
      if (document.querySelector('[role=row] a')) requestAnimationFrame(() => performance.mark('seen'))
      else requestAnimationFrame(seen)
    }
    requestAnimationFrame(seen)
  })
  return cdp
}
export const read = async (page: Page) => {
  await page.waitForFunction(() => performance.getEntriesByName('seen').length, undefined, { timeout: 15_000 })
  return page.evaluate(() => {
    const answer = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).find((one) => one.name.endsWith('/do'))!
    const seen = performance.getEntriesByName('seen')[0]!.startTime
    const after = seen - Math.max(performance.getEntriesByName('ready')[0]!.startTime, answer.responseEnd)
    return { seen, after, paint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0 }
  })
}
