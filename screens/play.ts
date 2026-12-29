#!/usr/bin/env bun
// Plays through the screens that `dev.ts` has standing, as people do, and says what did not go as it should: `./start company -- screens/play.ts`, about a minute.
import { by_hand } from '../stand/day/scope.ts'
import { AsyncLocalStorage } from 'node:async_hooks'
import { existsSync, readFileSync } from 'node:fs'
import { at, colleague, crowd, ends_by, engine, pictures, starts, wrote, type How, type Locator, type Page } from './stage.ts'

const bad: string[] = []
// A part can have two colleagues looking at different pages. Keep their evidence together, also when a wait to open one of them fails.
type Trial = { name: string; pages: Set<Page>; saving?: Promise<void> }
const current = new AsyncLocalStorage<Trial>()
type Call = { asked: string; answer?: string }
const calls = new WeakMap<Page, Call[]>()
const seen = (page: Page) => {
  const part = current.getStore()!
  part.pages.add(page)
  const last: Call[] = []
  calls.set(page, last)
  page.on('close', () => part.pages.delete(page))
  // Safari forgets then to say that a box has grown, and a menu stood outside the window for that. It comes as an error or in the console, and in each page that a play opens.
  const forgot = (words: string) => { if (words.includes('ResizeObserver loop')) failed(`a box has grown and Safari does not say so, at ${page.url()}: ${words.slice(0, 120)}`, part) }
  page.on('pageerror', (one) => forgot(one.message)); page.on('console', (one) => forgot(one.text()))
  page.on('request', (request) => {
    if (!request.url().endsWith('/do')) return
    const call: Call = { asked: request.postData()?.slice(0, 230) ?? '/do' }
    last.push(call)
    if (last.length > 6) last.shift()
    void request.response().then(async (reply) => {
      if (!reply) { call.answer = request.failure()?.errorText ?? 'cut off'; return }
      call.answer = String(reply.status())
      call.answer += ' ' + (await reply.text()).slice(0, 180)
    }).catch(() => {})
  })
  return page
}
const failed = (what: string, part = current.getStore()!) => {
  bad.push(`${part.name} — ${what}`)
  if (part.saving) return
  const stamp = `${part.name}-${process.pid}-${Date.now()}`
  part.saving = Promise.all([...part.pages].map(async (page, i) => {
    const file = `play-${stamp}-${i + 1}.png`, address = page.url()
    const picture = await page.screenshot({ path: `${pictures}/${file}`, timeout: 5000 }).then(() => `.look/${file}`, (e) => e.message.split('\n')[0])
    console.error(`${part.name} — ${what}\n${address}  ${picture}\n${calls.get(page)!.map((one) => `${one.asked} → ${one.answer ?? 'waiting'}`).join('\n')}`)
  })).then(() => { part.saving = undefined })
}
const close = async (mine: ReturnType<Page['context']>) => {
  await current.getStore()!.saving
  await mine.close()
}
let good = 0
const is = (what: string, holds: unknown) => { if (holds) good++; else failed(what) }
// A whole play now has several turns. Each step still has its own deadline.
ends_by(engine === 'chromium' ? 150 : 240, () => bad.join('\n'))
const browser = await starts()

/** What goes wrong in the page fails the part. WebKit says the last of a request that was cut off because the page was loaded anew. */
const errs = (page: Page, where: string) => {
  const part = current.getStore()!
  page.on('pageerror', (one) => { if (!/due to access control checks|ResizeObserver loop/.test(one.message)) failed(`${where}: ${one.message} ${one.stack?.split('\n').slice(1, 12).join(' < ') ?? ''}`, part) })
}
const opens = async (address: string, how: How = {}) => {
  const mine = await colleague(browser, how)
  const page = seen(await mine.newPage())
  page.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
  const part = current.getStore()!
  errs(page, `error in ${address}`)
  // Nothing that is written here is about something that is not there. An id that has been broken on its way is. Only of somebody who has been erased it is the answer that says so.
  page.on('response', async (one) => { if (one.url().endsWith('/do') && one.status() === 404 && !one.request().postData()?.includes('"person.all"')) failed(`404 for ${one.request().postData()?.slice(0, 300)}`, part) })
  await page.goto(at + address)
  // The first page of a company that has just begun can take its time on a busy machine.
  await page.waitForSelector(address === '/parts' ? 'h2' : address === '/today' ? '.today-row' : address.startsWith('/settings') ? 'h1' : '[role=row][tabindex]', { timeout: 20_000 })
  return page
}
const heads = (page: Page) => page.$$eval('[role=columnheader] button', (all) => all.map((one) => one.textContent))
const rows = (page: Page) => page.$$eval('[role=row][tabindex]', (all) => all.map((one) => one.querySelector('a')!.lastElementChild!.textContent))
const tells = async (page: Page, what: string, does: () => Promise<unknown>) => {
  try { await does() }
  catch (e) { failed(`${what} — ${(e as Error).message.split('\n').slice(0, 5).join(' ')} at ${page.url()}`) }
  finally { await current.getStore()!.saving }
}
// Resize, scroll and popover events can be delivered in the next frame.
const painted = (page: Page) => page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))))
const gone = (page: Page, selector: string) => page.locator(selector).first().waitFor({ state: 'detached' })
/** A press where nothing is. */
const aside_of = (page: Page) => page.locator('header').click({ position: { x: 330, y: 26 } })
const middle = async (page: Page, on: string) => { const box = (await page.locator(on).first().boundingBox())!; return { left: box.x, x: box.x + box.width / 2, y: box.y + box.height / 2 } }

/** A field of the company that is open: what stands there, and the same with something else written in it. */
const value = (page: Page, name: string) => page.locator('aside, .head-of').getByRole('button', { name: new RegExp(`^${name}(:|$)`) })
const holds = async (page: Page, name: string) => (await value(page, name).getAttribute('aria-label'))!.replace(`${name}: `, '')
const written = async (page: Page, name: string, text: string) => { await value(page, name).click(); await page.getByRole('textbox', { name, exact: true }).fill(text) }

/** What axe finds, with the rules of WCAG 2.2 AA. */
const shelf = `${process.env.XDG_CACHE_HOME ?? `${process.env.HOME}/.cache`}/scope-axe/4.10.3`
if (!existsSync(`${shelf}/node_modules/axe-core/axe.min.js`)) await Bun.$`mkdir -p ${shelf} && cd ${shelf} && bun add --silent axe-core@4.10.3`
const axe = readFileSync(`${shelf}/node_modules/axe-core/axe.min.js`, 'utf8')
const still = (page: Page) => page.evaluate(() => Promise.allSettled(document.getAnimations().filter((one) => one.effect?.getComputedTiming().iterations !== Infinity).map((one) => one.finished)).then(() => undefined))
const reads = async (page: Page, where: string) => {
  await still(page)
  await page.evaluate(axe)
  const found = await page.evaluate(async () => ((await (globalThis as any).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations as { id: string; nodes: { html: string; failureSummary: string }[] }[]).map((one) => `${one.id} ×${one.nodes.length}: ${one.nodes[0]!.html.slice(0, 140)} ${one.nodes[0]!.failureSummary.split('\n')[1] ?? ''}`))
  for (const one of found) failed(`axe, ${where}: ${one}`)
  if (!found.length) good++
  // A table and a board go on to the side by themselves. All else that can be pressed is in the window.
  const outside = await page.evaluate(() => [...document.querySelectorAll('button,a[href],input,textarea')].filter((one) => { const { left, right, width, height } = one.getBoundingClientRect(); return width && height && (right > innerWidth + 1 || left < -1) && getComputedStyle(one).visibility !== 'hidden' && !one.closest('[role=grid],[data-zone],[data-scroll-keys],[aria-hidden=true],.said') }).map((one) => `${one.getAttribute('aria-label') ?? one.textContent} at ${Math.round(one.getBoundingClientRect().right)}`))
  is(`nothing to press is outside the window, ${where} (${outside.slice(0, 4).join(', ')})`, !outside.length)
}

/** A time that is set on another day is the one that the clock shows then, wherever the browser stands. The server says which moment it became. */
const clocks = async () => {
  await Promise.all(['Europe/Stockholm', 'America/New_York'].map(async (zone) => {
    const mine = await colleague(browser, { zone }), page = seen(await mine.newPage())
    page.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
    const does = async (name: string, input: object) => { const said = await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } }); if (!said.ok()) throw new Error(await said.text()); return (await said.json()).answers[0] }
    const id = crypto.randomUUID()
    await tells(page, `a time in ${zone}`, async () => {
      await does('change', { changes: [{ kind: 'task', id, make: true, set: { title: `Clock ${zone}` } }] })
      await page.goto(`${at}/task/${id}?view=all`)
      await page.locator('aside').getByRole('link', { name: 'Details' }).click({ timeout: 20_000 }); await page.locator('aside').getByRole('button', { name: 'All fields' }).click()
      const due = value(page, 'Due date'), year = new Date().getUTCFullYear() + 1
      await due.focus()
      const pasted = `${year}-04-08`
      await due.evaluate((el, text) => {
        const data = new DataTransfer()
        data.setData('text/plain', text)
        // Firefox gives an event that a script has made a clipboard of its own, which is empty.
        el.dispatchEvent(Object.defineProperty(new ClipboardEvent('paste', { bubbles: true, cancelable: true }), 'clipboardData', { value: data }))
      }, pasted)
      const day = page.getByRole('textbox', { name: /^A day/ })
      await day.waitFor()
      await page.keyboard.press('Shift+Tab')
      await painted(page)
      is('a pasted day stays until a decision', await day.isVisible() && await day.inputValue() === pasted)
      await page.locator('[popover=auto]:popover-open').getByRole('button', { name: 'Cancel' }).click()
      await day.waitFor({ state: 'hidden' })
      await due.click()
      const time = page.getByRole('textbox', { name: /^Time/ })
      const save = page.locator('[popover=auto]:popover-open').getByRole('button', { name: 'Save', exact: true })
      await save.focus(); await page.keyboard.press('Tab')
      await painted(page)
      is('Tab stays in a calendar with a time', await time.evaluate((el) => el.closest('[popover=auto]')!.contains(document.activeElement)))
      await page.locator('[popover=auto]:popover-open [role=gridcell][aria-selected=false]').nth(14).click()
      await save.focus(); await page.keyboard.press('Tab')
      await painted(page)
      is('a day picked without typing stays after Tab', await time.isVisible())
      await page.keyboard.press('Escape')
      await time.waitFor({ state: 'hidden' })
      for (const [day, moment] of [[`${year}-04-08`, '07:00'], [`${year}-11-08`, '08:00'], [`${year}-01-18`, '08:00']]) {
        await due.click(); await page.getByRole('textbox', { name: /^A day/ }).fill(day!); await page.keyboard.press('Enter')
        await page.getByRole('textbox', { name: /^Time/ }).fill('09:00')
        await Promise.all([
          page.waitForResponse((response) => response.url().endsWith('/do') && !!response.request().postData()?.includes('"due":') && !!response.request().postData()?.includes(id)),
          page.getByRole('button', { name: 'Save', exact: true }).click(),
        ])
        const { rows } = await does('find', { kind: 'task', fields: ['due'], where: { field: 'id', is: id } })
        is(`nine on ${day} is nine there (${rows[0].due}, seen from ${zone})`, rows[0].due?.startsWith(`${day}T${moment}`))
        await due.click(); const shows = await page.getByRole('textbox', { name: /^Time/ }).inputValue(); await page.keyboard.press('Escape')
        is(`and is shown as that (${shows}, seen from ${zone})`, shows === '09:00')
      }
    })
    await does('change', { changes: [{ kind: 'task', id, trash: true }] })
    await close(mine)
  }))
}

const finding = async (page: Page, selector: string, name: string) => {
  const list = await page.waitForSelector(selector), find = page.getByRole('textbox', { name, exact: true })
  const before = await list.evaluate((node) => { node.scrollTop = 320; return node.scrollTop })
  await painted(page)
  // Where there is little room it is a sign that opens when somebody comes to it.
  await find.focus(); await page.keyboard.type('a'); await page.waitForURL(/words=a/); await painted(page)
  is(`${name} begins with the first hit in the same list`, await list.evaluate((node) => node.isConnected && node.scrollTop === 0 && node.scrollHeight > node.clientHeight))
  await find.fill('no such task'); await page.waitForURL(/words=no/)
  await find.clear(); await painted(page)
  is(`clearing ${name} gives the old place back`, before > 0 && await list.evaluate((node) => node.isConnected && node.scrollTop) === before)
}

/** The lists that mail to many goes to: who is on one, what somebody has said, and several people at once. */
const people_lists = async () => {
  const mine = await colleague(browser, { as: 'marketer', width: 950 }), [list, other, view] = Array.from({ length: 3 }, () => crypto.randomUUID()), mark = `${Date.now() % 100_000}`, lists: string[] = []
  const does = async (what: string, input: object) => { const said = await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: what, with: input }] } }); if (!said.ok()) throw new Error(await said.text()); return (await said.json()).answers[0] }
  const person = { id: crypto.randomUUID(), email: `play-${mark}@trial.example` }, some = Array.from({ length: 2 }, () => crypto.randomUUID())
  await does('change', { changes: [{ kind: 'list', id: list, make: true, set: { name: `Play ${mark}` } }, { kind: 'list', id: other, make: true, set: { name: `Other ${mark}` } },
    { kind: 'person', id: person.id, make: true, set: { given: 'Playa', family: mark, email: person.email } }, ...some.map((id, i) => ({ kind: 'person', id, make: true, set: { given: `Some${i}`, family: mark } })),
    { kind: 'listed', id: crypto.randomUUID(), make: true, set: { list, person: person.id } }, ...some.map((id) => ({ kind: 'listed', id: crypto.randomUUID(), make: true, set: { list: other, person: id } }))] })
  const page = seen(await mine.newPage())
  page.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
  await tells(page, 'a list of people', async () => {
    await page.goto(`${at}/lists/${list}`); await page.getByRole('group', { name: /^Newsletter: \d+ of 1$/ }).waitFor()
    await page.getByRole('button', { name: 'Add from another list' }).click(); await page.getByRole('combobox').fill(`Other ${mark}`); await page.getByRole('option', { name: `Other ${mark}` }).click()
    await page.getByRole('group', { name: /^Newsletter: \d+ of 3$/ }).waitFor(); good++
    await page.getByRole('button', { name: `Remove Some0 ${mark}` }).click(); await page.getByRole('group', { name: /^Newsletter: \d+ of 2$/ }).waitFor(); good++
    await reads(page, 'a list of people')
    // From a view, and by hand again, with those who were picked still there.
    await does('change', { changes: [{ kind: 'view', id: view, make: true, set: { name: `View ${mark}`, looks: 'table', ask: { kind: 'person', where: { field: 'family', is: mark } } } }] })
    await page.reload(); await page.getByRole('group', { name: /^Newsletter: \d+ of 2$/ }).waitFor()
    await page.getByRole('button', { name: 'Picked by hand' }).click(); await page.getByRole('option', { name: `View ${mark}` }).click(); await page.getByRole('group', { name: /^Newsletter: \d+ of 3$/ }).waitFor()
    is('nobody is taken off by hand from a list that follows a view', !(await page.getByRole('button', { name: /^Remove Some/ }).count()))
    await page.getByRole('button', { name: `From View ${mark}` }).click(); await page.getByRole('option', { name: 'Picked by hand' }).click(); await page.getByRole('group', { name: /^Newsletter: \d+ of 2$/ }).waitFor(); good++
    // Somebody throws the view away that it goes by, and it is given other people here.
    await page.getByRole('button', { name: 'Picked by hand' }).click(); await page.getByRole('option', { name: `View ${mark}` }).click(); await page.getByRole('group', { name: /^Newsletter: \d+ of 3$/ }).waitFor()
    await does('change', { changes: [{ kind: 'view', id: view, trash: true }] }); await page.reload()
    await page.getByRole('button', { name: 'A view closed to you' }).click(); await page.getByRole('option', { name: 'Picked by hand' }).click(); await page.getByRole('group', { name: /^Newsletter: \d+ of 2$/ }).waitFor(); good++
  })
  await tells(page, 'what somebody has said', async () => {
    await page.goto(`${at}/people/${person.id}?full=yes`); const said = page.getByRole('region', { name: 'Mailings to them' }); await said.waitFor()
    await said.getByRole('button', { name: 'Not asked' }).click(); await page.getByRole('button', { name: 'They say yes' }).click(); await page.getByRole('textbox', { name: 'Source' }).fill('A play')
    await reads(page, 'writing down a yes'); await page.getByRole('button', { name: 'Write it down' }).click()
    await said.getByRole('button', { name: /^Yes, / }).click(); await said.getByText('A play').waitFor({ timeout: 15_000 }); good++; await said.getByRole('button', { name: /^Yes, / }).click()
    // One press, which goes with whoever leaves before the notice has.
    const fair = crypto.randomUUID(); await does('change', { changes: [{ kind: 'person', id: fair, make: true, set: { given: 'Fair', family: `Quick ${mark}`, email: `fair${mark}@quick.example.test` } }] })
    await page.goto(`${at}/people/${fair}?full=yes`); await said.getByRole('button', { name: 'Yes', exact: true }).click(); await said.getByRole('button', { name: /^Yes, / }).waitFor()
    await page.getByRole('button', { name: 'Undo' }).last().click(); await said.getByRole('button', { name: 'Not asked' }).waitFor(); is('a yes that was taken back was never written', (await does('consent.holds', { person: fair })).newsletters === null)
    await said.getByRole('button', { name: 'No', exact: true }).click(); await said.getByRole('button', { name: /^No, / }).waitFor(); await page.reload(); await said.getByRole('button', { name: /^No, / }).waitFor()
    is('and a no is written though the page was left at once', (await does('consent.holds', { person: fair })).newsletters === 'no')
    await page.goto(`${at}/people/${person.id}?full=yes`)
    await said.getByRole('button', { name: 'Stop mailings' }).click(); await page.getByRole('textbox', { name: 'Stop mailings' }).fill('Only trying'); await page.keyboard.press('Enter')
    await said.getByText(/^Mailings stopped .*Only trying$/).waitFor(); good++
    await page.getByRole('button', { name: 'Undo' }).last().click(); await said.getByRole('button', { name: 'Stop mailings' }).waitFor(); good++
  })
  await tells(page, 'several people at once', async () => {
    await page.goto(`${at}/people?view=all&only=${encodeURIComponent(JSON.stringify([{ field: 'family', is: mark }]))}`); const rows_ = page.locator('[role=row][tabindex]'); await rows_.nth(2).waitFor()
    await page.getByRole('button', { name: 'Add all 3 to a mailing list' }).click(); await page.getByRole('combobox').fill(`New list ${mark}`); await page.getByRole('option', { name: `New: New list ${mark}` }).click()
    await page.getByText('3 added to the list.').waitFor()
    const fresh = (await does('find', { kind: 'list', fields: ['people'], where: { field: 'name', is: `New list ${mark}` } })).rows[0]; lists.push(fresh.id)
    is('all that a list shows are put on a new list', fresh.people.count === 3)
    for (const n of [0, 1]) await rows_.nth(n).click({ modifiers: ['ControlOrMeta'], position: { x: 300, y: 18 } })
    const bar = page.getByRole('toolbar', { name: 'Picked' }); await bar.getByRole('button', { name: 'Stop mailings' }).click(); await page.getByRole('textbox', { name: 'Stop mailings' }).fill('Only trying'); await page.keyboard.press('Enter')
    await page.getByText('2 people get no more mailings.').waitFor()
    is('mailings are stopped to those who are picked and to nobody else', (await does('find', { kind: 'person', fields: ['blocked_at'], where: { all: [{ field: 'family', is: mark }, { field: 'blocked_at', empty: false }] } })).rows.length === 2)
    // The same press for companies, by somebody who may change these, and one press takes it back.
    const seller = await colleague(browser, { as: 'seller', width: 950 }), theirs = seen(await seller.newPage()); theirs.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
    const stopped = async () => (await does('find', { kind: 'company', fields: ['blocked_at'], where: { field: 'blocked_at', empty: false } })).rows.length, before = await stopped()
    await theirs.goto(`${at}/customers?view=all`); const firms = theirs.locator('[role=row][tabindex]'); await firms.nth(2).waitFor()
    for (const n of [0, 1]) await firms.nth(n).click({ modifiers: ['ControlOrMeta'], position: { x: 540, y: 18 } })
    await theirs.getByRole('toolbar', { name: 'Picked' }).getByRole('button', { name: 'Stop mailings' }).click(); await theirs.getByRole('textbox', { name: 'Reason' }).fill('Only trying'); await theirs.getByRole('dialog').getByRole('button', { name: 'Stop mailings' }).click()
    await theirs.getByText('2 companies get no more mailings.').waitFor(); const during = await stopped()
    await theirs.getByRole('button', { name: 'Undo' }).last().click(); for (let n = 0; n < 20 && await stopped() !== before; n++) await theirs.waitForTimeout(200)
    is('mailings are stopped to companies that are picked, and one press takes it back', during === before + 2 && await stopped() === before)
    // One with others below it takes these along, at any depth, and the same press gives all of them back.
    const [top, middle, leaf] = Array.from({ length: 3 }, () => crypto.randomUUID())
    await does('change', { changes: [{ kind: 'company', id: top, make: true, set: { name: `Top ${mark}` } }, { kind: 'company', id: middle, make: true, set: { name: `Middle ${mark}`, parent: top } }, { kind: 'company', id: leaf, make: true, set: { name: `Leaf ${mark}`, parent: middle } }] })
    const covered = async () => ((await does('find', { kind: 'company', fields: ['blocked_at_company'], where: { field: 'id', is: [middle, leaf] } })).rows as { blocked_at_company: string | null }[]).filter((one) => one.blocked_at_company).length
    await theirs.goto(`${at}/customers/${top}?full=yes`); await theirs.getByRole('button', { name: 'More', exact: true }).first().click(); await theirs.getByRole('menuitem', { name: 'Stop mailings' }).click()
    await theirs.getByText(`Stop mailings to Top ${mark} and 2 below it?`).waitFor(); await reads(theirs, 'stopping mailings to a company'); await theirs.getByRole('dialog').getByRole('button', { name: 'Stop mailings' }).click()
    await theirs.getByText('They get no more mailings.').waitFor(); const along = await covered()
    await theirs.getByRole('button', { name: 'Undo' }).last().click(); for (let n = 0; n < 20 && await covered(); n++) await theirs.waitForTimeout(200)
    is('those below a company go along, and come back with it', along === 2 && await covered() === 0)
    await does('change', { changes: [leaf, middle, top].map((id) => ({ kind: 'company', id, trash: true })) })
    await seller.close()
  })
  await does('change', { changes: [...[list, other, ...lists].map((id) => ({ kind: 'list', id, trash: true })), ...[person.id, ...some].map((id) => ({ kind: 'person', id, trash: true }))] })
  await mine.close()
}

/** Mail to many: the list, and a mail with who gets it. Sending is pressed through by `mailed.ts`, which counts the letters. */
const mailings = async () => {
  const mine = await colleague(browser, { as: 'marketer', width: 950 }), [draft, list, design] = Array.from({ length: 3 }, () => crypto.randomUUID()), mark = `${Date.now() % 100_000}`, name = `Play ${mark}`
  const does = async (what: string, input: object) => { const said = await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: what, with: input }] } }); if (!said.ok()) throw new Error(await said.text()); return (await said.json()).answers[0] }
  const audience = name.padEnd(80, 'W')
  const person = { id: crypto.randomUUID(), email: `play-${mark}@trial.example` }
  const footer = { id: 'footer', cols: [{ id: 'footer-col', share: 1, parts: [{ id: 'footer-text', type: 'footer', align: 'center', size: 12 }] }] }
  await does('change', { changes: [{ kind: 'list', id: list, make: true, set: { name: audience } },
    { kind: 'person', id: person.id, make: true, set: { given: 'Playa', family: mark, email: person.email } },
    { kind: 'listed', id: crypto.randomUUID(), make: true, set: { list, person: person.id } },
    { kind: 'design', id: design, make: true, set: { name: `Design ${mark}`, content: { page: {}, footer, starter: [{ id: 'one', cols: [{ id: 'two', share: 1, parts: [{ id: 'three', type: 'spacer', h: 20 }] }] }] } } },
    { kind: 'draft', id: draft, make: true, set: { name, list, ground: 'newsletter', content: { subject: name, preheader: '', sections: [] } } }] })
  const page = seen(await mine.newPage())
  page.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
  const made: string[] = [], open = () => new URL(page.url()).pathname.split('/')[2]!
  await tells(page, 'mail to many', async () => {
    await page.goto(`${at}/mailings`); await page.getByRole('link', { name, exact: true }).waitFor()
    await reads(page, 'the list of mailings')
    await page.getByRole('link', { name, exact: true }).click(); await page.getByRole('radio', { name: /Newsletter/ }).waitFor()
    is('a mail says how many each kind of mailing reaches', (await page.getByRole('radio').count()) === 2 && (await page.getByRole('radio', { checked: true }).innerText()).includes('Newsletter'))
    await page.getByRole('button', { name: /get it, \d+ do not$/ }).click(); await page.getByRole('button', { name: /No consent/ }).click()
    is('and names those who are left out', (await page.getByRole('group', { name: 'Left out' }).locator('a[href^="/people/"]').count()) === 1)
    await page.setViewportSize({ width: 320, height: 256 })
    const recipient = page.getByRole('button', { name: audience, exact: true })
    await recipient.waitFor()
    is('a long list name fits the envelope and can be read in full', await recipient.evaluate((el, text) => {
      const box = el.getBoundingClientRect()
      return box.left >= 0 && box.right <= innerWidth && box.width >= 24 && el.getAttribute('data-hint') === text
    }, audience))
    await page.setViewportSize({ width: 950, height: 900 })
    await reads(page, 'a mail to many')
    // Its subject where it stands, and all else of it where letters are written, and back.
    await page.getByRole('button', { name: 'Edit subject' }).click(); await page.getByRole('textbox', { name: 'Edit subject' }).fill(`Subject ${mark}`); await page.keyboard.press('Enter'); await page.getByText('The subject is saved.').waitFor()
    const { content } = (await does('find', { kind: 'draft', fields: ['content'], where: { field: 'id', is: draft } })).rows[0]
    is('a subject is changed where it stands, and nothing else of the letter', content.subject === `Subject ${mark}` && content.sections.length === 0 && content.preheader === '')
    await page.getByRole('link', { name: 'Edit letter' }).click(); await page.waitForURL(/designer\/./); await page.getByRole('button', { name: 'The mailing' }).click(); await page.waitForURL(/mailings\/./); await page.getByRole('radio', { name: /Newsletter/ }).waitFor(); good++
    await page.getByRole('button', { name: 'More', exact: true }).click(); await page.getByRole('menuitem', { name: 'Make a copy' }).click(); await page.getByRole('button', { name: `Name: Copy of ${name}` }).waitFor(); made.push(open())
    await page.getByRole('radio', { name: /Newsletter/ }).waitFor()
    is('a copy goes to the same list', (await does('find', { kind: 'draft', fields: ['list', 'ground'], where: { field: 'id', is: made[0] } })).rows[0]?.list?.id === list)
    await page.setViewportSize({ width: 390, height: 844 }); await page.locator('.mailing-name').waitFor()
    is('nothing of it stands beyond the edge of a phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('header button')].every((one) => one.getBoundingClientRect().right <= innerWidth)))
    await reads(page, 'a mail to many on a phone'); await page.setViewportSize({ width: 950, height: 900 })
    await page.getByRole('button', { name: 'Mailings', exact: true }).click(); await page.waitForURL(/mailings$/)
    await page.getByRole('button', { name: 'New mailing' }).click(); await page.getByRole('option', { name: `Design ${mark}` }).click(); await page.waitForURL(/designer\/./); made.push(open())
    const subject = page.getByRole('textbox', { name: 'Subject', exact: true }); await subject.waitFor(); await page.waitForFunction(() => document.activeElement?.matches('input')); await page.keyboard.type(`New ${mark}`); await page.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor()
    const begun = (await does('find', { kind: 'draft', fields: ['name', 'content', 'design'], where: { field: 'id', is: made[1] } })).rows[0]
    is(`a new mail follows its design, begins with what that begins with, and is called by its subject (${begun?.name})`, begun?.name === `New ${mark}` && begun.design?.id === design && begun.content.sections[0]?.cols[0].parts[0].h === 20 && begun.content.sections[0].id !== 'one')
  })
  await does('change', { changes: [...[draft, ...made].map((id) => ({ kind: 'draft', id, trash: true })), { kind: 'list', id: list, trash: true }, { kind: 'person', id: person.id, trash: true }, { kind: 'design', id: design, trash: true }] })
  await mine.close()
}

const today = async () => {
  const page = await opens('/today')
  await tells(page, 'J when nothing has the keyboard', async () => {
    await page.keyboard.press('j')
    const next = page.locator('aside .today-heading')
    await next.waitFor()
    const first = page.url()
    is('the list already shows what comes next', await page.locator('.today-next').count() === 0)
    await next.click()
    const queue = page.locator('.today-waiting')
    await queue.evaluate(list => { list.scrollTop = list.scrollHeight })
    await page.keyboard.press('j')
    await page.waitForURL((at) => at.href !== first)
    is('a click in plain text leaves J with the page', new URL(page.url()).pathname.startsWith('/today/'))
    is('the queue follows J while the reader keeps focus', await queue.evaluate(list => {
      const shown = list.getBoundingClientRect(), selected = list.querySelector('[aria-current=true]')?.getBoundingClientRect()
      return !!selected && selected.top >= shown.top - 1 && selected.bottom <= shown.bottom + 1 && !!document.activeElement?.matches('.today-heading')
    }))
  })
  await tells(page, 'the first letter in a value', async () => {
    await page.goto(at + '/today')
    await page.locator('.today-task .today-old-name').first().click()
    const task = value(page, 'Assignee')
    await task.waitFor()
    const here = page.url()
    await task.focus()
    await page.keyboard.type('j')
    const picker = page.getByRole('combobox')
    is('the assignee receives j', await picker.inputValue() === 'j' && page.url() === here)
    // The next key may already be waiting when Escape gives focus back.
    await picker.evaluate((input) => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true }))
    })
    is('the assignee receives k even before the browser reports the close', await picker.inputValue() === 'k' && page.url() === here)
    await page.keyboard.press('Escape')
  })
  await tells(page, 'finding something in Today', async () => {
    await page.goto(at + '/today')
    await page.waitForSelector('.today-row')
    await finding(page, '.today-waiting', 'Search')
  })
  await close(page.context())
}

const twice = async () => {
  for (const touch of engine === 'chromium' ? [false, true] : [false]) {
    const page = await opens('/today', { touch })
    await tells(page, touch ? 'two taps on Done' : 'a double click on Done', async () => {
      await page.locator('.today-task .today-old-name').first().click()
      const done = page.getByRole('button', { name: 'Done', exact: true })
      await done.waitFor()
      // The DOM can already show the next task while Playwright still reports the old URL.
      const first = await page.evaluate(() => location.href)
      const id = decodeURIComponent(new URL(first).pathname).split('task:')[1]
      await page.keyboard.press('j')
      await page.waitForURL((at) => at.href !== first)
      await done.waitFor()
      const next = page.url()
      await page.keyboard.press('k')
      await page.waitForURL(first)
      await done.waitFor()
      // Count the writes too. Leave both tasks as they were, even on failure.
      const tried: string[] = []
      await page.route('**/do', (route) => {
        const { steps } = route.request().postDataJSON()
        for (const step of steps) if (step.do === 'change') {
          for (const change of step.with.changes) tried.push(change.id)
          return route.fulfill({ status: 409, json: { sentence: 'Only trying it.' } })
        }
        return route.continue()
      })
      const box = (await done.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2
      if (touch) { await page.touchscreen.tap(x, y); await page.touchscreen.tap(x, y) }
      else await page.mouse.dblclick(x, y)
      await page.waitForURL(next)
      await page.getByText('Only trying it.', { exact: true }).first().waitFor()
      is('only the first task was finished', tried.length === 1 && tried[0] === id && await page.evaluate(() => location.href) === next)
    })
    await close(page.context())
  }
}

const conversations = async () => {
  const mine = await colleague(browser, { width: 390, as: 'admin' }), page = seen(await mine.newPage())
  page.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
  const id = crypto.randomUUID(), reply = crypto.randomUUID(), atOnce = Promise.withResolvers<void>()
  const mailbox = { id: crypto.randomUUID(), name: 'Sales' }
  const thread = { id, mailbox, who: 'Kim', address: 'kim@example.test', subject: 'A quote', words: 'Weekends?', state: 'unsure', latest: '2026-12-27T09:00:00Z' }
  const letter = crypto.randomUUID(), tried: string[] = []
  let loseAnswer = false, postpone: Promise<void> | undefined
  const from = { name: 'Sara', address: 'seller@example.test' }, to = { name: 'Kim', address: 'kim@example.test' }
  const written = { reply, from, to, also: [], answers_go_to: 'info@example.test', subject: 'Re: A quote', text: 'Yes', html: '', files: [] }
  await page.route('**/do', async (route) => {
    const { steps } = route.request().postDataJSON() as { steps: { do: string; with: { kind?: string } }[] }
    if (steps.some((one) => ['reply.settle', 'letter.settle', 'reply.write'].includes(one.do))) {
      const call = route.request().postDataJSON()
      if (call.preview && postpone) await postpone
      if (call.preview) return route.fulfill({ json: { id: call.id, answers: [steps[0]!.do === 'reply.write' ? { ...written, text: call.steps[0].with.text } : {}], seen: 'reviewed', at: thread.latest } })
      tried.push(route.request().postData()!)
      if (loseAnswer) {
        if (call.until !== '1970-01-01T00:00:00Z') return route.abort()
        return route.fulfill({ json: { id: call.id, answers: [{}], changes: [], later: [] } })
      }
      return route.fulfill({ status: 409, json: { code: 'moved', sentence: 'Only trying it.' } })
    }
    if (steps.some((one) => one.with.kind === 'message')) await atOnce.promise
    const answer = await route.fetch().catch(() => undefined); if (!answer) return
    const said = await answer.json().catch(() => undefined); if (!said) return
    steps.forEach((one, i) => {
      if (one.do === 'screens.sends') said.answers[i].sends = true
      if (one.do === 'reply.senders') said.answers[i].senders = [{ ...from, own: true }]
      if (one.with.kind === 'mailbox') said.answers[i].rows = [{ ...mailbox, address: written.answers_go_to }]
      if (one.with.kind === 'thread') said.answers[i].rows = [thread]
      if (one.with.kind === 'letter') said.answers[i].rows = [{ id: letter, subject: 'Visit', recipient: to.address, goes_by: 'letter.send', state: 'unsure' }]
      if (one.with.kind === 'reply') said.answers[i].rows = thread.state !== 'unsure' ? [] : [{ id: reply, thread: { id }, recipient: 'kim@example.test', state: 'unsure', body: 'Our answer', made_at: thread.latest, handed_at: thread.latest }]
    })
    await route.fulfill({ status: answer.status(), json: said }).catch(() => {})
  })
  const kim = page.getByRole('button', { name: 'Kim, Check before replying' })
  await page.goto(at + '/today?tray=team')
  await tells(page, 'a slow conversation on a phone', async () => {
    await kim.click()
    await page.locator('.panel').waitFor()
    is('a conversation opens with a heading and a way out while fetching', await page.locator('.panel h2:focus').count() && await page.locator('.panel').getByRole('button', { name: 'Close' }).count())
    await page.keyboard.press('Escape')
    await page.locator('.panel').waitFor({ state: 'hidden' })
  })
  atOnce.resolve()
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  // Let the preview come between clicks. Even a very fast answer must not turn a double click into a send.
  const twice = async (ask: string, confirm: string) => {
    const before = tried.length
    const first = button(ask)
    await first.click()
    const second = button(confirm)
    await second.waitFor()
    await second.dispatchEvent('click', { detail: 2 })
    await page.keyboard.press('Enter')
    is(`a double click or another Enter on ${ask} cannot press ${confirm}`, await second.isVisible() && tried.length === before)
  }
  for (const name of ['Kim, Check before replying', 'kim@example.test, Visit']) {
    await tells(page, name, async () => {
      await button(name).press('Enter')
      await twice('It arrived', 'Confirm it arrived')
      const keyboard = button('It didn’t arrive')
      await keyboard.press('Enter')
      await button('Send again').waitFor()
      await page.keyboard.press('Enter')
      is('Enter twice cannot resend', await button('Send again').isVisible())
      await button('It arrived').press('Enter')
      await button('Confirm it arrived').waitFor()
      await twice('It didn’t arrive', 'Send again')
      const before = tried.length
      await button('Send again').press('Enter')
      await page.getByText('Only trying it.').first().waitFor()
      is('a separate confirmation settles it once', tried.length === before + 1)
      await page.goto(at + '/today?tray=team')
    })
  }
  thread.state = 'needs_reply'
  await tells(page, 'a reply', async () => {
    await page.goto(at + '/today?tray=team')
    await button('Kim, A quote').press('Enter')
    const draft = page.getByRole('textbox', { name: 'Write a reply' })
    await page.getByText('Answers go to info@example.test', { exact: true }).waitFor()
    await page.keyboard.press('r')
    is('R puts the keyboard in the reply', await draft.evaluate(el => document.activeElement === el))
    await page.keyboard.type('river')
    is('an r in the reply is a letter', await draft.inputValue() === 'river')
    await draft.fill('Yes')
    const before = tried.length
    await draft.evaluate((node) => {
      // Android commits the word between the tap and the click.
      const field = node as HTMLTextAreaElement
      const send = [...document.querySelectorAll('button')].find((b) => b.innerText.trim() === 'Send')!
      field.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      field.value = 'Yes tomorrow'
      field.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
      send.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
      send.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }))
      field.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'tomorrow' }))
      send.click()
      send.click()
    })
    await page.getByText('Only trying it.').first().waitFor()
    is('two presses include the word committed on the tap and send it once', tried.length === before + 1 && JSON.parse(tried[before]!).steps[0].with.text === 'Yes tomorrow')
  })
  await tells(page, 'a private draft and an interrupted send', async () => {
    const draft = page.getByRole('textbox', { name: 'Write a reply' })
    const signIn = async (as: string) => {
      await mine.request.get(`${process.env.CONTROL}/in?pass=start-${as}&to=/`, { maxRedirects: 0 })
      await page.reload()
      await draft.waitFor()
    }
    await draft.fill('Monday')
    await signIn('colleague')
    is('a second sign-in does not see the first draft', await draft.inputValue() === '')
    await draft.fill('Tuesday')
    await signIn('admin')
    is('the first draft is still there', await draft.inputValue() === 'Monday')
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.innerText.trim() === 'Send' && !b.hasAttribute('aria-disabled')))
    loseAnswer = true
    await button('Send').press('Enter')
    await button('Take it back').waitFor()
    const first = JSON.parse(tried.at(-1)!)
    await signIn('colleague')
    is('the other colleague keeps their own text and cannot cancel', await draft.inputValue() === 'Tuesday' && !await button('Take it back').count())
    const before = tried.length
    await signIn('admin')
    const check = JSON.parse(tried.at(-1)!)
    is('a reload asks once for the receipt without sending', tried.length === before + 1 && check.id === first.id && check.until === '1970-01-01T00:00:00Z' && await draft.inputValue() === '')
  })
  await tells(page, 'leaving while checking and reviewing a letter without a subject', async () => {
    const before = tried.length
    const wait = Promise.withResolvers<void>()
    postpone = wait.promise
    const draft = page.getByRole('textbox', { name: 'Write a reply' })
    try {
      await draft.fill('Monday at noon')
      await page.keyboard.press('ControlOrMeta+Enter')
      await button('Sending…').waitFor()
      is('a pending Send leaves the keyboard in the locked reply', await draft.evaluate((node) => node === document.activeElement && (node as HTMLTextAreaElement).readOnly))
      await page.locator('.panel').getByRole('button', { name: 'Close', exact: true }).click()
      await page.getByText('Not sent. Your draft is still here.').waitFor()
      await button('Back to draft').click()
      is('leaving during the check offers a way back to the same words', await draft.inputValue() === 'Monday at noon')
    } finally { wait.resolve(); postpone = undefined }
    thread.subject = ''
    await page.reload()
    await draft.fill('Monday')
    await button('Review reply').waitFor()
    await page.keyboard.press('ControlOrMeta+Enter')
    await button('Edit').waitFor()
    await page.keyboard.type('jk')
    is('review without a subject leaves the keyboard in the reply and nothing goes', await draft.inputValue() === 'Mondayjk' && tried.length === before)
  })
  await close(mine)
}

const desk = async () => {
  const page = await opens('/customers?view=all')
  is('a file that is let go beside what takes it does not take the place of Scope', await page.evaluate(() => ['nav', 'main', 'body'].every((on) => {
    const data = new DataTransfer(); data.items.add(new File(['x'], 'x.txt', { type: 'text/plain' }))
    return ['dragover', 'drop'].every((what) => !document.querySelector(on)!.dispatchEvent(new DragEvent(what, { dataTransfer: data, bubbles: true, cancelable: true })))
  })))
  await tells(page, 'finding a customer', () => finding(page, '[role=grid]', 'Search'))
  await tells(page, 'an agent', async () => {
    await page.evaluate(() => { (globalThis as any).scope.say({ Filter: { words: 'granlunda' } }) })
    is('an agent says what a hand would, and can read the state', (await rows(page)).every((one) => /Granlunda/.test(one!)) && (await page.evaluate(() => (globalThis as any).scope.state().address)) === '/customers?view=all&words=granlunda')
    await page.goBack()
  })
  await tells(page, 'the filter', async () => {
    await page.locator('[role=row][tabindex]').first().focus()
    for (let n = 0; n < 3; n++) await page.keyboard.press('ArrowRight')
    await page.waitForSelector('[aria-label^="City:"]:focus')
    await page.keyboard.press('/')
    is('slash on a value gives the keyboard to the filter', await page.getByRole('textbox', { name: 'Search' }).evaluate((field) => field === document.activeElement))
    const all = await page.locator('[role=grid]').first().getAttribute('aria-rowcount')
    await page.getByRole('textbox', { name: 'Search' }).pressSequentially('energi ume')
    is('the filter leaves those that have both words', (await rows(page)).every((one) => /Energi/.test(one!)) && (await page.locator('[role=grid]').first().getAttribute('aria-rowcount')) !== all)
    is('the filter stands in the address', new URL(page.url()).searchParams.get('words') === 'energi ume')
    // A letter in the middle of what is written, with the caret where it was.
    await page.keyboard.press('Home'); await page.keyboard.type('x')
    is('the caret stays where somebody writes', (await page.getByRole('textbox', { name: 'Search' }).inputValue()) === 'xenergi ume' && (await page.evaluate(() => (document.activeElement as HTMLInputElement).selectionStart)) === 1)
    await page.goBack()
    is('one step back takes away all of the filter', (await page.getByRole('textbox', { name: 'Search' }).inputValue()) === '' && !new URL(page.url()).searchParams.has('words'))
  })
  await tells(page, 'the columns', async () => {
    await page.getByRole('button', { name: 'City' }).click()
    is('a press on a heading sorts', new URL(page.url()).searchParams.get('sort') === 'city' && (await page.locator('[aria-sort=ascending]').textContent())!.includes('City'))
    const [city, relation] = [await middle(page, 'button:has-text("City")'), await middle(page, 'button:has-text("Type of customer")')]
    await page.mouse.move(city.x, city.y); await page.mouse.down(); await page.mouse.move(city.x - 60, city.y, { steps: 3 }); await page.mouse.move(relation.x - 10, relation.y, { steps: 5 })
    const cell = await page.$eval('[data-rides="company-all city"][role=gridcell]', (one) => getComputedStyle(one).translate)
    is(`the whole column goes along while it is dragged (${cell})`, parseFloat(cell) < -100)
    await page.mouse.up()
    is(`a column is dropped where it is let go (${await heads(page)})`, (await heads(page)).join() === 'Name,City,Type of customer,Last in touch,Owner')
    is('letting go does not sort', new URL(page.url()).searchParams.get('sort') === 'city')
    await page.getByRole('button', { name: 'City' }).focus(); await page.keyboard.press('Alt+ArrowRight')
    is('Alt and an arrow moves it by one', (await heads(page)).join() === 'Name,Type of customer,City,Last in touch,Owner')
    is('and it keeps the keyboard', (await page.evaluate(() => document.activeElement?.textContent)) === 'City')
    const edge = await middle(page, '[role=separator][aria-label="Width of Name"]'), wide = async () => (await page.locator('[role=gridcell]').first().boundingBox())!.width, was = await wide()
    await page.mouse.move(edge.x, edge.y); await page.mouse.down(); await page.mouse.move(edge.x - 80, edge.y, { steps: 4 }); await page.mouse.up()
    is(`an edge that is dragged makes a column as wide as it was let go at (${was} ${await wide()})`, Math.abs((await wide()) - was + 80) < 2)
    await page.getByRole('separator', { name: 'Width of Name' }).focus(); await page.keyboard.press('ArrowLeft')
    is('and so does an arrow', Math.abs((await wide()) - was + 96) < 2)
    await page.reload(); await page.waitForSelector('[role=row][tabindex]')
    is('the columns are as they were left', (await heads(page)).join() === 'Name,Type of customer,City,Last in touch,Owner' && Math.abs((await wide()) - was + 96) < 2)
    const mine = page.locator('[role=separator][aria-label="Width of Name"]'); await mine.dblclick(); await painted(page)
    const [snug, cut] = [await wide(), await page.$$eval('[role=row] a', (all) => all.some((one) => one.lastElementChild!.scrollWidth > one.lastElementChild!.clientWidth))]
    is(`two presses make a column as wide as what it holds (${snug}, ${cut})`, snug > 100 && snug < 300 && !cut)
    const name = page.getByRole('columnheader').getByRole('button', { name: 'Name', exact: true })
    const popup = page.locator('[popover=auto]:popover-open')
    await name.click({ button: 'right' })
    await popup.getByRole('button', { name: 'Move right' }).click()
    is('a column moves by a press', (await heads(page))[1] === 'Name')
    await name.click({ button: 'right' })
    await popup.getByRole('button', { name: 'Move left' }).click()
    await name.click({ button: 'right' })
    const width = popup.getByRole('textbox')
    is('it gives the measured width', Number(await width.inputValue()) === Math.round(snug))
    await width.fill('209')
    await popup.getByRole('button', { name: 'Save' }).click()
    is('a width can be given without dragging', (await heads(page))[0] === 'Name' && Math.round(await wide()) === 209)
  })
  await tells(page, 'the rows after quick turns of the wheel', async () => {
    const covered = await page.locator('[role=grid]').evaluate(async (list) => {
      for (const top of [400, 800, 1_200, 1_600, 4_800, 4_400, 4_000, 800, 0]) {
        list.scrollTop = top
        await new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)))
        const box = list.getBoundingClientRect()
        for (const y of [box.top + 55, box.bottom - 20]) {
          if (!document.elementFromPoint(box.left + 100, y)?.closest('[role=row][tabindex]')) return false
        }
      }
      return true
    })
    is('a full window in each frame even when the direction changes', covered)
  })
  await tells(page, 'the keyboard', async () => {
    await page.locator('[role=row][tabindex="0"]').focus()
    for (let i = 0; i < 40; i++) await page.keyboard.press('ArrowDown')
    const there = await page.evaluate(() => { const box = document.activeElement!.getBoundingClientRect(); return { row: document.activeElement!.getAttribute('aria-rowindex'), seen: box.top >= 80 && box.bottom <= innerHeight } })
    is(`the arrows walk through the rows and what is walked to is seen (${JSON.stringify(there)})`, there.row === '42' && there.seen)
    await page.keyboard.press('Enter'); await page.waitForSelector('aside')
    await page.goBack(); await page.locator('[aria-rowindex="42"]:focus').waitFor(); await page.keyboard.press('ArrowDown')
    is('whoever goes back goes on along the list from where they were', (await page.evaluate(() => document.activeElement?.getAttribute('aria-rowindex'))) === '43')
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); await page.waitForSelector('aside')
    is('Enter opens the row', /\/customers\/[0-9a-f-]{36}\?view=all&sort=city$/.test(page.url()))
    await page.keyboard.press('Escape')
  })
  await close(page.context())
}

const record = async () => {
  const [page, other] = await Promise.all([opens('/customers?view=all&words=havsbris'), opens('/customers?view=all&words=havsbris', { as: 'colleague' })])
  const name = `Havsbris Trial ${Date.now() % 100_000}`
  await tells(page, 'a company', async () => {
    await page.getByRole('link', { name: 'Havsbris Bygg AB' }).or(page.getByRole('link', { name: /Havsbris Trial/ })).first().click()
    await page.waitForSelector('aside article')
    const address = page.url(), was = await holds(page, 'Name')
    await page.goBack(); is('back closes it', !(await page.$('aside')))
    await page.goForward(); await page.waitForSelector('aside'); is('and forward opens it', page.url() === address)
    await written(page, 'Name', name); await page.keyboard.press('Enter')
    is('a new name shows at once in the list', (await rows(page)).includes(name))
    await other.waitForFunction((name) => document.body.innerText.includes(name), name, { timeout: 5_000 })
    is('and at a colleague by itself', (await rows(other)).includes(name))
    await page.getByRole('button', { name: 'Undo' }).click()
    await other.waitForFunction((name) => !document.body.innerText.includes(name), name, { timeout: 5_000 })
    is('and one press takes it back for both', (await rows(other)).includes(was))
  })
  await tells(page, 'a note', async () => {
    const text = page.getByRole('textbox', { name: 'Write a note' }), line = `Trial ${Date.now()}`
    await text.click(); await page.keyboard.type(line)
    // A colleague changes the same company while somebody writes in Japanese with a caret in the middle of the text.
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft')
    // Only Chromium lets somebody else compose. In the others the two letters are typed.
    const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : undefined
    if (cdp) await cdp.send('Input.imeSetComposition', { text: 'にほ', selectionStart: 2, selectionEnd: 2 }); else await page.keyboard.insertText('にほ')
    await other.getByRole('link', { name: 'Havsbris Data AB' }).or(other.getByRole('link', { name: /Havsbris Later/ })).first().click()
    const theirs = `Havsbris Later ${Date.now() % 100_000}`
    await written(other, 'Name', theirs); await other.keyboard.press('Enter')
    await page.waitForFunction((name) => document.body.innerText.includes(name), theirs, { timeout: 5_000 })
    is('what comes in leaves a word alone that is being composed', (await wrote(text)) === `${line.slice(0, -3)}にほ${line.slice(-3)}` && (await page.evaluate(() => getSelection()!.focusOffset)) === line.length - 1)
    if (cdp) await cdp.send('Input.insertText', { text: '日本' }); else { await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace'); await page.keyboard.insertText('日本') }
    is(`and what it became is what is saved (${await wrote(text)})`, (await wrote(text)) === `${line.slice(0, -3)}日本${line.slice(-3)}`)
    await page.locator('aside').getByRole('button', { name: /^When/ }).click(); await page.waitForSelector('[role=grid][aria-label=Days]')
    is('the calendar begins in its field', (await page.evaluate(() => document.activeElement?.getAttribute('aria-label')))!.startsWith('A day'))
    await page.keyboard.press('ArrowDown')
    const today = await page.evaluate(() => document.activeElement?.textContent)
    is(`an arrow goes from there to the day itself (${today})`, today === `${new Date(Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Stockholm', day: 'numeric' })}`)
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Enter')
    is('a day that is picked closes it, and the keyboard is back where it was', !(await page.$('[popover=auto]')) && await page.evaluate(() => !!document.activeElement?.closest('[role=group][aria-label=When]')))
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    is('a note stands there at once, and the field is empty', (await page.innerText('aside')).includes(`${line.slice(0, -3)}日本`) && (await wrote(text)) === '')
    await page.waitForSelector('text=Note saved.')
    const day = new Date(Date.now() - 8 * 86_400_000).toLocaleDateString('en-GB', { timeZone: 'Europe/Stockholm', day: 'numeric', month: 'short' })
    await page.locator('article', { hasText: `${line.slice(0, -3)}日本` }).filter({ hasText: day }).waitFor()
    is(`and stands on the day that was picked (${day})`, (await page.locator('article', { hasText: `${line.slice(0, -3)}日本` }).innerText()).includes(day))
  })
  await tells(page, 'a note that is refused while the next one is written', async () => {
    const text = page.getByRole('textbox', { name: 'Write a note' })
    for (const composes of engine === 'chromium' ? [false, true] : [false]) {
      const writing = Promise.withResolvers<void>(), sentence = composes ? 'Not while composing.' : 'Not now.'
      await page.route('**/do', async (route) => { if (!route.request().postData()!.includes('"The first"')) return route.fallback(); await writing.promise; await route.fulfill({ status: 400, json: { sentence } }) })
      const refused = page.waitForResponse((answer) => answer.status() === 400)
      // Two presses on Save within half a second are one, and nobody writes a note as fast as this does.
      await page.waitForTimeout(460)
      await text.fill('The first'); await page.getByRole('button', { name: 'Save', exact: true }).click()
      await text.click(); await page.keyboard.type('The ')
      const cdp = composes ? await page.context().newCDPSession(page) : undefined
      if (cdp) await cdp.send('Input.imeSetComposition', { text: 'sec', selectionStart: 3, selectionEnd: 3 }); else await page.keyboard.type('sec')
      writing.resolve(); await refused; await page.locator('aside').getByText(sentence, { exact: true }).waitFor()
      if (cdp) await cdp.send('Input.insertText', { text: 'second' }); else await page.keyboard.type('ond')
      await painted(page)
      is(`stands before that one, and the caret stays${composes ? ', also while a word is composed' : ''}`, (await wrote(text)) === 'The first\nThe second')
      await page.unroute('**/do'); await text.fill('')
    }
  })
  await tells(page, 'the menus', async () => {
    await page.locator('[role=row][tabindex]').nth(2).click({ button: 'right' }); await page.waitForSelector('[role=menuitem]')
    is('a right click opens what can be done with a row, and nothing else', /^Write a note.*Move to trash$/.test((await page.locator('[role=menuitem]').allTextContents()).join()) && page.url().includes('words=havsbris'))
    await page.keyboard.press('Escape'); await gone(page, '[role=menu]')
    // As quick as a hand is: where the menu opens again its lines stand where they stood.
    const row = (await page.locator('[role=row][tabindex]').nth(2).boundingBox())!, [x, y] = [row.x + 60, row.y + row.height / 2]
    await page.mouse.click(x, y, { button: 'right' }); const pick = (await page.getByRole('menuitem', { name: 'Select' }).boundingBox())!; await page.keyboard.press('Escape')
    for (const word of ['Select', 'Deselect']) { await page.mouse.click(x, y, { button: 'right' }); await page.getByRole('menuitem', { name: word }).waitFor(); await page.mouse.click(pick.x + 20, pick.y + 9) }
    await gone(page, '[role=menu]')
    is('and a press in it counts, also right after another where that one was', !(await page.$('[role=toolbar][aria-label=Picked]')) && !(await page.$('[role=menu]')))
    const more = page.locator('aside').getByRole('button', { name: 'More', exact: true })
    await more.click(); const open = !!(await page.$('[role=menu]')); await more.click(); await gone(page, '[role=menu]')
    is('the button that opens a menu closes it', open && !(await page.$('[role=menu]')))
    await more.click(); await aside_of(page); await gone(page, '[role=menu]')
    is('and so does a press anywhere else', !(await page.$('[role=menu]')))
    is('Escape closes the menu and not the company', !(await page.$('[role=menu]')) && !!(await page.$('aside')))
    const was = page.url()
    await page.getByRole('link', { name: 'Settings' }).click(); await page.getByRole('link', { name: 'Look and language' }).click()
    await page.route('**/*sv.txt', (route) => route.abort())
    await page.getByRole('radio', { name: 'Svenska' }).click(); await page.waitForSelector('text=Scope cannot be reached')
    is('Swedish that does not arrive says so, and the page stays English', (await page.evaluate(() => document.documentElement.lang)) === 'en' && (await page.getByRole('radio', { name: 'English' }).getAttribute('aria-checked')) === 'true')
    await page.unroute('**/*sv.txt')
    await page.getByRole('radio', { name: 'Svenska' }).click(); await page.waitForSelector('text=Företag')
    await page.goBack(); await page.goBack(); await page.waitForURL(was); await page.waitForSelector('aside')
    is('all of it is in Swedish after that, and whoever goes back finds it as it was', (await page.innerText('aside')).includes('Sigge') !== undefined && /^Namn,/.test((await heads(page)).join()) && !/City|Domain/.test((await heads(page)).join()) && page.url().includes('words=havsbris'))
    await reads(page, 'a company in Swedish')
  })
  await Promise.all([close(page.context()), close(other.context())])
}

/** One value after the other, by mouse, by keyboard and by finger, and with a colleague in the same one. */
const values = async () => {
  const [page, other] = await Promise.all([opens('/customers?view=all&words=rimfrost'), opens('/customers?view=all&words=rimfrost', { as: 'colleague' })]), city = `Trialby ${Date.now() % 100_000}`
  const active = () => page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName)
  await tells(page, 'a value', async () => {
    for (const one of [page, other]) { await one.locator('[role=row] a').first().click(); await one.waitForSelector('aside article'); await one.locator('aside').getByRole('link', { name: 'Details' }).click() }
    const [was, below] = [(await value(page, 'City').boundingBox())!, (await value(page, 'Domain name').boundingBox())!]
    await value(page, 'City').click()
    const [field, now] = [(await page.getByRole('textbox', { name: 'City' }).boundingBox())!, (await value(page, 'Domain name').boundingBox())!]
    is(`what is written in stands where the value stood, and nothing moves (${JSON.stringify([was, field])})`, was.x === field.x && was.y === field.y && was.height === field.height && below.y === now.y)
    await page.getByRole('textbox', { name: 'City' }).fill(city); await aside_of(page)
    is('leaving saves it', (await holds(page, 'City')) === city)
    await other.waitForFunction((city) => document.querySelector('aside')!.textContent!.includes(city), city, { timeout: 5_000 }); good++
    // Both write in the same one.
    await written(page, 'City', 'Mine'); await written(other, 'City', `${city} T`); await other.keyboard.press('Enter')
    await page.waitForSelector('[role=alert]')
    is('who writes sees that somebody else has', (await page.innerText('[role=alert]')).includes(`${city} T`) && (await page.getByRole('textbox', { name: 'City' }).inputValue()) === 'Mine')
    await reads(page, 'a value that somebody else has changed')
    await page.getByRole('button', { name: 'Keep theirs' }).click(); await gone(page, '[role=alert]')
    is('and can keep theirs', (await holds(page, 'City')) === `${city} T` && !(await page.$('[role=alert]')))
    await written(page, 'City', 'Mine'); await written(other, 'City', city); await other.keyboard.press('Enter'); await page.waitForSelector('[role=alert]')
    await page.getByRole('button', { name: 'Write mine' }).click(); await other.waitForFunction(() => document.querySelector('aside')!.textContent!.includes('Mine'), undefined, { timeout: 5_000 }); good++
  })
  await tells(page, 'a value by keyboard', async () => {
    await value(page, 'Account owner').focus(); await page.keyboard.press('Tab')
    is(`Tab goes from one value to the next (${await active()})`, /^City/.test((await active())!))
    await page.keyboard.type('Nora')
    await page.keyboard.press('Tab')
    await value(page, 'Domain name').focus()
    await page.keyboard.type('berg.test')
    is('letters just after Tab go to the next value', await page.getByRole('textbox', { name: 'Domain name' }).inputValue() === 'berg.test')
    await page.keyboard.press('Escape')
    await value(page, 'Account owner').focus(); await page.keyboard.type('ker'); await page.waitForSelector('[role=option]')
    is(`letters begin to look for a colleague (${await page.getByRole('combobox').inputValue()})`, (await page.getByRole('combobox').inputValue()) === 'ker' && (await page.locator('[role=option]').allInnerTexts()).join().includes('Kerstin'))
    await reads(page, 'a picker')
    await page.keyboard.press('Escape'); await gone(page, '[role=option]')
    is('Escape closes what one picks from and not the company', !(await page.$('[role=option]')) && !!(await page.$('aside')))
    await value(page, 'Account owner').focus(); await page.keyboard.type('sig'); await page.waitForSelector('[role=option]'); await page.keyboard.press('Enter'); await page.locator('[aria-label="Account owner: Sigge Säljare"]:focus').waitFor()
    is(`Enter picks, and the keyboard is back on the value (${await active()})`, (await active()) === 'Account owner: Sigge Säljare')
    const cleared = page.waitForResponse((response) => response.url().endsWith('/do') && !!response.request().postData()?.includes('"owner":null'))
    await page.keyboard.press('Delete'); await cleared; is('Delete empties it', (await holds(page, 'Account owner')) === 'Account owner')
    await page.keyboard.press('ControlOrMeta+z'); await page.waitForFunction(() => document.querySelector('aside [aria-label="Account owner: Sigge Säljare"]')).catch(() => {})
    is(`and one key takes it back (${await holds(page, 'Account owner')})`, (await holds(page, 'Account owner')) === 'Sigge Säljare')
    await value(page, 'Domain name').focus(); await page.keyboard.type('not one'); await page.keyboard.press('Enter'); await page.waitForSelector('aside [data-is~=wrong]')
    is('what the server refuses stands there', (await holds(page, 'Domain name')) === 'not one')
    await value(page, 'Domain name').click(); await page.waitForSelector('[role=alert]'); await page.keyboard.press('Escape'); await gone(page, 'aside [data-is~=wrong], [role=alert]')
    is('until it is let be', !(await page.$('aside [data-is~=wrong]')) && !(await page.$('[role=alert]')))
  })
  await Promise.all([close(page.context()), close(other.context())])
}

/** The list with a hand on it: the row that one points at, rows that are picked, letters for what one does, and what it is filtered by. */
const lists = async () => {
  const page = await opens('/customers'), row = (n: number) => page.locator('[role=row][tabindex]').nth(n), picked = async () => ((await page.locator('[role=toolbar]').allInnerTexts())[0] ?? '').split('\n')[0]
  await tells(page, 'the keys of the list from the menu', async () => {
    const link = page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name: 'Companies', exact: true })
    const before = page.url()
    await link.press('m')
    await page.waitForURL((url) => url.searchParams.get('only')?.includes('"owner","is":"me"') ?? false)
    await link.press('m')
    await page.waitForURL(before)
    is('M brings Mine and M again returns to the same list', page.url() === before)
  })
  await tells(page, 'the list by hand', async () => {
    is('customers stand under headings, each with how many they are and no more', /^Our turn\s*\d+\s*$/.test((await page.locator('[role=row] h2').first().locator('..').innerText()).replace(/\n/g, ' ')))
    // By what they are, since another part of this writes to the first one at the same time, which moves it.
    const [second, third, fifth] = await Promise.all([1, 2, 4].map(async (n) => page.locator(`[role=row][data-key="${await row(n).getAttribute('data-key')}"]`)))
    // A browser that has no pointer, as this Firefox says of itself, has none of it in the row. There it stands in the menu.
    if (await page.evaluate(() => matchMedia('(hover:hover)').matches)) {
      await third!.hover({ position: { x: 480, y: 18 } }); await third!.getByRole('button', { name: 'Set a date' }).waitFor()
      is('what one does most stands in the row that is pointed at, and in no other', (await page.locator('[role=row] [aria-label="Set a date"]').count()) <= 2 && (await third!.getByRole('button', { name: 'Set a date' }).isVisible()))
      await reads(page, 'the list with a row that is pointed at')
      await third!.getByRole('button', { name: 'Set a date' }).click(); await page.waitForSelector('[role=grid][aria-label=Days]'); await page.keyboard.press('Escape'); await gone(page, '[role=grid][aria-label=Days]')
      is('Escape closes the calendar of a row', !(await page.$('[role=grid][aria-label=Days]')))
    }
    await second!.click({ modifiers: ['ControlOrMeta'], position: { x: 480, y: 18 } }); await fifth!.click({ modifiers: ['Shift'], position: { x: 480, y: 18 } })
    is(`Shift picks as far as there (${await picked()})`, (await picked()) === '4 picked')
    await third!.click({ position: { x: 480, y: 18 } })
    is(`once some are picked, a press lets one go (${await picked()})`, (await picked()) === '3 picked' && !new URL(page.url()).pathname.includes('/customers/'))
    await reads(page, 'rows that are picked')
    await row(1).focus(); await page.keyboard.press('Escape'); await gone(page, '[role=toolbar]')
    is('and Escape lets go of all', (await picked()) === '')
    await row(1).focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight')
    const there = await page.evaluate(() => document.activeElement?.getAttribute('aria-label')); await page.keyboard.press('ArrowDown'); await painted(page)
    is(`the arrows go from value to value, and down in the same column (${there}, ${await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))})`, /^Account owner/.test(there ?? '') && /^Account owner/.test((await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))) ?? ''))
    // The letters that one writes with are the field's, though the list around it knows them too.
    await row(1).focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('a'); await page.waitForSelector('[role=combobox]'); await page.keyboard.type('xana'); await painted(page)
    is(`a name can be typed in what a row has opened (${await page.getByRole('combobox').inputValue()})`, (await page.getByRole('combobox').inputValue()) === 'xana' && new URL(page.url()).pathname === '/customers'); await page.keyboard.press('Escape')
    await row(1).focus(); await page.keyboard.press('a'); await page.waitForSelector('[role=option] >> nth=3').catch(() => {}); is('a letter does what one does most', (await page.locator('[role=option]').count()) > 3); await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Filter by' }).click(); await page.waitForSelector('[role=option]'); await reads(page, 'what one can filter by')
    await page.getByRole('option', { name: 'City' }).click(); await page.waitForSelector('[popover=auto] input'); await page.keyboard.type('umeå'); await page.keyboard.press('Enter')
    await page.waitForFunction(() => document.querySelectorAll('[role=row][tabindex]').length < 25); is('a filter stands as a chip and in the address', (await page.getByRole('group', { name: 'Filter by' }).innerText()).includes('City: umeå') && page.url().includes('only='))
  })
  await tells(page, 'all of a list', async () => {
    await page.goto(`${at}/deal?view=won`); await row(0).waitFor(); await page.evaluate(() => { navigator.clipboard.writeText = async (text) => { document.body.dataset.copied = text } })
    const many = Number(await page.locator('[role=grid]').first().getAttribute('aria-rowcount')) - 1, copied = async () => ((await page.evaluate(() => document.body.dataset.copied)) ?? '').split('\n')
    // Nothing has the keyboard yet, as after a page that one has opened with the mouse.
    await page.keyboard.press('ControlOrMeta+a'); await page.waitForSelector('[role=toolbar]')
    is(`one key picks all of a list (${await picked()} of ${many})`, many > 1 && (await picked()) === `${many} picked`)
    await page.keyboard.press('ControlOrMeta+c'); await page.getByText(`${many} rows copied.`).first().waitFor()
    is(`and another copies them, with a tab between the values (${(await copied())[0]})`, (await copied()).length === many && (await copied()).every((one) => one.split('\t').length > 3))
    await page.keyboard.press('Escape'); await gone(page, '[role=toolbar]')
    // A press on a value or a name leaves the keyboard there, and what is copied is still what is picked.
    const cell = (n: number) => row(n).locator('[role=gridcell]').nth(1); await cell(0).click({ modifiers: ['ControlOrMeta'] }); await cell(2).click({ modifiers: ['Shift'] }); await page.getByText('3 picked', { exact: true }).waitFor(); await page.keyboard.press('ControlOrMeta+c'); await page.getByText('3 rows copied.').first().waitFor()
    is(`those that a hand has picked too, wherever it pressed (${(await copied()).length})`, (await copied()).length === 3); await page.keyboard.press('Escape'); await gone(page, '[role=toolbar]')
    await row(1).focus(); await page.keyboard.press('ControlOrMeta+c'); await page.getByText('Copied.', { exact: true }).first().waitFor()
    is('of a row that nobody has picked it copies that one', (await copied()).length === 1)
    const finds = page.getByRole('textbox', { name: 'Search' }); await finds.fill('net'); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('x'); await painted(page)
    is(`in a field the same keys are its own (${await finds.inputValue()})`, (await finds.inputValue()) === 'x' && !(await picked()))
  })
  await tells(page, 'what stands below a column', async () => {
    await page.goto(`${at}/deal?view=all`); const below = page.getByRole('button', { name: /^Below Amount/ }), foot = async () => (await below.getAttribute('aria-label')) ?? ''; await below.waitFor(); const sum = await foot()
    await below.focus(); await page.keyboard.press('Enter'); await page.getByRole('option', { name: 'Average' }).waitFor(); await reads(page, 'what can stand below a column'); await page.getByRole('option', { name: 'Average' }).click(); await page.waitForURL(/sums=amount%3Daverage/)
    await page.getByRole('button', { name: /^Below Amount: Average / }).waitFor(); is(`the figure below a column is chosen there (${sum}, ${await foot()})`, /^Below Amount: \d/.test(sum) && (await foot()) !== sum)
    await page.getByRole('button', { name: 'Below Name', exact: true }).click(); await page.getByRole('option', { name: 'How many', exact: true }).click(); const many = page.getByRole('button', { name: /^Below Name: How many / }); await many.waitFor()
    is(`and one says how many there are (${await many.getAttribute('aria-label')})`, (await many.getAttribute('aria-label')) === `Below Name: How many ${Number(await page.locator('[role=grid]').first().getAttribute('aria-rowcount')) - 1}`); await reads(page, 'figures below the columns')
  })
  await tells(page, 'what is late', async () => {
    await page.goto(`${at}/deal?by=stage`); await page.locator('[role=row]:has(h2)', { hasText: /\d+ late/ }).first().waitFor(); const head = await page.locator('[role=row]:has(h2)').first().innerText(), said = Number(/(\d+) late/.exec(head)?.[1])
    // Up to the next heading, which stands lower.
    const marked = await page.evaluate(() => { const [one, two] = [...document.querySelectorAll('[role=row]:has(h2)')].map((head) => head.getBoundingClientRect().top); return [...document.querySelectorAll('[role=row][tabindex]')].filter((row) => { const { top } = row.getBoundingClientRect(); return top > one! && (two === undefined || top < two) && /late$/m.test(row.textContent!.replace(/late/, 'late\n')) }).length })
    is(`as many rows are marked as the heading says (${head.replace(/\s+/g, ' ')}, ${marked})`, said > 0 && marked === said); await reads(page, 'a list with some that are late')
  })
  await tells(page, 'two rules', async () => {
    const rules = page.getByRole('group', { name: 'Filter by' }), many = async () => Number(await page.locator('[role=grid]').first().getAttribute('aria-rowcount')), two = JSON.stringify([{ field: 'stage', is: ['won'] }, { field: 'stage', is: ['meeting'] }])
    await page.goto(`${at}/deal?view=all&only=${encodeURIComponent(two)}`); await rules.getByRole('button', { name: 'and', exact: true }).waitFor(); await page.waitForFunction(() => !document.querySelector('[role=row][tabindex]'))
    const was = (await rules.boundingBox())!.height
    await rules.getByRole('button', { name: 'and', exact: true }).focus(); await page.keyboard.press('Enter'); await row(0).waitFor()
    const either = rules.getByRole('button', { name: 'or', exact: true }), some = await many()
    is(`one of two rules is enough once "and" is pressed (${some})`, some > 1 && page.url().includes(encodeURIComponent('"any"')) && (await either.isVisible())); await reads(page, 'rules of which one is enough')
    is(`and the keyboard stays there (${await page.evaluate(() => document.activeElement?.textContent)})`, await either.evaluate((one) => one === document.activeElement))
    is(`and nothing below them moves (${was}, ${(await rules.boundingBox())!.height})`, (await rules.boundingBox())!.height === was)
    // Of one's own there are more in the lists beside this one, and a press leads there with the same rule.
    await page.goto(`${at}/customers?view=prospects&only=${encodeURIComponent(JSON.stringify([{ field: 'owner', is: 'me' }]))}`); const more = page.getByRole('link', { name: /^\d+ more under / }).first(); await more.waitFor()
    const said = await more.innerText(); await more.click(); await page.waitForURL((url) => !url.search.includes('view=prospects')); await row(0).waitFor()
    const [n, name] = said.split(' more under '), there = page.locator('nav [aria-current]', { hasText: name }).first(); await there.getByText(n!, { exact: true }).waitFor().catch(() => {})
    is(`how many more there are elsewhere is so (${said}, ${(await there.innerText()).replace(/\s+/g, ' ')})`, (await there.innerText()).trim().replace(/\s+/g, ' ') === `${name} ${n}`)
  })
  await tells(page, 'what does not stand in the list', async () => {
    await page.goto(`${at}/customers`); const id = await row(0).getAttribute('data-key')
    await page.goto(`${at}/customers/${id}?view=prospects`); await page.locator('aside').getByRole('button', { name: 'More', exact: true }).click()
    is('one that is open can be thrown away from any list', await page.getByRole('menuitem', { name: 'Move to trash' }).waitFor().then(() => true, () => false)); await page.keyboard.press('Escape')
    await page.goto(`${at}/people?columns=name,more_emails`); await row(1).focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter')
    const lines = page.locator('[popover=auto] textarea'); await lines.waitFor(); await page.keyboard.type('a@example.test'); await page.keyboard.press('Enter')
    is('Enter is a new line where one writes several, and opens nothing in the list', (await lines.inputValue()) === 'a@example.test\n' && new URL(page.url()).pathname === '/people'); await lines.fill(''); await page.keyboard.press('Escape')
    // A press in a field moves the caret, and does not open the row around it.
    await page.goto(`${at}/customers?view=all`); await row(1).focus(); for (let n = 0; n < 3; n++) await page.keyboard.press('ArrowRight'); await page.keyboard.type('Boden')
    const city = page.getByRole('textbox', { name: 'City', exact: true }); await city.click(); await painted(page)
    is('a press in a field that is open in a row leaves it open', (await city.inputValue()) === 'Boden' && new URL(page.url()).pathname === '/customers'); await page.keyboard.press('Escape')
    await row(1).focus(); await page.keyboard.press('a'); const finds = page.getByRole('combobox'); await finds.click(); await painted(page)
    is('and so it is in what a row has opened', await finds.isVisible() && new URL(page.url()).pathname === '/customers'); await page.keyboard.press('Escape')
  })
  await close(page.context())
}

/** A call and a meeting, written where a note is, by a finger. */
const logged = async () => {
  const page = await opens('/customers?view=all&words=solg%C3%A5rden', { width: 952 })
  await tells(page, 'a call', async () => {
    await page.locator('[role=row] a').first().tap(); const text = page.getByRole('textbox', { name: 'Write a note' }), what = page.getByRole('button', { name: 'Activity type' }), line = `Trial call ${Date.now() % 100_000}`
    const rests = async () => { const box = await page.locator('.to-write').boundingBox(); return !!box && box.height <= 44 && !(await page.getByRole('button', { name: 'Save', exact: true }).count()) }
    await text.waitFor(); is('the place to write is one line until somebody comes to it', await rests()); await reads(page, 'that line')
    await text.tap(); await page.getByRole('button', { name: 'Bold' }).waitFor(); is('it opens with a press, and one writes there', await text.evaluate((one) => document.activeElement === one)); is('its tools and Save are one row', await page.locator('.writer-foot').first().evaluate((one) => one.clientHeight <= 44))
    // Call comes up where the finger was a moment ago, and two presses at once on one place are one.
    await page.keyboard.type(line); await page.waitForTimeout(460); await what.tap(); await page.waitForTimeout(460); await page.getByRole('menuitemradio', { name: 'Call' }).tap(); await page.getByLabel('What time').waitFor()
    is('what is written stays when it turns out to be a call', (await text.innerText()).includes(line)); await reads(page, 'a call that is written')
    is('nothing of it stands wider than its place', await page.evaluate(() => [...document.querySelectorAll('.writes,.about-when')].every((one) => one.scrollWidth <= one.clientWidth + 1)))
    await page.getByRole('button', { name: 'Save', exact: true }).tap(); await page.waitForSelector('text=Call saved.')
    const there = page.locator('article', { hasText: line }); await there.waitFor(); await page.waitForTimeout(460); is('it stands there as a call, on one line', (await there.getByRole('button', { name: line }).first().getAttribute('aria-description')) === 'Call' && (await there.boundingBox())!.height <= 44)
    await there.getByRole('button', { name: line }).first().tap()
    is('and says whom it was with, or that nobody is named', (await there.getByRole('button', { name: /^With / }).count()) === 1)
    // Whom it was with is said afterwards, and taken back, by one press each once it is open.
    if (await there.getByRole('button', { name: 'With nobody named' }).isVisible()) {
      await there.getByRole('button', { name: 'With nobody named' }).tap(); const one = page.getByRole('menuitemcheckbox').or(page.getByRole('option')).first(), whom = (await one.innerText()).split('\n').at(-1)!.trim()
      await page.waitForTimeout(500); await one.tap(); await there.getByRole('button', { name: `With ${whom}` }).waitFor(); good++
    }
    is('no line of the history is wider than its place', await page.evaluate(() => [...document.querySelectorAll('article')].every((one) => one.scrollWidth <= one.clientWidth + 9) && [...document.querySelectorAll('.told-line')].every((one) => one.scrollWidth <= one.clientWidth + 1)))
    is('and it is one line again', !page.url().includes('write=') && await rests())
    await there.getByRole('button', { name: /^More for / }).tap(); await page.getByRole('menuitem', { name: 'Move to trash' }).tap(); await there.waitFor({ state: 'detached' }); good++
  })
  await tells(page, 'whom to call', async () => {
    await page.locator('aside').getByRole('button', { name: 'More', exact: true }).tap(); await page.getByRole('menuitem', { name: 'Call now', exact: true }).tap(); const list = page.getByRole('menu').last(); await list.getByRole('menuitem').first().waitFor(); await page.waitForTimeout(300)
    is('all of the list stands within the window', await list.evaluate((one) => { const it = one.getBoundingClientRect(); return it.left >= 0 && it.right <= innerWidth && it.bottom <= innerHeight && [...one.querySelectorAll('span')].every((part) => part.scrollWidth <= part.clientWidth + 1) }))
    await page.keyboard.press('Escape'); await list.waitFor({ state: 'detached' })
  })
  await tells(page, 'the phone', async () => {
    const parts = page.getByRole('navigation', { name: 'Sections' }); await page.waitForTimeout(460); await parts.getByRole('link', { name: /^People/ }).tap(); await page.locator('aside button[aria-expanded=false]:not([aria-haspopup])').first().tap(); const phone = page.locator('aside').getByRole('button', { name: /^Call (?!now)/ }).first(), whom = (await phone.getAttribute('aria-label'))!.slice(5)
    await page.waitForTimeout(460); await phone.tap(); await page.getByRole('group', { name: 'With whom' }).locator('[aria-pressed=true]', { hasText: whom.split(' ')[0]! }).waitFor(); is('a note of the call is ready when one is back', page.url().includes('write=call.') && await page.getByRole('textbox', { name: 'Write a note' }).isVisible())
  })
  await page.context().close()
}

/** An answer that a model has suggested, and what a day begins with, with answers that are only pretended. Nothing is sent. */
const suggested = async () => {
  const page = await opens('/today', { width: 952 }), id = crypto.randomUUID(), mailbox = { id: crypto.randomUUID(), name: 'Info' }, said_: string[] = []; let read = false, long = false
  const thread = { id, mailbox, who: 'Kim Lund', address: 'kim@example.test', subject: 'Site visit', words: 'Could we meet?', state: 'needs_reply', latest: '2026-12-27T09:00:00Z' }, message = crypto.randomUUID()
  const list = (kind: string, field: string) => ({ kind, where: { all: [{ field, empty: false }] } })
  await page.route('**/do', async (route) => {
    const { steps, id: call, preview } = route.request().postDataJSON() as { id: string; preview?: boolean; steps: { do: string; with: { kind?: string } }[] }, own = steps.find((one) => /^(prepare|prepared\.(read|wrong)|reply\.write)$/.test(one.do))
    // What would be sent is looked at first, which sends nothing.
    if (own?.do === 'reply.write' && preview) return route.fulfill({ json: { id: call, answers: [{ reply: crypto.randomUUID(), from: { name: 'Sara', address: 'sara@example.test' }, to: { name: 'Kim Lund', address: 'kim@example.test' }, also: [], answers_go_to: 'info@example.test', subject: 'Re: Site visit', text: (steps[0]!.with as { text?: string }).text, html: '', files: [] }], seen: 'reviewed', at: thread.latest } })
    if (own) { said_.push(own.do); read ||= own.do === 'prepared.read'; return route.fulfill({ json: { id: call, answers: steps.map(() => ({ state: 'read' })), changes: [], later: [] } }) }
    const answer = await route.fetch().catch(() => undefined), said = await answer?.json().catch(() => undefined); if (!answer) return
    if (said?.answers) steps.forEach((one, i) => {
      if (one.do === 'screens.sends') said.answers[i].sends = true
      if (one.do === 'reply.senders') said.answers[i].senders = [{ name: 'Sara', address: 'sara@example.test', own: true }]
      if (one.do === 'find' && one.with.kind === 'mailbox') said.answers[i].rows = [{ ...mailbox, address: 'info@example.test' }]
      if (one.do === 'find' && one.with.kind === 'thread') said.answers[i].rows = [thread]
      if (one.do === 'find' && one.with.kind === 'reply') said.answers[i].rows = []
      if (one.do === 'find' && one.with.kind === 'message') said.answers[i].rows = [{ id: message, thread: { id }, at: thread.latest, direction: 'received', sender: 'kim@example.test', sender_name: 'Kim Lund', answer_to: 'kim@example.test', subject: thread.subject, automatic: false, body: long ? 'We have two sites to show you.\n\n'.repeat(30) : 'Could we meet on Tuesday? We have two sites to show you.', others: [], left_out: [] }]
      if (one.do === 'prepared') said.answers[i] = { state: one.with.kind === 'day' && read ? 'empty' : 'ready', revision: `r ${one.with.kind}`, flagged: false, rests: ['setting'], lines: [], draft: one.with.kind === 'thread' ? 'Hi Kim,\nTuesday at ten works for us.\nIs it the harbor or the office?' : '', ...(one.with.kind === 'day' && { facts: { since: '2026-12-27T15:40:00Z', changed: 4, waiting: 2, late: 1, lists: { changed: list('company', 'last_said'), waiting: list('thread', 'latest'), late: list('task', 'due') } } }) }
    })
    await route.fulfill({ status: answer.status(), json: said ?? {} }).catch(() => {})
  })
  await tells(page, 'the day', async () => {
    await page.goto(at + '/today'); const day = page.getByRole('region', { name: 'Since you were here' }); await day.getByText('4 customers in touch').waitFor(); await reads(page, 'the day')
    is('each number leads to a list', await day.getByRole('link').count() === 3 && (await day.getByRole('link', { name: '1 late' }).getAttribute('href'))!.includes('only='))
    is('nothing of the day is wider than its place', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await day.getByRole('button', { name: 'Mark as read' }).tap(); await day.waitFor({ state: 'detached' }); await page.waitForTimeout(700); is('what was read is gone, and the server knows', await day.count() === 0 && said_.includes('prepared.read'))
  })
  await tells(page, 'a suggested answer', async () => {
    await page.goto(at + '/today?tray=team'); await page.getByRole('button', { name: /^Kim Lund/ }).first().tap(); const there = page.getByRole('region', { name: 'Suggested answer' }), text = page.getByRole('textbox', { name: 'Write a reply' }); await there.getByText('Tuesday at ten').waitFor(); await reads(page, 'a suggested answer')
    is('it lies below the place where one writes', (await there.boundingBox())!.y > (await text.boundingBox())!.y && (await text.inputValue()) === '')
    const before = (await text.boundingBox())!.y; await text.fill('Hi'); await there.getByRole('button', { name: 'Show it' }).waitFor(); is('beside what is begun it is closed, and moves nothing', Math.abs((await text.boundingBox())!.y - before) <= 1 && !(await there.getByText('Tuesday at ten').count()))
    await text.fill(''); await there.getByRole('button', { name: 'Use this' }).tap(); await there.waitFor({ state: 'detached' }); is('one press makes it theirs, and sends nothing', (await text.inputValue()).startsWith('Hi Kim') && !said_.includes('reply.write'))
    is('the keyboard is where it is read', await text.evaluate((it) => it === document.activeElement)); await text.fill('')
  })
  // The column is higher than the page here, and what gives way must not be the place where one writes.
  long = true
  for (const width of [952, 390]) await tells(page, `a reply under a long conversation at ${width}`, async () => {
    await page.setViewportSize({ width, height: 844 }); await page.goto(at + '/today?tray=team'); await page.getByRole('button', { name: /^Kim Lund/ }).first().tap()
    const text = page.getByRole('textbox', { name: 'Write a reply' }), high = async () => Math.round((await text.boundingBox())!.height); await text.waitFor(); const empty = await high()
    await text.fill('Hi Kim,\n\nTuesday at ten works for us.'); await page.waitForTimeout(400); const written = await high(); await text.fill('')
    is(`one sees what one writes (${empty}, ${written} high)`, empty >= 40 && written >= 80)
  })
  await page.context().close()
}

/** What is to be done, by the keyboard alone: from one to the next, back by Undo, and there by one key from far down the history. */
const steps = async () => {
  // A customer of its own, since others may play at the same time.
  const page = await opens('/today', { width: 952 }), id = crypto.randomUUID(), mark = `${Date.now() % 100_000}`
  const change = (one: object) => page.request.post(at + '/do', { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes: [{ kind: 'company', id, ...one }] } }] } })
  await tells(page, 'a long name gives way to what is drawn beside it', async () => {
    const whole = async (changes: object[]) => (await page.request.post(at + '/do', { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes } }] } })).ok(), firm = crypto.randomUUID(), long = `Säkerhetsgranskning och nätverksdrift på alla sju platser ${mark}`
    is('a deal with a long name, and somebody with one', await whole([{ kind: 'company', id: firm, make: true, set: { name: `Long ${mark}` } }, { kind: 'deal', id: crypto.randomUUID(), make: true, set: { name: long, company: firm, stage: 'meeting', amount: { amount: 412500, currency: 'SEK' } } }, { kind: 'person', id: crypto.randomUUID(), make: true, set: { given: 'Maximiliana-Alexandra', family: `Rosenstjerna Lagercrantz ${mark}`, title: 'Nätverkstekniker', company: firm } }]))
    await page.goto(`${at}/customers/${firm}?full=yes`); const row = page.locator('.belongs', { hasText: long }); await row.waitFor()
    is('every step of it is seen whole', await row.locator('.how-far').evaluate((far) => { const its = far.getBoundingClientRect(), all = [...far.querySelectorAll('*')].map((one) => one.getBoundingClientRect()).filter((one) => one.width > 0); return all.length > 3 && all.every((one) => one.left >= its.left - 1 && one.right <= its.right + 1) && its.width > 25 }))
    is('and the name is cut at its end', await row.locator('.name-of').evaluate((name) => name.scrollWidth > name.clientWidth))
    is('what has no room for a few letters is not there', await page.locator('.belongs .named-and').evaluateAll((all) => all.every((one) => { const its = one.getBoundingClientRect(), most = one.querySelector('.says-most')?.getBoundingClientRect(); return !most || most.top >= its.bottom || most.width > 40 })))
  })
  await tells(page, 'the keyboard goes to what is next', async () => {
    is('a customer to try it on', (await change({ make: true, set: { name: `Steps ${mark}` } })).ok()); await page.goto(`${at}/customers/${id}?full=yes`); await page.waitForFunction(() => !document.body.innerText.includes('Fetching'))
    const at_ = () => page.evaluate(() => { const it = document.activeElement!; return `${it.getAttribute('aria-label') ?? (it === document.body ? 'nothing' : it.textContent)}: ${it.closest('.next-step')?.querySelector('a')?.textContent ?? ''}` })
    const adds = async (what: string) => { await page.locator('.to-write').getByRole('button', { name: 'New task' }).tap(); await page.getByRole('button', { name: 'Tomorrow' }).tap(); const field = page.getByRole('textbox', { name: 'What, and when' }); await field.fill(what); await field.press('Enter'); await field.waitFor({ state: 'detached' }) }
    await adds(`One ${mark}`); await adds(`Two ${mark}`); await page.getByRole('button', { name: '1 more', exact: true }).waitFor()
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()); await page.keyboard.press('w'); await page.waitForTimeout(200); const first = await at_()
    is('Done says which task it will finish', await page.evaluate(() => {
      const box = document.activeElement!, task = box.closest('.next-step')?.querySelector('a')
      return !!task?.textContent && document.getElementById(box.getAttribute('aria-describedby') ?? '') === task
    }))
    is('one key leads to the first box', first.startsWith('Done: ')); await page.keyboard.press('Enter'); await page.waitForTimeout(400); const second = await at_()
    is('done with Enter, the keyboard is at the next box', second.startsWith('Done: ') && second !== first); await page.keyboard.press('Enter'); await page.waitForTimeout(400)
    is('and after the last one where one more is added', (await at_()).startsWith('New task'))
    const back = async (what: string) => { await page.keyboard.press('ControlOrMeta+z'); await page.locator('.next-step').getByText(second.slice(6)).waitFor(); await page.waitForTimeout(100); is(what, (await at_()) === second) }
    await back('taken back at once, it is at that box again when the task is there'); await page.waitForTimeout(1000); is('and still is a moment later', (await at_()) === second)
    await page.keyboard.press('Enter'); await page.waitForTimeout(1500); await back('taken back later too')
    // Whoever has gone on to write is left there, however late the task comes back.
    await page.keyboard.press('Enter'); await page.waitForTimeout(1500); await page.getByRole('button', { name: 'Undo' }).last().tap(); const text = page.getByRole('textbox', { name: 'Write a note' }); await text.click(); await page.keyboard.type('Mid'); await page.locator('.next-step').getByText(second.slice(6)).waitFor(); await page.keyboard.type('way'); await page.waitForTimeout(300)
    is('whoever writes keeps the keyboard', (await text.innerText()).trim() === 'Midway' && await text.evaluate((it) => it.contains(document.activeElement))); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Delete')
  })
  await change({ trash: true }); await page.context().close()
}

/** What a model has prepared about a customer, with answers that are only pretended, so that no model is asked. */
const short = async () => {
  const page = await opens('/today', { width: 952 }); let state = 'missing', from = ''
  await page.route('**/do', async (route) => {
    const { steps } = route.request().postDataJSON() as { steps: { do: string; with: { kind?: string } }[] }
    if (steps.some((one) => ['prepare', 'prepared.wrong'].includes(one.do))) return route.fulfill({ json: { id: route.request().postDataJSON().id, answers: steps.map(() => ({ state: 'queued' })), changes: [], later: [] } })
    const answer = await route.fetch().catch(() => undefined), said = await answer?.json().catch(() => undefined)
    if (!answer) return
    if (said?.answers) steps.forEach((one, i) => {
      const note = one.do === 'find' && one.with.kind === 'note' && said.answers[i].rows?.find((it: { body?: string }) => (it.body ?? '').length > 20); if (note) from ||= JSON.stringify([note.id, note.body.slice(0, 20)])
      if (one.do === 'prepared') { const [id, quote] = JSON.parse(from || '["0a0b0c0d-0000-4000-800c-000000000003","Nothing"]'); said.answers[i] = { state, revision: 'r', flagged: false, rests: ['setting', 'note'], lines: state === 'missing' ? [] : Array.from({ length: 5 }, (_, n) => ({ text: `Line ${n + 1} of what they said about both sites and the price for weekends.`, sources: [{ kind: 'note', id, at: '2026-12-20T10:00:00Z', quote, sort: 'call' }] })) } }
    })
    await route.fulfill({ status: answer.status(), json: said ?? {} }).catch(() => {})
  })
  const there = page.getByRole('region', { name: 'In short' }), text = page.getByRole('textbox', { name: 'Write a note' }), top = async () => Math.round((await text.boundingBox())!.y), at_ = '/customers/0a0b0c0d-0000-4000-800c-000000000003?full=yes'
  await tells(page, 'what is prepared', async () => {
    await page.goto(at + at_); await text.waitFor(); await page.waitForFunction(() => !document.body.innerText.includes('Fetching')); const before = await top()
    // Something new has been said, so all that rests on it is asked for again.
    state = 'ready'; await text.click(); const line = `Trial short ${Date.now() % 100_000}`; await page.keyboard.type(line); await page.getByRole('button', { name: 'Save', exact: true }).tap(); await there.getByRole('button', { name: 'Show 5 lines' }).waitFor()
    is('what is written meanwhile does not move the place where one writes', Math.abs((await top()) - before) <= 1)
    const note = page.locator('article', { hasText: line }); await page.waitForTimeout(460); await note.getByRole('button', { name: line }).first().tap(); await note.getByRole('button', { name: /^More for / }).tap(); await page.getByRole('menuitem', { name: 'Move to trash' }).tap(); await note.waitFor({ state: 'detached' })
    await page.goto(at + at_); await there.getByRole('button', { name: /^Line 1/ }).waitFor()
    is('nothing of it is wider than its place', await page.evaluate(() => [...document.querySelectorAll('.middle,.reads')].every((one) => one.scrollWidth <= one.clientWidth + (one.matches('.reads') ? 9 : 2))))
    is('three lines stand there, and how many more', await there.getByRole('button', { name: /^Line/ }).count() === 3 && await there.getByRole('button', { name: '2 more' }).isVisible()); await reads(page, 'what is prepared')
    await there.getByRole('button', { name: /^Line 3/ }).tap(); const source = page.getByRole('dialog', { name: 'Where it comes from' }); await source.locator('mark').waitFor(); await page.waitForTimeout(300)
    is('its source stands within the window', await source.evaluate((one) => { const it = one.getBoundingClientRect(); return it.left >= 0 && it.right <= innerWidth && it.bottom <= innerHeight })); await reads(page, 'where it comes from')
    await page.keyboard.press('Escape'); await source.waitFor({ state: 'detached' })
    await there.getByRole('button', { name: 'This is wrong' }).tap(); await there.waitFor({ state: 'detached' }); good++
  })
  await page.context().close()
}

/** A customer by itself: what is next, what has happened, what belongs to it, and files. */
const whole = async () => {
  const page = await opens('/customers?view=all&words=solg%C3%A5rden', { width: 952 }), aside = page.getByRole('complementary')
  await tells(page, 'the record by itself', async () => {
    await page.locator('[role=row] a').first().tap(); await page.waitForSelector('aside'); await page.locator('aside').getByRole('button', { name: 'More', exact: true }).tap(); await page.getByRole('menuitem', { name: 'By itself' }).tap()
    await page.waitForSelector('text=Related', { state: 'attached' }).catch(() => {}); await page.waitForFunction(() => !document.body.innerText.includes('Fetching'))
    const place = (await page.locator('text=/^\\d+ of \\d+$/').innerText()).split(' ')[0]
    await page.getByRole('button', { name: 'Next' }).tap(); await page.waitForFunction((was) => !document.body.innerText.includes(`${was} of`), place); good++
    await page.keyboard.press('Alt+ArrowUp'); await page.waitForFunction((was) => document.body.innerText.includes(`${was} of`), place); good++
    await page.waitForFunction(() => !document.body.innerText.includes('Fetching'))
    is('nothing stands wider than its place', await page.evaluate(() => [...document.querySelectorAll('.middle,.aside,.reads,.plot-window')].every((one) => one.scrollWidth <= one.clientWidth + (one.matches('.reads') ? 9 : 2))))
    await reads(page, 'a customer by itself')
  })
  await tells(page, 'the next step', async () => {
    // One that an earlier round has left is done first.
    while (await page.getByRole('button', { name: 'Done' }).count()) { const n = await page.locator('.next-step').first().innerText(); await page.getByRole('button', { name: 'Done' }).first().tap(); await page.waitForFunction((n) => document.querySelector<HTMLElement>('.next-step')?.innerText !== n, n) }
    await page.getByRole('button', { name: 'New task' }).tap(); await page.getByRole('button', { name: 'Tomorrow' }).tap()
    const what = page.getByRole('textbox', { name: 'What, and when' }); await what.waitFor(); is('a likely word stands there as a hint, and the keyboard is in the line', await what.evaluate((it: HTMLInputElement) => document.activeElement === it && it.value === '' && it.placeholder.length > 0))
    await page.keyboard.type('Send the price'); await page.keyboard.press('Enter'); await page.locator('.next-step').getByRole('button', { name: 'Done' }).waitFor()
    is('a day that is picked is the next step at once', (await page.locator('.next-step').count()) === 1 && (await page.locator('.next-step').innerText()).includes('Send the price'))
    is('the next step says what is to be done', (await page.innerText('.next-step')).includes('Send the price')); await page.getByRole('status').getByText(/^Send the price, /).waitFor(); await page.getByRole('button', { name: 'Undo' }).last().tap(); await page.locator('.next-step').waitFor({ state: 'detached' }); good++
  })
  await tells(page, 'somebody new', async () => {
    const name = `Trial Person${Date.now() % 100_000}`
    await aside.getByRole('button', { name: 'Add to people' }).tap(); await page.getByRole('combobox').fill(name); await page.getByRole('option', { name: `New: ${name}` }).tap()
    await painted(page); is('somebody new stands there at once', (await aside.innerText()).includes(name))
    await page.waitForSelector(`text=${name} added.`); await aside.locator('button[aria-expanded=false]:not([aria-haspopup])', { hasText: name }).tap(); await page.waitForTimeout(460); await aside.getByRole('button', { name: `More for ${name}` }).tap(); await page.getByRole('menuitem', { name: 'Remove from here' }).tap()
    await page.waitForFunction((name) => !document.querySelector<HTMLElement>('.aside')!.innerText.includes(name), name); good++
  })
  await tells(page, 'a file', async () => {
    const name = `Trial ${Date.now()}.txt`, chooser = page.waitForEvent('filechooser')
    await page.locator('.head-of').getByRole('button', { name: 'More', exact: true }).tap(); await page.getByRole('menuitem', { name: 'Add a file' }).tap(); await (await chooser).setFiles({ name, mimeType: 'text/plain', buffer: Buffer.alloc(1_500_000, 'network ') })
    await page.locator('article', { hasText: name }).getByRole('button', { name }).first().tap(); await page.waitForSelector(`a.file-card:has-text("${name}")`); good++
    await page.locator(`a.file-card:has-text("${name}")`).first().tap(); await page.waitForSelector('iframe')
    is('what is in a file is shown on its page', (await page.frameLocator('iframe').locator('body').innerText()).includes('network network'))
    await page.goBack(); await page.waitForSelector(`a.file-card:has-text("${name}")`)
    // Opened and closed twice it leaves one step ahead, and none that whoever goes back has to go through.
    const steps = () => page.evaluate(() => history.length), before = await steps(), there = page.url()
    for (const _ of [1, 2]) {
      await page.locator(`a.file-card:has-text("${name}")`).first().tap(); await page.waitForSelector('iframe')
      await page.keyboard.press('Escape'); await page.waitForSelector('iframe', { state: 'detached' }); await page.waitForURL(there)
    }
    is(`a file that is closed leaves nothing to go back through (${before}, ${await steps()})`, (await steps()) <= before + 1)
    await page.getByRole('button', { name: `More for ${name}` }).tap(); await page.getByRole('menuitem', { name: 'Move to trash' }).tap(); await page.waitForSelector(`a.file-card:has-text("${name}")`, { state: 'detached' }); good++
  })
  await tells(page, 'cells out of a sheet', async () => {
    // They come as words with a picture of them beside, and the words are what is meant.
    const text = page.getByRole('textbox', { name: 'Write a note' }), sent: string[] = []
    page.on('request', (one) => { if (one.postData()?.includes('"file"')) sent.push(one.postData()!) }); await text.focus()
    const left = await text.evaluate((it) => { const data = new DataTransfer(); data.setData('text/plain', 'Umeå\t12'); data.items.add(new File(['x'], 'image.png', { type: 'image/png' })); return it.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data })) })
    await painted(page); is('cells that are pasted in a text are its words, and no file', left && !sent.some((one) => one.includes('image.png')))
  })
  await tells(page, 'what has happened', async () => {
    await page.getByRole('navigation', { name: 'Show' }).getByRole('link', { name: /^Changes/ }).tap(); is('one sort of thing has an address', (await page.evaluate(() => location.href)).includes('told=changes'))
    const line = page.locator('.quiet-line[role=button]').first(); await line.focus(); await page.keyboard.press('Enter')
    is('a line opens by keyboard, and says so', (await line.getAttribute('aria-expanded')) === 'true')
    await reads(page, 'what has happened')
  })
  await close(page.context())
}

/** Search: by the keyboard on a desk, and by a finger on an unfolded phone. */
const line = async () => {
  const page = await opens('/customers'), field = page.getByRole('combobox'), names = () => page.locator('#offers [role=row][id]').allInnerTexts(), here = () => new URL(page.url()).pathname
  const active = () => page.evaluate(() => { const it = document.activeElement!, id = it.getAttribute('aria-activedescendant'); return id ? document.getElementById(id)!.innerText.split('\n')[0]! : it.tagName })
  const finds = async (letters: string) => {
    await page.keyboard.type(letters)
    await page.locator('#offers [role=row][id]').filter({ hasText: letters }).first().waitFor()
  }
  await tells(page, 'the line', async () => {
    // Safari 26.0 ends what it reads with an empty line.
    const first = (await page.locator('[role=row] a').first().innerText()).trim().split('\n').at(-1)!, half = first.slice(0, 5)
    await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await reads(page, 'the line before anything is written')
    await finds(half)
    is(`half a word finds a customer (${half}: ${(await names())[0]})`, (await names())[0]!.includes(half)); await reads(page, 'the line with what it has found')
    const box = await page.locator('#offers').boundingBox(); for (let n = 0; n < 9; n++) await page.keyboard.press('ArrowDown')
    const on = (await page.locator('#offers [aria-selected=true]').boundingBox())!
    is('what the arrows have come to is seen', on.y >= box!.y - 1 && on.y + on.height <= box!.y + box!.height + 1)
    await page.keyboard.press('Escape'); await gone(page, '#offers'); is('Escape closes it, and one is where one was', !(await page.$('#offers')) && here() === '/customers')
    await page.keyboard.press('ControlOrMeta+k'); await finds(first); await page.keyboard.press('Tab'); await page.getByText('Set a date').first().waitFor(); await reads(page, 'what can be done with one')
    is('Tab shows what can be done with it, and the keyboard stays', /^Write a note/.test(await active()))
    await page.keyboard.type('set'); await page.keyboard.press('Enter'); await page.waitForSelector('[role=grid][aria-label=Days]'); await page.keyboard.press('Escape'); await gone(page, '[role=grid][aria-label=Days]')
    await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.keyboard.type('deals'); await page.keyboard.press('Enter'); await page.waitForURL((url) => url.pathname.endsWith('/deal'))
    is('a place is gone to by its name', true); await page.waitForSelector('[role=row][tabindex]')
    await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await finds(first); await page.keyboard.press('Enter'); await page.waitForURL(/customers\/[0-9a-f-]{36}/)
    is('Enter opens what was found', true); await page.waitForFunction((name) => document.querySelector('aside,section')!.parentElement!.innerText.includes(name), first)
    await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.locator('#offers [role=row][id]').filter({ hasText: 'Move to trash' }).first().waitFor(); is('what is open can be worked with at once', (await names()).some((one) => one.startsWith('Move to trash'))); await page.keyboard.press('Escape'); await gone(page, '#offers')
    // A deal from here is offered once, and its box stays open.
    await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.keyboard.type('new deal'); await page.waitForTimeout(300); await page.keyboard.press('Enter'); await page.waitForTimeout(400)
    is('a deal is begun with whom one stands on', await page.getByRole('textbox', { name: 'New deal' }).isVisible()); await page.keyboard.press('Escape'); await page.waitForTimeout(80); if (await page.$('#offers')) await page.keyboard.press('Escape'); await gone(page, '#offers')
    // Whoever writes a command of the screens before these and presses Enter, as they always have, makes nothing by it.
    const new_ones: string[] = [], hears = (one: { url(): string; postData(): string | null }) => { if (one.url().endsWith('/do') && one.postData()?.includes('"make":true')) new_ones.push(one.postData()!) }
    page.on('request', hears)
    for (const words of [`Create person`, 'Shared inbox', `Nobody ${Date.now()}`]) { await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.keyboard.type(words); await page.waitForTimeout(400); await page.keyboard.press('Enter'); await page.waitForTimeout(300); await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); if (await page.$('#offers')) await page.keyboard.press('ControlOrMeta+k'); await gone(page, '#offers') }
    is(`Enter alone makes nothing, whatever is written (${new_ones.length})`, new_ones.length === 0); page.off('request', hears)
    // They lead where they did.
    await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.keyboard.type('Create person'); await page.locator('#offers [aria-selected=true]', { hasText: 'New person' }).waitFor(); await page.keyboard.press('Enter')
    is('Create person opens the form for one, and nothing stands in it', (await page.getByRole('textbox', { name: 'New person' }).inputValue()) === ''); await page.keyboard.press('Escape'); await gone(page, '#offers')
    await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.keyboard.type('Shared inbox'); await page.locator('#offers [aria-selected=true]', { hasText: 'Shared inbox' }).waitFor(); await page.keyboard.press('Enter'); await page.waitForURL(/today\?tray=team/); is('and Shared inbox goes to the conversations', true)
    // What one had open is first when one comes back, by its name, though this browser keeps only its id.
    await page.goto(`${at}/deal`); await page.waitForSelector('[role=row][tabindex]'); await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.locator('#offers [role=row][id]', { hasText: first }).waitFor()
    is(`what one had open just now stands first (${(await names())[0]})`, (await names())[0]!.includes(first) && !(await page.evaluate(() => JSON.stringify(localStorage))).includes(first)); await page.keyboard.press('ControlOrMeta+Enter'); await page.waitForURL(/customers\/[0-9a-f-]{36}/); await page.locator('aside').waitFor()
    // Somebody who is in the middle of a value has it saved, as when they leave it in any other way.
    const city = `Linby ${Date.now() % 100_000}`; await page.locator('aside').getByRole('link', { name: 'Details' }).click(); await written(page, 'City', city); await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); is('Ctrl K in the middle of a value saves it', (await holds(page, 'City')) === city)
    await page.keyboard.press('ControlOrMeta+k'); await gone(page, '#offers'); is('and the same key closes the line', !(await page.$('#offers')))
    // Whoever looks something up in the middle of a note goes on where they were in it.
    await page.locator('aside').getByRole('link', { name: 'History' }).click(); const note = page.getByRole('textbox', { name: 'Write a note' }); await note.click(); await page.keyboard.type('before after'); for (let n = 0; n < 5; n++) await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.keyboard.press('Escape'); await gone(page, '#offers'); await page.keyboard.type('and ')
    is(`after the line one writes on where one was (${await wrote(note)})`, (await wrote(note)) === 'before and after'); await note.fill('')
    const mail = `a${Date.now()}@example.test`; await page.goto(`${at}/people?columns=name,more_emails`); await page.locator('[role=row][tabindex]').nth(7).focus(); for (const key of ['ArrowRight', 'ArrowRight', 'Enter']) await page.keyboard.press(key)
    await page.locator('[popover=auto] textarea').waitFor(); await page.locator('[popover=auto] textarea').fill(mail); await page.keyboard.press('ControlOrMeta+k'); await field.waitFor(); await page.keyboard.press('Escape')
    is('and so is what stands in a box of several lines', await page.locator('[role=row]', { hasText: mail }).first().waitFor().then(() => true, () => false))
    await page.locator('body').click({ position: { x: 2, y: 2 } }); await page.keyboard.press('?'); await page.getByRole('dialog', { name: 'Keys' }).waitFor(); await reads(page, 'the page of keys')
  })
  await close(page.context())
  const held = await opens('/customers', { width: 950 })
  await tells(held, 'the line by a finger', async () => {
    const press = (what: ReturnType<Page['locator']>) => engine === 'firefox' ? what.click() : what.tap()
    await press(held.getByRole('button', { name: 'Search' })); await held.getByRole('combobox').waitFor(); await held.keyboard.type('bygg')
    await press(held.locator('#offers').getByRole('button', { name: /^Actions for/ }).first()); await held.getByText('Set a date').first().waitFor(); await reads(held, 'what can be done, by a finger')
    await press(held.getByRole('button', { name: 'Back' })); await held.getByText('Set a date').first().waitFor({ state: 'detached' }); is('and there is a way back', !(await held.getByText('Set a date').count()))
    await press(held.getByRole('button', { name: 'Close', exact: true })); await gone(held, '#offers'); is('and a way out', !(await held.$('#offers')))
  })
  await close(held.context())
}

/** Thrown away, put back, and erased for good, of a customer made for it. */
const trash = async () => {
  const page = await opens('/customers?view=all'), name = `Slängd ${Date.now()}`, row = page.locator('[role=row][tabindex]', { hasText: name })
  const opens_menu = async () => { await row.waitFor(); await row.click({ button: 'right', position: { x: 300, y: 18 } }) }, does = async (what: string) => { await opens_menu(); await page.getByRole('menuitem', { name: what }).click() }
  await tells(page, 'the trash', async () => {
    const said = await page.context().request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes: [{ kind: 'company', id: crypto.randomUUID(), make: true, set: { name } }] } }] } }); if (!said.ok()) throw new Error(await said.text())
    await page.goto(`${at}/customers?view=all&words=${encodeURIComponent(name)}`); await does('Move to trash'); await row.waitFor({ state: 'detached' }); await page.getByText('Moved to the trash.').waitFor()
    await page.goto(`${at}/trash`); await page.locator('main').getByRole('link', { name: /^Companies/ }).waitFor(); await reads(page, 'the trash')
    await page.locator('main').getByRole('link', { name: /^Companies/ }).click(); await row.waitFor(); is('what was thrown away lies there', true); await reads(page, 'a list of what lies there')
    await does('Restore'); await row.waitFor({ state: 'detached' }); await page.getByText('Restored.').waitFor()
    await page.goto(`${at}/customers?view=all&words=${encodeURIComponent(name)}`); await row.waitFor(); is('and is back in its list once it is restored', true)
    await does('Move to trash'); await page.getByText('Moved to the trash.').waitFor(); await page.goto(`${at}/customers?view=all&trashed=yes&words=${encodeURIComponent(name)}`); await does('Erase for good')
    const sure = page.getByRole('dialog', { name: 'Erase for good' }); await sure.waitFor(); await reads(page, 'the question before something is erased')
    is('it is asked by name, with the keyboard on what does nothing', (await sure.innerText()).includes(name) && (await page.evaluate(() => document.activeElement?.textContent)) === 'Keep it')
    await page.keyboard.press('Escape'); await page.waitForTimeout(100); is('Escape erases nothing', await row.count() === 1)
    await does('Erase for good'); await sure.getByRole('button', { name: 'Erase for good' }).click(); await page.getByText('Erased.').waitFor()
    is('no way back is offered', !(await page.getByRole('button', { name: 'Undo' }).count())); await page.reload(); await page.waitForTimeout(500); is('and it is gone', await row.count() === 0)
  })
  await page.context().close()
}

/** Everything about somebody who was made for it: what has to be decided on, the file that they are given, and that they are gone for good while what others share stays. */
const forgotten = async () => {
  const page = await opens('/people', { width: 950 }), id = () => crypto.randomUUID(), [nora, bo, shared, named] = [id(), id(), id(), id()], stamp = Date.now() % 1_000_000
  const does = async (name: string, input: object) => { const said = await page.context().request.post(`${at}/do`, { data: { id: id(), steps: [{ do: name, with: input }] } }); if (!said.ok()) throw new Error(await said.text()); return (await said.json()).answers[0] }
  await tells(page, 'everything about somebody', async () => {
    const about = (item: string, target: string) => ({ kind: 'about', id: id(), make: true, set: { item, target } })
    await does('change', { changes: [
      { kind: 'person', id: nora, make: true, set: { given: 'Nora', family: `Borta${stamp}`, email: `nora${stamp}@example.test` } }, { kind: 'person', id: bo, make: true, set: { given: 'Bo', family: `Kvar${stamp}` } },
      { kind: 'note', id: shared, make: true, set: { body: 'Lunch with the two of them' } }, about(shared, nora), about(shared, bo), { kind: 'note', id: named, make: true, set: { body: `Ask nora${stamp}@example.test` } }, about(named, bo),
    ] })
    await page.keyboard.press('ControlOrMeta+k'); await page.getByRole('combobox').waitFor(); await page.keyboard.type(`borta${stamp}`); await page.locator('#offers [role=row][id]', { hasText: 'Nora' }).waitFor(); await page.keyboard.press('Tab')
    await page.getByText('Everything about this person').first().click(); await page.waitForURL(/everything/); await page.getByText('2 records awaiting review').waitFor(); await reads(page, 'everything about somebody')
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download what you may see' }).click()])
    is('all of it is one file', file.suggestedFilename() === `Nora Borta${stamp}.zip` && !(await file.failure()))
    is('nobody is erased before all is said', !(await page.getByRole('button', { name: 'Erase', exact: true }).count()))
    await page.getByRole('group', { name: 'Lunch with the two of them' }).getByRole('button', { name: 'Stays' }).click(); await page.getByRole('group', { name: `Ask nora${stamp}@example.test` }).getByRole('button', { name: 'Goes with them' }).click()
    await page.getByRole('button', { name: 'Erase', exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Erase for good' }).click(); await page.getByText('Person permanently erased').waitFor()
    const left = async (kind: string, ids: string[]) => (await does('find', { kind, fields: [], where: { field: 'id', is: ids } })).rows.map((one: { id: string }) => one.id)
    is('they are gone, and what only named them', JSON.stringify([await left('person', [nora, bo]), await left('note', [shared, named])]) === JSON.stringify([[bo], [shared]]))
  })
  await page.context().close()
}

const motion = async () => {
  const page = await opens('/customers?view=all')
  const rows = page.locator('[role=row][tabindex]'), word = `Lind${Date.now()}`
  const changes = ['A', 'B', 'C'].map(letter => ({ kind: 'company', id: crypto.randomUUID(), make: true, set: { name: word + ' ' + letter } }))
  const made = await page.context().request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes } }] } })
  if (!made.ok()) throw Error(await made.text())
  await page.goto(`${at}/customers?view=all&words=${word}`)
  await rows.nth(2).waitFor()
  const moves = (one: Locator) => one.evaluate(el => {
    const look = getComputedStyle(el)
    return look.animationName !== 'none' && look.animationDuration === '0.12s'
  })
  for (const less of [false, true]) await tells(page, less ? 'less motion' : 'motion', async () => {
    await page.emulateMedia({ reducedMotion: less ? 'reduce' : 'no-preference' })
    const row = rows.first()
    await row.focus()
    await page.keyboard.press('x')
    is('a tick is drawn unless less motion is wanted', await moves(row.locator('.picked-mark .sign')) === !less)
    await page.keyboard.press('Escape')
    await row.click({ button: 'right', position: { x: 120, y: 16 } })
    const menu = page.locator('[popover=auto]:popover-open').first()
    is('a menu comes from the press unless less motion is wanted', await moves(menu) === !less)
    const seen = await row.evaluateHandle(one => {
      const list = one.parentElement!, below = one.nextElementSibling!, result = { closes: false, rises: false }
      const watch = new MutationObserver(() => {
        if (one.isConnected) return
        watch.disconnect()
        const moves = (el: Element | null) => !!el?.getAnimations().some(a => a.effect?.getTiming().duration === 120)
        result.closes = moves(list.querySelector('[inert][aria-hidden=true]'))
        result.rises = moves(below)
      })
      watch.observe(list, { childList: true })
      return result
    })
    await menu.getByRole('menuitem', { name: 'Move to trash' }).click()
    is('the menu is gone at once', !await menu.count())
    await rows.nth(less ? 1 : 2).waitFor({ state: 'detached' })
    const { closes, rises } = await seen.jsonValue()
    is('a removed row closes and the next moves up unless less motion is wanted', closes === !less && rises === !less)
    await gone(page, '[data-rows] > [inert]')
  })
  await close(page.context())
}

const names = async () => {
  const page = await opens('/people', { width: 950, touch: false })
  const nav = page.locator('nav').first(), search = nav.getByRole('button', { name: 'Search', exact: true })
  const tip = page.getByRole('tooltip'), people = nav.getByRole('link', { name: 'People', exact: true })
  await tells(page, 'the names of signs', async () => {
    is('there is no name to draw before it is asked for', !await tip.count() && !await search.getAttribute('title'))
    await search.hover()
    await page.waitForTimeout(180)
    is('a pointer on its way sees nothing', !await tip.count())
    await tip.waitFor()
    const key = engine === 'webkit' ? '⌘ K' : 'Ctrl K'
    is('the name and key stand beside the sign', (await tip.textContent()) === 'Search' + key && await tip.evaluate(el => {
      const box = el.getBoundingClientRect()
      return box.left >= document.querySelector('nav [aria-keyshortcuts]')!.getBoundingClientRect().right - 1 && getComputedStyle(el).fontSize === '12px'
    }))
    const on = await middle(page, '[role=tooltip]')
    await page.mouse.move(on.x, on.y)
    is('a pointer can go into the name and reach what lies under it', await tip.isVisible() && await tip.evaluate(el => getComputedStyle(el).pointerEvents === 'none'))
    await people.hover()
    is('the next sign tells its name at once', await tip.isVisible() && (await tip.textContent()) === 'PeopleG P')
    await page.keyboard.press('Escape')
    is('Escape puts the name away', !await tip.count())
    await search.focus()
    await page.keyboard.press('Tab')
    await tip.waitFor()
    is('the keyboard has the name of the sign it reached', await tip.evaluate(el => el.firstChild!.textContent === document.activeElement!.getAttribute('aria-label')))
    await page.keyboard.press('Escape')
    is('the key leaves focus where it was', !await tip.count() && await nav.locator(':focus').count())
    await people.hover()
    await tip.waitFor()
    await page.locator('[role=grid]').evaluate(el => { el.scrollTop += 280 })
    await gone(page, '[role=tooltip]')
    is('scrolling puts the name away', true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await search.hover()
    is('with less motion the name comes at once, without a fade', await tip.isVisible() && await tip.evaluate(el => !el.getAnimations().length))
    await page.keyboard.press('g')
    await page.keyboard.press('c')
    await page.waitForURL(url => url.pathname === '/customers')
    is('a name never follows a key to another page', !await tip.count())
    await page.goto(at + '/people')
    const faces = page.locator('[role=row][tabindex] a [data-hint]')
    await faces.nth(1).hover()
    await tip.waitFor()
    const above = await middle(page, '[role=tooltip]')
    await page.mouse.click(above.x, above.y)
    await page.waitForURL(url => url.pathname.startsWith('/people/'))
    is('one press through the name reaches the person above', !await tip.count())
  })
  await close(page.context())
}

/** The keys that people had in their fingers before these screens: `G` and a letter, `/`, and those of a record that is open beside its list. */
const keys = async () => {
  const page = await opens('/customers?view=all'), at_ = () => { const to = new URL(page.url()); return to.pathname + to.search }, press = (key: string) => page.keyboard.press(key), row = () => page.locator('[role=row][tabindex="0"]').first()
  const comes = (path: string) => page.waitForURL((url) => url.pathname === path).then(() => true, () => false)
  const active = () => page.evaluate(() => document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.getAttribute('placeholder') ?? document.activeElement!.tagName)
  await tells(page, 'the keys', async () => {
    await row().waitFor()
    await page.locator('main').focus()
    await press('/'); is(`/ goes to the search of the list after skipping the menu (${await active()})`, await page.waitForFunction(() => document.activeElement!.tagName === 'INPUT').then(() => true, () => false))
    await page.keyboard.type('gp'); await page.waitForTimeout(450); is('in a field they are letters', at_().startsWith('/customers') && (await page.locator('input:focus').inputValue()) === 'gp'); await page.locator('input:focus').fill('')
    await row().focus(); await press('g'); await press('p'); is('G and P go to people from a row', await comes('/people'))
    for (const [letter, path] of [['d', '/deal'], ['c', '/customers'], ['n', '/note'], ['f', '/figures'], ['s', '/settings'], ['t', '/today']] as const) { await page.waitForTimeout(350); await press('g'); await page.waitForTimeout(80); await press(letter); is(`G and ${letter.toUpperCase()} go to ${path} (${at_()})`, await comes(path)) }
    if (engine === 'chromium') {
      const session = await page.context().newCDPSession(page)
      const { entries } = await session.send('Page.getNavigationHistory')
      await session.detach()
      for (const [path, title] of [['/people', 'People'], ['/deal', 'Deals']] as const) {
        is(`history keeps the title of ${path}`, entries.some(one => new URL(one.url).pathname === path && one.title === `${title} · Scope`))
      }
    }
    is('and T to the tasks', at_() === '/today?only=task')
    await press('/'); is('/ searches everything where there is no list', await page.locator('#offers').waitFor().then(() => true, () => false)); await press('Escape'); await gone(page, '#offers')
    await page.waitForTimeout(400); await page.keyboard.type('gods'); await page.waitForTimeout(450); await page.keyboard.type('ago'); await page.waitForTimeout(450); is(`a word that nothing takes leads nowhere (${at_()})`, at_() === '/today?only=task')
    await page.goto(`${at}/customers?view=all`); await row().waitFor(); await page.locator('main').focus(); await press('j'); is('J leads into the list when nothing has the keyboard', await page.waitForFunction(() => document.activeElement!.matches('[role=row]')).then(() => true, () => false)); await press('j'); await press('k')
    await row().focus(); await press('Enter'); await page.locator('aside').waitFor(); const first = at_()
    await row().focus(); await press('Alt+ArrowDown'); is('Alt and the arrow down open the next one from a row', await page.waitForURL((url) => url.pathname + url.search !== first && url.pathname.length > 30).then(() => true, () => false)); const second = at_()
    await press('Alt+ArrowUp'); is('and the arrow up the one before', await page.waitForURL((url) => url.pathname + url.search === first).then(() => true, () => false) && second !== first)
    await row().focus(); await press('j'); is('J goes to the next one with one open', await page.waitForURL((url) => url.pathname + url.search === second).then(() => true, () => false)); await press('k'); is('and K to the one before, from the record', await page.waitForURL((url) => url.pathname + url.search === first).then(() => true, () => false))
    const writes = page.getByRole('textbox', { name: 'Write a note' }); await writes.click(); await page.keyboard.type('jk'); is(`in a note they are letters (${await wrote(writes)})`, at_() === first && (await wrote(writes)) === 'jk'); await writes.fill('')
    await row().focus(); await press('Escape'); is(`Escape on a row closes what is open (${at_()})`, await comes('/customers') && await page.locator('aside').waitFor({ state: 'detached' }).then(() => true, () => false))
    await row().focus(); await press('Enter'); await page.locator('aside').waitFor(); await page.evaluate(() => (document.activeElement as HTMLElement).blur()); await press('Escape'); is('and so it does when nothing has the keyboard', await comes('/customers'))
    await press('ControlOrMeta+k'); await page.locator('#offers').waitFor(); await page.keyboard.type('people'); is('the line says which keys lead to a place', await page.locator('#offers kbd', { hasText: 'G then P' }).waitFor({ state: 'attached' }).then(() => true, () => false)); await press('Escape'); await gone(page, '#offers')
    await row().waitFor(); const rows = page.locator('[role=row][tabindex]'); await rows.nth(1).focus(); await press('x'); await rows.nth(3).focus(); await press('Shift+X'); is('Shift and X pick as far as there', await page.getByText('3 picked').waitFor().then(() => true, () => false)); await press('Escape'); await page.locator('[role=toolbar]').waitFor({ state: 'detached' })
    await row().focus(); await press('ControlOrMeta+Enter'); await page.locator('aside').waitFor(); is('Ctrl Enter opens a row beside the list', at_().includes('/customers/') && !at_().includes('full=yes'))
    await page.locator('aside h1, aside h2, aside button').first().focus(); await press('ControlOrMeta+Enter'); is('and from there by itself', await page.waitForURL(/full=yes/).then(() => true, () => false)); await press('Escape'); await comes('/customers')
    // Whoever types in a field of what is open and presses the key that saves a note has not lost what they typed.
    await row().focus(); await press('ControlOrMeta+Enter'); await page.locator('aside').waitFor(); await page.locator('aside').getByRole('link', { name: 'Details' }).click(); await value(page, 'City').click(); const typed = `Ny ${Date.now() % 100_000}`; await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(typed); await press('ControlOrMeta+Enter'); await page.waitForTimeout(200)
    is(`Ctrl Enter in a field takes nothing away (${await page.evaluate(() => (document.activeElement as HTMLInputElement).value)})`, !at_().includes('full=yes') && await page.evaluate(() => (document.activeElement as HTMLInputElement).value) === typed); await press('Escape'); await press('Escape'); await comes('/customers')
    // Nor from a button beside what was typed: Save of a box with several lines, which stands on top of the list.
    await page.goto(`${at}/people?columns=name,more_emails`); await page.locator('[role=row][tabindex]').nth(9).focus(); for (const key of ['ArrowRight', 'ArrowRight', 'Enter']) await press(key)
    const box = page.locator('[popover=auto] textarea'); await box.waitFor(); await box.fill('someone@example.test'); await press('Tab'); const from = at_(); await press('ControlOrMeta+Enter'); await page.waitForTimeout(200)
    is(`Ctrl Enter on Save beside a longer text leaves it where it is (${at_()})`, at_() === from && await box.inputValue().catch(() => '') === 'someone@example.test'); await box.fill('').catch(() => {}); await press('Escape')
    // Nor from a button beside a text that no browser keeps, such as the day of a confidential note. Few may write one, so a text of that sort is put there by hand.
    await page.goto(`${at}/customers?view=all`); await row().focus(); await press('Enter'); const aside = page.locator('aside'); await aside.waitFor(); await aside.getByRole('link', { name: 'Details' }).waitFor(); const beside = at_()
    await aside.evaluate((it) => { const text = document.createElement('textarea'); text.id = 'typed'; text.value = 'Wants to leave in May'; it.append(text) }); await aside.locator('button').first().focus(); await press('ControlOrMeta+Enter'); await page.waitForTimeout(200)
    is('Ctrl Enter on a button leaves a page where something typed stands', at_() === beside && await page.locator('#typed').inputValue() === 'Wants to leave in May')
    await page.locator('#typed').evaluate((it) => it.remove()); await aside.locator('button').first().focus(); await press('ControlOrMeta+Enter'); is('and leads on once nothing does', await page.waitForURL(/full=yes/).then(() => true, () => false))
    const offers = page.locator('#offers [role=row][id]'), sorts = async () => new Set(await offers.evaluateAll((all) => all.map((one) => (one as HTMLElement).innerText.trim().split('\n').at(-1)!.trim())))
    await press('ControlOrMeta+k'); await page.getByRole('combobox').waitFor(); await page.keyboard.type('an'); await offers.first().waitFor(); await page.getByRole('group', { name: 'Only one kind' }).getByRole('button', { name: 'People' }).click(); await page.waitForTimeout(200)
    is(`a press leaves one kind (${[...await sorts()]})`, [...await sorts()].join() === 'Person' && await page.evaluate(() => document.activeElement?.getAttribute('role')) === 'combobox'); await reads(page, 'the line with one kind'); await page.screenshot({ path: `${pictures}/narrowed.png` })
    await press('Escape'); await gone(page, '#offers')
    await page.goto(`${at}/people`); await rows.nth(2).waitFor(); await rows.nth(1).focus(); await press('x'); await rows.nth(2).focus(); await press('x'); await press('f'); is('F on one of two that are picked keeps both', await page.getByText('2 added to favorites.').waitFor().then(() => true, () => false))
    await press('f'); is('and pressed again it lets go of both', await page.getByText('2 removed from favorites.').waitFor().then(() => true, () => false)); await press('Escape')
    const menu = page.getByRole('navigation', { name: 'Pages' }), list = page.locator('[role=grid]'), wide = async (what: ReturnType<Page['locator']>) => Math.round((await what.boundingBox())!.width), folds = async (words: string) => { await press('ControlOrMeta+k'); await page.getByRole('combobox').waitFor(); await page.keyboard.type(words); await page.locator('#offers [aria-selected=true]', { hasText: /fold/i }).waitFor(); await press('Enter'); await gone(page, '#offers'); await page.waitForTimeout(200) }
    const [was, had] = [await wide(menu), await wide(list)]; await folds('Collapse sidebar'); is(`the menu folds to its signs, and the list has the room (${was} ${await wide(menu)}, ${had} ${await wide(list)})`, await wide(menu) < 90 && await wide(list) - had === was - await wide(menu)); await reads(page, 'the menu when it is folded')
    await page.reload(); await rows.first().waitFor(); is('it stays so after a reload', await wide(menu) < 90); await folds('Unfold the menu'); is('and comes back', await wide(menu) === was)
    await press('?'); await page.getByRole('dialog', { name: 'Keys' }).waitFor(); is('and the page of keys has them', await page.getByRole('dialog', { name: 'Keys' }).getByText('G then D').isVisible()); await reads(page, 'the page of keys, with those of two letters'); await page.screenshot({ path: `${pictures}/keys.png` })
  })
  const phone = await opens('/customers', { width: 390 })
  await tells(phone, 'leaving a search inside a menu', async () => {
    const display = phone.getByRole('button', { name: 'Display', exact: true })
    const columns = phone.getByRole('menuitem', { name: 'Columns', exact: true })
    const search = phone.getByRole('combobox', { name: 'Columns' })
    const focused = (one: Locator) => one.evaluate(el => el === document.activeElement)
    await display.focus()
    await phone.keyboard.press('Enter')
    await columns.waitFor()
    const count = await phone.locator('[role=menu] button').count()
    for (let i = 0; i < count && !await focused(columns); i++) await phone.keyboard.press('ArrowDown')
    await phone.keyboard.press('Enter')
    is('a keyboard press puts the cursor in the search', await focused(search))
    await phone.keyboard.type('name')
    await phone.keyboard.press('Escape')
    await painted(phone)
    is('one Escape goes back to the same menu row', await focused(columns))
    await phone.keyboard.press('ArrowDown')
    await phone.keyboard.press('ArrowUp')
    is('the arrows continue from that row', await focused(columns))
    await phone.keyboard.press('Escape')
    await painted(phone)
    is('the next Escape goes back to the button', await focused(display) && !await phone.locator(':popover-open').count())
  })
  await close(phone.context())
  await tells(page, 'leaving a popup by Tab', async () => {
    await page.goto(at + '/customers?view=all')
    await page.getByRole('button', { name: 'New company' }).click()
    const dialog = page.getByRole('dialog', { name: 'New company' })
    const name = dialog.getByRole('textbox').first()
    await name.fill('First letters')
    await press('Tab')
    is('a step within it goes to Save', await dialog.getByRole('button', { name: 'Save' }).evaluate((el) => document.activeElement === el))
    await press('Tab'); await press('Tab')
    await painted(page)
    is('Tab cannot throw away a half written name', await name.isVisible() && await name.inputValue() === 'First letters')
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await dialog.waitFor({ state: 'hidden' })
    await page.getByRole('button', { name: 'New company' }).click()
    await name.waitFor()
    await press('Shift+Tab')
    is('Shift Tab in an empty form goes to Cancel', await dialog.getByRole('button', { name: 'Cancel' }).evaluate((el) => el === document.activeElement))
    await press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await page.locator('[role=row][tabindex]').nth(2).click({ button: 'right' })
    const menu = page.locator('[popover=auto]:popover-open [role=menuitem]')
    await menu.last().focus()
    await press('Tab')
    await menu.last().waitFor({ state: 'hidden' })
    is('a menu of choices closes when Tab leaves it', !await page.locator('[popover=auto]:popover-open').count())
    await page.goto(at + '/task?view=all&sort=due')
    await page.getByRole('button', { name: 'Save list' }).click()
    const title = page.getByRole('textbox', { name: 'Save list' })
    await title.fill('This month'); await press('Shift+Tab'); await painted(page)
    is('Shift Tab leaves a name for the list intact', await title.isVisible() && await title.inputValue() === 'This month')
  })
  const recruiter = await opens('/application', { as: 'recruiter' })
  await tells(recruiter, 'choosing an applicant', async () => {
    await recruiter.getByRole('button', { name: 'New application' }).click()
    const who = recruiter.getByRole('combobox', { name: 'New application' })
    await who.fill('Ada Lind'); await recruiter.keyboard.press('Tab'); await painted(recruiter)
    is('Tab leaves the name in the picker', await who.isVisible() && await who.inputValue() === 'Ada Lind')
  })
  await close(recruiter.context())
  const admin = await opens('/application', { as: 'admin' })
  await tells(admin, 'an earlier answer', async () => {
    await admin.goto(at + '/news')
    await admin.getByRole('button', { name: 'New news' }).click()
    const form = admin.locator('[popover=auto]:popover-open').last()
    await form.getByRole('textbox').fill('Our new office')
    await form.getByRole('button', { name: 'Save' }).click()
    await form.getByRole('grid').waitFor()
    await form.getByRole('textbox').focus()
    await admin.keyboard.press('Shift+Tab')
    await painted(admin)
    is('the day still to be given keeps the title', await form.evaluate(el => el.contains(document.activeElement)))
    await form.getByRole('button', { name: 'Cancel' }).click()
    await form.waitFor({ state: 'hidden' })
  })
  await close(admin.context())
  await close(page.context())
}

/** How somebody wants it: the panel's width, where a record opens, how dates and times are written, and the size of everything. It is put back as it was, since others play as the same colleague. */
const liked = async () => {
  const page = await opens('/customers?view=all', { as: 'admin' }), panel = page.locator('aside'), wide = async () => Math.round((await panel.boundingBox())!.width), row = () => page.locator('[role=row][tabindex="0"]').first()
  const likes = async (label: string, option: string) => { await page.goto(`${at}/settings/look`); const one = page.getByRole('radiogroup', { name: label }).getByRole('radio', { name: option, exact: true }); await one.click(); await page.waitForFunction(([l, o]) => [...document.querySelectorAll('[role=radiogroup]')].some((g) => g.getAttribute('aria-label') === l && [...g.querySelectorAll('[role=radio][aria-checked=true]')].some((r) => r.textContent === o)), [label, option]) }
  await tells(page, 'how somebody wants it', async () => {
    await row().focus(); await page.keyboard.press('Enter'); await panel.waitFor(); const was = await wide(), edge = page.getByRole('separator', { name: 'Panel width' }), box = (await edge.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, 400); await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 - 120, 400, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(150)
    is(`the edge is dragged, and the panel is as much wider (${was} ${await wide()})`, Math.abs(await wide() - was - 120) < 3)
    await edge.focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); is(`and an arrow moves it (${await wide()})`, Math.abs(await wide() - was - 104) < 3)
    await page.reload(); await panel.waitFor(); is('it is so after a reload', Math.abs(await wide() - was - 104) < 3)
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('[role=grid]')!.getBoundingClientRect().right <= document.querySelector('aside')!.getBoundingClientRect().left + 1); is('and the list ends where it begins', fits)
    await edge.dblclick(); await page.waitForTimeout(150); is(`a double press makes it as it was (${await wide()})`, Math.abs(await wide() - was) < 3)
    const clear = async () => { const handle = (await edge.boundingBox())!; return handle.width >= 24 && handle.x >= (await panel.boundingBox())!.x }
    is('the grip leaves the list scrollbar free', await clear())
    await edge.click({ button: 'right' })
    const pixels = page.getByRole('textbox', { name: /Width in pixels/ })
    await pixels.fill('414')
    await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
    await page.waitForSelector('[data-widen="panel open"][aria-valuenow="414"]')
    is('a number sets the width without dragging', Math.abs(await wide() - 414) < 2)
    await edge.dblclick()
    await likes('Records open', 'On a separate page'); await page.goto(`${at}/customers?view=all`); await page.locator('[role=row] a').first().click(); is('a press opens a record by itself for whoever wants that', await page.waitForURL(/full=yes/).then(() => true, () => false)); await likes('Records open', 'Beside the list')
    await page.goto(`${at}/customers?view=all`); await page.getByRole('gridcell').filter({ hasText: /^(?:[A-Z][a-z]{2} )?\d{1,2} [A-Z][a-z]{2}(?: 20\d\d)?$/ }).first().waitFor(); await likes('Dates', (await page.goto(`${at}/settings/look`), (await page.getByRole('radiogroup', { name: 'Dates' }).getByRole('radio', { name: /^\d{4}-\d{2}-\d{2}$/ }).innerText())))
    await page.goto(`${at}/customers?view=all`); is('dates are written as they want them', await page.getByRole('gridcell').filter({ hasText: /^(?:[A-Z][a-z]{2} |20\d\d-)\d\d-\d\d$/ }).first().waitFor().then(() => true, () => false))
    await page.goto(`${at}/settings/look`); await likes('Dates', await page.getByRole('radiogroup', { name: 'Dates' }).getByRole('radio', { name: /^\d{1,2} [A-Z][a-z]{2} \d{4}$/ }).innerText())
    for (const [size, high] of [['Larger', 45], ['Smaller', 32], ['As usual', 36]] as const) {
      await likes('Display size', size); await page.goto(`${at}/customers?view=all`); await row().waitFor(); await page.keyboard.press('Tab'); await row().focus(); await page.keyboard.press('End'); await page.waitForTimeout(400)
      const [tall, seen] = await page.evaluate(() => { const one = document.activeElement!.getBoundingClientRect(), list = document.querySelector('[role=grid]')!.getBoundingClientRect(); return [one.height, one.top >= list.top && one.bottom <= list.bottom + 1] })
      is(`${size}: a row is ${high} high, and the last one is where the list ends (${tall} ${seen})`, tall === high && seen); await page.screenshot({ path: `${pictures}/size-${size.replace(' ', '-')}.png` })
      if (size === 'Smaller') {
        await row().focus(); await page.keyboard.press('Enter'); await panel.waitFor()
        is('the grip keeps its target even at the smallest size', await clear())
      }
    }
  })
  await close(page.context())
}

/** What is half written stays with what it was written on, and nothing of it is lost. */
const halves = async () => {
  const page = await opens('/customers?view=all&words=granlunda'), said: string[] = []
  page.on('request', (one) => { if (one.url().endsWith('/do')) said.push(one.postData() ?? '') })
  await tells(page, 'half written', async () => {
    const names = page.locator('[role=row] a'), field = page.getByRole('textbox', { name: 'Name', exact: true })
    await names.nth(1).click(); await page.waitForSelector('aside article'); const first = await holds(page, 'Name')
    await names.nth(2).click(); await page.waitForFunction((was) => document.querySelector('aside [data-is~=title]')!.textContent !== was, first); const second = await holds(page, 'Name')
    await value(page, 'Name').click(); await page.keyboard.press('End'); await page.keyboard.type(' X')
    // The WebKit that is tried here takes back no letters at all: in a bare field without us it does nothing at Control, at Meta or when asked by name (`execCommand`). There it is only seen that we
    // leave the key to the browser, which is what it takes on a Mac.
    await page.evaluate(() => addEventListener('keydown', (event) => { if (event.key === 'z') (globalThis as any).undoKey = event }))
    await page.keyboard.press('ControlOrMeta+z')
    const left = await page.evaluate(() => (globalThis as any).undoKey?.defaultPrevented === false)
    is(`the field takes back its own letters (${await field.inputValue()})`, left && (engine === 'webkit' || (await field.inputValue()) !== `${second} X`) && !said.some((one) => one.includes('"undo"')))
    await field.fill(`${second} Y`); await page.goBack()
    await page.getByText('Name is saved.', { exact: true }).waitFor()
    is('a name that is half typed does not come along to another company', (await holds(page, 'Name')) === first)
    const saved = said.find((one) => one.includes(`"set":{"name":"${second} Y"},"from":{"name":"${second}"}`))
    is('and is saved where it was typed', !!saved)
    await aside_of(page); await page.keyboard.press('ControlOrMeta+z')
    await page.getByText('Undone.', { exact: true }).waitFor()
    is('outside of a field that key takes back the saved change', saved && said.some((one) => one.includes(`"do":"undo","with":{"call":"${JSON.parse(saved).id}"}`)))
    await page.waitForFunction((name) => [...document.querySelectorAll('[role=row] a')].some((one) => one.lastElementChild!.textContent === name), second)
    is('the original name is back on its row', (await rows(page)).includes(second))
    // The line is cut while a note is on its way.
    const text = page.getByRole('textbox', { name: 'Write a note' })
    await page.route('**/do', (one) => one.abort()); await text.fill('A long note'); await page.getByRole('button', { name: 'Save', exact: true }).click()
    is('a note that is sent leaves room for the next', (await wrote(text)) === '')
    await page.reload().catch(() => {}); await page.unroute('**/do'); await page.reload(); await page.waitForSelector('aside')
    is('and is there again when the page was closed before the server had it', (await wrote(text)) === 'A long note')
    await text.fill('')
  })
  await close(page.context())
}

/** A finger on an unfolded phone. */
const finger = async () => {
  const page = await opens('/people', { width: 952, touch: true }), cdp = await page.context().newCDPSession(page)
  const touch = (type: string, x?: number, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: x === undefined ? [] : [{ x, y: y! }] })
  await tells(page, 'a finger', async () => {
    is('1,261 people and more stand in the list', Number(await page.locator('[role=grid]').getAttribute('aria-rowcount')) >= 1_262 && (await page.$$('[role=row][tabindex]')).length < 80)
    const search = await middle(page, 'nav button[aria-label="Search"]')
    await touch('touchStart', search.x, search.y)
    await page.getByRole('tooltip').waitFor()
    await touch('touchEnd')
    await painted(page)
    is('a finger that has read the name opens nothing', !await page.locator('[role=tooltip], [popover]:popover-open').count())
    const face = await middle(page, '[role=row][tabindex] a [data-hint]')
    await touch('touchStart', face.x, face.y); await page.waitForTimeout(700); await touch('touchEnd')
    await page.locator('[role=menuitem]').first().waitFor()
    is('holding a face still opens the row menu', !await page.getByRole('tooltip').count())
    await page.keyboard.press('Escape'); await gone(page, '[role=menu]')
    const [title, name] = [await middle(page, 'button:has-text("Job title")'), await middle(page, 'button:has-text("Name")')]
    await touch('touchStart', title.x, title.y); await page.locator('[data-lifted]').first().waitFor()
    is('what is held is lifted', !!(await page.$('[data-lifted]')))
    for (let i = 1; i <= 6; i++) await touch('touchMove', title.x + (name.left - title.x) * (i / 6), title.y)
    await touch('touchEnd')
    is(`and is put where the finger lets go (${await heads(page)})`, (await heads(page))[0] === 'Job title')
    const edge = await middle(page, '[role=separator][aria-label="Width of Job title"]'), wide = async () => (await page.locator('[role=gridcell]').first().boundingBox())!.width, was = await wide()
    await touch('touchStart', edge.x, edge.y); for (let i = 1; i <= 4; i++) await touch('touchMove', edge.x + i * 10, edge.y); await touch('touchEnd')
    is(`an edge follows a finger at once (${was} ${await wide()})`, Math.abs((await wide()) - was - 40) < 3)
    await page.evaluate(() => { document.querySelector('[role=grid]')!.scrollTop = 20_000 }); await painted(page)
    is('a list that is thrown far has its rows there', (await page.evaluate(() => { const list = document.querySelector('[role=grid]')!.getBoundingClientRect(); return !!document.elementFromPoint(300, list.top + 300)?.closest('[role=row][tabindex]') })))
    await page.getByRole('link', { name: 'Companies' }).tap(); await page.waitForSelector('text=Our turn')
    await page.goBack(); await page.waitForSelector('text=Job title'); await page.waitForFunction(() => Math.abs(document.querySelector('[role=grid]')!.scrollTop - 20_000) < 5)
    is('whoever comes back finds the list where it was', Math.abs((await page.evaluate(() => document.querySelector('[role=grid]')!.scrollTop)) - 20_000) < 5)
    await page.getByRole('link', { name: 'Companies' }).tap(); await page.waitForSelector('[role=row] a')
    // By finger the keyboard stays down until somebody asks for it.
    await page.locator('[role=row] a').nth(3).tap(); await page.waitForSelector('aside article'); await page.locator('aside').getByRole('link', { name: 'Details' }).tap(); await value(page, 'Account owner').tap(); await page.waitForSelector('[role=option]')
    is('a finger picks without the keyboard in the way', (await page.evaluate(() => document.activeElement?.tagName)) !== 'INPUT')
    const names = await page.locator('[role=option]').allInnerTexts(), other = names.find((one) => one.includes('Kerstin'))!
    await page.locator('[role=option]', { hasText: 'Kerstin' }).tap(); await gone(page, '[role=option]')
    is(`and what is tapped is there (${names.length}, ${other})`, (await holds(page, 'Account owner')) === 'Kerstin Kollega')
    await page.getByRole('button', { name: 'Close' }).tap(); await gone(page, 'aside')
    const row = await middle(page, '[role=row][tabindex]')
    // The host recognises a long press at 500 ms. The menu opens after the finger is lifted.
    await touch('touchStart', row.x, row.y); await page.waitForTimeout(700); await touch('touchEnd')
    await page.locator('[role=menuitem]').first().waitFor()
    is('a row that is held opens its menu, and that is seen', /Move to trash$/.test((await page.locator('[role=menuitem]').allTextContents()).join()) && (await page.locator('[role=menuitem]').first().isVisible()))
    // Once one is picked a tap picks another, wherever on the row it is, and opens nothing.
    await page.getByRole('menuitem', { name: 'Select', exact: true }).tap(); await page.waitForSelector('[role=toolbar]'); await page.locator('[role=row] a').nth(2).tap(); await page.getByText('2 picked', { exact: true }).waitFor()
    is('after one is picked by holding, a tap picks another and opens nothing', new URL(page.url()).pathname === '/customers' && !(await page.$('aside article'))); await page.getByRole('button', { name: 'Clear selection' }).tap(); await gone(page, '[role=toolbar]')
    // A card that is held a moment goes along with the finger. One that is only brushed scrolls its lane.
    await page.goto(`${at}/deal?looks=board`); await page.waitForSelector('article')
    const lane = (n: number) => page.locator('section[data-zone]').nth(n), card = await middle(page, 'section[data-zone] article'), id = await lane(0).locator('article').first().getAttribute('data-key'), to = (await lane(1).locator('article').first().boundingBox())!
    await touch('touchStart', card.x, card.y); await page.waitForTimeout(420); for (let i = 1; i <= 6; i++) await touch('touchMove', card.x + (to.x + 40 - card.x) * (i / 6), card.y - 20 * (i / 6)); await touch('touchEnd')
    await page.getByText('1 card moved to Meeting.', { exact: true }).waitFor(); is('a card is moved by finger', (await lane(1).locator('article').first().getAttribute('data-key')) === id)
    await page.getByRole('button', { name: 'Undo' }).last().tap(); await page.waitForFunction((id) => document.querySelector('section[data-zone] article')!.getAttribute('data-key') === id, id)
  })
  await close(page.context())
}

const phone_menu = async () => {
  const page = await opens('/people', { width: 411, touch: true }), cdp = await page.context().newCDPSession(page)
  const touch = (type: string, ...points: [number, number, number][]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: points.map(([id, x, y]) => ({ id, x, y })) })
  const does = async (what: string, input: object) => { const said = await page.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: what, with: input }] } }); if (!said.ok()) throw new Error(await said.text()); return (await said.json()).answers[0] }
  await tells(page, 'the menu of a phone', async () => {
    const { member } = await does('me', {}), companies = (await does('find', { kind: 'company', fields: [], limit: 16 })).rows as { id: string }[]
    await does('change', { changes: companies.map(({ id }, i) => ({ kind: 'entry', id: crypto.randomUUID(), make: true, set: { target: id, member, place: i + 1 } })) })
    await page.getByRole('button', { name: 'More', exact: true }).tap()
    const sheet = page.locator('[popover]:popover-open').first(), grips = sheet.locator('[data-grip]'), top = () => sheet.evaluate((it) => it.scrollTop)
    await grips.nth(12).waitFor({ state: 'attached' })
    const centre = async (on: Locator) => { const box = (await on.boundingBox())!; return [box.x + box.width / 2, box.y + box.height / 2] as const }
    const order = (list: string) => sheet.evaluate((it, list) => [...it.querySelectorAll<HTMLElement>(`[data-list=${list}] [data-rides]`)].map((one) => one.dataset.rides!), list)
    const held = () => page.locator('[data-lifted]').count(), moved = (list: string, was: string[]) => page.waitForFunction(([list, was]) => [...document.querySelectorAll<HTMLElement>(`[popover]:popover-open [data-list=${list}] [data-rides]`)].map((one) => one.dataset.rides).join() !== was, [list, was.join()] as const)
    const was = await order('kept'), [x, y] = await centre(grips.nth(2))
    await touch('touchStart', [1, x, y]); await touch('touchMove', [1, x, y + 8]); await painted(page)
    is('a grip follows the finger at once', await held())
    await touch('touchStart', [1, x, y + 8], [2, 120, 700]); for (let i = 1; i <= 8; i++) await touch('touchMove', [1, x, y + 8], [2, 120, 700 - i * 14])
    await touch('touchMove', [1, x, y + 8]); await painted(page)
    is(`a second finger scrolls meanwhile, and drops nothing when it goes (${await top()})`, (await top()) > 60 && await held())
    await touch('touchMove', [1, x, y + 50]); await touch('touchEnd'); await moved('kept', was)
    is('and it is put where the first lets go', (await order('kept')).indexOf(was[2]!) > 4 && !await held())
    await sheet.evaluate((it) => { it.scrollTop = 0 })
    const places = await order('pages'), squares = sheet.locator('[data-list=pages] [data-rides]'), [fx, fy] = await centre(squares.nth(0)), [tx, ty] = await centre(squares.nth(2))
    await touch('touchStart', [1, fx, fy]); await page.locator('[data-lifted]').first().waitFor(); for (let i = 1; i <= 8; i++) await touch('touchMove', [1, fx + (tx + 30 - fx) * i / 8, fy + (ty - fy) * i / 8]); await touch('touchEnd'); await moved('pages', places)
    is('a place that is held goes along too', (await order('pages'))[2] === places[0])
    const first = await order('kept'); await sheet.locator('[data-list=kept] [data-rides] a').first().focus(); await page.keyboard.press('Alt+ArrowDown'); await moved('kept', first)
    is('Alt and an arrow move the one that has the keyboard', (await order('kept'))[1] === first[0])
    await grips.first().tap(); await page.getByRole('menuitem').first().waitFor(); is('a grip that is only pressed opens what can be done', await page.getByRole('menuitem').count())
  })
  await close(page.context())
}
/** A list that somebody saves, changes where it stands, puts in order and throws away, with a finger and at half a screen. */
const saved = async () => {
  // As wide as it takes for what is saved to stand beside To do, Done and All.
  const page = await opens('/task?view=all', { width: 1190, touch: true, as: 'recruiter' }), cdp = await page.context().newCDPSession(page)
  const touch = (type: string, x?: number, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: x === undefined ? [] : [{ x, y: y! }] })
  const lists = page.getByRole('navigation', { name: 'Lists' }), names = async () => (await lists.locator('[data-rides]').allInnerTexts()).map((one) => one.split('\n')[0]).join()
  await tells(page, 'a saved list', async () => {
    for (const name of ['Second', 'First']) {
      await page.goto(`${at}/task?view=all&sort=${name === 'First' ? '-title' : 'due'}`); await page.getByRole('button', { name: 'Save list' }).tap()
      await page.getByRole('textbox', { name: 'Save list' }).fill(name); await page.getByRole('button', { name: 'Save', exact: true }).tap(); await lists.getByRole('button', { name }).waitFor()
    }
    is(`each is a list beside the others (${await names()})`, (await names()) === 'Second,First' && !(await page.getByRole('button', { name: 'Save', exact: true }).count()))
    const [from, to] = await Promise.all([lists.locator('[data-rides]').nth(1), lists.locator('[data-rides]').nth(0)].map(async (one) => (await one.boundingBox())!))
    await touch('touchStart', from!.x + 20, from!.y + 12); await page.waitForTimeout(420); for (let i = 1; i <= 6; i++) await touch('touchMove', from!.x + 20 + (to!.x + 8 - from!.x - 20) * (i / 6), from!.y + 12); await touch('touchEnd')
    await page.waitForFunction(() => document.querySelector('nav[aria-label=Lists] [data-rides]')!.textContent!.startsWith('First')).catch(() => undefined)
    is(`a finger puts one before another (${await names()})`, (await names()) === 'First,Second')
    await page.getByRole('button', { name: 'Title', exact: true }).tap(); await page.getByRole('button', { name: 'Save', exact: true }).tap(); await page.getByText('Saved.').last().waitFor(); await page.getByRole('button', { name: 'Save', exact: true }).waitFor({ state: 'detached' })
    is('what is changed in it is saved where it stands', !page.url().includes('sort='))
    await lists.getByRole('button').tap(); await page.getByRole('menuitem', { name: 'Move to trash' }).waitFor(); await reads(page, 'a saved list and what can be done with it')
    is('a recruiter is not asked who sees it, since theirs are theirs', !(await page.getByText('Everybody sees it').count()) && !!(await page.getByText(/^Changed by /).count()))
    await page.getByRole('menuitem', { name: 'Move to trash' }).tap(); await gone(page, '[role=menu]'); await page.waitForFunction(() => !document.querySelector('nav[aria-label=Lists]')!.textContent!.includes('First'))
    await page.getByText('Moved to the trash.').last().waitFor(); await page.getByRole('button', { name: 'Undo' }).last().tap(); await lists.getByText('First').waitFor(); is(`and it comes back where it stood (${await names()})`, (await names()) === 'First,Second')
    for (const name of ['First', 'Second']) {
      if (await lists.getByRole('link', { name }).count()) await lists.getByRole('link', { name }).tap(); await lists.getByRole('button', { name }).waitFor()
      // Two presses at once on one place are one that was meant for what stood there.
      await page.waitForTimeout(460); await lists.getByRole('button', { name }).tap(); await page.getByRole('menuitem', { name: 'Move to trash' }).tap(); await gone(page, `nav[aria-label=Lists] :text("${name}")`)
    }
  })
  await close(page.context())
}

/** The menu at the side: places in one's own order, favorites that are dragged, and all of it by finger on the rail. */
const side = async () => {
  const page = await opens('/people', { as: 'colleague' }), nav = page.locator('nav').first(), names = (of: string) => nav.locator(`[data-rides^="${of} "]`).evaluateAll((all) => all.map((one) => one.textContent!.trim()).join())
  const drags = async (from: { x: number; y: number }, to: { x: number; y: number }) => { await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x, from.y - 8, { steps: 3 }); await page.mouse.move(to.x, to.y, { steps: 8 }); await page.mouse.up() }
  await tells(page, 'the menu at the side', async () => {
    const kept = nav.locator('[data-rides^="kept "]')
    for (const n of [0, 1, 2]) { await page.locator('[role=row][tabindex]').nth(n).focus(); await page.keyboard.press('f'); await kept.nth(n).waitFor() }
    const before = (await names('kept')).split(','), [low, high] = [(await kept.nth(2).boundingBox())!, (await kept.nth(0).boundingBox())!]
    await drags({ x: low.x + 60, y: low.y + 14 }, { x: high.x + 60, y: high.y + 4 }); await page.waitForFunction((first) => document.querySelector('[data-rides^="kept "]')!.textContent!.trim() === first, before[2])
    is(`a favorite is dragged over the others (${await names('kept')})`, (await names('kept')) === [before[2], before[0], before[1]].join() && new URL(page.url()).pathname === '/people')
    await nav.getByRole('link', { name: 'Deals' }).focus(); const saves = page.waitForResponse((one) => !!one.request().postData()?.includes('profile.change')); await page.keyboard.press('Alt+ArrowUp'); await saves; await page.waitForFunction(() => [...document.querySelectorAll('[data-rides^="pages "]')].map((one) => one.textContent).join().includes('Deals,People'))
    is('and a place by the keyboard', (await names('pages')).includes('Deals,People'))
    await page.reload(); await page.waitForSelector('[role=row][tabindex]'); await kept.nth(2).waitFor()
    is('all of it is so when they come back', (await names('pages')).includes('Deals,People') && (await names('kept')).startsWith(before[2]!))
    await reads(page, 'the menu at the side')
    is('the settings stay below, and what is above them scrolls', await page.evaluate(() => { const box = document.querySelector('nav a[href$="/settings"]')!.getBoundingClientRect(); return box.bottom <= innerHeight && box.bottom > innerHeight - 40 }))
  })
  await tells(page, 'the menu is put in order', async () => {
    const first = (of: string) => page.waitForFunction((of) => [...document.querySelectorAll('[data-rides^="pages "]')].map((one) => one.textContent!.trim()).join().startsWith(of), of)
    await nav.getByRole('button', { name: 'The menu' }).click(); await page.getByRole('menuitem', { name: 'Arrange the menu' }).click()
    const done = nav.getByRole('button', { name: 'Done' }); await done.waitFor(); is('the keyboard is where it ends', await done.evaluate((one) => one === document.activeElement))
    await nav.getByRole('button', { name: 'Hide Mailings' }).click(); await nav.getByRole('button', { name: 'Show Mailings' }).waitFor()
    const grip = nav.getByRole('button', { name: 'Move Figures' }), [from, to] = [(await grip.boundingBox())!, (await nav.getByRole('group', { name: 'Today' }).boundingBox())!]
    await drags({ x: from.x + 14, y: from.y + 14 }, { x: to.x + 14, y: to.y + 4 }); await first('Figures,Today')
    await grip.focus(); await page.keyboard.press('ArrowDown'); await first('Today,Figures')
    is('a grip is moved by the arrows alone, and keeps the keyboard', await grip.evaluate((one) => one === document.activeElement))
    await reads(page, 'the menu while it is put in order')
    await done.click(); await nav.getByRole('link', { name: 'Figures' }).waitFor(); is('what is hidden is gone when that is done', !(await nav.getByRole('link', { name: 'Mailings' }).count()))
    await nav.getByRole('button', { name: 'The menu' }).click(); await page.getByRole('menuitem', { name: 'Arrange the menu' }).click(); await nav.getByRole('button', { name: 'Show Mailings' }).click(); await nav.getByRole('button', { name: 'Hide Mailings' }).waitFor(); await done.click()
  })
  await close(page.context())
  const rail = await opens('/customers', { as: 'colleague', width: 950, touch: engine !== 'firefox' }), cdp = engine === 'chromium' ? await rail.context().newCDPSession(rail) : undefined
  const touch = (type: string, x?: number, y?: number) => cdp!.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: x === undefined ? [] : [{ x, y: y! }] })
  const press = (one: Locator) => engine === 'firefox' ? one.click() : one.tap()
  // Held still and let go, where the play has a finger, and else by the other button of a mouse.
  const asks = async (one: Locator) => { if (!cdp) return one.click({ button: 'right' }); const box = (await one.boundingBox())!; await touch('touchStart', box.x + 30, box.y + 20); await rail.waitForTimeout(420); await touch('touchEnd') }
  await tells(rail, 'the rail', async () => {
    const nav = rail.locator('nav').first(), kept = nav.locator('[data-rides^="kept "]'); await kept.nth(2).waitFor()
    is('one\'s own stand on the rail and nothing of it is outside', await rail.evaluate(() => { const nav = document.querySelector('nav')!; return nav.scrollHeight <= nav.clientHeight + 1 && nav.getBoundingClientRect().width === 56 }))
    await reads(rail, 'the rail')
    // Held still and let go it is asked what can be done with it. Held and moved it goes along.
    await asks(kept.nth(0))
    await rail.getByRole('menuitem', { name: 'Remove from the menu' }).waitFor(); is('what is held and let go opens its menu', true)
    await rail.keyboard.press('Escape'); await gone(rail, '[role=menu]')
    const opens_all = nav.getByRole('button', { name: 'All', exact: true }); await press(opens_all); const all = rail.getByRole('dialog', { name: 'Menu' }); await all.waitFor()
    const beside = await all.evaluate((one) => { const box = one.getBoundingClientRect(); return [box.left, box.top, box.bottom, innerHeight].map(Math.round) })
    is(`all of it stands beside the rail (${beside})`, beside[0]! >= 56 && beside[1]! >= 0 && beside[2]! <= beside[3]!)
    await reads(rail, 'all of it beside the rail')
    await press(all.getByRole('button', { name: 'Arrange the menu' })); const second = all.locator('[data-rides^="kept "]').nth(1), name = (await second.textContent())!.trim(); await all.getByRole('button', { name: 'Done' }).waitFor()
    if (cdp) {
      // By its grip a finger drags at once, and what is dragged is seen above the panel.
      const [from, to] = [(await second.getByRole('button', { name: /^Move/ }).boundingBox())!, (await all.locator('[data-rides^="kept "]').nth(0).boundingBox())!]
      await touch('touchStart', from.x + 14, from.y + 14); for (const y of [from.y, (from.y + to.y) / 2, to.y + 4]) await touch('touchMove', from.x + 14, y)
      is('what is dragged by its grip is seen above what it lies in', await rail.evaluate(() => !!document.querySelector('body > [data-lifted]:popover-open')));
      await touch('touchEnd')
    } else { await second.getByRole('button', { name: /^Move/ }).focus(); await rail.keyboard.press('ArrowUp') }
    await rail.waitForFunction((name) => document.querySelector('[popover=auto] [data-rides^="kept "]')!.textContent!.trim() === name, name)
    await reads(rail, 'the menu put in order beside the rail'); await press(all.getByRole('button', { name: 'Done' }))
    await press(all.locator('[data-rides^="kept "]').first().getByRole('link')); await rail.waitForSelector('aside'); await all.waitFor({ state: 'detached' }); is('a press on one leads there, and the rest goes', true)
    await reads(rail, 'somebody beside the list')
    for (let n = await kept.count(); n; n--) { await asks(kept.nth(0)); await press(rail.getByRole('menuitem', { name: 'Remove from the menu' })); await kept.nth(n - 1).waitFor({ state: 'detached' }) }
    await press(opens_all)
    await press(all.getByRole('link', { name: 'Report a problem' }))
    await rail.getByRole('textbox', { name: 'What happened?' }).waitFor()
    is('a problem can be reported with nothing kept', rail.url().endsWith('/settings/wrong'))
    await rail.setViewportSize({ width: 390, height: 844 })
    await rail.goto(`${at}/people?words=PrivateSearchTerm`)
    await nav.getByRole('link', { name: 'Today', exact: true }).waitFor()
    await press(nav.getByRole('button', { name: 'More', exact: true }))
    await press(rail.getByRole('dialog', { name: 'More' }).getByRole('link', { name: 'Report a problem' }))
    await rail.getByRole('textbox', { name: 'What happened?' }).waitFor()
    is('the same report is under More on a phone', rail.url().endsWith('/settings/wrong'))
    await rail.context().setOffline(true)
    await rail.getByRole('textbox', { name: 'What happened?' }).fill('My report from a phone')
    const sent = rail.waitForRequest(request => request.url().endsWith('/do') && !!request.postData()?.includes('"do":"wrong.tell"'))
    await press(rail.getByRole('button', { name: 'Send report' }))
    const report = (await sent).postDataJSON().steps[0].with
    is('the phone waits for a receipt, with context and no search text', report.page === '/people' && !JSON.stringify(report).includes('PrivateSearchTerm') && report.presses === 'More' && report.browser.includes('390') && !!report.version && !(await rail.getByText('Report received.', { exact: false }).count()))
    await rail.context().setOffline(false)
    await rail.getByText('Report received.', { exact: false }).last().waitFor({ timeout: 15_000 })
  })
  await close(rail.context())
}

const drawings = (page: Page) => page.waitForFunction(() => [...document.querySelectorAll('use')].every((one) => document.getElementById(one.getAttribute('href')!.slice(1))))
const moreDrawings = (page: Page) => page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.endsWith('more.svg')).length)
const firstDrawings = async (page: Page) => {
  await drawings(page)
  const others = await page.evaluate(() => { const first = document.getElementById('find')?.closest('svg'); return [...new Set([...document.querySelectorAll('use')].map((one) => one.getAttribute('href')!.slice(1)))].filter((id) => document.getElementById(id)?.closest('svg') !== first) })
  is(`a list needs only the first drawings (${others.join(', ')})`, await moreDrawings(page) === 0)
}

/** Nothing makes the page itself wider than the screen. */
/** What each place in the menu shows first, and that nothing is cut beside something that is open. */
const firsts = async () => {
  const page = await opens('/people', { width: 950 })
  await tells(page, 'what each place shows first', async () => {
    for (const [kind, tab] of [['deal', 'Open'], ['assignment', 'Ongoing'], ['application', 'Open'], ['mailing', 'Mailings']]) {
      await page.goto(`${at}/${kind}`); const on = page.locator('header nav [aria-current=page]'); await on.waitFor()
      is(`${kind} begins with ${tab} (${await on.innerText()})`, (await on.innerText()).startsWith(tab!)); await reads(page, `the first view of ${kind}`)
    }
    const fits = () => page.evaluate(() => { const list = document.querySelector('[role=grid]')!; return list.scrollWidth <= list.clientWidth })
    await page.goto(`${at}/deal`); await page.waitForSelector('[role=row][tabindex]'); is('the deals fit on an unfolded phone', await fits())
    is('only the right-aligned figures have digits of equal width', await page.locator('[role=gridcell][data-is~=end]').first().evaluate((cell) => getComputedStyle(cell).fontVariantNumeric === 'tabular-nums' && getComputedStyle(cell.parentElement!).fontVariantNumeric === 'normal'))
    await page.goto(`${at}/customers`); await page.waitForSelector('[role=row][tabindex]'); is('and the customers', await fits())
    await page.locator('[role=row] a').first().click(); await page.waitForSelector('aside')
    is('beside a customer no column is cut', await fits())
    await value(page, 'Name').click(); const field = (await page.getByRole('textbox', { name: 'Name', exact: true }).boundingBox())!, star = (await page.locator('aside').getByRole('button', { name: 'More', exact: true }).boundingBox())!
    is(`the field for its name ends before the dots (${Math.round(field.x + field.width)}, ${Math.round(star.x)})`, field.x + field.width <= star.x); await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 640, height: 512 })
    await page.goto(at + '/application')
    await page.locator('[role=row] a').first().click(); await page.waitForSelector('aside')
    const name = page.locator('header nav [aria-current=page] .tab-name')
    is('Open still has room beside the applicant at double size', await name.evaluate(el => el.textContent === 'Open' && el.clientWidth >= el.scrollWidth))
    await page.getByRole('button', { name: 'More lists' }).click()
    await page.getByRole('menuitem', { name: /^Closed/ }).waitFor()
  })
  await close(page.context())
}

/** A board, where cards are moved by mouse and with Alt and an arrow, and by finger in `finger`. Each is put back. */
const board = async () => {
  const page = await opens('/customers'), lane = (n: number) => page.locator('section[data-zone]').nth(n), count = async (n: number) => Number(await lane(n).locator('[data-count]').getAttribute('data-count')), cards = (n: number) => lane(n).locator('article')
  await tells(page, 'a board', async () => {
    await page.goto(`${at}/deal`); await page.waitForSelector('[role=row][tabindex]'); await page.getByRole('button', { name: 'Display', exact: true }).click(); await page.getByRole('button', { name: 'Board', exact: true }).click(); await page.waitForSelector('article')
    const ends = page.locator('[data-ends]'), won = ends.locator('[data-zone]').first()
    is('a stage has a lane, and those that are over have none', (await lane(0).locator('h2').innerText()).trim() === 'Qualification' && (await page.locator('section[data-zone]').count()) === 4 && !(await ends.isVisible()))
    await reads(page, 'a board')
    const id = (await cards(0).first().getAttribute('data-key'))!, card = page.locator(`article[data-key="${id}"]`), before = [await count(0), await count(1)]
    const from = (await card.boundingBox())!, to = (await cards(1).nth(1).boundingBox())!
    await page.mouse.move(from.x + 60, from.y + 12); await page.mouse.down(); await page.mouse.move(to.x + 60, to.y + 10, { steps: 6 })
    is('what is held is lifted, and where it goes is seen', !!(await page.$('[data-lifted]')) && !!(await page.$('[data-insert]'))); await page.mouse.up()
    await page.getByText('1 card moved to Meeting.', { exact: true }).waitFor()
    is('a card that is dropped stands where it was put', (await cards(1).nth(1).getAttribute('data-key')) === id && (await count(0)) === before[0]! - 1 && (await count(1)) === before[1]! + 1 && !new URL(page.url()).pathname.includes(id))
    await page.keyboard.press('Alt+ArrowLeft'); await page.getByText('1 card moved to Qualification.', { exact: true }).waitFor()
    is('Alt and an arrow moves the one with the keyboard, which stays with it', (await count(0)) === before[0] && (await page.evaluate(() => (document.activeElement as HTMLElement).dataset.key)) === id)
    await page.keyboard.press('Alt+ArrowUp'); await page.waitForFunction((id) => document.querySelector('section[data-zone] article')!.getAttribute('data-key') === id, id).catch(() => {})
    is('and past another', (await cards(0).first().getAttribute('data-key')) === id)
    await page.keyboard.press('ArrowRight'); is('an arrow alone goes to the next lane', await page.evaluate(() => document.activeElement!.closest('section') === document.querySelectorAll('section[data-zone]')[1]))
    await card.focus(); await page.keyboard.press('Enter'); await page.waitForSelector('aside'); is('Enter opens it beside', new URL(page.url()).pathname.endsWith(id) && page.url().includes('looks=board'))
    await page.keyboard.press('Escape'); await page.goto(`${at}/deal?looks=board`); await page.waitForSelector('article')
    // Won comes up while a card is held, takes it, and gives it back.
    is('only Won has a tick for the drop', await ends.locator('[data-tick]').count() === 1 && await won.getAttribute('data-tick') !== null)
    for (const less of [false, true]) {
      await page.emulateMedia({ reducedMotion: less ? 'reduce' : 'no-preference' })
      const seen = await won.evaluateHandle(el => {
        const result = { duration: 0, visible: false }
        addEventListener('pointerup', () => {
          result.duration = Number(el.querySelector('.sign')!.getAnimations()[0]?.effect?.getTiming().duration ?? 0)
          result.visible = getComputedStyle(el).visibility === 'visible'
        }, { once: true })
        return result
      })
      const again = (await card.boundingBox())!
      await page.mouse.move(again.x + 60, again.y + 12); await page.mouse.down(); await page.mouse.move(again.x + 90, again.y + 60, { steps: 3 }); await won.waitFor()
      const there = (await won.boundingBox())!; await page.mouse.move(there.x + 20, there.y + 20, { steps: 6 }); is('Won says that it takes the card', (await won.getAttribute('data-insert')) !== null); await page.mouse.up()
      const { duration, visible } = await seen.jsonValue()
      is('Won stays for a fifth of a second unless less motion is wanted', visible === !less && duration === (less ? 0 : 200))
      await won.waitFor({ state: 'hidden' })
      const notice = page.locator('.notice').filter({ hasText: '1 card moved to Won.' })
      await notice.waitFor(); await card.waitFor({ state: 'detached' })
      is('the way back leaves Won in sight', there.y + there.height <= (await notice.boundingBox())!.y)
      await notice.getByRole('button', { name: 'Undo' }).click(); await card.waitFor()
      is('and what was won too soon is taken back', (await count(0)) === before[0])
    }
  })
  await page.context().close()
}

/** A list as a calendar: a month and a week, where a card goes to another day by mouse and with Alt and an arrow, and what a phone shows of it. */
const days = async () => {
  const page = await opens('/people'), zone = (id: string) => page.evaluate((id) => (JSON.parse(document.querySelector(`article[data-key="${id}"]`)!.closest<HTMLElement>('[data-zone]')!.dataset.zone!) as { key: string }).key, id)
  await tells(page, 'a calendar', async () => {
    await page.goto(`${at}/deal`); await page.waitForSelector('[role=row][tabindex]'); await page.getByRole('button', { name: 'Display', exact: true }).click(); await page.getByRole('button', { name: 'Calendar', exact: true }).click(); await page.waitForSelector('article')
    is('a month has six whole weeks', (await page.locator('section[data-zone]').count()) === 42); await reads(page, 'a month')
    const card = page.locator('section[data-zone] article').first(), id = (await card.getAttribute('data-key'))!, was = await zone(id), mine = page.locator(`article[data-key="${id}"]`)
    const from = (await mine.boundingBox())!, other = page.locator('section[data-zone]').nth(17), to = (await other.boundingBox())!, day = (JSON.parse((await other.getAttribute('data-zone'))!) as { key: string }).key
    await page.mouse.move(from.x + 20, from.y + 8); await page.mouse.down(); await page.mouse.move(to.x + 40, to.y + 90, { steps: 6 }); await page.mouse.up()
    await page.getByText(/^1 card moved to /).waitFor(); is(`a card that is dropped on a day has that day (${was}, ${await zone(id)})`, (await zone(id)) === day)
    const goes = async (key: string) => { const before = await zone(id); await mine.focus(); await page.keyboard.press(key); await page.waitForFunction(([id, before]) => (JSON.parse(document.querySelector(`article[data-key="${id}"]`)!.closest<HTMLElement>('[data-zone]')!.dataset.zone!) as { key: string }).key !== before, [id, before] as const); return (Date.parse(JSON.parse(await zone(id)) as string) - Date.parse(JSON.parse(before) as string)) / 864e5 }
    is('Alt and an arrow is a day to the side', (await goes('Alt+ArrowRight')) === 1); is('and a week downwards', (await goes('Alt+ArrowDown')) === 7); is('and back', (await goes('Alt+ArrowUp')) === -7)
    await page.getByRole('link', { name: 'Week', exact: true }).click(); await page.waitForFunction(() => document.querySelectorAll('section[data-zone]').length === 7); await reads(page, 'a week')
    await page.setViewportSize({ width: 390, height: 844 }); await page.goto(`${at}/deal?looks=calendar`); await page.waitForSelector('article')
    is('on a phone the days stand under each other, with whole cards', await page.evaluate(() => { const [one, two] = document.querySelectorAll('article'); return one!.getBoundingClientRect().height > 70 && two!.getBoundingClientRect().top > one!.getBoundingClientRect().bottom })); await reads(page, 'the days on a phone')
  })
  const phone = await opens('/deal', { width: 375, sv: true })
  await tells(phone, 'a Swedish week', async () => {
    await phone.goto(at + '/deal?view=all&looks=calendar&per=week&day=2025-12-16')
    await phone.getByRole('button', { name: 'Veckan efter' }).tap()
    const week = phone.getByRole('button', { name: 'Vecka 52', exact: true })
    await week.waitFor()
    is('the week number still fits beside the arrows', await week.locator('.named').evaluate(label => label.scrollWidth <= label.clientWidth + 1 && label.getBoundingClientRect().right <= innerWidth))
  })
  await phone.context().close()
  await page.context().close()
}

/** The head of a list at each width that an unfolded phone, a tablet and a small window have, with somebody open and not, in both languages, with five who own something, and with lists that somebody has saved beside ours. */
const rooms = async () => {
  await Promise.all([false, true].map(async (sv) => {
    const mine = await colleague(browser, { width: 1300, touch: true, sv }), page = seen(await mine.newPage()), owners = ['Ada Alm', 'Bo Berg', 'Cilla Dal', 'Dan Ek', 'Elsa Fors'].map((name, i) => ({ id: `00000000-0000-4000-8000-0000000000f${i}`, name }))
    page.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
    await page.route('**/do', async (route) => {
      const answer = await route.fetch().catch(() => undefined); if (!answer) return
      let n = 0; const said = JSON.parse((await answer.text()).replace(/"owner":\{[^}]*\}/g, () => `"owner":${JSON.stringify(owners[n++ % 5])}`)), asked = (JSON.parse(route.request().postData()!) as { steps: { with: { kind?: string } }[] }).steps
      asked.forEach((one, i) => { if (one.with.kind === 'view') said.answers[i].rows = ['Kunder', 'All that we have met in the north'].map((name, i) => ({ id: `00000000-0000-4000-8000-0000000000e${i}`, name, ask: { kind: 'company' }, columns: null, groups: null })) })
      await route.fulfill({ status: answer.status(), contentType: 'application/json', body: JSON.stringify(said) }).catch(() => {})
    })
    await tells(page, `the head of a list${sv ? ' in Swedish' : ''}`, async () => {
      const looks = async (open: boolean) => {
        const wrong: string[] = []
        for (const width of [700, 750, 800, 850, 900, 950, 1000, 1050, 1100, 1200, 1250, 1300]) {
          await page.setViewportSize({ width, height: 900 })
          await painted(page)
          const now = await page.evaluate(() => {
            const head = document.querySelector('header')!, box = head.getBoundingClientRect(), out: string[] = []; let right = box.left, foot = box.top
            for (const one of head.children) {
              const { left, right: end, width, top, bottom } = one.getBoundingClientRect(); if (one.tagName === 'H1' || !width) continue
              // Beside something that is open it has a second line, which begins from the left again.
              if (top >= foot) right = box.left
              foot = Math.max(foot, bottom)
              if (left < right - 0.5 || end > box.right + 0.5) out.push(`${one.textContent || one.className} from ${Math.round(left)} to ${Math.round(end)} of ${Math.round(box.right)}, after ${Math.round(right)}`)
              right = end
            }
            for (const one of head.querySelectorAll<HTMLElement>('nav span')) if (one.scrollWidth > one.clientWidth + 1) out.push(`${one.textContent} is cut`)
            for (const word of document.querySelectorAll<HTMLElement>('[role=columnheader][aria-sort=none] button span')) if (word.scrollWidth > word.clientWidth + 1) out.push(`${word.textContent} is cut`)
            const field = head.querySelector('input')!; if (!field.closest('[data-is~=alone]') && field.clientWidth < 56) out.push(`the filter has ${field.clientWidth}`)
            return out
          })
          wrong.push(...now.map((one) => `${width}: ${one}`))
        }
        is(`nothing in the head is cut or squeezed${open ? ' beside a customer' : ''}${sv ? ' in Swedish' : ''} (${wrong.slice(0, 4).join('; ')})`, !wrong.length)
      }
      await page.goto(`${at}/customers`); await page.waitForSelector('[role=row][tabindex]')
      is('more than three colleagues stand there', (await page.locator('header [role=group] button').count()) > 3)
      await looks(false); await page.setViewportSize({ width: 950, height: 900 }); await page.locator('header').getByRole('button', { name: sv ? 'Fler listor' : 'More lists' }).click()
      is('a list that has no room stands behind a press', (await page.getByRole('menuitem').count()) > 0); await page.keyboard.press('Escape')
      await page.locator('[role=row] a').first().click(); await page.waitForSelector('aside'); await looks(true)
      await page.setViewportSize({ width: 950, height: 900 }); await painted(page)
      const field = page.locator('header input'); await page.locator('header .finds').click(); await field.waitFor()
      is('the sign of the filter opens it over the head', (await field.boundingBox())!.width > 300); await page.keyboard.type('bygg')
      await reads(page, 'the filter over the head'); await page.locator('aside h2, aside [data-is~=title]').first().click(); await page.locator('header .finds[data-is~=alone][data-is~=on]').waitFor()
      is('and says that it is on when it has closed', (await page.locator('header .finds').boundingBox())!.width < 40 && (await page.locator('header .finds[data-is~=alone][data-is~=on]').count()) === 1 && (await rows(page)).every((one) => /bygg/i.test(one!)))
    })
    await page.unrouteAll({ behavior: 'wait' })
    if (sv) await tells(page, 'the columns beside a record', async () => {
      for (const [view, width, columns] of [
        ['customers?view=former', 1366, 'name,city,domain,last_said,owner'],
        ['assignment?view=ended', 1366, 'name,company,role,since,last'],
        ['application?view=closed', 1440, 'name,opening,why_not,closed_at,kept_until,owner'],
        ['people?view=all', 1600, 'name,title,company,email,phone,last_said'],
      ] as const) {
        await page.setViewportSize({ width, height: 900 }); await page.goto(`${at}/${view}&columns=${columns}`)
        await page.locator('[role=row] a').first().click(); await page.waitForSelector('aside')
        const headings = page.getByRole('grid').first().getByRole('columnheader')
        const shown = () => headings.evaluateAll(all => all.map(one => one.getAttribute('data-rides')!.split(' ').at(-1)).join(','))
        const all = await shown(); is(`${view} keeps all its columns at ${width} (${all})`, all === columns)
        if (view === 'people?view=all') {
          const last = headings.filter({ hasText: 'Senaste kontakt' })
          for (const order of ['ascending', 'descending']) {
            await last.getByRole('button').click()
            is(`the heading stays in sight when sorted ${order}`, await last.getAttribute('aria-sort') === order && await shown() === columns)
          }
        }
      }
    })
    await close(mine)
  }))
}

/** What somebody does with an iPhone and an iPad, whose keyboard lies over the page and tells only `visualViewport` of it. */
const apple = async () => {
  for (const width of [390, 950]) {
    const page = await opens('/customers?view=all', { width, touch: engine !== 'firefox', apple: true }), device = width < 500 ? 'an iPhone' : 'an iPad', press = (one: Locator) => engine === 'firefox' ? one.click() : one.tap()
    const keyboard = (high: number) => page.evaluate((high) => { (globalThis as any).keyboard(high); return new Promise((done) => setTimeout(done, 150)) }, high), high = page.viewportSize()!.height
    const above = async (one: Locator, over: number) => { const box = await one.boundingBox(); return !!box && box.y >= 0 && box.y + box.height <= high - over + 1 }
    await tells(page, device, async () => {
      const small = () => page.evaluate(() => [...document.querySelectorAll('input:not([type=checkbox],[type=radio]),textarea,select,[contenteditable=true]')].filter((one) => one.getClientRects().length && parseFloat(getComputedStyle(one).fontSize) < 16).map((one) => one.getAttribute('aria-label') ?? one.className))
      const enough = async (where: string) => { const all = await small(); is(`no field makes the page of ${device} larger, ${where} (${all.join(', ')})`, !all.length) }
      await enough('in a list')
      // Firefox has no finger here, and is on no iPhone.
      if (engine !== 'firefox') is(`and marks no words of a row that is held, on ${device}`, await page.locator('[role=row] a').first().evaluate((one) => (getComputedStyle(one) as any).webkitUserSelect === 'none'))
      if (width < 500) is(`what stands at the end of a row is whole and at its end, on ${device}`, await page.locator('[role=row][tabindex] [data-is~=corner]').evaluateAll((all) => { const full = all.filter((one) => one.textContent!.trim()); return full.length > 3 && full.every((one) => { const cell = one.getBoundingClientRect(), words = document.createRange(); words.selectNodeContents(one); const its = words.getBoundingClientRect(); return Math.abs(cell.right - its.right) <= 4.5 && its.bottom <= cell.bottom + 1 }) }))
      await press(page.locator('[role=row] a').nth(2)); const note = page.getByRole('textbox', { name: 'Write a note' }), save = page.getByRole('button', { name: 'Save', exact: true }), line = `Trial of ${device} ${Date.now() % 100_000}`
      await enough('at a customer'); await press(note); await keyboard(336); await page.keyboard.type(line); await save.waitFor()
      is(`what is written on ${device} stands above the keyboard`, await above(note.getByText(line), 336)); is(`and so does Save, on ${device}`, await above(save, 336))
      is(`the page of ${device} itself has not moved`, await page.evaluate(() => scrollY === 0 && document.documentElement.scrollHeight <= innerHeight))
      await press(save); await page.locator('article', { hasText: line }).waitFor(); await page.evaluate(() => (document.activeElement as HTMLElement).blur()); await keyboard(0)
      is(`and the page of ${device} is whole when the keyboard goes`, await page.evaluate(() => Math.abs(document.querySelector('main')!.parentElement!.getBoundingClientRect().height - innerHeight) < 2))
      // What one looks for is found and pressed with the keyboard up.
      await page.goto(`${at}/today`); await page.locator('.today-row').first().waitFor(); await press(page.getByRole('button', { name: 'Search', exact: true }).first()); const looks = page.getByRole('combobox', { name: 'Search Scope' }); await looks.waitFor(); await enough('in the search'); await keyboard(336); await looks.fill('solgården')
      const hit = page.locator('#offers [role=row][id]').first(); await page.locator('#offers [role=row][id]', { hasText: 'Solgården' }).first().waitFor(); is(`what is found on ${device} ends above the keyboard`, await above(hit, 336) && await page.evaluate((low) => document.querySelector('#offers')!.getBoundingClientRect().bottom <= low + 1, high - 336))
      await press(page.locator('#offers [role=row][id]', { hasText: 'Solgården' }).first()); await page.waitForURL(/customers/); await keyboard(0)
      // A calendar is there before the keyboard is, and its Save is not left under that.
      await page.goto(`${at}/task?view=all`); await press(page.locator('[role=row] a').nth(2)); await press(page.locator('aside').getByRole('link', { name: 'Details' })); await press(value(page, 'Due date')); const days = page.locator('[popover=auto]:popover-open'); await page.getByRole('textbox', { name: /^A day/ }).fill('fri 8')
      await press(page.getByRole('textbox', { name: /^A day/ })); await keyboard(336); is(`a calendar with its Save stands above the keyboard of ${device}`, await above(days, 336)); await page.keyboard.press('Escape'); await keyboard(0)
      await page.goto(`${at}/deal?view=all`); await press(page.locator('[role=row] a').nth(2)); await press(value(page, 'Amount').first()); const amount = page.getByRole('textbox', { name: 'Amount', exact: true }); await amount.fill('1250000 kr')
      is(`all that is typed in a line is seen on ${device}`, await amount.evaluate((one) => one.scrollWidth <= one.clientWidth + 1)); await page.keyboard.press('Escape')
      if (width > 500) return
      await page.goto(`${at}/task?view=all&sort=title`); await page.waitForSelector('[role=row][tabindex]'); await press(page.getByRole('button', { name: 'Display' })); await page.waitForTimeout(460); await press(page.getByRole('menuitem', { name: 'Save list' }))
      const name = page.getByRole('textbox', { name: 'Save list' }); await press(name); await keyboard(336); is('what comes from below stands on the keyboard and not under it', await above(name, 336) && await above(page.locator('[data-sheet]'), 336))
    })
    await close(page.context())
  }
}
/** What a seller does every day, with an iPhone and an iPad: something in Today is done, a call is written down, and a deal goes on to another stage. */
const daily = async () => {
  for (const width of [390, 950]) {
    const page = await opens('/today', { width, touch: engine !== 'firefox', apple: true }), device = width < 500 ? 'an iPhone' : 'an iPad', press = (one: Locator) => engine === 'firefox' ? one.click() : one.tap()
    const keyboard = (high: number) => page.evaluate((high) => { (globalThis as any).keyboard(high); return new Promise((done) => setTimeout(done, 150)) }, high), fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    await tells(page, `Today on ${device}`, async () => {
      const row = page.locator('.today-row[data-kind="task"] .today-task-name').first(), words = (await row.getAttribute('aria-label') ?? await row.innerText()).split('\n')[0]!, all = page.locator('.today-row'), before = await all.count()
      await press(row); await page.waitForURL(/today\/task/); await press(page.getByRole('button', { name: 'Done', exact: true }).first()); await page.getByText(/done/i).first().waitFor()
      is(`Today fits ${device} with something open (${words})`, await fits())
      await page.goto(`${at}/today`); await all.first().waitFor(); await page.waitForFunction((n) => document.querySelectorAll('.today-row').length < n, before); good++
    })
    await tells(page, `a call on ${device}`, async () => {
      const line = `Trial call on ${device} ${Date.now() % 100_000}`
      await page.goto(`${at}/customers?view=all`); await press(page.locator('[role=row] a').nth(4)); const note = page.getByRole('textbox', { name: 'Write a note' }); await press(note); await page.waitForTimeout(460); await press(page.getByRole('button', { name: 'Activity type' })); await page.waitForTimeout(460); await press(page.getByRole('menuitemradio', { name: 'Call' })); await page.getByLabel('What time').waitFor()
      const save = page.getByRole('button', { name: 'Save', exact: true }); await press(note); await keyboard(336); await page.keyboard.type(line)
      await save.scrollIntoViewIfNeeded(); const box = (await save.boundingBox())!; is(`a call is saved over the keyboard of ${device} (${Math.round(box.y + box.height)})`, box.y + box.height <= page.viewportSize()!.height - 336 + 1)
      await press(save); await page.getByText('Call saved.').waitFor(); await page.evaluate(() => (document.activeElement as HTMLElement).blur()); await keyboard(0)
      is(`and stands there as a call, on ${device}`, (await page.locator('article').getByRole('button', { name: line }).first().getAttribute('aria-description')) === 'Call' && await fits())
    })
    await tells(page, `a deal on ${device}`, async () => {
      await page.goto(`${at}/deal?view=all`); await press(page.locator('[role=row] a').nth(width < 500 ? 2 : 3)); await press(page.locator('aside').getByRole('link', { name: 'Details' })); const stage = value(page, 'Sales stage'); await stage.waitFor()
      const was = await holds(page, 'Sales stage'); await press(stage); const other = page.getByRole('menuitemradio').filter({ hasNotText: was }).filter({ hasText: /Negotiation|Qualification|Meeting/ }).first(), words = (await other.innerText()).trim()
      await page.waitForTimeout(460); await press(other); await gone(page, '[role=menuitemradio]'); is(`a deal goes on to another stage on ${device} (${was}, ${words}, ${await holds(page, 'Sales stage')})`, (await holds(page, 'Sales stage')).includes(words) && await fits())
    })
    await close(page.context())
  }
}
const covered = async () => {
  const page = await opens('/deal?view=all', { width: 390 })
  const mark = crypto.randomUUID().slice(0, 8)
  for (const count of [8, 200]) {
    const name = `Phone ${mark} ${count}`
    for (let start = 0; start < count; start += 100) {
      const changes = Array.from({ length: Math.min(100, count - start) }, (_, i) => ({ kind: 'deal', id: crypto.randomUUID(), make: true, set: { name: `${name} ${start + i}` } }))
      const reply = await page.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes } }] } })
      if (!reply.ok()) throw Error(`Making ${count} deals gave ${reply.status()}`)
    }
    await page.goto(`${at}/deal?view=all&only=${encodeURIComponent(JSON.stringify([{ field: 'name', has: name }]))}`)
    const grid = page.locator(`main [role=grid][aria-rowcount="${count + 1}"]`)
    await grid.waitFor()
    if (count === 200) await grid.evaluate((el) => { el.scrollTop = Math.floor(el.scrollHeight / 2) })
    const line = grid.locator(`[aria-rowindex="${count === 8 ? 4 : 105}"] a`).first()
    await line.scrollIntoViewIfNeeded()
    await painted(page)
    const top = () => grid.evaluate((el) => el.scrollTop)
    const before = await top(), y = (await line.boundingBox())!.y
    await line.tap()
    const panel = page.locator('.beside > aside')
    await panel.getByRole('textbox', { name: 'Write a note' }).fill('Meet us at the side door')
    // A keyboard takes part of the window and gives it back while the list is covered.
    for (const height of [535, 844]) {
      await page.setViewportSize({ width: 390, height })
      await painted(page)
      is(`the ${count} deals keep their place without taking focus`, !await grid.isVisible() && await grid.evaluate((el) => el.clientHeight > 0) && await top() === before)
    }
    await panel.getByRole('button', { name: 'Close', exact: true }).tap()
    await panel.waitFor({ state: 'hidden' })
    await painted(page)
    is(`all ${count} deals are still there`, count === 8 ? await grid.locator('[role=row][tabindex]').count() === 8 : before > 0 && await grid.isVisible())
    is(`the same deal of ${count} comes back under the finger`, await top() === before && Math.abs((await line.boundingBox())!.y - y) < 2)
  }
  await close(page.context())
}


const narrow = async () => {
  const page = await opens('/customers', { width: 390 })
  await tells(page, 'a phone', async () => {
    await firstDrawings(page)
    await reads(page, 'Companies at 390')
    is('the list fits a phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    // All that a list can be is behind one sign, and comes from below. A task is nobody else's here.
    const display = page.getByRole('button', { name: 'Display' }), sort = page.getByRole('menuitem', { name: 'Sort by' })
    await page.goto(`${at}/task?view=all`); await page.waitForSelector('[role=row][tabindex]'); await display.tap(); await page.getByRole('menuitem', { name: 'Columns' }).waitFor()
    await still(page)
    is('what a list can be comes from below, as wide as the phone', await page.evaluate(() => { const box = document.querySelector('[data-sheet]')!.getBoundingClientRect(); return box.width > innerWidth - 20 && innerHeight - box.bottom < 20 }))
    await reads(page, 'what a list can be, on a phone')
    const tall = page.viewportSize()!.height; await page.setViewportSize({ width: 390, height: 240 })
    is('and leaves room over it to press, however low the window is', (await page.locator('[data-sheet]').boundingBox())!.y > 30); await page.setViewportSize({ width: 390, height: tall })
    // Two presses at once on one place are one, and the first field comes up right where this one was.
    await sort.tap(); await page.waitForTimeout(460); await page.getByRole('option', { name: 'Title' }).tap(); await page.waitForURL(/sort=title/)
    await page.keyboard.press('Escape'); await painted(page)
    is('Escape returns to Sort by in Display', await sort.evaluate((row) => row === document.activeElement))
    await page.keyboard.press('Escape'); await gone(page, '[data-sheet]')
    is('the next Escape returns to Display and keeps the sort', await display.evaluate((button) => button === document.activeElement) && new URL(page.url()).searchParams.get('sort') === 'title')
    await display.tap(); await sort.waitFor(); await page.goBack(); await gone(page, '[data-sheet]')
    is('Back closes Display even within the same list', !new URL(page.url()).searchParams.has('sort'))
    await page.goForward(); await page.waitForURL(/sort=title/)
    await display.tap(); await page.getByRole('menuitem', { name: 'Save list' }).tap(); await page.getByRole('textbox', { name: 'Save list' }).fill('From a phone'); await page.keyboard.press('Enter')
    const kept = page.getByRole('navigation', { name: 'Lists' }).getByRole('button', { name: 'From a phone' }); await kept.waitFor(); is('a list is kept on a phone', /view=[0-9a-f-]{36}/.test(page.url()))
    await kept.tap(); await page.getByRole('menuitem', { name: 'Move to trash' }).tap(); await kept.waitFor({ state: 'detached' })
    await page.goto(`${at}/customers`); await page.waitForSelector('[role=row][tabindex]')
    await page.locator('[role=row] a').nth(2).tap(); await page.waitForSelector('aside')
    is('and so does a company', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('aside')!.getBoundingClientRect().width === innerWidth))
    is('the covered list is out of the reading and tab order', !await page.locator('main [role=grid]').first().isVisible())
    is('nothing of the list is seen through it', await page.evaluate(() => { const box = document.querySelector('aside')!.getBoundingClientRect(); return [10, 60, 100, 300].every((y) => !!document.elementFromPoint(200, box.top + y)?.closest('aside')) }))
    await page.screenshot({ path: `${pictures}/open-390.png` })
    // The keyboard of a phone makes the window lower, and what opened upwards stays where it was.
    await page.setViewportSize({ width: 390, height: 600 })
    // The day of a note is there once somebody writes one.
    await page.locator('aside').getByRole('textbox', { name: 'Write a note' }).tap(); await page.waitForTimeout(460); await page.locator('section[aria-label="Write a note"]').evaluate((one) => { one.style.marginTop = '260px' })
    const when = page.locator('aside').getByRole('button', { name: /^When/ }), days = page.locator('[popover=auto]:popover-open'); await when.tap(); await days.waitFor()
    const [pressed, before] = [(await when.boundingBox())!, (await days.boundingBox())!]; is(`a calendar in the lower half opens upwards (${Math.round(before.y)} to ${Math.round(before.y + before.height)}, over ${Math.round(pressed.y)})`, before.y >= 0 && before.y + before.height <= pressed.y)
    await page.setViewportSize({ width: 390, height: 370 }); await page.waitForTimeout(150); is('and stays in sight when the keyboard comes', (await days.boundingBox())!.y >= 0)
    await page.setViewportSize({ width: 390, height: tall }); await page.keyboard.press('Escape'); await gone(page, '[popover=auto]:popover-open')
    await page.locator('aside').getByRole('link', { name: 'Details' }).tap()
    await page.waitForURL((url) => url.searchParams.get('side') === 'details')
    await page.keyboard.press('ControlOrMeta+k')
    await page.locator('#offers').getByText('Write a note', { exact: true }).tap()
    const note = page.getByRole('textbox', { name: 'Write a note' })
    await note.waitFor()
    is('Write a note from Details puts the keyboard in the writer at 390', await note.evaluate((field) => document.activeElement === field))
  })
  await close(page.context())
}

const looks = async (dark: boolean) => {
  const list = await opens('/customers', { dark })
  await firstDrawings(list)
  await reads(list, `the list, ${dark ? 'dark' : 'light'}`)
  is('every sign is drawn', await list.evaluate(() => { const all = [...document.querySelectorAll<SVGUseElement>('#page use')]; return all.length > 10 && all.every((one) => one.getBoundingClientRect().width > 0) }))
  await tells(list, 'the calendar', async () => {
    await list.locator('[role=row] a').nth(1).click(); await list.waitForSelector('aside'); await list.locator('aside').getByRole('textbox', { name: 'Write a note' }).click(); await list.waitForTimeout(460); await list.locator('aside').getByRole('button', { name: /^When/ }).click(); await list.waitForSelector('[popover=auto]')
    await reads(list, `the calendar, ${dark ? 'dark' : 'light'}`)
  })
  await list.screenshot({ path: `${pictures}/open-${dark ? 'dark' : 'light'}.png` })
  const writes = await list.evaluate(() => !document.documentElement.dataset.files)
  await close(list.context())
  if (writes) {
    const parts = await opens('/parts', { dark })
    await reads(parts, `the parts, ${dark ? 'dark' : 'light'}`)
    await parts.screenshot({ path: `${pictures}/parts-${dark ? 'dark' : 'light'}.png` })
    await close(parts.context())
  }
}

const figures = async () => {
  const page = await opens('/customers')
  const id = crypto.randomUUID()
  const change = async (how: object) => {
    const changes = [{ kind: 'dashboard', id, ...how }]
    const answer = await page.request.post(at + '/do', { data: { id: crypto.randomUUID(), steps: [{ do: 'change', with: { changes } }] } })
    if (!answer.ok()) throw new Error(await answer.text())
  }
  const blocks = [
    { type: 'chart', title: 'Deals by stage', looks: 'bars', ask: { kind: 'deal', by: 'stage' } },
    { type: 'text', title: 'Target', body: 'Three meetings' },
  ]
  await change({ make: true, set: { name: 'Sales', layout: { tabs: [{ title: 'Today', blocks }, { title: 'Later', blocks: [] }] } } })
  try {
    await tells(page, 'a dashboard on paper and on the keyboard', async () => {
      await page.emulateMedia({ media: 'print' })
      is('printing the dashboard has left ordinary lists their rows', (await page.locator('[role=grid]').first().boundingBox())!.height > 100)
      await page.goto(at + '/figures/' + id)
      await page.locator('.plot-mark').first().waitFor()
      is('the report stands without the side rail', !await page.locator('.side').isVisible())
      await page.emulateMedia({ media: 'screen' })
      const handle = page.getByRole('separator', { name: 'Width of Deals by stage' })
      is('the edge is at least 24 pixels across with a mouse too', (await handle.boundingBox())!.width >= 24)
      const tabs = page.getByRole('navigation', { name: 'Dashboard tabs' })
      await tabs.getByText('Later').click()
      await page.getByText('No blocks on this tab').waitFor()
      await tabs.getByText('Today').click()
      const table = page.getByRole('button', { name: 'Show table' })
      const box = (await table.boundingBox())!
      is('the grip leaves the whole table button clear', (await handle.boundingBox())!.x >= box.x + box.width)
      await table.click({ position: { x: box.width - 2, y: box.height / 2 } })
      await page.getByRole('table', { name: 'Deals by stage' }).waitFor()
      await reads(page, 'a dashboard')
      await page.getByRole('button', { name: 'Show chart' }).click()
      const bar = page.locator('.plot-mark').first()
      await bar.focus()
      await page.keyboard.press('Enter')
      await page.waitForURL(/\/deal\?view=all&only=/)
      const tests = JSON.parse(new URL(page.url()).searchParams.get('only')!)
      is('a bar leads to its own stage', tests.length === 1 && tests[0].field === 'stage')
    })
    if (engine === 'chromium') {
      const tablet = await opens('/customers', { width: 950, touch: true })
      await tells(tablet, 'the edge between two blocks on a tablet', async () => {
        await tablet.goto(at + '/figures/' + id)
        await tablet.locator('.plot-mark').first().waitFor()
        const cdp = await tablet.context().newCDPSession(tablet)
        const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number, y?: number) =>
          cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y: y! }] })
        const block = tablet.getByRole('article', { name: 'Deals by stage' })
        const box = (await block.boundingBox())!
        await touch('touchStart', box.x + 10, box.y + 12)
        await tablet.waitForTimeout(650)
        await touch('touchEnd')
        const handle = '[role=separator][aria-label="Width of Deals by stage"]'
        await tablet.locator(handle).waitFor()
        const edge = await middle(tablet, handle)
        await touch('touchStart', edge.x, edge.y)
        for (let i = 1; i <= 8; i++) await touch('touchMove', edge.x - i * 10, edge.y)
        await touch('touchEnd')
        const undo = tablet.getByRole('button', { name: 'Undo', exact: true })
        await undo.waitFor()
        is('dragging the right edge narrows the first block', (await block.boundingBox())!.width < box.width - 40)
        await undo.tap()
        await tablet.locator(handle + '[aria-valuenow="6"]').waitFor({ state: 'attached' })
        is('undo restores the width', (await block.boundingBox())!.width === box.width)
      })
      await close(tablet.context())
    }
  } finally {
    await change({ trash: true })
    await close(page.context())
  }
}

/** Whoever has come in and has no role yet reads that at any address, is offered nothing that they may not open, and is let in without loading the page again. */
const waiting = async () => {
  const mine = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, ...(engine !== 'firefox' && { isMobile: true }) }), admin = await colleague(browser, { as: 'admin' })
  const does = async (name: string, input: object) => { const said = await admin.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } }); if (!said.ok()) throw new Error(await said.text()) }
  const id = crypto.randomUUID(), email = `waits${Date.now()}@scope.example.test`
  await does('change', { changes: [{ kind: 'member', id, make: true, set: { given: 'Sara', family: 'Lnd', email } }] })
  await mine.request.get(`${process.env.CONTROL}/in?pass=${await by_hand('in', email)}&to=/`, { maxRedirects: 0 })
  const page = seen(await mine.newPage()), refused: string[] = []
  let known = false
  page.setDefaultTimeout(engine === 'chromium' ? 6_000 : 20_000)
  // The first question goes out with the page, before it is known who sits there.
  page.on('response', async (one) => { if (one.url().endsWith('/do') && one.status() === 404 && known) refused.push((await one.text().catch(() => '')).slice(0, 160)) })
  await tells(page, 'whoever waits for a role', async () => {
    for (const address of ['/people', '/settings/you', '/customers']) {
      known = false; await page.goto(at + address); await page.getByRole('heading', { name: 'Waiting for a role' }).waitFor(); await page.getByText(email).waitFor(); known = true
      is(`nothing else is offered at ${address}`, !(await page.locator('nav[aria-label=Pages]').count()) && !(await page.getByRole('button', { name: 'Search Scope' }).count()))
    }
    await reads(page, 'the page of whoever waits for a role')
    await page.screenshot({ path: `${pictures}/waits-390.png` })
    is('a browser can offer both parts of your own name', await page.getByRole('textbox', { name: 'First name' }).getAttribute('autocomplete') === 'given-name' && await page.getByRole('textbox', { name: 'Last name' }).getAttribute('autocomplete') === 'family-name')
    await page.getByRole('textbox', { name: 'Last name' }).fill('Lund'); await page.getByRole('button', { name: 'Save' }).click(); await page.getByText('Saved.').waitFor()
    known = false; await page.reload(); await page.getByText(email).waitFor(); known = true; is('their name is theirs to put right', await page.getByRole('textbox', { name: 'Last name' }).inputValue() === 'Lund')
    await does('change', { changes: [{ kind: 'holds', id: crypto.randomUUID(), make: true, set: { member: id, role: 'seller' } }] })
    await page.locator('[role=row][tabindex]').first().waitFor()
    is('the page that they came for opens by itself once they have a role', new URL(page.url()).pathname.endsWith('/customers') && await page.locator('nav[aria-label=Pages]').count() === 1)
  })
  is(`nothing is said to be missing (${refused.join(' | ')})`, !refused.length)
  await Promise.all([mine.close(), admin.close()])
}

/** One of every kind that a role may make, through the form that its list has. What has no "New" needs a page of its own, or a program. */
const makes = async () => {
  const without = { seller: 'about hold note design draft section file mark unlike entry label view', recruiter: 'about hold design draft section file mark entry sealed label view' }
  await Promise.all((['seller', 'recruiter'] as const).map(async (as) => {
    const mine = await colleague(browser, { as }), page = seen(await mine.newPage()), none: string[] = [], refused: string[] = []
    page.setDefaultTimeout(engine === 'chromium' ? 6_000 : 20_000)
    page.on('response', async (one) => { if (one.url().endsWith('/do') && one.status() >= 400) refused.push(`${(await one.text().catch(() => '')).slice(0, 160)}`) })
    const said = await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: 'kinds', with: {} }] } }), kinds = (await said.json()).answers[0].kinds as { name: string; may: string[] }[]
    for (const { name, may } of kinds) if (may.includes('make')) await tells(page, `a new ${name}, as ${as}`, async () => {
      await page.goto(`${at}/${{ company: 'customers', person: 'people', file: 'files' }[name] ?? name}?view=all`)
      await page.locator('header').first().waitFor(); await page.waitForFunction(() => !document.querySelector('main')!.innerText.includes('Fetching'))
      const button = page.locator('header').getByRole('button', { name: /^New / })
      // It comes with the rights, which can be later than the head.
      if (!without[as].split(' ').includes(name)) await button.first().waitFor().catch(() => {})
      if (!(await button.count())) { none.push(name); return }
      await button.first().click()
      for (let n = 0; n < 6 && !/[0-9a-f-]{36}/.test(page.url()); n++) {
        const box = page.locator('[popover=auto]:popover-open'), finder = box.getByRole('combobox')
        if (await finder.count()) await box.getByRole('option').nth(n).click(); else { await box.getByRole('textbox').first().fill(`Tried ${name} ${as}`); await page.keyboard.press('Enter') }
        // It opens when the server has it, or the next thing is asked for.
        await page.waitForTimeout(300); for (const from = performance.now(); performance.now() - from < 5_000 && !/[0-9a-f-]{36}/.test(page.url()) && await page.locator('[popover=auto]:popover-open').evaluate((one) => one.textContent!.includes('Fetching')).catch(() => true); ) await page.waitForTimeout(100)
        await page.waitForTimeout(200)
      }
      is(`a new ${name} opens, as ${as}`, /[0-9a-f-]{36}/.test(page.url()) && !(await page.locator('[popover=auto]:popover-open').count()))
    })
    is(`only these have no "New" for a ${as} (${none.join(' ')})`, none.join(' ') === without[as]); is(`and none was refused for a ${as} (${refused.join(' | ')})`, refused.every((one) => one.includes('on that list already')))
    await mine.close()
  }))
}

/** Each role sees other kinds and other fields. Whatever a page asks for is something that whoever sits there may see, and every place that is offered opens. */
const roles = async () => {
  await Promise.all(['recruiter', 'seller', 'admin'].map(async (as) => {
    const mine = await colleague(browser, { as }), page = seen(await mine.newPage()), refused: string[] = []
    page.setDefaultTimeout(engine === 'chromium' ? 8_000 : 20_000)
    page.on('response', async (one) => { if (one.url().endsWith('/do') && one.status() >= 400) refused.push(`${(await one.text().catch(() => '')).slice(0, 200)} for ${one.request().postData()?.slice(-400)}`) })
    const stands = () => page.waitForFunction(() => { const text = document.querySelector('main')?.innerText ?? ''; return text.length > 20 && !text.includes('Fetching') })
    await tells(page, `every place, as ${as}`, async () => {
      await page.goto(`${at}/customers`); await page.waitForSelector('[role=row][tabindex]')
      const offered = await page.$$eval('nav a', (all) => all.map((one) => one.getAttribute('href')!))
      is(`${as} is offered what they may open (${offered.join(' ')})`, offered.includes('/deal') === (as !== 'recruiter') && offered.includes('/today') && offered.includes('/people'))
      for (const one of [...offered, '/customers?view=all', '/customers?view=former', '/customers?sort=-latest&by=owner', '/people?view=all', '/task?view=all', '/note?view=all', '/files', '/opening']) { await page.goto(at + one); await stands() }
      // One that is open, and what is done with it.
      await page.goto(`${at}/customers?view=all`); await page.locator('[role=row][tabindex] a').first().click(); await page.locator('aside').waitFor(); await stands()
      await page.keyboard.press('ControlOrMeta+k'); await page.getByRole('combobox').waitFor(); await page.keyboard.type('a'); await page.waitForTimeout(500)
      if (as === 'recruiter') { await page.goto(`${at}/deal`); await page.getByText('You may not see deals.').waitFor(); await reads(page, 'a page that is closed') }
    })
    is(`nothing is refused as ${as} (${refused.join(' | ')})`, !refused.length)
    await mine.close()
  }))
}

const rollout = async () => {
  const letters = async (page: Page) => {
    const files = await page.evaluate(async () => {
      await document.fonts.ready
      return performance.getEntriesByType('resource').filter((file) => file.name.endsWith('.woff2')).map((file) => file.name)
    })
    is('one file has all the letters of the first list', files.length === 1 && files[0]!.endsWith('scope.woff2'))
  }
  const page = await opens('/customers')
  await letters(page)
  if (await page.evaluate(() => !!document.documentElement.dataset.files)) {
    const old = await page.request.get(at + '/next/today.wasm')
    is('a tab from before the first hashes can still fetch its program', old.ok() && old.headers()['content-type'] === 'application/wasm')
    const home = await colleague(browser), today = seen(await home.newPage()), answer = Promise.withResolvers<void>()
    let visits = 0
    await today.route('**/do', async (route) => {
      const asked = route.request().postData() ?? ''
      if (asked.includes('"do":"me"') && asked.includes('"do":"house"')) { visits++; await answer.promise }
      await route.continue().catch(() => {})
    })
    try {
      await today.goto(at + '/next/', { waitUntil: 'commit' })
      await today.waitForURL(at + '/next/today', { waitUntil: 'commit' })
    } finally { answer.resolve() }
    await today.waitForSelector('.today-row')
    is(`Today keeps the pending answer when the home address takes its name (asked ${visits} times)`, visits === 1)
    await close(home)
    const slow = await colleague(browser, { width: 390 }), list = seen(await slow.newPage()), font = Promise.withResolvers<void>()
    const start = await (await list.request.get(at + '/customers')).text()
    await list.setContent(start.slice(0, start.lastIndexOf('<style media=')).replace(/<script[^>]*>[\s\S]*?<\/script>/, ''))
    const desktop = list.locator('#waiting > .broad')
    is('a phone never shows the desktop while its own frame is on the way', await desktop.count() === 1 && await desktop.isHidden())
    await list.route('**/*.scope.woff2', async (route) => { await font.promise; await route.continue().catch(() => {}) })
    await tells(list, 'the letters come after the first rows', async () => {
      await list.goto(at + '/customers', { waitUntil: 'commit' })
      const link = list.locator('[role=row][tabindex] a').first()
      const family = () => link.evaluate((a) => getComputedStyle(a).fontFamily)
      await link.waitFor()
      const before = await family()
      const arrived = list.waitForResponse((response) => response.url().endsWith('.scope.woff2'))
      font.resolve()
      await (await arrived).finished()
      await letters(list)
      is('a late font leaves the rows in the letters they started with', before.startsWith('system-ui') && await family() === before)
    })
    await close(slow)
    for (const width of [390, 950, 1440]) {
      const mine = await colleague(browser, { width }), tab = seen(await mine.newPage())
      const release = Promise.withResolvers<void>()
      let requests = 0
      const questions: string[] = []
      await tab.route('**/*.host.js', async (route) => { await release.promise; await route.continue().catch(() => {}) })
      await tab.route('**/do', (route) => {
        const body = route.request().postData() ?? ''
        if (body.includes('"customers.standing"') && body.includes('"me"')) {
          questions.push(body.slice(body.indexOf(',"steps":')))
          if (width === 950 && questions.length === 1) return route.fulfill({ status: 403 })
        }
        return route.continue()
      })
      const first = tab.waitForResponse((response) => response.url().endsWith('/do'))
      await tab.route('**/*.screens.wasm', async (route) => { requests++; await release.promise; await route.continue().catch(() => {}) })
      await tab.goto(at + '/customers', { waitUntil: 'commit' })
      try {
        await tab.waitForSelector('#waiting nav:visible', { timeout: 4_000 })
        const asked = (await first).request().postData()!
        const steps = await tab.locator('script[data-steps]').getAttribute('data-steps')
        is('the question leaves before the script and the program arrive, with me first', steps?.startsWith(',"steps":[{"do":"me",') && asked.endsWith(steps))
        if (width === 1440) await tab.evaluate(() => history.replaceState(null, '', '/people'))
        is(`the menu, head and quiet rows precede the program at ${width}`, await tab.locator('#waiting header:visible').count() > 0 && await tab.locator('#waiting .many:visible').count() === 1 && !await tab.$('#page > *'))
      } finally { release.resolve() }
      await tab.waitForSelector('[role=row][tabindex]')
      is('the host uses the copy already on its way', requests === 1)
      if (width === 1440) is('a change of address discards the first answer', await tab.locator('[role=row] a[href*="/people/"]').count() > 0)
      is('the first question is asked again only after a refusal', questions.length === (width === 950 ? 2 : 1) && new Set(questions).size === 1)
      is('the frame leaves when the page is ready', !await tab.$('#waiting'))
      await close(mine)
    }
  }
  await close(page.context())

  const swedish = await colleague(browser, { locale: 'sv-SE' }), retry = seen(await swedish.newPage())
  await tells(retry, 'the first attempt to bring the Swedish words fails', async () => {
    let attempts = 0
    await retry.route('**/*sv.txt', (route) => ++attempts === 1 ? route.abort() : route.continue())
    await retry.goto(at + '/customers')
    await retry.waitForSelector('[role=row][tabindex]')
    await letters(retry)
    is('Swedish comes through on the second attempt', attempts === 2 && await retry.locator('html').getAttribute('lang') === 'sv' && await retry.getByRole('link', { name: 'Företag', exact: true }).isVisible())
  })
  await tells(retry, 'the language chosen here, in today’s Scope, or by the browser', async () => {
    await retry.evaluate(() => localStorage.setItem('scope-language', 'en'))
    await retry.reload()
    await retry.getByRole('link', { name: 'Companies', exact: true }).waitFor()
    await retry.evaluate(() => localStorage.setItem('scope.language', 'sv'))
    await retry.reload()
    await retry.getByRole('link', { name: 'Företag', exact: true }).waitFor()
  })
  await close(swedish)

  await Promise.all(['host.js', 'screens.wasm'].map(async (name) => {
    const mine = await colleague(browser), next = seen(await mine.newPage())
    await tells(next, `a page reaches a city ten seconds before ${name}`, async () => {
      let attempts = 0
      const until = Date.now() + 10_000
      await next.route((url) => url.pathname.endsWith(name), (route) => {
        attempts++
        return Date.now() < until ? route.fulfill({ status: 404 }) : route.continue()
      })
      await next.goto(at + '/customers')
      await next.getByText('Scope cannot be reached. It is trying again by itself …').waitFor()
      await next.waitForSelector('[role=row][tabindex]', { timeout: 24_000 })
      is(`${name} was tried again and the page opened`, attempts > 1 && !await next.$('#waiting'))
    })
    await close(mine)
  }))
}

const areas = async () => {
  const page = await opens('/customers', { width: 950, builds: true })
  await tells(page, 'changing areas', async () => {
    const today = page.getByRole('link', { name: 'Today', exact: true })
    const programs = () => page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.endsWith('.wasm')).length)
    is('a list brings one program', await programs() === 1)
    await page.locator('[role=row] a').first().click()
    const field = page.getByRole('textbox', { name: 'Write a note' })
    await field.fill('Half written')
    const here = page.url()
    await today.click()
    await page.waitForSelector('.today-row')
    await page.goBack()
    await page.waitForSelector('aside [contenteditable]')
    is('back from another area keeps the note', (await wrote(field)) === 'Half written' && page.url() === here)
    await page.goForward()
    await page.waitForSelector('.today-row')
    is('a second visit needs no second copy', await programs() === 1)
    await drawings(page)
    is('the remaining drawings come just once', await moreDrawings(page) === 1)
    // Somebody comes back to a list far down while the line is slow.
    await page.getByRole('link', { name: 'People', exact: true }).click(); await page.waitForSelector('[role=row][tabindex]')
    await page.evaluate(() => { document.querySelector('[role=grid]')!.scrollTop = 20_000 }); await painted(page)
    await today.click(); await page.waitForSelector('.today-row')
    const slow = Promise.withResolvers<void>()
    await page.route('**/do', async (route) => { await slow.promise; await route.continue().catch(() => {}) })
    await page.goBack(); await page.getByRole('textbox', { name: 'Search' }).click()
    is('the rows are still there without a second answer', !!(await page.$('[role=row][tabindex]')))
    await page.waitForSelector('[role=row][tabindex]'); await painted(page)
    is('and a window that somebody has pressed in meanwhile is full of rows', await page.evaluate(() => { const list = document.querySelector('[role=grid]')!.getBoundingClientRect(); return [60, 300, 500].every((y) => !!document.elementFromPoint(list.left + 100, list.top + y)?.closest('[role=row][tabindex]')) }))
    slow.resolve(); await page.unroute('**/do')
  })
  await close(page.context())
}

/** A browser can compute wrongly once a program has run for a while, and say nothing (see the README). So some thousand notes are written in one start, to a server that says yes to everything, and each
 * number is looked at. */
const ids = async () => {
  const page = await opens('/customers')
  await tells(page, 'ids', async () => {
    const said = await page.evaluate(async () => {
      const file = document.querySelector<HTMLLinkElement>('link[type="application/wasm"]')?.href ?? '/next/screens.wasm'
      const { exports } = (await WebAssembly.instantiateStreaming(fetch(file), {})).instance, it = exports as any, about = '0a0b0c0d-1122-4334-a556-677889900112'
      const lent = (what: object) => { const raw = new TextEncoder().encode(JSON.stringify(what)), at = it.blood_alloc(raw.length, 16) >>> 0; new Uint8Array(it.memory.buffer, at, raw.length).set(raw); return [at, raw.length] }
      it.__wasm_call_ctors?.()
      const app = it.screens_begin(...lent({ address: `/customers/${about}`, dice: { one: 1234567, two: 7654321 } }), 1, 0, 0), seen = new Map<string, number>(), wrong: string[] = []
      const tell = (what: object, body: object) => {
        const size = it.screens_happened(app, ...lent({ now: 1, ...what }), ...lent(body)), out = it.blood_alloc(size, 16) >>> 0
        it.screens_said(app, out, size); const text = new TextDecoder().decode(new Uint8Array(it.memory.buffer, out, size)); it.blood_free(out, size)
        return (JSON.parse(text) as { then: { do: string; id: string; body: string }[] }).then.filter((one) => one.do === 'Fetch' && one.body.includes('"change"'))
      }
      for (let n = 0; n < 1_500; n++) for (const one of tell({ what: 'say', text: JSON.stringify({ One: { said: { Write: { text: `Note ${n}`, sort: 'note', at: '', with: [] } } } }) }, {})) {
        const [note, link] = (JSON.parse(one.body) as { steps: { with: { changes: { id: string; set: Record<string, string> }[] } }[] }).steps[0]!.with.changes
        if (link!.set.target !== about || link!.set.item !== note!.id || note!.set.body !== `Note ${n}`) wrong.push(one.body.slice(0, 400))
        for (const id of [one.id, note!.id, link!.id]) { seen.set(id, (seen.get(id) ?? 0) + 1); if (/0{8}$|^0{8}/.test(id)) wrong.push(id) }
        tell({ what: 'came', text: one.id, status: 200 }, { answers: [{ touched: 1 }] })
      }
      return { ids: seen.size, wrong: [...wrong, ...[...seen].filter(([, n]) => n > 1).map(([id]) => `twice ${id}`)] }
    })
    is(`4,500 ids are whole, and none is there twice (${said.ids}, ${said.wrong.length} wrong, such as ${said.wrong[0]})`, said.ids === 4_500 && !said.wrong.length)
  })
  await close(page.context())
}

const reportPictures = async (page: Page, name: string, widths: number[]) => {
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    for (const colorScheme of ['dark', 'light'] as const) {
      await page.emulateMedia({ colorScheme })
      await painted(page)
      await page.screenshot({ path: `${pictures}/${name}-${width}-${colorScheme}.png`, animations: 'disabled' })
    }
  }
}

/** The program's memory is ruined under it, so that it ends as it would by a mistake of ours or of the browser. Nobody is to notice. */
const fallen = async () => {
  const mine = await colleague(browser, { width: 950, builds: true }), page = seen(await mine.newPage())
  page.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
  const part = current.getStore()!
  const reports: string[] = []
  page.on('request', (request) => {
    if (request.url().endsWith('/do') && request.postData()?.includes('"do":"wrong.tell"')) reports.push(request.postData()!)
  })
  let fell = 0
  page.on('pageerror', (one) => { if (/unreachable|out of bounds|memory|table|stack|indirect/i.test(one.message)) fell++; else failed(`error after a fall: ${one.message} ${one.stack?.split('\n')[1] ?? ''}`, part) })
  await page.addInitScript(() => {
    const ruin: Record<string, number> = ((globalThis as any).ruin = {}), { instantiate } = WebAssembly
    WebAssembly.instantiate = (async (module: WebAssembly.Module, more: WebAssembly.Imports) => {
      const { exports } = await instantiate(module, more), all: Record<string, any> = { ...exports }
      for (const one of ['screens_begin', 'screens_happened']) all[one] = (...given: any[]) => {
        const { buffer } = exports.memory as WebAssembly.Memory, what = one === 'screens_begin' ? 'begin' : (JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, given[1], given[2]))) as { what: string }).what
        if (ruin[what]) { ruin[what]--; new Uint8Array(buffer).fill(255) }
        return (exports as any)[one](...given)
      }
      return { exports: all }
    }) as typeof instantiate
  })
  /** The next time that it begins, or hears of a press or a letter. */
  const ruins = (what: 'begin' | 'press' | 'type', times = 1) => page.evaluate(([what, times]) => { (globalThis as any).ruin[what] = times }, [what, times] as const)
  const text = page.getByRole('textbox', { name: 'Write a note' }), name = page.getByRole('textbox', { name: 'Name', exact: true })
  /** The page of the next program is there. Until then the old one stands, and only letters are heard. */
  const begun = () => page.locator('#page:not([aria-busy])').waitFor({ state: 'attached' })
  const caret = () => page.evaluate(() => { const at = document.activeElement as HTMLInputElement; return `${at.getAttribute('aria-label') ?? at.getAttribute('placeholder')} ${at.selectionStart}` })
  await page.goto(`${at}/customers`); await page.waitForSelector('[role=row][tabindex]')
  await page.locator('[role=row] a').first().click(); await text.waitFor()
  await tells(page, 'a trap in a page that is open', async () => {
    const line = `Written once ${Date.now()}`, was = await holds(page, 'Name'), calls: string[] = []
    let lets = () => {}
    const held = new Promise<void>((go) => { lets = go })
    await page.route('**/do', async (route) => { const body = route.request().postData()!; if (body.includes(line)) { calls.push(body); if (calls.length === 1) await held } await route.continue().catch(() => {}) })
    await text.fill(line); await page.getByRole('button', { name: 'Save', exact: true }).click(); await text.fill('The next one')
    // It falls on a letter in the middle of a name, while a note is on its way.
    await value(page, 'Name').click(); await page.keyboard.press('Home'); await page.keyboard.type('Old ')
    const before = fell; await ruins('type'); await page.keyboard.type('a'); await begun(); await page.locator('input[aria-label=Name]:focus').waitFor()
    is(`what is being written stands there, with the caret where it was (${await name.inputValue()}, ${await caret()})`, fell === before + 1 && (await name.inputValue()) === `Old a${was}` && (await caret()).endsWith(' 5'))
    await page.keyboard.type('nd '); is('and one goes on writing', (await name.inputValue()) === `Old and ${was}`)
    is('and so does what stood in another field', (await wrote(text)) === 'The next one')
    lets(); await page.getByText('Note saved.', { exact: true }).waitFor()
    const lines = page.locator('article', { hasText: line }); await page.waitForFunction((line) => [...document.querySelectorAll('article')].filter((one) => one.textContent!.includes(line)).length === 1, line).catch(() => {})
    is(`what was on its way is written once (sent ${calls.length} times, as ${new Set(calls.map((one) => JSON.parse(one).id)).size} call, ${new Set(calls).size} body, ${await lines.count()} line)`, new Set(calls).size === 1 && (await lines.count()) === 1)
    const undone = async (words: string) => { await page.getByText('Note saved.', { exact: true }).waitFor(); await page.getByRole('button', { name: 'Undo' }).last().click(); await page.locator('article', { hasText: words }).waitFor({ state: 'hidden' }) }
    await name.focus(); await page.keyboard.press('Escape'); is('Escape takes the name back', (await holds(page, 'Name')) === was)
    await undone(line)
    // It falls on the press that sends something.
    const second = `Pressed once ${Date.now()}`
    await text.fill(second); await ruins('press'); await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.locator('article', { hasText: second }).waitFor()
    is('a restart reports once without typed words, record ids or the stack message', reports.length === 1 && reports[0]!.includes('Restarted') && reports[0]!.includes('Save') && !reports[0]!.includes(second) && !reports[0]!.includes('The next one') && !reports[0]!.includes(was))
    is('a press that it falls on is done, once', (await page.locator('article', { hasText: second }).count()) === 1 && (await wrote(text)) === '')
    await undone(second)
    // A mistake of ours comes again each time that this is pressed.
    await text.fill('Kept'); await ruins('press', 2); await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.waitForFunction(() => (globalThis as any).ruin.press === 0); await begun(); await painted(page)
    is('a press that it falls on each time is left out, and the page goes on', (await wrote(text)) === 'Kept' && !(await page.getByText('This page has stopped').count()))
    await text.fill('')
    const top = () => page.evaluate(() => document.querySelector('[role=grid]')!.scrollTop)
    await page.keyboard.press('Escape'); await page.locator('aside').waitFor({ state: 'detached' })
    await page.evaluate(() => { document.querySelector('[role=grid]')!.scrollTop = 400 }); await painted(page); const there = await top()
    await ruins('type'); await page.getByRole('textbox', { name: 'Search' }).press('End'); await page.getByRole('textbox', { name: 'Search' }).pressSequentially('a'); await page.waitForURL(/words=a/)
    is(`a letter in the filter comes through (${there}, ${await top()})`, (await page.getByRole('textbox', { name: 'Search' }).inputValue()) === 'a' && new URL(page.url()).searchParams.get('words') === 'a')
  })
  await tells(page, 'a program that falls each time', async () => {
    await ruins('begin', 99); await ruins('type', 99); await page.getByRole('textbox', { name: 'Search' }).pressSequentially('b')
    await page.getByRole('alert').filter({ hasText: 'This page has stopped' }).waitFor()
    await page.getByText('Report received.').waitFor()
    is('a terminal stop is reported once, including all failed restarts', reports.filter(one => one.includes('Stopped ·')).length === 1)
    is('a stop leaves the keyboard and text with whoever was typing', await page.getByRole('textbox', { name: 'Search' }).evaluate(el => el === document.activeElement && document.elementFromPoint(el.getBoundingClientRect().left + 8, el.getBoundingClientRect().top + 8) === el))
    await reportPictures(page, 'stopped', [950])
    await page.getByRole('textbox', { name: 'What happened?' }).fill('Stopped after typing' + 'å'.repeat(35_000))
    await page.getByRole('button', { name: 'Send more details' }).click()
    await page.getByText('Shorten the text and try again.').waitFor()
    const detail = page.getByRole('textbox', { name: 'What happened?' })
    is('a refused report can be shortened without losing the text', await detail.isEditable() && (await detail.inputValue()).endsWith('å'.repeat(35_000)))
    await detail.fill('Stopped after typing')
    await page.getByRole('button', { name: 'Send more details' }).click()
    await page.getByText('Report received.').nth(1).waitFor()
    is('the seller can add their own words even after a stop', reports.at(-1)?.includes('Stopped after typing') === true)
    is('says so, and is left as it stands', await page.getByRole('textbox', { name: 'Search' }).inputValue() === 'ab')
  })
  await tells(page, 'a stop on a phone', async () => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${at}/settings/you`)
    await page.getByRole('group', { name: 'Job title' }).getByRole('button').click()
    const field = page.getByRole('textbox', { name: 'Job title' })
    await ruins('begin', 99); await ruins('type', 99)
    await field.fill('Account manager')
    await page.getByText('Report received.').waitFor()
    is('a phone keeps the words in the field and out of the report', await field.inputValue() === 'Account manager' && !reports.at(-1)?.includes('Account manager'))
    await reportPictures(page, 'stopped', [390])
  })
  await close(mine)
}

const beside = async () => {
  const mine = await colleague(browser), page = seen(await mine.newPage())
  await tells(page, 'news in another window', async () => {
    let tell: ((text: string) => void) | undefined
    await page.routeWebSocket('**/live?*', (line) => { tell = (text) => line.send(text) })
    await page.goto(at + '/customers')
    await page.locator('[role=row][tabindex]').first().waitFor()
    const title = await page.title()
    // Somebody works beside Scope with both windows in view.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hasFocus', { configurable: true, value: () => false })
      dispatchEvent(new Event('blur'))
    })
    const calls: string[] = []
    page.on('request', (request) => { if (request.url().endsWith('/do')) calls.push(request.postData() ?? '') })
    if (!tell) throw Error('Scope has no line')
    const refreshed = () => page.waitForResponse((response) => response.request().postData()?.includes('customers.standing') ?? false)
    const visible = refreshed()
    tell('note about')
    await (await visible).finished()
    is('a visible window follows the list without the keyboard', calls.some((one) => one.includes('customers.standing')))
    calls.length = 0
    // Chromium can leave out the event that would have told the program the tab was hidden.
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }) })
    tell('note about')
    tell('note about')
    tell('message')
    await page.waitForFunction(() => document.title.startsWith('✉'))
    is('mail is announced without asking for the list', !calls.length)
    const back = refreshed()
    await page.evaluate(() => {
      Reflect.deleteProperty(document, 'hidden')
      Reflect.deleteProperty(document, 'hasFocus')
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await back
    await page.getByText('This page may be out of date.').waitFor({ state: 'hidden' })
    is('the list comes back once and the envelope goes', calls.filter((one) => one.includes('customers.standing')).length === 1 && await page.title() === title)
  })
  await close(mine)
}

const interrupted = async () => {
  const page = await opens('/customers', { width: 950, dark: true })
  await tells(page, 'losing a reply and signing in again', async () => {
    await firstDrawings(page)
    let version = 'one', checks = 0
    await page.route('**/version', (route) => { checks++; return route.fulfill({ json: { revision: version } }) })
    await Promise.all([page.waitForResponse((r) => r.url().endsWith('/version')), page.reload()])
    const calls: string[] = []; let gone_ = false
    const note = `One note ${Date.now()}`, text = page.getByRole('textbox', { name: 'Write a note' })
    await page.locator('[role=row] a').first().click()
    await text.fill(note)
    await page.route('**/do', async (route) => {
      const body = route.request().postData()!
      if (body.includes(note)) {
        calls.push(body)
        if (calls.length === 1) { await route.fetch(); return route.abort() }
        if (calls.length === 2) gone_ = true
      }
      if (gone_) return route.fulfill({ status: 401, body: '' })
      return route.continue()
    })
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await text.fill('Next draft')
    const again = page.getByRole('link', { name: 'Continue with Google' })
    await again.waitFor()
    is('of whoever is signed out nothing is left on the page', !(await page.innerText('body')).includes(note) && !(await page.innerText('body')).includes('Next draft') && !(await page.locator('[role=row]').count()))
    gone_ = false
    is('opening the line needs no second version check', checks === 1)
    const next = 'fedcba9876543210abcd.screens.wasm'
    await page.route('**/next/index.html', (route) => route.fulfill({ contentType: 'text/html', body: `<html data-files='{"screens.wasm":"${next}"}'>` }))
    await page.route('**/next/' + next, (route) => route.fulfill({ contentType: 'application/wasm', body: 'never run' }))
    const kept = engine !== 'webkit' && page.waitForResponse((response) => response.url().endsWith(next))
    version = 'two'
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await again.waitFor({ state: 'hidden' })
    await page.getByText('Note saved.', { exact: true }).waitFor()
    await page.getByText('A new version is ready.', { exact: false }).waitFor()
    if (kept) is('the new program is fetched while the old one keeps the draft', (await kept).ok())
    is('the release is announced just once', (await page.getByText('A new version is ready.', { exact: false }).count()) === 1)
    is('a lost answer and a sign-in keep the call id', calls.length === 3 && new Set(calls).size === 1)
    // All that the page knows is asked for anew.
    await page.locator('article', { hasText: note }).first().waitFor()
    is('one note was made', (await page.locator('article', { hasText: note }).count()) === 1)
    is(`and the next draft is still here (${await wrote(text)})`, await wrote(text) === 'Next draft')
    await page.getByRole('button', { name: 'Undo' }).click()
    await page.locator('article', { hasText: note }).waitFor({ state: 'hidden' })
    // Signed out again. This time the note is written in the tab that one signs in with.
    const twice = `In the other tab ${Date.now()}`; let out = false, back = false
    await page.unroute('**/do'); await page.route('**/do', (route) => { if (!back && (route.request().postData() ?? '').includes(twice)) out = true; return out ? route.fulfill({ status: 401, body: '' }) : route.continue() })
    await text.fill(twice); await page.getByRole('button', { name: 'Save', exact: true }).click(); await again.waitFor()
    const other = seen(await page.context().newPage()); await other.goto(page.url())
    const there = other.getByRole('textbox', { name: 'Write a note' }); await there.waitFor()
    is('what waits in one tab stands in the next one', (await wrote(there)) === twice)
    await other.getByRole('button', { name: 'Save', exact: true }).click(); await other.getByText('Note saved.', { exact: true }).waitFor()
    out = false; back = true; await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await again.waitFor({ state: 'hidden' }); await page.locator('article', { hasText: twice }).waitFor()
    is('and is written once, though both had it', (await page.locator('article', { hasText: twice }).count()) === 1 && (await other.locator('article', { hasText: twice }).count()) === 1)
    // It leaves the company as it was: whose turn it is there hangs on what was noted last.
    await other.getByRole('button', { name: 'Undo' }).click(); await other.locator('article', { hasText: twice }).waitFor({ state: 'hidden' })
  })
  await tells(page, 'a browser that has no room left', async () => {
    await page.evaluate(() => { let some = 'x'.repeat(1_000_000); for (let n = 0; some; n++) try { localStorage.setItem(`full ${n}`, some) } catch { some = some.slice(0, some.length >> 1) } })
    const text = page.getByRole('textbox', { name: 'Write a note' })
    await text.fill('Written without room'); await painted(page)
    is('what is written stands in the tab all the same', (await wrote(text)) === 'Written without room' && !(await page.getByText('This page has stopped').count()))
    await page.evaluate(() => { for (const one of Object.keys(localStorage)) if (one.startsWith('full ')) localStorage.removeItem(one) })
    await text.fill('')
  })
  await tells(page, 'an import over which somebody else signs in', async () => {
    let batches = 0, other = false
    // Nothing of it comes into the company: the first five hundred are said to be saved, and then the session is another's, until the page is loaded anew.
    await page.unroute('**/do'); await page.route('**/do', (route) => {
      const said = JSON.parse(route.request().postData() ?? '{}')
      if (said.through === 'import') { if (++batches === 1) return route.fulfill({ json: { id: said.id, answers: [{}], changes: [] } }); other = true; return route.fulfill({ status: 401, body: '' }) }
      // Only the session check asks for me alone. A page refresh can ask for me and seven other things first.
      if (other && said.steps?.length === 1 && said.steps[0]?.do === 'me') { other = false; return route.fulfill({ json: { id: said.id, answers: [{ member: crypto.randomUUID(), via: null, roles: ['seller'], zone: 'Europe/Stockholm' }], changes: [] } }) }
      return route.continue()
    })
    await page.goto(page.url().replace(/\/customers.*/, '/import/deal'))
    const [picks] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Choose a file' }).click()])
    await picks.setFiles({ name: 'sales.csv', mimeType: 'text/csv', buffer: Buffer.from(`Name\n${Array.from({ length: 501 }, (_, n) => `Deal ${n}`).join('\n')}`) })
    await page.getByRole('button', { name: 'Import 501 deals' }).click()
    await page.getByText('An import broke off at 500 of 501 rows.', { exact: false }).waitFor()
    is('how far it had come is said once the page is there anew', batches === 2)
  })
  await close(page.context())
}

// The same handles on a grid that wraps and a board with an empty lane. Listen to what the page will hear.
const places = async () => {
  const page = seen(await browser.newPage({ hasTouch: engine === 'chromium' }))
  const bundle = await Bun.build({ entrypoints: [`${import.meta.dir}/host/hands.ts`], format: 'esm', target: 'browser' })
  const zone = (key: string, columns = 0) => `data-zone='${JSON.stringify({ list: 'a', key, columns })}'`
  const card = (key: string) => `<div data-rides="a ${key}"><button data-drag="a ${key}">${key}</button></div>`
  await page.setContent(`<style>section{display:grid;width:400px;grid-template-columns:repeat(2,200px)}div,article{height:60px}button{touch-action:none;width:80px;height:40px}</style>
    <section data-list="a" ${zone('grid', 2)}>${card('one')}${card('two')}${card('three')}</section>
    <section data-list="a"><article ${zone('left')}>${card('four')}</article><article ${zone('right')}></article></section>`)
  await page.addScriptTag({ type: 'module', content: `${await bundle.outputs[0]!.text()}
    document.querySelector('div').insertAdjacentHTML('beforeend', '<button id="edge" data-widen="a one" aria-valuenow="1" aria-valuemin="1" aria-valuemax="2">edge</button>')
    hands(document.body, () => 1, what => document.title = what.text)` })
  await page.waitForSelector('#edge')
  await page.getByText('one', { exact: true }).press('Alt+ArrowDown')
  is('a card moves down a whole row', await page.title() === '{"zone":"grid","before":""}')
  await page.getByText('four').press('Alt+ArrowRight')
  is('a card can move to an empty lane', await page.title() === '{"zone":"right","before":""}')
  await page.locator('#edge').press('ArrowRight')
  is('an edge moves by one column', await page.title() === '2')
  const last = await middle(page, 'button:has-text("three")'), first = await middle(page, 'button:has-text("one")')
  const mouse = page.mouse, edge = await middle(page, '#edge')
  await page.evaluate(() => document.title = '')
  await mouse.move(edge.x, edge.y); await mouse.down(); await mouse.move(edge.x + 150, edge.y)
  is('widening previews whole columns', (await page.locator('div').first().boundingBox())!.width === 400)
  await mouse.up()
  is('a pointer widens by one column and leaves the grid to the page', await page.title() === '2' && (await page.locator('div').first().boundingBox())!.width === 200)
  await mouse.move(last.x, last.y); await mouse.down(); await mouse.move(first.x, first.y)
  await page.keyboard.press('Escape'); await mouse.up()
  is('escape leaves everything where it was', await page.title() === '2' && !await page.$('[data-lifted],[data-insert]'))
  await mouse.move(last.x, last.y); await mouse.down(); await mouse.move(first.x, first.y); await mouse.up()
  is('a card is dropped before the first on the previous row', await page.title() === '{"zone":"grid","before":"one"}')
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page), from = await middle(page, 'button:has-text("four")')
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from.x, y: from.y }] })
    await page.locator('[data-lifted]').first().waitFor()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + 200, y: from.y }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    is('a finger puts a card in the empty lane', await page.title() === '{"zone":"right","before":""}')
  }
  await close(page.context())
}


/** Oneself, how things look, and what the company has filled in. */
const settings = async () => {
  const [seller, admin] = await Promise.all([opens('/settings/you', { width: 950 }), opens('/settings', { as: 'admin', dark: true })])
  await tells(seller, 'one\'s own settings', async () => {
    const title = seller.getByRole('group', { name: 'Job title' }), text = `Networks ${Date.now() % 1_000}`
    is('a seller sees nothing of what an owner sets', !(await seller.getByRole('link', { name: 'Connections' }).count()))
    await title.getByRole('button').click(); await seller.getByRole('textbox', { name: 'Job title' }).fill(text); await seller.keyboard.press('Enter')
    await seller.getByText('Job title is saved.').waitFor()
    await seller.reload(); await title.getByText(text).waitFor()
    is('what somebody says of themselves is there when they come back', true)
    await title.getByRole('button').click(); await seller.getByRole('textbox', { name: 'Job title' }).fill('Something else'); await seller.keyboard.press('Enter')
    await seller.getByRole('button', { name: 'Undo' }).click(); await seller.getByText('Undone.').waitFor(); await seller.reload(); await title.getByText(text).waitFor()
    is('a seller takes back what they have said of themselves', true)
    await reads(seller, 'one\'s own profile')
    await seller.getByRole('link', { name: 'Look and language' }).click(); const look = seller.getByRole('group', { name: 'Light or dark' }); await look.getByRole('button').click(); await seller.getByRole('menuitemradio', { name: 'Dark' }).click(); await look.getByText('Dark', { exact: true }).waitFor()
    await seller.setViewportSize({ width: 640, height: 512 })
    await painted(seller)
    is('language and appearance fit beside the settings menu at double size', await seller.locator('main [role=group] button').evaluateAll(all => all.length > 0 && all.every(el => {
      const box = el.getBoundingClientRect()
      return box.left >= 0 && box.right <= innerWidth && box.width >= 24
    })))
    await seller.setViewportSize({ width: 950, height: 900 })
    const ground = () => seller.evaluate(() => getComputedStyle(document.querySelector('main')!).backgroundColor)
    is('dark is dark at once', (await ground()) === 'rgb(13, 17, 23)')
    await seller.reload(); await look.getByText('Dark', { exact: true }).waitFor()
    is('and is so when the page comes back', (await ground()) === 'rgb(13, 17, 23)')
    await seller.setViewportSize({ width: 1100, height: 900 }); await seller.getByRole('radio', { name: 'Dark' }).waitFor(); await seller.keyboard.press('Tab'); await seller.getByRole('radio', { name: 'Dark' }).focus(); await seller.keyboard.press('ArrowRight')
    is('the arrows go through what one of a few can be', (await ground()) === 'rgb(255, 255, 255)' && (await seller.evaluate(() => document.activeElement!.textContent)) === 'As the computer')
  })
  await tells(admin, 'the company\'s settings', async () => {
    await admin.getByRole('textbox', { name: 'Search settings' }).fill('phone num'); await admin.keyboard.press('Enter')
    await admin.waitForURL(/at=country/); await admin.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Country')
    is('what is looked for has the keyboard where it is set', true)
    await reads(admin, 'the settings of the company')
    await admin.getByRole('link', { name: 'Connections' }).click(); const server = admin.getByRole('region', { name: 'Outgoing mail' }); await server.getByRole('button', { name: 'Outgoing mail' }).click(); await server.getByRole('group').first().waitFor()
    is('no secret is shown', !(await admin.innerText('main')).includes('"') && (await server.innerText()).includes('Filled in'))
    await reads(admin, 'the connections')
  })
  await tells(admin, 'colleagues and roles', async () => {
    await admin.goto(`${at}/colleagues`); await admin.getByText('Kerstin Kollega').click()
    await admin.locator('aside').getByText(/^\d+ customers?$/).waitFor(); await admin.getByText('Sign out and transfer everything').waitFor()
    await reads(admin, 'a colleague')
    const reader = admin.getByRole('switch', { name: 'Read confidential notes about candidates' }), was = await reader.getAttribute('aria-checked')
    await reader.click(); await admin.getByText(was === 'true' ? 'The role is removed.' : 'The role is given.').waitFor()
    is('a switch holds at once', (await reader.getAttribute('aria-checked')) !== was)
    await admin.getByRole('button', { name: 'Undo' }).first().click(); await admin.getByText('Undone.').waitFor()
    await admin.waitForFunction((was) => document.querySelector('aside [role=switch]')?.getAttribute('aria-checked') === was, was)
    is('and is taken back', true)
    await admin.goto(`${at}/colleagues/new`); await admin.getByRole('textbox', { name: /Email addresses/ }).fill(`new.${Date.now()}@aspvik.example`)
    await admin.getByRole('radio', { name: /^Recruiter/ }).click(); await admin.getByRole('button', { name: 'Invite', exact: true }).last().click()
    await admin.getByText('The invitation is on its way.').waitFor()
    await admin.waitForURL(/view=invited/); await admin.locator('aside').getByRole('button', { name: 'Close' }).click(); await admin.getByText('Send again').first().waitFor()
    await reads(admin, 'who is invited')
    const many = await admin.getByRole('button', { name: 'Withdraw' }).count()
    await admin.getByRole('button', { name: 'Withdraw' }).first().click(); await admin.getByText('The invitation is withdrawn.').waitFor()
    is('an invitation is withdrawn', (await admin.getByRole('button', { name: 'Withdraw' }).count()) === many - 1)
    await admin.goto(`${at}/roles`); await admin.getByRole('gridcell', { name: 'Seller' }).click(); await admin.getByText('Merge duplicate records').waitFor()
    await reads(admin, 'a role')
  })
  await tells(admin, 'kinds and fields', async () => {
    const name = `Contracts ${Date.now() % 100_000}`, beside = admin.locator('aside')
    await admin.goto(`${at}/kinds/new`); await admin.getByRole('textbox', { name: /Plural name/ }).fill(name); await admin.getByRole('textbox', { name: /Singular name/ }).fill('Contract')
    await admin.getByRole('button', { name: 'Create kind' }).click(); await beside.getByRole('heading', { name }).waitFor()
    await beside.getByRole('button', { name: 'New field' }).click(); await admin.getByRole('textbox', { name: 'Field name' }).fill('State'); await admin.getByRole('radio', { name: /^One of several/ }).click()
    await reads(admin, 'a new field')
    await admin.getByRole('button', { name: 'Create field' }).click(); await beside.getByRole('heading', { name: 'State' }).waitFor()
    for (const one of ['Draft', 'Signed', 'Ended']) { await beside.getByRole('button', { name: 'New choice' }).click(); await admin.getByRole('textbox', { name: 'New choice' }).fill(one); await admin.keyboard.press('Enter'); await beside.getByRole('button', { name: `Move ${one}` }).waitFor() }
    const order = () => beside.locator('[data-rides^="choices "]').evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.rides!.split(' ')[1]).join())
    const [from, to] = [await middle(admin, 'aside [aria-label="Move Ended"]'), await middle(admin, 'aside [aria-label="Move Draft"]')]
    await admin.mouse.move(from.x, from.y); await admin.mouse.down(); await admin.mouse.move(from.x, from.y - 20, { steps: 3 }); await admin.mouse.move(to.x, to.y - 8, { steps: 6 }); await admin.mouse.up(); await admin.waitForTimeout(100)
    is(`a choice is dragged to where it is let go (${await order()})`, (await order()) === 'ended,draft,signed')
    await beside.getByRole('button', { name: 'Move Ended' }).focus(); await admin.keyboard.press('Alt+ArrowDown'); await admin.waitForTimeout(100)
    is(`and by the keyboard (${await order()})`, (await order()) === 'draft,ended,signed')
    await reads(admin, 'the choices of a field')
    await beside.getByRole('button', { name: 'Turn State off' }).click(); await beside.getByRole('button', { name: 'Erase' }).click(); await admin.getByRole('button', { name: 'Remove it for good' }).click()
    await admin.getByText('It is erased for good.').waitFor()
    is('what is off can go for good', true)
  })
  await tells(admin, 'keys, mailboxes and how Scope stands', async () => {
    const beside = admin.locator('aside'), name = `Website ${Date.now() % 100_000}`
    await admin.goto(`${at}/keys/new`); await admin.getByRole('textbox', { name: 'Key name' }).fill(name); await beside.getByRole('radio', { name: /^Recruiter/ }).click(); await admin.getByRole('radio', { name: '30 days' }).click()
    await reads(admin, 'a new key')
    await admin.evaluate(() => Object.defineProperty(crypto, 'subtle', { configurable: true, value: undefined }))
    await admin.getByRole('button', { name: 'Create key' }).click(); await admin.getByText('This cannot be made in this browser.').first().waitFor()
    is('a browser without a library for it says so, and shows no key', !(await admin.getByText(/^scope_\w{43}$/).count()))
    await admin.evaluate(() => { delete (crypto as { subtle?: unknown }).subtle })
    await admin.getByRole('button', { name: 'Create key' }).click()
    const key = (await beside.getByText(/^scope_\w{43}$/).textContent())!
    const opens_it = async () => { const said = await fetch(`${process.env.SCOPE_SERVER}/do`, { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: 'me', with: {} }] }) }); return said.ok ? JSON.stringify((await said.json()).answers[0]) : `${said.status}` }
    const said = await opens_it()
    is(`the key that is shown opens Scope with its role (${said})`, said.includes('"recruiter"') && said.includes(name))
    // A browser that lets nobody at the clipboard, by neither way.
    await admin.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('refused')); document.execCommand = () => false })
    await beside.getByRole('button', { name: 'Copy the key' }).click(); await admin.getByText('Couldn’t copy. Press Ctrl C.').first().waitFor()
    is('where the browser refuses the clipboard the key is marked where it stands', (await admin.evaluate(() => getSelection()!.toString().trim())) === key)
    await admin.reload(); await admin.getByRole('textbox', { name: 'Key name' }).waitFor()
    is('and it is not shown again', !(await admin.innerText('body')).includes(key))
    await admin.getByRole('gridcell', { name }).click(); await beside.getByRole('button', { name: 'Revoke key' }).click(); await admin.getByRole('button', { name: 'Revoke', exact: true }).click()
    await admin.getByText('The key has ended.').waitFor()
    is('one that has ended opens nothing', (await opens_it()) === '401')
    await admin.goto(`${at}/mailboxes/new`); await admin.getByRole('textbox', { name: 'Mailbox address' }).fill(`post.${Date.now()}@scope.example.test`); await admin.getByRole('button', { name: 'Create mailbox' }).click()
    await admin.getByText('The mailbox is there now.').waitFor(); await admin.getByRole('gridcell', { name: /^post\./ }).first().click(); await beside.getByText(/^scope-[a-z0-9]{26}@/).waitFor()
    await reads(admin, 'a shared mailbox')
    await admin.goto(`${at}/settings/health`); await admin.getByRole('button', { name: 'Storage' }).click(); await admin.getByText('Data size').waitFor()
    await reads(admin, 'how Scope stands')
    await seller.setViewportSize({ width: 950, height: 900 })
    await seller.goto(`${at}/settings/wrong`); await seller.getByRole('textbox', { name: 'What happened?' }).fill('The list is empty'); await seller.getByRole('button', { name: 'Send report' }).click(); await seller.getByText('Report received.', { exact: false }).last().waitFor()
    const reports = admin.getByRole('button', { name: 'Problem reports' })
    await reports.click()
    const report = admin.locator('article', { hasText: 'The list is empty' }).first()
    await report.waitFor()
    await seller.goto(`${at}/settings/wrong`)
    await seller.getByRole('textbox', { name: 'What happened?' }).fill('Already resolved')
    await seller.getByRole('button', { name: 'Send report' }).click()
    const done = admin.locator('article', { hasText: 'Already resolved' }).first()
    await done.getByRole('button', { name: 'I have looked' }).click()
    await done.waitFor({ state: 'detached' })
    await report.getByRole('textbox', { name: 'What was fixed' }).fill('The missing rows are back.')
    await admin.reload()
    await reports.click()
    await done.waitFor({ state: 'detached' })
    is('a reply draft survives leaving the page and acknowledged reports stay gone', await report.getByRole('textbox', { name: 'What was fixed' }).inputValue() === 'The missing rows are back.' && !(await done.count()))
    await seller.goto(`${at}/today`)
    await seller.getByRole('heading', { name: 'Today' }).first().waitFor({ state: 'attached' })
    await report.getByRole('button', { name: 'Reply and close' }).click()
    await admin.getByText('Your reply is in Today.').waitFor()
    const mended = seller.getByRole('button', { name: 'Mended, The list is empty' })
    await mended.waitFor()
    is('a reply is a dated row before it opens', !!(await mended.locator('time').textContent()) && !(await seller.getByText('The missing rows are back.').count()))
    await mended.click()
    await seller.getByText('The missing rows are back.').waitFor()
    await reportPictures(seller, 'mended', [390, 950])
    await seller.getByRole('button', { name: 'Got it' }).first().click()
    await seller.getByText('The missing rows are back.').waitFor({ state: 'detached' })
    await seller.reload()
    await seller.getByRole('heading', { name: 'Today' }).first().waitFor({ state: 'attached' })
    await seller.locator('.today-row').first().waitFor()
    is('the seller gets the reply once', !(await mended.count()))
  })
  await Promise.all([close(seller.context()), close(admin.context())])
}

/** What an authenticator app shows for a secret at this moment (RFC 6238). */
const shows = async (secret: string, later = 0) => {
  const bits = [...secret].map((one) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(one).toString(2).padStart(5, '0')).join(''), key = Uint8Array.from({ length: bits.length >> 3 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8), 2))
  const step = new DataView(new ArrayBuffer(8)); step.setBigUint64(0, BigInt(Math.floor(Date.now() / 30_000) + later))
  const hash = new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']), step)), at = hash[19]! & 15
  return `${(new DataView(hash.buffer).getUint32(at) & 0x7fffffff) % 1_000_000}`.padStart(6, '0')
}
/** Out, and in again through Google with a code from a phone. */
const door = async () => {
  // In by the door from the beginning, since whoever signs out ends the way in that they had, and the other plays need theirs.
  const page = await opens('/settings/signing-in', { as: 'nobody', width: 950 })
  await tells(page, 'the door', async () => {
    await page.getByRole('link', { name: 'Continue with Google' }).click(); await page.getByText('Rut Rekryterare').click(); await page.waitForURL(/signing-in/); await page.goto(`${at}/settings/signing-in`)
    await page.getByRole('button', { name: 'Connect an app' }).click()
    const secret = (await page.getByText(/^([A-Z2-7]{4} ){7}[A-Z2-7]{4}$/).textContent())!.replaceAll(' ', '')
    await reads(page, 'a new second factor')
    await page.getByRole('textbox', { name: 'Six digits from the app' }).fill('000000'); await page.getByRole('button', { name: 'Continue' }).click(); await page.getByText(/That code is wrong/).first().waitFor()
    is('after a wrong code the same secret stands there still', (await page.innerText('main')).replaceAll(' ', '').includes(secret))
    await page.getByRole('textbox', { name: 'Six digits from the app' }).fill(await shows(secret, -1)); await page.getByRole('button', { name: 'Continue' }).click(); await page.getByText('Your phone is a second key now.').first().waitFor()
    const me = await page.evaluate(async () => (await (await fetch('/do', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: 'me', with: {} }] }) })).json()).answers[0].member as string)
    await page.evaluate((me) => { localStorage.setItem(`scope.note x ${me}`, '"Half written"'); localStorage.setItem('scope.note x another', '"A colleague\'s"') }, me); await page.reload(); await page.getByRole('button', { name: 'Sign out here' }).click()
    await page.getByText(/discard unsent drafts/).waitFor(); await page.getByRole('button', { name: 'Sign out', exact: true }).last().click()
    await page.waitForURL(/welcome/); await page.getByRole('link', { name: 'Continue with Google' }).waitFor()
    is('nothing that they had begun is left for the next one', (await page.evaluate((me) => localStorage.getItem(`scope.note x ${me}`), me)) === null)
    is('and what a colleague has begun in this browser stays', (await page.evaluate(() => localStorage.getItem('scope.note x another'))) !== null)
    await reads(page, 'the page where one signs in')
    await page.goto(`${at}/customers`); await page.getByRole('link', { name: 'Continue with Google' }).waitFor()
    is('whoever is out sees no page of Scope', !(await page.innerText('body')).includes('Companies'))
    await page.getByRole('link', { name: 'Continue with Google' }).click(); await page.getByText('Rut Rekryterare').click(); await page.waitForURL(/step=second/)
    await page.goto(`${at}/welcome?step=second`); await page.getByRole('textbox', { name: 'Code' }).waitFor()
    const field = page.getByRole('textbox', { name: 'Code', exact: true })
    const notice = page.getByText('Submits after six digits', { exact: true })
    is('the code field tells when it sends', await notice.isVisible() && !!await notice.getAttribute('id') && await field.getAttribute('aria-describedby') === await notice.getAttribute('id'))
    await reads(page, 'the page for the code')
    await page.getByRole('button', { name: 'Lost your phone?' }).click()
    const recovery = page.getByRole('textbox', { name: 'Recovery code' })
    await recovery.waitFor()
    is('a recovery code waits for Continue', !await notice.count() && !await recovery.getAttribute('aria-describedby'))
    await page.getByRole('button', { name: 'I have my phone' }).click()
    await field.waitFor()
    // Each code counts once. That of the last half minute and that of the next are good as well.
    await page.keyboard.type(await shows(secret)); await page.waitForURL(/customers/); await page.goto(`${at}/settings/signing-in`); await page.getByRole('button', { name: 'Remove authenticator' }).waitFor()
    is('the sixth digit leads in, to where they were on their way', true)
    await page.getByText('This browser').waitFor()
    await page.getByRole('button', { name: 'Remove authenticator' }).click(); await page.getByRole('textbox', { name: 'Six digits from the app' }).fill(await shows(secret, 1)); await page.getByRole('button', { name: 'Remove authenticator' }).last().click(); await page.getByRole('button', { name: 'Connect an app' }).waitFor()
  })
}

/** A letter to many: words, parts, columns, a picture and a design, each by a hand of its own kind, and what the server has of it in the end. */
const letter = async () => {
  const mine = await colleague(browser, { width: 950, touch: engine !== 'firefox' }), page = seen(await mine.newPage()), [own, design] = [crypto.randomUUID(), crypto.randomUUID()]
  page.setDefaultTimeout(engine === 'chromium' ? 6_000 : 20_000); errs(page, 'error in the letter')
  const asks = async (...steps: object[]) => { const it = await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps } }); if (!it.ok()) throw Error(await it.text()); return ((await it.json()) as { answers: any[] }).answers }
  const run = (text: string) => ({ t: 'text', text, marks: { bold: false, italic: false, link: null } }), column = (id: string, ...parts: object[]) => ({ id, share: 100, parts })
  await asks({ do: 'change', with: { changes: [
    { kind: 'design', id: design, make: true, set: { name: 'Played', content: { page: { outer: '@paper' }, footer: { id: 'f', cols: [column('fc', { id: 'out', type: 'footer', align: 'center', size: 12 })] }, starter: [] } } },
    { kind: 'draft', id: own, make: true, set: { name: 'Played letter', design, content: { subject: 'Hello', preheader: '', sections: [
      { id: 'one', cols: [column('c1', { id: 'title', type: 'heading', level: 1, text: [run('On site')] }, { id: 'body', type: 'text', text: [{ list: false, inline: [run('Within two hours.')] }] }, { id: 'press', type: 'button', label: 'Book' })] },
      { id: 'two', cols: [column('c2', { id: 'left', type: 'heading', level: 3, text: [run('Same price')] }), column('c3', { id: 'right', type: 'heading', level: 3, text: [run('No strings')] })] }] } } },
  ] } })
  const paper = () => page.frames().find((one) => one !== page.mainFrame())!, order = async () => (await paper().evaluate(() => [...document.querySelectorAll<HTMLElement>('tr[data-id]')].map((one) => one.dataset.id))).join(' ')
  const until = async (test: () => Promise<unknown>) => { for (let i = 0; i < 80; i++) { if (await test().catch(() => false)) return true; await page.waitForTimeout(50) } return false }
  const box = async (name: RegExp) => (await page.getByRole('button', { name }).first().boundingBox())!
  await page.goto(`${at}/designer/${own}`); await page.getByRole('button', { name: 'Heading: On site' }).waitFor()
  is('a letter stands as it will look, with its design', await until(async () => (await order()) === 'title body press left right out'))
  const first = await order()
  await tells(page, 'words', async () => {
    await page.getByRole('button', { name: 'Heading: On site' }).click()
    await page.getByRole('textbox', { name: 'Heading', exact: true }).click(); await page.keyboard.press('End'); await page.keyboard.type(' '); await page.keyboard.press('Control+b'); await page.keyboard.type('soon')
    is('what is typed stands in the letter', await until(async () => ((await paper().locator('h1 b').textContent()) ?? '') === 'soon'))
    await page.keyboard.press('Backspace'); await page.keyboard.press('Delete'); is('a key that takes a letter away takes that alone', await until(async () => ((await paper().locator('h1 b').textContent()) ?? '') === 'soo') && await order() === first); await page.keyboard.type('n')
    await page.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor()
    for (let n = 0; n < 6 && await page.getByRole('button', { name: 'Undo', exact: true }).first().getAttribute('aria-disabled') !== 'true'; n++) { await page.getByRole('button', { name: 'Undo', exact: true }).first().click(); await page.waitForTimeout(150) } is('and is taken back', await until(async () => ((await paper().locator('h1').textContent()) ?? '') === 'On site'))
    const adds = async (name: string) => { await page.getByRole('button', { name: 'Add a block' }).click(); await page.getByRole('dialog', { name: 'Add a block' }).getByRole('button', { name, exact: true }).click() }
    // What is put in by mistake goes by the key that takes back, from the field that the keyboard is in, and its words do not come again.
    const tile = async (name: string) => { await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'Heading: On site' }).focus(); await page.keyboard.press('Enter'); await adds(name); await until(async () => (await order()) !== first) }
    const again = async () => (await until(async () => (await order()) === first)) && (await until(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Heading: On site')))
    await tile('Button'); await page.waitForFunction(() => document.activeElement?.matches('aside input')); await page.keyboard.press('Control+z'); is('a new button goes by a key from its field', await again())
    await tile('Text'); await page.waitForFunction(() => document.activeElement?.matches('[data-writes] [role=textbox]')); await page.keyboard.type('By mistake'); await until(async () => ((await paper().locator('body').textContent()) ?? '').includes('By mistake')); await page.waitForTimeout(1_100)
    const reads_ = async () => (await paper().locator('body').textContent()) ?? ''
    // In the middle of the words, back and on again, and the next letter goes where those were.
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowLeft'); await page.keyboard.type('great '); await until(async () => (await reads_()).includes('By great mistake')); await page.waitForTimeout(1_100)
    await page.keyboard.press('Control+z'); await until(async () => !(await reads_()).includes('great')); await page.keyboard.press('Control+Shift+z'); await until(async () => (await reads_()).includes('By great mistake')); await page.keyboard.type('big '); is('a step on is taken by a key, and the caret stands where the words went on', await until(async () => (await reads_()).includes('By great big mistake')))
    // The browser's own way to take back, as a shake of a phone, is the same.
    const own = (how: string) => page.evaluate((inputType) => document.activeElement!.dispatchEvent(new InputEvent('beforeinput', { inputType, bubbles: true, cancelable: true })), how)
    await page.keyboard.press('Control+z'); await until(async () => !(await reads_()).includes('big')); await own('historyRedo'); is('what a key took back comes again by the browser', await until(async () => (await reads_()).includes('great big'))); await own('historyUndo'); is('and goes by it', await until(async () => !(await reads_()).includes('big')))
    for (let i = 0; i < 12 && await page.evaluate(() => !!document.activeElement?.matches('[data-writes] [role=textbox]')); i++) { await page.keyboard.press('Control+z'); await page.waitForTimeout(150) } is('and a new text goes with what was written in it', await again())
  })
  await tells(page, 'dragging', async () => {
    for (let n = 0; n < 4 && await page.getByRole('button', { name: 'Close', exact: true }).count(); n++) await page.getByRole('button', { name: 'Close', exact: true }).click()
    // One writes on with Enter, and signs begin a heading. All of it goes back in as many steps.
    await page.getByRole('button', { name: 'Heading: On site' }).click(); await page.waitForFunction(() => document.activeElement?.matches('[data-writes] [role=textbox]')); await page.keyboard.press('End'); await page.keyboard.press('Enter'); await until(async () => (await order()) !== first); await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Text'); await page.keyboard.type('Written on'); await page.keyboard.press('Enter'); await page.keyboard.type('## '); await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Heading'); await page.keyboard.type('And a heading')
    is('one writes on under a heading, and signs make the next one', await until(async () => /On site\s*Written on\s*And a heading\s*Within two hours/.test((await paper().locator('body').textContent()) ?? '')))
    for (let n = 0; n < 14 && await order() !== first && await page.getByRole('button', { name: 'Undo', exact: true }).first().getAttribute('aria-disabled') !== 'true'; n++) { await page.getByRole('button', { name: 'Undo', exact: true }).first().click(); await page.waitForTimeout(120) } is('and all of that goes back', await until(async () => (await order()) === first && ((await paper().locator('h1').textContent()) ?? '') === 'On site'))
    // The press that chooses words puts the caret where it was made, though the letter gets smaller for the side.
    for (let n = 0; n < 4 && await page.getByRole('button', { name: 'Close', exact: true }).count(); n++) await page.getByRole('button', { name: 'Close', exact: true }).click()
    const wide = await box(/^Text: Within/); await page.mouse.click(wide.x + 40, wide.y + wide.height / 2); await page.waitForFunction(() => document.activeElement?.matches('[data-writes] [role=textbox]')); await page.waitForTimeout(150)
    const stood = await page.evaluate(() => getSelection()!.anchorOffset); is(`the caret is where one pressed (${stood})`, stood > 1 && stood < 9)
    // Words are marked by dragging also when that is let go below them, and what is under the pointer there is not chosen.
    const words = (await page.locator('[data-writes] [data-line]').first().boundingBox())!; await page.mouse.move(words.x + 2, words.y + words.height / 2); await page.mouse.down(); await page.mouse.move(words.x + 40, words.y + words.height / 2, { steps: 4 }); await page.mouse.move(words.x + 60, words.y + words.height + 14, { steps: 4 }); await page.mouse.up(); await painted(page)
    is('words are marked by a drag that ends beside them', await page.evaluate(() => !!document.querySelector('[data-writes]') && !getSelection()!.isCollapsed && getSelection()!.toString().length > 2))
    await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'Close', exact: true }).click()
    const a = await box(/^Heading: On site/), b = await box(/^Text: Within/)
    await page.mouse.move(a.x + 60, a.y + 12); await page.mouse.down(); await page.mouse.move(a.x + 66, a.y + 30, { steps: 3 }); await page.mouse.move(b.x + 70, b.y + b.height - 3, { steps: 5 }); await painted(page); await page.mouse.up()
    is('a part is dragged under another', await until(async () => (await order()).startsWith('body title')))
    await page.keyboard.press('Control+z'); is('and back by a key', await until(async () => (await order()) === first))
    await page.getByRole('button', { name: 'Heading: On site' }).focus(); await page.keyboard.press('Alt+ArrowDown'); is('Alt and an arrow do the same', await until(async () => (await order()).startsWith('body title')))
    await page.keyboard.press('Control+z'); await until(async () => (await order()) === first)
    await page.locator('[data-lies=two]').click({ position: { x: 5, y: 5 } }); const line = page.getByRole('separator', { name: 'Width of column 1' }); await line.focus(); await page.keyboard.press('ArrowRight')
    is('the line between two columns moves', await until(async () => (await line.getAttribute('aria-valuenow')) === '7')); await page.keyboard.press('Control+z')
    // A section goes over another by its handle, and back.
    await until(async () => (await order()) === first); await page.locator('[data-lies=two]').click({ position: { x: 5, y: 5 } })
    const grip = page.getByRole('button', { name: 'The section' }).first(), from = (await grip.boundingBox())!, over = (await page.locator('[data-lies=one]').boundingBox())!
    await page.mouse.move(from.x + 12, from.y + 12); await page.mouse.down(); await page.mouse.move(from.x + 14, from.y - 20, { steps: 3 }); await page.mouse.move(over.x + 40, over.y + 6, { steps: 5 }); await painted(page); await page.mouse.up()
    is('a section is dragged over another', await until(async () => (await order()).startsWith('left right'))); await page.keyboard.press('Control+z'); await until(async () => (await order()) === first)
  })
  await tells(page, 'a picture', async () => {
    await page.getByRole('button', { name: 'Letter', exact: true }).click(); await page.getByRole('button', { name: 'Add a block' }).click()
    const file = await page.evaluate(async () => { const it = Object.assign(document.createElement('canvas'), { width: 1600, height: 800 }), paper = it.getContext('2d')!; paper.fillStyle = '#4549e8'; paper.fillRect(0, 0, 1600, 800); const blob = await new Promise<Blob>((go) => it.toBlob((one) => go(one!), 'image/jpeg')); return [...new Uint8Array(await blob.arrayBuffer())] })
    const choosing = page.waitForEvent('filechooser'); await page.getByRole('dialog', { name: 'Add a block' }).getByRole('button', { name: 'Picture', exact: true }).click(); await (await choosing).setFiles({ name: 'blue.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(file) })
    const size = () => paper().evaluate(() => { const it = document.querySelector('img')!; return `${it.naturalWidth} ${it.naturalHeight}` })
    is('one from this device is made as wide as letters need', await until(async () => (await size()) === '1440 720'))
    await page.getByRole('button', { name: 'Crop' }).click(); await page.getByRole('radio', { name: '1:1' }).click(); is('and is cut', await until(async () => { const [wide, high] = (await size()).split(' ').map(Number); return wide && Math.abs(wide - high!) < 3 }))
  })
  await tells(page, 'how it is shown', async () => {
    await page.getByRole('button', { name: 'On a phone' }).click(); is('a phone puts columns under each other', await until(async () => paper().evaluate(() => { const [a, b] = ['left', 'right'].map((id) => document.querySelector(`[data-id=${id}]`)!.getBoundingClientRect()); return innerWidth === 375 && b!.top > a!.top })))
    await page.getByRole('button', { name: 'On a phone' }).click()
    await page.getByRole('button', { name: 'Preview', exact: true }).click(); await page.getByRole('menuitemradio', { name: 'Plain text' }).click()
    is('the letter is read as text alone', await until(async () => (await page.locator('pre').innerText()).includes('Within two hours.')))
    await page.getByRole('button', { name: 'Preview', exact: true }).click(); await page.getByRole('menuitemradio', { name: 'Edit' }).click(); await page.getByRole('button', { name: 'Heading: On site' }).waitFor()
  })
  await reads(page, 'a letter')
  const has = async () => (await asks({ do: 'find', with: { kind: 'draft', fields: ['content'], where: { field: 'id', is: own } } }))[0].rows[0].content.sections
  is('the server has all of it', await until(async () => { const all = await has(); return all.length === 3 && all[2].cols[0].parts[0].crop.w === 500 }))
  await tells(page, 'the language of a letter', async () => {
    const speaks = async (lang: string) => { await page.getByRole('button', { name: 'More', exact: true }).first().click(); await page.getByRole('menuitem', { name: 'Design and language' }).click(); await page.getByRole('radio', { name: lang }).click() }
    const body = async () => (await paper().locator('body').textContent()) ?? '', lang = () => paper().evaluate(() => document.documentElement.lang)
    await page.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor(); await until(async () => (await body()).includes('Within two hours')); const before = await body(); await speaks('English')
    is('a letter in English says so, and has its way out in English', await until(async () => await lang() === 'en' && (await body()).includes('Unsubscribe') && !/Avregistrera|Ändra vad/.test(await body())))
    await page.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor(); await reads(page, 'the language of a letter')
    const server = (await asks({ do: 'draft.draw', with: { kind: 'draft', id: own } }))[0]; is('the server draws it in English too', server.html.includes('<html lang="en"') && server.text.includes('Unsubscribe: '))
    await speaks('Swedish'); is('and one in Swedish is as it was', await until(async () => await lang() === 'sv' && await body() === before)); await page.getByRole('button', { name: 'Close', exact: true }).first().click()
  })
  await tells(page, 'designs and the brand', async () => {
    await page.goto(`${at}/designs`); const card = page.getByRole('article').filter({ hasText: 'Played' }).first(); await card.waitFor()
    await reads(page, 'the designs')
    await card.getByRole('button', { name: 'Write a letter' }).click(); is('a letter in a design opens to be written', await until(async () => /\/designer\/[-0-9a-f]{36}$/.test(page.url().split('?')[0]!) && (await page.getByRole('textbox', { name: 'Name' }).inputValue()) === 'New letter'))
    await page.goto(`${at}/designs?show=brand`); const why = page.getByRole('textbox', { name: 'Reason', exact: true }), before = await why.inputValue(); await why.press('End'); await why.pressSequentially('!', { delay: 20 })
    is('the foot of a letter says what the brand says', await until(async () => ((await paper().locator('body').textContent()) ?? '').includes(`${before}!`))); await page.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor()
    await reads(page, 'the brand')
    await page.getByRole('button', { name: 'Undo', exact: true }).first().click(); await page.waitForTimeout(500); await page.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor()
    is('and is taken back', (await asks({ do: 'find', with: { kind: 'brand', fields: ['kit'], limit: 1 } }))[0].rows[0].kit.why === before)
    await page.goto(`${at}/designer/${own}`)
  })
  await tells(page, 'a list and a name', async () => {
    await page.getByRole('button', { name: 'Text: Within two hours.' }).click(); const text = page.getByRole('textbox', { name: 'Text', exact: true }); await text.click(); await page.keyboard.press('End'); await page.keyboard.press('Enter')
    await page.keyboard.type('- Ask for '); await page.getByRole('button', { name: 'Insert a field' }).click(); await page.getByRole('menuitem', { name: 'Account owner' }).click(); await page.keyboard.type(' first')
    is('a point with somebody in it stands in the letter', await until(async () => /^Ask for \S.* first$/.test(((await paper().locator('[data-id=body] li').textContent()) ?? '').trim())))
    const kept = async () => JSON.stringify((await has())[0].cols[0].parts.find((one: { id: string }) => one.id === 'body')!.text)
    is('and is kept as the letter has it', await until(async () => (await kept()).includes('"list":true') && (await kept()).includes('"field":"ownerName"')))
  })
  await tells(page, 'between two blocks', async () => {
    // With a mouse, since a finger is wider than that and has the plus.
    const desk = await colleague(browser, { width: 1440 }), its = seen(await desk.newPage()); its.setDefaultTimeout(engine === 'chromium' ? 6_000 : 20_000); await its.goto(`${at}/designer/${own}`); const above = its.getByRole('button', { name: 'Heading: On site' }); await above.waitFor(); await its.waitForTimeout(500)
    const there = () => its.evaluate(() => [...document.querySelector('iframe')!.contentDocument!.querySelectorAll('tr[data-id]')].map((one) => (one as HTMLElement).dataset.id).join(' ')), was = await there(), over = (await above.boundingBox())!
    await its.mouse.click(over.x + over.width / 2, over.y + over.height); await its.getByRole('dialog', { name: 'Add a block' }).getByRole('button', { name: 'Line', exact: true }).click()
    is('one press opens the choice, and what is chosen stands there', await until(async () => { const [first, new_, next] = (await there()).split(' '); return first === was.split(' ')[0] && next === was.split(' ')[1] && new_ !== next }))
    await its.getByRole('button', { name: 'Close', exact: true }).first().click(); await its.waitForTimeout(300); await its.getByRole('button', { name: 'Line', exact: true }).click(); is('and is chosen by a press on it, low as it is', await until(() => its.evaluate(() => document.querySelector('.letter-box[aria-pressed=true]')?.getAttribute('aria-label') === 'Line')))
    await its.keyboard.press('Control+z'); is('and goes again', await until(async () => await there() === was)); await its.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor(); await close(desk); await page.reload(); await page.getByRole('button', { name: 'Heading: On site' }).waitFor()
  })
  await tells(page, 'the first block of an empty letter', async () => {
    const blank = crypto.randomUUID(); await asks({ do: 'change', with: { changes: [{ kind: 'draft', id: blank, make: true, set: { name: 'Blank', content: { subject: 'Blank', preheader: '', sections: [] } } }] } })
    await page.goto(`${at}/designer/${blank}`); await until(async () => await paper().locator('body').count() === 1); await page.waitForTimeout(600); await page.getByRole('button', { name: 'Add a block' }).click(); await page.getByRole('dialog', { name: 'Add a block' }).getByRole('button', { name: 'Text', exact: true }).click()
    is('has the keyboard at once', await until(() => page.evaluate(() => !!document.activeElement?.matches('[data-writes] [role=textbox]')))); await page.keyboard.type('Hi @'); await page.getByRole('option', { name: 'First name' }).or(page.getByText('First name', { exact: true })).first().waitFor(); await page.keyboard.press('Enter'); await page.keyboard.type(', and on')
    is('a field comes after its sign', await until(async () => /Hi Anna\s?, and on/.test((await paper().locator('body').textContent()) ?? '')))
    await page.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor(); await asks({ do: 'change', with: { changes: [{ kind: 'draft', id: blank, trash: true }] } }); await page.goto(`${at}/designer/${own}`)
  })
  // Half of the window is the keyboard's, as on a phone that makes the page lower for it.
  const phone = await colleague(browser, { width: 390, touch: engine !== 'firefox' }), small = seen(await phone.newPage()); small.setDefaultTimeout(20_000); errs(small, 'error on a phone')
  await small.goto(`${at}/designer/${own}`); await small.getByRole('button', { name: /^Text: Within/ }).click(); await small.getByRole('textbox', { name: 'Text', exact: true }).click(); await small.setViewportSize({ width: 390, height: 520 })
  await small.keyboard.press('Control+End'); await small.keyboard.press('Enter'); await small.keyboard.type('The very last line')
  const sees = () => small.evaluate(() => {
    const frame = document.querySelector('iframe')!, line = [...frame.contentDocument!.querySelectorAll('li')].find((one) => one.textContent!.includes('The very last line'))!.getBoundingClientRect(), scale = frame.getBoundingClientRect().width / frame.offsetWidth, top = frame.getBoundingClientRect().top + line.top * scale
    const field = document.activeElement!, caret = field.getBoundingClientRect(); return top >= 0 && top + line.height * scale <= document.querySelector('aside')!.getBoundingClientRect().top && field.getAttribute('role') === 'textbox' && caret.top < innerHeight
  })
  is('on a phone the line that is written is seen in the letter over the words', await until(sees)); await close(phone)
  // Without the small program that draws, the server does.
  await page.route('**/*letter.wasm*', (route) => route.abort()); await page.reload(); await page.getByRole('button', { name: 'Heading: On site' }).click(); await page.getByRole('textbox', { name: 'Heading', exact: true }).click(); await page.keyboard.press('End'); await page.keyboard.type(' slower')
  is('and a letter is written also when what draws it does not come', await until(async () => ((await paper().locator('h1').textContent()) ?? '') === 'On site slower'))
  // One that comes while somebody writes beside the letter takes no field from under their hands. The next press leads into the letter.
  await page.unroute('**/*letter.wasm*'); let comes = () => {}; const waits = new Promise<void>((go) => { comes = go }); await page.route('**/*letter.wasm*', async (route) => { await waits; await route.continue() }); await page.getByRole('status').filter({ hasText: /^Saved$/ }).first().waitFor(); await page.reload()
  await page.getByRole('button', { name: 'Heading: On site' }).click(); await page.waitForFunction(() => document.activeElement?.matches('aside [role=textbox]')); await page.keyboard.press('End'); await page.keyboard.type(' one'); comes(); await page.waitForTimeout(2_000); await page.keyboard.type(' two')
  const went = await until(async () => ((await paper().locator('h1').textContent()) ?? '') === 'On site slower one two'), at_ = await page.evaluate(() => `${document.activeElement?.getAttribute('role')} in ${document.activeElement?.closest('aside') ? 'the side' : 'the letter'}`)
  is(`what draws the letter comes and takes no field away (${at_}, ${await paper().locator('h1').textContent()})`, went && at_ === 'textbox in the side')
  await page.getByRole('button', { name: 'Close', exact: true }).first().click(); await page.getByRole('button', { name: 'Heading: On site' }).click(); is('and then the words are written in it', await until(() => page.evaluate(() => !!document.activeElement?.matches('[data-writes] [role=textbox]'))))
  await close(mine)
}

const first = await colleague(browser)
await crowd(first)
await first.close()
const began = performance.now()
const light = () => looks(false), dark = () => looks(true)
// `play.ts halves halves` is that part alone, twice.
// Each on a line of its own, so that two who add one do not meet.
const named = Object.entries({
  figures,
  mailings, people_lists,
  clocks,
  today,
  twice,
  conversations,
  desk,
  lists,
  line,
  trash,
  forgotten,
  motion,
  names,
  keys,
  liked,
  record,
  whole,
  logged, short, steps, suggested,
  values,
  halves,
  rooms,
  firsts,
  board,
  days,
  narrow, covered,
  apple, daily,
  rollout,
  roles,
  makes,
  waiting,
  areas,
  ids,
  fallen,
  beside,
  interrupted,
  light,
  dark,
  places,
  settings,
  door,
  letter,
  finger,
  phone_menu,
  saved,
  side,
}), only = process.argv.slice(2)
// These two hold a finger down and cut the line by Chromium's own tools.
const all = (only.length ? only.map((name) => named.find(([one]) => one === name)!) : named).filter(([name]) => !['finger', 'phone_menu', 'saved'].includes(name) || engine === 'chromium')
const plays = ([name, one]: [string, () => Promise<unknown>]) => current.run({ name, pages: new Set() }, async () => {
  const part = current.getStore()!
  try { await one() }
  catch (e) { failed((e as Error).message.split('\n').slice(0, 5).join(' ')) }
  finally {
    await part.saving
    for (const context of new Set([...part.pages].map((page) => page.context()))) await context.close()
  }
})
// Give the parts that can move a customer in the list their turns. Others can go beside them.
// On a busy machine, twenty pages compiling the program together use up the time meant for the first row.
if (engine === 'chromium' && !only.length) {
  const customers = ['desk', 'lists', 'line', 'finger', 'record', 'values', 'halves', 'fallen', 'interrupted', 'whole']
  const changes = all.filter(([name]) => customers.includes(name))
  // The rollout waits ten seconds for files to arrive, so give it a head start.
  const rest = all.filter(([name]) => !customers.includes(name)).sort(([a], [b]) => Number(b === 'rollout') - Number(a === 'rollout'))
  const next = async (group: typeof all) => { for (let one = group.shift(); one; one = group.shift()) await plays(one) }
  await Promise.all([next(changes), next(rest), next(rest), next(rest)])
} else for (const one of all) await plays(one)
await browser.close()
console.log(`${engine}: ${good} held, ${bad.length} did not, in ${Math.round((performance.now() - began) / 1000)} s\n${bad.join('\n')}`)
process.exit(bad.length ? 1 : 0)
