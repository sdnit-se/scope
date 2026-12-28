#!/usr/bin/env bun
// What takes more room than it should, on every page: `screens/play --built --wraps [ONLY]`. Some five minutes for 390, 950 and 1440 pixels in both languages; `WIDTHS=950 LANGS=en` is less.
//
// `line` takes more than one line, `rows` is a bar whose things stand in several rows, `high` a row above its measure, `button` one with words that stands more than twice, `cut` a name of which
// fewer than five letters are left, `over` a list that goes past the edge of its page, `crooked` a word in a menu that begins further in or out than the others, and `long` a text of ours of more than five words. A note, a mail and a question that are open may be long.
//
// What is left stands in `wraps.txt`, a line for each cause with the pages that show it. More than that falls, and what is gone is taken out there, so it only becomes less. Each finding is in
// `.look/wraps.tsv`, and a picture of each page in `.look/wraps/`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { at, colleague, pictures, starts, type Page } from './stage.ts'

const only = process.argv[3] ? new RegExp(process.argv[3]) : undefined, widths = (process.env.WIDTHS ?? '390,950,1440').split(',').map(Number), langs = (process.env.LANGS ?? 'en,sv').split(','), began = Date.now()
const to = `${pictures}/wraps`; mkdirSync(to, { recursive: true })
const browser = await starts(), admin = await colleague(browser, { as: 'admin' })
const does = async (name: string, input: object) => { const r = await admin.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } }); return r.ok() ? ((await r.json()) as any).answers[0] : { rows: [] } }
const some = async (kind: string, more: object = {}) => ((await does('find', { kind, fields: [], limit: 5, ...more })).rows ?? []) as any[]
const [person, company, customer, deal, task, note, mail, job, application, assignment, member, mailing] = (await Promise.all([some('person'), some('company'), some('company', { where: { field: 'customer', is: 'current' } }), some('deal'), some('task'), some('note'), some('note', { where: { field: 'sort', is: 'email' } }), some('opening'), some('application'), some('assignment'), some('member'), some('mailing')])).map((rows) => rows[0]?.id ?? 'none') as [string, string, string, string, string, string, string, string, string, string, string, string]
const files = async () => (await does('find', { kind: 'file', fields: ['name'], limit: 50 })).rows as { id: string; name?: string }[]
if (!(await files()).length) {
  const page = await admin.newPage(); await page.setViewportSize({ width: 320, height: 200 }); await page.setContent('<body style="margin:0;background:#36c;font:40px sans-serif;color:#fff;padding:40px">Rack 4</body>')
  const sample = async (name: string) => Buffer.from(await Bun.file(`${import.meta.dir}/samples/${name}`).bytes()), on = await some('company', { limit: 5 }) as { id: string }[]
  for (const [n, [name, data]] of ([['Rack 4.png', await page.screenshot()], ['Offer.docx', await sample('view.docx')], ['Hours.xlsx', await sample('view.xlsx')], ['Contacts.csv', Buffer.from('Name,Number\nIda,1\n'.repeat(400))], ['Agreement.pdf', await page.pdf({ width: '400px', height: '300px' })]] as [string, Buffer][]).entries()) {
    const id = crypto.randomUUID(); await does('change', { changes: [{ kind: 'file', id, make: true, set: { name } }] })
    await admin.request.post(`${at}/file/${id}/0`, { data }); await does('file.done', { id, on: on[n]!.id, size: data.length, picture: false })
  }
  await page.close()
}
const lying = await files(), file = (end: string) => lying.find((f) => f.name?.endsWith(end))?.id

/** A company whose history has letters in it, since those are what takes the most room. */
const talked = (await does('find', { kind: 'about', fields: ['item', 'target'], where: { field: 'item', is: mail }, limit: 5 })).rows?.map((one: any) => one.target).find((one: any) => one?.kind === 'company')?.id ?? customer

type Ctx = { page: Page; touch: boolean; sv: boolean }
const press = (c: Ctx, what: any) => c.touch ? what.tap() : what.click(), row = (c: Ctx, n = 0) => c.page.locator('main [role=row][tabindex]').nth(n)
const button = (c: Ctx, name: string | RegExp) => c.page.getByRole('button', { name }).filter({ visible: true }).first()
const finds = async (c: Ctx, words: string) => { await press(c, c.page.locator('nav button, nav a').filter({ hasText: /^(Search|Sök)/ }).filter({ visible: true }).first()); await c.page.waitForTimeout(300); await c.page.keyboard.type(words) }
const dots = async (c: Ctx) => { for (const one of await c.page.getByRole('button', { name: /^(More|Actions|Mer|Åtgärder|Fler)/ }).all()) if (await one.isVisible() && (await one.boundingBox())!.y < 130) return press(c, one) }
const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString(), uid = (n: number) => `7e000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const box = { id: uid(900), name: 'Info', address: 'info@example.test' }, ours = { id: uid(700), name: 'Sigge Säljare' }
const talks = [['Kim Lund', 'kim@norrsken.test', 'A quote for the new office', 'Could you be there at weekends too?', 'needs_reply', 2], ['Sara Holm', 'sara@stenvik.test', 'Fibre to the second building', 'We have room in the rack.', 'needs_reply', 5]] as const
/** The invented company has no shared inbox, so what it would answer is put in on the way. */
const inbox = async (c: Ctx) => {
  await c.page.route('**/do', async (route) => {
    const { steps } = route.request().postDataJSON() as { steps: { do: string; with: any }[] }, answer = await route.fetch().catch(() => undefined); if (!answer) return
    const said = await answer.json().catch(() => undefined); if (!said?.answers) return route.fulfill({ response: answer })
    steps.forEach((one, i) => { const kind = one.with?.kind, which = JSON.stringify(one.with).match(/7e000000-0000-4000-8000-0000000000(\d\d)/)?.[1], n = Number(which ?? 1), [who, address, subject, words] = talks[n - 1] ?? talks[0]
      const rows = talks.map(([who, address, subject, words, state, h], n) => ({ id: uid(n + 1), mailbox: { id: box.id, name: box.name }, who, address, subject, words, state, latest: ago(h), about: null, owner: n ? ours : null }))
      if (one.do === 'screens.sends') said.answers[i].sends = true
      if (one.do === 'reply.senders') said.answers[i].senders = [{ name: 'Alma Admin', address: 'alma@example.test', own: true }]
      if (kind === 'mailbox') said.answers[i].rows = [box]
      if (one.do === 'find' && kind === 'thread') said.answers[i].rows = which ? rows.filter((t) => t.id === uid(n)) : rows
      if (one.do === 'find' && kind === 'message' && which) said.answers[i].rows = [[2, `Thank you for the visit last week. We would like a quote for the network in the new office: 40 desks, two meeting rooms and a store.\n\n${words}`], [50, 'Can somebody come and look at our network?']].map(([h, body], k) => ({ id: uid(100 * (k + 1) + n), thread: { id: uid(n) }, at: ago(h as number), direction: 'in', sender: address, sender_name: who, subject, automatic: false, body, ...(k ? {} : { quoted: 'On Monday you wrote:\n> We will be there at ten.' }) }))
      if (one.do === 'find' && kind === 'reply' && which) said.answers[i].rows = [{ id: uid(300 + n), thread: { id: uid(n) }, state: 'sent', recipient: address, sender: box.address, sender_name: ours.name, body: 'We will be there on Thursday at ten.', made_at: ago(48), handed_at: ago(48), made_by: ours }] })
    await route.fulfill({ status: answer.status(), json: said }).catch(() => {})
  }); await c.page.reload(); await c.page.waitForFunction(() => 'taken' in document.documentElement.dataset, undefined, { timeout: 25_000 }); await c.page.locator('.today-row').first().waitFor({ timeout: 20_000 }); await c.page.waitForTimeout(300)
}

/** Name, address, what is pressed first, and what may be long there. */
type State = [string, string, ((c: Ctx) => Promise<unknown>)?, { reads?: true; out?: true; as?: 'seller' }?]
const tabs = (kind: string, id: string, name: string, sides: string[]): State[] => sides.map((side) => [`${name}-${side}`, `/${kind}/${id}?view=all&side=${side}`])
const states: State[] = [
  ['today', '/today', undefined, { as: 'seller' }], ['companies', '/customers'], ['companies-all', '/customers?view=all'], ['companies-prospects', '/customers?view=prospects'], ['people', '/people?view=all'], ['deals', '/deal'], ['deals-all', '/deal?view=all'], ['deals-board', '/deal?looks=board'], ['deals-calendar', '/deal?looks=calendar'], ['tasks', '/task?view=all'], ['notes', '/note'], ['figures', '/figures'],
  ['company', `/customers/${talked}?view=all`], ['company-active', `/customers/${talked}`], ['company-full', `/customers/${talked}?full=yes`], ...tabs('customers', talked, 'company', ['details', 'people', 'deals', 'relations']), ['person', `/people/${person}`], ['person-full', `/people/${person}?full=yes`], ...tabs('people', person, 'person', ['details']), ['deal', `/deal/${deal}?view=all`], ['deal-full', `/deal/${deal}?view=all&full=yes`], ...tabs('deal', deal, 'deal', ['details']),
  ['task', `/task/${task}?view=all`, undefined, { reads: true }], ['task-full', `/task/${task}?view=all&full=yes`, undefined, { reads: true }], ['note', `/note/${note}?view=all`, undefined, { reads: true }], ['note-full', `/note/${note}?view=all&full=yes`, undefined, { reads: true }], ['mail', `/note/${mail}?view=all`, undefined, { reads: true }],
  ['inbox', '/today?tray=team', inbox], ['inbox-open', '/today?tray=team', async (c) => { await inbox(c); await press(c, c.page.locator('.today-row').first()) }, { reads: true }],
  ['jobs', '/application?view=jobs'], ['applications', '/application'], ['application', `/application/${application}?view=all`], ['application-full', `/application/${application}?view=all&full=yes`], ['job', `/opening/${job}`], ['job-full', `/opening/${job}?full=yes`], ['pool', '/application?view=pool'], ['closed', '/application?view=closed'],
  ['mailings', '/mailings'], ...(mailing === 'none' ? [] : [['mailing', `/mailings/${mailing}`] as State]), ['lists', '/lists'], ['designs', '/designs'], ['brand', '/designs?show=brand'], ['designer', '/designer/5e000000-0000-4000-8000-000000000002'],
  ['import', '/import'], ['import-company', '/import/company'], ['import-mapped', '/import/company', async (c) => { const [picks] = await Promise.all([c.page.waitForEvent('filechooser'), press(c, button(c, /^(Choose a file|Välj en fil)/))]); await picks.setFiles({ name: 'companies.csv', mimeType: 'text/csv', buffer: Buffer.from('Name,Domain,City,Phone,Segment\nSjöbo Kraft AB,sjobokraft.test,Sjöbo,040-123 45,Energy\nNorrsken Energi AB,norrsken.test,Umeå,090-1,Energy\n') }) }],
  ['consultants', '/assignment'], ['until', '/assignment?view=until'], ['consultant', `/assignment/${assignment}?view=all`], ['files', '/files'], ...(['.png', '.pdf', '.docx', '.xlsx', '.csv'] as const).map((end): State => [`file${end}`, `/files/${file(end)}`, undefined, { reads: true }]),
  ['views', '/view'], ['doubles', '/doubles'], ['doubles-company', '/doubles/company'], ['doubles-merge', `/doubles/company?ids=${company},${customer}`], ['trash', '/trash'], ['trash-open', '/note?trashed=yes', async (c) => press(c, row(c).locator('a').first()), { reads: true }], ['everything', `/everything/${person}`],
  ['search', '/customers', async (c) => finds(c, '')], ['search-words', '/customers', async (c) => finds(c, 'norr')], ['keys', '/customers', async (c) => c.page.keyboard.press('?')], ['row-menu', '/customers', async (c) => row(c, 1).click({ button: 'right', position: { x: 120, y: 14 } })], ['more-menu', `/deal/${deal}?view=all&full=yes`, dots], ['all-menu', '/customers', async (c) => press(c, c.page.locator('nav button, nav a').filter({ hasText: /^(All|More|Allt|Alla|Mer)$/ }).filter({ visible: true }).first())],
  ['picked', '/customers?view=all', async (c) => { for (const n of [1, 2]) { await row(c, n).focus(); await c.page.keyboard.press('x') } }], ...([['company', '/customers', /^(New company|Nytt företag)/], ['deal', '/deal', /^(New deal|Ny affär)/], ['task', '/task', /^(New task|Ny uppgift)/], ['person', '/people', /^(New person|Ny person)/]] as const).map(([name, where, words]): State => [`new-${name}`, where, async (c) => press(c, button(c, words))]),
  ['a-date', `/customers/${company}?view=all`, async (c) => press(c, c.page.locator('aside').getByRole('button', { name: /^(New task|Ny uppgift)/ }).first())], ['erase', '/note?trashed=yes', async (c) => { await press(c, row(c).locator('a').first()); await c.page.waitForTimeout(700); await press(c, button(c, /^(Erase|Radera)/)) }, { reads: true }], ['undo', `/task/${task}?view=all`, async (c) => press(c, button(c, /^(Done|Reopen|Klar|Öppna igen)/)), { reads: true }],
  ['refused', '/customers', async (c) => { await c.page.route('**/do', (r) => r.abort()); await press(c, button(c, /^(New company|Nytt företag)/)); await c.page.keyboard.type('Sjöbo'); await c.page.keyboard.press('Enter') }],
  ['welcome', '/', undefined, { out: true }], ['welcome-code', '/welcome?step=code', undefined, { out: true }], ['second', '/welcome?step=second', undefined, { out: true }],
  ...['', '/you', '/look', '/mail', '/signing-in', '/company', '/entry', '/connections', '/everything', '/health', '/wrong'].map((one): State => [`settings${one.replace('/', '-')}`, `/settings${one}`]), ...['colleagues', 'roles', 'kinds', 'keys', 'mailboxes', 'bookkeeping'].map((one): State => [one, `/${one}`]), ['colleague', `/colleagues/${member}`], ['role', '/roles', async (c) => press(c, row(c).locator('a').first())], ['kind', '/kinds', async (c) => press(c, row(c).locator('a').first())],
]

type Found = { what: string; look: string; lines: number; times: number; words: string }
const measure = (page: Page, may: { reads: boolean; touch: boolean }) => page.evaluate(({ reads, touch }) => {
  const popup = [...document.querySelectorAll('[popover]:popover-open, dialog[open]')].at(-1), root = popup ?? document.body, out = new Map<string, Found>()
  type Found = { what: string; look: string; lines: number; times: number; words: string }
  const look = (e: Element | null): string => e ? (e.getAttribute('class')?.split(' ')[0] || look(e.parentElement)) : ''
  const clean = (text: string) => text.replace(/\s+/g, ' ').trim(), many = (words: string) => words.split(' ').filter((word) => /[\p{L}\p{N}]/u.test(word)).length
  const tell = (what: string, e: Element, lines: number, words: string, each = '') => { const key = `${what} ${look(e)} ${each}`, was = out.get(key); if (was) { was.times++; if (lines > was.lines) { was.lines = lines; was.words = words } } else out.set(key, { what, look: look(e), lines, times: 1, words }) }
  const long = 'textarea, [contenteditable], .place, .design-card, .writer-text, .today-mail, .today-signature, .sure, .letter-shell, .letter-paper, .letter-sheet, .letter-plain, .desk-stage, .block-page, .paper, .paper-cell, .design-seen, .file-words, iframe, svg, .only-said, [aria-hidden=true]' + (reads ? ', .prose, .text-read, .lines-of' : '')
  const seen = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) }
  const rows = (all: DOMRect[]) => { let n = 0, below = -Infinity; for (const r of all.filter((r) => r.width > 1 && r.height > 1).sort((a, b) => a.top - b.top)) { if (r.top >= below - r.height * 0.4) { n++; below = r.bottom } else below = Math.max(below, r.bottom) } return n }
  // The letters of a block are all that stand in it and in no other block inside it.
  const blocks = new Map<Element, Range[]>(), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (!node.textContent!.trim()) continue
    let e = node.parentElement!; if (e.closest(long) || !seen(e)) continue
    while (e !== root && getComputedStyle(e).display.startsWith('inline') && !e.matches('button, a.button')) e = e.parentElement!
    const range = document.createRange(); range.selectNodeContents(node); blocks.set(e, [...(blocks.get(e) ?? []), range])
  }
  for (const [e, ranges] of blocks) {
    const inside = e.getBoundingClientRect(), n = rows(ranges.flatMap((r) => [...r.getClientRects()]).filter((r) => r.top < inside.bottom - 2 && r.bottom > inside.top + 2)), words = clean(ranges.map((r) => r.toString()).join(''))
    if (n > 1) tell('line', e, n, words)
    if (many(words) > 5) tell('long', e, many(words), words, words)
  }
  for (const e of root.querySelectorAll('*')) {
    const s = getComputedStyle(e); if (s.display !== 'flex' || s.flexWrap === 'nowrap' || s.flexDirection.startsWith('column') || e.matches('.tiles') || e.closest(long) || !seen(e)) continue
    const n = rows([...e.children].filter(seen).map((c) => c.getBoundingClientRect())); if (n > 1) tell('rows', e, n, clean(e.textContent ?? '').slice(0, 120))
  }
  // A list that goes past the edge of its page, with the columns that it comes with.
  for (const e of root.querySelectorAll('.list')) if (seen(e) && e.scrollWidth > e.clientWidth + 1) tell('over', e, e.scrollWidth - e.clientWidth, clean([...e.querySelectorAll('[role=columnheader]')].map((h) => h.textContent).join(' ')))
  const most = touch ? 40 : 36
  for (const e of root.querySelectorAll('[role=row][tabindex], [role=menuitem], [role=option], [role=tab], button, a.button, li, article, nav a')) {
    if (!seen(e) || e.closest(long) || e.querySelector('article, [role=row], [role=listitem]') || e.matches('article.dash-block:has(figure.chart)') || e.matches('li') && e.closest('article') || e.closest('.card, .dash-block') || e.matches('button') && !e.textContent!.trim()) continue
    const high = Math.round(e.getBoundingClientRect().height); if (high > most + 2) tell('high', e, high, clean(e.getAttribute('aria-label') ?? e.textContent ?? '').slice(0, 120))
  }
  for (const [e, ranges] of blocks) {
    const words = clean(ranges.map((r) => r.toString()).join('')), its = e.closest('[role=tab], .tab, button, a.button, h1, h2, h3, [role=columnheader], [role=menuitem]'); if (!its || words.length < 5) continue
    let clip: Element = e; while (clip !== its && getComputedStyle(clip).overflowX === 'visible') clip = clip.parentElement!
    const there = clip.getBoundingClientRect(), text = ranges[0]!.getBoundingClientRect(), left = Math.floor(words.length * (Math.min(there.right, text.right) - Math.max(there.left, text.left)) / text.width)
    if (getComputedStyle(clip).overflowX !== 'visible' && text.width > there.width + 2 && left < 6) tell('cut', e, Math.max(0, left - 1), words, words)
  }
  // Among those of one look that stand below each other with a sign first, the words of each begin where those of the others do.
  const begins = new Map<Element, [Element, number, string][]>()
  for (const e of root.querySelectorAll('nav a, nav button, aside a, aside button, [popover] a, [popover] button, [role=menuitem]')) {
    const first = e.firstElementChild, words = clean(e.textContent ?? ''); if (!first || !words || !seen(e) || !(first.matches('svg') || first.querySelector(':scope > svg') || first.matches('.level'))) continue
    const range = document.createRange(), text = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, (n) => n.textContent!.trim() && !n.parentElement!.closest('.only-said, .level, svg') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP).nextNode(); if (!text) continue
    range.selectNodeContents(text); const it = range.getBoundingClientRect(), box = e.getBoundingClientRect(); if (it.width < 2 || it.top > first.getBoundingClientRect().bottom) continue
    const around = e.closest('nav, aside, [popover]')!, near = `${Math.round(box.left)} ${look(e)}`
    begins.set(around, [...(begins.get(around) ?? []), [e, it.left - box.left, `${near} ${words}`]])
  }
  for (const all of begins.values()) for (const kind of new Set(all.map(([, , n]) => n.split(' ').slice(0, 2).join(' ')))) {
    const its = all.filter(([, , n]) => n.startsWith(`${kind} `)), usual = its.map(([, x]) => x).sort((a, b) => a - b)[Math.floor(its.length / 2)]!
    for (const [e, x, n] of its) if (Math.abs(x - usual) > 1) tell('crooked', e, Math.round(Math.abs(x - usual)), n.split(' ').slice(2).join(' '))
  }
  const same = new Map<string, Element[]>()
  for (const e of root.querySelectorAll('button:not([role]), a.button, [role=button]')) { const words = clean(e.textContent ?? ''); if (/\p{L}{2}/u.test(words) && seen(e) && !e.closest(long)) same.set(words, [...(same.get(words) ?? []), e]) }
  for (const [words, all] of same) if (all.length > 2) { tell('button', all[0]!, 1, words, words); out.get(`button ${look(all[0]!)} ${words}`)!.times = all.length }
  return { found: [...out.values()], says: [...new Set([...blocks.values()].map((ranges) => clean(ranges.map((r) => r.toString()).join(''))))] }
}, may)

/** Until the program has loaded there stands a first drawing, which looks like the page and is not all of it. */
const taken = () => { const { instantiate } = WebAssembly; WebAssembly.instantiate = (async (...of: [any, any]) => { const its = await instantiate(...of); setTimeout(() => { document.documentElement.dataset.taken = '' }, 150); return its }) as typeof instantiate }

type Line = Found & { page: string; width: number; lang: string }
const lines: Line[] = [], says = new Map<string, Set<string>>(), wrong: string[] = []
const contexts = new Map<string, Awaited<ReturnType<typeof colleague>>>()
for (const as of ['admin', 'seller']) for (const width of widths) for (const lang of langs) contexts.set(`${as} ${width} ${lang}`, await colleague(browser, { as, width, sv: lang === 'sv' }))
const queue = states.filter(([name]) => !only || only.test(name)).flatMap((one) => widths.flatMap((width) => langs.map((lang) => ({ one, width, lang, again: false }))))
let next = 0
await Promise.all(Array.from({ length: Number(process.env.TABS ?? 12) }, async () => { while (next < queue.length) {
  const job = queue[next++]!, { one: [name, address, step, how], width, lang } = job, touch = width < 1000
  const who = how?.out ? await browser.newContext({ viewport: { width, height: 900 }, hasTouch: touch, locale: lang === 'sv' ? 'sv-SE' : 'en-GB' }) : contexts.get(`${how?.as ?? 'admin'} ${width} ${lang}`)!, page = await who.newPage(); page.setDefaultTimeout(9_000); await page.addInitScript(taken)
  try {
    await page.goto(at + address, { timeout: 20_000 })
    await page.waitForFunction(() => { const m = document.querySelector('main') ?? document.body, row = m.querySelector('[role=row][tabindex]'); return 'taken' in document.documentElement.dataset && (m as HTMLElement).innerText.trim() && !/Fetching|Hämtar/.test((m as HTMLElement).innerText) && (!row || [...m.querySelectorAll('[role=row][tabindex]')].some((one) => one.textContent?.trim())) }, undefined, { timeout: 25_000 }).catch(() => { throw new Error('it still waits') })
    await page.waitForTimeout(400); if (step) { await step({ page, touch, sv: lang === 'sv' }); await page.waitForTimeout(700) }
    const got = await measure(page, { reads: !!how?.reads, touch })
    for (const found of got.found) lines.push({ ...found, page: name, width, lang })
    says.set(`${name} ${width} ${lang}`, new Set(got.says))
    if (lang === langs[0]) await page.screenshot({ path: `${to}/${name}-${width}.png` })
  // On a busy machine a page may come too late once.
  } catch (e) { if (!job.again) queue.push({ ...job, again: true }); else wrong.push(`${name} ${width} ${lang}: ${(e as Error).message.split('\n')[0]!.slice(0, 140)}`); await page.screenshot({ path: `${to}/${name}-${width}-not.png` }).catch(() => {}) }
  await page.close().catch(() => {}); if (how?.out) await who.close()
} }))

// What is said in both languages alike is somebody's own words, and not ours. Of one language alone nobody can tell. A title may be long as long as it is cut.
const own = (one: Line) => langs.length < 2 || !!says.get(`${one.page} ${one.width} ${one.lang === 'sv' ? 'en' : 'sv'}`)?.has(one.words), kept = lines.filter((one) => one.what !== 'long' && one.what !== 'button' || !own(one))
// The same thing on a second page counts there no more: it is written at the first, with how many pages have it.
const once = new Map<string, Line & { pages: Set<string> }>()
for (const one of kept.sort((a, b) => states.findIndex((s) => s[0] === a.page) - states.findIndex((s) => s[0] === b.page))) { const key = [one.what, one.look, one.width, one.lang, one.words].join('\t'), was = once.get(key); if (was) was.pages.add(one.page); else once.set(key, { ...one, pages: new Set([one.page]) }) }
const all = [...once.values()], size = (one: Line) => one.what === 'high' || one.what === 'over' || one.what === 'crooked' ? `${one.lines} px` : one.what === 'long' ? `${one.lines} words` : one.what === 'cut' ? `${one.lines} letters` : `${one.lines}`
writeFileSync(`${pictures}/wraps.tsv`, ['page\twidth\twhat\tlines\twords\tlanguage\tlook\ttimes\tpages', ...all.map((one) => [one.page, one.width, one.what, size(one), one.words.slice(0, 160), one.lang, one.look, one.times, one.pages.size].join('\t'))].join('\n') + '\n')
// One cause is one look that does one thing wrong, however many pages, widths and languages show it.
const causes = new Map<string, { of: Line; pages: Set<string>; widths: Set<number> }>()
for (const one of all) { const key = `${one.what} ${one.look}`, was = causes.get(key) ?? { of: one, pages: new Set<string>(), widths: new Set<number>() }; causes.set(key, was); if (one.lines * one.times > was.of.lines * was.of.times) was.of = one; for (const page of one.pages) was.pages.add(page); was.widths.add(one.width) }
const known = new Map<string, number>(readFileSync(`${import.meta.dir}/wraps.txt`, 'utf8').split('\n').filter((line) => line && !line.startsWith('#')).map((line) => { const [what, look, many] = line.split(' '); return [`${what} ${look}`, Number(many)] as [string, number] }))
const told = (key: string) => { const { of, pages, widths } = causes.get(key)!; return `${key} ${pages.size}   ${size(of)}, ${of.times} times, at ${[...widths].sort((a, b) => a - b).join(' ')}: ${[...pages].slice(0, 6).join(' ')}   "${of.words.slice(0, 80)}"` }
const more = [...causes].filter(([key, one]) => one.pages.size > (known.get(key) ?? 0)).map(([key]) => key), whole = !only && widths.length === 3 && langs.length === 2, less = whole ? [...known].filter(([key, many]) => (causes.get(key)?.pages.size ?? 0) < many).map(([key]) => key) : []
console.log(`${all.length} findings from ${causes.size} causes, in ${queue.length} looks at ${new Set(queue.map((q) => q.one[0])).size} pages, ${Math.round((Date.now() - began) / 1_000)} s`)
if (more.length) console.log(`\nMORE THAN wraps.txt HAS\n${more.sort().map(told).join('\n')}`)
if (less.length) console.log(`\nLESS THAN wraps.txt HAS, so bring it down there:\n${less.sort().map((key) => `${key} ${causes.get(key)?.pages.size ?? 0}`).join('\n')}`)
if (wrong.length) console.log(`\nNOT SEEN, ${wrong.length} of ${queue.length}\n${wrong.join('\n')}`)
await browser.close(); process.exit(more.length || wrong.length ? 1 : 0)
