#!/usr/bin/env bun
// Presses a mail to many through as its owner does: a test, planned, another time, stopped, sent and stopped within its minute, and sent for good. After each it counts the letters that the
// pretended outside took, so that nobody gets one too many. It ends in a minute and a half, since the last one waits for its minute.
//
//     ./start company -- screens/mailed.ts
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

try {
  await page.goto(`${at}/mailings/${draft}`)
  await page.getByRole('button', { name: 'Send to 3' }).waitFor()
  is('three of four get it, and the page says why the fourth does not', (await page.innerText('aside')).includes('Has not said yes to newsletters'))
  // The main switch: off at once, and on again with a second press.
  await page.goto(`${at}/mailings`); await page.getByRole('button', { name: 'Mailings are on' }).click(); await page.getByRole('radio', { name: /^Off/ }).click(); await page.getByRole('button', { name: 'Mailings: Off' }).waitFor()
  await page.goto(`${at}/mailings/${draft}`); await page.getByText('Mail to many is turned off.').waitFor()
  is('while it is off nothing can be sent, and no test', (await page.getByRole('button', { name: /^Send to/ }).getAttribute('aria-disabled')) === 'true' && !(await page.getByRole('button', { name: 'Test to me' }).count()))
  await page.goto(`${at}/mailings`); await page.getByRole('button', { name: 'Mailings: Off' }).click(); await page.getByRole('radio', { name: /^On To/ }).click(); await page.getByRole('button', { name: 'Turn it on for customers' }).click(); await page.getByRole('button', { name: 'Mailings are on' }).waitFor(); good++
  const counts = async () => (await does('find', { kind: 'setting', fields: ['value'], where: { field: 'name', is: 'measuring' } })).rows[0]?.value
  // The window stands open still.
  const count = page.getByRole('switch', { name: /^Count opens and clicks/ }); await count.click(); await page.getByText('Opens and clicks are not counted any more.').waitFor()
  is(`counting is turned off for all of us (${await counts()})`, (await counts()) === false)
  await count.click(); await page.getByText('Opens and clicks are counted.').waitFor(); is('and on again', (await counts()) === true)
  await page.goto(`${at}/mailings/${draft}`); await page.getByRole('button', { name: 'Send to 3' }).waitFor()
  await page.getByRole('button', { name: 'Test to me' }).click(); await page.getByText('Sending from here is not open yet.').waitFor()
  await page.getByRole('button', { name: 'Send to 3' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Send to 3' }).click(); await Bun.sleep(1_500)
  is('nothing leaves before sending is opened', (await came()).length === 0 && (await mailings()).length === 0)
  await lets(['marketer@scope.example.test']); await Bun.sleep(3_500)
  await page.getByRole('button', { name: 'Test to me' }).click()
  await page.getByText('The test is on its way').waitFor()
  is(`one press sends one test, to oneself (${await until(1, 15)})`, (await came()).length === 1 && (await came())[0]!.to[0] === 'marketer@scope.example.test')
  await page.getByText('The latest test went').waitFor(); good++

  await page.getByRole('button', { name: 'When: now' }).click()
  await page.getByRole('textbox', { name: /^A day/ }).fill('+2w'); await page.keyboard.press('Enter'); await page.getByRole('button', { name: 'Use this time' }).click()
  await page.getByRole('button', { name: 'Plan for 3' }).click()
  await page.getByText('It goes').waitFor()
  await page.screenshot({ path: `${pictures}/planned.png` })
  is('a planned one waits, and no letter leaves', (await mailings()).at(-1)!.state === 'scheduled' && (await came()).length === 1)
  const was = (await mailings()).at(-1)!.goes_at
  await page.getByRole('button', { name: 'Another time' }).click()
  await page.getByRole('textbox', { name: /^A day/ }).fill('+3w'); await page.keyboard.press('Enter'); await page.getByRole('button', { name: 'Use this time' }).click()
  await page.getByText('It has another time now.').waitFor()
  is('it gets another time', (Date.parse((await mailings()).at(-1)!.goes_at) - Date.parse(was)) / 86_400_000 === 7)
  await page.getByRole('button', { name: 'Stop it' }).click()
  // The time that was chosen stays with it.
  await page.getByRole('button', { name: 'Plan for 3' }).waitFor()
  await page.getByRole('button', { name: /^When/ }).click(); await page.getByRole('button', { name: 'Now', exact: true }).click(); await page.getByRole('button', { name: 'Send to 3' }).waitFor()
  is('one that is stopped before anybody had it is a mail to write again', (await mailings()).at(-1)!.state === 'stopped' && (await came()).length === 1)

  const sends = async () => { await page.getByRole('button', { name: 'Send to 3' }).first().click(); await page.getByText('It leaves in a minute').waitFor(); await page.getByRole('dialog').getByRole('button', { name: 'Send to 3' }).dblclick() }
  await sends()
  await page.getByText('It leaves in less than two minutes').waitFor()
  is('two presses in a row make one mailing', (await mailings()).filter((one) => one.state === 'scheduled').length === 1)
  await page.screenshot({ path: `${pictures}/leaves.png` })
  await page.getByRole('button', { name: 'Stop it' }).click(); await page.getByRole('button', { name: 'Send to 3' }).waitFor()
  await sends()
  await page.getByText('It leaves in less than two minutes').waitFor()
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
} catch (e) { bad.push((e as Error).message.split('\n').slice(0, 4).join(' ')); await page.screenshot({ path: `${pictures}/fell.png` }); console.log((await page.innerText('body')).replace(/\n+/g, ' | ').slice(0, 900)) }
await browser.close()
console.log(`${good} held, ${bad.length} did not\n${bad.join('\n')}`)
process.exit(bad.length ? 1 : 0)
