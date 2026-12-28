#!/usr/bin/env bun
// Types as fast as a browser takes it while the program under the page falls, is exchanged for another, or goes with the page, and says how many letters were lost: `./start company -- screens/kept.ts`,
// or some of it by name, such as `falls`. `BROWSER=webkit@1.60.0` before it is Safari 26.4 and `firefox` the newest Firefox. Nobody who writes may lose one letter to what we do.
import { at, colleague, ends_by, engine, starts, type How, type Page } from './stage.ts'

const bad: string[] = [], said: string[] = []
let good = 0
ends_by(Number(process.env.KEPT_ENDS ?? 170), () => [...said, ...bad].join('\n'))
const browser = await starts(), only = process.argv.slice(2)
const LETTERS = 'The cabinet in the cellar is full so we add one on the second floor before the end of March and Kim calls them about the key'

/** `ruin.any` programs in a row end at whatever they hear next, `ruin.begin` at their beginning, and one that begins takes `slow` milliseconds longer, as on an old computer. */
const breaks = (page: Page) => page.addInitScript(() => {
  const own = ((globalThis as any).ruin = { any: 0, begin: 0, slow: 0, fell: 0 }), { instantiate } = WebAssembly
  WebAssembly.instantiate = (async (module: WebAssembly.Module, more: WebAssembly.Imports) => {
    if (own.slow && own.fell) await new Promise((done) => setTimeout(done, own.slow))
    const { exports } = await instantiate(module, more), all: Record<string, any> = { ...exports }
    for (const one of ['screens_begin', 'screens_happened']) all[one] = (...given: any[]) => {
      const what = one === 'screens_begin' ? 'begin' : 'any'
      if (own[what] > 0) { own[what]--; own.fell++; new Uint8Array((exports.memory as WebAssembly.Memory).buffer).fill(255) }
      return (exports as any)[one](...given)
    }
    return { exports: all }
  }) as typeof instantiate
  // What stood in every field when the page went, for whoever compares.
  addEventListener('pagehide', () => { const now = document.activeElement as HTMLInputElement | null; if (now) sessionStorage.setItem('probe', now.isContentEditable ? [...now.querySelectorAll('[data-line]')].map((line) => line.textContent).join('\n') : now.value ?? '') })
})
const customer = '/customers'
type Place = { name: string; opens: (page: Page) => Promise<void> }
const text = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })
const PLACES: Place[] = [
  { name: 'a note', opens: async (page) => { await text(page, 'Write a note').click() } },
  { name: 'a field', opens: async (page) => { await page.locator('aside').getByRole('button', { name: /^Name(:|$)/ }).click(); await text(page, 'Name').fill('') } },
  { name: 'a small form', opens: async (page) => { await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'New company' }).first().click(); await text(page, 'New company').fill('') } },
]
const stands = (page: Page) => page.evaluate(() => { const now = document.activeElement as HTMLInputElement; return now.isContentEditable ? [...now.querySelectorAll('[data-line]')].map((line) => line.textContent).join('\n') : now.value ?? '' })
const opened = async (how: How = {}) => {
  const mine = await colleague(browser, { width: 1440, ...how }), page = await mine.newPage()
  page.setDefaultTimeout(engine === 'chromium' ? 8_000 : 20_000)
  await breaks(page)
  await page.goto(at + customer); await page.locator('[role=row] a').first().click(); await text(page, 'Write a note').waitFor()
  return page
}
const lost = (typed: string, now: string) => {
  let front = 0; while (front < now.length && typed[front] === now[front]) front++
  let back = 0; while (back < now.length - front && typed.at(-1 - back) === now.at(-1 - back)) back++
  return { many: typed.length - now.length, gone: typed.slice(front, typed.length - back), wrong: front + back < now.length }
}
const judge = (what: string, typed: string, now: string) => {
  const it = lost(typed, now)
  said.push(`${what}: ${it.many} of ${typed.length} lost${it.many ? `, "${it.gone}"` : ''}${it.wrong ? `, and it says ${JSON.stringify(now)}` : ''}`)
  if (it.many || it.wrong) bad.push(what); else good++
}
/** Types all of it, and does something when so many letters are there. */
const types = async (page: Page, does: () => Promise<unknown>, { after = 40, all = LETTERS, delay = 0 } = {}) => {
  await page.keyboard.type(all.slice(0, after), { delay })
  const doing = does()
  await page.keyboard.type(all.slice(after), { delay })
  await doing
}
const settled = async (page: Page) => { await page.waitForTimeout(400) }
const each = async (what: string, does: (page: Page, place: Place) => Promise<void>, places = PLACES) => {
  if (only.length && !only.includes(what.split(' ')[0]!)) return
  await Promise.all(places.map(async (place) => {
    const page = await opened()
    try { await place.opens(page); await does(page, place) } catch (e) { bad.push(`${what}, ${place.name}: ${(e as Error).message.split('\n')[0]}`) } finally { await page.context().close() }
  }))
}
const ruins = (page: Page, how: object) => page.evaluate((how) => { Object.assign((globalThis as any).ruin, how) }, how)

// ── What can happen while somebody writes ──

for (const [what, slow] of [['falls once', 0], ['falls on a slow computer', 300]] as const) await each(what, async (page, place) => {
  await types(page, () => ruins(page, { any: 1, slow })); await settled(page)
  judge(`${what}, ${place.name}`, LETTERS, await stands(page))
})
await each('twice at the same letter', async (page, place) => {
  await types(page, () => ruins(page, { any: 2 })); await settled(page)
  judge(`twice at the same letter, ${place.name}`, LETTERS, await stands(page))
})
await each('exchanged for a new program', async (page, place) => {
  await page.evaluate(async () => { const name = JSON.parse(document.documentElement.dataset.files ?? '{}')['screens.wasm'] ?? 'screens.wasm', host = document.querySelector('link[rel=modulepreload]')?.getAttribute('href') ?? 'host.js'; const it = await import(new URL(host, document.baseURI).href); (globalThis as any).renews = () => it.renew(new URL(name, document.baseURI).href) })
  await types(page, () => page.evaluate(() => (globalThis as any).renews())); await settled(page)
  judge(`exchanged for a new program, ${place.name}`, LETTERS, await stands(page))
})
await each('released while the line is cut', async (page, place) => {
  await types(page, async () => {
    await page.route(/\.(wasm|js|txt|woff2|svg)(\?|$)/, (route) => route.fulfill({ status: 404, body: '' }))
    await page.route('**/version', (route) => route.fulfill({ json: { revision: 'another' } })); await page.route('**/do', (route) => route.abort())
    await page.context().setOffline(true); await page.waitForTimeout(60); await page.context().setOffline(false); await page.unroute('**/do')
    await ruins(page, { any: 1 })
  }); await settled(page)
  judge(`released while the line is cut, ${place.name}`, LETTERS, await stands(page))
})
/** What is there again when the same is opened once more. */
const again = async (page: Page, place: Place) => {
  if (place.name === 'a note') { await text(page, 'Write a note').waitFor(); await text(page, 'Write a note').focus() }
  else if (place.name === 'a field') { if (!(await text(page, 'Name').count())) await page.locator('aside').getByRole('button', { name: /^Name(:|$)/ }).click(); await text(page, 'Name').focus() }
  else { if (!(await text(page, 'New company').count())) await page.getByRole('button', { name: 'New company' }).first().click(); await text(page, 'New company').focus() }
  await page.waitForTimeout(250); return stands(page)
}
await each('reloaded right after a letter', async (page, place) => {
  await types(page, () => page.evaluate(() => { setTimeout(() => location.reload(), 60) }).catch(() => {}), { after: 80 }).catch(() => {})
  await page.waitForLoadState('load'); const stood = await page.evaluate(() => sessionStorage.getItem('probe') ?? '')
  judge(`reloaded right after a letter, ${place.name}`, stood, await again(page, place))
})
await each('closed right after a letter', async (page, place) => {
  const address = page.url(); await page.keyboard.type(LETTERS); const stood = await stands(page)
  const next = await page.context().newPage(); next.setDefaultTimeout(20_000); await page.close()
  await next.goto(address); await next.waitForSelector('[role=row][tabindex]')
  judge(`closed right after a letter, ${place.name}`, stood, await again(next, place))
})
await each('stopped for good and reloaded', async (page, place) => {
  await ruins(page, { begin: 99 }); await types(page, () => ruins(page, { any: 1 })); await settled(page)
  const stood = await page.evaluate(() => { const now = document.activeElement as HTMLInputElement; return now.isContentEditable ? [...now.querySelectorAll('[data-line]')].map((line) => line.textContent).join('\n') : now.value ?? '' })
  await page.reload(); await page.waitForSelector('[role=row][tabindex]')
  judge(`stopped for good and reloaded, ${place.name}`, stood || LETTERS, await again(page, place))
})
await each('falls at new lines and corrections', async (page, place) => {
  // Two lines, a word taken back and one mended, all while there is no program to hear of it.
  await page.keyboard.type('First'); await ruins(page, { any: 1, slow: 250 }); await page.keyboard.type(' line')
  await page.keyboard.press('Enter'); await page.keyboard.type('Second lnie'); for (let i = 0; i < 3; i++) await page.keyboard.press('Backspace'); await page.keyboard.type('ine'); await page.waitForTimeout(600)
  judge(`falls at new lines and corrections, ${place.name}`, 'First line\nSecond line', await stands(page))
}, PLACES.slice(0, 1))

await browser.close()
console.log(`${engine}: ${good} held, ${bad.length} did not\n${said.join('\n')}${bad.length ? `\n\ndid not hold:\n${bad.join('\n')}` : ''}`)
process.exit(bad.length ? 1 : 0)
