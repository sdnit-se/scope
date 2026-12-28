// A letter to many as it will look, in a page of its own, since a phone's width and the looks of a letter hold for a page as a whole. Nothing runs in it. What Blood draws over it, such as
// what one presses to change a part (`data-lies` with its id), is laid where that part stands (`data-id`), which only a browser can say.
//
// The letter is drawn by a small program, `letter.wasm`, which has the server's own lines of code for that and is fetched when somebody opens the first one. It draws after the browser has
// painted what somebody did, and of letters that follow each other only the last. Until it is there, or when it does not come, what the server has drawn stands there.
type Letter = { ask: string; page: string; shown: string; timer?: ReturnType<typeof setTimeout>; at: number }
const letters = new Map<HTMLIFrameElement, Letter>()
let sizes: ResizeObserver | undefined

interface Program { memory: WebAssembly.Memory; __wasm_call_ctors?(): void; blood_alloc(size: number, align: number): number; blood_free(at: number, size: number): void
  letter_draws(at: number, size: number): bigint; letter_says(it: bigint, at: number, size: number): number; letter_goes(it: bigint): void }
/** What draws, out of the program that has come. */
export const opened = (instance: WebAssembly.Instance) => {
  const it = instance.exports as unknown as Program
  it.__wasm_call_ctors?.()
  return (ask: string) => {
    const bytes = new TextEncoder().encode(ask), from = it.blood_alloc(bytes.length, 16) >>> 0
    new Uint8Array(it.memory.buffer, from, bytes.length).set(bytes)
    const one = it.letter_draws(from, bytes.length), size = it.letter_says(one, 0, 0), to = it.blood_alloc(size || 1, 16) >>> 0
    it.letter_says(one, to, size)
    const page = new TextDecoder().decode(new Uint8Array(it.memory.buffer, to, size))
    it.letter_goes(one); it.blood_free(from, bytes.length); it.blood_free(to, size || 1)
    return page
  }
}
let program: ReturnType<typeof opened> | undefined, fetches: (() => Promise<Response>) | undefined, has = () => {}, tried = -Infinity
/** Where the program is fetched from, and who is told when it is there. */
export const draws = (from: () => Promise<Response>, then: () => void) => { fetches = from; has = then }
export const programs = () => (program ? ['letter'] : [])
/** Blood hears of it when nobody writes beside the letter, since the words are written in it from then on and the field there goes. */
const says_so = () => {
  if (!document.activeElement?.closest('aside [data-text]')) return has()
  document.addEventListener('focusout', () => setTimeout(says_so), { once: true })
}
const wants = () => {
  // One that did not come is asked for again when something changes, though not at each letter.
  if (program || !fetches || performance.now() - tried < 10_000) return
  tried = performance.now()
  WebAssembly.compileStreaming(fetches()).then((it) => WebAssembly.instantiate(it, {})).then((it) => { program = opened(it); for (const frame of letters.keys()) shows(frame); says_so() }).catch(() => {})
}

const shows = (frame: HTMLIFrameElement) => {
  const page = frame.contentDocument, it = letters.get(frame)
  // Before its own page has come there is another one, which goes away again, and it is drawn once more when all of its own has.
  if (!it || page?.URL !== 'about:srcdoc' || !page.documentElement) return
  let html = it.page
  if (it.ask && program) try { html = program(it.ask) || html } catch (e) { reportError(e); program = undefined }
  if (!html || html === it.shown) return
  it.shown = html
  const next = new DOMParser().parseFromString(html, 'text/html').documentElement
  for (const one of next.querySelectorAll('img')) one.decoding = 'sync'
  page.documentElement.replaceWith(page.adoptNode(next))
  // In the next frame, since this changes sizes itself.
  sizes ??= new ResizeObserver(() => requestAnimationFrame(() => lays()))
  sizes.disconnect()
  for (const one of letters.keys()) { if (one.contentDocument?.body) sizes.observe(one.contentDocument.body); if (one.isConnected) sizes.observe(shell(one)) }
  lays()
}
/** The first change is drawn as soon as what somebody did has been painted. While more follow at once, as when somebody types, it waits for a pause, though never long. */
const soon = (frame: HTMLIFrameElement, it: Letter) => {
  const now = performance.now(), follows = now - it.at < 150
  it.at = now
  if (it.timer && !follows) return
  clearTimeout(it.timer)
  const go = () => { it.timer = undefined; shows(frame) }
  it.timer = setTimeout(() => (follows ? go() : requestAnimationFrame(() => { it.timer = setTimeout(go) })), follows ? 60 : 0)
}
export const letter = (frame: HTMLIFrameElement, name: string, value: string) => {
  listens()
  let it = letters.get(frame)
  if (!it) { letters.set(frame, (it = { ask: '', page: '', shown: '', at: -Infinity })); const made = it; frame.addEventListener('load', () => { made.shown = ''; shows(frame) }) }
  if (name === 'letter') it.ask = value; else it.page = value
  if (it.ask) wants()
  soon(frame, it)
}

const AIR = 6
/** Where the words of a part stand in it, by its sort. What somebody writes over them looks as they do, and they are not seen meanwhile. */
const WORDS: Record<string, (part: Element) => HTMLElement | null | undefined> = { heading: (part) => part.querySelector<HTMLElement>('h1,h2,h3'), text: (part) => part.querySelector('p,ul')?.parentElement, quote: (part) => part.querySelector<HTMLElement>('div[style*="italic"]') }
const LOOKS = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textAlign', 'textTransform', 'color'] as const
let hidden: HTMLElement[] = []
const writes_over = (over: HTMLElement, part: Element | null, box?: DOMRect) => {
  const words = part && WORDS[over.dataset.writes!]?.(part), text = over.querySelector<HTMLElement>('[role=textbox]')
  if (!text) return
  const at = words ? words.getBoundingClientRect() : undefined, looks = words ? words.ownerDocument.defaultView!.getComputedStyle(words) : undefined
  Object.assign(over.style, { left: `${at && box ? at.left - box.left : 0}px`, top: `${at && box ? at.top - box.top : 0}px`, width: at ? `${at.width}px` : '100%' })
  for (const one of LOOKS) text.style[one] = looks?.[one] ?? ''
  // The room between paragraphs, before the points of a list and between them, as the letter has it.
  for (const [name, much] of [['--space-4', '.85em'], ['--space-6', '1.3em'], ['--space-2', '.2em']] as const) text.style.setProperty(name, much)
  if (words) { words.style.visibility = 'hidden'; hidden.push(words) }
}
/** The letter and what lies over it stand in one thing, as wide as the letter, and that in another, which is as wide as there is room. */
const shell = (frame: HTMLIFrameElement) => frame.parentElement!.parentElement!
export const lays = () => {
  for (const one of hidden) one.style.visibility = ''
  hidden = []
  for (const frame of letters.keys()) {
    // One that is drawn out of sight comes into the page soon, and is laid then.
    if (frame.closest('[data-behind]')) continue
    if (!frame.isConnected) { clearTimeout(letters.get(frame)!.timer); letters.delete(frame); continue }
    const page = frame.contentDocument, paper = frame.parentElement!, around = shell(frame), wide = Number(frame.dataset.wide)
    if (page?.URL !== 'about:srcdoc' || !page.body) continue
    frame.style.width = `${wide}px`
    const high = Math.ceil(page.body.getBoundingClientRect().height), scale = Math.min(1, around.clientWidth / wide)
    frame.style.height = `${high}px`
    Object.assign(paper.style, { width: `${wide}px`, height: `${high}px`, transformOrigin: '0 0', transform: scale < 1 ? `scale(${scale})` : '', marginInlineStart: `${Math.max(0, (around.clientWidth - wide * scale) / 2)}px` })
    around.style.height = `${high * scale}px`; paper.style.setProperty('--larger', `${1 / scale}`)
    const at = new Map<Element, DOMRect>()
    for (const one of paper.querySelectorAll<HTMLElement>('[data-lies]')) {
      const part = page.querySelector(`[data-id="${CSS.escape(one.dataset.lies!)}"]`), box = part?.getBoundingClientRect(), over = one.querySelector<HTMLElement>(':scope > * > [data-writes]'), outer = at.get(one.parentElement!.closest('[data-lies]')!)
      // What a phone does not show has no place there.
      // One that was put in just now is drawn in a moment, and has the keyboard already, as has the section that came with it.
      const holds = !!one.querySelector('[data-writes]')
      one.style.display = box?.height || holds ? '' : 'none'; one.style.opacity = box || !holds ? '' : '0'
      if (over) writes_over(over, part, box)
      if (!box) continue
      at.set(one, box)
      // The line around a part stands a little beside its words, and not on the first letter of each line.
      const air = one.matches('[aria-pressed]') ? AIR : 0
      Object.assign(one.style, { left: `${box.left - (outer?.left ?? 0) - air}px`, top: `${box.top - (outer?.top ?? 0)}px`, width: `${box.width + 2 * air}px`, height: `${box.height}px` })
    }
  }
  follows()
}

/** Where somebody writes is seen in the letter: as far into the words of the part as the caret stands in the field. And a part that is chosen is seen when it is. */
let chosen = ''
const follows = () => {
  const box = document.querySelector<HTMLElement>('[data-lies][aria-pressed=true]'), id = box?.dataset.lies ?? '', is_new = id !== chosen
  const frame = box && [...letters.keys()].find((one) => one.parentElement!.contains(box)), part = frame?.contentDocument?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)
  const text = document.activeElement?.matches('[data-text] [role=textbox]') && !document.activeElement.closest('[data-writes]') ? document.activeElement : undefined, caret = getSelection()
  if (!box) chosen = ''
  if (!frame || !part || !(text || is_new)) return
  chosen = id
  let share = 0
  if (text && caret?.focusNode && text.contains(caret.focusNode)) { const before = document.createRange(); before.setStart(text, 0); before.setEnd(caret.focusNode, caret.focusOffset); share = before.toString().length / Math.max(1, text.textContent!.length) }
  let left = Math.round(part.textContent!.length * share), at = part.getBoundingClientRect()
  for (const all = frame.contentDocument!.createTreeWalker(part, NodeFilter.SHOW_TEXT); text && all.nextNode();) {
    const node = all.currentNode as Text, line = frame.contentDocument!.createRange()
    if (node.length && left <= node.length) { line.setStart(node, Math.max(0, left - 1)); line.setEnd(node, Math.max(1, left)); at = line.getBoundingClientRect(); break }
    left -= node.length
  }
  let stage: HTMLElement | null = frame.parentElement
  while (stage && !['auto', 'scroll'].includes(getComputedStyle(stage).overflowY)) stage = stage.parentElement
  if (!stage) return
  const scale = frame.getBoundingClientRect().width / frame.offsetWidth, top = frame.getBoundingClientRect().top + at.top * scale, high = Math.min(at.height * scale, stage.clientHeight), seen = stage.getBoundingClientRect()
  if (top < seen.top + 8 || top + high > seen.bottom - 8) stage.scrollTop += top + high / 2 - (seen.top + seen.height / 2)
}
let follow = 0
const again = () => { cancelAnimationFrame(follow); follow = requestAnimationFrame(follows) }
let hears = false, pressed: { across: number; down: number } | undefined, puts_caret = (_text: HTMLElement, _x: number, _y: number) => {}
/** How the caret is put where somebody pressed. */
export const carets = (how: typeof puts_caret) => { puts_caret = how }
/** From the first letter on, since whoever only draws one has no page. */
const listens = () => {
  if (hears) return
  hears = true
  document.addEventListener('selectionchange', () => { if (letters.size) again() })
  addEventListener('resize', () => { if (letters.size) again() })
  // The press that chooses a part leads into its words, to the letter that was pressed. The letter gets smaller meanwhile, so it is known by where it stands in the part.
  document.addEventListener('click', (event) => { const box = event.detail ? (event.target as Element).closest('[aria-pressed][data-lies]')?.getBoundingClientRect() : undefined; pressed = box && { across: (event.clientX - box.left) / box.width, down: (event.clientY - box.top) / box.height } }, true)
  document.addEventListener('keydown', () => { pressed = undefined }, true)
  document.addEventListener('focusin', (event) => {
    const text = event.target as HTMLElement, at = pressed
    if (!at || !text.closest('[data-writes]')) return
    pressed = undefined
    requestAnimationFrame(() => { const box = document.querySelector('[data-lies][aria-pressed=true]')?.getBoundingClientRect(); if (box) puts_caret(text, box.left + at.across * box.width, box.top + at.down * box.height) })
  })
}
