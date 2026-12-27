#!/usr/bin/env bun
// Gives the invented company what its customers need to stand under every heading: a year of invented bookkeeping, a night that reads it, some notes, and a few mails of which somebody knows who wrote them.
//
//     ./start company -- screens/books.ts
import { Database } from 'bun:sqlite'

const server = process.env.SCOPE_SERVER!, control = process.env.CONTROL!, today = new Date()
const signed = async (who: string) => (await fetch(`${control}/in?pass=start-${who}&to=/`, { redirect: 'manual' })).headers.getSetCookie().map((one) => one.split(';')[0]).join('; ')
const [admin, seller] = await Promise.all([signed('admin'), signed('seller')])
const does = async (cookie: string, name: string, input: object) => {
  const answer = await fetch(`${server}/do`, { method: 'POST', headers: { cookie, origin: process.env.SCREENS!, 'content-type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: name, with: input }] }) })
  if (!answer.ok) throw new Error(`${name}: ${await answer.text()}`)
  return ((await answer.json()) as any).answers[0]
}
const day = (months: number, date = 28) => { const it = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - months, date)); return it.toISOString().slice(0, 10) }
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

const companies = (await does(seller, 'find', { kind: 'company', fields: ['name'], where: { field: 'customer', is: 'current' }, order: ['name'], limit: 60 })).rows as { id: string; name: string }[]
const NAMES = ['Elin Sand', 'Tove Ros', 'Nils Falk', 'Vera Ahl', 'Olle Dahl', 'Leila Haddad', 'Jonas Berg', 'Mira Holm', 'Ida Mark', 'Sam Öst', 'Dan Lund', 'Hugo Palm', 'Yrsa Blom', 'Klas Vik']
const SAID = ['Could you be there at weekends too?', 'New head of IT from October', 'Wants a call in January', 'One invoice for each site, please', 'Sent two profiles, free in February', 'The contract runs until the summer', 'Two more sites after New Year?', 'Compared two levels of support', 'Visited the new hall', 'Four plants, one network', 'Asked about cameras at the gate', 'Lunch at the saw mill']
/** How long since its last invoice each has: of every ten some go on, one may have ended, one has nobody there now, and some have never had anybody. */
const silent = (i: number) => [0, 0, 2, 0, 7, 99, 0, 99, 0, 99][i % 10]!

const invoices = companies.flatMap((_, i) => Array.from({ length: 12 }, (_, m) => m).filter((m) => m >= silent(i) && (m > 0 || today.getUTCDate() > 27) && !(m === 5 && i % 3 === 0)).flatMap((m) => Array.from({ length: 1 + (i % 4 === 0 ? 2 : i % 2) }, (_, who) => {
  const quantity = 100, price = 90_000 + ((i * 37 + who * 53 + m * 11) % 60) * 1_000
  return {
    'invoice-date': day(m), 'due-date': day(m - 1), amount: quantity * price, remaining: 0, status: 'PAID', currency: 'SEK', 'currency-rate': 1, certified: true, disabled: false, 'client-ref': { id: 100 + i },
    rows: { rows: [{ quantity, price, product: { id: 1 }, description: `Hours - ${NAMES[(i * 3 + who) % NAMES.length]}`, period: { 'start-date': day(m, 1), 'end-date': day(m) } }] },
  }
})))
await fetch(`${control}/kleer`, { method: 'POST', body: JSON.stringify({ company: '4711', key: 'kleer-key', clients: companies.map(({ name }, i) => ({ id: 100 + i, name, orgno: '' })), products: [{ id: 1, name: 'Hours' }], users: [], dimensions: [], entries: [], invoices }) })
const names = (await does(admin, 'find', { kind: 'setting', fields: ['name'], where: { field: 'name', is: 'kleer.names' } })).rows[0]
if (names) await does(admin, 'change', { changes: [{ kind: 'setting', id: names.id, set: { value: { products: { Hours: 'consulting' }, endings: ['ab', 'aktiebolag'] } } }] })
await does(admin, 'kleer.night', {})

const notes = companies.map((one, i) => ({ note: crypto.randomUUID(), about: one.id, body: SAID[i % SAID.length]!, happened: ago([2, 5, 20, 90, 120, 200, 9, 400, 70, 33][i % 10]!) }))
// What was there before is older than these.
const before = (await does(seller, 'find', { kind: 'note', fields: ['at'], where: { field: 'at', from: day(3, 1) }, limit: 2_000 })).rows as { id: string }[]
for (let n = 0; n < before.length; n += 200) await does(seller, 'change', { changes: before.slice(n, n + 200).map(({ id }, i) => ({ kind: 'note', id, set: { happened: ago(420 + ((n + i) % 300)) } })) })
// As at a real company some have nothing noted at all, some notes are of no kind, and somebody works nowhere.
const bare = notes.filter((_, i) => i % 10 === 7 || i % 10 === 5)
for (const { about } of bare) { const all = (await does(seller, 'find', { kind: 'note', fields: [], where: { field: 'about', is: about }, limit: 200 })).rows as { id: string }[]; if (all.length) await does(seller, 'change', { changes: all.map(({ id }) => ({ kind: 'note', id, trash: true })) }) }
notes.splice(0, notes.length, ...notes.filter((one) => !bare.includes(one)))
await does(seller, 'change', { changes: notes.flatMap(({ note, about, body, happened }) => [{ kind: 'note', id: note, make: true, set: { body, happened } }, { kind: 'about', id: crypto.randomUUID(), make: true, set: { item: note, target: about } }]) })
// The system before this one logged its own changes as notes, later than most of what people said, and its letters begin with who wrote to whom.
const LOGGED = ['Deal history', 'Updated in Accounts after the first sync', 'Contact-create', 'Lifecycle stage history', 'Owner history'], logged = companies.flatMap((one, i) => Array.from({ length: i % 3 ? 4 + (i % 5) * 9 : 0 }, (_, n) => ({ note: crypto.randomUUID(), about: one.id, body: `${LOGGED[(i + n) % LOGGED.length]}\n\nstage: ${n} to ${n + 1}`, happened: ago(1 + n * 6 + (i % 7)) })))
const letters = companies.filter((_, i) => i % 6 === 2).map((one) => ({ note: crypto.randomUUID(), about: one.id, heading: 'Email: Two more sites', sort: 'email', body: '**Subject:** Two more sites\\\n**From:** Nora Nykund \\<nora@example.test\\>\\\n**To:** seller@scope.example.test\n\nCould you be there in January? It is the same work as last time.', happened: ago(130) }))
const imported = [...logged, ...letters]
for (let n = 0; n < imported.length; n += 90) await does(seller, 'change', { changes: imported.slice(n, n + 90).map(({ note, about, ...set }) => ({ kind: 'note', id: note, make: true, set })) })
// Only the program that reads mail says who wrote to whom, and only an import where something came from, so here that is written where they keep it.
const kept = new Database(process.env.SCOPE_DATABASE!)
kept.run('PRAGMA busy_timeout = 5000')
for (const [i, { note, about }] of notes.entries()) {
  if (i % 8 > 1) continue
  const who = kept.query(`SELECT p.email FROM person p JOIN record r ON r.id = p.company WHERE r.uid = ? AND p.email IS NOT NULL LIMIT 1`).get(about) as { email: string } | null
  kept.run(`UPDATE note_all SET sort = 'email' WHERE id = (SELECT id FROM record WHERE uid = ?)`, [note])
  kept.run(`INSERT OR REPLACE INTO note_mail (id, sender, direction) VALUES ((SELECT id FROM record WHERE uid = ?), ?, ?)`, [note, i % 8 ? 'seller@scope.example.test' : (who?.email ?? 'somebody@example.test'), i % 8 ? 'sent' : 'received'])
}
kept.transaction(() => { for (const { note } of imported) kept.run(`UPDATE note_all SET origin = id WHERE id = (SELECT id FROM record WHERE uid = ?)`, [note]) })()
kept.close()
// Linked after that, so that the rule which keeps the last day in touch knows what they are.
for (let n = 0; n < imported.length; n += 180) await does(seller, 'change', { changes: imported.slice(n, n + 180).map(({ note, about }) => ({ kind: 'about', id: crypto.randomUUID(), make: true, set: { item: note, target: about } })) })
const stands = (await does(seller, 'customers.standing', {})).customers as { stands: string }[]
console.log(Object.entries(Object.groupBy(stands, (one) => one.stands)).map(([name, all]) => `${name} ${all!.length}`).join(', '))
