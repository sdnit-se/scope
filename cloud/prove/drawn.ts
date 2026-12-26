// Papers and pictures for the invented company, drawn here, so that nobody's own are in them.
import { deflateSync } from "node:zlib"

const chunk = (kind: string, data: Uint8Array) => { const body = Buffer.concat([Buffer.from(kind, "latin1"), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(Bun.hash.crc32(body), body.length + 4); return out }
/** A picture of so many points, each with a colour of its own. */
export const png = (wide: number, high: number, at: (x: number, y: number) => [number, number, number]) => {
  const rows = Buffer.alloc((wide * 3 + 1) * high)
  for (let y = 0, i = 0; y < high; y++) { rows[i++] = 0; for (let x = 0; x < wide; x++) for (const one of at(x, y)) rows[i++] = one }
  const head = Buffer.alloc(13); head.writeUInt32BE(wide, 0); head.writeUInt32BE(high, 4); head[8] = 8; head[9] = 2
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", head), chunk("IDAT", deflateSync(rows)), chunk("IEND", new Uint8Array())])
}
const COLOURS: [number, number, number][] = [[62, 99, 221], [18, 165, 148], [214, 64, 159], [229, 77, 46], [70, 167, 88], [142, 78, 198], [255, 178, 36], [0, 144, 255]]
const colour = (n: number) => COLOURS[n % COLOURS.length]!, light = ([r, g, b]: number[], by: number): [number, number, number] => [r! + (255 - r!) * by, g! + (255 - g!) * by, b! + (255 - b!) * by]
/** Somebody's head and shoulders before a wall. */
export const face = (n: number) => png(192, 192, (x, y) => (Math.hypot(x - 96, y - 76) < 38 ? light(colour(n + 6), 0.75) : Math.hypot((x - 96) / 1.25, y - 190) < 62 ? colour(n) : light(colour(n + 3), 0.7 + y / 1200)))
const scene = (n: number, wide: number, high: number, grainy: () => number) => (x: number, y: number) => {
  const by = wide / 1200, hills = high * (0.55 + 0.08 * Math.sin(x / by / 170 + n) + 0.04 * Math.sin(x / by / 47 + n * 2)), grain = grainy()
  const [r, g, b] = Math.hypot(x - wide * (0.2 + (n % 5) * 0.15), y - high * 0.22) < 60 * by ? [255, 236, 180] : y < hills ? light(colour(n), 0.85 - (y / hills) * 0.4) : y < high * 0.72 ? light([30, 70, 50], (y - hills) / high) : light([40, 90, 140], 0.25 + 0.15 * Math.sin(y / by / 6 + x / by / 90))
  return [r!, g!, b!].map((one) => Math.max(0, Math.min(255, one + grain))) as [number, number, number]
}
/** A view from the water, as one takes on a visit. */
export const view = (n: number, wide = 1200, high = 800) => png(wide, high, scene(n, wide, high, () => 0))
/** The same as points for a paper, with so much grain that nothing makes it much smaller. */
export const points = (n: number, wide: number, high: number): [number, number, Uint8Array] => {
  const all = new Uint8Array(wide * high * 3), at = scene(n, wide, high, () => Math.random() * 24 - 12)
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) all.set(at(x, y), (y * wide + x) * 3)
  return [wide, high, all]
}

/** A paper with a heading and lines on as many pages as it takes, and a picture on the first when there is one: `[wide, high, points]`. */
export const pdf = (title: string, lines: string[], picture?: [number, number, Uint8Array]) => {
  const text = (said: string) => said.replace(/[\\()]/g, "\\$&"), pages: string[] = [], first = picture ? 14 : 40
  for (let i = 0, n = 0; i < lines.length || n === 0; n++) {
    const some = lines.slice(i, (i += n ? 44 : first))
    pages.push(`${n ? "" : `BT /F2 20 Tf 60 770 Td (${text(title)}) Tj ET ${picture ? "q 475 0 0 317 60 430 cm /P Do Q " : ""}`}BT /F1 11 Tf 16 TL 60 ${n ? 770 : picture ? 400 : 735} Td ${some.map((one) => `(${text(one)}) Tj T*`).join(" ")} ET BT /F1 9 Tf 280 40 Td (Sida ${n + 1}) Tj ET`)
  }
  const objects: (string | Buffer)[] = ["<< /Type /Catalog /Pages 2 0 R >>", `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, n) => `${6 + n * 2} 0 R`).join(" ")}] >>`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"]
  const stream = (head: string, data: Buffer) => Buffer.concat([Buffer.from(`<< ${head} /Length ${data.length} >>\nstream\n`), data, Buffer.from("\nendstream")])
  objects.push(picture ? stream(`/Type /XObject /Subtype /Image /Width ${picture[0]} /Height ${picture[1]} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode`, deflateSync(picture[2])) : "<< >>")
  pages.forEach((one, n) => objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${picture && n === 0 ? "/P 5 0 R" : ""} >> >> /Contents ${7 + n * 2} 0 R >>`, stream("", Buffer.from(one, "latin1"))))
  const out: Buffer[] = [Buffer.from("%PDF-1.7\n%\xe2\xe3\xcf\xd3\n", "latin1")], at: number[] = []
  let size = out[0]!.length
  objects.forEach((one, n) => { at.push(size); const part = Buffer.concat([Buffer.from(`${n + 1} 0 obj\n`), typeof one === "string" ? Buffer.from(one, "latin1") : one, Buffer.from("\nendobj\n")]); out.push(part); size += part.length })
  out.push(Buffer.from(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((one) => `${`${one}`.padStart(10, "0")} 00000 n \n`).join("")}trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${size}\n%%EOF\n`))
  return Buffer.concat(out)
}
