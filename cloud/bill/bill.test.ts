import { expect, test } from "bun:test"
import { dearer_than, each, month, programs, whole, type Bill } from "./bill.ts"

const none = { requests: 0, read: 0, written: 0, awake: 0, a: 0, b: 0 }

test("a month costs what Cloudflare says in its own examples", () => {
  expect(month({ ...none, requests: 1_500_000, awake: 128_000 }, 1)).toBeCloseTo(0.15)
  expect(month({ ...none, requests: 3_750_000, awake: 11_059_200 }, 1)).toBeCloseTo(137.95)
  expect(month({ ...none, a: 100_000 / 30, b: 10_000_000 }, 30)).toBeCloseTo(104.4)
  expect(month({ ...none, requests: 40_000, read: 5_000_000, written: 100_000, awake: 13_000 }, 25)).toBe(0)
})

test("a thousand programs of agents a month are in the plan, and each one more is a fifth of a cent", () => {
  expect(programs(1_000)).toBe(0)
  expect(programs(30_000)).toBeCloseTo(58)
})

const counted = (read: number, written: number): Bill => ({ files: { a: 1, b: 2 }, logged: 10, requests: 5, begun: 1, bill: { find: { calls: 4, read: read * 4, written: written * 4, asked: 8, questions: { "SELECT small": { times: 4, read: 4, written: 0 }, "SELECT large": { times: 4, read: read * 4 - 4, written: written * 4 } } } } })

test("a call is billed once however many transactions it takes, and files are counted beside", () => {
  expect(whole(counted(100, 2))).toMatchObject({ requests: 5, read: 400, written: 8, a: 1, b: 2 })
})

test("what costs more than it may is named with its dearest question, and a row more or less is nothing", () => {
  const budget = each(counted(100, 2))
  expect(dearer_than(counted(104, 2), budget)).toEqual([])
  const [more, ...rest] = dearer_than(counted(900, 2), budget)
  expect(rest).toEqual([])
  expect(more).toContain("find has 900 rows read each time, and 100 is what it had")
  expect(more).toContain("SELECT large")
  expect(dearer_than(counted(900, 2), {})).toHaveLength(1)
  expect(dearer_than(counted(90, 2), {})).toEqual([])
})
