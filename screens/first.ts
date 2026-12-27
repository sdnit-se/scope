// What each page asks first, taken from the program itself once it is built, so that the browser can ask that while the program is still on its way.
const { instance } = await WebAssembly.instantiate(await Bun.file(`${import.meta.dir}/dist/screens.wasm`).arrayBuffer(), {})
const it = instance.exports as any, text = new TextEncoder(), first: Record<string, string> = {}
it.__wasm_call_ctors?.()
const drawn = (address: string) => {
  const head = text.encode(JSON.stringify({ address })), at = it.blood_alloc(head.length, 16) >>> 0
  new Uint8Array(it.memory.buffer, at, head.length).set(head)
  const app = it.screens_begin(at, head.length, 0), size = it.screens_said(app, 0, 0), out = it.blood_alloc(size, 16) >>> 0
  it.screens_said(app, out, size)
  return JSON.parse(new TextDecoder().decode(new Uint8Array(it.memory.buffer, out, size))) as { page: (string | number)[]; then: { do: string; body: string }[] }
}
const begins = drawn('/')
for (const address of ['/', ...begins.page.filter((one, i) => begins.page[i - 1] === 'href' && /^\/\w+$/.test(`${one}`))] as string[]) {
  const body = drawn(address).then.find((one) => one.do === 'Fetch')?.body
  if (body) first[address] = body.slice(body.indexOf(',"steps":'))
}
console.log(JSON.stringify(first))
