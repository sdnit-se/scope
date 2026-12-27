// What a browser gives to nobody but a script, and no more than that: the page is touched as Blood says, and Blood hears what a hand, the server and the clock do.
import { hands } from './hands.ts'
import { href } from './link.ts'

type Errand =
  | { do: 'Fetch'; id: string; body: string } | { do: 'Pour'; id: string; key: string } | { do: 'Line'; to: string } | { do: 'Ping' } | { do: 'Hang' } | { do: 'Go'; to: string; push: boolean }
  | { do: 'Focus'; node: number; back: boolean } | { do: 'Again'; node: number } | { do: 'Scroll'; node: number; top: number } | { do: 'Keep'; name: string; value: string } | { do: 'Language'; is: string } | { do: 'Copy'; text: string }
type Said = { page: (number | string)[]; css: string; then: Errand[]; holding: boolean; wake: number }
/** `again` is what a program has fallen on once already. */
type Happened = { what: string; node?: number; text?: string; key?: string; top?: number; high?: number; status?: number; again?: boolean }
interface Program {
  memory: WebAssembly.Memory; __wasm_call_ctors?(): void; blood_alloc(size: number, align: number): number; blood_free(at: number, size: number): void
  screens_begin(at: number, size: number, now: number): bigint; screens_happened(app: bigint, at: number, size: number, body: number, long: number): number
  screens_saves(app: bigint, light: number): number; screens_where(app: bigint, node: number): bigint; screens_said(app: bigint, at: number, size: number): number
}

const mount = location.pathname.startsWith('/next/') ? '/next' : ''
const here = () => location.pathname.slice(mount.length) + location.search
const root = document.getElementById('page')!, sheet = document.head.appendChild(document.createElement('style'))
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
let spare = '', returns = 0n
export const tell = (what: Happened, body = none) => {
  // While it is begun anew nothing is heard. What comes from the server then is asked for again.
  if (!program) return
  let about = 0n
  try {
    if (what.node) about = where(program, what.node)
    const head = lent(program, encoder.encode(JSON.stringify({ ...what, focus: numbers.get(document.activeElement ?? root) ?? 0, now: Date.now() }))), rest = lent(program, body)
    const size = program.screens_happened(app, ...head, ...rest)
    back(program, head); back(program, rest)
    does(said(program, app, size))
    if (program) spare = said(program, app, program.screens_saves(app, 1))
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
const attribute = (node: Element, name: string, value: string | undefined) => {
  if (name === 'on') {
    const all = new Map<string, string[]>()
    for (const one of (value ?? '').split(' ')) { const [what = '', keys = ''] = one.split(':'); all.set(what, [...(all.get(what) ?? []), ...keys.split(',')]) }
    hears.set(node, all); return
  }
  // What stands in a field is left alone while somebody writes in it, unless the page has made it something else.
  if (name === 'value' && (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement)) {
    if (node === composing?.node) composing.now = value ?? ''
    else if (node.value !== (value ?? '')) becomes(node, node.value, value ?? '')
    return
  }
  // A sign leads to its drawing in the page, and all else to an address.
  if (name === 'href' && value !== undefined && node.tagName !== 'use') value = href(mount, value)
  if (value === undefined) node.removeAttribute(name); else node.setAttribute(name, value)
}
let changing = false
const does = (text: string, anew?: () => void) => { changing = true; try { anew?.(); changes(text) } finally { changing = false } }
const changes = (text: string) => {
  if (!text) return
  const { page, css, then, holding, wake } = JSON.parse(text) as Said, opened: HTMLElement[] = [], focused: HTMLElement[] = [], lists: HTMLElement[] = []
  if (css) sheet.append(css)
  for (let i = 0; i < page.length; ) {
    const what = page[i] as number, dom = page[i + 1] as number
    if (what === 0) {
      const tag = page[i + 2] as string
      const node = tag === '#' ? document.createTextNode('') : ['svg', 'use', 'path', 'circle', 'rect', 'text'].includes(tag) ? document.createElementNS(svg, tag) : document.createElement(tag)
      nodes.set(dom, node); numbers.set(node, dom); i += 3
    } else if (what === 1) { nodes.get(dom)!.textContent = page[i + 2] as string; i += 3 }
    else if (what === 2) {
      const node = nodes.get(dom) as HTMLElement, name = page[i + 2] as string
      attribute(node, name, page[i + 3] as string); i += 4
      if (name === 'popover') opened.push(node); else if (name === 'autofocus') focused.push(node); else if (name === 'on' && hears.get(node)?.has('scroll')) lists.push(node)
    } else if (what === 3) { attribute(nodes.get(dom) as Element, page[i + 2] as string, undefined); i += 3 }
    else if (what === 4) { put(nodes.get(dom)!, nodes.get(page[i + 2] as number)!, page[i + 3] ? nodes.get(page[i + 3] as number)! : null); i += 4 }
    else { away(nodes.get(dom)!); i += 2 }
  }
  for (const one of opened) if (one.isConnected) shows(one)
  for (const one of focused) if (one.isConnected) { one.focus(); if (one instanceof HTMLInputElement || one instanceof HTMLTextAreaElement) { if (one.getAttribute('autofocus') === 'end') one.setSelectionRange(one.value.length, one.value.length); else one.select() } }
  for (const one of then) errand(one)
  for (const [node, top] of places) { node.scrollTop = top; if (!node.isConnected || node.scrollTop > top - 1) places.delete(node) }
  // How high a new list is decides how many rows it needs, and that is known before anything is painted.
  for (const one of lists) queueMicrotask(() => { if (one.isConnected) measured(one) })
  if (!holding && afterWrites) { const go = afterWrites; afterWrites = undefined; go() }
  clearTimeout(clock)
  if (wake >= 0) clock = setTimeout(() => tell({ what: 'tick' }), Math.min(wake, 2_000_000_000))
}
/** The keyboard goes back to what stood before a thing that goes away under it. */
const away = (node: Node) => {
  if (node.contains(document.activeElement)) { const to = (node as Element).previousElementSibling ?? node.parentElement; (to as HTMLElement | null)?.focus?.({ preventScroll: true }) }
  forget(node); (node as ChildNode).remove()
}
const forget = (node: Node) => { nodes.delete(numbers.get(node) ?? -1); for (const one of node.childNodes) forget(one) }

/** A menu or a calendar beside what opened it, where there is room for it. */
const shows = (it: HTMLElement) => {
  const by = pointed && performance.now() - pointed.at < 500 ? { left: pointed.x, top: pointed.y - 4, bottom: pointed.y - 4 } : (it.previousElementSibling ?? it.parentElement)!.getBoundingClientRect()
  it.showPopover()
  const { width, height } = it.getBoundingClientRect(), under = by.bottom + 4 + height <= innerHeight || by.top < height
  it.style.left = `${Math.max(4, Math.min(by.left, innerWidth - width - 4))}px`
  it.style.top = `${Math.max(4, under ? Math.min(by.bottom + 4, innerHeight - height - 4) : by.top - height - 4)}px`
}

// ── What it is asked to do ──

const asks = (body: string) => fetch('/do', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: document.visibilityState === 'hidden' && body.length < 30_000 })
  .then(async (answer) => ({ status: answer.status, body: new Uint8Array(await answer.arrayBuffer()) })).catch(() => ({ status: 0, body: none }))
/** What this page asks first, which goes while the program is still on its way. Which that is stands here since the program was built. */
declare const FIRST: Record<string, string>
const opening = FIRST[`/${location.pathname.slice(mount.length).split('/')[1]}`]
let early = opening && asks(`{"id":"${crypto.randomUUID()}"${opening}`)

/** What somebody has picked or dropped, by the key that the program knows it by, and how many are on their way. */
const picked = new Map<string, File>()
let under = 0
const PART = 1_048_576
const pours = async (id: string, file: File) => {
  let next = 0, status = 200, said = none
  if (!under++) addEventListener('beforeunload', stays)
  const part = async (n: number) => {
    for (const wait of [300, 1_500, 0]) {
      const answer = await fetch(`/file/${id}/${n}`, { method: 'POST', body: file.slice(n * PART, (n + 1) * PART) }).catch(() => undefined)
      if (answer?.ok) return
      if (!wait || (answer && answer.status < 500)) { status = answer?.status ?? 0; said = answer ? new Uint8Array(await answer.arrayBuffer()) : none; return }
      await new Promise((go) => setTimeout(go, wait))
    }
  }
  await Promise.all([0, 1, 2].map(async () => { while (status === 200 && next * PART < file.size) await part(next++) }))
  if (!--under) removeEventListener('beforeunload', stays)
  if (status === 200) for (const [key, one] of picked) if (one === file) picked.delete(key)
  tell({ what: 'poured', text: id, status }, said)
}
/** The browser asks whoever leaves while something is on its way that would be lost with the page. */
const stays = (event: Event) => event.preventDefault()
const taken = (node: Node | undefined, all: Iterable<File>) => {
  const some = [...all].map((file) => { const key = crypto.randomUUID(); picked.set(key, file); return { key, name: file.name, size: file.size } })
  if (node && some.length) tell({ what: 'files', node: numbers.get(node)!, text: JSON.stringify(some) })
}

const errand = (one: Errand) => {
  if (one.do === 'Fetch') {
    const mine = early && one.body.endsWith(opening!) ? early : asks(one.body)
    early = undefined
    mine.then(({ status, body }) => free(() => tell({ what: 'came', text: one.id, status }, body)))
  } else if (one.do === 'Pour') void pours(one.id, picked.get(one.key)!)
  else if (one.do === 'Line') {
    const it = (line = new WebSocket(new URL(one.to, location.href).href.replace(/^http/, 'ws')))
    it.onopen = () => { tell({ what: 'up' }); document.dispatchEvent(new Event('line')) }; it.onclose = () => { if (line === it) line = undefined; tell({ what: 'down' }) }; it.onmessage = ({ data }) => tell({ what: 'said', text: String(data) })
  } else if (one.do === 'Ping') line?.send('ping')
  else if (one.do === 'Hang') line?.close()
  else if (one.do === 'Go') void travel(one.to, one.push)
  else if (one.do === 'Focus') { const node = nodes.get(one.node) as HTMLElement | undefined; node?.focus(); if (one.back && node) goes_on(node, one.node) }
  else if (one.do === 'Again') { const what = again; again = undefined; if (what) setTimeout(() => tell({ ...what, node: one.node, again: true })) }
  else if (one.do === 'Scroll') places.set(nodes.get(one.node) as HTMLElement, one.top)
  else if (one.do === 'Keep') localStorage.setItem(kept + one.name, one.value)
  else if (one.do === 'Copy') void navigator.clipboard.writeText(one.text)
  else { localStorage.setItem(kept + 'language', one.is); document.documentElement.lang = one.is; void words(one.is).then((text) => tell({ what: 'words', key: one.is }, encoder.encode(text))).catch(() => tell({ what: 'away' })) }
}

// ── Hands ──

let down = false, moved = -Infinity, pointed: { x: number; y: number; at: number } | undefined
const hand = hands(root, (node) => numbers.get(node)!, (what) => tell(what))
/** What comes in waits while a button is down or a pointer is on its way, so that no row slips away under it. */
const free = (go: () => void) => { if (down || hand.busy() || performance.now() - moved < 150) setTimeout(() => free(go), 50); else go() }
const presses = ['press', 'menu', 'near', 'pick', 'reach']
const near = (from: EventTarget | null, what: string, key?: string) => {
  for (let node = from as Node | null; node; node = node.parentNode) {
    const keys = hears.get(node)?.get(what)
    if (keys && (key === undefined || keys.includes(key))) return node as HTMLElement
    // A key or a press in what lies on top does nothing in the list under it. Taking back does, wherever one is.
    if ((key ? !key.startsWith('Mod+') : presses.includes(what)) && (node as Element).hasAttribute?.('popover')) return undefined
  }
  return undefined
}
const hears_it = (event: Event, what: string, more: Omit<Happened, 'what'> = {}, key?: string) => {
  // What the page itself does while it is changed, such as taking the keyboard from a field that goes, is nothing that a hand did.
  if (changing) return false
  // A key that is hit while nothing has the keyboard is for the page as a whole.
  const from = event.target === document.body ? root.querySelector('[data-page]')?.firstElementChild ?? root.firstElementChild : event.target
  const node = near(from, what, key)
  if (node && (what === 'enter' || presses.includes(what))) {
    // A list hears it for its rows, and is told which of them it was.
    const row = (event.target as Element).closest<HTMLElement>('[data-key]')
    if (row && node.contains(row) && row !== node) more = { text: what === 'enter' ? `${row.dataset.at} ${row.dataset.key}` : row.dataset.key! }
    else if (node.dataset.list !== undefined) return false
  }
  if (node) tell({ what: what === 'writing' ? 'keys' : what, node: numbers.get(node)!, ...(key !== undefined && { key }), ...more })
  return !!node
}
/** What stands in a field, or which row it is. */
const typed = (event: Event) => (event.target as HTMLInputElement).value ?? (event.target as HTMLElement).dataset?.key ?? ''
let touch = false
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
root.addEventListener('drop', (event) => { const all = event.dataTransfer?.files; if (all?.length) { event.preventDefault(); taken(near(event.target, 'files'), all) } })
// The first press may have replaced what was under the pointer. Browsers
// start counting clicks at one again on a new element, as do two taps.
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
  const chooses = near(event.target, 'choose')
  if (chooses) { const field = Object.assign(document.createElement('input'), { type: 'file', multiple: true }); field.onchange = () => taken(near(chooses, 'files'), field.files!); field.click(); return }
  // On a row it picks that one too, or all as far as there. A name in it is a link, and opens in a tab of its own as links do.
  if (!link && (event.metaKey || event.ctrlKey || event.shiftKey) && hears_it(event, event.shiftKey ? 'reach' : 'pick')) return event.preventDefault()
  if (link && (link.target === '_blank' || link.hasAttribute('download') || event.metaKey || event.ctrlKey || event.shiftKey || !link.getAttribute('href')?.startsWith(mount + '/'))) return
  if (link && !(press && link.contains(press))) { event.preventDefault(); tell({ what: 'go', text: link.getAttribute('href')!.slice(mount.length) }) } else if (press) { event.preventDefault(); hears_it(event, 'press') }
})
root.addEventListener('compositionstart', (event) => { composing = { node: event.target as Node, was: typed(event) } })
root.addEventListener('compositionend', (event) => {
  const { was = '', now } = composing ?? {}
  composing = undefined
  if (now?.endsWith(was)) becomes(event.target as HTMLInputElement, was, now)
  hears_it(event, 'type', { text: typed(event) })
})
root.addEventListener('input', (event) => { if (!(event as InputEvent).isComposing) hears_it(event, 'type', { text: typed(event) }) })
// A press gives the keyboard to what is pressed, and then does something. What it does comes first, so that nothing is drawn between the press and that.
root.addEventListener('focusin', (event) => { if (down) addEventListener('pointerup', () => setTimeout(() => { if ((event.target as Node).isConnected) hears_it(event, 'enter') }, 60), { once: true }); else hears_it(event, 'enter') })
// It has left when it is in none of what hears of that: a field and the buttons under it are one. A press on such a button leaves the keyboard in the field, which Safari would otherwise not.
root.addEventListener('focusout', (event) => { if ((event.target as Node).isConnected && !near(event.target, 'leave')?.contains(event.relatedTarget as Node | null)) hears_it(event, 'leave', { text: typed(event) }) })
root.addEventListener('mousedown', (event) => { if ((event.target as Element).closest('button') && near(event.target, 'leave')) event.preventDefault() })
/** The menu of a thing where the pointer is, once that is up again: a browser shuts whatever has opened under a button that is let go. */
const menu = (event: Event, x: number, y: number) => {
  // So is its menu, where one pastes.
  if (in_field(event) || !near(event.target, 'menu')) return
  event.preventDefault()
  const opens = () => { pointed = { x, y, at: performance.now() }; hears_it(event, 'menu') }
  if (!down) return opens()
  const up = new AbortController()
  for (const one of ['pointerup', 'pointercancel']) addEventListener(one, () => { up.abort(); setTimeout(opens) }, { signal: up.signal })
}
root.addEventListener('contextmenu', (event) => menu(event, event.clientX, event.clientY))
// An iPhone says nothing of a finger that is held still. The menu comes when it is lifted, since a browser shuts whatever has opened under a finger that is down.
let holds: ReturnType<typeof setTimeout> | undefined, held: { x: number; y: number } | undefined
root.addEventListener('touchstart', (event) => {
  const { clientX: x, clientY: y } = event.touches[0]!
  clearTimeout(holds); held = undefined
  if (event.touches.length === 1 && near(event.target, 'menu') && !(event.target as Element).closest('[data-drag],input,textarea')) holds = setTimeout(() => { held = { x, y }; navigator.vibrate?.(10) }, 500)
}, { passive: true })
root.addEventListener('touchend', (event) => { clearTimeout(holds); if (held) { const { x, y } = held; held = undefined; event.preventDefault(); setTimeout(() => menu(event, x, y)) } })
for (const one of ['touchmove', 'touchcancel', 'contextmenu']) root.addEventListener(one, () => { clearTimeout(holds); held = undefined }, { passive: true, capture: true })
root.addEventListener('toggle', (event) => { if ((event as ToggleEvent).newState === 'closed' && (event.target as Node).isConnected) hears_it(event, 'shut') }, true)
const in_field = (event: Event) => (event.target as Element).matches('input,textarea,select')
document.addEventListener('paste', (event) => {
  // A program such as Excel puts a picture of the words beside them. The words are what is meant, also on a value that they begin.
  if (event.clipboardData?.files.length && !event.clipboardData.getData('text/plain') && near(event.target, 'files')) { event.preventDefault(); taken(near(event.target, 'files'), event.clipboardData.files); return }
  const text = event.clipboardData?.getData('text/plain') ?? ''; if (text && !in_field(event) && hears_it(event, 'writing', { text }, 'Letter')) event.preventDefault() })
document.addEventListener('keydown', (event) => {
  if (event.isComposing) return
  const key = `${event.ctrlKey || event.metaKey ? 'Mod+' : ''}${event.altKey ? 'Alt+' : ''}${event.shiftKey && event.key.length > 1 ? 'Shift+' : ''}${event.key === ' ' ? 'Space' : event.key}`
  // Escape closes what lies on top first. A browser does that by itself, but WebKit does not while somebody writes in it.
  const top = key === 'Escape' && [...document.querySelectorAll<HTMLElement>('[popover=auto]:popover-open')].at(-1)
  if (top) { event.preventDefault(); top.hidePopover(); return }
  // Enter on a button in a row is the button's.
  if ((key === 'Enter' || key === 'Space') && (event.target as Element).matches('button,a[href]') && near(event.target, 'keys', key) !== event.target) return
  // A letter belongs to the field that somebody writes in, whatever it does in the list around that.
  const character = [...event.key].length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
  const letter = character && near(event.target, 'keys', key) !== event.target
  // A value that can be written in takes the first letter before a shortcut around it.
  if (letter && key !== 'Space' && key !== '/' && !in_field(event) && hears_it(event, 'writing', { text: event.key }, 'Letter')) { event.preventDefault(); return }
  if (!(letter && in_field(event)) && hears_it(event, 'keys', { text: typed(event) }, key)) { event.preventDefault(); return }
  // Taking back a letter, going along the words and the like is the field's own, unless it is the field itself that asks to hear of it.
  if ((!in_field(event) || near(event.target, 'writing', key) === event.target) && hears_it(event, 'writing', { text: typed(event) }, key)) { event.preventDefault(); return }
})
const waiting = new WeakSet<HTMLElement>()
/** Where a list is to stand as soon as its rows are there, unless somebody has gone elsewhere meanwhile. */
const places = new Map<HTMLElement, number>()
// The program thinks that it stands there already, so it is told where it really is.
for (const what of ['pointerdown', 'wheel', 'keydown']) addEventListener(what, () => { const all = [...places.keys()]; places.clear(); for (const one of all) if (one.isConnected) measured(one) }, { capture: true, passive: true })
const measured = (node: HTMLElement) => tell({ what: 'scroll', node: numbers.get(node)!, top: places.get(node) ?? node.scrollTop, high: node.clientHeight })
root.addEventListener('scroll', (event) => {
  const node = event.target as HTMLElement
  if (!hears.get(node)?.has('scroll')) return
  // If every visible row is already here, only the spare rows need refilling. Let the browser paint first.
  // A larger jump always wins, even if an idle callback is still waiting.
  const range = node.querySelector<HTMLElement>('[data-window]')?.dataset.window?.split(' ').map(Number)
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
addEventListener('popstate', () => { if (document.activeElement?.matches('input,textarea')) (document.activeElement as HTMLElement).blur(); void travel(here()) })
// Another tab of this browser has kept something else.
addEventListener('storage', ({ key, newValue }) => { if (key?.startsWith(kept) && key !== kept + 'language') tell({ what: 'kept', key: key.slice(kept.length), text: newValue ?? '""' }) })
document.addEventListener('visibilitychange', () => tell({ what: document.visibilityState === 'hidden' ? 'hidden' : 'seen' }))

// ── Beginning, and beginning again with a new version ──

const files: Record<string, string> = JSON.parse(document.documentElement.dataset.files ?? '{}')
const file = (name: string) => files[name] ?? name
/** How wide the page is, in steps, so that the program hears of it now and then while a window is drawn wider. */
const wide = () => Math.floor(document.documentElement.clientWidth / 50) * 50
let was_wide = wide()
addEventListener('resize', () => { if (wide() !== was_wide) tell({ what: 'wide', text: `${was_wide = wide()}` }) })
const spoken = localStorage.getItem(kept + 'language') ?? 'en'
let swedish: Promise<string> | undefined
const words = async (language: string) => language === 'sv' ? swedish ??= fetch(file('sv.txt')).then((r) => {
  if (!r.ok) throw Error(r.statusText)
  return r.text()
}).catch((e) => { swedish = undefined; throw e }) : ''
declare const AREAS: Record<string, string>
const areaOf = (to: string) => AREAS['/' + to.split(/[/?]/)[1]] ?? 'screens'
const ready = new Map<string, Promise<WebAssembly.Module>>()
let active = areaOf(here()), turn = 0
class MissingProgram extends Error {}
const load = async (area: string) => {
  const response = await fetch(file(area + '.wasm'))
  if (response.status === 404) throw new MissingProgram()
  return WebAssembly.compileStreaming(response)
}
const prepare = (area: string) => {
  if (!ready.has(area)) ready.set(area, load(area).catch((e) => { ready.delete(area); throw e }))
  return ready.get(area)!
}
for (const what of ['pointerover', 'pointerdown', 'focusin']) root.addEventListener(what, (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]')
  if (link?.origin === location.origin && link.pathname.startsWith(mount + '/')) void prepare(areaOf(link.pathname.slice(mount.length))).catch(() => {})
})
// Drafts are kept locally, but a write can be waiting in this tab alone.
let afterWrites: (() => void) | undefined
const reopen = (to: string, push?: boolean) => {
  afterWrites = () => push ? location.assign(mount + to) : location.replace(mount + to)
  tell({ what: 'newer' })
}
const travel = async (to: string, push?: boolean) => {
  afterWrites = undefined
  const area = areaOf(to), mine = ++turn
  const go = () => history[push ? 'pushState' : 'replaceState'](null, '', mount + to)
  if (area === active) { if (push === undefined) tell({ what: 'back', text: to }); else go(); return }
  for (let tries = 1; ; tries++) try {
    const next = await WebAssembly.instantiate(await prepare(area), {}), text = await words(document.documentElement.lang)
    if (mine !== turn) return
    begins(next, text, to, spare)
    active = area
    if (push !== undefined) go()
    return
  } catch (e) {
    if (e instanceof WebAssembly.RuntimeError) { reportError(e); if (tries < 3) continue }
    if (mine !== turn) return
    // A missing file and a signed-out colleague get the same answer.
    if (e instanceof MissingProgram) {
      const { status } = await asks(JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: 'me', with: {} }] }))
      if (mine !== turn) return
      if (push === undefined) history.replaceState(null, '', mount + (JSON.parse(spare) as { address: string }).address)
      if (status === 401) return tell({ what: 'signed_out' })
      if (status === 200) return reopen(to, push)
      return tell({ what: 'away' })
    }
    // The one that is there goes on, and the address is its own again.
    if (push === undefined) history.pushState(null, '', mount + (JSON.parse(spare) as { address: string }).address)
    return tell({ what: 'away' })
  }
}
/** Nothing waits between the copy of the old one and the new one, or a reply could get lost there. Until the new one has said how the page looks, the old one is the program. */
const begins = (next: WebAssembly.Instance, text: string, address: string, was?: string, { light = true, fell = 0, about = 0n } = {}) => {
  const it = next.exports as unknown as Program, language = localStorage.getItem(kept + 'language') ?? 'en', dice = crypto.getRandomValues(new BigUint64Array(2))
  const all = Object.fromEntries(Object.keys(localStorage).filter((one) => one.startsWith(kept)).map((one) => [one.slice(kept.length), localStorage.getItem(one)]))
  const first = JSON.stringify({ address, language, words: text, ahead: -new Date().getTimezoneOffset() * 60, touch: matchMedia('(any-pointer:coarse)').matches, wide: wide(), builds: document.documentElement.dataset.writes !== undefined, kept: all, fell })
  it.__wasm_call_ctors?.()
  // These are larger than the numbers of JSON.parse.
  const head = lent(it, encoder.encode(`${first.slice(0, -1)},"dice":{"one":${dice[0]},"two":${dice[1]}}${was ? `,"returns":${document.activeElement === document.body ? 0n : returns},"again":${about},"was":${was}` : ''}}`))
  const mine = it.screens_begin(...head, Date.now())
  back(it, head)
  // A program from another release may not read this one's state.
  if (!mine) { if (light) throw new MissingProgram(); return reopen(address) }
  const page = said(it, mine, it.screens_said(mine, 0, 0)), copy = said(it, mine, it.screens_saves(mine, 1))
  program = it; app = mine; spare = copy
  document.documentElement.lang = language
  does(page, () => {
    if (!was) return
    // The new one brings its own looks, and draws the page itself unless it has been told how that is.
    sheet.textContent = ''; composing = undefined
    if (light) { nodes.clear(); nodes.set(0, root); root.replaceChildren() }
  })
}

let falling: number[] = [], again: Happened | undefined, half: { value: string; from: number | null; to: number | null } | undefined
/** What comes by itself and will come again. All else is somebody's doing. */
const BY_ITSELF = ['came', 'up', 'down', 'said', 'tick', 'scroll', 'kept']
/** The program has ended where it stood, by a mistake of ours or of the browser. It is begun anew from the last state that held, and hears once more what somebody did when it fell. When it
 * falls on that again it goes on without, so only what comes by itself can make it fall over and over. */
const falls = async (why: unknown, what?: Happened, about = 0n) => {
  reportError(why)
  const now = Date.now(), done = !!what && !BY_ITSELF.includes(what.what)
  falling = falling.filter((at) => now - at < 10_000)
  if (!done) falling.push(now)
  program = undefined; clearTimeout(clock)
  if (line) { line.onclose = null; line.close(); line = undefined }
  if (falling.length > 3) {
    const sorry = document.createElement('p')
    sorry.role = 'alert'; sorry.style.padding = '12px 20px'
    sorry.textContent = document.documentElement.lang === 'sv' ? 'Den här sidan har stannat. Ladda om den.' : 'This page has stopped. Reload it.'
    root.before(sorry); return
  }
  // Letters stand in the field, and are heard from there.
  again = done && !what.again && what.what !== 'type' ? what : undefined
  try {
    const next = await WebAssembly.instantiate(await prepare(active), {}), text = await words(document.documentElement.lang)
    // Somebody may have gone to another area meanwhile, and that one stands.
    if (program) { again = undefined; return }
    // Letters may have come until now.
    const field = document.activeElement
    half = !what?.again && (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) ? { value: field.value, from: field.selectionStart, to: field.selectionEnd } : undefined
    begins(next, text, here(), spare, { fell: Math.max(1, falling.length), about: again ? about : 0n })
    if (again && !about) { const it = again; again = undefined; tell({ ...it, again: true }) }
  } catch (e) { void falls(e) }
}
/** What was being written goes on where the caret was. */
const goes_on = (node: HTMLElement, number: number) => {
  if (!half || !(node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement)) return
  const { value, from, to } = half; half = undefined
  if (node.value !== value) { node.value = value; setTimeout(() => tell({ what: 'type', node: number, text: value, again: true })) }
  if (from !== null) node.setSelectionRange(from, to)
}
root.addEventListener('focusin', (event) => { try { if (program) returns = where(program, numbers.get(event.target as Node) ?? 0) } catch (e) { void falls(e) } })

/** A new version goes on with all of the state of the one before, and touches nothing on the page. */
export const renew = async (address: string) => {
  const { instance } = await WebAssembly.instantiateStreaming(fetch(address), {}), text = await words(document.documentElement.lang)
  if (program) begins(instance, text, here(), said(program, app, program.screens_saves(app, 0)), { light: false })
}
// All signs stand in the page once. From a file beside it a browser reads all of them again whenever new ones are drawn, some 50 ms at each press with the processor at a quarter.
void fetch(file('signs.svg')).then((it) => it.text()).then((all) => document.body.insertAdjacentHTML('beforeend', all))
export const start = async () => {
  const [module, text] = await Promise.all([prepare(active), words(spoken)])
  try { begins(await WebAssembly.instantiate(module, {}), text, here()) } catch (e) { if (!(e instanceof WebAssembly.RuntimeError)) throw e; await falls(e) }
}
/** For an agent in the browser, and for the tools of one: what is said is what a button would say. */
Object.assign(globalThis, { scope: { say: (what: unknown) => tell({ what: 'say', text: JSON.stringify(what) }), does: (what: unknown) => tell({ what: 'do', text: JSON.stringify(what) }), state: () => program && JSON.parse(said(program, app, program.screens_saves(app, 0))) as unknown } })
