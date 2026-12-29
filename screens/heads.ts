// The same fifty heads, one below the other at their own size. Run with screens/play --heads.
import { mkdirSync } from 'node:fs'
import { at, colleague, ends_by, pictures, starts } from './stage.ts'

if (process.env.SCREENS_TRIAL !== '1') throw new Error('Use screens/play --heads with a fresh company.')
ends_by(360)
const { LETTER, DESIGN } = await import('./winter.ts')
const width = 950, browser = await starts()
try {
  const admin = await colleague(browser, { width, as: 'admin' }), seller = await colleague(browser, { width })
  const desk = await admin.newPage(), inbox = await seller.newPage()
  const ask = async (name: string, input: object) => {
    const reply = await admin.request.post(at + '/do', { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } })
    if (!reply.ok()) throw new Error(await reply.text())
    return (await reply.json()).answers[0]
  }
  const first = async (kind: string) => (await ask('find', { kind, fields: ['id'], limit: 1 })).rows[0].id as string
  const [company, person] = await Promise.all([first('company'), first('person')])
  const tabs = [{ title: 'Today', blocks: [{ type: 'text', title: 'Target', body: 'Three meetings' }] }, { title: 'Later', blocks: [] }]
  await ask('change', { changes: [{ kind: 'dashboard', id: crypto.randomUUID(), make: true, set: { name: 'Sales', layout: { tabs } } }] })
  for (const day of ['Monday', 'Tuesday', 'Wednesday', 'Thursday']) {
    const raw = [`From: Kim Lund <kim${day}@kund.example.test>`, 'To: info@scope.example.test', `Subject: ${day} meeting`, `Message-ID: <${day}@kund.example.test>`, 'Date: ' + new Date().toUTCString(), '', 'Is the meeting on?', ''].join('\r\n')
    const reply = await fetch(process.env.CONTROL + '/resend/arrive', { method: 'POST', body: JSON.stringify({ to: ['scope-0123456789abcdefghijklmnop@in.example.test'], raw }) })
    if (!reply.ok) throw new Error(await reply.text())
  }

  // The standard row ends at 60. A name with a subtitle or the tabs of a dashboard need more room.
  const rows: [string, string, number?][] = [
    ['Companies', '/customers'], ['Today', '/today?tray=team'], ['With a record', '/customers/' + company, 70], ['With a letter', '/today?tray=team'],
    ['Answered and done', '/today?tray=archive'], ['All submissions', '/today?tray=forms'],
    ['People', '/people'], ['Deals', '/deal'], ['Tasks', '/task'], ['Notes', '/note'], ['Assignments', '/assignment'],
    ['Recruitment', '/application'], ['Jobs', '/application?view=jobs'], ['Talent pool', '/application?view=pool'],
    ['Mailings', '/mailings'], ['Mailing lists', '/lists'], ['Designs', '/designs'], ['Brand', '/designs?show=brand'],
    ['A mailing', '/mailings/' + LETTER], ['Writing the letter', '/designer/' + LETTER], ['Editing a design', '/designer/' + DESIGN + '?what=design'],
    ['Website forms', '/form'], ['What visitors sent', '/submission'], ['Files', '/files'], ['Views', '/view'], ['Figures', '/figures', 106],
    ['A company', '/customers/' + company + '?full=yes', 87], ['A person', '/people/' + person + '?full=yes', 87], ['Everything about', '/everything/' + person],
    ['Trash', '/trash'], ['In the trash', '/customers?trashed=yes'], ['Import', '/import'], ['Import into', '/import/company'],
    ['Likely doubles', '/doubles'], ['Compare', '/doubles/company'], ['Settings', '/settings/look'], ['Your profile', '/settings/you'],
    ['Signing in', '/settings/signing-in'], ['Your Gmail', '/settings/mail'], ['Report a fault', '/settings/wrong'], ['The company', '/settings/company'],
    ['Colleagues', '/colleagues'], ['Roles', '/roles'], ['Who gets in', '/settings/entry'], ['Connections', '/settings/connections'],
    ['Mailboxes', '/mailboxes'], ['Keys', '/keys'], ['Kinds', '/kinds'], ['Bookkeeping', '/bookkeeping'], ['How Scope stands', '/settings/health'],
  ]
  const strips: string[] = []
  for (const [label, path, height = 60] of rows) {
    const page = path.startsWith('/today') && !path.includes('forms') ? inbox : desk
    console.log(label, path)
    await page.goto(at + path)
    if (path === '/today?tray=team') {
      const row = page.locator('.today-waiting button').first()
      await row.waitFor()
      if (label === 'With a letter') { await row.click(); await page.locator('main aside').first().waitFor() }
    }
    await page.locator('main header, main .called').first().waitFor()
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    const png = await page.screenshot({ clip: { x: 0, y: 0, width, height } })
    const number = String(strips.length + 1).padStart(2, '0')
    strips.push(`<section><div><span>${number}</span>${label}</div><img src="data:image/png;base64,${png.toString('base64')}"></section>`)
  }

  const sheet = await browser.newPage({ viewport: { width: width + 170, height: 840 } })
  await sheet.setContent(`<!doctype html><style>
    body { margin: 0; font: 13px system-ui; color: #222737 }
    section { display: flex; border-bottom: 1px solid #dfe3ed }
    div { display: flex; align-items: center; padding-left: 10px; width: 160px; background: #f8f9fc; font-weight: 550 }
    span { color: #646b81; font-size: 11px; font-variant-numeric: tabular-nums; margin-right: 10px }
  </style>${strips.join('')}`)
  await sheet.evaluate(() => Promise.all(Array.from(document.images, image => image.decode())))
  mkdirSync(pictures, { recursive: true })
  const path = `${pictures}/HEADS-${width}.png`
  await sheet.screenshot({ path, fullPage: true })
  console.log(path)
} finally { await browser.close() }
process.exit(0)
