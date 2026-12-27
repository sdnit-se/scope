import { expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { opened } from '../host/letter.ts'

// The program that people get, after `screens/make`, draws each letter to the byte as the server does. What that is `draw_tests.blood` holds the server to.
const read = (file: string) => Bun.file(`${import.meta.dir}/${file}`)
test('letter.wasm draws what the server draws', async () => {
  const name = readdirSync(`${import.meta.dir}/../dist`).find((one) => /(^|\.)letter\.wasm$/.test(one))!
  const draws = opened(await WebAssembly.instantiate(await WebAssembly.compile(await read(`../dist/${name}`).arrayBuffer()), {}))
  const values = { firstName: 'Anna', company: 'Exempel AB', title: 'IT-chef', ownerName: 'Vera H.', month: 'NOVEMBER', bookingLink: 'https://example.com' }
  const { design, mail, brand } = await read('words.json').json(), rooms = (await read('../../server/designer/room.json').json()) as { design: object; sections: object[] }[]
  const plain = JSON.parse(/PLAIN_BRAND: str = """\s*([\s\S]*?)"""/.exec(await read('../../server/designer/draw.blood').text())![1]!.replace(/\n\s*/g, ''))
  const asks = [...rooms.map((one) => ({ design: one.design, mail: { sections: one.sections }, brand: plain, values })), { design, mail, brand, values }, { design, brand }]
  const hashes = asks.map((one) => new Bun.CryptoHasher('sha256').update(draws(JSON.stringify(one))).digest('hex'))
  expect(hashes).toEqual(await read('drawn.json').json())
  expect(draws('no letter')).toBe('')
})
