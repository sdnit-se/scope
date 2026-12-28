#!/usr/bin/env bun
// Writes down what the real server says of the invented company, for the hand that presses at random (`hand.blood`): its kinds, some records of each that belong together, and the
// answers to all that the pages ask besides. What the hand asked for and nobody had written down stands in `asks.jsonl` (`hand --lacks`), and is asked here.
//
//     SCREENS_TRIAL=1 ./start company -- bash -c 'bun screens/books.ts && bun screens/letters.ts && bun screens/hand/take.ts'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const server = process.env.SCOPE_SERVER!, control = process.env.CONTROL!, here = import.meta.dir
const signed = async (who: string) => (await fetch(`${control}/in?pass=start-${who}&to=/`, { redirect: 'manual' })).headers.getSetCookie().map((one) => one.split(';')[0]).join('; ')
type Row = Record<string, unknown> & { id: string }
const does = async (cookie: string, name: string, input: object) => {
  const got = await fetch(`${server}/do`, { method: 'POST', headers: { cookie, origin: process.env.SCREENS ?? server, 'content-type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: name, with: input }] }) })
  return got.ok ? ((await got.json()) as { answers: unknown[] }).answers[0] : undefined
}
const MANY = 14, people: Record<string, unknown> = {}, rows: Record<string, Row[]> = {}
const asks = existsSync(`${here}/asks.jsonl`) ? readFileSync(`${here}/asks.jsonl`, 'utf8').trim().split('\n').filter(Boolean).map((one) => JSON.parse(one) as { as: string; do: string; with: object }) : []
// The administrator sees most, so the records are as they stand for them, and each of the others gets the kinds and fields that are theirs.
for (const who of ['admin', 'seller', 'recruiter']) {
  const cookie = await signed(who), answers: Record<string, unknown> = {}
  const kinds = (await does(cookie, 'kinds', { merge: true })) as { kinds: { name: string; fields: { name: string; type: string }[] }[] } | undefined
  if (!kinds) { console.log(`nobody comes in as ${who}`); continue }
  if (who === 'admin') {
    const all: Record<string, Row[]> = {}
    for (const { name, fields } of kinds.kinds) for (const trashed of [false, true]) {
      const got = (await does(cookie, 'find', { kind: name, fields: fields.filter(({ type }) => type !== 'secret').map(({ name }) => name), limit: 300, trashed })) as { rows: Row[] } | undefined
      if (got?.rows.length) all[trashed ? `${name} trashed` : name] = got.rows
    }
    const kept = new Set<string>(), ids = (row: Row) => [...JSON.stringify(row).matchAll(/"id":"([0-9a-f-]{36})"/g)].map((one) => one[1]!).filter((id) => id !== row.id)
    const keeps = (kind: string) => {
      const some = [...(all[kind] ?? [])].map((row) => ({ row, near: ids(row).filter((id) => kept.has(id)).length })).sort((a, b) => b.near - a.near).slice(0, kind === 'setting' || kind === 'role' ? 400 : kind === 'field' ? 60 : MANY).map(({ row }) => row)
      if (some.length) rows[kind] = some
      for (const row of some) kept.add(row.id)
    }
    // Those that much hangs on first, so that the others find what they are about.
    for (const kind of [...new Set(['company', 'person', 'deal', 'opening', 'application', 'assignment', 'note', ...Object.keys(all)])]) keeps(kind)
  }
  for (const one of ['me', 'screens.sends', 'house', 'roles', 'profile', 'customers.standing', 'jobs', 'production.look', 'mailings.standing', 'reply.senders', 'mail.tracking', 'prepared']) { const got = await does(cookie, one, {}); if (got !== undefined) answers[`${one} {}`] = got }
  for (const one of asks) if (one.as === who) { const got = await does(cookie, one.do, one.with); if (got !== undefined) answers[`${one.do} ${JSON.stringify(one.with)}`] = got }
  people[who] = { kinds, answers }
  console.log(`${who}: ${kinds.kinds.length} kinds, ${Object.keys(answers).length} answers`)
}
// What only the server reads goes, and what looks like a key has another name, though all of it is invented: hashes of addresses, and what a mail server knows a letter by.
const names = new Map<string, string>(), plain = (text: string) => text.replace(/\b[0-9a-f]{40,}\b|\b0110[0-9a-z-]{30,}|AKIA\w+/g, (one) => { if (!names.has(one)) names.set(one, `made-up-${names.size + 1}`); return names.get(one)! })
const said = plain(JSON.stringify({ now: Date.now(), people, rows }, (key, value) => (['formula', 'called', 'open', 'guarded', 'description', 'icon', 'logo_of'].includes(key) && typeof value === 'string' ? undefined : value)))
writeFileSync(`${here}/company.json`, said + '\n')
console.log(`${Object.entries(rows).map(([kind, some]) => `${kind} ${some.length}`).join(', ')}`)
