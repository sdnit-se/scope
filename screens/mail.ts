#!/usr/bin/env bun
// A personal message through the invented Gmail in ./start company.
import { at, colleague, ends_by, starts } from './stage.ts'
import assert from 'node:assert/strict'

const control = process.env.CONTROL
assert(process.env.SCREENS_TRIAL === '1' && control?.startsWith('http://localhost:') && at.startsWith('http://localhost:'))
const clock = ends_by(160)
const browser = await starts()
try {
  const mine = await colleague(browser, { width: 950 })
  let page = await mine.newPage()
  page.setDefaultTimeout(20000)
  const act = async (name: string, input: object) => {
    const answer = await page.request.post(at + '/do', { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } })
    assert(answer.ok(), await answer.text())
    return (await answer.json()).answers[0]
  }
  const link = (name: string) => page.getByRole('link', { name, exact: true })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const field = (name: string) => page.getByRole('textbox', { name, exact: true })
  const time = 'Visit on Tuesday', words = 'Can we meet at ten?'
  await page.goto(at + '/next/customers?view=all')
  const customer = new URL((await page.locator('[role=row][tabindex] a').first().getAttribute('href'))!, at)
  assert(customer.pathname.startsWith('/next/customers/'))
  customer.searchParams.set('full', 'yes')
  await page.goto(customer.href)
  await link('Mail').click()
  await field('Subject').fill(time)
  await field('Write mail').click()
  await page.keyboard.type(words)
  await button('Connect Gmail').waitFor()
  const back = page.url()
  await button('Connect Gmail').click()
  await page.waitForURL(/\/auth\?/)
  assert(['localhost', '127.0.0.1'].includes(new URL(page.url()).hostname))
  const scopes = new URL(page.url()).searchParams.get('scope')!
  assert(scopes.includes('gmail.send') && scopes.includes('gmail.readonly'))
  // The screens run on their own port in this trial. Follow Google's
  // callback through the trial server and bring its result back here.
  const yes = await page.request.get(page.url().replace('/auth?', '/choose?') + '&account=seller%40scope.example.test', { maxRedirects: 0 })
  const to = new URL(yes.headers().location!)
  const response = await page.request.get(process.env.SCOPE_SERVER + to.pathname + to.search, { maxRedirects: 0 })
  const returned = new URL(response.headers().location!)
  assert.equal(returned.searchParams.get('gmail'), 'connected')
  assert.equal(returned.pathname, customer.pathname)
  assert.equal(returned.searchParams.get('write'), 'mail')
  const writes: string[] = []
  const receipt = Promise.withResolvers<void>()
  const accepted = Promise.withResolvers<void>()
  let allow = false, lost = "", checking = true, pause = false, signedOut = false
  const release = Promise.withResolvers<void>()
  await page.route('**/do', async (route) => {
    const call = route.request().postDataJSON()
    const steps = call.steps as { do: string }[]
    // A refused write asks who is here before the sign-in page replaces the draft.
    if (signedOut) return route.fulfill({ status: 401, json: { code: 'signed-out' } })
    if (pause && steps.some((one) => one.do === 'mail.review')) await release.promise
    if (steps.some((one) => one.do === 'mail.write') && !call.preview) {
      if (checking) {
        if (call.until !== '1970-01-01T00:00:00Z') {
          lost = call.id
          signedOut = true
          // Block the write before acceptance. An aborted fetch can retry
          // while Chromium is shutting the old page down.
          return route.fulfill({ status: 401, json: { code: 'signed-out' } })
        }
        assert.equal(call.id, lost)
        checking = false
        return route.continue()
      }
      writes.push(call.id)
      await receipt.promise
      const sent = await route.fetch()
      assert(sent.ok(), await sent.text())
      await route.fulfill({ status: 401, json: { code: 'signed-out' } })
      accepted.resolve()
      return
    }
    if (!allow || !steps.some((one) => one.do === 'screens.sends')) return route.continue()
    const response = await route.fetch()
    const body = await response.json()
    steps.forEach((one, i) => { if (one.do === 'screens.sends') body.answers[i].sends = true })
    await route.fulfill({ json: body })
  })
  try {
    await page.goto(at + returned.pathname + returned.search)
    await page.getByText('Gmail connected.', { exact: true }).waitFor()
    await field('Subject').waitFor()
    assert.equal(new URL(page.url()).pathname, customer.pathname)
    assert.equal(await field('Subject').inputValue(), time)
    assert.equal(await field('Write mail').inputValue(), words)
    await field('To').fill('nora@example.test')
    await button('Copies').click()
    await field('Copies to').fill('dee@example.test')
    await page.getByText('You can’t send mail here yet. Use your usual Scope tab.').waitFor()
    assert(!await button('Send').count() && !writes.length)
    allow = true
    pause = true
    await page.reload()
    try {
      await field('Write mail').click()
      await page.keyboard.press('Control+Enter')
      await page.keyboard.press('Control+Enter')
      await page.getByText('Sending…', { exact: true }).waitFor()
      assert(!await field('Write mail').count())
    } finally { release.resolve() }
    await page.getByText(/Check the address before sending/).waitFor()
    assert(!lost && !writes.length && await field('Write mail').inputValue() === words)
    assert(await field('Write mail').evaluate((node) => node === document.activeElement))
    await page.getByText(/Sven Säljare/).first().waitFor()
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.innerText.trim() === 'Send' && !b.hasAttribute('aria-disabled')))
    await field('Write mail').click()
    await page.keyboard.press('Control+Enter')
    await page.keyboard.press('Control+Enter')
    await page.getByText('Read the review, then press Send.').first().waitFor()
    assert(!lost && !writes.length)
    await button('Send').click()
    await button('Take it back').waitFor()
    await page.getByRole('link', { name: 'Continue with Google' }).waitFor()
    assert(!await field('Write mail').count())
    signedOut = false
    await page.reload()
    await field('Subject').waitFor()
    assert(!checking && lost && !writes.length)
    assert.equal(await field('Subject').inputValue(), time)
    assert.equal(await field('To').inputValue(), 'nora@example.test')
    assert.equal(await field('Copies to').inputValue(), 'dee@example.test')
    assert.equal(await field('Write mail').inputValue(), words)
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.innerText.trim() === 'Send' && !b.hasAttribute('aria-disabled')))
    const other = await mine.newPage()
    other.setDefaultTimeout(20000)
    await other.goto(back)
    const there = other.getByRole('textbox', { name: 'Subject', exact: true })
    assert.equal(await there.inputValue(), time)
    try {
      await button('Send').dblclick()
      await other.getByRole('button', { name: 'Take it back' }).waitFor()
      assert(!await other.getByRole('button', { name: 'Send', exact: true }).count())
    } finally { await other.close(); receipt.resolve() }
    // The writer loses the response and closes. A new tab has no session
    // storage receipt, but can see the note that the server wrote.
    await accepted.promise
    await page.close()
    page = await mine.newPage()
    page.setDefaultTimeout(20000)
    await page.goto(back)
    await page.getByText(time, { exact: true }).first().waitFor()
    await field('Subject').waitFor()
    assert.equal(await field('Subject').inputValue(), '')
    let hits = []
    for (let n = 0; !hits.length && n < 45; n++) {
      await page.waitForTimeout(300)
      hits = (await act('mail.search', { text: 'in:sent subject:"' + time + '"' })).hits
    }
    assert.equal(hits.length, 1)
    assert.equal(new Set(writes).size, 1)
    const { mails } = await act('mail.open', { about: customer.pathname.split('/').pop(), message: hits[0].id })
    const sent = mails[0].mail
    assert(sent.to[0].address === 'nora@example.test' && sent.cc[0].address === 'dee@example.test')
    assert(sent.text.includes(words) && sent.text.includes('Sven Säljare'))
    // Clearing the first words in an addressed letter must leave the next keystroke in the same field.
    const { contacts } = await act('mail.begin', { id: customer.pathname.split('/').pop(), with_contacts: true })
    const named = new URL(customer)
    named.searchParams.set('write', 'mail.' + contacts[0].id)
    await page.goto(named.href)
    await field('Subject').waitFor()
    assert(await field('Subject').evaluate((node) => node === document.activeElement))
    for (const name of ['Write mail', 'Copies to']) {
      if (name === 'Copies to') await button('Copies').click()
      const box = field(name)
      await box.fill('First')
      await box.fill('')
      await page.keyboard.type('Next')
      assert.equal(await box.inputValue(), 'Next')
      assert.equal(await field('Subject').inputValue(), '')
      await box.fill('')
    }
    await mine.request.get(control + '/in?pass=start-admin&to=/', { maxRedirects: 0 })
    await page.reload()
    await field('Subject').fill('Admin draft')
    await mine.request.get(control + '/in?pass=start-seller&to=/', { maxRedirects: 0 })
    await page.reload()
    assert.equal(await field('Subject').inputValue(), '')
    console.log('One reviewed mail in Sent, with its copy and signature.')
    const log = new URL(back)
    log.searchParams.set('write', 'log')
    await page.goto(log.href)
    const search = field('Search Gmail')
    await search.fill('boat')
    await button('Search Gmail').click()
    await button('One message').first().click()
    await button('Save mail').waitFor()
    await button('Back').click()
    await button('Whole conversation').first().click()
    await button('Save mail').click()
    await search.waitFor()
    await button('Paste source').click()
    const source = 'From: Kim <kim@kund.example.test>\nTo: seller@scope.example.test\nSubject: Sunday at noon\nMessage-ID: <another@kund.example.test>\n\nAgreed.'
    await field('Mail source').fill(source)
    await button('Open mail').click()
    await page.getByText('Agreed.', { exact: true }).waitFor()
    await button('Save mail').click()
    await search.waitFor()
    await button('Paste source').click()
    assert.equal(await field('Mail source').inputValue(), '')
    const { mails: saved } = await act('mail.open', { about: customer.pathname.split('/').pop(), source })
    assert(saved[0].note)
    const thread = page.getByRole('article').filter({ hasText: 'Sunday at noon' })
    await thread.getByRole('button', { name: 'Reply', exact: true }).click()
    await field('Write mail').waitFor()
    assert.equal(await field('To').inputValue(), 'kim@kund.example.test')
    assert.equal(await field('Subject').inputValue(), 'Re: Sunday at noon')
    const looked = page.waitForRequest(r => r.url().endsWith('/do') && r.postDataJSON().steps.some((s: any) => s.do === 'mail.review'))
    await field('Write mail').fill('See you there.')
    const review = (await looked).postDataJSON().steps.find((s: any) => s.do === 'mail.review')
    assert.equal(review.with.answers, saved[0].note)
    await page.screenshot({path: '.look/letter-reply-950.png'})
    console.log('Opened a single message, kept a conversation and found the pasted message on the record.')
  } catch (e) { console.log((await page.innerText('body')).slice(0, 900)); throw e }
  await page.unrouteAll({ behavior: 'wait' })
} finally { await browser.close(); clearTimeout(clock) }
