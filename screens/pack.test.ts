import { expect, test } from 'bun:test'
import { zipped } from './host/pack.ts'

test('several files are one zip that other programs open, with names in any language', async () => {
  const bytes = (text: string) => new TextEncoder().encode(text), file = `${process.env.TMPDIR ?? '/tmp'}/scope-pack-${process.pid}.zip`
  await Bun.write(file, new Blob(zipped([{ name: 'everything.html', bytes: bytes('<p>Åsa</p>') }, { name: 'files/1/brev från Åsa.txt', bytes: bytes('hej') }, { name: 'empty', bytes: new Uint8Array(0) }])))
  const read = Bun.spawnSync(['python3', '-I', '-c', 'import sys, zipfile; z = zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print("|".join(f"{n}={z.read(n).decode()}" for n in z.namelist()))', file])
  await Bun.file(file).delete()
  expect(read.stdout.toString().trim()).toBe('everything.html=<p>Åsa</p>|files/1/brev från Åsa.txt=hej|empty=')
})
