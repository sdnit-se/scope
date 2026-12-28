#!/usr/bin/env bun
// Types as fast as a browser takes it while the program under the page falls, is exchanged for another, or goes with the page, and says how many letters were lost: `screens/play --kept`,
// or some of it by name, such as `falls`. `BROWSER=webkit@1.60.0` before it is Safari 26.4 and `firefox` the newest Firefox. Nobody who writes may lose one letter to what we do.
import { at, colleague, ends_by, engine, starts, type How, type Page } from './stage.ts'

const bad: string[] = [], said: string[] = []
let good = 0, told_of = 0
ends_by(Number(process.env.KEPT_ENDS ?? 900), () => [...said, ...bad].join('\n'))
const browser = await starts(), only = process.argv.slice(2)
const LETTERS = 'The cabinet in the cellar is full so we add one on the second floor before the end of March and Kim calls them about the key'

/** `ruin.any` programs in a row end at whatever they hear next, `ruin.begin` at their beginning, and one that begins takes `slow` milliseconds longer, as on an old computer. */
const breaks = (page: Page) => page.addInitScript(() => {
  const own = ((globalThis as any).ruin = { any: 0, begin: 0, slow: 0, fell: 0, told: 0, enter: 0, letter: 0 }), { instantiate } = WebAssembly
  WebAssembly.instantiate = (async (module: WebAssembly.Module, more: WebAssembly.Imports) => {
    if (own.slow && own.fell) await new Promise((done) => setTimeout(done, own.slow))
    const { exports } = await instantiate(module, more), all: Record<string, any> = { ...exports }
    for (const one of ['screens_begin', 'screens_happened']) all[one] = (...given: any[]) => {
      // `told` is how often it falls once more, at what the next one is told of the letters that nobody had heard.
      const told = one === 'screens_happened' && own.told > 0 && own.fell > 0 && /^(type|writes)$/.test(JSON.parse(new TextDecoder().decode(new Uint8Array((exports.memory as WebAssembly.Memory).buffer, given[1], given[2]))).what)
      // `enter` is how often it falls on Enter, and `letter` on what a line says once it has fallen before.
      const says = one === 'screens_happened' && (own.enter > 0 || own.letter > 0) ? new TextDecoder().decode(new Uint8Array((exports.memory as WebAssembly.Memory).buffer, given[1], given[2])) : ''
      const enter = own.enter > 0 && says.includes('insertParagraph'), letter = own.letter > 0 && own.fell > 0 && says.includes('composes')
      const what = one === 'screens_begin' ? 'begin' : enter ? 'enter' : letter ? 'letter' : told ? 'told' : 'any'
      if (own[what] > 0) { own[what]--; own.fell++; new Uint8Array((exports.memory as WebAssembly.Memory).buffer).fill(255) }
      return (exports as any)[one](...given)
    }
    return { exports: all }
  }) as typeof instantiate
  const { instantiateStreaming } = WebAssembly
  WebAssembly.instantiateStreaming = (async (...given: Parameters<typeof instantiateStreaming>) => { const it = await instantiateStreaming(...given); setTimeout(() => { (own as any).renewed = true }); return it }) as typeof instantiateStreaming
  // Where each key went, for whoever looks into a letter that is gone: what had the keyboard, whether the page was busy, and what stood there then.
  const went = ((globalThis as any).keys_went = [] as string[]), began = performance.now(), says = () => { const now = document.activeElement as HTMLInputElement | null, text = now?.isContentEditable ? now.textContent! : now?.value ?? ''; return `${Math.round(performance.now() - began)} ${now?.tagName}${now?.isConnected ? '' : ' away'}${document.querySelector('#page[aria-busy]') ? ' busy' : ''} …${text.slice(-8)}` }
  const page_ = Math.random().toString(36).slice(2, 6), notes = (what: string) => { const all = Storage.prototype.getItem.call(localStorage, 'probe.log') ?? ''; keeps_.call(localStorage, 'probe.log', `${all}${page_} ${Math.round(performance.now())} ${what}; `) }
  const keeps_ = Storage.prototype.setItem, takes_ = Storage.prototype.removeItem, gets_ = Storage.prototype.getItem
  Storage.prototype.setItem = function (key: string, value: string) { if (key === 'scope.owed') notes(`writes ${value.length}`); keeps_.call(this, key, value) }
  Storage.prototype.removeItem = function (key: string) { if (key === 'scope.owed') notes('takes out'); takes_.call(this, key) }
  Storage.prototype.getItem = function (key: string) { const is = gets_.call(this, key); if (key === 'scope.owed') notes(`reads ${is?.length ?? 'nothing'}`); return is }
  for (const what of ['pagehide', 'pageshow']) addEventListener(what, (event) => notes(`${what}${(event as PageTransitionEvent).persisted ? ' persisted' : ''}`))
  addEventListener('error', (event) => notes(`error ${event.message.slice(0, 80)}`))
  addEventListener('keydown', (event) => went.push(`${event.key} ${says()}`), true)
  new MutationObserver((all) => { for (const one of all) if ([...one.removedNodes].some((node) => node instanceof Element && (node.matches('input,[contenteditable]') || node.querySelector('input,[contenteditable]')))) went.push(`-- a field goes from ${(one.target as Element).id || (one.target as Element).tagName} ${says()}`) }).observe(document, { subtree: true, childList: true })
  // What stood in every field when the page went, for whoever compares.
  addEventListener('pagehide', () => { sessionStorage.setItem('went', JSON.stringify(Object.entries(localStorage).filter(([key]) => /note |form /.test(key)).map(([key, value]) => [key.slice(0, 40), String(value).length]))); const now = document.activeElement as HTMLInputElement | null; if (now) sessionStorage.setItem('probe', now.isContentEditable ? [...now.querySelectorAll('[data-line]')].map((line) => line.textContent).join('\n') : now.value ?? '') })
})
const customer = '/customers'
type Place = { name: string; at?: string; opens: (page: Page) => Promise<void> }
const text = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })
/** A note that is there already, which is written in where it stands and saves itself. */
const PLACES: Place[] = [
  { name: 'a note that saves itself', at: '/note/', opens: async (page) => { await text(page, 'Text').click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace') } },
  { name: 'a note', opens: async (page) => { await text(page, 'Write a note').click() } },
  { name: 'a field', opens: async (page) => { await page.locator('aside').getByRole('button', { name: /^Name(:|$)/ }).click(); await text(page, 'Name').fill('') } },
  { name: 'a small form', opens: async (page) => { await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'New company' }).first().click(); await text(page, 'New company').fill('') } },
]
const stands = (page: Page) => page.evaluate(() => { const now = document.activeElement as HTMLInputElement; return now.isContentEditable ? [...now.querySelectorAll('[data-line]')].map((line) => line.textContent).join('\n') : now.value ?? '' })
/** Each page has a note and a customer of its own, since what several write in one is put together. */
let nth = 0
/** What the page has told by itself of a fall. */
const reports = new WeakMap<Page, string[]>()
const exchanges = new WeakMap<Page, () => void>()
const opened = async (place: Place, how: How = {}) => {
  const mine = await colleague(browser, { width: 1440, ...how }), page = await mine.newPage()
  page.setDefaultTimeout(60_000)
  // Whoever is asked whether to leave a page on which something is on its way says yes.
  page.on('dialog', (one) => void one.accept().catch(() => {}))
  page.on('request', (one) => { const body = one.url().endsWith('/do') ? one.postData() : undefined; if (body?.includes('"do":"wrong.tell"')) reports.set(page, [...(reports.get(page) ?? []), body]) })
  await breaks(page)
  // Whoever writes the screens hears of a new program, which then takes the place of this one.
  let exchange = () => {}
  const waits = new Promise<void>((done) => { exchange = done })
  exchanges.set(page, exchange)
  await page.route('**/changed', async (route) => { await waits; await route.fulfill({ contentType: 'text/event-stream', body: 'retry: 100000\ndata: program\n\n' }).catch(() => {}) })
  if (place.at?.startsWith('/designer/')) {
    const run = (text: string) => ({ t: 'text', text, marks: { bold: false, italic: false, link: null } })
    await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes: [
      { kind: 'design', id: design, make: true, set: { name: 'Played', content: { page: { outer: '@paper' }, footer: { id: 'f', cols: [{ id: 'fc', share: 100, parts: [{ id: 'out', type: 'footer', align: 'center', size: 12 }] }] }, starter: [] } } },
      { kind: 'draft', id: own, make: true, set: { name: 'Played letter', design, content: { subject: 'Hello', preheader: '', sections: [{ id: 'one', cols: [{ id: 'c1', share: 100, parts: [{ id: 'title', type: 'heading', level: 1, text: [run('On site')] }] }] }] } } },
    ] } }] } })
    await page.goto(at + place.at); await text(page, 'Name').waitFor()
  } else if (place.at) {
    const its = crypto.randomUUID()
    await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes: [{ kind: 'note', id: its, make: true, set: { body: 'x' } }] } }] } })
    await page.goto(`${at}${place.at}${its}?full=yes`); await text(page, 'Text').waitFor()
  } else { await page.goto(at + customer); await page.locator('[role=row] a').nth(nth++ % 16).click(); await text(page, 'Write a note').waitFor() }
  return page
}
const lost = (typed: string, now: string) => {
  let front = 0; while (front < now.length && typed[front] === now[front]) front++
  let back = 0; while (back < now.length - front && typed.at(-1 - back) === now.at(-1 - back)) back++
  return { many: typed.length - now.length, gone: typed.slice(front, typed.length - back), wrong: front + back < now.length }
}
const judge = async (page: Page, what: string, typed: string, now: string) => {
  // On a machine that has too much to do the field may come later than its page. What comes by itself is not lost, and is said to be late.
  const began = Date.now()
  let it = lost(typed, now)
  while ((it.many || it.wrong) && Date.now() - began < 20_000) { await page.waitForTimeout(250); now = await stands(page); it = lost(typed, now) }
  const late = Date.now() - began
  said.push(`${what}: ${it.many} of ${typed.length} lost${late > 200 ? `, ${(late / 1000).toFixed(1)} s late` : ''}${it.many ? `, "${it.gone}"` : ''}${it.wrong ? `, and it says ${JSON.stringify(now)}` : ''}`)
  // What somebody writes is theirs, and never goes along when a fall is told of.
  const told = (reports.get(page) ?? []).filter((one) => (typed + ' ' + now).split(/\s+/).some((word) => word.length > 4 && one.includes(word)))
  if (told.length) { bad.push(`${what}: a report has words of theirs`); said.push(`  the report: ${told[0]!.slice(0, 400)}`) }
  told_of += reports.get(page)?.length ?? 0
  if (!it.many && !it.wrong) { good++; return }
  bad.push(what)
  // What the browser has of it, for whoever looks into it.
  const at_ = lost(typed, now).gone, keys = await page.evaluate(() => (globalThis as any).keys_went as string[])
  said.push(`  the storage: ${await page.evaluate(() => localStorage.getItem('probe.log'))}`)
  said.push(`  the keys: ${keys.slice(Math.max(0, 28), 90).join(' | ')} (${at_.length})`)
  said.push('  ' + await page.evaluate(() => `the keyboard is in <${document.activeElement?.tagName} ${document.activeElement?.getAttribute('aria-label')}>; the texts say ${JSON.stringify([...document.querySelectorAll('[contenteditable=true]')].map((one) => one.textContent))}; kept: ${JSON.stringify(Object.entries(localStorage).filter(([key]) => /note|form|text |wrong/.test(key)).map(([key, value]) => [key.slice(0, 70), String(value).slice(0, 160)]))}; owed: ${sessionStorage.getItem('scope.owed')?.slice(0, 200)}; the page went with ${JSON.stringify(sessionStorage.getItem('went'))}; the program: ${(() => { try { const it = (globalThis as any).scope.state(); return JSON.stringify({ member: it.data.member, open: it.open, known: Object.keys(it.data.known).length, flights: it.data.flights.map((f: any) => [f.steps.slice(0, 80), f.out, f.wait]), slots: it.slots.filter((one: any) => /cabinet|Ring|early/.test(JSON.stringify(one))).map((one: any) => JSON.stringify(one).slice(0, 330)) }) } catch (e) { return String(e) } })()}`))
}
/** Types all of it, and does something when so many letters are there. */
const types = async (page: Page, does: () => Promise<unknown>, { after = 40, all = LETTERS, delay = Number(process.env.KEPT_DELAY ?? 0) } = {}) => {
  await page.keyboard.type(all.slice(0, after), { delay })
  const doing = does()
  await page.keyboard.type(all.slice(after), { delay })
  await doing
}
/** The next program is there, or has stopped, and what it was told is on the page. */
const settled = async (page: Page) => { await page.waitForTimeout(400); await page.locator('#page:not([aria-busy])').waitFor({ state: 'attached' }); await page.waitForTimeout(400) }
const all: (() => Promise<void>)[] = []
const each = (what: string, does: (page: Page, place: Place) => Promise<void>, places = PLACES) => {
  if (only.length && !only.includes(what.split(' ')[0]!)) return
  for (let i = 0; i < Number(process.env.KEPT_TIMES ?? 1); i++) for (const place of places) all.push(async () => {
    let page: Page | undefined
    try { page = await opened(place, { builds: true }); await place.opens(page); await does(page, place) } catch (e) { bad.push(`${what}, ${place.name}: ${(e as Error).message.split('\n')[0]}`) } finally { await page?.context().close() }
  })
}
const ruins = (page: Page, how: object) => page.evaluate((how) => { Object.assign((globalThis as any).ruin, how) }, how)

// ── What can happen while somebody writes ──

for (const [what, slow] of [['falls once', 0], ['falls on a slow computer', 300]] as const) each(what, async (page, place) => {
  await types(page, () => ruins(page, { any: 1, slow })); await settled(page)
  await judge(page, `${what}, ${place.name}`, LETTERS, await stands(page))
})
each('late: falls while nothing is answered', async (page, place) => {
  // The page is shown when it has not come for long, and the field may come after it.
  let answers = () => {}; const waits = new Promise<void>((done) => { answers = done })
  await page.route('**/do', async (route) => { await waits; await route.continue().catch(() => {}) })
  await types(page, () => ruins(page, { any: 1 })); await settled(page); answers()
  await judge(page, `falls while nothing is answered, ${place.name}`, LETTERS, await stands(page))
})
each('twice at the same letter', async (page, place) => {
  await types(page, () => ruins(page, { any: 2 })); await settled(page)
  await judge(page, `twice at the same letter, ${place.name}`, LETTERS, await stands(page))
})
each('falls at what it is told', async (page, place) => {
  await types(page, () => ruins(page, { any: 1, told: 2, slow: 120 })); await settled(page)
  await judge(page, `falls at what it is told, ${place.name}`, LETTERS, await stands(page))
})
/** A letter to many beside the field: its paper is there again, and what one presses on it lies where it did. */
const [own, design] = [crypto.randomUUID(), crypto.randomUUID()]
each('falls beside a letter', async (page) => {
  const drawn = () => page.evaluate(() => ({ says: document.querySelector('iframe')?.contentDocument?.body?.innerText.replace(/\s+/g, ' ').trim() ?? '', lies: [...document.querySelectorAll('[data-lies]')].map((one) => { const { left, top, width, height } = one.getBoundingClientRect(); return [left, top, width, height].map(Math.round).join(' ') }).join(', ') }))
  const is_there = async () => { for (let i = 0; i < 100 && !(await drawn()).says.includes('On site'); i++) await page.waitForTimeout(50); await page.waitForTimeout(500); return JSON.stringify(await drawn()) }
  const before = await is_there(); const called = await stands(page); await page.keyboard.type(' again')
  await ruins(page, { any: 1 }); await page.evaluate(() => dispatchEvent(new Event('focus'))); await page.waitForFunction(() => (globalThis as any).ruin.fell === 1); await page.locator('#page:not([aria-busy])').waitFor({ state: 'attached' })
  // The line that says there is no connection may stand over it for a moment.
  let after = await is_there(); for (let i = 0; i < 20 && after !== before; i++) after = await is_there()
  const name = await stands(page)
  said.push(`falls beside a letter: ${before === after && before.includes('On site') ? 'it is as it was' : `${after.slice(0, 300)} and not ${before.slice(0, 300)}`}, and the name says ${name}`)
  if (before === after && before.includes('On site') && name === `${called} again`) good++; else bad.push('falls beside a letter')
}, [{ name: 'a letter', at: `/designer/${own}`, opens: async (page) => { await text(page, 'Name').click(); await page.keyboard.press('End') } }])
// The words of a letter are written where they stand in it.
const WORDS: Place[] = [{ name: 'the words of a letter', at: `/designer/${own}`, opens: async (page) => {
  await page.locator('[data-lies=title]').first().click(); await page.locator('[data-writes] [role=textbox]').waitFor(); await page.locator('[data-writes] [role=textbox]').focus(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace')
} }]
each('words: falls in a letter', async (page, place) => {
  await types(page, () => ruins(page, { any: 1, slow: 200 })); await settled(page)
  await judge(page, `words: falls in a letter, ${place.name}`, LETTERS, await stands(page))
}, WORDS)
each('exchanged for a new program', async (page, place) => {
  await types(page, async () => { exchanges.get(page)!() }); await page.waitForFunction(() => (globalThis as any).ruin.renewed, undefined, { timeout: 30_000 }); await settled(page)
  await judge(page, `exchanged for a new program, ${place.name}`, LETTERS, await stands(page))
}, PLACES.filter((one) => !one.at))
each('released while the line is cut', async (page, place) => {
  await types(page, async () => {
    await page.route(/\.(wasm|js|txt|woff2|svg)(\?|$)/, (route) => route.fulfill({ status: 404, body: '' }))
    await page.route('**/version', (route) => route.fulfill({ json: { revision: 'another' } })); await page.route('**/do', (route) => route.abort())
    await page.context().setOffline(true); await page.waitForTimeout(60); await page.context().setOffline(false); await page.unroute('**/do')
    await ruins(page, { any: 1 })
  }); await settled(page)
  await judge(page, `released while the line is cut, ${place.name}`, LETTERS, await stands(page))
})
/** What is there again when the same is opened once more. */
const again = async (page: Page, place: Place) => {
  if (place.name === 'a note' || place.at) { const name = place.at ? 'Text' : 'Write a note'; await text(page, name).waitFor(); await text(page, name).focus() }
  else if (place.name === 'a field') { if (!(await text(page, 'Name').count())) await page.locator('aside').getByRole('button', { name: /^Name(:|$)/ }).click(); await text(page, 'Name').focus() }
  else { if (!(await text(page, 'New company').count())) await page.getByRole('button', { name: 'New company' }).first().click(); await text(page, 'New company').focus() }
  // The page knows a little later what this browser has kept.
  await page.waitForFunction(() => { const now = document.activeElement as HTMLInputElement; return !!(now.isContentEditable ? now.textContent : now.value) }, undefined, { timeout: 5_000 }).catch(() => {})
  await page.waitForTimeout(250); return stands(page)
}
each('reloaded right after a letter', async (page, place) => {
  await page.evaluate(() => { sessionStorage.removeItem('probe'); addEventListener('keydown', () => { (globalThis as any).keys = ((globalThis as any).keys ?? 0) + 1; if ((globalThis as any).keys === 80) setTimeout(() => location.reload()) }, true) })
  const loaded = page.waitForEvent('load')
  // The last ones may come when the page has gone, where a letter is a key of the page. A full stop is none.
  await page.keyboard.type(LETTERS.slice(0, 80) + '........').catch(() => {}); await loaded; await page.waitForSelector(place.at ? '[contenteditable=true]' : '[role=row][tabindex]')
  const stood = await page.evaluate(() => sessionStorage.getItem('probe') ?? 'nothing was seen when the page went')
  await judge(page, `reloaded right after a letter, ${place.name}`, stood, await again(page, place))
})
each('closed right after a letter', async (page, place) => {
  const address = page.url(); await page.keyboard.type(LETTERS); const stood = await stands(page)
  const next = await page.context().newPage(); next.setDefaultTimeout(20_000); await page.close()
  await next.goto(address); await next.waitForSelector(place.at ? '[contenteditable=true]' : '[role=row][tabindex]')
  await judge(next, `closed right after a letter, ${place.name}`, stood, await again(next, place))
})
each('stopped for good and reloaded', async (page, place) => {
  await ruins(page, { begin: 99 }); await types(page, () => ruins(page, { any: 1 })); await settled(page)
  // It takes no more letters then, and says that it has stopped. Those that it has taken are there again.
  const stood = await page.evaluate((name) => { const now = document.querySelector<HTMLInputElement>(`:is(input, [contenteditable])[aria-label="${name}"]`)!; return now.value ?? [...now.querySelectorAll('[data-line]')].map((line) => line.textContent).join('\n') }, place.at ? 'Text' : place.name === 'a note' ? 'Write a note' : place.name === 'a field' ? 'Name' : 'New company')
  await page.reload(); await page.waitForSelector(place.at ? '[contenteditable=true]' : '[role=row][tabindex]')
  await judge(page, `stopped for good and reloaded, ${place.name}`, stood.length > 39 ? stood : LETTERS, await again(page, place))
})
each('stopped, and a colleague signs in in the same tab', async (page, place) => {
  await ruins(page, { begin: 99 }); await types(page, () => ruins(page, { any: 1 })); await settled(page)
  await page.context().request.get(`${process.env.CONTROL}/in?pass=start-admin&to=/`, { maxRedirects: 0 })
  await page.reload(); await text(page, 'Write a note').waitFor(); await text(page, 'Write a note').focus(); await page.waitForTimeout(1_000)
  await judge(page, `stopped, and a colleague signs in in the same tab, ${place.name}`, '', await stands(page))
}, PLACES.filter(({ name }) => name === 'a note'))
each('meanwhile: a colleague writes in the same note', async (page, place) => {
  // Theirs stays, mine is there once, and it stops for good so that nothing of it was heard.
  const note = page.url().split('/note/')[1]!.split('?')[0]!
  await page.keyboard.type('Call Adam'); await page.keyboard.press('Enter'); await page.keyboard.type('Bring the key'); await page.getByText('Saved', { exact: true }).waitFor()
  await ruins(page, { begin: 99, any: 1, slow: 1_200 }); await page.keyboard.type(' to Kim'); await settled(page); await page.getByText('This page has stopped').waitFor()
  const stood = await page.evaluate(() => [...document.querySelectorAll('[aria-label="Text"] [data-line]')].at(-1)!.textContent!)
  await (await colleague(browser, { as: 'admin' })).request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes: [{ kind: 'note', id: note, set: { body: 'From a colleague\n\nCall Adam\n\nBring the key', blocks: null } }] } }] } })
  await page.reload(); await page.waitForSelector('[contenteditable=true]')
  await judge(page, `meanwhile: a colleague writes in the same note, ${place.name}`, `From a colleague\nCall Adam\n${stood}`, await again(page, place)); if (!stood.endsWith(' to Kim')) bad.push(`meanwhile: only "${stood}" was typed before it stopped`)
}, PLACES.filter(({ name }) => name === 'a note that saves itself'))
each('left: goes back before the next program is there', async (page, place) => {
  const address = page.url(); await page.keyboard.type(LETTERS.slice(0, 40)); await ruins(page, { any: 1, slow: 1_500 }); await page.keyboard.type(LETTERS.slice(40))
  await page.goBack(); await settled(page); await page.goForward(); await page.waitForURL(address); await text(page, 'Write a note').waitFor()
  await judge(page, `left: goes back before the next program is there, ${place.name}`, LETTERS, await again(page, place))
}, PLACES.filter(({ name }) => name === 'a note'))
each('unkept: stops where this browser keeps nothing', async (page, place) => {
  // As a secret or a confidential note: whoever sits there next may not read it.
  await page.evaluate(() => (document.activeElement as HTMLElement).removeAttribute('data-keeps')); await ruins(page, { begin: 99, any: 1 }); await page.keyboard.type(LETTERS); await settled(page)
  const has = await page.evaluate(() => sessionStorage.getItem('scope.owed') ?? '')
  said.push(`unkept: stops where this browser keeps nothing, ${place.name}: ${has ? `the tab has ${has.slice(0, 200)}` : 'the tab has none of it'}`); if (has) bad.push('unkept'); else good++
}, PLACES.filter(({ name }) => name === 'a field'))
each('falls at new lines and corrections', async (page, place) => {
  // Two lines, a word taken back and one mended, all while there is no program to hear of it.
  await page.keyboard.type('First'); await ruins(page, { any: 1, slow: 250 }); await page.keyboard.type(' line')
  await page.keyboard.press('Enter'); await page.keyboard.type('Second lnie'); for (let i = 0; i < 3; i++) await page.keyboard.press('Backspace'); await page.keyboard.type('ine'); await settled(page)
  await judge(page, `falls at new lines and corrections, ${place.name}`, 'First line\nSecond line', await stands(page))
}, PLACES.filter(({ name }) => name.startsWith('a note')))
// What is pressed while there is no program stands on the page at once, wherever that is, and is there once and in its place.
const presses = async (page: Page, ...keys: string[]) => { for (const one of keys) await page.keyboard.press(one) }
const NOTES = PLACES.filter(({ name }) => name.startsWith('a note'))
for (const [what, begins, how, does, is] of [
  ['what was taken back stays away', 'Hello', { any: 1, slow: 500 }, async (page) => { await page.keyboard.type('x'); await presses(page, 'Backspace') }, 'Hello'],
  ['a new line that is taken back', 'Fi', { any: 1, slow: 700 }, async (page) => { await page.keyboard.type('r'); await presses(page, 'Enter'); await page.keyboard.type('x'); await presses(page, 'Backspace', 'Backspace'); await page.keyboard.type('st') }, 'First'],
  ['it falls on Enter each time', 'First', { enter: 9, slow: 100 }, async (page) => { await presses(page, 'Enter'); await page.keyboard.type('Second line'); await page.waitForTimeout(2_500) }, 'First\nSecond line'],
  ['the caret goes elsewhere', 'One', { any: 1, slow: 1_200 }, async (page) => { await page.keyboard.type(' more'); await presses(page, 'Enter'); await page.keyboard.type('Two'); await presses(page, 'ArrowUp', 'End'); await page.keyboard.type('!') }, 'One more!\nTwo'],
  ['a line is cut in two', 'First Second', { any: 1, slow: 900 }, async (page) => { await page.keyboard.type('!'); await presses(page, 'Home', ...Array(6).fill('ArrowRight'), 'Enter'); await page.keyboard.type('The ') }, 'First \nThe Second!'],
  ['it falls on what it is told of a new line', 'First', { enter: 1, letter: 2, slow: 300 }, async (page) => { await presses(page, 'Enter'); await page.keyboard.type('Second') }, 'First\nSecond'],
  ...(engine === 'chromium' ? [['a phone composes after a new line', 'First', { any: 1, slow: 900 }, async (page: Page) => {
    const cdp = await page.context().newCDPSession(page); await page.keyboard.type(' line'); await presses(page, 'Enter')
    for (let i = 1; i <= 6; i++) await cdp.send('Input.imeSetComposition', { text: 'Second'.slice(0, i), selectionStart: i, selectionEnd: i })
    await cdp.send('Input.insertText', { text: 'Second' })
  }, 'First line\nSecond'] as const] : []),
] as [string, string, object, (page: Page) => Promise<void>, string][]) each(`lines: ${what}`, async (page, place) => {
  await page.keyboard.type(begins); await ruins(page, how); await does(page); await settled(page)
  await judge(page, `lines: ${what}, ${place.name}`, is, await stands(page))
}, NOTES)
// What stands in a text and is no letter: a line across it, and a name that leads somewhere. Held against what the server has afterwards.
const KIM = '[[record:person:0a0b0c0d-0000-4000-8003-000000000001:Kim Lund]]', WITH = `Call ${KIM} on Friday\n\n---\n\nLast`
for (const [what, does, is] of [
  ['nobody writes', async (page) => { await ruins(page, { any: 1 }); await page.evaluate(() => dispatchEvent(new Event('focus'))); await page.waitForFunction(() => (globalThis as any).ruin.fell === 1) }, WITH],
  ['somebody writes on both sides of a name', async (page) => { await ruins(page, { any: 1, slow: 900 }); await page.keyboard.type('Do '); await presses(page, 'End'); await page.keyboard.type(' at 9') }, `Do ${WITH.replace('Friday', 'Friday at 9')}`],
  ['a line is cut before a name', async (page) => { for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight'); await ruins(page, { any: 1, slow: 900 }); await page.keyboard.type('up '); await presses(page, 'Enter'); await page.keyboard.type('our ') }, `Call up\n\nour ${WITH.slice(5)}`],
] as [string, (page: Page) => Promise<void>, string][]) each(`things: ${what}`, async (page) => {
  const its = crypto.randomUUID(), does_ = async (step: object) => (await page.context().request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [step] } })).json()
  await does_({ do: 'change', with: { changes: [{ kind: 'note', id: its, make: true, set: { body: WITH } }] } })
  await page.goto(`${at}/note/${its}?full=yes`); await text(page, 'Text').waitFor(); await text(page, 'Text').getByText('Friday').waitFor()
  const read = async () => ((await does_({ do: 'find', with: { kind: 'note', fields: ['body'], where: { field: 'id', is: its } } })).answers[0].rows[0].body as string).split('\n').map((one) => one.trimEnd()).join('\n').trim(), was = await read()
  await page.locator('[data-line]').first().click({ position: { x: 2, y: 8 } }); await presses(page, 'Home'); await does(page); await settled(page)
  for (let i = 0; i < 40 && (await read()) !== is; i++) await page.waitForTimeout(250)
  await page.waitForTimeout(2_000)
  const now = await read()
  said.push(`things: ${what}: ${now === is ? 'the server has it as it is to be' : `${JSON.stringify(now)} and not ${JSON.stringify(is)}, from ${JSON.stringify(was)}`}`); if (now === is) good++; else bad.push(`things: ${what}`)
}, PLACES.filter(({ name }) => name === 'a note that saves itself'))
each('falls again and again', async (page, place) => {
  const doing = (async () => { for (let i = 0; i < 3; i++) { await page.waitForTimeout(60 + i * 90); await ruins(page, { any: 1, slow: i % 2 ? 120 : 0 }) } })()
  let all = ''
  for (let i = 0; i < 4; i++) { all += LETTERS; await page.keyboard.type(LETTERS) }
  await doing; await settled(page)
  await judge(page, `falls again and again, ${place.name}`, all, await stands(page))
})
if (engine === 'chromium') for (const falls of [true, false]) each(falls ? 'composed while it falls' : 'composed', async (page, place) => {
  // As a keyboard of a phone and one for Chinese do: the word is in the page before it is said, and each letter makes it another.
  const cdp = await page.context().newCDPSession(page), composes = async (word: string) => { for (let i = 1; i <= word.length; i++) await cdp.send('Input.imeSetComposition', { text: word.slice(0, i), selectionStart: i, selectionEnd: i }); await cdp.send('Input.insertText', { text: word }) }
  await page.keyboard.type('Ring '); if (falls) await ruins(page, { any: 1, slow: 100 })
  for (const word of ['Åsa ', 'om ', 'nyckeln ', 'till ', 'källaren']) await composes(word)
  await settled(page)
  await judge(page, `${falls ? 'composed while it falls' : 'composed'}, ${place.name}`, 'Ring Åsa om nyckeln till källaren', await stands(page))
})

const next = async () => { for (let one = all.shift(); one; one = all.shift()) await one() }
await Promise.all(Array.from({ length: Number(process.env.KEPT_BESIDE ?? 4) }, next))
await browser.close()
console.log(`${engine}: ${good} held, ${bad.length} did not, ${told_of} reports of a fall\n${said.join('\n')}${bad.length ? `\n\ndid not hold:\n${bad.map((one) => `kept — ${one}`).join('\n')}` : ''}`)
process.exit(bad.length ? 1 : 0)
