// Several files as one, which a browser gives to nobody but a script: it reads those that lie on the server and saves the whole. Nothing is saved unless all of it could be read.
export type Part = { name: string; text: string; from: string }
export type Read = { name: string; size: number; sum: number; held: Blob }

const table = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c })
const rolled = (c: number, bytes: Uint8Array) => { for (const b of bytes) c = table[(c ^ b) & 255]! ^ (c >>> 8); return c }
/** Numbers of two and four bytes, the least first. */
const numbers = (...all: [size: 2 | 4, value: number][]) => {
  const out = new DataView(new ArrayBuffer(all.reduce((n, [size]) => n + size, 0)))
  let at = 0
  for (const [size, value] of all) { if (size === 2) out.setUint16(at, value, true); else out.setUint32(at, value, true); at += size }
  return new Uint8Array(out.buffer)
}
/** One that is read bit by bit. What it holds is only needed for its sum. After that the browser may put it on the disk, since all of them together can be more than there is memory for. */
export const grown = (name: string) => {
  let sum = 0xffffffff, size = 0
  const held: Blob[] = []
  return { add: (bytes: Uint8Array<ArrayBuffer>) => { sum = rolled(sum, bytes); size += bytes.length; held.push(new Blob([bytes])) }, done: (): Read => ({ name, size, sum: (sum ^ 0xffffffff) >>> 0, held: new Blob(held) }) }
}
export const read = (name: string, bytes: Uint8Array<ArrayBuffer>): Read => { const one = grown(name); one.add(bytes); return one.done() }
/** A zip whose parts lie in it as they are. Names are UTF-8. */
export const zipped = (parts: Read[]): BlobPart[] => {
  const out: BlobPart[] = [], index: Uint8Array<ArrayBuffer>[] = [], now = new Date()
  const day = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(), time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
  let at = 0
  for (const { name, size, sum, held } of parts) {
    const called = new TextEncoder().encode(name), about: [2 | 4, number][] = [[2, 0x800], [2, 0], [2, time], [2, day], [4, sum], [4, size], [4, size], [2, called.length], [2, 0]]
    index.push(numbers([4, 0x02014b50], [2, 20], [2, 20], ...about, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), called)
    const head = numbers([4, 0x04034b50], [2, 20], ...about)
    out.push(head, called, held); at += head.length + called.length + size
  }
  const size = index.reduce((n, one) => n + one.length, 0)
  return [...out, ...index, numbers([4, 0x06054b50], [2, 0], [2, 0], [2, parts.length], [2, parts.length], [4, size], [4, at], [2, 0])]
}
export const saves = (all: Read[], name: string) => {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(zipped(all), { type: 'application/zip' })), download: name })
  link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
/** Gives the name of what could not be read, or nothing. */
export const packs = async (name: string, parts: Part[]): Promise<string> => {
  const all: Read[] = []
  for (const one of parts) {
    if (!one.from) { all.push(read(one.name, new TextEncoder().encode(one.text))); continue }
    const got = await fetch(one.from).catch(() => undefined), bytes = got?.ok ? await got.arrayBuffer().catch(() => undefined) : undefined
    if (!bytes) return one.name.split('/').at(-1)!
    all.push(read(one.name, new Uint8Array(bytes)))
  }
  saves(all, name)
  return ''
}
