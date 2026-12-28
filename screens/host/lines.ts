// Which line of a text is which, when somebody has written in one while nobody heard of it, and the text has become another meanwhile.
export const THING = '\ufffc'
/** A line that nobody has heard: what the program had said there last, what it says now, and which it was. */
export type Line = { id: string; nth: number; was: string; now: string }
/** How much of the two is the same in front and at the end. */
export const same = (was: string, now: string): [number, number] => {
  let front = 0, back = 0
  while (front < was.length && front < now.length && was[front] === now[front]) front++
  while (back < was.length - front && back < now.length - front && was.at(-1 - back) === now.at(-1 - back)) back++
  return [front, back]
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
/** Where each of those stands now, and what it is to say. A colleague may have put lines in, taken some away or changed one. */
export const places = (all: Line[], there: { id: string; text: string }[]) => {
  const taken = new Set<number>(), at = new Map<number, { i: number; text: string }>(), left: string[] = []
  const puts = (one: Line, i: number, text: string) => { taken.add(i); at.set(one.nth, { i, text }) }
  const free = (fits: (it: { id: string; text: string }, i: number) => boolean, near: number) => there.map((_, i) => i).filter((i) => !taken.has(i) && fits(there[i]!, i)).sort((a, b) => Math.abs(a - near) - Math.abs(b - near))[0]
  const later = all.filter((one) => { const i = free((it) => it.id === one.id && (it.text === one.was || it.text === one.now), one.nth); if (i !== undefined) puts(one, i, one.now); return i === undefined })
  for (const one of later) {
    const same = one.was ? free((it) => it.text === one.was, one.nth) : undefined
    if (same !== undefined) { puts(one, same, one.now); continue }
    const i = free((it) => it.id === one.id, one.nth), text = i === undefined ? undefined : beside(one.was, one.now, there[i]!.text)
    if (i !== undefined && text !== undefined) puts(one, i, text); else if (letters_of(one.was, one.now)) left.push(letters_of(one.was, one.now))
  }
  return { at, left }
}
