#!/usr/bin/env bun
// How quick the screens are, on a processor slowed to a quarter: `./start company -- screens/measure.ts`, after `screens/make`. Some forty seconds.
//
// A press is a real one, sent through Chromium's own input. What is measured is the time from the moment that Chromium gives the event until the frame with what came of it has been drawn:
// script, style, layout and paint. The display would add up to 16.7 ms of waiting for its next turn, which no page can do anything about, so its beat is off here. The first page is loaded by
// a new browser with nothing in store, over the line that Chromium's own tools call "Fast 4G": 8.1 Mbit/s and 165 ms there and back.
import { at, colleague, crowd, ends_by, firstVisit, read, starts, type Page } from './stage.ts'

const SLOWED = 4, said: string[] = []
ends_by(110, () => said.join('\n'))
const middle = (all: number[]) => [...all].sort((a, b) => a - b)[Math.floor(all.length / 2)]!, worst = (all: number[]) => Math.max(...all), late = (all: number[]) => [...all].sort((a, b) => a - b)[Math.floor(all.length * 0.95)]!
const line = (what: string, all: number[]) => said.push(`${what.padEnd(62)} middle ${middle(all).toFixed(1).padStart(5)}  95 % ${late(all).toFixed(1).padStart(5)}  worst ${worst(all).toFixed(1).padStart(5)} ms  (${all.length})`)

const slowed = async (page: Page) => {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOWED })
  return cdp
}
/** From here on each press, key and move notes how long it was until its frame had been drawn. */
const watches = (page: Page, letters = false) => page.evaluate((letters) => {
  const all: number[] = ((globalThis as any).took = [])
  let pressed = 0
  if (letters) addEventListener('keydown', (event) => { pressed = event.timeStamp }, { capture: true })
  for (const what of letters ? ['input'] : ['keydown', 'input', 'click', 'pointermove', 'scroll'])
    addEventListener(what, (event) => {
      if (what === 'keydown' && (event as KeyboardEvent).key.length === 1) return // The letter itself is what counts.
      const began = pressed || event.timeStamp
      requestAnimationFrame(() => { const { port1, port2 } = new MessageChannel(); port1.onmessage = () => all.push(performance.now() - began); port2.postMessage(0) })
    }, { capture: true, passive: true })
}, letters)
/** A press where the middle of it is. Playwright's own looks for what lies under it from within the page, which would be measured too. */
const press = async (page: Page, on: ReturnType<Page['locator']>) => { const box = (await on.boundingBox())!; await page.waitForTimeout(20); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2) }
const taken = (page: Page) => page.evaluate(() => (globalThis as any).took.splice(0) as number[])
const rests = async (page: Page) => { await page.waitForTimeout(700); await taken(page) }

const browser = await starts({ still: true })
// "visits" goes through the real file server with a seller named in screens.for.
const release = process.argv.includes('visits'), keys = process.argv.includes('--keys')
if (!release) {
  const first = await colleague(browser)
  await crowd(first, keys ? 6_452 : 0); await first.close()
}

const people = async () => {
  const page = await (await colleague(browser)).newPage()
  await page.goto(`${at}/people`); await page.waitForSelector('[role=row][tabindex]'); await slowed(page); await watches(page); await rests(page)
  const count = Number(await page.locator('[role=grid]').getAttribute('aria-rowcount')) - 1, field = page.getByRole('textbox', { name: 'Search' })
  await field.click(); await rests(page)
  const typing: number[] = []
  for (const word of ['andersson', 'network', 'umea lind', 'berg']) {
    for (const letter of word) { await page.keyboard.press(letter === ' ' ? 'Space' : letter); await page.waitForTimeout(60) }
    for (let i = 0; i < word.length; i++) { await page.keyboard.press('Backspace'); await page.waitForTimeout(60) }
    typing.push(...(await taken(page)))
  }
  line(`a letter in the filter over ${count} people`, typing)
  for (let i = 0; i < 12; i++) { await press(page, page.getByRole('button', { name: ['Job title', 'Company', 'Name'][i % 3]!, exact: true })); await page.waitForTimeout(90) }
  line(`a press on a heading that sorts ${count} people`, await taken(page))
  await page.locator('[role=row][tabindex="0"]').focus(); await rests(page)
  for (let i = 0; i < 40; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(40) }
  line('an arrow to the next row', (await taken(page)))
  const box = (await page.locator('[role=grid]').boundingBox())!
  await page.mouse.move(box.x + 300, box.y + 300); await rests(page)
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(40) }
  line('a turn of the wheel by eleven rows', await taken(page))
  await page.context().close()
}

const customers = async () => {
  const page = await (await colleague(browser)).newPage()
  await page.goto(`${at}/customers`); await page.waitForSelector('[role=row][tabindex]'); await slowed(page); await watches(page); await rests(page)
  for (let i = 0; i < 24; i++) { await press(page, page.locator('[role=row] a').nth(1 + (i % 12))); await page.waitForTimeout(110) }
  line('a press that opens a company', await taken(page))
  await page.getByRole('textbox', { name: 'Write a note' }).click(); await rests(page)
  for (const letter of 'they want an offer before friday') { await page.keyboard.press(letter === ' ' ? 'Space' : letter); await page.waitForTimeout(50) }
  line('a letter in a note', await taken(page))
  for (let i = 0; i < 10; i++) { await press(page, page.locator('aside').getByRole('button', { name: /^When/ })); await page.waitForTimeout(90); await page.keyboard.press('Escape'); await page.waitForTimeout(90) }
  line('a press that opens the calendar, and one that closes it', await taken(page))
  const city = (await page.locator('[role=columnheader] button').nth(2).boundingBox())!
  await page.mouse.move(city.x + 20, city.y + 10); await page.mouse.down(); await rests(page)
  for (let i = 0; i < 50; i++) { await page.mouse.move(city.x + 20 - i * 8, city.y + 10); await page.waitForTimeout(16) }
  line('a move of a column that is dragged', await taken(page))
  await page.mouse.up()
  await page.context().close()
}

const finds = async () => {
  const page = await (await colleague(browser)).newPage()
  await page.goto(`${at}/customers`); await page.waitForSelector('[role=row][tabindex]'); await slowed(page); await watches(page); await rests(page)
  const opening: number[] = [], typing: number[] = []
  for (const word of ['berg', 'stenvik', 'ada lind', 'umea', 'offer']) {
    await page.keyboard.press('Control+k'); await page.waitForTimeout(500); opening.push(...(await taken(page)))
    for (const letter of word) { await page.keyboard.press(letter === ' ' ? 'Space' : letter); await page.waitForTimeout(90) }
    typing.push(...(await taken(page))); await page.keyboard.press('Escape'); await rests(page)
  }
  line('Ctrl K, until the line can be written in', opening)
  line('a letter in the line, over all names', typing)
  await page.context().close()
}

// Include the keydown that preceded the input. Deleting the last letter puts the whole list back.
const typing = async () => {
  for (const [name, today] of [['Search', false], ['Search', true], ['Name', false], ['Write a note', false]] as const) {
    const page = await (await colleague(browser)).newPage(), filters = name === 'Search'
    await page.goto(at + (today ? '/today' : '/customers')); await page.waitForSelector(today ? '.today-row' : '[role=row] a')
    if (!filters) {
      await page.locator('[role=row] a').first().click()
      await page.getByRole('textbox', { name: 'Write a note' }).waitFor()
      if (name === 'Name') await page.locator('aside').getByRole('button', { name: /^Name(:|$)/ }).click()
    }
    await page.getByRole('textbox', { name, exact: true }).click(); await slowed(page); await watches(page, true); await rests(page)
    const keys = filters ? ['an', 'la', 'be', 'ar', 'de', 'st', 'in', 'ha'].flatMap((one) => [...one, 'Backspace', 'Backspace']) : [...'they want an offer before friday']
    for (const key of keys) { await page.keyboard.press(key === ' ' ? 'Space' : key); await page.waitForTimeout(90) }
    await page.waitForFunction((n) => (globalThis as any).took.length === n, keys.length, { timeout: 3_000 })
    line(`a key in ${today ? 'Today' : 'Companies'}, ${name}`, await taken(page))
    await page.context().close()
  }
}

const visits = async () => {
  type Load = { after: number; page: number; seen: number; bytes: number; parts: string }
  const cold: Load[] = [], warm: Load[] = []
  for (let n = 0; n < 5; n++) {
    const mine = await colleague(browser), page = await mine.newPage(), cdp = await firstVisit(page)
    const sizes = new Map<string, number>(), names = new Map<string, string>(), counts = new Map<string, number>()
    cdp.on('Network.responseReceived', ({ requestId, response }) => {
      const path = new URL(response.url).pathname
      names.set(requestId, path)
      counts.set(path, (counts.get(path) ?? 0) + 1)
    })
    cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }: any) => sizes.set(names.get(requestId) ?? requestId, (sizes.get(names.get(requestId) ?? requestId) ?? 0) + encodedDataLength))
    for (const loads of [cold, warm]) {
      sizes.clear(); counts.clear()
      await page.goto(release ? `${process.env.SCOPE_SERVER}/next/customers` : `${at}/customers`)
      const { seen, after, paint } = await read(page)
      await page.waitForTimeout(600)
      loads.push({ seen, after, page: paint, bytes: [...sizes.values()].reduce((a, b) => a + b, 0), parts: [...sizes].map(([name, size]) => `${name}${counts.get(name)! > 1 ? ` ×${counts.get(name)}` : ""} ${(size / 1000).toFixed(1)}`).join(', ') })
      await page.goto('about:blank')
    }
    await mine.close()
  }
  for (const [how, loads] of Object.entries({ cold, warm })) {
    line(`the first page, ${how}, until something can be read`, loads.map((one) => one.page))
    line(`the first page, ${how}, until the companies can be read`, loads.map((one) => one.seen))
    line(`the first page, ${how}, from program and answer to names`, loads.map((one) => one.after))
    const ordered = loads.sort((a, b) => a.bytes - b.bytes)
    for (const load of new Set([ordered[2]!, ordered.at(-1)!])) said.push(`${how} ${load === ordered[2] ? 'median' : 'worst'} ${(load.bytes / 1000).toFixed(1)} KB   ${load.parts}`)
  }
}

// One after the other, so that none of them slows another.
let failed = false
for (const one of release ? [visits] : keys ? [typing] : [people, customers, finds, visits]) await one().catch((e) => { failed = true; said.push(`${one.name}: ${(e as Error).message}`) })
await browser.close()
console.log(said.join('\n'))
process.exit(failed ? 1 : 0)
