import { cut_at, places, same, steps, THING, type Line } from './lines.ts'
type Letters = [text: string, looks: string, to: string, thing: string]
type Place = { line: number; at: number }
export type Asked = { how: string; text: string; own: string; was: string; from: Place; to: Place; when: number }
type Tell = (what: { what: string; node?: number; text?: string; key?: string }) => void

const element = (node: Node | null | undefined) => (node instanceof HTMLElement ? node : node?.parentElement) ?? undefined
const line_of = (node: Node | null | undefined) => element(node)?.closest<HTMLElement>('[data-line]') ?? undefined
const text_of = (node: Node | null | undefined) => element(node)?.closest<HTMLElement>('[contenteditable=true]') ?? undefined
const is_thing = (node: Node) => node instanceof HTMLElement && node.contentEditable === 'false'
const says = (node: Node): string => (node instanceof Text ? node.data : is_thing(node) ? THING : [...node.childNodes].map(says).join(''))
const MAC = /^(Mac|iP)/.test(navigator.platform)
const place_of = (child: Node) => [...child.parentNode!.childNodes].indexOf(child as ChildNode)

const is_shut = (line?: Node | null): line is HTMLElement => line instanceof HTMLElement && !!line.dataset.line && line.contentEditable === 'false'
const pasted = (data: DataTransfer | null) => decodeURIComponent(/data-scope="([^"]*)"/.exec(data?.getData('text/html') ?? '')?.[1] ?? '')
const place = (node: Node, offset: number, ends = false): Place | undefined => {
  let line = line_of(node), at = 0
  if (!line) {
    const before = ends ? node.childNodes[offset - 1] : undefined
    if (is_shut(before)) return { line: Number(before.dataset.line), at: says(before).length }
    const all = [...(text_of(node)?.querySelectorAll<HTMLElement>('[data-line]') ?? [])], next = node.childNodes[offset]
    const after = next && all.find((one) => next.contains(one) || next.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING)
    line = after ?? all.at(-1)
    return line && { line: Number(line.dataset.line), at: after ? 0 : says(line).length }
  }
  const counts = (one: Node): boolean => {
    if (one === node) { at += one instanceof Text ? offset : [...one.childNodes].slice(0, offset).map(says).join('').length; return true }
    if (one instanceof Text || is_thing(one)) { at += says(one).length; return one.contains(node) }
    return [...one.childNodes].some(counts)
  }
  counts(line)
  return { line: Number(line.dataset.line), at }
}
const spot = (line: HTMLElement, at: number): [Node, number] => {
  let last: [Node, number] = [line, 0]
  const walks = (node: Node): [Node, number] | undefined => {
    for (const one of node.childNodes) {
      if (one instanceof Text) { if (at <= one.length) return [one, at]; at -= one.length; last = [one, one.length] }
      else if (is_thing(one)) { if (!at) return [node, place_of(one)]; at -= 1; last = [node, place_of(one) + 1] }
      else { const found = walks(one); if (found) return found }
    }
    return undefined
  }
  return walks(line) ?? last
}

const put = (node: Text, now: string) => {
  const was = node.data
  if (was === now) return
  const [front, back] = same(was, now)
  node.replaceData(front, was.length - front - back, now.slice(front, now.length - back))
}
const fits = (node: Node, [text, looks, to, thing]: Letters) => !looks && !to && !thing ? node instanceof Text
  : node instanceof HTMLElement && node.tagName === (to ? 'A' : 'SPAN') && node.className === looks && (node.getAttribute('href') ?? '') === to && is_thing(node) === !!thing && node.childNodes.length === 1 && node.firstChild instanceof Text && (!thing || node.textContent === text)
const made = ([text, looks, to, thing]: Letters) => {
  if (!looks && !to && !thing) return document.createTextNode(text)
  const node = document.createElement(to ? 'a' : 'span')
  node.className = looks; node.textContent = text
  if (to) node.setAttribute('href', to)
  if (/^https?:/.test(to)) { node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer') }
  if (thing) node.contentEditable = 'false'
  return node
}

const LETTERS = /^insert(Text|ReplacementText|CompositionText|FromComposition)$/
export const writes = (root: HTMLElement, number: (node: Node) => number, tell: Tell, way: (to: string) => string | undefined, gone: () => boolean, waits_now: () => void) => {
  let made_here = 0
  const is_new = (line: HTMLElement) => Number(line.dataset.line) < 0
  const wanted = new WeakMap<HTMLElement, Letters[]>(), marks = new WeakMap<HTMLElement, string>(), copies = new WeakMap<HTMLElement, string[]>()
  let composing: HTMLElement | undefined, asked: Asked | undefined, told = '', before = false, telling = false

  const draws = (line: HTMLElement) => {
    if (line === composing) return
    const all = wanted.get(line) ?? []
    let at = line.firstChild
    for (const [i, one] of all.entries()) {
      while (at && !fits(at, one) && !all.slice(i + 1).some((later) => fits(at!, later))) { const next = at.nextSibling; at.remove(); at = next }
      if (at && fits(at, one)) { put((at instanceof Text ? at : at.firstChild) as Text, one[0]); at = at.nextSibling } else line.insertBefore(made(one), at)
    }
    const last = all.at(-1), open = !last || !!last[3] || last[0].endsWith('\n')
    let rest = false
    while (at) { const next = at.nextSibling; if (open && !rest && at.nodeName === 'BR') rest = true; else at.remove(); at = next }
    if (open && !rest) line.append(document.createElement('br'))
  }

  const page = () => { const now = document.activeElement; return now instanceof HTMLElement && now.contentEditable === 'true' ? now : undefined }
  let pressed = false, returns = false
  root.addEventListener('pointerdown', () => { pressed = true }, true)
  for (const one of ['click', 'keydown', 'pointercancel', 'contextmenu']) root.addEventListener(one, () => { pressed = false }, true)
  root.addEventListener('focusin', (event) => { returns = !pressed && !!text_of(event.target as Node) })
  const is_first = (here?: HTMLElement, it = getSelection()) => {
    const at = it?.isCollapsed && it.anchorNode ? place(it.anchorNode, it.anchorOffset) : undefined
    return !!it?.isCollapsed && (!at || at.at === 0 && String(at.line) === here?.querySelector<HTMLElement>('[data-line]')?.dataset.line)
  }
  const ends = () => {
    if (returns) { returns = false; if (is_first(page())) settles() }
    const it = getSelection(), here = page()
    if (!here || !it?.anchorNode || !it.focusNode || !here.contains(it.anchorNode) || !here.contains(it.focusNode)) return undefined
    const range = it.getRangeAt(0), back = !it.isCollapsed && range.startContainer === it.focusNode && range.startOffset === it.focusOffset
    const from = place(it.anchorNode, it.anchorOffset, back), to = it.isCollapsed ? from : place(it.focusNode, it.focusOffset, !back)
    return from && to && ([from, to] as const)
  }
  const marked = () => { const it = ends(); return (told = it ? `${it[0].line} ${it[0].at} ${it[1].line} ${it[1].at}` : '') }

  const shut = (here: HTMLElement, at: Place) => here.querySelector<HTMLElement>(`[data-line="${at.line}"]`)?.contentEditable === 'false'
  const marks_from = (first: HTMLElement, from: number, last: HTMLElement, to: number) => {
    const back = !!(last.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING), end = (line: HTMLElement, at: number, after: boolean): [Node, number] => first !== last && line.contentEditable === 'false' ? [line.parentNode!, place_of(line) + (after ? 1 : 0)] : spot(line, at)
    getSelection()!.setBaseAndExtent(...end(first, from, back), ...end(last, to, !back))
  }
  const settles = () => {
    const here = page(), wants = here && marks.get(here)
    const it = getSelection(), lies = (node?: Node | null, offset = 0) => !!line_of(node) || !it?.isCollapsed && [offset - 1, offset].some((n) => is_shut(node?.childNodes[n]))
    const outside = !lies(it?.anchorNode, it?.anchorOffset) || !lies(it?.focusNode, it?.focusOffset)
    if (here && wants && !composing && (marked() !== wants || outside)) {
      const [a, from, b, to] = wants.split(' ').map(Number) as [number, number, number, number], line = (id: number) => here.querySelector<HTMLElement>(`[data-line="${id}"]`)
      const [first, last] = [line(a), line(b)]
      if (first && last) { marks_from(first, from, last, to); told = wants; seen(last) }
    }
    watching.takeRecords()
  }
  const seen = (line: HTMLElement) => {
    const it = getSelection()!, box = it.rangeCount && it.getRangeAt(0).getClientRects()[0] || line.getBoundingClientRect(), low = (visualViewport?.height ?? innerHeight) - 8 - (root.querySelector<HTMLElement>('[data-bar][data-low]:popover-open')?.offsetHeight ?? 0)
    if (box.bottom > low || box.top < 0) line.scrollIntoView({ block: 'nearest' })
  }

  const says_now = (line: HTMLElement, here: HTMLElement, was = '') => {
    const it = ends(), id = Number(line.dataset.line), text = says(line)
    tell({ what: 'writes', node: number(here), text: JSON.stringify({ Said: { it: { text, was, to: { line: id, at: it?.[1].line === id ? it[1].at : text.length }, composes: !!composing, when: Date.now() } } }) })
  }
  const asks = (here: HTMLElement, what: Asked) => { if (gone()) acts(here, what); else tell({ what: 'writes', node: number(here), text: JSON.stringify({ Said: { it: what } }) }) }
  const goes_back = (here: HTMLElement, how: string) => tell({ what: 'keys', node: number(here), key: how === 'historyUndo' ? 'Mod+z' : 'Mod+Shift+z' })
  const lines_of = (here: HTMLElement) => [...here.querySelectorAll<HTMLElement>('[data-line]')]
  const says_so = (here: HTMLElement, line: HTMLElement, text: string, at: number) => tell({ what: 'writes', node: number(here), text: JSON.stringify({ Said: { it: { text, was: marked(), to: { line: Number(line.dataset.line), at }, composes: false, when: Date.now() } } }) })
  const heard_of = (line: HTMLElement) => is_shut(line) ? says(line) : (wanted.get(line) ?? []).map(([text, , , thing]) => (thing ? THING : text)).join('')
  const opens_up = (line: HTMLElement) => { line.normalize(); const text = says(line); if ((!text || text.endsWith('\n')) && line.lastChild?.nodeName !== 'BR') line.append(document.createElement('br')) }
  const puts_text = (line: HTMLElement, text: string) => { line.textContent = text; opens_up(line) }
  const makes = (after: HTMLElement, text: string) => {
    const line = document.createElement('p')
    if (after.tagName === 'P') { line.className = after.className; line.style.cssText = after.style.cssText }
    line.dataset.line = String(--made_here); puts_text(line, text); after.after(line)
    return line
  }
  const between = (line: HTMLElement, from: number, to: number) => { const it = document.createRange(); it.setStart(...spot(line, from)); it.setEnd(...spot(line, to)); return it }
  const joins = (to: HTMLElement, line: HTMLElement) => { if (to.lastChild?.nodeName === 'BR') to.lastChild.remove(); to.append(...[...line.childNodes].filter((one) => one.nodeName !== 'BR')); if (is_new(line)) line.remove(); else puts_text(line, ''); opens_up(to) }
  const acts = (here: HTMLElement, { how, text, from, to }: Asked) => {
    const puts = how.startsWith('insert'), all = lines_of(here), nth = (one: Place) => all.findIndex((line) => line.dataset.line === String(one.line))
    let [a, b] = nth(from) < nth(to) || from.line === to.line && from.at <= to.at ? [from, to] : [to, from], i = nth(a), j = nth(b)
    if (i < 0 || j < 0 || !puts && !how.startsWith('delete')) return
    if (!puts && i === j && a.at === b.at) {
      const [one, next] = how.endsWith('Backward') ? [all[i - 1], a.at === 0 ? all[i] : undefined] : [all[i], a.at >= says(all[i]!).length ? all[i + 1] : undefined]
      if (!one || !next || !is_new(next) || is_shut(one)) return
      const at = says(one).length
      joins(one, next); watching.takeRecords(); getSelection()!.collapse(...spot(one, at)); waits_now(); return
    }
    while (i < j && is_shut(all[i])) { i++; a = { line: Number(all[i]!.dataset.line), at: 0 } }
    while (j > i && is_shut(all[j])) { j--; b = { line: Number(all[j]!.dataset.line), at: says(all[j]!).length } }
    let line = all[i]!, at = a.at
    if (is_shut(line)) { if (!puts) return; line = makes(line, ''); at = 0 } else if (i === j) between(line, a.at, b.at).deleteContents(); else {
      between(line, a.at, says(line).length).deleteContents(); between(all[j]!, 0, b.at).deleteContents()
      for (const one of all.slice(i + 1, j)) if (is_new(one)) one.remove(); else if (!is_shut(one)) puts_text(one, '')
      joins(line, all[j]!)
    }
    const words = how === 'insertParagraph' || how === 'insertLineBreak' ? '\n' : puts ? text.replaceAll('\r\n', '\n') : '', parts = how === 'insertLineBreak' || line.tagName === 'PRE' ? [words] : words.split('\n')
    const rest = parts.length > 1 ? between(line, at, says(line).length).extractContents() : undefined
    if (parts[0]) { between(line, at, at).insertNode(document.createTextNode(parts[0])); at += parts[0].length }
    opens_up(line)
    for (const part of parts.slice(1)) { line = makes(line, part); at = part.length }
    if (rest?.textContent) { if (line.lastChild?.nodeName === 'BR') line.lastChild.remove(); line.append(rest); opens_up(line) }
    watching.takeRecords(); getSelection()!.collapse(...spot(line, at)); waits_now()
  }

  const unasked = (how: string): Asked => { const [line = 0, at = 0] = told.split(' ').map(Number); return { how, text: '', own: '', was: told, from: { line, at }, to: { line, at }, when: Date.now() } }
  const heard = (all: MutationRecord[], how = '') => {
    const lines = new Set<HTMLElement>()
    let whole = true
    for (const one of all) { const line = line_of(one.target); if (line) lines.add(line); else if (text_of(one.target)) whole = false }
    if (!whole) {
      const here = text_of(all[0]!.target)
      for (const one of all.reverse()) {
        if (one.type === 'characterData') (one.target as Text).data = one.oldValue!
        for (const node of one.addedNodes) (node as ChildNode).remove()
        for (const node of one.removedNodes) one.target.insertBefore(node, one.nextSibling)
      }
      watching.takeRecords(); composing = undefined
      const mine = asked ?? (how && told ? unasked(how) : undefined)
      asked = undefined
      if (here && mine) asks(here, mine); else settles()
      return
    }
    const was = asked?.was; asked = undefined
    for (const line of lines) { const here = text_of(line); if (line.isConnected && here) says_now(line, here, was) }
  }
  const unsaved = new Map<HTMLElement, ReturnType<typeof setTimeout>>()
  const rests = (here: HTMLElement) => { clearTimeout(unsaved.get(here)); unsaved.delete(here); if (here.isConnected) tell({ what: 'rest', node: number(here) }) }
  const all_rest = () => { for (const here of [...unsaved.keys()]) rests(here) }
  root.addEventListener('focusout', (event) => { const here = text_of(event.target as Node); if (here && unsaved.has(here) && !here.closest('[data-text]')?.contains(event.relatedTarget as Node | null)) rests(here) })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') all_rest() })
  addEventListener('pagehide', all_rest)
  const watching = new MutationObserver((all) => heard(all))

  const makes_room = (here?: HTMLElement) => { const it = here && ends(); if (it && it[0].line === it[1].line && shut(here, it[1])) { if (gone()) acts(here, { ...unasked('insertText'), from: it[0], to: it[1] }); else tell({ what: 'writes', node: number(here), text: '"Below"' }) } }
  const over_picture = (here?: HTMLElement) => { const it = here && ends(); return it && it[0].line !== it[1].line && (shut(here, it[0]) || shut(here, it[1])) ? it : undefined }
  const replaces = (event: KeyboardEvent, letter: boolean, mod: boolean) => {
    const here = text_of(event.target as Node), it = over_picture(here)
    if (!here || !it) return
    const begins = letter && (event.key === 'Process' || event.key === 'Dead'), goes = begins || !event.altKey && !event.shiftKey && (event.key === 'Backspace' || event.key === 'Delete')
    const how = goes ? 'deleteContentBackward' : letter ? 'insertText' : event.key === 'Enter' && !mod && !event.isComposing ? event.shiftKey ? 'insertLineBreak' : 'insertParagraph' : ''
    if (!how) return
    asks(here, { how, text: how === 'insertText' ? event.key : '', own: '', was: marked(), from: it[0], to: it[1], when: Date.now() })
    if (!begins) event.preventDefault()
  }
  const goes_by_rows = (event: KeyboardEvent) => {
    const it = getSelection(), down = event.key === 'ArrowDown', here = text_of(event.target as Node)
    if (!down && event.key !== 'ArrowUp' || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || event.isComposing || event.keyCode === 229 || !here || !it?.isCollapsed || here.hasAttribute('aria-controls')) return
    const line = line_of(it.focusNode), cell = line?.closest<HTMLTableCellElement>('td,th'), row = cell?.closest('tr')
    if (!line || !cell || !row || line.contentEditable === 'false' || [...row.closest('table')!.querySelectorAll<HTMLTableCellElement>('td,th')].some((one) => one.colSpan > 1 || one.rowSpan > 1)) return
    const caret = it.getRangeAt(0).getClientRects()[0] ?? line.getBoundingClientRect(), its = [...cell.querySelectorAll<HTMLElement>('[data-line]')], end = its.at(down ? -1 : 0)!.getBoundingClientRect()
    if (down ? end.bottom - caret.bottom > caret.height / 2 : caret.top - end.top > caret.height / 2) return
    const next = (down ? row.nextElementSibling : row.previousElementSibling)?.children[cell.cellIndex], all = [...here.querySelectorAll<HTMLElement>('[data-line]')], table = all.filter((one) => row.closest('table')!.contains(one))
    const to = next ? [...next.querySelectorAll<HTMLElement>('[data-line]')].at(down ? 0 : -1) : all[all.indexOf(table.at(down ? -1 : 0)!) + (down ? 1 : -1)]
    if (!to) return
    event.preventDefault(); getSelection()!.collapse(...spot(to, Math.min(says(to).length, marked_at(it)))); seen(to)
  }
  const marked_at = (it: Selection) => place(it.focusNode!, it.focusOffset)?.at ?? 0
  root.addEventListener('keydown', (event) => {
    goes_by_rows(event)
    const mod = event.ctrlKey || event.metaKey, letter = !event.isComposing && (event.key === 'Process' || event.key === 'Dead' || [...event.key].length === 1 && (event.getModifierState('AltGraph') || !mod && (!event.altKey || MAC)))
    const pastes = mod && !event.altKey && event.key.toLowerCase() === 'v'
    if (letter || pastes) makes_room(text_of(event.target as Node))
    replaces(event, letter, mod)
    const here = (MAC ? event.metaKey : event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'a' ? text_of(event.target as Node) : undefined, it = here && ends()
    const all = here?.querySelectorAll<HTMLElement>('[data-line]'), first = all?.[0], last = all?.[all.length - 1]
    if (!here || !it || !first || !last || ![first, last].some((one) => one.contentEditable === 'false') && !shut(here, it[1])) return
    event.preventDefault(); marks_from(first, 0, last, says(last).length)
  }, true)
  root.addEventListener('paste', (event) => {
    const here = text_of(event.target as Node), it = over_picture(here), text = event.clipboardData?.getData('text/plain') ?? '', own = pasted(event.clipboardData)
    makes_room(here)
    if (!here || !it || !text && !own) return
    event.preventDefault(); asks(here, { how: 'insertFromPaste', text, own, was: marked(), from: it[0], to: it[1], when: Date.now() })
  }, true)
  root.addEventListener('beforeinput', (event) => {
    const here = text_of(event.target as Node)
    if (!here) return
    before = true; setTimeout(() => { before = false })
    const how = event.inputType, it = ends(), range = over_picture(here) && how !== 'insertReplacementText' ? undefined : event.getTargetRanges()[0]
    const from = (range && place(range.startContainer, range.startOffset)) ?? it?.[0], to = (range && place(range.endContainer, range.endOffset)) ?? it?.[1]
    if (gone() && (how === 'historyUndo' || how === 'historyRedo')) { event.preventDefault(); return }
    if (how === 'historyUndo' || how === 'historyRedo') { event.preventDefault(); goes_back(here, how); return }
    if (!from || !to || !it) return
    const text = event.data ?? event.dataTransfer?.getData('text/plain') ?? '', mine: Asked = { how, text, own: pasted(event.dataTransfer), was: marked(), from, to, when: Date.now() }
    asked = mine
    const line = here.querySelector<HTMLElement>(`[data-line="${from.line}"]`), whole = line ? says(line) : '', takes = how.startsWith('delete')
    const caret = it[0].line === it[1].line && it[0].at === it[1].at, edge = takes && caret && (how.endsWith('Forward') ? it[0].at >= whole.length : it[0].at === 0)
    const letters = LETTERS.test(how) || takes && how !== 'deleteByCut' && how !== 'deleteByDrag'
    if (letters && from.line === to.line && !edge && !shut(here, from) && !text.includes('\n') && !whole.slice(Math.min(from.at, to.at), Math.max(from.at, to.at)).includes(THING)) return
    if (!event.cancelable || letters && !takes && event.isComposing) return
    event.preventDefault(); asked = undefined
    asks(here, mine)
  })
  root.addEventListener('input', (event) => {
    const here = text_of(event.target as Node), how = (event as InputEvent).inputType ?? ''
    if (!here) return
    const all = watching.takeRecords()
    const nothing = how.startsWith('delete') && !before && !(event as InputEvent).isComposing && told && all.every((one) => line_of(one.target))
    if (all.length) heard(all, how)
    if (nothing) asks(here, unasked(how))
  })
  root.addEventListener('keydown', (event) => {
    const here = event.keyCode === 229 && !event.isComposing ? text_of(event.target as Node) : undefined, it = here && ends()
    if (here && it && it[0].line !== it[1].line) asks(here, { how: 'deleteContentBackward', text: '', own: '', was: marked(), from: it[0], to: it[1], when: Date.now() })
  }, true)
  root.addEventListener('compositionstart', (event) => { makes_room(text_of(event.target as Node)); if (text_of(event.target as Node)) composing = line_of(getSelection()?.focusNode) })
  root.addEventListener('compositionend', (event) => {
    const here = text_of(event.target as Node), line = composing
    if (!here) return
    composing = undefined
    const all = watching.takeRecords()
    if (all.some((one) => !line_of(one.target))) { heard(all); return }
    if (line?.isConnected && !gone()) { says_now(line, here); if (line.isConnected && !gone()) { draws(line); settles() } }
  })
  for (const what of ['copy', 'cut'] as const) root.addEventListener(what, (event) => {
    const here = text_of(event.target as Node), was = told
    if (!here || !event.clipboardData) return
    if (gone()) { const it = what === 'cut' ? ends() : undefined; if (it) { event.preventDefault(); event.clipboardData.setData('text/plain', String(getSelection())); acts(here, { ...unasked('deleteByCut'), from: it[0], to: it[1] }) } return }
    if (marked() !== was) tell({ what: 'marked' })
    const [text = '', own = ''] = copies.get(here) ?? []
    if (!text && !own) return
    event.preventDefault()
    const shown = document.createElement('div')
    for (const one of text.split('\n')) shown.append(Object.assign(document.createElement('p'), { textContent: one }))
    shown.dataset.scope = encodeURIComponent(own)
    event.clipboardData.setData('text/plain', text); event.clipboardData.setData('text/html', shown.outerHTML)
    const it = what === 'cut' ? ends() : undefined
    if (it) asks(here, { how: 'deleteByCut', text: '', own: '', was: marked(), from: it[0], to: it[1], when: Date.now() })
  })
  let waits = false
  document.addEventListener('selectionchange', () => {
    if (waits || composing || !page()) return
    waits = true
    requestAnimationFrame(() => { waits = false; const was = told; if (!composing && page() && marked() !== was) tell({ what: 'marked' }) })
  })

  return {
    marked, settles, all_rest, is_composed: () => !!composing,
    drawn: () => { watching.takeRecords() },
    owes: (here: HTMLElement) => {
      const all = lines_of(here).map((line, nth): Line => ({ id: line.dataset.line!, nth, was: heard_of(line), now: says(line), ...(is_new(line) && { new: true }) }))
      if (all.every((one) => !one.new && one.was === one.now)) return undefined
      const it = page() === here ? ends() : undefined, has = (one: Line, at?: Place) => one.id === String(at?.line)
      const lines = all.filter((one, i) => one.new || one.was !== one.now || all[i + 1]?.new || has(one, it?.[0]) || has(one, it?.[1])), nth = (at: Place) => Math.max(0, lines.findIndex((one) => has(one, at)))
      return { lines, marks: it && ([nth(it[0]), it[0].at, nth(it[1]), it[1].at] as [number, number, number, number]) }
    },
    pays: (here: HTMLElement, { lines = [], marks: at }: { lines?: Line[]; marks?: [number, number, number, number] }, on: () => boolean, nth: number) => {
      const all = lines_of(here), is: (HTMLElement | undefined)[] = [], moved: number[] = []
      let last: HTMLElement | undefined
      for (const [k, it] of places(lines, all.map((line) => ({ id: line.dataset.line!, text: says(line) }))).entries()) {
        if (!it) continue
        const line = it.i === undefined ? makes(last ?? all.at(-1)!, it.text) : all[it.i]!
        if (says(line) !== it.text) puts_text(line, it.text)
        is[k] = last = line
      }
      const becomes = (line: HTMLElement, now: HTMLElement, front: number) => { for (const [k, one] of is.entries()) if (one === line) { is[k] = now; moved[k] = (moved[k] ?? 0) + front } }
      if (nth > 2) for (const line of lines_of(here).filter(is_new)) {
        const before = lines_of(here), one = before.slice(0, before.indexOf(line)).findLast((one) => !is_shut(one)), front = one ? says(one).length + 1 : 0
        if (one) { puts_text(one, `${says(one)}\n${says(line)}`); becomes(line, one, front); line.remove() }
      }
      const stands = () => { const [first, last] = at ? [is[at[0]], is[at[2]]] : []; if (at && first && last && page() === here) getSelection()!.setBaseAndExtent(...spot(first, at[1] + (moved[at[0]] ?? 0)), ...spot(last, at[3] + (moved[at[2]] ?? 0))) }
      watching.takeRecords(); stands()
      if (nth > 3) return
      telling = true
      try {
        const enters = (one: HTMLElement, at: number) => {
          const known = new Set(lines_of(here).map((it) => it.dataset.line)), place = { line: Number(one.dataset.line), at }
          tell({ what: 'writes', node: number(here), text: JSON.stringify({ Said: { it: { how: 'insertParagraph', text: '', own: '', was: `${place.line} ${at} ${place.line} ${at}`, from: place, to: place, when: Date.now() } } }) })
          return lines_of(here).find((it) => !known.has(it.dataset.line))
        }
        const tells = (line: HTMLElement, text: string, caret = text.length) => {
          const all = steps(heard_of(line), text)
          for (const [i, one] of all.entries()) {
            if (says(line) !== text) { puts_text(line, text); watching.takeRecords() }
            says_so(here, line, one.text, all.length > 1 ? one.at : caret)
            if (!on()) return
          }
        }
        for (let i = 0, all = lines_of(here); i + 1 < all.length; i++) {
          const line = all[i]!, kept = says(line)
          if (is_new(line) || line.tagName === 'PRE' || kept === heard_of(line)) continue
          let j = i + 1
          while (j < all.length && is_new(all[j]!) && !says(all[j]!).includes(THING) && all[j + 1] && is_new(all[j + 1]!)) j++
          const end = all[j]!
          if (!is_new(end)) continue
          const text = says(end), cut = cut_at(heard_of(line), kept, text)
          if (cut === undefined) continue
          const now = enters(line, cut)
          if (!on()) return
          puts_text(line, kept)
          if (now) { puts_text(now, text); becomes(end, now, 0); end.remove(); all[j] = now }
          watching.takeRecords()
        }
        for (const line of lines_of(here)) if (!is_new(line) && says(line) !== heard_of(line)) {
          const text = says(line)
          tells(line, text, at && is[at[2]] === line ? Math.min(at[3] + (moved[at[2]] ?? 0), text.length) : text.length)
          if (!on()) return
        }
        for (const line of lines_of(here).filter(is_new)) {
          const before = lines_of(here), one = before[before.indexOf(line) - 1]
          if (!one) continue
          const made = enters(one, is_shut(one) ? 0 : says(one).length)
          if (!on()) return
          const now = made ?? one, front = now === one ? says(one).length : 0, text = says(now === one ? one : line)
          if (now !== one && says(now)) continue
          const whole = now === one ? text + says(line) : text
          if (says(now) !== whole) puts_text(now, whole)
          becomes(line, now, front); line.remove(); watching.takeRecords()
          if (whole !== heard_of(now)) tells(now, whole)
          if (!on()) return
        }
      } finally {
        telling = false; stands()
      }
    },
    fell: (here: HTMLElement, text: string) => {
      const it = JSON.parse(text) as string | { Said?: { it: Asked } }, what = typeof it === 'object' ? it.Said?.it : undefined
      if (telling || what && !what.how) return true
      if (!what || !/^(insert|delete)/.test(what.how) || /^insert(Uno|O)rderedList$/.test(what.how)) return false
      acts(here, what); return true
    },
    ends: (here: HTMLElement) => { here.contentEditable = 'false' },
    points: ({ target, clientX: x, clientY: y }: Pick<DragEvent, 'target' | 'clientX' | 'clientY'>) => {
      const here = text_of(target as Node), at = here && (document.caretPositionFromPoint?.(x, y) ?? document.caretRangeFromPoint?.(x, y))
      if (!here || !at || !here.contains('offsetNode' in at ? at.offsetNode : at.startContainer)) return
      here.focus({ preventScroll: true })
      if ('offsetNode' in at) getSelection()!.collapse(at.offsetNode, at.offset); else { getSelection()!.removeAllRanges(); getSelection()!.addRange(at) }
      tell({ what: 'marked' })
    },
    unsaved: (here: HTMLElement, count: string | undefined) => { clearTimeout(unsaved.get(here)); if (count) unsaved.set(here, setTimeout(() => rests(here), 1_000)); else unsaved.delete(here) },
    letters: (line: HTMLElement, all: string) => { wanted.set(line, (JSON.parse(all) as Letters[]).map(([text, looks, to, thing]) => [text, looks, to && (way(to) ?? ''), thing])); draws(line) },
    marks: (here: HTMLElement, places: string) => { marks.set(here, places) },
    copies: (here: HTMLElement, what: string) => { copies.set(here, JSON.parse(what) as string[]) },
    opens: (here: HTMLElement) => watching.observe(here, { subtree: true, childList: true, characterData: true, characterDataOldValue: true }),
  }
}
