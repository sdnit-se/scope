// A picture for letters: read, cut and made smaller here, since only a browser can, and given to the server in parts. Outlook on Windows shows nothing but PNG and JPEG, and no letter is wider
// than what is kept.
export type Cut = { wide: number; high: number; across: number; down: number; closer: number; own?: boolean }
type Answer = { status: number; body: Uint8Array<ArrayBuffer> }
const WIDEST = 1440, PART = 600_000, encoder = new TextEncoder()
const no = (sentence: string): Answer => ({ status: 400, body: encoder.encode(JSON.stringify({ sentence, code: 'invalid' })) })

export const sha256 = async (bytes: Uint8Array<ArrayBuffer>) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (one) => one.toString(16).padStart(2, '0')).join('')

/** What stays of a picture so wide and so high, in thousandths of it: as large as this shape can be in it, or closer, and where between the edges. */
export const stays = (width: number, height: number, { wide, high, across, down, closer, own }: Cut) => {
  const whole = width / height, shape = wide && high ? (wide / high) * (own ? whole : 1) : whole
  const w = Math.max(80, Math.round((1000 * Math.min(1, shape / whole) * 100) / closer)), h = Math.max(80, Math.round((1000 * Math.min(1, whole / shape) * 100) / closer))
  return { x: Math.round(((1000 - w) * across) / 100), y: Math.round(((1000 - h) * down) / 100), w, h }
}
const kept = async (file: Blob, cut: Cut | undefined) => {
  const bitmap = await createImageBitmap(file), rect = cut && stays(bitmap.width, bitmap.height, cut)
  if (!rect && bitmap.width <= WIDEST && ['image/png', 'image/jpeg'].includes(file.type)) return { file, rect }
  const { x, y, w, h } = rect ?? { x: 0, y: 0, w: 1000, h: 1000 }, wide = (bitmap.width * w) / 1000, high = (bitmap.height * h) / 1000, scale = Math.min(1, WIDEST / wide)
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(wide * scale)), height: Math.max(1, Math.round(high * scale)) }), paper = canvas.getContext('2d')!
  paper.drawImage(bitmap, (bitmap.width * x) / 1000, (bitmap.height * y) / 1000, wide, high, 0, 0, canvas.width, canvas.height)
  // A JPEG is black where a picture lets through what lies behind it, as logos do.
  const { data } = paper.getImageData(0, 0, canvas.width, canvas.height)
  let through = file.type === 'image/png'
  for (let i = 3; !through && i < data.length; i += 4) through = data[i]! < 255
  const made = await new Promise<Blob | null>((done) => canvas.toBlob(done, through ? 'image/png' : 'image/jpeg', 0.88))
  return made && { file: made, rect }
}
/** `asks` sends a call. A picture that was cut out of another has no name, and so is offered to nobody else. The answer is its hash, and where it was cut. */
export const pictured = async (file: Blob, name: string, cut: Cut | undefined, asks: (body: string) => Promise<Answer>): Promise<Answer> => {
  const made = await kept(file, cut).catch(() => null)
  if (!made) return no('The file could not be read as a picture.')
  const bytes = new Uint8Array(await made.file.arrayBuffer()), sha = await sha256(bytes)
  const parts = Math.max(1, Math.ceil(bytes.length / PART))
  for (let part = 0; part < parts; part++) {
    let data = ''
    for (const one of bytes.subarray(part * PART, (part + 1) * PART)) data += String.fromCharCode(one)
    const body = JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: 'picture.add', with: { sha, part, parts, data: btoa(data), ...(name && { name: name.slice(0, 200) }) } }] })
    let answer = await asks(body)
    // The same call may go again, and is done once.
    for (let tries = 0; answer.status !== 200 && (answer.status === 0 || answer.status > 500) && tries < 4; tries++) { await new Promise((go) => setTimeout(go, 1_000 << tries)); answer = await asks(body) }
    if (answer.status !== 200) return answer
  }
  return { status: 200, body: encoder.encode(JSON.stringify({ src: sha, ...(made.rect && { crop: made.rect }) })) }
}
