#!/usr/bin/env bun
// Presses a mail to many through as its owner does: a test, planned, another time, stopped, sent and stopped within its minute, and sent for good. After each it counts the letters that the
// pretended outside took, so that nobody gets one too many. It ends in a minute and a half, since the last one waits for its minute.
//
//     ./start company -- screens/mailed.ts                what somebody does by themselves
//     ./start company -- screens/mailed.ts meanwhile      what happens while they do it: another changes the mail, the line is lost, and it is stopped on its way
import { at, colleague, ends_by, pictures, starts, type Page } from './stage.ts'

const control = process.env.CONTROL!
const bad: string[] = []; let good = 0
const is = (what: string, holds: unknown) => { if (holds) good++; else bad.push(what); console.log(`${holds ? 'holds' : 'FALLS'}: ${what}`) }
ends_by(150, () => bad.join('\n'))
type Letter = { to: string[]; raw?: string }
const letters = async () => (await (await fetch(`${control}/letters`)).json()) as Letter[]
const browser = await starts(), mine = await colleague(browser, { as: 'marketer', width: 950 }), page: Page = await mine.newPage()
page.setDefaultTimeout(8_000)
page.on('pageerror', (one) => bad.push(`error: ${one.message}`))
const does = async (name: string, input: object) => { const said = await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } }); if (!said.ok()) throw new Error(`${name}: ${await said.text()}`); return (await said.json()).answers[0] }

// Sending from the new screens is open for those whom a setting names.
const open = (await does('find', { kind: 'setting', fields: ['value'], where: { field: 'name', is: 'screens.sends' } })).rows[0] as { id: string }
const lets = (value: string[] | null) => does('change', { changes: [{ kind: 'setting', id: open.id, set: { value } }] })
await lets(null)
if ((await does('mailings.standing', {})).mode !== 'on') await does('mailings.turn', { to: 'on', waiting: 'cancel' })

// A mail of its own, on a list of its own with three people who have said yes.
const mark = Date.now() % 100_000, draft = crypto.randomUUID(), list = crypto.randomUUID()
const people = Array.from({ length: 4 }, (_, i) => ({ id: crypto.randomUUID(), email: `trial-${mark}-${i}@trial.example` }))
await does('change', { changes: [{ kind: 'list', id: list, make: true, set: { name: `Trial ${mark}` } }, ...people.flatMap(({ id, email }, i) => [{ kind: 'person', id, make: true, set: { given: `Trial${i}`, family: `${mark}`, email } }, { kind: 'listed', id: crypto.randomUUID(), make: true, set: { list, person: id } }]),
  { kind: 'draft', id: draft, make: true, set: { name: `Trial ${mark}`, list, ground: 'newsletter', content: { subject: `Trial ${mark}`, preheader: '', sections: [{ id: 's', cols: [{ id: 'c', share: 1, parts: [{ id: 'h', type: 'heading', level: 1, text: [{ t: 'text', text: 'A trial', marks: { bold: false, italic: false } }] }] }] }] } } }] })
for (const { id, email } of people.slice(0, 3)) await does('consent.record', { person: id, email, about: 'newsletters', yes: true, source: 'A trial', happened: new Date(Date.now() - 60_000).toISOString() })
const before = (await letters()).length, came = async () => (await letters()).slice(before), until = async (many: number, seconds: number) => { for (let n = 0; n < seconds * 4 && (await came()).length < many; n++) await Bun.sleep(250); return (await came()).length }
const mailings = async () => (await does('find', { kind: 'mailing', fields: ['state', 'gone', 'test', 'goes_at'], where: { field: 'draft', is: draft }, order: ['made_at'] })).rows as { state: string; gone: number; test?: boolean; goes_at: string }[]

const plans = async () => {
  await page.getByRole('button', { name: /^When/ }).click(); await page.getByRole('textbox', { name: /^A day/ }).fill('+2w'); await page.getByRole('button', { name: 'Use this time' }).click()
  await page.getByRole('button', { name: 'Plan for 3' }).click()
}
/** Whether the browser would ask somebody who closes the page now. */
const asks_to_stay = () => page.evaluate(() => !dispatchEvent(new Event('beforeunload', { cancelable: true })))
const ways = (way?: object) => fetch(`${control}/ways`, way ? { method: 'POST', body: JSON.stringify(way) } : { method: 'DELETE' })
const says_state = async () => (await mailings()).map((one) => one.state).join()

const meanwhile = async () => {
  await lets(['marketer@scope.example.test'])
  await page.goto(`${at}/mailings/${draft}`); await page.getByRole('button', { name: 'Send to 3' }).click(); await page.getByText('Send to 3 people?').waitFor()
  // An agent, a colleague or a form writes in it while the question stands open.
  const { rows } = await does('find', { kind: 'draft', fields: ['content'], where: { field: 'id', is: draft } })
  await does('change', { changes: [{ kind: 'draft', id: draft, set: { content: { ...rows[0].content, subject: 'Not to be sent' } } }] })
  await page.getByText('The subject has changed. Nothing was sent.').waitFor()
  is('a question that is open is no yes to what has come since', !(await page.getByText('Send to 3 people?').count()) && !(await mailings()).length)
  await page.screenshot({ path: `${pictures}/changed.png` })
  await page.getByRole('button', { name: 'Review' }).click()
  await does('change', { changes: [{ kind: 'draft', id: draft, set: { content: rows[0].content } }] })

  // The line is lost under the press, and somebody goes elsewhere.
  is('nobody is asked to stay while nothing is on its way', !(await asks_to_stay()))
  await page.route('**/do', (route) => route.request().postData()?.includes('mailing.write') ? route.abort() : route.continue())
  await page.waitForTimeout(600); await plans(); await page.waitForTimeout(300)
  is('whoever closes the page under a press is asked first', await asks_to_stay())
  await page.getByRole('link', { name: 'Companies' }).click(); await page.getByText('You left before Scope had answered.').waitFor()
  await page.unroute('**/do'); await page.getByText('This was not sent.').waitFor({ timeout: 12_000 })
  is('a press that was left behind is never done, and nobody is asked to stay for it', !(await mailings()).length && !(await asks_to_stay()))

  // Planned, and then sending from here is closed again.
  // The time that was chosen has stayed with the mail, though somebody was elsewhere.
  await page.goto(`${at}/mailings/${draft}`); await page.getByRole('button', { name: 'Plan for 3' }).waitFor(); is('from whom and when stays with the mail while one is elsewhere', (await page.getByRole('button', { name: 'When: now' }).count()) === 0)
  await page.getByRole('button', { name: 'Plan for 3' }).click(); await page.getByText(/^Sends /).waitFor()
  await lets(null); await Bun.sleep(3_500)
  const was = (await mailings())[0]!.goes_at
  await page.getByRole('button', { name: 'Change time' }).click(); await page.getByRole('textbox', { name: /^A day/ }).fill('+3w'); await page.getByRole('button', { name: 'Use this time' }).click(); await page.getByText('You can’t send mail here yet. Use your usual Scope tab.').waitFor()
  is('no other time is given while sending from here is not open', (await mailings())[0]!.goes_at === was)
  await page.getByRole('button', { name: 'Stop it' }).click(); await page.getByRole('button', { name: 'Plan for 3' }).or(page.getByRole('button', { name: 'Send to 3' })).waitFor()

  // The mail server takes its time, and somebody stops it under the first letters.
  await ways({ how: 'slow', to: 'email.eu-north-1.amazonaws.com', ms: 6_000 })
  const seen = await does('mailing.look', { draft })
  await does('mailing.write', { draft, from: seen.senders[0].address, at: new Date(Date.now() + 2_500).toISOString(), seen: seen.seen })
  await page.getByRole('button', { name: 'Stop the rest' }).click({ timeout: 15_000 }); await page.getByText('Stopping').first().waitFor()
  is(`one that is stopped under way does not say that nobody got it (${await says_state()})`, !(await page.getByText('before anybody got it').count()))
  await page.screenshot({ path: `${pictures}/stopping.png` })
  await page.goto(`${at}/mailings`); await page.getByText('Stopping').first().waitFor(); is('and stands in the list', true)
  await page.goto(`${at}/mailings/${draft}`)
  await page.getByText('Stopped. 3 got it').waitFor({ timeout: 20_000 }).catch(async (no) => { console.log('Scope says', JSON.stringify(await does('find', { kind: 'mailing', fields: ['state', 'gone', 'leaving', 'unsure'], where: { field: 'draft', is: draft } })), 'letters', (await came()).length); throw no })
  is(`those that were on their way got it once (${(await came()).length})`, (await came()).length === 3 && new Set((await came()).map((one) => one.to[0])).size === 3)
}

const alone = async () => {
  await page.goto(`${at}/mailings/${draft}`)
  await page.getByRole('button', { name: 'Send to 3' }).waitFor()
  await page.getByRole('button', { name: '3 get it, 1 do not' }).click(); is('three of four get it, and the page says why the fourth does not', (await page.getByRole('group', { name: 'Left out' }).innerText()).includes('No consent to newsletters'))
  // The main switch: off at once, and on again with a second press.
  await page.goto(`${at}/mailings`); await page.getByRole('button', { name: 'Mailings are on' }).click(); await page.getByRole('radio', { name: /^Off/ }).click(); await page.getByRole('button', { name: 'Mailings: Off' }).waitFor()
  await page.goto(`${at}/mailings/${draft}`); await page.getByRole('button', { name: 'Send', exact: true }).click(); await page.getByText('Mailings are off.').waitFor()
  is('while it is off nothing can be sent, and no test', !(await page.getByRole('button', { name: /^(Send to|Plan for)/ }).count()) && !(await page.getByRole('button', { name: 'Test to me' }).count()))
  await page.goto(`${at}/mailings`); await page.getByRole('button', { name: 'Mailings: Off' }).click(); await page.getByRole('radio', { name: /^On$/ }).click(); await page.getByRole('button', { name: 'Turn on for customers' }).click(); await page.getByText('You can’t send mail here yet. Use your usual Scope tab.').waitFor()
  is('nor can it be turned on before sending from here is open', (await does('mailings.standing', {})).mode === 'off')
  await lets(['marketer@scope.example.test']); await Bun.sleep(3_500)
  await page.goto(`${at}/mailings`); await page.getByRole('button', { name: 'Mailings: Off' }).click(); await page.getByRole('radio', { name: /^On$/ }).click(); await page.getByRole('button', { name: 'Turn on for customers' }).click(); await page.getByRole('button', { name: 'Mailings are on' }).waitFor(); good++
  const counts = async () => (await does('find', { kind: 'setting', fields: ['value'], where: { field: 'name', is: 'measuring' } })).rows[0]?.value
  // The window stands open still.
  const count = page.getByRole('switch', { name: /^Count opens and clicks/ }); await count.click(); await page.getByText('Counting turned off.').waitFor()
  is(`counting is turned off for all of us (${await counts()})`, (await counts()) === false)
  await count.click(); await page.getByText('Counting turned on.').waitFor(); is('and on again', (await counts()) === true)
  await lets(null); await Bun.sleep(3_500)
  await page.goto(`${at}/mailings/${draft}`); await page.getByRole('button', { name: 'Send to 3' }).waitFor()
  await page.getByRole('button', { name: 'Test to me' }).click(); await page.getByText('You can’t send mail here yet. Use your usual Scope tab.').waitFor()
  await page.getByRole('button', { name: 'Send to 3' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Send to 3' }).click(); await Bun.sleep(1_500)
  is('nothing leaves before sending is opened', (await came()).length === 0 && (await mailings()).length === 0)
  await lets(['marketer@scope.example.test']); await Bun.sleep(3_500)
  await page.getByRole('button', { name: 'Test to me' }).click()
  await page.getByText('Sending a test').waitFor()
  is(`one press sends one test, to oneself (${await until(1, 15)})`, (await came()).length === 1 && (await came())[0]!.to[0] === 'marketer@scope.example.test')
  await page.getByRole('img', { name: /^Test sent/ }).waitFor(); good++

  await page.getByRole('button', { name: 'When: now' }).click()
  await page.getByRole('textbox', { name: /^A day/ }).fill('+2w'); await page.keyboard.press('Enter'); await page.getByRole('button', { name: 'Use this time' }).click()
  await page.getByRole('button', { name: 'Plan for 3' }).click()
  await page.getByText(/^Sends /).waitFor()
  await page.screenshot({ path: `${pictures}/planned.png` })
  is('a planned one waits, and no letter leaves', (await mailings()).at(-1)!.state === 'scheduled' && (await came()).length === 1)
  const was = (await mailings()).at(-1)!.goes_at
  await page.getByRole('button', { name: 'Change time' }).click()
  await page.getByRole('textbox', { name: /^A day/ }).fill('+3w'); await page.keyboard.press('Enter'); await page.getByRole('button', { name: 'Use this time' }).click()
  await page.getByText('Time changed.').waitFor()
  is('it gets another time', (Date.parse((await mailings()).at(-1)!.goes_at) - Date.parse(was)) / 86_400_000 === 7)
  await page.getByRole('button', { name: 'Stop it' }).click()
  // The time that was chosen stays with it.
  await page.getByRole('button', { name: 'Plan for 3' }).waitFor()
  await page.getByRole('button', { name: /\d\d:\d\d$/ }).click(); await page.getByRole('button', { name: 'Now', exact: true }).click(); await page.getByRole('button', { name: 'Send to 3' }).waitFor()
  is('one that is stopped before anybody had it is a mail to write again', (await mailings()).at(-1)!.state === 'stopped' && (await came()).length === 1)

  const sends = async () => { await page.getByRole('button', { name: 'Send to 3' }).first().click(); await page.getByText('Send to 3 people?').waitFor(); await page.getByRole('dialog').getByRole('button', { name: 'Send to 3' }).dblclick() }
  await sends()
  await page.getByText('within two minutes').waitFor()
  is('two presses in a row make one mailing', (await mailings()).filter((one) => one.state === 'scheduled').length === 1)
  await page.screenshot({ path: `${pictures}/leaves.png` })
  await page.getByRole('button', { name: 'Stop it' }).click(); await page.getByRole('button', { name: 'Send to 3' }).waitFor()
  await sends()
  await page.getByText('within two minutes').waitFor()
  is(`all three have it after its minute (${await until(4, 90)})`, (await came()).length === 4)
  await page.getByText(/^Sent to 3 on/).waitFor({ timeout: 15_000 })
  await page.screenshot({ path: `${pictures}/went.png` })
  await Bun.sleep(3_000)
  const to = (await came()).slice(1).map((one) => one.to[0]).sort()
  is(`and nobody more than one, or anybody else (${to})`, to.join() === people.slice(0, 3).map((one) => one.email).join())

  // Whoever got it goes by the link in their letter, without being signed in. To look changes nothing, since programs look too.
  const raw = JSON.stringify((await came())[1]).replaceAll('\\r\\n ', '').replaceAll('=\\r\\n', ''), way = new URL(/List-Unsubscribe: <([^>]+)>/.exec(raw)![1]!), who = (await came())[1]!.to[0]!, out = `${process.env.SCOPE_SERVER}${way.pathname}`
  const says = async () => { const { rows } = await does('find', { kind: 'person', fields: ['address'], where: { field: 'email', is: who } }); return (await does('find', { kind: 'address', fields: ['newsletters'], where: { field: 'id', is: rows[0].address.id } })).rows[0].newsletters }
  const looked = await fetch(out)
  is('to open the way out of a letter changes nothing', looked.ok && (await says()) === 'yes')
  const left = await fetch(out, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'List-Unsubscribe=One-Click' })
  is(`and one press there is a no (${left.status}, ${await says()})`, left.ok && (await says()) === 'no')
  const again = await does('mailing.look', { draft })
  is('after which a newsletter does not go to them', again.people.find((one: { email?: string }) => one.email === who)?.newsletter === 'no_consent')
}
try { await (process.argv[2] === 'meanwhile' ? meanwhile() : alone()) } catch (e) { bad.push((e as Error).message.split('\n').slice(0, 4).join(' ')); await page.screenshot({ path: `${pictures}/fell.png` }); console.log((await page.innerText('body')).replace(/\n+/g, ' | ').slice(0, 900)) }
await ways(); await browser.close()
console.log(`${good} held, ${bad.length} did not\n${bad.join('\n')}`)
process.exit(bad.length ? 1 : 0)
