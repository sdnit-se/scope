// What a browser gives to nobody but a script, and no more than that: the page is touched as Blood says, and Blood hears what a hand, the server and the clock do.
import { context, failed, pressed, recovered, visited } from './wrong.ts'
import { hands } from './hands.ts'
import { carets, draws, lays, letter, programs } from './letter.ts'
import { href } from './link.ts'
import { names } from './names.ts'
import { packs, type Part } from './pack.ts'
import { closing } from './rows.ts'
import { takes, type Kind } from './taken.ts'
import { is_field, owes } from './owed.ts'
import { writes } from './writes.ts'
import { over_words } from './over.ts'
import { pictured, sha256, type Cut } from './picture.ts'

type Errand =
  | { do: 'Aside'; sheet: string }
  | { do: 'OnClose'; name: string; warn: boolean; value: string }
  | { do: 'Read'; key: string } | { do: 'Download'; name: string; type: string; body: string }
  | { do: 'Stays'; on: boolean }
  | { do: 'Pack'; name: string; parts: Part[] } | { do: 'Take'; kinds: Kind[] }
  | { do: 'Fetch'; id: string; body: string } | { do: 'Pour'; id: string; key: string } | { do: 'StopPour'; id: string; key: string } | { do: 'Picture'; call: string; key: string; of: string; name: string; cut?: Cut | null } | { do: 'Line'; to: string } | { do: 'Ping' } | { do: 'Hang' } | { do: 'Go'; to: string; push: boolean }
  | { do: 'Insert'; node: number; text: string }
  | { do: 'Knock'; name: string; to: string; body: string } | { do: 'Sent'; to: string; forgets?: string[] | null }
  | { do: 'Focus'; node: number; back: boolean; gently: boolean } | { do: 'Again'; node: number } | { do: 'Scroll'; node: number; top: number } | { do: 'Keep'; name: string; value: string; checking: string } | { do: 'Language'; is: string } | { do: 'Copy'; text: string; is_place: boolean } | { do: 'CopyLink' } | { do: 'Chance' } | { do: 'Code' } | { do: 'Digest'; of: string } | { do: 'Anew' } | { do: 'Leave'; to: string }
type Said = { page: (number | string)[]; css: string; then: Errand[]; wake: number }
/** `again` is what a program has fallen on once already. */
type Happened = { what: string; node?: number; text?: string; key?: string; top?: number; high?: number; status?: number; clock?: number; took?: number; again?: boolean }
interface Program {
  memory: WebAssembly.Memory; __wasm_call_ctors?(): void; blood_alloc(size: number, align: number): number; blood_free(at: number, size: number): void
  screens_begin(at: number, size: number, now: number, body: number, long: number): bigint; screens_happened(app: bigint, at: number, size: number, body: number, long: number): number
  screens_saves(app: bigint, light: number): number; screens_where(app: bigint, node: number): bigint; screens_said(app: bigint, at: number, size: number): number
}

const mount = location.pathname.startsWith('/next/') ? '/next' : ''
const here = () => location.pathname.slice(mount.length) + location.search
visited(here())
const root = document.getElementById('page')!, sheet_ = () => document.head.appendChild(document.createElement('style'))
let sheet = sheet_()
const nodes = new Map<number, Node>([[0, root]]), numbers = new WeakMap<Node, number>([[root, 0]]), hears = new WeakMap<Node, Map<string, string[]>>()
const encoder = new TextEncoder(), decoder = new TextDecoder(), kept = 'scope.', svg = 'http://www.w3.org/2000/svg'
let program: Program | undefined, app = 0n, line: WebSocket | undefined, clock: ReturnType<typeof setTimeout> | undefined, composing: { node: Node; was: string; now?: string } | undefined

// ── Between the two ──

const lent = (it: Program, bytes: Uint8Array): [number, number] => {
  if (!bytes.length) return [0, 0]
  const at = it.blood_alloc(bytes.length, 16) >>> 0
  new Uint8Array(it.memory.buffer, at, bytes.length).set(bytes)
  return [at, bytes.length]
}
const back = (it: Program, [at, size]: [number, number]) => { if (size) it.blood_free(at, size) }
const said = (it: Program, app: bigint, size: number) => {
  if (!size) return ''
  const at = it.blood_alloc(size, 16) >>> 0
  it.screens_said(app, at, size)
  const text = decoder.decode(new Uint8Array(it.memory.buffer, at, size))
  it.blood_free(at, size)
  return text
}
/** Which thing on the page that is, whichever program draws it. A browser gives a number of 64 bits with a sign. */
const where = (it: Program, node: number) => BigInt.asUintN(64, it.screens_where(app, node))
const none = new Uint8Array()
/** All that somebody would miss, as it was after the last thing that held, and what has the keyboard. */
let spare = '', aside = '', returns = 0n
/** Where the page is drawn while the one before it still stands, since somebody writes in that and the field has not come in the new one: out of sight, with the looks of the old one and what is to be done once it is shown. */
let behind: { ground: HTMLElement; looks: HTMLStyleElement; then: Errand[]; until: number; timer?: ReturnType<typeof setInterval> } | undefined
/** Whether nobody hears now of what is done on the page that one sees. */
const gone = () => !program || !!behind
export const tell = (what: Happened, body = none) => {
  // While it is begun anew nothing is heard. What comes from the server then is asked for again.
  if (!program) return
  // What is pressed on a page that is about to go is a thing that the new program does not know by that number. To go elsewhere is always heard.
  if (behind) { if (what.what === 'go' || what.what === 'back') swaps(); else if (what.node) return }
  // Whoever goes elsewhere has written all that they will here.
  // Ctrl Z beside a text takes back the last thing that was done, which may be a point that was ticked in it just now.
  if (what.what === 'go' || what.what === 'back' || what.key === 'Escape' || what.key === 'Mod+z' && (document.activeElement as HTMLElement | null)?.contentEditable !== 'true') written.all_rest()
  let about = 0n
  try {
    if (what.what === 'back') visited(here())
    if (what.node) about = where(program, what.node)
    const head = lent(program, encoder.encode(JSON.stringify({ ...what, report: here().startsWith('/settings/wrong') ? context(file('screens.wasm')) : undefined, focus: behind ? 0 : numbers.get(document.activeElement ?? root) ?? 0, marked: behind ? '' : written.marked(), now: Date.now() }))), rest = lent(program, body)
    const size = program.screens_happened(app, ...head, ...rest)
    back(program, head); back(program, rest)
    does(said(program, app, size))
    if (program) spare = said(program, app, program.screens_saves(app, 1))
    if (behind) looks_in(); else if (owed.all.size) queueMicrotask(pays)
  } catch (e) { void falls(e, what, about) }
}

// ── What the page becomes ──

const put = (node: Node, parent: Node, before: Node | null) => {
  // What moves keeps its caret, what plays goes on, and nobody is told that the keyboard has left.
  if (node.isConnected && 'moveBefore' in parent) { (parent as Node & { moveBefore(node: Node, before: Node | null): void }).moveBefore(node, before); return }
  const active = node.isConnected && node.contains(document.activeElement) ? (document.activeElement as HTMLElement) : undefined
  parent.insertBefore(node, before)
  active?.focus({ preventScroll: true })
}
/** What comes to stand before what somebody writes, such as a note that was refused, leaves that as it is, and the caret where it was in it. */
const becomes = (node: HTMLInputElement | HTMLTextAreaElement, was: string, now: string) => {
  const { value, selectionStart } = node, before = now.endsWith(was) ? now.slice(0, now.length - was.length) + (!was && now && value ? '\n\n' : '') : undefined
  node.value = before === undefined ? now : before + value
  if (document.activeElement === node && selectionStart !== null) { const at = selectionStart + (before?.length ?? 0); node.setSelectionRange(at, at) }
}
/** Pictures that somebody has put in a text here, by the address that they get. */
const own = new Map<string, string>()
const attribute = (node: Element, name: string, value: string | undefined) => {
  if (name === 'title' && !(node instanceof HTMLIFrameElement)) name = 'data-hint'
  if (name === 'on') {
    const all = new Map<string, string[]>()
    for (const one of (value ?? '').split(' ')) { const [what = '', keys = ''] = one.split(':'); all.set(what, [...(all.get(what) ?? []), ...keys.split(',')]) }
    hears.set(node, all); return
  }
  if (name === 'letter' || name === 'letter-page') { letter(node as HTMLIFrameElement, name, value ?? ''); return }
  // What stands in a field is left alone while somebody writes in it, unless the page has made it something else.
  if (name === 'value' && (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement)) {
    if (node === composing?.node) composing.now = value ?? ''
    else if (node.value !== (value ?? '')) becomes(node, node.value, value ?? '')
    return
  }
  if (name === 'letters') { written.letters(node as HTMLElement, value ?? '[]'); return }
  if (name === 'marked') { written.marks(node as HTMLElement, value ?? ''); return }
  if (name === 'data-unsaved') { written.unsaved(node as HTMLElement, value); return }
  if (name === 'copies') { written.copies(node as HTMLElement, value ?? '[]'); return }
  if (name === 'contenteditable') { written.opens(node as HTMLElement); fresh.push(node as HTMLElement) }
  // A sign leads to its drawing in the page, and all else to an address.
  if (name === 'href' && value !== undefined) {
    if (node.tagName === 'use') void drawings(firstSigns.has(value.slice(1)) ? 'signs.svg' : 'more.svg')
    else value = href(mount, value)
  }
  if (name === 'src' && value !== undefined) value = own.get(value) ?? value
  if (value === undefined) node.removeAttribute(name); else node.setAttribute(name, value)
}
/** Texts of many lines that are written in where they stand. */
const written = writes(root, (node) => numbers.get(node)!, (what) => tell(what), (to) => href(mount, to), gone, () => writes_down())
const owed = owes(written, (node, text) => tell({ what: 'type', node: numbers.get(node)!, text, again: true }), () => stood, () => (spare ? (JSON.parse(spare) as { data: { member?: string } }).data.member ?? undefined : undefined)), fresh: HTMLElement[] = []
carets((target, clientX, clientY) => written.points({ target, clientX, clientY }))
const bars = over_words(root, () => settles())
let changing = false
/** The page that stands there. The address is another one already when somebody has gone back and it has not been drawn. */
let stood = location.pathname
const does = (text: string, anew?: () => void) => { changing = true; try { anew?.(); changes(text) } finally { if (behind) written.drawn(); else { stood = location.pathname; written.settles(); bars() } changing = false; for (const one of fresh.splice(0)) { const id = program && where(program, numbers.get(one)!); if (id) owed.whose.set(one, String(id)) } } }
const changes = (text: string) => {
  if (!text) return
  const { page, css, then, wake } = JSON.parse(text) as Said, opened: HTMLElement[] = [], focused: HTMLElement[] = [], lists: HTMLElement[] = []
  // What the arrows have come to in a list whose field keeps the keyboard.
  let points = ''
  let reveal: HTMLElement | undefined, row: ReturnType<typeof closing>
  if (css) sheet.append(css)
  for (let i = 0; i < page.length; ) {
    const what = page[i] as number, dom = page[i + 1] as number
    if (what === 0) {
      const tag = page[i + 2] as string
      const node = tag === '#' ? document.createTextNode('') : ['svg', 'use', 'path', 'circle', 'rect', 'text'].includes(tag) ? document.createElementNS(svg, tag) : document.createElement(tag)
      nodes.set(dom, node); numbers.set(node, dom); i += 3
      if (tag === 'input' || tag === 'textarea') fresh.push(node as HTMLElement)
    } else if (what === 1) { nodes.get(dom)!.textContent = page[i + 2] as string; i += 3 }
    else if (what === 2) {
      const node = nodes.get(dom) as HTMLElement, name = page[i + 2] as string
      if (name === 'data-rows') row = closing(node, page[i + 3] as string)
      if (row && name === 'data-key') row.leaves(node)
      attribute(node, name, page[i + 3] as string); i += 4
      if (name === 'data-reveal') reveal = node
      if (name === 'aria-activedescendant') points = page[i - 1] as string
      if (name === 'popover') opened.push(node); else if (name === 'autofocus') focused.push(node); else if (name === 'on' && hears.get(node)?.has('scroll')) lists.push(node)
    } else if (what === 3) { attribute(nodes.get(dom) as Element, page[i + 2] as string, undefined); i += 3 }
    else if (what === 4) { put(nodes.get(dom)!, nodes.get(page[i + 2] as number)!, page[i + 3] ? nodes.get(page[i + 3] as number)! : null); i += 4 }
    else { const one = nodes.get(dom)!; row?.leaves(one); away(one); i += 2 }
  }
  row?.play()
  titles.changed()
  for (const one of opened) if (one.isConnected && one.dataset.bar === undefined) shows(one)
  // Safari does not say that one has grown when it becomes larger right after it was opened, such as a list whose names come a moment later.
  for (const one of root.querySelectorAll<HTMLElement>(PLACED)) in_sight(one)
  for (const one of focused) if (one.isConnected) { one.focus(); if (one instanceof HTMLInputElement || one instanceof HTMLTextAreaElement) { if (one.getAttribute('autofocus') === 'end') one.setSelectionRange(one.value.length, one.value.length); else one.select() } }
  lays()
  if (points) document.getElementById(points)?.scrollIntoView({ block: 'nearest' })
  for (const one of then) if (behind && (one.do === 'Focus' || one.do === 'Again' || one.do === 'Scroll')) behind.then.push(one); else errand(one)
  // Go must put the new page in history before it gets its name.
  const title = (mail ? '✉ ' : '') + ((nodes.get(0) as HTMLElement).firstElementChild?.getAttribute('data-title') ?? 'Scope')
  if (document.title !== title) document.title = title
  for (const [node, top] of places) { node.scrollTop = top; if (!node.isConnected || node.scrollTop > top - 1) places.delete(node) }
  // Follow a newly chosen row without taking focus from its reader or undoing a later scroll by hand.
  if (reveal?.isConnected) reveal.scrollIntoView({ block: reveal.getAttribute('data-reveal') === 'start' ? 'start' : 'nearest', inline: 'nearest' })
  // A new list fills the viewport. A list that returns may have stood in a smaller window.
  for (const one of lists) {
    const range = windowOf(one)
    if (range && !range[0] && (!range[1] || range[1] >= innerHeight) && !places.has(one)) continue
    queueMicrotask(() => { if (one.isConnected) measured(one) })
  }
  clearTimeout(clock)
  if (wake >= 0) clock = setTimeout(() => tell({ what: 'tick' }), Math.min(wake, 2_000_000_000))
}
/** The keyboard goes back to what stood before a thing that goes away under it. */
const away = (node: Node) => {
  if (node.contains(document.activeElement)) { const to = (node as Element).previousElementSibling ?? node.parentElement; (to as HTMLElement | null)?.focus?.({ preventScroll: true }) }
  forget(node); (node as ChildNode).remove()
}
const forget = (node: Node) => { if (node instanceof HTMLElement && node.popover) grows.unobserve(node); nodes.delete(numbers.get(node) ?? -1); for (const one of node.childNodes) forget(one) }

// An iPhone and an iPad, which says that it is a Mac.
const apple = /iP(hone|ad)/.test(navigator.userAgent) || navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1
// An iPhone makes the whole page larger when somebody comes to a field with letters below 16 px, and leaves it so. The look has them larger by this.
if (apple) document.documentElement.dataset.apple = ''
/** What is open beside what opened it. One in the middle, from below or beside the rail has its place from its look. */
const PLACED = '[popover]:popover-open:not([data-middle],[data-sheet],[data-beside],[data-bar])'
/** What comes into one that is open may make it larger than the room that it was given. */
const grows = new ResizeObserver((all) => { for (const { target } of all) in_sight(target as HTMLElement) })
/** All of it stays in sight. */
const in_sight = (it: HTMLElement) => {
  const height = it.offsetHeight, right = it.offsetLeft + it.offsetWidth, bottom = it.offsetTop + height
  // From the edge it has all of the window to be as wide as it wants.
  if (right > innerWidth - 4) { it.style.left = 'auto'; it.style.right = '4px' }
  // One that stands over what opened it grows upwards, so that it never comes to lie on that.
  if (it.dataset.over) it.style.top = `${Math.max(4, Math.min(Number(it.dataset.over), high() - 4) - height)}px`
  else if (bottom > high() - 4) it.style.top = `${Math.max(4, high() - height - 4)}px`
}
/** A menu or a calendar beside what opened it, where there is room for it. */
const shows = (it: HTMLElement) => {
  const line = it.dataset.caret === undefined ? undefined : getSelection()?.rangeCount ? getSelection()!.getRangeAt(0).getClientRects()[0] : undefined
  const by = line ?? (it.dataset.beside === undefined && pointed && performance.now() - pointed.at < 500 ? { left: pointed.x, right: pointed.x, top: pointed.y - 4, bottom: pointed.y - 4 } : (it.previousElementSibling ?? it.parentElement)!.getBoundingClientRect())
  it.showPopover()
  // One that lies in the middle of the page, or comes from below on a phone, has its place from its look.
  if (it.dataset.middle !== undefined || it.dataset.sheet !== undefined) return
  const width = it.offsetWidth, height = it.offsetHeight
  // One of the rail's stands beside it, wherever the pointer was a moment ago. From the lower half it goes upwards, since more may come into it.
  if (it.dataset.beside !== undefined) { it.style.left = `${by.right + 8}px`; if (by.top > high() / 2) it.style.bottom = '8px'; else it.style.top = `${by.top}px`; return }
  const under = by.bottom + 4 + height <= high() || by.top < height
  const x = Math.max(4, Math.min(by.left, innerWidth - width - 4))
  it.style.left = `${x}px`
  it.style.transformOrigin = `${Math.max(0, Math.min(width, (by.left + by.right) / 2 - x))}px ${under ? 'top' : 'bottom'}`
  // Held from the top either way, since the window becomes lower when the keyboard of a phone comes up.
  it.dataset.over = under ? '' : `${by.top - 4}`
  it.style.top = `${Math.max(4, under ? Math.min(by.bottom + 4, high() - height - 4) : by.top - height - 4)}px`
  grows.observe(it)
}

// ── What it is asked to do ──

/** Light, dark, or as the computer has it. */
const lights = () => {
  document.documentElement.toggleAttribute('data-folded', localStorage.getItem(kept + 'folded') === 'true')
  const size = (JSON.parse(localStorage.getItem(kept + 'likes') ?? '{}') as { size?: string }).size
  if (size) document.documentElement.dataset.size = size; else delete document.documentElement.dataset.size
  const is = JSON.parse(localStorage.getItem(kept + 'look') ?? '""') as string; if (is) document.documentElement.dataset.theme = is; else delete document.documentElement.dataset.theme }
lights()

/** With each answer goes how far Scope's clock (`Date`, whole seconds) was from this one as it came, and how long it took. Nothing took no time, so 0 is that nobody said. */
const clocks = (date: string | null, began: number) => { const it = Date.parse(date ?? ''); return it ? { clock: it - Date.now(), took: Math.ceil(performance.now() - began) + 1 } : { clock: 0, took: 0 } }
/** A page that goes says so before it is hidden, and the browser drops what it has just asked unless it is told to keep it. */
let leaving = false
const asks = (body: string, began = performance.now()) => fetch('/do', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: (leaving || document.visibilityState === 'hidden') && body.length < 30_000 })
  .then(async (answer) => ({ status: answer.status, ...clocks(answer.headers.get('date'), began), body: new Uint8Array(await answer.arrayBuffer()) })).catch(() => ({ status: 0, clock: 0, took: 0, body: none }))
export type First = {
  name: string; address: string; steps: string; call: string; began: number
  answer: Promise<{ date: string | null; body: Uint8Array<ArrayBuffer> } | undefined>
  received?: Uint8Array<ArrayBuffer>
}
let early: First | undefined
let hidden = document.hidden
let mail = false

/** Letters and digits, each as likely as the others: what would favour the first of them is thrown again. */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', READ_ALOUD = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const chance = (all: string, length: number) => {
  const even = 256 - (256 % all.length)
  let out = ''
  while (out.length < length) for (const one of crypto.getRandomValues(new Uint8Array(64))) if (one < even && out.length < length) out += all[one % all.length]
  return out
}
/** What somebody has picked or dropped, by the key that the program knows it by, and how many are on their way. */
const picked = new Map<string, File>()
let under = 0, asking = 0
const PART = 1_048_576
const pouring = new Map<string, AbortController>()
const pours = async (id: string, file: File) => {
  const controller = new AbortController()
  pouring.set(id, controller)
  let next = 0, status = 200, said = none
  under++
  warn()
  const part = async (n: number) => {
    for (const wait of [300, 1_500, 0]) {
      const answer = await fetch(`/file/${id}/${n}`, { method: 'POST', signal: controller.signal, body: file.slice(n * PART, (n + 1) * PART) }).catch(() => undefined)
      if (controller.signal.aborted || answer?.ok) return
      if (!wait || (answer && answer.status < 500)) { status = answer?.status ?? 0; said = answer ? new Uint8Array(await answer.arrayBuffer()) : none; return }
      await new Promise((go) => setTimeout(go, wait))
    }
  }
  await Promise.all([0, 1, 2].map(async () => { while (!controller.signal.aborted && status === 200 && next * PART < file.size) await part(next++) }))
  under--
  warn()
  pouring.delete(id)
  if (controller.signal.aborted) return
  if (status === 200) for (const [key, one] of picked) if (one === file) picked.delete(key)
  tell({ what: 'poured', text: id, status }, said)
}
/** Reads everything for the archive, one at a time. Without kinds it stops the one that is being read. */
let taking: AbortController | undefined
const takes_all = (kinds: Kind[]) => {
  taking?.abort()
  if (!kinds.length) return
  under++; warn()
  const mine = takes(kinds, ({ is, of, count }) => {
    if (is === 'saved' || is === 'stopped' || is === 'no') { under--; warn(); if (taking === mine) taking = undefined; else return }
    if (taking === mine || !taking) tell({ what: 'taking', key: is, text: of, status: count })
  })
  taking = mine
}
/** The browser asks whoever leaves while something is on its way that would be lost with the page. */
const stays = (event: Event) => event.preventDefault()
let onClose: Extract<Errand, { do: 'OnClose' }> | undefined
const warn = () => {
  if (under || onClose?.warn) addEventListener('beforeunload', stays)
  else removeEventListener('beforeunload', stays)
}
addEventListener('pagehide', (event) => {
  if (onClose?.value && !event.persisted) localStorage.setItem(kept + onClose.name, onClose.value)
})
const taken = (node: Node | undefined, all: Iterable<File>) => {
  const some = [...all].map((file) => { const key = crypto.randomUUID(); picked.set(key, file); return { key, name: file.name, size: file.size, type: file.type } })
  if (node && some.length) tell({ what: 'files', node: numbers.get(node)!, text: JSON.stringify(some) })
}

let disconnected = false
// A bounded read from the same file store as a picture. Never follow a redirect.
/** The files that are being read, by where they are. What waits for one that is on its way already hears the same answer. */
const reading = new Map<string, AbortController>()
const readFile = async (path: string, controller: AbortController) => {
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(path, { redirect: 'error', signal: controller.signal })
    const limit = 8_000_000
    if (!response.ok || !response.body || Number(response.headers.get('Content-Length')) > limit) throw Error()
    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    for (;;) {
      const part = await reader.read()
      if (part.done) break
      size += part.value.length
      if (size > limit) throw Error()
      chunks.push(part.value)
    }
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length }
    return bytes
  } finally { clearTimeout(timeout); controller.abort() }
}

/** What the program knows to be kept of a text, and whether that is another now, which it is told at once. */
const had = new Map<string, string>()
const differs = (name: string) => {
  const now = localStorage.getItem(kept + name) ?? '""'
  if (now === (had.get(name) ?? '""')) return false
  had.set(name, now); queueMicrotask(() => tell({ what: 'kept', key: name, text: now })); return true
}
/** A browser can refuse the clipboard, by what somebody has chosen there or since a page is not safe enough. Then the older way is tried, which needs no leave. When that fails too, the text is marked
 * where it stands, for whoever sits there to copy. 200 is that it is copied, 409 that it is marked, and 403 that neither went. */
const copies = async (text: string) => {
  try { await navigator.clipboard.writeText(text); return 200 } catch { /* The older way, below. */ }
  let took = false
  const gives = (event: ClipboardEvent) => { event.clipboardData?.setData('text/plain', text); event.preventDefault(); event.stopImmediatePropagation(); took = true }
  addEventListener('copy', gives, true)
  try { if (document.execCommand('copy') && took) return 200 } finally { removeEventListener('copy', gives, true) }
  const there = [...root.querySelectorAll<HTMLElement>('*')].find((one) => one.textContent === text && one.checkVisibility())
  if (!there) return 403
  getSelection()?.selectAllChildren(there)
  return 409
}
const errand = (one: Errand) => {
  if (one.do === 'Fetch') {
    const first = early, address = location.href
    const mine = first && one.body.endsWith(first.steps) ? first.answer.then((reply) => {
      if (!reply || location.href !== address) return asks(one.body)
      return { status: 200, ...clocks(reply.date, first.began), body: reply.body }
    }) : asks(one.body)
    early = undefined; asking++
    mine.then(({ status, clock, took, body }) => { asking--; free(() => tell({ what: 'came', text: one.id, status, clock, took }, body)) })
  } else if (one.do === 'StopPour') {
    picked.delete(one.key)
    pouring.get(one.id)?.abort()
  } else if (one.do === 'Pour') {
    // A picture in a text that is still being written is nobody's to give but this browser's, which has it.
    const file = picked.get(one.key)!, at = `/file/${one.id}`
    if (file.type.startsWith('image/')) { own.set(at, URL.createObjectURL(file)); for (const it of root.querySelectorAll(`img[src="${at}"]`)) it.setAttribute('src', own.get(at)!) }
    void pours(one.id, file)
  } else if (one.do === 'Stays') { under += one.on ? 1 : -1; warn() }
  else if (one.do === 'Read') {
    const file = picked.get(one.key)
    picked.delete(one.key)
    const failed = () => tell({ what: 'read', text: one.key, status: 0 })
    if (/^\/file\/[a-f0-9-]{36}$/.test(one.key)) {
      if (reading.has(one.key)) return
      // The page and what lies over it may each wait for one. Whoever leafs through many does not wait for all of those.
      const oldest = reading.size > 2 ? reading.keys().next().value : undefined
      if (oldest) { reading.get(oldest)!.abort(); reading.delete(oldest); queueMicrotask(() => tell({ what: 'read', text: oldest, status: 0 })) }
      const current = new AbortController()
      reading.set(one.key, current)
      const over = () => reading.get(one.key) === current && reading.delete(one.key)
      void readFile(one.key, current).then((bytes) => { if (over()) tell({ what: 'read', text: one.key, status: 200 }, bytes) }, () => { if (over()) failed() })
    } else if (!file) queueMicrotask(failed)
    else void file.arrayBuffer().then((bytes) => tell({ what: 'read', text: one.key, status: 200 }, new Uint8Array(bytes)), failed)
  } else if (one.do === 'Download') {
    const link = document.createElement('a')
    link.download = one.name
    link.href = URL.createObjectURL(new Blob([one.body], { type: one.type }))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
  }
  else if (one.do === 'Picture') {
    const from = one.of ? fetch(`/platform/api/mail/assets/${one.of}`).then((it) => it.blob()) : Promise.resolve(picked.get(one.key) ?? new Blob())
    under++
    warn()
    void from.catch(() => new Blob()).then((it) => pictured(it, one.name, one.cut ?? undefined, asks)).then(({ status, body }) => { picked.delete(one.key); under--; warn(); tell({ what: 'pictured', text: one.call, status }, body) })
  }
  else if (one.do === 'Line') {
    const it = (line = new WebSocket(new URL(one.to, location.href).href.replace(/^http/, 'ws')))
    // Startup already asks for the version. Ask again only when a lost line comes back.
    it.onopen = () => { tell({ what: 'up' }); if (disconnected) document.dispatchEvent(new Event('line')) }
    it.onclose = () => { disconnected = true; if (line === it) line = undefined; tell({ what: 'down' }) }
    it.onmessage = ({ data }) => {
      // Some browsers miss the change when a link opens another tab.
      if (document.hidden !== hidden) visibility()
      if (hidden && String(data).split(' ').includes('message')) mail = true
      tell({ what: 'said', text: String(data) })
    }
  } else if (one.do === 'Ping') line?.send('ping')
  else if (one.do === 'Hang') line?.close()
  else if (one.do === 'Go') {
    // A file that was opened from the page closes back onto it, or each one would leave one more step to go back.
    if (!one.push && location.pathname.startsWith(mount + '/files/') && history.state?.from === one.to) history.back()
    else history[one.push ? 'pushState' : 'replaceState'](one.push ? { from: here() } : history.state, '', mount + one.to)
    visited(here())
  }
  else if (one.do === 'Focus') { const node = nodes.get(one.node) as HTMLElement | undefined; if (!(one.gently && document.activeElement?.matches(writable))) node?.focus() }
  else if (one.do === 'Insert') {
    // Let the browser own the selection and undo. Input is heard once the patch has finished.
    const field = nodes.get(one.node)
    if (field instanceof HTMLTextAreaElement) queueMicrotask(() => {
      if (!field.isConnected || field.disabled || field.readOnly) return
      field.focus()
      if (document.activeElement !== field) return
      if (!document.execCommand('insertText', false, one.text)) {
        field.setRangeText(one.text, field.selectionStart, field.selectionEnd, 'end')
        field.dispatchEvent(new Event('input', { bubbles: true }))
      }
    })
  }
  else if (one.do === 'Again') { const what = again; again = undefined; if (what) queueMicrotask(() => tell({ ...what, node: one.node, again: true })) }
  else if (one.do === 'Scroll') places.set(nodes.get(one.node) as HTMLElement, one.top)
  else if (one.do === 'Aside') aside = one.sheet
  else if (one.do === 'OnClose') { onClose = one; warn() }
  else if (one.do === 'Keep') {
    // Several windows write in a text by turns. One that has not heard what another has just written there hears that first, and nothing is written over.
    if (one.name.startsWith('text ')) { if (differs(one.name)) return }
    // A browser has some megabytes for this. What finds no room, such as the source of a mail with its files, stands in this tab alone, and what was kept before stays.
    try { localStorage.setItem(kept + one.name, one.value); if (one.name.startsWith('text ')) had.set(one.name, one.value) } catch (e) { console.warn(e) }
    // Only the tab which handed this over may check it on reload. Another tab opening must not withdraw a send.
    const receipt = 'checking.' + one.name
    if (one.checking) sessionStorage.setItem(receipt, one.checking)
    else sessionStorage.removeItem(receipt)
    if (one.name === 'look' || one.name === 'folded' || one.name === 'likes') lights()
  }
  else if (one.do === 'Leave') { const to = href(mount, one.to); if (to) location.href = to }
  // Nobody is asked whether to leave, and what is kept as a page closes is kept.
  else if (one.do === 'Anew') { removeEventListener('beforeunload', stays); location.reload() }
  else if (one.do === 'CopyLink') void copies(location.href).then((status) => tell({ what: 'copied', status }))
  else if (one.do === 'Pack') void packs(one.name, one.parts).then((lacks) => tell({ what: 'packed', text: lacks }))
  else if (one.do === 'Take') takes_all(one.kinds)
  else if (one.do === 'Copy') void copies(one.is_place ? location.origin + href(mount, one.text) : one.text).then((status) => tell({ what: 'copied', status }))
  else if (one.do === 'Knock') void fetch(one.to, one.body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: one.body } : { redirect: 'manual' })
    .then(async (answer) => ({ status: answer.type === 'opaqueredirect' ? 302 : answer.status, body: new Uint8Array(await answer.arrayBuffer()) })).catch(() => ({ status: 0, body: none })).then(({ status, body }) => tell({ what: 'heard', key: one.name, status }, body))
  else if (one.do === 'Sent') {
    // What somebody has begun to write in this browser goes with them. The program says what that is.
    if (one.forgets) {
      for (const name of one.forgets) { localStorage.removeItem(kept + name); sessionStorage.removeItem('checking.' + name) }
      // What the screens before these kept of whom somebody had opened, by name.
      localStorage.removeItem('scope-lately')
      // Nor is anything written down on the way out.
      onClose = undefined; warn(); owed.forgets()
    }
    location.assign(one.to)
  }
  else if (one.do === 'Chance') setTimeout(() => tell({ what: 'chance', text: chance(LETTERS, 43) }))
  else if (one.do === 'Code') setTimeout(() => tell({ what: 'chance', text: chance(READ_ALOUD, 16) }))
  else if (one.do === 'Digest') void sha256(encoder.encode(one.of)).then((text) => tell({ what: 'digest', key: one.of, text, status: 200 }), () => tell({ what: 'digest', key: one.of, status: 409 }))
  else void words(one.is).then((text) => { localStorage.setItem(kept + 'language', one.is); document.documentElement.lang = one.is; tell({ what: 'words', key: one.is }, encoder.encode(text)) }).catch(() => tell({ what: 'away' }))
}

// ── Hands ──

let used = 0, down = false, moved = -Infinity, pointed: { x: number; y: number; at: number } | undefined
const titles = names(root, apple)
const hand = hands(root, (node) => numbers.get(node)!, (what) => tell(what))
/** What comes in waits while a button is down or a pointer is on its way, so that no row slips away under it. */
const free = (go: () => void) => { if (down || hand.busy() || performance.now() - moved < 150) setTimeout(() => free(go), 50); else go() }
const presses = ['press', 'menu', 'near', 'pick', 'reach']
const near = (from: EventTarget | null, what: string, key?: string) => {
  for (let node = from as Node | null; node; node = node.parentNode) {
    const keys = hears.get(node)?.get(what)
    if (keys && (key === undefined || keys.includes(key))) return node as HTMLElement
    // A key or a press in what lies on top does nothing in the list under it. Taking back does, wherever one is, and so does Ctrl K.
    const stays = key && (!key.startsWith('Mod+') || key === 'Mod+Enter')
    if (stays && (node as Element).getAttribute?.('role') === 'dialog') return undefined
    if ((key ? stays : presses.includes(what)) && (node as Element).hasAttribute?.('popover')) return undefined
  }
  return undefined
}
// Losing focus when a file or a field changes must not send a key to the page underneath.
const pageTarget = () =>
  [...root.querySelectorAll<HTMLElement>('[role="dialog"]')].reverse().find(el => !el.closest('[inert], [hidden], [popover]:not(:popover-open)') && el.getClientRects().length) ??
  root.querySelector('[data-page]')?.firstElementChild ?? root.firstElementChild
const keyTarget = (event: Event) => event.target === document.body || event.target instanceof HTMLElement && event.target.tagName === 'MAIN' ? pageTarget() : event.target
const hears_it = (event: Event, what: string, more: Omit<Happened, 'what'> = {}, key?: string) => {
  // What the page itself does while it is changed, such as taking the keyboard from a field that goes, is nothing that a hand did.
  if (changing) return false
  const from = key ? keyTarget(event) : event.target
  let node = near(from, what, key)
  // After following a link in the menu the keyboard may still be there. An unclaimed letter belongs to the page.
  if (!node && what === 'keys' && key?.length === 1 && from instanceof HTMLAnchorElement && from.closest('nav') && !from.closest('main, [role="dialog"], [popover]')) node = near(pageTarget(), what, key)
  if (node && (what === 'enter' || presses.includes(what))) {
    // A list hears it for its rows, and is told which of them it was.
    const row = (event.target as Element).closest<HTMLElement>('[data-key]')
    if (row && node.contains(row) && row !== node) more = { text: what === 'enter' ? `${row.dataset.at} ${row.dataset.key}` : row.dataset.key! }
    else if (node.dataset.list !== undefined) return false
  }
  if (node) tell({ what: what === 'writing' ? 'keys' : what, node: numbers.get(node)!, ...(key !== undefined && { key }), ...more })
  const activated = what === 'press' && event instanceof MouseEvent && !event.detail || what === 'keys' && (key === 'Enter' || key === 'Space')
  if (activated && node?.matches('button,[role=button]') && (document.activeElement === document.body || document.activeElement === node)) {
    root.querySelector<HTMLInputElement>('[popover=auto]:popover-open input[role=combobox]')?.focus()
  }
  return !!node
}
/** What stands in a field, or which row it is. */
const typed = (event: Event) => (event.target as HTMLInputElement).value ?? (event.target as HTMLElement).dataset?.key ?? ''
let touch = false
for (const what of ['pointerdown', 'click', 'input', 'wheel', 'keydown']) addEventListener(what, () => { used = Date.now() }, { capture: true, passive: true })
addEventListener('pointerdown', (event) => { down = true; touch = event.pointerType === 'touch' }, true)
addEventListener('pointerup', () => { down = false }, true); addEventListener('pointercancel', () => { down = false }, true)
let over: Element | null = null, rests: ReturnType<typeof setTimeout> | undefined
addEventListener('pointermove', (event) => {
  moved = performance.now()
  // The row that a pointer rests on. Those that it only passes on its way are not told of.
  const row = event.pointerType === 'mouse' && event.target instanceof Element ? event.target.closest('[data-key]') : null
  if (row === over) return
  over = row; clearTimeout(rests)
  if (row) rests = setTimeout(() => { if (row.isConnected && !down) hears_it(event, 'near') }, 30)
}, { capture: true, passive: true })
root.addEventListener('dragover', (event) => {
  const node = event.dataTransfer?.types.includes('Files') ? near(event.target, 'files') : undefined
  for (const one of root.querySelectorAll('[data-drops]')) if (one !== node) one.removeAttribute('data-drops')
  if (node) { event.preventDefault(); node.setAttribute('data-drops', '') }
})
for (const one of ['dragleave', 'drop', 'dragend']) root.addEventListener(one, (event) => { if (one !== 'dragleave' || !(event as DragEvent).relatedTarget) for (const it of root.querySelectorAll('[data-drops]')) it.removeAttribute('data-drops') })
root.addEventListener('drop', (event) => { const all = event.dataTransfer?.files; if (all?.length) { event.preventDefault(); written.points(event); taken(near(event.target, 'files'), all) } })
// What is dropped on a frame is for the page in it, and that would open the file in place of what is there. So a frame hears nothing while files are dragged, nor while
// another window has the keyboard, since they may come from there straight onto it. The pointer alone lets it hear again, for as long as it moves.
let frees: ReturnType<typeof setTimeout> | undefined, deaf = false
const deafens = (on: boolean) => { deaf = on; for (const frame of root.querySelectorAll('iframe')) frame.style.pointerEvents = on ? 'none' : '' }
for (const one of ['dragenter', 'dragover', 'drop'] as const) addEventListener(one, (event) => {
  if (!event.dataTransfer?.types.includes('Files')) return
  deafens(true); clearTimeout(frees)
  // They are dragged over something at least every half second.
  frees = setTimeout(() => deafens(false), one === 'drop' ? 0 : 1_000)
}, true)
// The keyboard goes into a frame with a press there, and from there to another window without a word to this page.
let looks: ReturnType<typeof setTimeout> | undefined
const elsewhere = () => { clearTimeout(looks); if (!document.hasFocus()) deafens(true); else if (document.activeElement instanceof HTMLIFrameElement) looks = setTimeout(elsewhere, 500) }
addEventListener('blur', elsewhere)
for (const one of ['pointermove', 'pointerdown', 'focus'] as const) addEventListener(one, () => {
  if (deaf) { clearTimeout(frees); deafens(false) }
  if (!document.hasFocus()) { clearTimeout(looks); looks = setTimeout(elsewhere, 500) }
}, { capture: true, passive: true })
// Clear selection beside a place that takes files, one would be opened by the browser in place of Scope, with all that is half written there.
for (const one of ['dragover', 'drop'] as const) addEventListener(one, (event) => {
  if (event.defaultPrevented || !event.dataTransfer?.types.includes('Files')) return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'none'
})
// The first press may have replaced what was under the pointer. Browsers
// start counting clicks at one again on a new element, as do two taps.
let began: Element | null = null
root.addEventListener('pointerdown', (event) => { began = (event.target as Element).closest('[contenteditable=true]') }, true)
let lastPress: { on: Element; x: number; y: number; at: number; touch: boolean } | undefined
root.addEventListener('click', (event) => {
  const target = event.target as Element
  const link = target.closest<HTMLAnchorElement>('a[href]'), press = near(target, 'press')
  const row = target.closest('[data-key]')
  const on = row && press?.contains(row) ? row : press ?? link ?? target
  const last = lastPress
  // Keyboard activation has no click count or pointer position.
  lastPress = event.detail ? { on, x: event.clientX, y: event.clientY, at: event.timeStamp, touch } : undefined
  if (lastPress && last && last.touch === touch && last.on !== on &&
      (event.detail > 1 || event.timeStamp - last.at < 450 && Math.hypot(event.clientX - last.x, event.clientY - last.y) <= (touch ? 18 : 5))) {
    event.preventDefault()
    return
  }
  // A press in a field is the field's: it moves the caret, or marks a word.
  if (in_field(event)) return
  // So is one on a line of a text, where that lies on something that a press chooses.
  const text = target.closest('[contenteditable=true]')
  if (text && press && !link && !text.contains(press)) return
  // And one that began in a text and was let go beside it, by which somebody marks words. The browser gives it to what holds both.
  if (began?.isConnected && press?.contains(began) && !began.contains(target)) return
  pressed(target)
  const chooses = near(event.target, 'choose')
  if (chooses) { const field = Object.assign(document.createElement('input'), { type: 'file', multiple: true }); field.onchange = () => taken(near(chooses, 'files'), field.files!); field.click(); return }
  // On a row it picks that one too, or all as far as there. A name in it is a link, and opens in a tab of its own as links do.
  // Shift marks the words between two presses as well, which nobody means who picks rows by it.
  if (!link && (event.metaKey || event.ctrlKey || event.shiftKey) && hears_it(event, event.shiftKey ? 'reach' : 'pick')) { getSelection()?.removeAllRanges(); return event.preventDefault() }
  if (link && (link.target === '_blank' || link.hasAttribute('download') || event.metaKey || event.ctrlKey || event.shiftKey || !link.getAttribute('href')?.startsWith(mount + '/') || /^\/(auth|privacy)\b/.test(link.getAttribute('href')!))) return
  if (link && !(press && link.contains(press))) {
    event.preventDefault()
    // The pointer has reached its link. The answer for the new page need not wait for it.
    if (event.detail) moved = -Infinity
    tell({ what: 'go', text: link.getAttribute('href')!.slice(mount.length) })
  } else if (press) { event.preventDefault(); hears_it(event, 'press') }
})
root.addEventListener('compositionstart', (event) => { composing = { node: event.target as Node, was: typed(event) } })
root.addEventListener('compositionend', (event) => {
  const { was = '', now } = composing ?? {}
  composing = undefined
  if (now?.endsWith(was)) becomes(event.target as HTMLInputElement, was, now)
  owed.hears(event.target); hears_it(event, 'type', { text: typed(event) }); if (!gone()) owed.heard(event.target)
  writes_down()
  if (behind) setTimeout(looks_in)
})
let lastInput = -Infinity, writtenIn: EventTarget | null = null
root.addEventListener('input', (event) => {
  lastInput = performance.now()
  writtenIn = event.target
  owed.hears(event.target)
  if (!(event as InputEvent).isComposing) { hears_it(event, 'type', { text: typed(event) }); if (!gone()) owed.heard(event.target) }
  writes_down()
})
// A press gives the keyboard to what is pressed, and then does something. What it does comes first, so that nothing is drawn between the press and that.
root.addEventListener('focusin', (event) => { if (down) addEventListener('pointerup', () => setTimeout(() => { if ((event.target as Node).isConnected) hears_it(event, 'enter') }, 60), { once: true }); else hears_it(event, 'enter') })
// It has left when it is in none of what hears of that: a field and the buttons under it are one. A press on such a button leaves the keyboard in the field, which Safari would otherwise not.
root.addEventListener('focusout', (event) => { if ((event.target as Node).isConnected && !near(event.target, 'leave')?.contains(event.relatedTarget as Node | null)) hears_it(event, 'leave', { text: typed(event) }) })
root.addEventListener('mousedown', (event) => { const button = (event.target as Element).closest('button'); if (button && (near(event.target, 'leave') || button.closest('[data-text]'))) event.preventDefault() })
/** The menu of a thing where the pointer is, once that is up again: a browser shuts whatever has opened under a button that is let go. */
const menu = (event: Event, x: number, y: number) => {
  // So is its menu, where one pastes.
  if (in_field(event) || !near(event.target, 'menu')) return
  event.preventDefault()
  // What is pressed in it is meant, however near the last press it is.
  const opens = () => {
    pointed = { x, y, at: performance.now() }; lastPress = undefined
    // A column that has grown to fill the list can be wider than its saved width.
    const head = (event.target as Element).closest('[role=columnheader]')
    hears_it(event, 'menu', head ? { text: String(Math.round(head.getBoundingClientRect().width)) } : {})
  }
  if (!down) return opens()
  const up = new AbortController()
  for (const one of ['pointerup', 'pointercancel']) addEventListener(one, () => { up.abort(); setTimeout(opens) }, { signal: up.signal })
}
root.addEventListener('contextmenu', (event) => menu(event, event.clientX, event.clientY))
// An iPhone says nothing of a finger that is held still. The menu comes when it is lifted, since a browser shuts whatever has opened under a finger that is down.
let holds: ReturnType<typeof setTimeout> | undefined, held: { x: number; y: number } | undefined
// On a surface that asks for it, a horizontal swipe acts like an arrow key.
const zoomed = () => (window.visualViewport?.scale ?? 1) > 1
let swipe: Touch | undefined
root.addEventListener('touchcancel', () => { swipe = undefined }, { passive: true })
root.addEventListener('touchstart', (event) => {
  swipe = !zoomed() && event.touches.length === 1 && (event.target as Element).closest('[data-swipe]') ? event.touches[0] : undefined
}, { passive: true })
root.addEventListener('touchend', (event) => {
  const start = swipe, end = event.changedTouches[0]
  swipe = undefined
  if (!start || !end || zoomed() || start.identifier !== end.identifier) return
  const dx = end.clientX - start.clientX, dy = end.clientY - start.clientY
  if (Math.abs(dx) > Math.max(60, Math.abs(dy) * 2)) hears_it(event, 'writing', {}, dx < 0 ? 'ArrowRight' : 'ArrowLeft')
}, { passive: true })
root.addEventListener('touchstart', (event) => {
  const { clientX: x, clientY: y } = event.touches[0]!
  clearTimeout(holds); held = undefined
  if (event.touches.length !== 1) return
  if (!near(event.target, 'menu') || (event.target as Element).closest('[data-hold-hint]')) { titles.holds(event.target); return }
  if (!(event.target as Element).closest('[data-drag],input,textarea')) holds = setTimeout(() => { held = { x, y }; navigator.vibrate?.(10) }, 500)
}, { passive: true })
root.addEventListener('touchend', (event) => { clearTimeout(holds); if (held) { const { x, y } = held; held = undefined; event.preventDefault(); setTimeout(() => menu(event, x, y)) } })
for (const one of ['touchmove', 'touchcancel', 'contextmenu']) root.addEventListener(one, () => { clearTimeout(holds); held = undefined }, { passive: true, capture: true })
root.addEventListener('toggle', (event) => { if ((event as ToggleEvent).newState === 'closed' && (event.target as HTMLElement).dataset.bar === undefined && (event.target as Node).isConnected) hears_it(event, 'shut') }, true)
const writable = 'input,textarea,select,[contenteditable=true]', in_field = (event: Event) => (event.target as Element).matches?.(writable)
document.addEventListener('paste', (event) => {
  // A program such as Excel puts a picture of the words beside them. The words are what is meant, also on a value that they begin.
  if (event.clipboardData?.files.length && !event.clipboardData.getData('text/plain') && near(event.target, 'files')) { event.preventDefault(); taken(near(event.target, 'files'), event.clipboardData.files); return }
  const text = event.clipboardData?.getData('text/plain') ?? ''; if (text && !in_field(event) && hears_it(event, 'writing', { text }, 'Letter')) event.preventDefault() })
const closeBox = (box: HTMLElement, key = '') => {
  const opener = box.previousElementSibling, row = box.closest<HTMLElement>('[data-key][tabindex]')
  box.hidePopover()
  // The next key may arrive before toggle. Close the picker in the page too.
  if (box.isConnected && !box.matches(':popover-open')) {
    tell({ what: 'shut', node: numbers.get(box)!, key })
    if (!key && document.activeElement?.matches('body,main')) {
      if (opener instanceof HTMLElement && opener.matches('[aria-expanded],[aria-haspopup]')) opener.focus()
      if (document.activeElement === document.body) row?.focus()
    }
  }
}
// A form can already have an answer from an earlier step or from a paste.
// Keep Tab in the form until Save, Cancel or Escape. A menu of choices
// closes only after the browser has taken focus past its last item.
const tabInPopup = (event: KeyboardEvent) => {
  const box = [...root.querySelectorAll<HTMLElement>('[popover=auto]:popover-open')].at(-1)
  if (!box) return
  if (!box.querySelector(writable)) {
    setTimeout(() => {
      if (box.matches(':popover-open') && !box.contains(document.activeElement)) closeBox(box, 'Tab')
    }, 0)
    return
  }
  const stops = [...box.querySelectorAll<HTMLElement>(`${writable},button,a[href],[tabindex]`)].filter(el =>
    el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') && el.getClientRects().length && getComputedStyle(el).visibility === 'visible')
  const first = stops[0], last = stops.at(-1)
  if (first && last && (!box.contains(document.activeElement) || document.activeElement === (event.shiftKey ? first : last))) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  }
}
/** G and then P is one key of two letters. The first of them is a letter that nothing hears and that stands in no word. */
let first: { letter: string; at: number } | undefined, lastLetter = -Infinity, jumps: ReturnType<typeof setTimeout> | undefined
document.addEventListener('keydown', (event) => {
  if (event.isComposing || ['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return
  clearTimeout(jumps)
  const before = first, since = performance.now() - lastLetter, plain = /^\p{L}$/u.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat
  first = undefined; if (plain) lastLetter = performance.now()
  // An Enter that is held is one Enter, or it would save the form that it has just opened. Only where one writes several lines each is a new one.
  if (event.repeat && event.key === 'Enter' && !(event.target as Element).closest('textarea,[contenteditable]')) return event.preventDefault()
  // With Ctrl or Cmd a letter is the key and not what it writes, which a Mac says small and others large.
  const mod = event.ctrlKey || event.metaKey, named = event.key === ' ' ? 'Space' : mod ? event.key.replace(/^.$/, (one) => one.toLowerCase()) : event.key
  const key = `${mod ? 'Mod+' : ''}${event.altKey ? 'Alt+' : ''}${event.shiftKey && (mod || event.key.length > 1) ? 'Shift+' : ''}${named}`
  // In a field these are its own, and whoever has marked some words means those.
  if ((key === 'Mod+a' || key === 'Mod+c') && in_field(event) || key === 'Mod+c' && getSelection()?.isCollapsed === false) return
  if ((key === 'ArrowLeft' || key === 'ArrowRight') && (event.target as Element).closest('[data-scroll-keys]')) return
  // The line takes the place of what is open. A value that is written there is saved first, as whenever one leaves it. A box says that it was shut only a moment later. A note keeps each letter
  // by itself, and is left as it is, or nobody would find the way back to where they were in it.
  const boxes = key === 'Mod+k' ? [...document.querySelectorAll<HTMLElement>('[popover=auto]:popover-open')] : []
  if (key === 'Mod+k' && (boxes.length || (in_field(event) && near(event.target, 'leave'))) && !boxes.some((one) => one.dataset.middle !== undefined)) {
    event.preventDefault()
    const shut = boxes.map((one) => new Promise((go) => one.addEventListener('toggle', go, { once: true })))
    for (const one of boxes.reverse()) if (one.matches(':popover-open')) one.hidePopover()
    ;(document.activeElement as HTMLElement | null)?.blur()
    const site = root.firstElementChild!
    void Promise.all(shut).then(() => tell({ what: 'keys', node: numbers.get(site)!, key }))
    return
  }
  // Escape closes what lies on top first. A browser does that by itself, but WebKit does not while somebody writes in it.
  const top = key === 'Escape' && [...document.querySelectorAll<HTMLElement>('[popover=auto]:popover-open')].at(-1)
  if (top) {
    event.preventDefault()
    if (hears.get(top)?.get('keys')?.includes(key)) tell({ what: 'keys', node: numbers.get(top)!, key })
    else closeBox(top)
    return
  }
  // Enter on a button in a row is the button's.
  if ((key === 'Enter' || key === 'Space') && (event.target as Element).matches('button,a[href]') && near(event.target, 'keys', key) !== event.target) return
  // A letter belongs to the field that somebody writes in, whatever it does in the list around that.
  const character = [...event.key].length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
  const letter = character && near(event.target, 'keys', key) !== event.target
  // A letter in the same word is never a shortcut. Tab hands the next letter to the new cell.
  if (letter && document.activeElement === writtenIn && performance.now() - lastInput < 500 && /^[\p{L}]$/u.test(event.key)) return
  // A value that can be written in takes the first letter before a shortcut around it.
  if (letter && key !== 'Space' && key !== '/' && !in_field(event) && hears_it(event, 'writing', { text: event.key }, 'Letter')) { event.preventDefault(); return }
  // Ctrl Enter saves what one writes, where the field itself hears it. Elsewhere it leads on to another page, and never while something that somebody has typed stands in what would go with this one.
  if (key === 'Mod+Enter') {
    const by = near(event.target, 'keys', key)
    if (by && by !== event.target && (in_field(event) || [...by.querySelectorAll<HTMLInputElement>('textarea,input:not([type=checkbox],[type=radio])')].some((one) => one.value))) return event.preventDefault()
    // Firefox presses the button that has the keyboard as well. On Cancel that would throw away what somebody has typed.
    if (!by && (event.target as Element).matches('button')) return event.preventDefault()
  }
  const both = plain && before && !in_field(event) && performance.now() - before.at < 2000 ? `${before.letter}>${event.key.toLowerCase()}` : '', to = both && near(keyTarget(event), 'keys', both)
  if (to) {
    // Whoever writes a word that nothing takes means none of its letters, so this waits a moment for the next one.
    event.preventDefault(); jumps = setTimeout(() => tell({ what: 'keys', node: numbers.get(to)!, key: both }), 300)
    return
  }
  if (!(letter && in_field(event)) && hears_it(event, 'keys', { text: typed(event) }, key)) { event.preventDefault(); return }
  // Taking back a letter, going along the words and the like is the field's own, unless it is the field itself that asks to hear of it.
  if ((!in_field(event) || near(event.target, 'writing', key) === event.target) && hears_it(event, 'writing', { text: typed(event) }, key)) { event.preventDefault(); return }
  if (event.key === 'Tab' && !event.defaultPrevented && !event.altKey && !event.ctrlKey && !event.metaKey) tabInPopup(event)
  if (plain && !in_field(event) && since > 300) first = { letter: event.key.toLowerCase(), at: performance.now() }
})
const waiting = new WeakSet<HTMLElement>()
/** Where a list is to stand as soon as its rows are there, unless somebody has gone elsewhere meanwhile. */
const places = new Map<HTMLElement, number>()
// The program thinks that it stands there already, so it is told where it really is.
for (const what of ['pointerdown', 'wheel', 'keydown']) addEventListener(what, () => { const all = [...places.keys()]; places.clear(); for (const one of all) if (one.isConnected) measured(one) }, { capture: true, passive: true })
const windowOf = (node: HTMLElement) => node.querySelector<HTMLElement>('[data-window]')?.dataset.window?.split(' ').map(Number)
const measured = (node: HTMLElement) => tell({ what: 'scroll', node: numbers.get(node)!, top: places.get(node) ?? node.scrollTop, high: node.clientHeight })
root.addEventListener('scroll', (event) => {
  const node = event.target as HTMLElement
  if (!hears.get(node)?.has('scroll')) return
  // If every visible row is already here, only the spare rows need refilling. Let the browser paint first.
  // A larger jump always wins, even if an idle callback is still waiting.
  const range = windowOf(node)
  if (range && node.scrollTop >= range[0]! && node.scrollTop + node.clientHeight <= range[1]!) {
    if (waiting.has(node)) return
    waiting.add(node)
    const refill = () => { if (waiting.delete(node) && node.isConnected) measured(node) }
    if ('requestIdleCallback' in window) requestIdleCallback(refill, { timeout: 32 }); else setTimeout(refill, 0)
  } else {
    waiting.delete(node)
    requestAnimationFrame(() => { if (node.isConnected) measured(node) })
  }
}, { capture: true, passive: true })
addEventListener('resize', () => { for (const node of nodes.values()) if (hears.get(node)?.has('scroll')) measured(node as HTMLElement) })
// Whoever goes back leaves the field first, and what stands in it is saved where it was written.
addEventListener('popstate', () => {
  if (document.activeElement?.matches(writable)) (document.activeElement as HTMLElement).blur()
  const box = root.querySelector<HTMLElement>('[data-sheet]:popover-open')
  if (box) closeBox(box, 'Back')
  tell({ what: 'back', text: here() })
})
// Another tab of this browser has kept something else.
addEventListener('storage', ({ key, newValue }) => { if (key === kept + 'look' || key === kept + 'folded' || key === kept + 'likes') lights()
  if (key?.startsWith(kept + 'text ')) differs(key.slice(kept.length))
  else if (key?.startsWith(kept) && key !== kept + 'language') tell({ what: 'kept', key: key.slice(kept.length), text: newValue ?? '""' }) })
addEventListener('pagehide', () => { leaving = true; writes_down(); if (!stopped) owed.keeps(); tell({ what: 'gone' }) }); addEventListener('pageshow', () => { leaving = false })
// Keep following the list in a visible window, even while somebody works beside it.
const visibility = () => {
  hidden = document.hidden
  if (!hidden) mail = false
  tell({ what: hidden ? 'hidden' : 'seen' })
}
// Somebody who signs in in a window beside this one comes back to it, and nothing has hidden it.
addEventListener('focus', () => { if (!document.hidden) tell({ what: 'seen' }) })
// A page that has slept, or that one goes back to, may have been told nothing of what was kept meanwhile.
const wakes = () => { for (const key of Object.keys(localStorage)) if (key.startsWith(kept + 'text ')) differs(key.slice(kept.length)) }
addEventListener('pageshow', (event) => { if (event.persisted) { owed.again(); wakes() } })
document.addEventListener('visibilitychange', () => { if (!document.hidden) wakes(); visibility() })

// ── Beginning, and beginning again with a new version ──

const files: Record<string, string> = JSON.parse(document.documentElement.dataset.files ?? '{}')
const file = (name: string) => files[name] ?? name
/** Keep the next program for a reload. All tabs share the hour. WebKit has no idle callback and downloads it again. */
export const ahead = (revision: string): number | undefined => window.requestIdleCallback?.(() => {
  const key = 'scope-ahead', hour = 3_600_000, low = { ...programRequest, priority: 'low', redirect: 'error' } as const
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  const quiet = () => !asking && !under && !reading.size && !down && !hand.busy() && performance.now() - moved >= 150
  if (Date.now() - used >= (document.hidden ? 60_000 : hour) || connection?.saveData || (connection?.effectiveType && connection.effectiveType !== '4g')) return
  if (!quiet()) return setTimeout(() => ahead(revision), 1_000)
  void navigator.locks?.request(key, async () => {
    const last = JSON.parse(localStorage.getItem(key) ?? '{}')
    if (revision === last.revision || Date.now() - last.at < hour || !quiet()) return
    localStorage.setItem(key, JSON.stringify({ revision, at: Date.now() }))
    const page = await fetch('index.html', { ...low, cache: 'no-store' })
    const next = page.ok && (await page.text()).match(/"screens\.wasm":"([a-f0-9]{20}\.screens\.wasm)"/)?.[1]
    if (next && next !== file('screens.wasm') && quiet()) await fetch(next, { ...low, keepalive: true }).then((r) => r.body?.pipeTo(new WritableStream()))
  }).catch(() => {})
}, { timeout: 5_000 })
/** How wide the page is, in steps, so that the program hears of it now and then while a window is drawn wider. */
const wide = () => Math.floor(document.documentElement.clientWidth / 50) * 50
/** How much of it one sees. The keyboard of an iPhone lies over the page and leaves it as high as it was, where others make it lower. Who has drawn the page larger sees less of it too, and is left alone. */
const high = () => (zoomed() ? innerHeight : Math.round(visualViewport?.height ?? innerHeight))
/** Whether the keyboard of a phone is up: somebody writes, and what one sees is much lower than it has been at this width. A small phone is low without one. */
let tallest = [wide(), high()]
const is_typed = () => {
  if (tallest[0] !== wide()) tallest = [wide(), high()]
  tallest[1] = Math.max(tallest[1]!, high())
  return !!document.activeElement?.matches('input,textarea,[contenteditable]') && tallest[1]! - high() > 150
}
const size = () => `${wide()} ${Math.floor(high() / 50)} ${is_typed()}`
let was_size = size()
const sized = () => { if (size() !== was_size) { was_size = size(); tell({ what: 'wide', text: `${wide()}`, high: high(), key: is_typed() ? 'typed' : '' }) } }
addEventListener('resize', sized)
/** The page ends where a keyboard begins that lies over it, or what stands on that while one writes by finger, so that what stands at its foot can be pressed. The browser has moved the page up under it by then, and it is moved back. */
const settles = () => {
  sized()
  const its = document.documentElement.style, bar = root.querySelector<HTMLElement>('[data-bar][data-low]:popover-open')?.offsetHeight ?? 0, over = is_typed() && high() < innerHeight, now = over || bar ? `${high() - bar}px` : ''
  if (over) scrollTo(0, 0)
  if (its.getPropertyValue('--high') === now) return
  if (now) its.setProperty('--high', now); else its.removeProperty('--high')
  dispatchEvent(new Event('resize'))
  // What is open had its place before the keyboard came, such as a calendar with Save at its foot.
  if (now) for (const one of root.querySelectorAll<HTMLElement>(PLACED)) in_sight(one)
  if (now) document.activeElement!.scrollIntoView({ block: 'nearest' })
}
visualViewport?.addEventListener('resize', settles)
let swedish: Promise<string> | undefined
const words = async (language: string) => language === 'sv' ? swedish ??= fetch(file('sv.txt')).then((r) => {
  if (!r.ok) throw Error(r.statusText)
  return r.text()
}).catch((e) => { swedish = undefined; throw e }) : ''
let compiled: Promise<WebAssembly.Module> | undefined
draws(() => fetch(file('letter.wasm')), () => tell({ what: 'has', text: 'letter' }))
// Match the preload without crossorigin. WebKit downloads a CORS preload twice and remembers even a failed preload.
const programRequest = { mode: 'no-cors', credentials: 'include' } as const
let retries = 0
const prepare = () => {
  const name = file('screens.wasm') + (retries ? `?again=${retries}` : '')
  return compiled ??= WebAssembly.compileStreaming(fetch(name, programRequest)).catch((e) => { retries++; compiled = undefined; throw e })
}
/** Nothing waits between the copy of the old one and the new one, or a reply could get lost there. Until the new one has said how the page looks, the old one is the program. */
const begins = (next: WebAssembly.Instance, text: string, address: string, was?: string, { light = true, fell = 0, about = 0n } = {}) => {
  const it = next.exports as unknown as Program, dice = crypto.getRandomValues(new BigUint64Array(2))
  const all = Object.fromEntries(Object.keys(localStorage).filter((one) => one.startsWith(kept)).map((one) => [one.slice(kept.length), localStorage.getItem(one)]))
  for (const [name, value] of Object.entries(all)) if (name.startsWith('text ')) had.set(name, value!)
  it.__wasm_call_ctors?.()
  if (was || early?.address !== location.href) early = undefined
  const question = early?.call
  const body = lent(it, early?.received ?? none)
  if (body[1]) early = undefined
  // What somebody opened in the screens before these, by its id alone.
  const before = localStorage.getItem('scope-lately')
  if (before) all['lately before'] = before
  const checking = Object.keys(all).flatMap((key) => sessionStorage.getItem('checking.' + key) ?? [])
  const first = JSON.stringify({ address, mount, language: document.documentElement.lang, hidden, checking, first: body[1] ? question : undefined, words: text, ahead: -new Date().getTimezoneOffset() * 60, zone: Intl.DateTimeFormat().resolvedOptions().timeZone, pdf: !!navigator.pdfViewerEnabled, touch: matchMedia('(any-pointer:coarse)').matches, programs: programs(), wide: wide(), high: innerHeight, builds: document.documentElement.dataset.writes !== undefined, home: location.origin, kept: all, fell })
  // These are larger than the numbers of JSON.parse.
  const head = lent(it, encoder.encode(`${first.slice(0, -1)},"dice":{"one":${dice[0]},"two":${dice[1]}}${was ? `,"returns":${document.activeElement === document.body ? 0n : returns},"again":${about},"was":${was}` : ''}}`))
  const mine = it.screens_begin(...head, Date.now(), ...body)
  back(it, head); back(it, body)
  // A program from another release may not read this one's state.
  if (!mine) throw Error('The saved state is unreadable.')
  const page = said(it, mine, it.screens_said(mine, 0, 0)), copy = said(it, mine, it.screens_saves(mine, 1))
  program = it; app = mine; spare = copy
  does(page, () => {
    if (!was) { document.getElementById('waiting')?.replaceChildren(); return }
    // The new one brings its own looks, and draws the page itself unless it has been told how that is.
    if (!light) { sheet.textContent = ''; composing = undefined; return }
    nodes.clear()
    if (behind || writes_now()) {
      // Whoever writes goes on in the field where they are, with its looks, until the new page has it too.
      const ground = document.createElement('div')
      ground.dataset.behind = ''
      if (behind) sheet.remove()
      behind = { ground, looks: behind?.looks ?? sheet, then: [], until: behind?.until ?? performance.now() + 15_000, timer: behind?.timer ?? setInterval(looks_in, 1_000) }
      sheet = sheet_(); numbers.set(ground, 0); nodes.set(0, ground)
    } else { owed.takes(root); sheet.textContent = ''; composing = undefined; nodes.set(0, root); root.replaceChildren() }
  })
  if (behind) looks_in(); else { root.ariaBusy = null; if (owed.all.size) queueMicrotask(pays) }
}
const writes_now = () => { const now = document.activeElement; return now instanceof HTMLElement && root.contains(now) && (is_field(now) || now.contentEditable === 'true') }
/** The new page comes as soon as it has the field that somebody writes in, but not into a word that is being composed. Where it does not come for long, as without a line, it is shown when they rest. */
const looks_in = () => {
  if (!behind || !program) return
  const now = document.activeElement as HTMLElement, id = owed.whose.get(now)
  if (writes_now() && ((composing || written.is_composed()) || ![...owed.fields(behind.ground)].some((one) => id !== undefined && owed.whose.get(one) === id)) && (performance.now() < behind.until || performance.now() - lastInput < 5_000)) return
  swaps()
}
const swaps = () => {
  if (!behind) return
  const { ground, looks, then, timer } = behind, on = owed.whose.get(document.activeElement ?? root), was = stood
  clearInterval(timer); owed.takes(root)
  const writing = writes_now()
  behind = undefined; composing = undefined; changing = true; root.ariaBusy = null
  try {
    nodes.set(0, root); root.replaceChildren(...ground.childNodes); looks.remove()
    for (const one of root.querySelectorAll<HTMLElement>('[popover]:not([data-bar])')) shows(one)
    lays()
    for (const one of then) errand(one)
    for (const [node, top] of places) node.scrollTop = top
    stood = location.pathname
    // They may have gone on to another field while nobody heard of it.
    const to = writing && stood === was ? [...owed.fields(root)].find((one) => owed.whose.get(one) === on) : undefined
    if (to && to !== document.activeElement) to.focus({ preventScroll: true })
    misses = writing && stood === was && !to ? on : undefined
  } finally { written.settles(); bars(); changing = false }
  for (const one of nodes.values()) if (hears.get(one)?.has('scroll')) queueMicrotask(() => { if ((one as HTMLElement).isConnected) measured(one as HTMLElement) })
  queueMicrotask(pays)
}
/** The tab has what nobody has heard yet, for when the page goes before anybody does. */
const writes_down = () => { if (gone() && !stopped) { owed.takes(root); owed.keeps() } }
/** What was written while nobody heard of it is told as if it had just been typed. */
const pays = () => {
  if (gone()) return
  // The field comes later than the page where its record was long on its way. The keyboard is still theirs then, unless they have gone elsewhere meanwhile.
  const to = misses === undefined ? undefined : [...owed.fields(root)].find((one) => owed.whose.get(one) === misses)
  if (document.activeElement !== document.body) misses = undefined
  else if (to) { misses = undefined; to.focus({ preventScroll: true }) }
  if (!gone()) owed.pays(root, () => !gone())
}
/** The field that somebody wrote in, when the page that came has it not yet. */
let misses: string | undefined

let falling: number[] = [], again: Happened | undefined, stopped = false
/** What comes by itself and will come again. All else is somebody's doing. */
const BY_ITSELF = ['came', 'pictured', 'has', 'up', 'down', 'said', 'tick', 'scroll', 'kept']
/** The program has ended where it stood, by a mistake of ours or of the browser. It is begun anew from the last state that held, and hears once more what somebody did when it fell. When it
 * falls on that again it goes on without, so only what comes by itself can make it fall over and over. */
const falls = async (why: unknown, what?: Happened, about = 0n) => {
  failed(file('screens.wasm'), why)
  reportError(why)
  const now = Date.now(), done = !!what && !BY_ITSELF.includes(what.what)
  falling = falling.filter((at) => now - at < 10_000)
  if (!done) falling.push(now)
  program = undefined; clearTimeout(clock); root.ariaBusy = 'true'
  // What is asked in a text is asked of the next one in its turn, with all that is written there meanwhile.
  const text_ = what?.what === 'writes' && what.node && !behind ? nodes.get(what.node) : undefined, stands = text_ instanceof HTMLElement && text_.isConnected && written.fell(text_, what!.text ?? '""')
  if (line) { line.onclose = null; line.close(); line = undefined }
  if (falling.length > 3) {
    owed.takes(root); owed.keeps(); stopped = true
    if (behind) { clearInterval(behind.timer); behind = undefined }
    root.ariaBusy = null
    // What stands there can be read and copied, and nothing more is written that would be lost.
    for (const one of owed.fields(root)) if (is_field(one)) one.readOnly = true; else written.ends(one)
    // The form in which somebody tells of it stands outside of the page, and can be written in.
    recovered(true); return
  }
  // Letters stand in the field, and are heard from there.
  again = done && !what.again && what.what !== 'type' && !stands ? what : undefined
  try {
    const next = await WebAssembly.instantiate(await prepare(), {}), text = await words(document.documentElement.lang)
    // Only on recovery do the two need to go together. JSON.parse would round the ids in the copy.
    const saved = aside && spare ? `${spare.slice(0, -1)},"sheet":${JSON.stringify(aside)}}` : spare
    begins(next, text, here(), saved, { fell: Math.max(1, falling.length), about: again ? about : 0n })
    recovered(false)
    if (again && !about) { const it = again; again = undefined; tell({ ...it, again: true }) }
  } catch (e) { void falls(e) }
}
root.addEventListener('focusin', (event) => { try { if (program && !behind) returns = where(program, numbers.get(event.target as Node) ?? 0) } catch (e) { void falls(e) } })

/** A new version goes on with all of the state of the one before, and touches nothing on the page. */
export const renew = async (address: string) => {
  const { instance, module } = await WebAssembly.instantiateStreaming(fetch(address), {}), text = await words(document.documentElement.lang)
  if (program) {
    begins(instance, text, here(), said(program, app, program.screens_saves(app, 0)), { light: false })
    compiled = Promise.resolve(module)
  }
}
// Keep each drawing in the page once. External references cost some 50 ms per press at a quarter of the processor.
declare const FIRST_SIGNS: string[]
const firstSigns = new Set(FIRST_SIGNS), drawn = new Set<string>()
const drawings = async (name: string) => {
  if (drawn.has(name)) return
  drawn.add(name)
  try {
    const response = await fetch(file(name))
    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/svg+xml')) throw Error(name)
    document.body.insertAdjacentHTML('beforeend', await response.text())
  } catch { drawn.delete(name) }
}
export const start = async (first?: First) => {
  early = undefined
  if (first && first.name === file('screens.wasm') && first.address === location.href) {
    early = first
    void first.answer.then((reply) => { first.received = reply?.body })
  }
  void drawings('signs.svg')
  const [module, text] = await Promise.all([prepare(), words(document.documentElement.lang)])
  owed.again()
  try { begins(await WebAssembly.instantiate(module, {}), text, here()) } catch (e) { if (!(e instanceof WebAssembly.RuntimeError)) throw e; await falls(e) }
}
/** For an agent in the browser, and for the tools of one: what is said is what a button would say. */
Object.assign(globalThis, { scope: { say: (what: unknown) => tell({ what: 'say', text: JSON.stringify(what) }), does: (what: unknown) => tell({ what: 'do', text: JSON.stringify(what) }), state: () => program && JSON.parse(said(program, app, program.screens_saves(app, 0))) as unknown } })
