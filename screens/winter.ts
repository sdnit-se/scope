#!/usr/bin/env bun
// Gives the invented company a brand, a design, a picture and a letter that somebody has begun, for whoever looks at the designer. Nothing is sent. It says where the letter is.
//
//     ./start company -- screens/winter.ts          and with `anew` as it was at first
import { createHash } from 'node:crypto'
import { deflateSync } from 'node:zlib'

const server = process.env.SCOPE_SERVER!, control = process.env.CONTROL!
const cookie = (await fetch(`${control}/in?pass=start-seller&to=/`, { redirect: 'manual' })).headers.getSetCookie().map((one) => one.split(';')[0]).join('; ')
const does = async (name: string, input: object) => {
  const answer = await fetch(`${server}/do`, { method: 'POST', headers: { cookie, origin: process.env.SCREENS!, 'content-type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: name, with: input }] }) })
  if (!answer.ok) throw new Error(`${name}: ${await answer.text()}`)
  return ((await answer.json()) as any).answers[0]
}
const DESIGN = '5e000000-0000-4000-8000-000000000001', LETTER = '5e000000-0000-4000-8000-000000000002', SECTION = '5e000000-0000-4000-8000-000000000003'

/** A winter evening as a PNG, drawn point by point: a sky, two rows of hills, snow and a window with light in it. */
const winter = (wide = 1200, high = 440) => {
  const rows = Buffer.alloc(high * (wide * 3 + 1))
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    const far = high * 0.62 - 46 * Math.sin(x / 170) - 22 * Math.sin(x / 61), near = high * 0.78 - 26 * Math.sin(x / 120 + 2), t = y / high
    let one = [58 + 120 * t, 52 + 96 * t, 128 + 92 * t]
    if (y > far) one = [92, 96, 172]
    if (y > near) one = [214, 222, 244]
    if (x > 930 && x < 1040 && y > 300 && y < 372) one = [34, 40, 86]
    if (x > 905 && x < 1065 && y > 262 && y <= 300 && Math.abs(x - 985) < (y - 258) * 2) one = [240, 242, 250]
    if ((x > 948 && x < 972 || x > 996 && x < 1020) && y > 318 && y < 344) one = [255, 212, 112]
    if (y < far - 30 && (x * 7919 + y * 104729) % 4801 === 0) one = [240, 240, 255]
    rows.set(one.map(Math.round), y * (wide * 3 + 1) + 1 + x * 3)
  }
  const chunk = (name: string, data: Buffer) => { const body = Buffer.concat([Buffer.from(name), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(Bun.hash.crc32(body), body.length + 4); return out }
  const head = Buffer.alloc(13); head.writeUInt32BE(wide); head.writeUInt32BE(high, 4); head.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}
const png = winter(), sha = createHash('sha256').update(png).digest('hex')
await does('picture.add', { sha, name: 'Winter evening', part: 0, parts: 1, data: png.toString('base64') })

const brand = (await does('find', { kind: 'brand', fields: ['kit'], limit: 1 })).rows[0]
await does('change', { changes: [{ kind: 'brand', id: brand.id, set: { kit: { ...brand.kit, name: 'Aspvik', sender: 'Aspvik AB, Storgatan 1, 903 26 Umeå', why: 'Du får det här för att du har sagt ja till nyheter från Aspvik.', colors: { ink: '#1b1d29', paper: '#eef0f7', accent: '#4549e8', button: '#4549e8', accent2: '#1a8bd0' }, social: { linkedin: 'https://linkedin.example/aspvik', web: 'https://aspvik.example' } } } }] })
const there = async (kind: string, id: string) => (await does('find', { kind, fields: ['name'], where: { field: 'id', is: id } })).rows.length > 0
const marks = { bold: false, italic: false, link: null }, text = (it: string, more = {}) => ({ t: 'text', text: it, marks: { ...marks, ...more } })
const design = {
  page: { outer: '@paper', headWeight: 700, btnColor: '#ffffff', btnRadius: 8 }, starter: [],
  header: { id: 'head', pt: 22, pb: 14, cols: [{ id: 'head-col', share: 1, parts: [{ id: 'head-logo', type: 'logo', size: 20, align: 'left' }] }] },
  footer: { id: 'foot', pt: 20, pb: 28, cols: [{ id: 'foot-col', share: 1, parts: [{ id: 'foot-text', type: 'footer', align: 'center', size: 12 }] }] },
}
const letter = { subject: 'På plats inom två timmar, även på en söndag', preheader: 'Jour hela året från den 1 april', sections: [
  { id: 'top', pt: 0, pb: 0, px: 0, cols: [{ id: 'top-col', share: 100, parts: [{ id: 'winter', type: 'image', src: sha, alt: 'En vinterkväll', width: 100, align: 'center' }] }] },
  { id: 'words', cols: [{ id: 'words-col', share: 100, parts: [
    { id: 'title', type: 'heading', level: 1, text: [text('På plats inom två timmar, även på en söndag')] },
    { id: 'body', type: 'text', text: [{ list: false, inline: [text('Hej '), { t: 'field', field: 'firstName', fallback: 'du', marks }, text(',')] }, { list: false, inline: [text('Från april har vi folk i jour i Umeå varje helg. Går nätet ner en lördagskväll är någon hos er '), text('innan ni har hittat ficklampan', { bold: true }), text('.')] }] },
    { id: 'press', type: 'button', label: 'Boka en tid', align: 'left' },
  ] }] },
  { id: 'two', cols: [{ id: 'two-a', share: 100, parts: [{ id: 'one-h', type: 'heading', level: 3, text: [text('Samma pris varje månad')] }, { id: 'one-t', type: 'text', text: [{ list: false, inline: [text('Hur ofta ni än ringer.')] }] }] }, { id: 'two-b', share: 100, parts: [{ id: 'two-h', type: 'heading', level: 3, text: [text('Inget att binda sig till')] }, { id: 'two-t', type: 'text', text: [{ list: false, inline: [text('Säg upp när ni vill.')] }] }] }] },
] }
if (!(await there('design', DESIGN))) await does('change', { changes: [{ kind: 'design', id: DESIGN, make: true, set: { name: 'Winter', content: design } }] })
if (!(await there('section', SECTION))) await does('change', { changes: [{ kind: 'section', id: SECTION, make: true, set: { name: 'Two reasons', content: letter.sections[2] } }] })
if (process.argv.includes('anew') && (await there('draft', LETTER))) await does('change', { changes: [{ kind: 'draft', id: LETTER, set: { name: 'On call at weekends', design: DESIGN, content: letter } }, { kind: 'design', id: DESIGN, set: { name: 'Winter', content: design } }] })
if (!(await there('draft', LETTER))) await does('change', { changes: [{ kind: 'draft', id: LETTER, make: true, set: { name: 'On call at weekends', design: DESIGN, content: letter } }] })
export { LETTER, DESIGN }
if (import.meta.main) {
  console.log(`/designer/${LETTER} and /designer/${DESIGN}?what=design`)
  process.exit(0)
}
