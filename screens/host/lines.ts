// Which line of a text is which, when somebody has written in one while nobody heard of it, and the text has become another meanwhile.
export const THING = '\ufffc'
/** A line that nobody has heard: what the program had said there last, what it says now, and which it was. One that is `new` has been made since. */
export type Line = { id: string; nth: number; was: string; now: string; new?: boolean }
/** How much of the two is the same in front and at the end. */
export const same = (was: string, now: string): [number, number] => {
  let front = 0, back = 0
  while (front < was.length && front < now.length && was[front] === now[front]) front++
  while (back < was.length - front && back < now.length - front && was.at(-1 - back) === now.at(-1 - back)) back++
  // Half of a sign is none, such as of two faces that begin alike.
  if (front && /[\ud800-\udbff]/.test(was[front - 1]!) && (front < was.length || front < now.length)) front--
  if (back && /[\udc00-\udfff]/.test(was.at(-back)!) && (back < was.length || back < now.length)) back--
  return [front, back]
}
/** How a line comes from one to the other, piece by piece between what stands in it, such as a name that leads somewhere. That stays only where the letters beside it are not all told at once. Each with where the caret is. */
export const steps = (was: string, now: string): { text: string; at: number }[] => {
  const a = was.split(THING), b = now.split(THING), out: { text: string; at: number }[] = []
  if (a.length < 2 || a.length !== b.length) return [{ text: now, at: now.length }]
  for (const [i, part] of b.entries()) if (part !== a[i]) { a[i] = part; out.push({ text: a.join(THING), at: a.slice(0, i + 1).join(THING).length }) }
  return out
}
/** Where a line that somebody has cut is to be cut for what stands in its end to go along: `kept` is what it says now, and `end` what the new line says. */
export const cut_at = (was: string, kept: string, end: string): number | undefined => {
  const next = was.split(THING).slice(0, kept.split(THING).length).join(THING).length, back = same(was, end)[1]
  if (end.includes(THING)) return next < was.length ? next : undefined
  return back && kept.length < was.length ? was.length - back : undefined
}
/** What somebody wrote in a line that has become another one meanwhile, beside what a colleague did there. Nothing when it has no place there. */
const beside = (was: string, now: string, there: string): string | undefined => {
  if (there === was || there === now || was.startsWith(there) && there) return now
  const whole = was ? there.indexOf(was) : -1
  if (whole >= 0) return there.slice(0, whole) + now + there.slice(whole + was.length)
  const [front, back] = same(was, now)
  const gone = was.slice(front, was.length - back), put = now.slice(front, now.length - back)
  for (const at of [...(there.startsWith(was.slice(0, front)) && front ? [front] : []), ...(back && there.endsWith(was.slice(was.length - back)) ? [there.length - back - gone.length] : [])])
    if (at >= 0 && there.slice(at, at + gone.length) === gone) return there.slice(0, at) + put + there.slice(at + gone.length)
  return undefined
}
/** The letters of that alone, for a line of their own. */
const letters_of = (was: string, now: string) => {
  const [front, back] = same(was, now)
  return now.slice(front, now.length - back).replaceAll(THING, '')
}
/** Where each of those stands now, and what it is to say. A colleague may have put lines in, taken some away or changed one. What has no place there comes on a line of its own after the one before it,
 * and nothing where no letter would be lost. */
export const places = (all: Line[], there: { id: string; text: string }[]) => {
  const taken = new Set<number>(), out: ({ i?: number; text: string } | undefined)[] = all.map((one) => (one.new ? { text: one.now } : undefined))
  const free = (fits: (it: { id: string; text: string }) => boolean, near: number) => there.map((_, i) => i).filter((i) => !taken.has(i) && fits(there[i]!)).sort((a, b) => Math.abs(a - near) - Math.abs(b - near))[0]
  const puts = (fits: (one: Line) => ((it: { id: string; text: string }) => boolean) | undefined, says: (one: Line, there: string) => string | undefined) => {
    for (const [k, one] of all.entries()) {
      const is = out[k] ? undefined : fits(one), i = is && free(is, one.nth), text = i === undefined ? undefined : says(one, there[i]!.text)
      if (i !== undefined && text !== undefined) { taken.add(i); out[k] = { i, text } }
    }
  }
  puts((one) => (it) => it.id === one.id && (it.text === one.was || it.text === one.now), (one) => one.now)
  puts((one) => (one.was ? (it) => it.text === one.was : undefined), (one) => one.now)
  puts((one) => (it) => it.id === one.id, (one, there) => (one.was === one.now ? there : beside(one.was, one.now, there)))
  for (const [k, one] of all.entries()) { const text = letters_of(one.was, one.now); if (!out[k] && text) out[k] = { text } }
  return out
}
