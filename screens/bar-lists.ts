#!/usr/bin/env bun
// SCREENS_TRIAL=1 ./start company -- screens/bar-lists.ts
// The server supplies the bars. The real Blood renderer gives each press its address. Ask find for the rows at those addresses.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { colleague, starts } from './stage.ts'

if (process.env.SCREENS_TRIAL !== '1') throw Error('Run in a fresh invented company with SCREENS_TRIAL=1')
const browser = await starts()
const mine = await colleague(browser)
const company = process.env.SCOPE_SERVER!
const prefix = '.look/bar-lists-' + process.pid
type Field = { type: string, name: string, links?: string }
type Kind = { name: string, fields: Field[] }
type Ask = { kind: string, by: string, per?: string, where?: object }
type Group = { key: any, count: number }
type Step = { do: string, with: object }
const ask = async (steps: Step[]): Promise<any[]> => {
  const request = await mine.request.post(company + '/do', { headers: { origin: process.env.SCREENS! }, data: { id: crypto.randomUUID(), steps } })
  const reply = await request.json()
  await request.dispose()
  if (!request.ok()) throw Error(JSON.stringify(reply) + ' ' + JSON.stringify(steps[0]))
  return reply.answers
}
const all = async (steps: Step[]) => {
  const answers: any[] = []
  for (let i = 0; i < steps.length; i += 25) answers.push(...await ask(steps.slice(i, i + 25)))
  return answers
}
const total = (a: Ask) => ({ do: 'total', with: a })
const eligible = (f: Field) => !['id', 'data', 'secret', 'any', 'links'].includes(f.type)
const value = (key: any) => key?.id ?? key
const tests = (field: string, type: string, groups: Group[]) => {
  const conditions: object[] = [{ empty: true }, { empty: false }]
  const keys = groups.filter(g => g.key != null).map(g => value(g.key))
  if (!keys.length) return conditions.map(t => ({ field, ...t }))
  const first = keys.find(v => v === 'Cisco') ?? keys[0]
  if (type !== 'time') conditions.push({ is: first }, { not: first }, { is: keys.slice(0, 2) })
  if (['money', 'number', 'date', 'time'].includes(type)) {
    const end = keys.at(-1)
    conditions.push({ from: first }, { before: end })
    if (type !== 'time') conditions.push({ to: end })
    if (type === 'date' || type === 'time') {
      for (const [from, before] of [['today', 'today+1d'], ['week', 'week+1w'], ['week-1w', 'week'], ['today-29d', 'today+1d'], ['month', 'month+1m'], ['quarter', 'quarter+3m'], ['year', 'year+1y']]) conditions.push({ from, before })
    }
  }
  if (['text', 'prose', 'email', 'phone', 'web', 'choices', 'emails', 'phones', 'money'].includes(type)) conditions.push({ has: first.currency ?? first })
  return conditions.map(t => ({ field, ...t }))
}

try {
  const kinds: Kind[] = (await ask([{ do: 'kinds', with: {} }]))[0].kinds
  const made = ['Both', 'Only Juniper', 'Only Cisco'].map((name, i) => ({ kind: 'company', id: crypto.randomUUID(), make: true, set: { name, technologies: i === 0 ? ['Cisco', 'Juniper'] : i === 1 ? ['Juniper'] : ['Cisco'] } }))
  const people = made.map(({ id, set }) => ({
    kind: 'person', id: crypto.randomUUID(), make: true, set: {
      given: set.name, company: id, skills: set.technologies,
      more_emails: set.technologies.map(name => name.toLowerCase() + '@example.test'),
      more_phones: set.technologies.map(name => name === 'Cisco' ? '+46701112233' : '+46702223344')
    }
  }))
  await ask([{ do: 'change', with: { changes: [...made, ...people] } }])
  const fields: { ask: Ask, holds: string }[] = []
  const add = (kind: string, by: string, holds: string) => fields.push({ ask: { kind, by, ...(['date', 'time'].includes(holds) ? { per: 'month' } : {}) }, holds })
  for (const k of kinds) for (const f of k.fields.filter(eligible)) add(k.name, f.name, f.type)
  // Include groups reached through a link as well as each field on its own kind.
  for (const f of kinds.find(k => k.name === 'company')!.fields.filter(eligible)) add('person', 'company.' + f.name, f.type)
  const plain = await all(fields.map(f => total(f.ask)))
  const filtered = fields.flatMap((f, i) => tests(f.ask.by, f.holds, plain[i].groups).map(where => ({ ...f, ask: { ...f.ask, where } })))
  console.log(fields.length, 'fields,', filtered.length, 'filtered charts')
  const answers = await all(filtered.map(f => total(f.ask)))
  const now = Date.parse(new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Stockholm' }).replace(' ', 'T') + 'Z')
  const charts = [...fields, ...filtered].map((f, i) => {
    const groups: Group[] = (i < fields.length ? plain[i] : answers[i - fields.length]).groups
    // Include a missing value and both ends of a range. Check all groups of fields that hold several values.
    const sample = ['choices', 'emails', 'phones'].includes(f.holds) ? groups : groups.filter((g, j) => g.key == null || j === 0 || j === groups.length - 1 || j === 1)
    return { ...f, now, groups: { groups: sample } }
  })
  mkdirSync('.look', { recursive: true })
  writeFileSync(prefix + '.json', JSON.stringify(charts))
  await Bun.$`SCOPE_BAR_TRIAL=${prefix} screens/try page/bar_lists_tests.blood`
  const lines = readFileSync(prefix + '.txt', 'utf8').trim().split('\n')
  if (lines.length !== charts.reduce((n, c) => n + c.groups.groups.length, 0)) throw Error('A bar has no address')
  const finds = lines.map(line => {
    const url = new URL(line.split(' ')[1]!, company)
    if (url.searchParams.get('view') !== 'all') throw Error(line)
    const page = url.pathname.slice(1)
    const kind = page === 'people' ? 'person' : page === 'customers' ? 'company' : page
    return { do: 'find', with: { kind, where: { all: JSON.parse(url.searchParams.get('only')!) }, fields: [], limit: 2000 } }
  })
  const lists = await all(finds)
  const wrong = lines.flatMap((line, i) => Number(line.split(' ')[0]) === lists[i].rows.length ? [] : ['found ' + lists[i].rows.length + ' instead of ' + line])
  if (wrong.length) throw Error(wrong.length + ' wrong counts\n' + wrong.slice(0, 10).map(decodeURIComponent).join('\n'))
  console.log(lines.length, 'presses, all list counts match')
} finally {
  for (const end of ['.json', '.txt']) rmSync(prefix + end, { force: true })
  await browser.close()
}
