// Each release program has the same exports and a different set of pages. While writing there is just one program.
const source = await Bun.file('main.blood').text(), dir = process.argv[2]
const entries = [...source.matchAll(/^ +web\.page<.*>\("([^"]+)"\),(?: \/\/ area ([a-z0-9-]+))?$/gm)]
if (!entries.length || entries.length !== source.match(/^ +web\.page</gm)?.length) throw Error('Each page has one line in main.blood.')
const areas = Object.fromEntries(entries.map(([, name, area]) => ['/' + name, (dir && area) || 'screens']))
const first: Record<string, string> = {}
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
  const drawn = (address: string) => {
    const head = text.encode(JSON.stringify({ address })), at = it.blood_alloc(head.length, 16) >>> 0
    new Uint8Array(it.memory.buffer, at, head.length).set(head)
    const app = it.screens_begin(at, head.length, 0), size = it.screens_said(app, 0, 0), out = it.blood_alloc(size, 16) >>> 0
    it.screens_said(app, out, size)
    return JSON.parse(new TextDecoder().decode(new Uint8Array(it.memory.buffer, out, size))) as { page: (string | number)[]; then: { do: string; body: string }[] }
  }
  for (const address of Object.keys(areas).filter((name) => areas[name] === area && name !== '/*')) {
    const body = drawn(address).then.find((one) => one.do === 'Fetch')?.body
    if (body) first[address] = body.slice(body.indexOf(',"steps":'))
  }
}
const home = Object.keys(areas)[0]!
first['/'] = first[home]!
areas['/'] = areas[home]!
// A page's own first file has the browser fetch its program while `host.js` is on its way, which saves a whole turn there and back.
if (dir) for (const [name, area] of Object.entries(areas)) if (name !== '/*') await Bun.write(`dist/${name.slice(1) || 'index'}.first`, (await Bun.file('host/index.html').text()).replace('<style>', `<link rel="preload" href="${area}.wasm" as="fetch" type="application/wasm" crossorigin>\n<style>`))
await Bun.$`bun build host/begin.ts --minify --target browser --define ${'FIRST=' + JSON.stringify(first)} --define ${'AREAS=' + JSON.stringify(areas)} --outfile dist/host.js`.quiet()
