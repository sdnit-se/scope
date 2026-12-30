import { grown, read, saves, type Read } from './pack.ts'

export type Kind = { kind: string; words: string; fields: { name: string; words: string; type: string; links?: string | null }[] }
export type Said = { is: string; of: string; count: number }
type Row = Record<string, unknown> & { id: string }

const LARGE = 'The answer is too large.', PAGE = 1_000, bytes = (text: string) => new TextEncoder().encode(text)
class No extends Error {}
const rests = (ms: number, signal: AbortSignal) => new Promise<void>((go) => { const at = setTimeout(go, ms); signal.addEventListener('abort', () => { clearTimeout(at); go() }) })
const WAITS = [1_000, 5_000, 15_000, 60_000]
const reaches = async <T>(ask: () => Promise<{ status: number; body: T }>, waits: number[], signal: AbortSignal) => {
  for (const wait of [...waits, 0]) {
    const it = await ask().catch(() => undefined)
    signal.throwIfAborted()
    if (it && (it.status < 500 && it.status !== 429 || !wait)) return it
    if (wait) await rests(wait, signal)
    signal.throwIfAborted()
  }
  throw new No('Scope cannot be reached. Try again.')
}
const asks = async <T>(name: string, ask: object, waits: number[], signal: AbortSignal): Promise<T> => {
  const { status, body } = await reaches(async () => {
    const answer = await fetch('/do', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: name, with: ask }] }), signal })
    return { status: answer.status, body: await answer.json() as { answers?: T[]; sentence?: string } }
  }, waits, signal)
  if (status === 200 && body.answers) return body.answers[0]!
  throw new No(body.sentence ?? 'It could not be read to the end.')
}

const guarded = /^(?:› )*[\p{White_Space}\x00-\x20'\u200b-\u200d\u2060\ufeff]*[=+\-@\t\r\n＝＋－＠]/u
const cell = (text: string) => {
  const safe = guarded.test(text) ? '› ' + text : text
  return /[",;\t\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}
const cells = (type: string, value: unknown): string[] => {
  if (type === 'money') { const sum = value as { amount: number; currency: string } | null | undefined; return sum ? [String(sum.amount), cell(sum.currency)] : ['', ''] }
  if (value === null || value === undefined) return ['']
  if (type === 'link' || type === 'any') return [(value as { id: string }).id]
  if (type === 'number') return [String(value)]
  if (type === 'phone' && typeof value === 'string' && /^\+\d+$/.test(value)) return [value]
  return [cell(typeof value === 'string' ? value : JSON.stringify(value))]
}

export const takes = (kinds: Kind[], says: (it: Said) => void, saved: (all: Read[], name: string) => void = saves, waits = WAITS) => {
  const stop = new AbortController(), { signal } = stop
  const all = async () => {
    await undefined
    const parts: Read[] = [], files: { id: string; name: string }[] = [], counts: (Kind & { records: number })[] = [], missing: string[] = []
    for (const one of kinds) {
      const table = grown(`${one.kind}.csv`), fields = one.fields.map(({ name }) => name)
      table.add(bytes('\ufeff' + ['id', ...one.fields.flatMap(({ name, type }) => type === 'money' ? [`${name}_amount`, `${name}_currency`] : [name])].map(cell).join(',') + '\r\n'))
      let records = 0, limit = PAGE
      says({ is: 'kind', of: one.kind, count: 0 })
      for (const trashed of [false, true]) for (let after: string | undefined; ;) {
        let rows: Row[]
        try { ({ rows } = await asks<{ rows: Row[] }>('find', { kind: one.kind, fields, order: ['id'], limit, after, trashed }, waits, signal)) }
        catch (e) { if (e instanceof No && e.message.startsWith(LARGE) && limit > 1) { limit = Math.ceil(limit / 2); continue } throw e }
        if (!rows.length) break
        table.add(bytes(rows.map((row) => [row.id, ...one.fields.flatMap(({ name, type }) => cells(type, row[name]))].join(',') + '\r\n').join('')))
        if (one.kind === 'file') files.push(...rows.map(({ id, name }) => ({ id, name: String(name ?? 'file') })))
        const last = rows.at(-1)!.id
        if (last === after) throw new No('It could not be read to the end.')
        after = last; records += rows.length
        says({ is: 'kind', of: one.kind, count: records })
      }
      if (records) parts.push(table.done())
      counts.push({ ...one, records })
    }
    const history = grown('history.jsonl')
    let lines = 0, limit = PAGE
    says({ is: 'history', of: '', count: 0 })
    for (let after = 0; ;) {
      let some: { changes: { n: number }[]; upto?: number | null }
      try { some = await asks('changes', { after, limit }, waits, signal) }
      catch (e) { if (e instanceof No && e.message.startsWith(LARGE) && limit > 1) { limit = Math.ceil(limit / 2); continue } throw e }
      if (some.changes.length) history.add(bytes(some.changes.map((line) => JSON.stringify(line) + '\n').join('')))
      lines += some.changes.length
      says({ is: 'history', of: '', count: lines })
      if (!some.upto) break
      if (some.upto <= after) throw new No('It could not be read to the end.')
      after = some.upto
      if (limit < PAGE) limit *= 2
    }
    parts.push(history.done())
    let lost = 0
    for (const [at, { id, name }] of files.entries()) {
      says({ is: 'files', of: '', count: files.length - at })
      const called = `files/${id}/${name.replace(/[/\\\0]/g, '_')}`
      const { status, body } = await reaches(async () => { const got = await fetch(`/file/${id}`, { signal }); return { status: got.status, body: got.ok ? await got.arrayBuffer() : undefined } }, waits, signal)
      if (body) { parts.push(read(called, new Uint8Array(body))); lost = 0; continue }
      missing.push(called)
      if (status >= 500 && ++lost === 3) throw new No('The files cannot be reached.')
    }
    const made = new Date().toISOString()
    parts.unshift(read('manifest.json', bytes(JSON.stringify({ from: location.origin, made, kinds: counts, history: lines, files: files.length - missing.length, missing }, null, 2))))
    if (parts.reduce((sum, { size }) => sum + size + 1_000, 0) > 0xffff_ffff || parts.length > 0xffff) throw new No('That is more than one archive holds.')
    saved(parts, `scope-${made.slice(0, 10)}.zip`)
    says({ is: 'saved', of: '', count: missing.length })
  }
  void all().catch((e: unknown) => says(signal.aborted ? { is: 'stopped', of: '', count: 0 } : { is: 'no', of: e instanceof No ? e.message : 'It could not be read to the end.', count: 0 }))
  return stop
}
