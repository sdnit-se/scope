import { readdirSync, renameSync } from 'node:fs'

// Each release program has the same exports and a different set of pages. While writing there is just one program.
const source = await Bun.file('main.blood').text(), dir = process.argv[2]
const entries = [...source.matchAll(/^ +web\.page<.*>\("([^"]+)"\),(?: \/\/ area ([a-z0-9-]+))?$/gm)]
if (!entries.length || entries.length !== source.split('web.page<').length - 1) throw Error('Each page has one line in main.blood.')
const areas = Object.fromEntries(entries.map(([, name, area]) => ['/' + name, (dir && area) || 'screens']))
const first: Record<string, string> = {}
// The rows arrive after the opening draw. All other signs come from the frame and the list themselves.
const firstSigns = new Set('find filter columns list new down note call date assign more mail'.split(' '))
const home = Object.keys(areas)[0]!

for (const area of new Set(Object.values(areas))) {
  if (dir) {
    const away = entries.filter(([, name]) => areas['/' + name] !== area)
    const here = away.reduce((it, [line]) => it.replace(line, ''), source)
    await Bun.write(`${dir}/screens/main.blood`, here.replace('pages: [', `elsewhere: ${JSON.stringify(away.map(([, name]) => name))}, pages: [`))
    const file = `${import.meta.dir}/dist/${area}.wasm`
    await Bun.$`cd ${dir} && blood build screens --emit cdylib --target wasm32-unknown-unknown --strip-blame --opt z --lto full -o ${file}`
    await Bun.$`wasm-opt -Oz --all-features --disable-simd --strip-debug --strip-producers ${file} -o ${file}`
  }
  // Ask the program what each page asks first. The browser sends that call while its program is on the way.
  const { instance } = await WebAssembly.instantiate(await Bun.file(`${import.meta.dir}/dist/${area}.wasm`).arrayBuffer(), {})
  const it = instance.exports as any, text = new TextEncoder()
  it.__wasm_call_ctors?.()
  const drawn = (address: string, wide = 1440) => {
    const head = text.encode(JSON.stringify({ address, wide })), at = it.blood_alloc(head.length, 16) >>> 0
    new Uint8Array(it.memory.buffer, at, head.length).set(head)
    const app = it.screens_begin(at, head.length, 0), size = it.screens_said(app, 0, 0), out = it.blood_alloc(size, 16) >>> 0
    it.screens_said(app, out, size)
    return JSON.parse(new TextDecoder().decode(new Uint8Array(it.memory.buffer, out, size))) as { page: (string | number)[]; then: { do: string; body: string }[] }
  }
  for (const address of Object.keys(areas).filter((name) => areas[name] === area && name !== '/*')) {
    const opening = drawn(address)
    if (address === home) for (const page of [opening.page, drawn(address, 950).page, drawn(address, 390).page]) {
      for (const [i, key] of page.entries()) {
        const value = page[i + 1]
        if (key === 'href' && typeof value === 'string' && value.startsWith('#')) firstSigns.add(value.slice(1))
      }
    }
    const body = opening.then.find((one) => one.do === 'Fetch')?.body
    if (body) first[address] = body.slice(body.indexOf(',"steps":'))
  }
}
// The frame can add a place only after it knows the colleague's rights.
const frame = await Bun.file('part/frame.blood').text()
for (const [, sign] of frame.matchAll(/places\.push\(\([^\n]*?, \.(\w+)\)\)/g)) firstSigns.add(sign!.toLowerCase() + '-20')
first['/'] = first[home]!
areas['/'] = areas[home]!
// Keep each drawing in one file. The frame and the first list need only a few of them.
const signs = await Bun.file('part/signs.svg').text()
for (const name of ['signs.svg', 'more.svg']) {
  const part = signs.replace(/<symbol id="([^"]+)"[^>]*>[\s\S]*?<\/symbol>/g, (symbol, id) => firstSigns.has(id) === (name === 'signs.svg') ? symbol : '')
  await Bun.write(`dist/${name}`, part)
}
await Bun.$`bun build host/begin.ts --minify --target browser --define ${'FIRST_SIGNS=' + JSON.stringify([...firstSigns])} --define ${'FIRST=' + JSON.stringify(first)} --define ${'AREAS=' + JSON.stringify(areas)} --outfile dist/host.js`.quiet()

// Each page names its own release's files, including those that this tab may first need tomorrow.
const files: Record<string, string> = {}
// The page can ask again even if its first script is missing. Only these exact bytes may run inline.
const open = await Bun.file('host/open.ts').text()
const hash = new Bun.CryptoHasher('sha256').update(open).digest('base64')
if (!(await Bun.file('../server/base/screens.blood').text()).includes(`'sha256-${hash}'`)) throw Error(`The hash of host/open.ts in server/base/screens.blood must be 'sha256-${hash}'`)
let page = (await Bun.file('host/index.html').text()).replace('</script>', () => open + '</script>')
if (dir) {
  for (const name of readdirSync('dist').sort().filter((name) => /\.(wasm|js|woff2|txt|svg)$/.test(name))) {
    const hash = new Bun.CryptoHasher('sha256').update(await Bun.file(`dist/${name}`).arrayBuffer()).digest('hex').slice(0, 20)
    files[name] = `${hash}.${name}`
    renameSync(`dist/${name}`, `dist/${files[name]}`)
  }
  page = page.replace('host.js', files['host.js']!).replace('hanken.woff2', files['hanken.woff2']!).replace('<html', `<html data-files='${JSON.stringify(files)}'`)
  // A page's own first file starts its program while the host is on the way.
  for (const [name, area] of Object.entries(areas)) if (name !== '/*') await Bun.write(`dist/${name.slice(1) || 'index'}.first`, page.replace('<style>', `<link rel="preload" href="${files[area + '.wasm']}" as="fetch" type="application/wasm" crossorigin>\n<style>`))
}
await Bun.write('dist/index.html', page)
