import { afterEach, expect, test } from 'bun:test'
import { zipped, type Read } from './host/pack.ts'
import { takes, type Said } from './host/taken.ts'

const before = globalThis.fetch
afterEach(() => { globalThis.fetch = before })
Object.assign(globalThis, { location: { origin: 'https://scope.example' } })
type Step = { do: string; with: { kind?: string; trashed?: boolean; after?: string | number; limit: number } }
const LARGE = { status: 400, body: { sentence: 'The answer is too large. Ask for fewer rows or fields.' } }
/** Runs it to its end against a server that answers this, and gives what it said and what a program that opens the zip finds. */
const taken = async (answers: (step: Step) => { status?: number; body?: unknown } | object, files: Record<string, string | undefined | (() => Response)> = {}, stops?: (said: Said) => boolean) => {
  const said: Said[] = [], file = `${process.env.TMPDIR ?? '/tmp'}/scope-taken-${process.pid}.zip`
  let all: Read[] | undefined
  globalThis.fetch = (async (to: string, how?: RequestInit) => {
    if (to !== '/do') { const held = files[to]; if (typeof held === 'function') return held(); return new Response(held ?? 'gone', { status: held === undefined ? 404 : 200 }) }
    const step = (JSON.parse(String(how!.body)) as { steps: Step[] }).steps[0]!, it = answers(step) as { status?: number; body?: unknown }
    return it.status ? Response.json(it.body, { status: it.status }) : Response.json({ answers: [it] })
  }) as unknown as typeof fetch
  await new Promise<void>((done) => {
    const stop = takes([{ kind: 'deal', words: 'Deals', fields: [{ name: 'name', words: 'Name', type: 'text' }, { name: 'amount', words: 'Amount', type: 'money' }, { name: 'company', words: 'Company', type: 'link' }, { name: 'phone', words: 'Phone', type: 'phone' }] }, { kind: 'file', words: 'Files', fields: [{ name: 'name', words: 'Name', type: 'text' }] }],
      (it) => { said.push(it); if (stops?.(it)) stop.abort(); if (['saved', 'stopped', 'no'].includes(it.is)) done() }, (parts) => { all = parts }, [1, 1, 1])
  })
  if (!all) return { said, held: {} as Record<string, string> }
  await Bun.write(file, new Blob(zipped(all)))
  const read = Bun.spawnSync(['python3', '-I', '-c', 'import sys, zipfile, json; z = zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(json.dumps({n: z.read(n).decode() for n in z.namelist()}))', file])
  await Bun.file(file).delete()
  return { said, held: JSON.parse(read.stdout.toString()) as Record<string, string> }
}
const deals = [{ id: 'd1', name: 'Roof, new', amount: { amount: 1250.5, currency: 'SEK' }, company: { id: 'c1', name: 'Halden' }, phone: '+4520123456' }, { id: 'd2', name: '=SUM(1)', amount: null, company: null }]
const finds = ({ with: ask }: Step) => {
  const all = ask.kind === 'file' ? (ask.trashed ? [{ id: 'f2', name: 'old.pdf' }] : [{ id: 'f1', name: 'a/b.pdf' }]) : ask.trashed ? [] : deals
  const from = ask.after ? all.findIndex(({ id }) => id === ask.after) + 1 : 0
  return { rows: all.slice(from, from + ask.limit) }
}

test('everything is one archive: a table for each kind with those in the trash, the whole history and every file, and one that cannot be read is named', async () => {
  // Between two lines that are open there is a stretch of history that is closed to whoever reads.
  const parts: Record<number, object> = { 0: { changes: [{ n: 7 }], upto: 9 }, 9: { changes: [], upto: 20 }, 20: { changes: [{ n: 21 }, { n: 30 }] } }
  const { said, held } = await taken((step) => step.do === 'changes' ? parts[step.with.after as number]! : finds(step), { '/file/f1': 'hej' })
  expect(Object.keys(held)).toEqual(['manifest.json', 'deal.csv', 'file.csv', 'history.jsonl', 'files/f1/a_b.pdf'])
  expect(held['deal.csv']).toBe('\ufeffid,name,amount_amount,amount_currency,company,phone\r\nd1,"Roof, new",1250.5,SEK,c1,+4520123456\r\nd2,› =SUM(1),,,,\r\n')
  expect(held['file.csv']).toBe('\ufeffid,name\r\nf1,a/b.pdf\r\nf2,old.pdf\r\n')
  expect(held['history.jsonl']).toBe('{"n":7}\n{"n":21}\n{"n":30}\n')
  expect(JSON.parse(held['manifest.json']!)).toMatchObject({ history: 3, files: 1, missing: ['files/f2/old.pdf'] })
  expect(said.at(-1)).toEqual({ is: 'saved', of: '', count: 1 })
})

test('what is more than one answer holds is asked for in smaller parts, rows and history alike', async () => {
  const { said, held } = await taken((step) => step.with.limit > (step.do === 'changes' ? 3 : 1) ? LARGE : step.do === 'changes' ? { changes: [{ n: 1 }] } : finds(step))
  expect(held['deal.csv']!.split('\r\n').length).toBe(4)
  expect(held['history.jsonl']).toBe('{"n":1}\n')
  expect(said.at(-1)!.is).toBe('saved')
})

test('it stops when somebody says so, and says why when it cannot go on, and saves nothing then', async () => {
  const stopped = await taken((step) => step.do === 'changes' ? { changes: [] } : finds(step), {}, ({ count }) => count === 2)
  expect(stopped.said.at(-1)!.is).toBe('stopped'); expect(stopped.held).toEqual({})
  const no = await taken((step) => step.do === 'changes' ? { status: 403, body: { sentence: 'Your role may not see that.' } } : finds(step))
  expect(no.said.at(-1)).toEqual({ is: 'no', of: 'Your role may not see that.', count: 0 }); expect(no.held).toEqual({})
  // A server that gives the same again would never come to an end.
  const same = await taken((step) => step.do === 'changes' ? { changes: [], upto: 0 } : { rows: [{ id: 'd1', name: 'Roof' }] })
  expect(same.said.at(-1)!.of).toBe('It could not be read to the end.')
})

test('a line that is lost for a while costs nothing, neither a table nor a file, and one that stays lost stops it', async () => {
  let away = 0
  const flickers = () => { if (away++ % 3 < 2) throw new TypeError('no network') }
  const { said, held } = await taken((step) => { flickers(); return step.do === 'changes' ? { changes: [{ n: 1 }] } : finds(step) }, { '/file/f1': () => { flickers(); return new Response('hej') }, '/file/f2': () => { flickers(); return new Response('då') } })
  expect(said.at(-1)).toEqual({ is: 'saved', of: '', count: 0 })
  expect([held['files/f1/a_b.pdf'], held['files/f2/old.pdf']]).toEqual(['hej', 'då'])
  const gone = await taken((step) => step.do === 'changes' ? { changes: [] } : finds(step), { '/file/f1': () => { throw new TypeError('no network') } })
  expect(gone.said.at(-1)).toEqual({ is: 'no', of: 'Scope cannot be reached. Try again.', count: 0 }); expect(gone.held).toEqual({})
  // One that the server cannot read is named, and the others come along.
  const one = await taken((step) => step.do === 'changes' ? { changes: [] } : finds(step), { '/file/f1': () => new Response('', { status: 500 }), '/file/f2': 'då' })
  expect(one.said.at(-1)).toEqual({ is: 'saved', of: '', count: 1 })
})

test('archive cells protect formula starters and escape a literal text mark', async () => {
  const values = [' =1+2', '\n=1+2', '＝1+2', '› =1+2', '\tBo', ' @Kim', 'plain']
  const { held } = await taken(({ do: action, with: ask }) => action === 'changes' ? { changes: [] } : {
    rows: ask.kind === 'deal' && !ask.after && !ask.trashed ? values.map((name, i) => ({ id: 'd' + i, name })) : [],
  })
  expect(held['deal.csv']!.split('\r\n').slice(1)).toEqual([
    'd0,›  =1+2,,,,', 'd1,"› \n=1+2",,,,', 'd2,› ＝1+2,,,,', 'd3,› › =1+2,,,,', 'd4,"› \tBo",,,,', 'd5,›  @Kim,,,,', 'd6,plain,,,,', '',
  ])
})

test('archive phones are ready for a dialer while the same digits in text stay marked for spreadsheets', async () => {
  const values = ['+46701234567', '+4520123456', '+1+2']
  const { held } = await taken(({ do: action, with: ask }) => action === 'changes' ? { changes: [] } : {
    rows: ask.kind === 'deal' && !ask.after && !ask.trashed ? values.map((phone, i) => ({ id: 'd' + i, name: phone, phone })) : [],
  })
  expect(held['deal.csv']!.split('\r\n').slice(1)).toEqual([
    'd0,› +46701234567,,,,+46701234567', 'd1,› +4520123456,,,,+4520123456', 'd2,› +1+2,,,,› +1+2', '',
  ])
})
