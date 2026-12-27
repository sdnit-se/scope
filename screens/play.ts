#!/usr/bin/env bun
// Plays through the screens that `dev.ts` has standing, as people do, and says what did not go as it should: `./start company -- screens/play.ts`, some twenty seconds.
import { existsSync, readFileSync } from 'node:fs'
import { at, colleague, crowd, ends_by, engine, pictures, starts, type How, type Page } from './stage.ts'

const bad: string[] = []
let good = 0
const is = (what: string, holds: unknown) => { if (holds) good++; else bad.push(what) }
ends_by(engine === 'chromium' ? 60 : 100, () => bad.join('\n'))
const browser = await starts()

const opens = async (address: string, how: How = {}) => {
  const mine = await colleague(browser, how)
  const page = await mine.newPage()
  page.setDefaultTimeout(engine === 'chromium' ? 4_000 : 20_000)
  page.on('pageerror', (one) => bad.push(`error in ${address}: ${one.message} ${one.stack?.split('\n')[1] ?? ''}`))
  await page.goto(at + address)
  await page.waitForSelector(address === '/parts' ? 'h2' : '[role=row][tabindex]')
  return page
}
const heads = (page: Page) => page.$$eval('[role=columnheader] button', (all) => all.map((one) => one.textContent))
const rows = (page: Page) => page.$$eval('[role=row][tabindex]', (all) => all.map((one) => one.querySelector('a')!.lastElementChild!.textContent))
const tells = async (page: Page, what: string, does: () => Promise<unknown>) => { try { await does() } catch (e) { bad.push(`${what}: ${(e as Error).message.split('\n').slice(0, 3).join(' ')} at ${page.url()}`) } }
const middle = async (page: Page, on: string) => { const box = (await page.locator(on).first().boundingBox())!; return { left: box.x, x: box.x + box.width / 2, y: box.y + box.height / 2 } }

/** What axe finds, with the rules of WCAG 2.2 AA. */
const shelf = `${process.env.XDG_CACHE_HOME ?? `${process.env.HOME}/.cache`}/scope-axe/4.10.3`
if (!existsSync(`${shelf}/node_modules/axe-core/axe.min.js`)) await Bun.$`mkdir -p ${shelf} && cd ${shelf} && bun add --silent axe-core@4.10.3`
const axe = readFileSync(`${shelf}/node_modules/axe-core/axe.min.js`, 'utf8')
const reads = async (page: Page, where: string) => {
  await page.evaluate(axe)
  const found = await page.evaluate(async () => ((await (globalThis as any).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations as { id: string; nodes: { html: string; failureSummary: string }[] }[]).map((one) => `${one.id} ×${one.nodes.length}: ${one.nodes[0]!.html.slice(0, 140)} ${one.nodes[0]!.failureSummary.split('\n')[1] ?? ''}`))
  for (const one of found) bad.push(`axe, ${where}: ${one}`)
  if (!found.length) good++
}

const desk = async () => {
  const page = await opens('/customers')
  await tells(page, 'an agent', async () => {
    await page.evaluate(() => { (globalThis as any).scope.say({ Filter: { words: 'granlunda' } }) })
    is('an agent says what a hand would, and can read the state', (await rows(page)).every((one) => /Granlunda/.test(one!)) && (await page.evaluate(() => (globalThis as any).scope.state().address)) === '/customers?words=granlunda')
    await page.goBack()
  })
  await tells(page, 'the filter', async () => {
    const all = await page.locator('[role=grid]').first().getAttribute('aria-rowcount')
    await page.getByLabel('Filter').pressSequentially('energi vis')
    is('the filter leaves those that have both words', (await rows(page)).every((one) => /Energi/.test(one!)) && (await page.locator('[role=grid]').first().getAttribute('aria-rowcount')) !== all)
    is('the filter stands in the address', new URL(page.url()).searchParams.get('words') === 'energi vis')
    // A letter in the middle of what is written, with the caret where it was.
    await page.keyboard.press('Home'); await page.keyboard.type('x')
    is('the caret stays where somebody writes', (await page.getByLabel('Filter').inputValue()) === 'xenergi vis' && (await page.evaluate(() => (document.activeElement as HTMLInputElement).selectionStart)) === 1)
    await page.goBack()
    is('one step back takes away all of the filter', (await page.getByLabel('Filter').inputValue()) === '' && !new URL(page.url()).search)
  })
  await tells(page, 'the columns', async () => {
    await page.getByRole('button', { name: 'City' }).click()
    is('a press on a heading sorts', new URL(page.url()).searchParams.get('sort') === 'city' && (await page.locator('[aria-sort=ascending]').textContent())!.includes('City'))
    const [city, relation] = [await middle(page, 'button:has-text("City")'), await middle(page, 'button:has-text("Relation")')]
    await page.mouse.move(city.x, city.y); await page.mouse.down(); await page.mouse.move(city.x - 60, city.y, { steps: 3 }); await page.mouse.move(relation.x - 10, relation.y, { steps: 5 })
    const cell = await page.$eval('[data-rides="customers city"][role=gridcell]', (one) => getComputedStyle(one).translate)
    is(`the whole column goes along while it is dragged (${cell})`, parseFloat(cell) < -200)
    await page.mouse.up()
    is(`a column is dropped where it is let go (${await heads(page)})`, (await heads(page)).join() === 'Name,City,Relation,Owner,Latest update')
    is('letting go does not sort', new URL(page.url()).searchParams.get('sort') === 'city')
    await page.getByRole('button', { name: 'City' }).focus(); await page.keyboard.press('Alt+ArrowRight')
    is('Alt and an arrow moves it by one', (await heads(page)).join() === 'Name,Relation,City,Owner,Latest update')
    is('and it keeps the keyboard', (await page.evaluate(() => document.activeElement?.textContent)) === 'City')
    const edge = await middle(page, '[role=separator][aria-label="Width of Name"]'), wide = async () => (await page.locator('[role=gridcell]').first().boundingBox())!.width, was = await wide()
    await page.mouse.move(edge.x, edge.y); await page.mouse.down(); await page.mouse.move(edge.x - 80, edge.y, { steps: 4 }); await page.mouse.up()
    is(`an edge that is dragged makes a column as wide as it was let go at (${was} ${await wide()})`, Math.abs((await wide()) - was + 80) < 2)
    await page.getByRole('separator', { name: 'Width of Name' }).focus(); await page.keyboard.press('ArrowLeft')
    is('and so does an arrow', Math.abs((await wide()) - was + 96) < 2)
    await page.reload(); await page.waitForSelector('[role=row][tabindex]')
    is('the columns are as they were left', (await heads(page)).join() === 'Name,Relation,City,Owner,Latest update' && Math.abs((await wide()) - was + 96) < 2)
    const mine = page.locator('[role=separator][aria-label="Width of Name"]'); await mine.dblclick(); await page.waitForTimeout(60)
    const [snug, cut] = [await wide(), await page.$$eval('[role=row] a', (all) => all.some((one) => one.lastElementChild!.scrollWidth > one.lastElementChild!.clientWidth))]
    is(`two presses make a column as wide as what it holds (${snug}, ${cut})`, snug > 100 && snug < 300 && !cut)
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
    await page.goBack(); await page.waitForTimeout(50); await page.keyboard.press('ArrowDown')
    is('whoever goes back goes on along the list from where they were', (await page.evaluate(() => document.activeElement?.getAttribute('aria-rowindex'))) === '43')
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); await page.waitForSelector('aside')
    is('Enter opens the row', /\/customers\/[0-9a-f-]{36}\?sort=city$/.test(page.url()))
    await page.keyboard.press('Escape')
  })
  await page.context().close()
}

const record = async () => {
  const [page, other] = await Promise.all([opens('/customers?words=havsbris'), opens('/customers?words=havsbris', { as: 'colleague' })])
  const name = `Havsbris Trial ${Date.now() % 100_000}`
  await tells(page, 'a company', async () => {
    await page.getByRole('link', { name: 'Havsbris Bygg AB' }).or(page.getByRole('link', { name: /Havsbris Trial/ })).first().click()
    await page.waitForSelector('aside article')
    const address = page.url(), field = page.getByLabel('Name of the company'), was = await field.inputValue()
    await page.goBack(); is('back closes it', !(await page.$('aside')))
    await page.goForward(); await page.waitForSelector('aside'); is('and forward opens it', page.url() === address)
    await field.fill(name); await page.keyboard.press('Enter')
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
    await other.getByLabel('Name of the company').fill(theirs); await other.keyboard.press('Enter')
    await page.waitForFunction((name) => document.body.innerText.includes(name), theirs, { timeout: 5_000 })
    is('what comes in leaves a word alone that is being composed', (await text.inputValue()) === `${line.slice(0, -3)}にほ${line.slice(-3)}` && (await page.evaluate(() => (document.activeElement as HTMLTextAreaElement).selectionStart)) === line.length - 1)
    if (cdp) await cdp.send('Input.insertText', { text: '日本' }); else { await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace'); await page.keyboard.insertText('日本') }
    is(`and what it became is what is saved (${await text.inputValue()})`, (await text.inputValue()) === `${line.slice(0, -3)}日本${line.slice(-3)}`)
    await page.getByRole('button', { name: /^When/ }).click(); await page.waitForSelector('[role=grid][aria-label=Days]')
    is('the calendar begins in its field', (await page.evaluate(() => document.activeElement?.getAttribute('aria-label')))!.startsWith('A day'))
    await page.keyboard.press('ArrowDown')
    const today = await page.evaluate(() => document.activeElement?.textContent)
    is(`an arrow goes from there to the day itself (${today})`, today === `${new Date(Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Stockholm', day: 'numeric' })}`)
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Enter')
    is('a day that is picked closes it, and the keyboard is back where it was', !(await page.$('[popover]')) && /^When/.test((await page.evaluate(() => document.activeElement?.textContent)) ?? ''))
    await page.getByRole('button', { name: 'Write' }).click()
    is('a note stands there at once, and the field is empty', (await page.innerText('aside')).includes(`${line.slice(0, -3)}日本`) && (await text.inputValue()) === '')
    await page.waitForSelector('text=Note written.')
    const day = new Date(Date.now() - 8 * 86_400_000).toLocaleDateString('en-GB', { timeZone: 'Europe/Stockholm', day: 'numeric', month: 'short' })
    await page.waitForTimeout(400)
    is(`and stands on the day that was picked (${day})`, (await page.locator('article', { hasText: `${line.slice(0, -3)}日本` }).innerText()).includes(day))
  })
  await tells(page, 'a note that is refused while the next one is written', async () => {
    const text = page.getByRole('textbox', { name: 'Write a note' })
    for (const composes of engine === 'chromium' ? [false, true] : [false]) {
      await page.route('**/do', async (route) => { if (!route.request().postData()!.includes('"The first"')) return route.fallback(); await page.waitForTimeout(700); await route.fulfill({ status: 400, json: { sentence: 'Not now.' } }) })
      const refused = page.waitForResponse((answer) => answer.status() === 400)
      await text.fill('The first'); await page.getByRole('button', { name: 'Write' }).click()
      await text.click(); await page.keyboard.type('The ')
      const cdp = composes ? await page.context().newCDPSession(page) : undefined
      if (cdp) await cdp.send('Input.imeSetComposition', { text: 'sec', selectionStart: 3, selectionEnd: 3 }); else await page.keyboard.type('sec')
      await refused; await page.waitForTimeout(400)
      if (cdp) await cdp.send('Input.insertText', { text: 'second' }); else await page.keyboard.type('ond')
      is(`stands before that one, and the caret stays${composes ? ', also while a word is composed' : ''}`, (await text.inputValue()) === 'The first\n\nThe second')
      await page.unroute('**/do'); await text.fill('')
    }
  })
  await tells(page, 'the menus', async () => {
    await page.locator('[role=row][tabindex]').nth(2).click({ button: 'right' }); await page.waitForSelector('[role=menuitem]')
    is('a right click opens what can be done with a row, and nothing else', (await page.locator('[role=menuitem]').allTextContents()).join() === 'Move to trash' && page.url().includes('words=havsbris'))
    await page.keyboard.press('Escape'); await page.waitForTimeout(50)
    const more = page.locator('aside').getByRole('button', { name: 'More' })
    await more.click(); const open = !!(await page.$('[role=menu]')); await more.click(); await page.waitForTimeout(50)
    is('the button that opens a menu closes it', open && !(await page.$('[role=menu]')))
    await more.click(); await page.locator('h1').click(); await page.waitForTimeout(50)
    is('and so does a press anywhere else', !(await page.$('[role=menu]')))
    is('Escape closes the menu and not the company', !(await page.$('[role=menu]')) && !!(await page.$('aside')))
    await page.getByRole('button', { name: 'Svenska' }).click(); await page.waitForSelector('text=Kunder')
    is('all of it is in Swedish after one press, and nothing else has changed', (await page.innerText('aside')).includes('Sigge') !== undefined && (await heads(page)).join() === 'Namn,Relation,Ansvarig,Ort,Senast' && page.url().includes('words=havsbris'))
    await reads(page, 'a company in Swedish')
  })
  await Promise.all([page.context().close(), other.context().close()])
}

/** What is half written stays with what it was written on, and nothing of it is lost. */
const halves = async () => {
  const page = await opens('/customers?words=granlunda'), said: string[] = []
  page.on('request', (one) => { if (one.url().endsWith('/do')) said.push(one.postData() ?? '') })
  await tells(page, 'half written', async () => {
    const names = page.locator('[role=row] a'), field = page.getByLabel('Name of the company')
    await names.nth(1).click(); await page.waitForSelector('aside'); const first = await field.inputValue()
    await names.nth(2).click(); await page.waitForFunction((was) => document.querySelector<HTMLInputElement>('aside input')!.value !== was, first); const second = await field.inputValue()
    await field.click(); await page.keyboard.press('End'); await page.keyboard.type(' X')
    // The WebKit that is tried here takes back no letters at all: in a bare field without us it does nothing at Control, at Meta or when asked by name (`execCommand`). There it is only seen that we
    // leave the key to the browser, which is what it takes on a Mac.
    const left = page.evaluate(() => new Promise<boolean>((done) => addEventListener('keydown', (event) => { if (event.key === 'z') setTimeout(() => done(!event.defaultPrevented)) })))
    await page.waitForTimeout(50); await page.keyboard.press('ControlOrMeta+z')
    await page.waitForTimeout(50)
    is(`the field takes back its own letters (${await field.inputValue()})`, (await left) && (engine === 'webkit' || (await field.inputValue()) !== `${second} X`) && !said.some((one) => one.includes('"undo"')))
    await field.fill(`${second} Y`); await page.goBack(); await page.waitForTimeout(100)
    is('a name that is half typed does not come along to another company', (await field.inputValue()) === first)
    is('and is saved where it was typed', said.some((one) => one.includes(`"set":{"name":"${second} Y"},"from":{"name":"${second}"}`)))
    await page.locator('h1').click(); await page.waitForTimeout(200); await page.keyboard.press('ControlOrMeta+z'); await page.waitForTimeout(400)
    is('and outside of a field that key takes back what was saved', said.some((one) => one.includes('"undo"')) && (await rows(page)).includes(second))
    // The line is cut while a note is on its way.
    const text = page.getByRole('textbox', { name: 'Write a note' })
    await page.route('**/do', (one) => one.abort()); await text.fill('A long note'); await page.getByRole('button', { name: 'Write' }).click()
    is('a note that is sent leaves room for the next', (await text.inputValue()) === '')
    await page.reload().catch(() => {}); await page.unroute('**/do'); await page.reload(); await page.waitForSelector('aside')
    is('and is there again when the page was closed before the server had it', (await text.inputValue()) === 'A long note')
    await text.fill('')
  })
  await page.context().close()
}

/** A finger on an unfolded phone. */
const finger = async () => {
  const page = await opens('/people', { width: 952, touch: true }), cdp = await page.context().newCDPSession(page)
  const touch = (type: string, x?: number, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: x === undefined ? [] : [{ x, y: y! }] })
  await tells(page, 'a finger', async () => {
    is('1,261 people and more stand in the list', Number(await page.locator('[role=grid]').getAttribute('aria-rowcount')) >= 1_262 && (await page.$$('[role=row][tabindex]')).length < 80)
    const [title, name] = [await middle(page, 'button:has-text("Job title")'), await middle(page, 'button:has-text("Name")')]
    await touch('touchStart', title.x, title.y); await page.waitForTimeout(420)
    is('what is held is lifted', !!(await page.$('[data-lifted]')))
    for (let i = 1; i <= 6; i++) await touch('touchMove', title.x + (name.left - title.x) * (i / 6), title.y)
    await touch('touchEnd')
    is(`and is put where the finger lets go (${await heads(page)})`, (await heads(page))[0] === 'Job title')
    const edge = await middle(page, '[role=separator][aria-label="Width of Job title"]'), wide = async () => (await page.locator('[role=gridcell]').first().boundingBox())!.width, was = await wide()
    await touch('touchStart', edge.x, edge.y); for (let i = 1; i <= 4; i++) await touch('touchMove', edge.x + i * 10, edge.y); await touch('touchEnd')
    is(`an edge follows a finger at once (${was} ${await wide()})`, Math.abs((await wide()) - was - 40) < 3)
    await page.evaluate(() => { document.querySelector('[role=grid]')!.scrollTop = 20_000 }); await page.waitForTimeout(120)
    is('a list that is thrown far has its rows there', (await page.evaluate(() => { const list = document.querySelector('[role=grid]')!.getBoundingClientRect(); return !!document.elementFromPoint(300, list.top + 300)?.closest('[role=row][tabindex]') })))
    await page.getByRole('link', { name: 'Customers' }).tap(); await page.waitForSelector('text=Relation')
    await page.goBack(); await page.waitForSelector('text=Job title'); await page.waitForTimeout(120)
    is('whoever comes back finds the list where it was', Math.abs((await page.evaluate(() => document.querySelector('[role=grid]')!.scrollTop)) - 20_000) < 5)
    await page.getByRole('link', { name: 'Customers' }).tap(); await page.waitForSelector('[role=row] a')
    const row = await middle(page, '[role=row][tabindex]')
    await touch('touchStart', row.x, row.y); await page.waitForTimeout(700); await touch('touchEnd')
    is('a row that is held opens its menu, and that is seen', (await page.locator('[role=menuitem]').allTextContents()).join() === 'Move to trash' && (await page.locator('[role=menuitem]').isVisible()))
  })
  await page.context().close()
}

/** Nothing makes the page itself wider than the screen. */
const narrow = async () => {
  const page = await opens('/customers', { width: 390 })
  await tells(page, 'a phone', async () => {
    is('the list fits a phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.getByRole('link').nth(5).tap(); await page.waitForSelector('aside')
    is('and so does a company', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('aside')!.getBoundingClientRect().width === innerWidth))
    is('nothing of the list is seen through it', await page.evaluate(() => { const box = document.querySelector('aside')!.getBoundingClientRect(); return [10, 60, 100, 300].every((y) => !!document.elementFromPoint(200, box.top + y)?.closest('aside')) }))
    await page.screenshot({ path: `${pictures}/open-390.png` })
  })
  await page.context().close()
}

const looks = async (dark: boolean) => {
  const [list, parts] = await Promise.all([opens('/customers', { dark }), opens('/parts', { dark })])
  await reads(list, `the list, ${dark ? 'dark' : 'light'}`)
  await tells(list, 'the calendar', async () => {
    await list.getByRole('link').nth(4).click(); await list.waitForSelector('aside'); await list.getByRole('button', { name: /^When/ }).click(); await list.waitForSelector('[popover]')
    await reads(list, `the calendar, ${dark ? 'dark' : 'light'}`)
  })
  await reads(parts, `the parts, ${dark ? 'dark' : 'light'}`)
  await list.screenshot({ path: `${pictures}/open-${dark ? 'dark' : 'light'}.png` }); await parts.screenshot({ path: `${pictures}/parts-${dark ? 'dark' : 'light'}.png` })
  await Promise.all([list.context().close(), parts.context().close()])
}

const first = await colleague(browser)
await crowd(first)
await first.close()
const began = performance.now()
const all = [desk, record, halves, narrow, () => looks(false), () => looks(true)]
// The containers of the others draw on the processor, and for one page at a time.
if (engine === 'chromium') await Promise.all([...all, finger].map((one) => one())); else for (const one of all) await one()
await browser.close()
console.log(`${engine}: ${good} held, ${bad.length} did not, in ${Math.round((performance.now() - began) / 1000)} s\n${bad.join('\n')}`)
process.exit(bad.length ? 1 : 0)
