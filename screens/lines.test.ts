import { expect, test } from 'bun:test'
import { places, type Line } from './host/lines.ts'

const one = (nth: number, was: string, now: string, id = String(nth + 1)): Line => ({ id, nth, was, now })
/** What the text says once all of it is back. A line of its own begins with a plus. */
const back = (lines: Line[], there: string[], ids = there.map((_, i) => String(i + 1))) => {
  const out = places(lines, there.map((text, i) => ({ id: ids[i]!, text }))), after = new Map<number, string[]>(), now = [...there]
  let last = there.length - 1
  for (const it of out) if (it?.i !== undefined) { now[it.i] = it.text; last = it.i } else if (it) after.set(last, [...(after.get(last) ?? []), `+${it.text}`])
  return now.flatMap((text, i) => [text, ...(after.get(i) ?? [])])
}

test('a line that nobody had heard goes back where it stood', () => {
  expect(back([one(1, 'Bring the key', 'Bring the key to Kim')], ['Call Adam', 'Bring the key'])).toEqual(['Call Adam', 'Bring the key to Kim'])
  expect(back([one(0, '', 'First')], [''])).toEqual(['First'])
  expect(back([one(0, 'First', 'First and')], ['First and'])).toEqual(['First and'])
})
test('a line that a colleague has put above stays, and nothing stands there twice', () => {
  const mine = [one(0, 'Call Adam', 'Call Adam'), one(1, 'Bring the key', 'Bring the key to Kim')]
  expect(back(mine, ['New', 'Call Adam', 'Bring the key'], ['9', '1', '2'])).toEqual(['New', 'Call Adam', 'Bring the key to Kim'])
  // Loaded anew, the lines may have other numbers.
  expect(back(mine, ['New', 'Call Adam', 'Bring the key'])).toEqual(['New', 'Call Adam', 'Bring the key to Kim'])
})
test('what a colleague wrote in the same line stays beside it', () => {
  expect(back([one(0, 'Call Adam', 'Call Adam on Friday')], ['Please: Call Adam'])).toEqual(['Please: Call Adam on Friday'])
  expect(back([one(0, 'Call Adam', 'Call Adam on Friday')], ['Call Adam at home'])).toEqual(['Call Adam on Friday at home'])
  expect(back([one(0, 'Call Adam today', 'Call Adam and Kim today')], ['Please call Adam today'])).toEqual(['Please call Adam and Kim today'])
  expect(back([one(0, 'Call Adam', 'Call Adam on Friday')], ['Bring the key'])).toEqual(['Bring the key', '+ on Friday'])
})
test('letters whose line has gone stand on a line of their own, and what only went is not said', () => {
  expect(back([one(1, 'Bring the key', 'Bring the key to Kim')], ['Call Adam'])).toEqual(['Call Adam', '+ to Kim'])
  expect(back([one(1, 'Bring the key', 'Bring')], ['Call Adam'])).toEqual(['Call Adam'])
})
test('what the last program had not kept yet is there again', () => {
  expect(back([one(0, 'Bring the key', 'Bring the key to Kim')], ['Bring the'])).toEqual(['Bring the key to Kim'])
})
test('a new line comes after the one that it was made under, wherever that stands now', () => {
  const mine = [one(0, 'Call Adam', 'Call Adam'), { ...one(1, '', 'and Kim', '-1'), new: true }, { ...one(2, '', '', '-2'), new: true }]
  expect(back(mine, ['Call Adam', 'Bring the key'])).toEqual(['Call Adam', '+and Kim', '+', 'Bring the key'])
  expect(back(mine, ['New', 'Call Adam', 'Bring the key'], ['9', '1', '2'])).toEqual(['New', 'Call Adam', '+and Kim', '+', 'Bring the key'])
  expect(back(mine, ['Bring the key'], ['2'])).toEqual(['Bring the key', '+and Kim', '+'])
})
