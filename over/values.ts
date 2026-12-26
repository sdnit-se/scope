// How PostgreSQL writes a value, and how it stands in SQLite. See LAYOUT: times are 27 characters in UTC, money is hundredths with its currency
// beside it, yes and no are 1 and 0, several values are a JSON list, and a list that somebody has emptied is an empty one.

/** What was not brought over to the last digit, with where it is. */
export const rounded: string[] = []

/** SQL that gives a column of PostgreSQL as text, in the form that SQLite keeps. */
export function asked(column: string, type: string, at = "t"): string[] {
  // One in brackets is worked out there, and has no column.
  const it = column[0] === "(" ? column : `${at}."${column}"`
  switch (type) {
    case "timestamptz": return [`to_char(${it} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`]
    case "price": return [`trim_scale((${it}).amount)::text`, `(${it}).currency`]
    case "numeric": return [`trim_scale(${it})::text`]
    case "bool": return [`${it}::int::text`]
    case "_text": case "_uuid": return [`to_json(${it})::text`]
    default: return [`${it}::text`]
  }
}

/** A number in its shortest form, as a whole one where it is one. */
export function number(text: string, where: string): number | bigint {
  if (/^-?\d+$/.test(text)) { const whole = BigInt(text); return whole >= -9007199254740991n && whole <= 9007199254740991n ? Number(whole) : whole }
  const value = Number(text)
  if (plain(String(value)) !== plain(text)) rounded.push(`${where}: ${text} is ${value}`)
  return value
}
const plain = (text: string) => { const [, sign, whole, part = "", power = "0"] = text.match(/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/i) ?? []; if (whole === undefined) return text; const digits = whole + part, at = whole.length + Number(power); const full = digits.padEnd(Math.max(at, digits.length), "0").padStart(digits.length - Math.min(at, 0), "0"), dot = Math.max(at, 0); return `${sign}${full.slice(0, dot).replace(/^0+(?=\d)/, "") || "0"}.${full.slice(dot).replace(/0+$/, "")}` }

export function hundredths(text: string, where: string): number {
  const [, sign, whole, part = ""] = text.match(/^(-?)(\d+)(?:\.(\d+))?$/) ?? []
  if (whole === undefined) throw new Error(`${where} is no amount: ${text}`)
  const more = part.padEnd(3, "0"), exact = Number(whole) * 100 + Number(more.slice(0, 2)) + (Number(more[2]) >= 5 ? 1 : 0)
  if (/[1-9]/.test(part.slice(2))) rounded.push(`${where}: ${text} is ${exact / 100}`)
  return sign ? 0 - exact : exact
}

/** JSON without the spaces that PostgreSQL puts between its parts, and otherwise as it is, down to the last digit. */
export const tight = (json: string) => json.replace(/"(?:[^"\\]|\\.)*"|\s+/g, (one) => (one[0] === '"' ? one : ""))

export type Json = null | boolean | number | string | Json[] | { [name: string]: Json }

/** A value as history holds it, in the form that the new one tells it. */
export function told(value: Json, type: string): Json {
  if (value === null || value === undefined) return null
  // Of a secret history says only whether there was one.
  if (type === "secret") return value === false ? null : true
  if (type === "time" && typeof value === "string") return moment(value)
  if (type === "money" && typeof value === "object" && !Array.isArray(value)) return value.amount === null || value.amount === undefined ? null : { amount: hundredths(String(plain(String(value.amount))).replace(/\.$/, ""), "history") / 100, currency: value.currency }
  return value
}
/** 27 characters, whatever way it was written. */
export function moment(text: string): string {
  const [, day, clock, part = "", zone] = text.match(/^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d:\d\d)(?:\.(\d+))?(Z|[+-]\d\d(?::?\d\d)?)$/) ?? []
  if (!day) return text
  const at = new Date(`${day}T${clock}${zone === "Z" ? "Z" : zone.length === 3 ? `${zone}:00` : zone}`)
  return `${at.toISOString().slice(0, 19)}.${part.slice(0, 6).padEnd(6, "0")}Z`
}
export const same = (one: Json, other: Json): boolean => JSON.stringify(ordered(one)) === JSON.stringify(ordered(other))
const ordered = (value: Json): Json => (Array.isArray(value) ? value.map(ordered) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, one]) => [name, ordered(one)])) : value ?? null)
