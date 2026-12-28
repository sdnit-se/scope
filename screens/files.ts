#!/usr/bin/env bun
// Only the stand's file store. No document is allowed to phone home.
import assert from 'node:assert/strict'
import { read, zipped } from './host/pack.ts'
import { at, colleague, ends_by, starts, engine, pictures } from './stage.ts'

assert(process.env.SCREENS_TRIAL === '1' && process.env.CONTROL?.startsWith('http://localhost:') && at.startsWith('http://localhost:'))
const clock = ends_by(165)
const browser = await starts()
try {
  const seed = await colleague(browser)
  const act = async (name: string, input: object) => {
    const answer = await seed.request.post(at + '/do', { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } })
    assert(answer.ok(), await answer.text())
    return (await answer.json()).answers[0]
  }
  const company = crypto.randomUUID()
  await act('change', { changes: [{ kind: 'company', id: company, make: true, set: { name: 'Sail ' + engine } }] })
  const put = async (name: string, bytes: Buffer) => {
    const id = crypto.randomUUID()
    await act('change', { changes: [{ kind: 'file', id, make: true, set: { name } }] })
    const part = 1048576
    for (let i = 0; i * part < bytes.length; i++) {
      const result = await seed.request.post(at + '/file/' + id + '/' + i, { data: bytes.subarray(i * part, (i + 1) * part) })
      assert(result.ok(), await result.text())
    }
    await act('file.done', { id, on: company, size: bytes.length, picture: false })
    return id
  }
  const csv = await put('Cargo.csv', Buffer.from('Boat identification,Count,Port of departure,Delivery date,Order status,Colour,Shipping company,Description of load,Regional depot\n' + Array.from({ length: 2000 }, (_, i) => 'Boat ' + i + ',' + i + ',Oslo,Monday,Ordered,Blue,AB,Herrings,West').join('\n')))
  const large = await put('Tall.csv', Buffer.from('One\n'.repeat(1_000_000)))
  const word = await put('Report.docx', await Bun.file('screens/samples/view.docx').bytes().then((data: Uint8Array) => Buffer.from(data)))
  const book = await put('Offers.xlsx', await Bun.file('screens/samples/view.xlsx').bytes().then((data: Uint8Array) => Buffer.from(data)))
  // There is a sheet for every month. At phone width the names still have to be readable.
  const months = 'January February March April May June July August September October November December'.split(' ')
  const xml = (name: string, text: string) => read(name, new TextEncoder().encode(text))
  const year = zipped([
    xml('xl/workbook.xml', '<workbook><sheets>' + months.map(m => `<sheet name="${m}" r:id="${m}"/>`).join('') + '</sheets></workbook>'),
    xml('xl/_rels/workbook.xml.rels', '<Relationships>' + months.map(m => `<Relationship Id="${m}" Target="worksheets/${m}.xml"/>`).join('') + '</Relationships>'),
    ...months.map((m, i) => xml(`xl/worksheets/${m}.xml`, `<worksheet><sheetData><row r="1"><c r="A1"><v>${i + 1}</v></c></row></sheetData></worksheet>`)),
  ])
  await put('Year.xlsx', Buffer.from(await new Blob(year).arrayBuffer()))
  const phone = await colleague(browser, { width: 375 })
  const sheets = await phone.newPage()
  await sheets.goto(at + '/customers/' + company + '?full=yes')
  await sheets.getByRole('button', { name: 'History' }).click()
  await sheets.getByRole('menuitemradio', { name: /^Files/ }).click()
  await sheets.getByRole('link', { name: /Year\.xlsx/ }).first().tap()
  const tabs = sheets.locator('.file-tabs').first()
  await tabs.getByText('January', { exact: true }).waitFor()
  assert.equal(await tabs.getByRole('button').count(), months.length)
  assert(await tabs.evaluate(row => row.scrollWidth > row.clientWidth))
  const labels = tabs.locator('button .named')
  assert.equal(await labels.count(), months.length)
  assert(await labels.evaluateAll(all => all.every(label => label.scrollWidth <= label.clientWidth + 1)))
  await tabs.getByRole('button', { name: 'December' }).tap()
  await sheets.getByRole('dialog').getByText('12', { exact: true }).waitFor()
  await phone.close()
  await seed.close()
  for (const width of [390, 950, 1440]) {
    const context = await colleague(browser, { width })
    const page = await context.newPage()
    page.setDefaultTimeout(12500)
    const calls: string[] = []
    const errors: string[] = []
    page.on('pageerror', err => errors.push(String(err)))
    await page.route('https://elsewhere.test/**', route => { calls.push(route.request().url()); return route.abort() })
    const dialog = page.getByRole('dialog')
    const button = (name: string) => dialog.getByRole('button', { name, exact: true })
    try {
      await page.goto(at + '/customers/' + company + '?full=yes')
      if (width === 390) {
        await page.getByRole('button', { name: 'History' }).click()
        await page.getByRole('menuitemradio', { name: /^Files/ }).click()
      } else await page.getByRole('link', { name: /^Files/ }).click()
      const card = page.getByRole('link', { name: /Cargo\.csv/ }).first()
      await card.waitFor()
      if (width === 1440) {
        const search = page.getByRole('dialog', { name: 'Search' })
        await page.keyboard.press('ControlOrMeta+k')
        await search.getByRole('combobox').waitFor()
        await page.keyboard.press('ControlOrMeta+k')
        await search.waitFor({ state: 'hidden' })
        await page.keyboard.press('?')
        const close = page.getByRole('dialog', { name: 'Keys' }).getByRole('button', { name: 'Close' })
        await close.waitFor()
        assert(await close.evaluate(el => !el.dispatchEvent(new KeyboardEvent('keydown', {
          key: 'z', ctrlKey: true, bubbles: true, cancelable: true,
        }))))
        await page.keyboard.press('Escape')
        await close.waitFor({ state: 'hidden' })
      }
      const before = page.url()
      await card.click()
      await dialog.getByText('Boat 0', { exact: true }).waitFor()
      assert(page.url().includes('/files/' + csv))
      assert(await dialog.getByRole('row').count() < 150)
      await page.screenshot({path: `${pictures}/viewer-${engine}-${width}.png`})
      await dialog.getByRole('table').evaluate(el => { el.scrollTop = el.scrollHeight; el.scrollLeft = el.scrollWidth })
      if (width < 1000) assert(await dialog.getByRole('table').evaluate(el => el.scrollLeft > 0))
      await dialog.getByText('Boat 1999', { exact: true }).waitFor()
      const direction = await button('Next file').isEnabled() ? 'Next' : 'Previous'
      if (width === 1440) {
        const key = direction === 'Next' ? 'ArrowRight' : 'ArrowLeft'
        const table = dialog.getByRole('table')
        await table.focus()
        await page.keyboard.press(key)
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        assert(page.url().includes(csv))
        await table.evaluate(el => (el as HTMLElement).blur())
        assert(await page.evaluate(() => document.activeElement === document.body))
        await page.keyboard.press(key)
      } else {
        const swipe = () => dialog.locator('[data-swipe]').first().evaluate((el, forward) => {
          for (const start of [true, false]) {
            const point = { identifier: 1, clientX: start === forward ? 260 : 100, clientY: 40 }
            const e = new Event(start ? 'touchstart' : 'touchend', { bubbles: true })
            Object.assign(e, { touches: start ? [point] : [], changedTouches: [point] })
            el.dispatchEvent(e)
          }
        }, direction === 'Next')
        await page.evaluate(() => Object.defineProperty(visualViewport!, 'scale', { configurable: true, value: 2 }))
        await swipe()
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        assert(page.url().includes(csv))
        await page.evaluate(() => Reflect.deleteProperty(visualViewport!, 'scale'))
        await swipe()
      }
      await page.waitForURL(url => !url.href.includes(csv), { waitUntil: 'commit' }).catch(async error => {
        console.log(engine, width, direction, page.url(), await dialog.getByRole('heading').allTextContents(), errors)
        console.log(await dialog.getByRole('button').evaluateAll(nodes => nodes.map(n => [n.getAttribute('aria-label'), n.getAttribute('aria-disabled')])))
        throw error
      })
      await page.waitForFunction(() => !!document.activeElement?.closest('[role="dialog"]'))
      if (width === 1440) {
        await page.evaluate(() => (document.activeElement as HTMLElement).blur())
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state: 'hidden' })
        assert.equal(page.url(), before)
        await card.click()
      } else await button(direction === 'Next' ? 'Previous file' : 'Next file').click()
      await page.waitForURL(url => url.href.includes(csv), { waitUntil: 'commit' })
      await dialog.getByRole('table', { name: 'Cargo.csv' }).getByRole('row').first().waitFor()
      await page.goBack()
      await dialog.waitFor({ state: 'hidden' })
      assert.equal(page.url(), before)
      await page.getByRole('link', { name: /Report\.docx/ }).first().click()
      await dialog.getByRole('heading', { name: 'At sea' }).waitFor()
      assert(page.url().includes(word) && !calls.length)
      await dialog.getByText('Two ships').waitFor()
      await page.screenshot({path: `${pictures}/word-${engine}-${width}.png`})
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      await page.getByRole('link', { name: /Offers\.xlsx/ }).first().click()
      await dialog.getByText('Oslo', { exact: true }).waitFor()
      const fixed = await dialog.getByText('Oslo', { exact: true }).boundingBox()
      await dialog.getByRole('table').evaluate(el => { el.scrollTop = el.scrollHeight })
      await dialog.getByRole('cell', {name:'149', exact:true}).waitFor()
      assert.equal((await dialog.getByText('Oslo', { exact: true }).boundingBox())?.y, fixed?.y)
      await button('Second').click()
      await dialog.getByText('Kiruna', { exact: true }).waitFor()
      assert(page.url().includes(book))
      await button('Close').click()
      await page.getByRole('link', { name: /Tall\.csv/ }).first().click()
      await dialog.getByText('First 10,012 rows', { exact: true }).waitFor({ timeout: 30000 })
      await dialog.getByRole('cell', {name:'One', exact:true}).first().waitFor()
      await dialog.getByText('Download', {exact:true}).waitFor()
      assert(page.url().includes(large))
      await button('More for Tall.csv').click()
      await dialog.getByRole('menuitem', { name: 'Details' }).click()
      await dialog.getByText('Is on', { exact: true }).waitFor()
      const owner = dialog.getByRole('link', { name: 'Sail ' + engine })
      assert((await owner.getAttribute('href'))?.includes(company))
      await button('Close').click()
      await dialog.waitFor({ state: 'hidden' })
      assert.equal(page.url(), before)
      assert.deepEqual(errors, [])
      assert.deepEqual(calls, [])
      console.log(engine, width, 'returned to the company after CSV, Word, Excel and one million rows')
    } catch (e) {
      console.log(engine, width, page.url(), (await page.locator('body').innerText()).slice(-320), errors)
      await page.screenshot({path: `${pictures}/stopped-${engine}-${width}.png`})
      throw e
    } finally { await context.close() }
  }
} finally { await browser.close(); clearTimeout(clock) }
