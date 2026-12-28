import { expect, test } from 'bun:test'
import { stays } from './host/picture.ts'

test('what stays of a picture has the shape that was asked for, and lies within it', () => {
  const middle = { across: 50, down: 50, closer: 100 }
  expect(stays(1600, 900, { wide: 0, high: 0, ...middle })).toEqual({ x: 0, y: 0, w: 1000, h: 1000 })
  expect(stays(1600, 900, { wide: 1, high: 1, ...middle })).toEqual({ x: 219, y: 0, w: 563, h: 1000 })
  expect(stays(900, 1600, { wide: 16, high: 9, ...middle, down: 0 })).toEqual({ x: 0, y: 0, w: 1000, h: 316 })
  expect(stays(1600, 900, { wide: 0, high: 0, across: 100, down: 100, closer: 200 })).toEqual({ x: 500, y: 500, w: 500, h: 500 })
  // The server wants at least eighty thousandths.
  // One that is cut already is moved by what stays of it alone.
  expect(stays(1600, 900, { wide: 563, high: 1000, across: 100, down: 50, closer: 100, own: true })).toEqual({ x: 437, y: 0, w: 563, h: 1000 })
  for (const closer of [100, 400]) { const { x, y, w, h } = stays(10_000, 100, { wide: 1, high: 1, across: 100, down: 0, closer }); expect([w >= 80, h >= 80, x + w <= 1000, y + h <= 1000]).toEqual([true, true, true, true]) }
})
