import { expect, test } from "bun:test"
import { hundredths, moment, number, rounded, same, tight, told } from "./values.ts"

test("a moment has 27 characters in UTC, however it was written", () => {
  expect(moment("2026-12-25T09:01:07.04+00:00")).toBe("2026-12-25T09:01:07.040000Z")
  expect(moment("2026-07-01 00:30:00+02")).toBe("2026-06-30T22:30:00.000000Z")
  expect(moment("2026-12-25T09:01:07.123456Z")).toBe("2026-12-25T09:01:07.123456Z")
  expect(moment("not a time")).toBe("not a time")
})

test("money is whole hundredths, and what had more decimals is told of", () => {
  rounded.length = 0
  expect(["0", "1250.5", "-500", "0.01", "99.99", "1234567.89"].map((one) => hundredths(one, "x"))).toEqual([0, 125050, -50000, 1, 9999, 123456789])
  expect(rounded).toEqual([])
  expect(hundredths("12.345", "x")).toBe(1235)
  expect(rounded).toHaveLength(1)
})

test("a number stays what it was, and what a double cannot hold is told of", () => {
  rounded.length = 0
  expect(["5", "0.35", "0.00000095", "-1", "1000000", "33.333333333333336"].map((one) => number(one, "x"))).toEqual([5, 0.35, 9.5e-7, -1, 1_000_000, 33.333333333333336])
  expect(rounded).toEqual([])
  number("0.12345678901234567890123", "x")
  expect(rounded).toHaveLength(1)
})

test("JSON loses its spaces and nothing else", () => {
  expect(tight('{"a": 1.10, "b": [1, 2, {"c": " x: \\" y "}], "åä ö": null}')).toBe('{"a":1.10,"b":[1,2,{"c":" x: \\" y "}],"åä ö":null}')
})

test("history tells a value as the new one does", () => {
  expect(told({ amount: 50000, currency: "SEK" }, "money")).toEqual({ amount: 50000, currency: "SEK" })
  expect(told({ amount: 1250.5, currency: "SEK" }, "money")).toEqual({ amount: 1250.5, currency: "SEK" })
  expect(told([], "choices")).toEqual([])
  expect(told("2026-12-25T09:01:07+00:00", "time")).toBe("2026-12-25T09:01:07.000000Z")
  expect(same({ a: 1, b: [2] }, { b: [2], a: 1 })).toBe(true)
})
