import type { Line } from './lines.ts'

export type Owed = { at: number; path: string; who?: string; value?: string; typed?: boolean; from?: number | null; to?: number | null; lines?: Line[]; marks?: [number, number, number, number]; kept: boolean }
type Field = HTMLInputElement | HTMLTextAreaElement
export const is_field = (node: unknown): node is Field => node instanceof HTMLTextAreaElement || node instanceof HTMLInputElement && !['checkbox', 'radio', 'file', 'button', 'submit', 'range', 'color'].includes(node.type)
const LASTS = 600_000, NAME = 'scope.owed'

export const owes = (texts: { owes(here: HTMLElement): Pick<Owed, 'lines' | 'marks'> | undefined; pays(here: HTMLElement, it: Owed, on: () => boolean, nth: number): void }, tell: (node: HTMLElement, text: string) => void, path: () => string, who: () => string | undefined) => {
  const whose = new WeakMap<Element, string>(), typed = new Set<Field>(), all = new Map<string, Owed>(), tries = new Map<string, number>(), from = new Map<string, HTMLElement>()
  const one = (node: HTMLElement, me?: string): Owed | undefined => {
    const has = { at: Date.now(), path: path(), who: me }
    if (!is_field(node)) { const it = texts.owes(node); return it && { ...has, ...it, kept: true } }
    const active = document.activeElement === node
    if (!typed.has(node) && !active) return undefined
    return { ...has, value: node.value, typed: typed.has(node), from: active ? node.selectionStart : null, to: active ? node.selectionEnd : null, kept: node.dataset.keeps !== undefined && node.type !== 'password' }
  }
  const named = (id: string) => `${path()} ${id}`
  const fields = (root: ParentNode) => root.querySelectorAll<HTMLElement>('input,textarea,[contenteditable=true]')
  return {
    all, whose, fields,
    hears: (node: EventTarget | null) => { if (is_field(node)) typed.add(node) },
    heard: (node: EventTarget | null) => { typed.delete(node as Field) },
    takes: (root: ParentNode) => {
      const me = who()
      for (const node of fields(root)) { const id = whose.get(node), it = id && one(node, me); if (!id) continue; if (it) { all.set(named(id), it); from.set(named(id), node) } else if (from.get(named(id)) === node) all.delete(named(id)) }
      for (const node of typed) if (!node.isConnected) typed.delete(node)
    },
    pays: (root: ParentNode, on: () => boolean) => {
      try {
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
    keeps: () => {
      const some = [...all].filter(([, it]) => it.kept && (it.typed || it.lines))
      try { if (some.length) sessionStorage.setItem(NAME, JSON.stringify(some)); else sessionStorage.removeItem(NAME) } catch (e) { console.warn(e) }
    },
    again: () => {
      try { for (const [id, it] of JSON.parse(sessionStorage.getItem(NAME) ?? '[]') as [string, Owed][]) all.set(id, it) } catch { }
      sessionStorage.removeItem(NAME)
    },
    forgets: () => { all.clear(); typed.clear(); sessionStorage.removeItem(NAME) },
  }
}
