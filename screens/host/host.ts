// What a browser gives to nobody but a script, and no more than that: the page is touched as Blood says, and Blood hears what a hand, the server and the clock do.
import { hands } from './hands.ts'
import { href } from './link.ts'

type Errand =
  | { do: 'Fetch'; id: string; body: string } | { do: 'Line'; to: string } | { do: 'Ping' } | { do: 'Hang' } | { do: 'Go'; to: string; push: boolean }
  | { do: 'Focus'; node: number } | { do: 'Scroll'; node: number; top: number } | { do: 'Keep'; name: string; value: string } | { do: 'Language'; is: string } | { do: 'Copy'; text: string }
type Said = { page: (number | string)[]; css: string; then: Errand[]; wake: number }
type Happened = { what: string; node?: number; text?: string; key?: string; top?: number; high?: number; status?: number }
interface Program {
  memory: WebAssembly.Memory; __wasm_call_ctors?(): void; blood_alloc(size: number, align: number): number; blood_free(at: number, size: number): void
  screens_begin(at: number, size: number, now: number): bigint; screens_happened(app: bigint, at: number, size: number, body: number, long: number): number
  screens_saves(app: bigint): number; screens_said(app: bigint, at: number, size: number): number
}

const mount = location.pathname.startsWith('/next/') ? '/next' : ''
const here = () => location.pathname.slice(mount.length) + location.search
const root = document.getElementById('page')!, sheet = document.head.appendChild(document.createElement('style'))
const nodes = new Map<number, Node>([[0, root]]), numbers = new WeakMap<Node, number>([[root, 0]]), hears = new WeakMap<Node, Map<string, string[]>>()
const encoder = new TextEncoder(), decoder = new TextDecoder(), kept = 'scope.', svg = 'http://www.w3.org/2000/svg'
let program: Program, app = 0n, line: WebSocket | undefined, clock: ReturnType<typeof setTimeout> | undefined, composing: { node: Node; was: string; now?: string } | undefined

// ── Between the two ──

const lent = (bytes: Uint8Array): [number, number] => {
  if (!bytes.length) return [0, 0]
  const at = program.blood_alloc(bytes.length, 16) >>> 0
  new Uint8Array(program.memory.buffer, at, bytes.length).set(bytes)
  return [at, bytes.length]
}
const back = ([at, size]: [number, number]) => { if (size) program.blood_free(at, size) }
const said = (size: number) => {
  if (!size) return ''
  const at = program.blood_alloc(size, 16) >>> 0
  program.screens_said(app, at, size)
  const text = decoder.decode(new Uint8Array(program.memory.buffer, at, size))
  program.blood_free(at, size)
  return text
}
const none = new Uint8Array()
export const tell = (what: Happened, body = none) => {
  const head = lent(encoder.encode(JSON.stringify({ ...what, focus: numbers.get(document.activeElement ?? root) ?? 0, now: Date.now() }))), rest = lent(body)
  let size = 0
  try { size = program.screens_happened(app, ...head, ...rest) } catch (e) {
    // A mistake of ours in Blood ends the program where it stood. The page begins again from its address, with what was half written, but not over and over.
    if (Date.now() - Number(sessionStorage.getItem(kept + 'fell') ?? 0) > 10_000) { sessionStorage.setItem(kept + 'fell', `${Date.now()}`); location.reload() }
    throw e
  }
  back(head); back(rest)
  does(said(size))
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
  if (name === 'href' && value !== undefined) value = href(mount, value)
  if (value === undefined) node.removeAttribute(name); else node.setAttribute(name, value)
}
let changing = false
const does = (text: string) => { changing = true; try { changes(text) } finally { changing = false } }
const changes = (text: string) => {
  if (!text) return
  const { page, css, then, wake } = JSON.parse(text) as Said, opened: HTMLElement[] = [], focused: HTMLElement[] = []
  if (css) sheet.append(css)
  for (let i = 0; i < page.length; ) {
    const what = page[i] as number, dom = page[i + 1] as number
    if (what === 0) {
      const tag = page[i + 2] as string
      const node = tag === '#' ? document.createTextNode('') : ['svg', 'use', 'path', 'circle', 'rect'].includes(tag) ? document.createElementNS(svg, tag) : document.createElement(tag)
      nodes.set(dom, node); numbers.set(node, dom); i += 3
    } else if (what === 1) { nodes.get(dom)!.textContent = page[i + 2] as string; i += 3 }
    else if (what === 2) {
      const node = nodes.get(dom) as HTMLElement, name = page[i + 2] as string
      attribute(node, name, page[i + 3] as string); i += 4
      if (name === 'popover') opened.push(node); else if (name === 'autofocus') focused.push(node)
    } else if (what === 3) { attribute(nodes.get(dom) as Element, page[i + 2] as string, undefined); i += 3 }
    else if (what === 4) { put(nodes.get(dom)!, nodes.get(page[i + 2] as number)!, page[i + 3] ? nodes.get(page[i + 3] as number)! : null); i += 4 }
    else { away(nodes.get(dom)!); i += 2 }
  }
  for (const one of opened) if (one.isConnected) shows(one)
  for (const one of focused) if (one.isConnected) { one.focus(); if (one instanceof HTMLInputElement || one instanceof HTMLTextAreaElement) { if (one.getAttribute('autofocus') === 'end') one.setSelectionRange(one.value.length, one.value.length); else one.select() } }
  for (const one of then) errand(one)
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

const errand = (one: Errand) => {
  if (one.do === 'Fetch') {
    const mine = early && one.body.endsWith(opening!) ? early : asks(one.body)
    early = undefined
    mine.then(({ status, body }) => free(() => tell({ what: 'came', text: one.id, status }, body)))
  } else if (one.do === 'Line') {
    const it = (line = new WebSocket(new URL(one.to, location.href).href.replace(/^http/, 'ws')))
    it.onopen = () => tell({ what: 'up' }); it.onclose = () => { if (line === it) line = undefined; tell({ what: 'down' }) }; it.onmessage = ({ data }) => tell({ what: 'said', text: String(data) })
  } else if (one.do === 'Ping') line?.send('ping')
  else if (one.do === 'Hang') line?.close()
  else if (one.do === 'Go') history[one.push ? 'pushState' : 'replaceState'](null, '', mount + one.to)
  else if (one.do === 'Focus') (nodes.get(one.node) as HTMLElement | undefined)?.focus()
  else if (one.do === 'Scroll') (nodes.get(one.node) as HTMLElement).scrollTop = one.top
  else if (one.do === 'Keep') localStorage.setItem(kept + one.name, one.value)
  else if (one.do === 'Copy') void navigator.clipboard.writeText(one.text)
  else { localStorage.setItem(kept + 'language', one.is); document.documentElement.lang = one.is; void words(one.is).then((text) => tell({ what: 'words', key: one.is }, encoder.encode(text))) }
}

// ── Hands ──

let down = false, moved = -Infinity, pointed: { x: number; y: number; at: number } | undefined
const hand = hands(root, (node) => numbers.get(node)!, (what) => tell(what))
/** What comes in waits while a button is down or a pointer is on its way, so that no row slips away under it. */
const free = (go: () => void) => { if (down || hand.busy() || performance.now() - moved < 150) setTimeout(() => free(go), 50); else go() }
const near = (from: EventTarget | null, what: string, key?: string) => {
  for (let node = from as Node | null; node; node = node.parentNode) { const keys = hears.get(node)?.get(what); if (keys && (key === undefined || keys.includes(key))) return node as HTMLElement }
  return undefined
}
const hears_it = (event: Event, what: string, more: Omit<Happened, 'what'> = {}, key?: string) => {
  // What the page itself does while it is changed, such as taking the keyboard from a field that goes, is nothing that a hand did.
  if (changing) return false
  // A key that is hit while nothing has the keyboard is for the page as a whole.
  const node = near(event.target === document.body ? root.firstElementChild : event.target, what, key)
  if (node && (what === 'press' || what === 'menu' || what === 'enter' || what === 'near')) {
    // A list hears it for its rows, and is told which of them it was.
    const row = (event.target as Element).closest<HTMLElement>('[data-key]')
    if (row && node.contains(row) && row !== node) more = { text: (what === 'enter' ? row.dataset.at : row.dataset.key)! }
    else if (node.dataset.list !== undefined) return false
  }
  if (node) tell({ what: what === 'writing' ? 'keys' : what, node: numbers.get(node)!, ...(key !== undefined && { key }), ...more })
  return !!node
}
/** What stands in a field, or which row it is. */
const typed = (event: Event) => (event.target as HTMLInputElement).value ?? (event.target as HTMLElement).dataset?.key ?? ''
addEventListener('pointerdown', () => { down = true }, true)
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
root.addEventListener('click', (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]'), press = near(event.target, 'press')
  if (link && (event.metaKey || event.ctrlKey || event.shiftKey || !link.getAttribute('href')?.startsWith(mount + '/'))) return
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
  if (!near(event.target, 'menu')) return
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
document.addEventListener('paste', (event) => { const text = event.clipboardData?.getData('text/plain') ?? ''; if (text && !in_field(event) && hears_it(event, 'writing', { text }, 'Letter')) event.preventDefault() })
document.addEventListener('keydown', (event) => {
  if (event.isComposing) return
  const key = `${event.ctrlKey || event.metaKey ? 'Mod+' : ''}${event.altKey ? 'Alt+' : ''}${event.shiftKey && event.key.length > 1 ? 'Shift+' : ''}${event.key === ' ' ? 'Space' : event.key}`
  // Escape closes what lies on top first. A browser does that by itself, but WebKit does not while somebody writes in it.
  const top = key === 'Escape' && [...document.querySelectorAll<HTMLElement>('[popover=auto]:popover-open')].at(-1)
  if (top) { event.preventDefault(); top.hidePopover(); return }
  // Enter on a button in a row is the button's.
  if ((key === 'Enter' || key === 'Space') && (event.target as Element).matches('button,a[href]') && near(event.target, 'keys', key) !== event.target) return
  if (hears_it(event, 'keys', { text: typed(event) }, key)) { event.preventDefault(); return }
  // Taking back a letter, going along the words and the like is the field's own, unless it is the field itself that asks to hear of it.
  if ((!in_field(event) || near(event.target, 'writing', key) === event.target) && hears_it(event, 'writing', { text: typed(event) }, key)) { event.preventDefault(); return }
  // A letter on something that can be written in begins it, and so does what is pasted there.
  if ([...event.key].length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && !in_field(event) && hears_it(event, 'writing', { text: event.key }, 'Letter')) event.preventDefault()
})
const waiting = new WeakSet<HTMLElement>()
const measured = (node: HTMLElement) => tell({ what: 'scroll', node: numbers.get(node)!, top: node.scrollTop, high: node.clientHeight })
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
addEventListener('popstate', () => { if (document.activeElement?.matches('input,textarea')) (document.activeElement as HTMLElement).blur(); tell({ what: 'back', text: here() }) })
document.addEventListener('visibilitychange', () => tell({ what: document.visibilityState === 'hidden' ? 'hidden' : 'seen' }))

// ── Beginning, and beginning again with a new version ──

const narrow = matchMedia('(max-width:599px)')
narrow.onchange = () => tell({ what: 'narrow', text: narrow.matches ? 'yes' : '' })
const spoken = localStorage.getItem(kept + 'language') ?? 'en'
const words = async (language: string) => (language === 'sv' ? await (await fetch('words/sv.txt')).text() : '')
const loaded = async (from: Response | Promise<Response>) => (await WebAssembly.instantiateStreaming(from, {})).instance.exports as unknown as Program
const first_words = words(spoken)
const begins = async (next: Program, was?: string) => {
  const language = localStorage.getItem(kept + 'language') ?? 'en', dice = crypto.getRandomValues(new BigUint64Array(2))
  const all = Object.fromEntries(Object.keys(localStorage).filter((one) => one.startsWith(kept)).map((one) => [one.slice(kept.length), localStorage.getItem(one)]))
  const first = JSON.stringify({ address: here(), language, words: await (was ? words(language) : first_words), ahead: -new Date().getTimezoneOffset() * 60, touch: matchMedia('(any-pointer:coarse)').matches, narrow: narrow.matches, kept: all })
  program = next
  // The new one brings its own looks.
  if (was) sheet.textContent = ''
  program.__wasm_call_ctors?.()
  const head = lent(encoder.encode(`${first.slice(0, -1)},"dice":{"one":${dice[0]},"two":${dice[1]}}${was ? `,"was":${was}` : ''}}`))
  document.documentElement.lang = language
  app = program.screens_begin(...head, Date.now())
  back(head)
  does(said(program.screens_said(app, 0, 0)))
}
/** A new version goes on with the state of the one before. */
export const renew = async (address: string) => { const next = await loaded(fetch(address)); const was = said(program.screens_saves(app)); await begins(next, was) }
export const start = async (address: string) => { await begins(await loaded(fetch(address))); for (const node of nodes.values()) if (hears.get(node)?.has('scroll')) measured(node as HTMLElement) }
/** For an agent in the browser, and for the tools of one: what is said is what a button would say. */
Object.assign(globalThis, { scope: { say: (what: unknown) => tell({ what: 'say', text: JSON.stringify(what) }), state: () => JSON.parse(said(program.screens_saves(app))) as unknown } })
