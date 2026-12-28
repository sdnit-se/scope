#!/usr/bin/env bun
// Gives the invented company its mailings: lists of which some have said yes and some no, a design, mails that are being written, one that is planned, and a year of those that went.
// All letters go to the pretended outside of `start`, and this ends when there is none.
//
//     ./start company -- screens/letters.ts
import { Database } from 'bun:sqlite'

const server = process.env.SCOPE_SERVER!, control = process.env.CONTROL
if (!control || !process.env.SCOPE_DATABASE) throw new Error('This is only for the invented company: ./start company -- screens/letters.ts')
const signed = async (who: string) => (await fetch(`${control}/in?pass=start-${who}&to=/`, { redirect: 'manual' })).headers.getSetCookie().map((one) => one.split(';')[0]).join('; ')
const [admin, seller] = await Promise.all([signed('admin'), signed('seller')])
const does = async (cookie: string, name: string, input: object) => {
  const answer = await fetch(`${server}/do`, { method: 'POST', headers: { cookie, origin: process.env.SCREENS!, 'content-type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: name, with: input }] }) })
  if (!answer.ok) throw new Error(`${name}: ${await answer.text()}`)
  return ((await answer.json()) as any).answers[0]
}
const make = (kind: string, set: object, id: string = crypto.randomUUID()) => ({ kind, id, make: true, set })
const changes = async (all: object[]) => { for (let n = 0; n < all.length; n += 200) await does(seller, 'change', { changes: all.slice(n, n + 200) }) }
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

if ((await does(seller, 'find', { kind: 'mailing', fields: ['name'], limit: 1 })).rows.length) { console.log('It has its mailings already.'); process.exit(0) }

// The main switch, and who may turn it.
const settings = (await does(admin, 'find', { kind: 'setting', fields: ['name'], limit: 1_000 })).rows as { id: string; name: string }[], setting = (name: string) => settings.find((one) => one.name === name)!.id
await does(admin, 'change', { changes: [{ kind: 'setting', id: setting('mailings.tests'), set: { value: ['test@scope.example.test'] } }] })
await does(admin, 'mailings.turn', { to: 'on' })

// Who is on the lists, and what they have said: of ten six agreed, one took it back, one has no address and one is stopped by a colleague.
const lists = (await does(seller, 'find', { kind: 'list', fields: ['name'], order: ['name'], limit: 20 })).rows as { id: string; name: string }[], list = (name: string) => lists.find((one) => one.name.startsWith(name))!.id
const people = (await does(seller, 'audience', { list: list('Nyhetsbrev') })).people as { id: string; email: string }[]
const says = (one: { id: string; email: string }, yes: boolean, happened: string, source: string) => does(seller, 'consent.record', { person: one.id, email: one.email, about: 'newsletters', yes, source, happened })
await Promise.all(people.map(async (one, i) => {
  if (i % 10 < 7) await says(one, true, ago(300 - i), 'Signed up at the breakfast in Umeå')
  if (i % 10 === 6) await says(one, false, ago(40), 'Wrote that it is too much')
  if (i % 10 < 3) await does(seller, 'consent.record', { person: one.id, email: one.email, about: 'measuring', yes: true, source: 'Signed up at the breakfast in Umeå', happened: ago(300 - i) })
}))
await changes(people.filter((_, i) => i % 10 === 8).map(({ id }) => ({ kind: 'person', id, set: { email: null } })))
await changes(people.filter((_, i) => i % 20 === 9).map(({ id }) => ({ kind: 'person', id, set: { blocked_at: ago(20), blocked_why: 'Asked Kerstin at the fair' } })))

// A design, and what is written in it.
let n = 0
const id = () => `p${++n}`, run = (text: string, link?: string) => ({ t: 'text', text, marks: { bold: false, italic: false, ...(link && { link }) } })
const section = (parts: object[], more = {}) => ({ id: id(), cols: [{ id: id(), share: 1, parts }], ...more })
const text = (...lines: string[]) => ({ id: id(), type: 'text', text: lines.map((line) => ({ list: false, inline: [run(line)] })) })
const hello = () => ({ id: id(), type: 'text', text: [{ list: false, inline: [run('Hi '), { t: 'field', field: 'firstName', fallback: 'there', marks: { bold: false, italic: false } }, run(',')] }] })
const heading = (words: string) => ({ id: id(), type: 'heading', level: 1, text: [run(words)] })
const button = (label: string, link?: string) => ({ id: id(), type: 'button', label, ...(link && { link }) })
const brand = (await does(seller, 'find', { kind: 'brand', fields: ['kit'], limit: 1 })).rows[0]
await changes([{ kind: 'brand', id: brand.id, set: { kit: { name: 'Aspvik', colors: { ink: '#18191d', paper: '#ffffff', accent: '#6f66f1', button: '#4549e8', accent2: '#93d2fb' }, headFont: 'helvetica', textFont: 'helvetica', logo: null, sender: 'Aspvik AB, Storgatan 1, 903 25 Umeå', why: 'You get this because you signed up for our newsletter.', unsub: 'Unsubscribe', prefs: 'Choose what you get', preferencesUrl: 'https://example.com', social: {} } } }])
const design = crypto.randomUUID(), footer = { id: 'footer', bg: '#eff1f8', pt: 20, pb: 28, cols: [{ id: 'footer-col', share: 1, parts: [{ id: 'footer-text', type: 'footer', align: 'left', size: 12 }] }] }
const header = { id: 'header', bg: '@ink', pt: 20, pb: 20, cols: [{ id: 'header-col', share: 1, parts: [{ id: 'header-logo', type: 'logo', size: 22, align: 'left', tone: 'light' }] }] }
await changes([make('design', { name: 'Newsletter', content: { page: { outer: '#eff1f8', width: 600, btnBg: '@button', btnColor: '#ffffff', btnRadius: 8 }, header, footer, starter: [section([{ id: 'starter-heading', type: 'heading', level: 1, text: [] }, { id: 'starter-text', type: 'text', text: [] }])] } }, design)])
const mail = (subject: string, preheader: string, sections: object[]) => ({ subject, preheader, sections })
const draft = (name: string, set: object, content: object, key = crypto.randomUUID()) => ({ key, change: make('draft', { name, content, design, ...set }, key) })

const went: [string, number, string, string][] = [
  ['The network after summer', 118, 'What we changed in four plants', 'Nyhetsbrev'], ['Breakfast in Umeå in September', 104, 'Coffee, cinnamon buns and segmentation', 'Inbjudan'], ['October news', 72, 'Two new colleagues and one old switch', 'Nyhetsbrev'], ['November news', 41, 'What an ice storm teaches about redundancy', 'Nyhetsbrev'],
  ['Consultants free in January', 26, 'Three network engineers from 11 January', 'Konsulter'], ['Christmas and New Year', 9, 'How to reach us between the holidays', 'Nyhetsbrev'],
]
const gone = went.map(([name, , subject, on]) => draft(name, { list: list(on), ground: on === 'Nyhetsbrev' ? 'newsletter' : 'business' }, mail(subject, 'A few lines from Aspvik', [section([heading(subject), hello(), text('This year we have learnt that most outages begin with something small that somebody had seen before.', 'So we wrote down the ten that we see most often.'), button('Read all ten', 'https://example.com/ten')])])))
const planned = draft('January news', { list: list('Nyhetsbrev'), ground: 'newsletter' }, mail('A quieter network in the new year', 'Five things to do in January', [section([heading('A quieter network'), hello(), text('Five things that take an hour each, and that you will be glad of in March.'), button('See the list', 'https://example.com/five')])]))
const written = [
  draft('On call at weekends', { list: list('Nyhetsbrev'), ground: 'newsletter' }, mail('On site within two hours, also on a Sunday', 'From April we are on call every weekend', [section([heading('On site within two hours, also on a Sunday'), hello(), text('From April we have people on call every weekend. If the network goes down on a Saturday night, somebody is with you before you have found the torch.', 'It costs the same every month, however often you call. Those who are customers already pay nothing until June.'), button('Book a time')])])),
  draft('Breakfast in Luleå', { list: list('Inbjudan') }, mail('', '', [section([heading('Breakfast in Luleå'), text('4 February, 8 to 10.')])])),
  draft('Half an idea', { design: null }, mail('', '', [])),
]
await changes([...gone, planned, ...written].map((one) => one.change))

// A seller writes mailings, and only an owner may send one to customers before somebody has given a seller that right.
const goes = async (key: string, at?: string) => {
  const look = await does(admin, 'mailing.look', { draft: key, ...(at && { at }) })
  if (look.stops.length || !look.gets) throw new Error(`It cannot go: ${JSON.stringify({ stops: look.stops, gets: look.gets, refused: look.refused })}`)
  return (await does(admin, 'mailing.write', { draft: key, from: look.senders[0].address, seen: look.seen, ...(at && { at }) })).mailing as string
}
const kept = new Database(process.env.SCOPE_DATABASE!)
kept.run('PRAGMA busy_timeout = 5000')
const state = (mailing: string) => (kept.query('SELECT x.gone, (SELECT count(*) FROM job j WHERE j.record = m.id AND j.due IS NOT NULL) AS left FROM mailing_all m JOIN record r ON r.id = m.id LEFT JOIN mailing_result x ON x.id = m.id WHERE r.uid = ?').get(mailing) ?? {}) as { gone?: number; left?: number }
const mailings: string[] = []
for (const one of gone) mailings.push(await goes(one.key))
await Promise.all(mailings.map(async (mailing, i) => {
  const since = Date.now()
  while (state(mailing).left) { if (Date.now() - since > 40_000) throw new Error(`${went[i]![0]} has not left: ${JSON.stringify(state(mailing))}`); await Bun.sleep(200) }
  // What became of a letter is only told by Amazon, and that it was long ago by nobody. So both are written where they are kept.
  const all = state(mailing).gone!, bounced = i % 3, measured = Math.round(all / 3), clicked = Math.round(measured / 3)
  kept.run('UPDATE mailing_all SET goes_at = ? WHERE id = (SELECT id FROM record WHERE uid = ?)', [ago(went[i]![1]).replace('Z', '000Z'), mailing])
  kept.run('UPDATE mailing_result SET delivered = ?, bounced = ?, complained = ?, "left" = ?, measured = ?, opened = ?, clicked = ?, links = ? WHERE id = (SELECT id FROM record WHERE uid = ?)', [all - bounced, bounced, i === 1 ? 1 : 0, i % 4, measured, Math.round(measured * 0.7), clicked, JSON.stringify([{ link: 'https://example.com/ten', people: clicked }]), mailing])
}))
// The first of them is from the program before Scope, which kept what somebody had written and not what anybody got.
const tree = { type: 'doc', content: [{ type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: went[0]![2] }] }, { type: 'paragraph', content: [{ type: 'text', text: 'All of it is in ' }, { type: 'text', text: 'our notes', marks: [{ type: 'link', attrs: { href: 'https://example.com/ten' } }] }, { type: 'text', text: '.' }] }] }
kept.run('UPDATE mailing_all SET content = ?, draft = NULL WHERE id = (SELECT id FROM record WHERE uid = ?)', [JSON.stringify({ body: JSON.stringify(tree) }), mailings[0]!])
await does(seller, 'change', { changes: [{ kind: 'draft', id: gone[0]!.key, trash: true }] })
await goes(planned.key, new Date(Date.now() + 6 * 86_400_000).toISOString())
kept.close()
console.log(`${gone.length} went, one is planned, and ${written.length} are being written`)
