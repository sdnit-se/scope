import { readdirSync, renameSync } from 'node:fs'
import { frame, waiting, type Drawing } from './frame.ts'

// Ask the program what each page shows and asks first. Its call can go out while the program is still on the way.
const source = await Bun.file('main.blood').text(), release = !!process.argv[2]
const entries = [...source.matchAll(/^ +web\.page<.*>\("([^"]+)"\),$/gm)]
if (!entries.length || entries.length !== source.match(/^ +web\.page</gm)?.length) throw Error('Each page has one line in main.blood.')
const { instance } = await WebAssembly.instantiate(await Bun.file('dist/screens.wasm').arrayBuffer(), {})
const it = instance.exports as any, text = new TextEncoder()
it.__wasm_call_ctors?.()
const drawn = (address: string, wide: number) => {
  const head = text.encode(JSON.stringify({ address, wide })), at = it.blood_alloc(head.length, 16) >>> 0
  new Uint8Array(it.memory.buffer, at, head.length).set(head)
  const app = it.screens_begin(at, head.length, 0, 0, 0), size = it.screens_said(app, 0, 0), out = it.blood_alloc(size, 16) >>> 0
  it.screens_said(app, out, size)
  return JSON.parse(new TextDecoder().decode(new Uint8Array(it.memory.buffer, out, size))) as Drawing
}
const question = (drawing: Drawing) => {
  const body = drawing.then.find((one) => one.do === 'Fetch')?.body
  const steps = body?.slice(body.indexOf(',"steps":'))
  return steps?.startsWith(',"steps":[{"do":"me",') ? steps : undefined
}
const first: Record<string, string> = {}, frames: Record<string, string> = {}
const signs = await Bun.file('part/signs.svg').text()
const firstSigns = new Set('find filter columns words new down up call date more time'.split(' '))
for (const [file, begins] of [['deed', 'pub fn sign_of('], ['deed', 'pub fn signs_named('], ['side', 'fn side_of(']] as const) {
  const text = await Bun.file(`part/${file}.blood`).text(), from = text.indexOf(begins)
  if (from < 0) throw Error(`The signs of the menu are read from "${begins}" in part/${file}.blood, which is gone.`)
  for (const [, sign] of text.slice(from, text.indexOf('\n}', from)).matchAll(/(?<!\w)\.([A-Z]\w*)/g)) for (const id of [sign!.toLowerCase(), `${sign!.toLowerCase()}-20`]) if (signs.includes(`id="${id}"`)) firstSigns.add(id)
}
const home = '/' + entries[0]![1]
for (const [, name] of entries) {
  if (name === '*' || name === 'parts') continue
  const address = '/' + name, broad = drawn(address, 1440), narrow = drawn(address, 390)
  const steps = question(broad)
  if (steps && steps === question(narrow)) first[address] = steps
  if (release) frames[address] = frame(broad, false) + frame(narrow, true)
  if (address === home) for (const { page } of [broad, drawn(address, 950), narrow]) {
    for (const [i, key] of page.entries()) {
      const value = page[i + 1]
      if (key === 'href' && typeof value === 'string' && value.startsWith('#')) firstSigns.add(value.slice(1))
    }
  }
}
first['/'] = first[home]!
// Keep each drawing in one file. The frame and the first list need only a few of them.
for (const name of ['signs.svg', 'more.svg']) {
  const part = signs.replace(/<symbol id="([^"]+)"[^>]*>[\s\S]*?<\/symbol>/g, (symbol: string, id: string) => firstSigns.has(id) === (name === 'signs.svg') ? symbol : '')
  await Bun.write(`dist/${name}`, part)
}
const buttons = new Set(["All", "More", "Today", "People", "Companies", "Tasks", "Notes", "Files", "Shared mail", "Settings", "Save", "Cancel", "Search"])
for (const dir of ['page', 'part']) for (const name of readdirSync(dir)) {
  if (!name.endsWith('.blood') || name.endsWith('_tests.blood')) continue
  const lines = await Bun.file(`${dir}/${name}`).text()
  for (const match of lines.matchAll(/(?:button\(mut v, |Tab \{ words: |Item \{ words: )t"([^"$\\\n]{1,60})"/g)) buttons.add(match[1]!)
}
await Bun.$`bun build host/begin.ts --minify --target browser --define ${'BUTTONS=' + JSON.stringify([...buttons])} --define ${'PLACES=' + JSON.stringify(entries.map(one => one[1]))} --define ${'FIRST_SIGNS=' + JSON.stringify([...firstSigns])} --outfile dist/host.js`.quiet()

// Each page names its own release's files, including those that this tab may first need tomorrow.
const files: Record<string, string> = {}
// The page can ask again even if its first script is missing. Only these exact bytes may run inline.
const open = await Bun.file('host/open.ts').text()
const hash = new Bun.CryptoHasher('sha256').update(open).digest('base64')
if (!(await Bun.file('../server/base/screens.blood').text()).includes(`'sha256-${hash}'`)) throw Error(`The hash of host/open.ts in server/base/screens.blood must be 'sha256-${hash}'`)
let page: string = await Bun.file('host/index.html').text()
if (release) {
  for (const name of readdirSync('dist').sort().filter((name) => /\.(wasm|js|woff2|txt|svg)$/.test(name))) {
    const hash = new Bun.CryptoHasher('sha256').update(await Bun.file(`dist/${name}`).arrayBuffer()).digest('hex').slice(0, 20)
    files[name] = `${hash}.${name}`
    page = page.replaceAll(name, files[name]!)
    renameSync(`dist/${name}`, `dist/${files[name]}`)
  }
  page = page.replace('<html', `<html data-files='${JSON.stringify(files)}'`)
  page = page.replace('<script>', `<link rel="preload" href="${files['screens.wasm']}" as="fetch" type="application/wasm">\n<script>`)
}
page = page.replace('</script>', () => open + '</script>')
if (release) {
  frames['/'] = frames[home]!
  for (const [name, html] of Object.entries(frames)) {
    const steps = first[name]
    const head = steps ? page.replace('<script>', () => `<script data-page="${name}" data-steps='${Bun.escapeHTML(steps)}'>`) : page
    await Bun.write(`dist/${name.slice(1) || 'index'}.first`, head.replace('<!-- frame -->', () => waiting + html))
  }
}
await Bun.write('dist/index.html', page)
