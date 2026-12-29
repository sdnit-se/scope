#!/usr/bin/env bun
// Only ./start company. Give a real conversation a held draft, then read
// the From and Cc on the letter that arrived at the stand's mail server.
import { at, colleague, ends_by, starts } from './stage.ts'
import assert from 'node:assert/strict'

const control = process.env.CONTROL
assert(process.env.SCREENS_TRIAL === '1' && control?.startsWith('http://localhost:') && at.startsWith('http://localhost:'))
const timer = ends_by(160)
const browser = await starts()
try {
  for (const way of ['Attach', 'Newer', 'Team', 'Mine', 'Withdraw', 'Reload']) {
    const attach = way === 'Attach', mine = way === 'Mine', newer = way === 'Newer', eva = 'eva@kund.example.test'
    const context = await colleague(browser), page = await context.newPage()
    page.setDefaultTimeout(7500)
    const act = async (name: string, input = {}) => {
      const answer = await page.request.post(at + '/do', { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } })
      assert(answer.ok(), await answer.text())
      return (await answer.json()).answers[0]
    }
    const { senders } = await act('reply.senders')
    assert(senders[0].own && !senders[1].own)
    const sender = senders[newer || attach ? 0 : 1].address, subject = `Weekend ${way}`, body = 'Ready at noon'
    const kim = 'kim@kund.example.test', bo = 'bo@kund.example.test', id = crypto.randomUUID()
    const raw = `From: Kim Lund <${kim}>\r\nTo: info@scope.example.test\r\nCc: Bo <${bo}>\r\nSubject: ${subject}\r\nMessage-ID: <${id}@kund.example.test>\r\nDate: Thu, 24 Dec 2026 10:00:00 +0100\r\n\r\nWeekend?\r\n`
    assert((await page.request.post(control + '/resend/arrive', { data: { raw, to: ['scope-0123456789abcdefghijklmnop@in.example.test'] } })).ok())
    let thread: string | undefined
    for (let n = 0; !thread && n < 60; n++) {
      await page.waitForTimeout(150)
      const rows = (await act('find', { kind: 'thread', fields: ['subject'], where: { words: subject } })).rows
      thread = rows.find((r: { subject: string }) => r.subject === subject)?.id
    }
    assert(thread)
    const file = crypto.randomUUID(), name = 'Estimate.txt', bytes = Buffer.from('Meet me by the lake on ' + way)
    if (!newer && !attach) {
      await act('change', { changes: [{ kind: 'file', id: file, make: true, set: { name } }] })
      assert((await page.request.post(at + '/file/' + file + '/0', { data: bytes })).ok())
      await act('file.done', { id: file, on: thread, size: bytes.length, picture: false })
    }
    let stop = way === 'Reload' || way === 'Withdraw', stopped = '', checked = false
    const letters = async () => (await page.request.get(control + '/letters')).json() as Promise<{ raw: string; to: string[] }[]>
    const before = (await letters()).length
    const seen = Promise.withResolvers<void>(), release = Promise.withResolvers<void>()
    let delay = false, attempts = 0
    await page.route('**/do', async (route) => {
      const { id: call, steps, preview, until } = route.request().postDataJSON()
      if (delay && preview && steps[0]?.do === 'reply.write') {
        delay = false
        const ready = await route.fetch()
        seen.resolve()
        await release.promise
        return route.fulfill({ response: ready })
      }
      if (steps[0]?.do === 'reply.write' && !preview) attempts++
      if (steps[0]?.do === 'reply.write' && !preview && stop) {
        if (until !== '1970-01-01T00:00:00Z') {
          stopped = call
          return route.abort()
        }
        assert.equal(stopped, call)
        stop = false
        checked = true
      }
      if (!steps.some((one: { with?: { kind?: string }; do: string }) => one.with?.kind === 'file' || one.with?.kind === 'reply' || one.do === 'screens.sends' || one.do === 'inbox')) return route.continue()
      const answer = await route.fetch().catch(() => undefined)
      if (!answer) return
      if (!answer.ok()) return route.fulfill({ response: answer })
      const said = await answer.json().catch(() => undefined)
      if (!said) return
      steps.forEach((one: { with?: { kind?: string }; do: string }, i: number) => {
        if (!newer && one.with?.kind === 'file') said.answers[i].rows.unshift({ id: file, name, on: { id }, type: 'text/plain' })
        if (one.do === 'screens.sends') said.answers[i].sends = true
        if (one.do === 'inbox' && mine) said.answers[i].items.unshift({ what: 'reply:' + id, kind: 'reply', id, title: 'Held', about: 'Kim', state: 'Open', late: false, facts: '', read: false, dismissed: false })
        if (!attach && !newer && one.with?.kind === 'reply') said.answers[i].rows.unshift({ id, thread: { id: thread }, recipient: kim, state: 'held', body, sender, copies: [bo], made_at: '2026-12-27T09:00:00Z' })
      })
      await route.fulfill({ json: said }).catch(() => {})
    })
    await page.goto(at + '/today/' + (mine ? 'reply%3A' + id : 'thread%3A' + thread + '?tray=team'))
    const again = page.getByRole('button', { name: 'Send again', exact: true })
    try {
      if (attach) {
        const field = page.getByRole('textbox', { name: 'Write a reply' })
        const choose = async (label: string, name: string, buffer: Buffer) => {
          const chooser = page.waitForEvent('filechooser')
          await page.getByRole('button', { name: label, exact: true }).click()
          await (await chooser).setFiles({ name, mimeType: 'text/plain', buffer })
        }
        const blocked = Promise.withResolvers<string>(), released = Promise.withResolvers<void>()
        await page.route('**/file/*/0', async route => {
          blocked.resolve(route.request().url().split('/').at(-2)!)
          await released.promise
          await route.abort().catch(() => {})
        }, { times: 1 })
        await choose('Attach a file', 'In transit.txt', bytes)
        const cancelled = await blocked.promise
        await page.getByRole('button', { name: 'Remove In transit.txt' }).click()
        released.resolve()
        await choose('Attach a file', 'Empty.txt', Buffer.alloc(0))
        await page.getByText('Empty.txt could not be uploaded.').waitFor()
        await page.reload()
        await page.getByText('Empty.txt could not be uploaded.').waitFor()
        assert.equal((await page.request.get(at + '/file/' + cancelled)).status(), 404)
        await choose('Try again', name, bytes)
        await page.getByText('Empty.txt could not be uploaded.').waitFor({ state: 'hidden' })
        await page.getByText(name, { exact: true }).waitFor()
        await field.evaluate((node) => {
          const dataTransfer = new DataTransfer()
          dataTransfer.items.add(new File(['Remove this'], 'Other.txt', { type: 'text/plain' }))
          node.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }))
        })
        await page.getByText('Other.txt', { exact: true }).waitFor()
        const privateFiles = async () => (await act('find', { kind: 'file', fields: ['name', 'on'], where: { field: 'on', empty: true } })).rows as {id: string, name: string}[]
        const uploaded = await privateFiles()
        const removed = uploaded.find((f) => f.name === 'Other.txt')
        assert(removed && uploaded.some((f) => f.name === name))
        await page.getByRole('button', { name: 'Remove Other.txt' }).click()
        await field.evaluate((node) => {
          const clipboardData = new DataTransfer()
          const bytes = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='), c => c.charCodeAt(0))
          clipboardData.items.add(new File([bytes], 'Map.png', { type: 'image/png' }))
          node.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }))
        })
        await page.getByText('Map.png', { exact: true }).waitFor()
        assert(!(await privateFiles()).some((f) => f.id === removed.id))
        assert.equal((await page.request.get(at + '/file/' + removed.id)).status(), 404)
        await page.reload()
        await page.getByText('Map.png', { exact: true }).waitFor()
        await page.getByText(name, { exact: true }).waitFor()
        assert(!await page.getByText('Other.txt', { exact: true }).count())
        await field.fill(body)
      } else if (newer) {
        await page.getByRole('button', { name: 'Reply all', exact: true }).click()
        const field = page.getByRole('textbox', { name: 'Write a reply' })
        const action = page.getByRole('button', { name: 'Send', exact: true })
        const original = (await action.boundingBox())!
        await field.fill('Ready')
        await page.getByRole('button', { name: 'Show quoted reply' }).waitFor()
        const after = (await action.boundingBox())!
        const later = (await page.getByRole('button', { name: 'Later', exact: true }).boundingBox())!
        assert.equal(original.y, after.y)
        assert(later.x - after.x - after.width > 24)
        delay = true
        await field.fill(body)
        await page.getByRole('button', { name: 'Send', exact: true }).click()
        await page.getByRole('button', { name: 'Sending…' }).waitFor()
        await seen.promise
        const second = raw.replace('Bo <' + bo + '>', 'Eva <' + eva + '>')
          .replace('Message-ID: ', 'Message-ID: <' + crypto.randomUUID() + '@kund.example.test>\r\nIn-Reply-To: ')
          .replace('Weekend?', 'Are we still on for Sunday?').replace('10:00:00', '10:30:00')
        assert((await page.request.post(control + '/resend/arrive', { data: { raw: second, to: ['scope-0123456789abcdefghijklmnop@in.example.test'] } })).ok())
        await page.getByText(/wrote again while you were writing/).waitFor({ timeout: 15000 })
        release.resolve()
        await page.getByText(eva, { exact: false }).last().waitFor()
        const review = page.getByRole('button', { name: 'Review reply', exact: true })
        await review.waitFor()
        await field.press('ControlOrMeta+Enter')
        await page.getByRole('button', { name: 'Edit', exact: true }).waitFor()
        await field.press('ControlOrMeta+Enter')
        assert.equal(attempts, 0)
      } else if (!mine) {
        await again.click()
        const text = page.getByRole('textbox', { name: 'Write a reply' })
        await text.press('ControlOrMeta+a')
        await text.press('Backspace')
        assert.equal(await text.inputValue(), '')
        await text.press('ControlOrMeta+z')
        assert.equal(await text.inputValue(), body)
      }
      const send = page.getByRole('button', { name: 'Send', exact: true })
      await send.click()
      if (way === 'Withdraw' || way === 'Reload') {
        const take = page.getByRole('button', { name: 'Take it back', exact: true })
        await take.waitFor()
        if (way === 'Reload') await page.reload()
        else await take.click()
        const text = page.getByRole('textbox', { name: 'Write a reply' })
        await text.waitFor()
        assert(checked && await text.inputValue() === body)
        assert.equal((await letters()).length, before)
        await page.getByRole('button', { name: 'Edit', exact: true }).waitFor()
        await send.click()
      }
      let sent = await letters()
      for (let n = 0; sent.length === before && n < 65; n++) { await page.waitForTimeout(150); sent = await letters() }
      assert.equal(sent.length, before + 1)
      const letter = sent[before]!
      const from = letter.raw.split(/\r?\n/).find((line) => /^From:/i.test(line))
      console.log(way, from, letter.to, newer ? '' : name)
      if (newer) {
        assert(letter.to.includes(eva) && letter.to.includes(kim) && !letter.to.includes(bo))
        await page.unrouteAll({ behavior: 'wait' })
        await context.close()
        continue
      }
      assert(letter.raw.includes(name) && letter.raw.replaceAll(/\s/g, '').includes(bytes.toString('base64')))
      if (attach) {
        assert(letter.raw.includes('Map.png') && !/Other\.txt|Empty\.txt|In transit\.txt/.test(letter.raw))
        assert.equal(attempts, 1)
        await page.unrouteAll({ behavior: 'wait' })
        await context.close()
        continue
      }
      assert(from?.includes(sender) && !from.includes(senders[0].address))
      assert(letter.to.includes(bo) && letter.to.includes(kim))
    } catch (e) { release.resolve(); console.log((await page.innerText('body')).slice(-700)); throw e }
    if (way === 'Team') {
      await page.goto(at + '/today/thread%3A' + thread + '?tray=archive')
      const next = page.getByRole('textbox', { name: 'Write one more thing' })
      await next.click()
      await page.keyboard.type('Bring boots.')
      assert.equal(await page.getByRole('textbox', { name: 'Write a reply' }).inputValue(), 'Bring boots.')
      await page.getByRole('button', { name: 'Review reply', exact: true }).waitFor()
      await page.keyboard.press('ControlOrMeta+Enter')
      await page.getByText(/You answered this/).waitFor()
      assert(await page.getByRole('textbox', { name: 'Write a reply' }).evaluate((node) => node === document.activeElement))
      await page.getByRole('button', { name: 'Edit', exact: true }).click()
      const here = page.url()
      assert(await page.getByRole('textbox', { name: 'Write a reply' }).evaluate((node) => node === document.activeElement))
      await page.keyboard.type('Hej')
      assert.equal(page.url(), here)
      assert((await page.getByRole('textbox', { name: 'Write a reply' }).inputValue()).includes('Hej'))
      assert.equal((await letters()).length, before + 1)
    }
    await context.close()
  }
} finally { await browser.close(); clearTimeout(timer) }
