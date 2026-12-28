// What somebody writes while there is no program to hear of it: it has fallen and the next one has not begun, or has not come so far that the field stands on the page again. The letters are in
// the browser's own field all the while. Here it is written down which field that was, and the program that comes hears of it as if it had just been typed.
import type { Line } from './lines.ts'

/** A text has the lines that nobody has heard, and where its caret stood among them. A field has what stands in it, and `kept` is whether this browser keeps that anyway. */
export type Owed = { at: number; path: string; who?: string; value?: string; typed?: boolean; from?: number | null; to?: number | null; lines?: Line[]; marks?: [number, number, number, number]; kept: boolean }
type Field = HTMLInputElement | HTMLTextAreaElement
export const is_field = (node: unknown): node is Field => node instanceof HTMLTextAreaElement || node instanceof HTMLInputElement && !['checkbox', 'radio', 'file', 'button', 'submit', 'range', 'color'].includes(node.type)
const LASTS = 600_000, NAME = 'scope.owed'

export const owes = (texts: { owes(here: HTMLElement): Pick<Owed, 'lines' | 'marks'> | undefined; pays(here: HTMLElement, it: Owed, on: () => boolean, nth: number): void }, tell: (node: HTMLElement, text: string) => void, path: () => string, who: () => string | undefined) => {
  /** Which thing on the page that is, whichever program draws it: the program is asked while it is there. */
  const whose = new WeakMap<Element, string>(), typed = new Set<Field>(), all = new Map<string, Owed>(), tries = new Map<string, number>(), from = new Map<string, HTMLElement>()
  const one = (node: HTMLElement, me?: string): Owed | undefined => {
    const has = { at: Date.now(), path: path(), who: me }
    if (!is_field(node)) { const it = texts.owes(node); return it && { ...has, ...it, kept: true } }
    const active = document.activeElement === node
    if (!typed.has(node) && !active) return undefined
    // A field for a number or an address does not say where its caret is.
    return { ...has, value: node.value, typed: typed.has(node), from: active ? node.selectionStart : null, to: active ? node.selectionEnd : null, kept: node.dataset.keeps !== undefined && node.type !== 'password' }
  }
  /** A field of the same name stands on each customer's page, so it goes by the page too. */
  const named = (id: string) => `${path()} ${id}`
  const fields = (root: ParentNode) => root.querySelectorAll<HTMLElement>('input,textarea,[contenteditable=true]')
  return {
    all, whose, fields,
    hears: (node: EventTarget | null) => { if (is_field(node)) typed.add(node) },
    heard: (node: EventTarget | null) => { typed.delete(node as Field) },
    /** Before a page goes, also one that has just been drawn and not been told all yet. What was taken from a field and says now what the program has heard is owed no more. */
    takes: (root: ParentNode) => {
      const me = who()
      for (const node of fields(root)) { const id = whose.get(node), it = id && one(node, me); if (!id) continue; if (it) { all.set(named(id), it); from.set(named(id), node) } else if (from.get(named(id)) === node) all.delete(named(id)) }
      for (const node of typed) if (!node.isConnected) typed.delete(node)
    },
    /** `on` is whether there is still a program that hears it. One that falls on the same letters over and over is not told of them again: they stay in the field, and go with the next one that is typed. */
    pays: (root: ParentNode, on: () => boolean) => {
      try {
      // It is theirs who wrote it. A colleague who has signed in here since never meets it, and until it is known who that is it waits.
      const me = who()
      for (const node of fields(root)) {
        const mine = whose.get(node), id = mine && named(mine), it = id && all.get(id)
        if (!it) continue
        if (it.who && !me) continue
        all.delete(id)
        if (it.who && it.who !== me || Date.now() - it.at > LASTS) continue
        const n = (tries.get(id) ?? 0) + 1, gives_up = n > 3
        tries.set(id, n)
        if (is_field(node)) {
          const other = it.typed && node.value !== it.value
          if (other) node.value = it.value!
          if (document.activeElement === node && it.from !== null && it.from !== undefined) node.setSelectionRange(it.from, it.to ?? it.from)
          if (other) { typed.add(node); if (!gives_up) { tell(node, it.value!); if (on()) typed.delete(node) } }
        } else texts.pays(node, it, on, n)
        if (!on()) return
        tries.delete(id)
      }
      } finally { if (!all.size) sessionStorage.removeItem(NAME) }
    },
    /** The tab keeps what is owed, from the letter on that nobody has heard: at the end of a page it may be too late, since the next one may read before that has arrived. What this browser would not keep by itself, such as a secret or a confidential note, is not written down here either. */
    keeps: () => {
      const some = [...all].filter(([, it]) => it.kept && (it.typed || it.lines))
      try { if (some.length) sessionStorage.setItem(NAME, JSON.stringify(some)); else sessionStorage.removeItem(NAME) } catch (e) { console.warn(e) }
    },
    again: () => {
      try { for (const [id, it] of JSON.parse(sessionStorage.getItem(NAME) ?? '[]') as [string, Owed][]) all.set(id, it) } catch { /* Another version wrote it. */ }
      sessionStorage.removeItem(NAME)
    },
    forgets: () => { all.clear(); typed.clear(); sessionStorage.removeItem(NAME) },
  }
}
