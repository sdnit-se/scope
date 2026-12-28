// A text of many lines that is written in where it stands. Letters are put in by the browser itself, since no script can do that for an IME, for what mends a spelling or for the keyboard of a
// phone, and what the line says afterwards is told. Before the browser would do anything else, such as a new line or taking away across two, it is stopped, and Blood does it.
import { places, same, THING, type Line } from './lines.ts'
type Letters = [text: string, looks: string, to: string, thing: string]
type Place = { line: number; at: number }
export type Asked = { how: string; text: string; own: string; was: string; from: Place; to: Place; when: number }
type Tell = (what: { what: string; node?: number; text?: string; key?: string }) => void

/** Not of a browser: what comes after this goes last in the text. */
const END = 'end'
const element = (node: Node | null | undefined) => (node instanceof HTMLElement ? node : node?.parentElement) ?? undefined
const line_of = (node: Node | null | undefined) => element(node)?.closest<HTMLElement>('[data-line]') ?? undefined
const text_of = (node: Node | null | undefined) => element(node)?.closest<HTMLElement>('[contenteditable=true]') ?? undefined
const is_thing = (node: Node) => node instanceof HTMLElement && node.contentEditable === 'false'
/** What a line says. The break that keeps an empty one open is no letter. */
const says = (node: Node): string => (node instanceof Text ? node.data : is_thing(node) ? THING : [...node.childNodes].map(says).join(''))
const MAC = /^(Mac|iP)/.test(navigator.platform)
const place_of = (child: Node) => [...child.parentNode!.childNodes].indexOf(child as ChildNode)

/** Which letter of which line that is. */
const is_shut = (line?: Node | null): line is HTMLElement => line instanceof HTMLElement && !!line.dataset.line && line.contentEditable === 'false'
/** What comes from a text of ours, with all that is set on it. */
const pasted = (data: DataTransfer | null) => decodeURIComponent(/data-scope="([^"]*)"/.exec(data?.getData('text/html') ?? '')?.[1] ?? '')
/** `ends` is where a marking ends, which right after a picture is that picture and not the line under it. */
const place = (node: Node, offset: number, ends = false): Place | undefined => {
  let line = line_of(node), at = 0
  if (!line) {
    const before = ends ? node.childNodes[offset - 1] : undefined
    if (is_shut(before)) return { line: Number(before.dataset.line), at: says(before).length }
    // Between two lines: the front of the next, or the end of the one before.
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
/** Where in the page that is, after the letter before it when there is one. */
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

/** Only the letters that are others are touched, so that a caret, a word that is being composed and the lines under a spelling stay. */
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
/** What a browser would take away of a line from here on, when it is asked for a letter, a word or the rest of it. */
const taken = (whole: string, at: number, how: string): [number, number] => {
  const back = how.endsWith('Backward'), rest = back ? whole.slice(0, at) : whole.slice(at)
  if (/Line/.test(how)) return back ? [0, at] : [at, whole.length]
  if (how.includes('Word')) { const n = (back ? /[^\s]*\s*$/ : /^\s*[^\s]*/).exec(rest)![0].length; return back ? [at - n, at] : [at, at + n] }
  const all = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(rest)].map((one) => one.segment), n = (back ? all.at(-1) : all[0])?.length ?? 0
  return back ? [at - n, at] : [at, at + n]
}

/** `way` is where an address of ours leads from here, and `gone` whether there is no program now that hears of what is written. */
export const writes = (root: HTMLElement, number: (node: Node) => number, tell: Tell, way: (to: string) => string | undefined, gone: () => boolean, waits_now: () => void) => {
  /** What a browser has asked in a text while nobody could say what becomes of it. Letters after that wait as well, or they would come before it. */
  const waits_for = new WeakMap<HTMLElement, Asked[]>()
  const waits_too = (here: HTMLElement, what: Asked) => { waits_for.set(here, [...(waits_for.get(here) ?? []), what]); waits_now() }
  const wanted = new WeakMap<HTMLElement, Letters[]>(), marks = new WeakMap<HTMLElement, string>(), copies = new WeakMap<HTMLElement, string[]>()
  /** The line in which a word is being composed, which nobody touches until it is there. */
  let composing: HTMLElement | undefined, asked: Asked | undefined, told = '', before = false

  const draws = (line: HTMLElement) => {
    if (line === composing) return
    const all = wanted.get(line) ?? []
    let at = line.firstChild
    for (const [i, one] of all.entries()) {
      while (at && !fits(at, one) && !all.slice(i + 1).some((later) => fits(at!, later))) { const next = at.nextSibling; at.remove(); at = next }
      if (at && fits(at, one)) { put((at instanceof Text ? at : at.firstChild) as Text, one[0]); at = at.nextSibling } else line.insertBefore(made(one), at)
    }
    // An empty line, a line break at the end and a thing there need something after them, or there is no place for a caret.
    const last = all.at(-1), open = !last || !!last[3] || last[0].endsWith('\n')
    let rest = false
    while (at) { const next = at.nextSibling; if (open && !rest && at.nodeName === 'BR') rest = true; else at.remove(); at = next }
    if (open && !rest) line.append(document.createElement('br'))
  }

  const page = () => { const now = document.activeElement; return now instanceof HTMLElement && now.contentEditable === 'true' ? now : undefined }
  // A text that gets the keyboard back without being pressed, when what was open over it closes or by Tab, goes on where one was. A browser puts the caret first in it, and says so only later.
  // What is marked there in any other way is what somebody has marked meanwhile, as an aid does that gives the keyboard to it and marks all.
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
  /** What is marked in the text that has the keyboard, for everything that is told. */
  const marked = () => { const it = ends(); return (told = it ? `${it[0].line} ${it[0].at} ${it[1].line} ${it[1].at}` : '') }

  const shut = (here: HTMLElement, at: Place) => here.querySelector<HTMLElement>(`[data-line="${at.line}"]`)?.contentEditable === 'false'
  /** Marks from there to there. Where more is marked than a picture the end lies beside it, since a browser marks nothing that goes from where one can write into where one cannot. */
  const marks_from = (first: HTMLElement, from: number, last: HTMLElement, to: number) => {
    const back = !!(last.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING), end = (line: HTMLElement, at: number, after: boolean): [Node, number] => first !== last && line.contentEditable === 'false' ? [line.parentNode!, place_of(line) + (after ? 1 : 0)] : spot(line, at)
    getSelection()!.setBaseAndExtent(...end(first, from, back), ...end(last, to, !back))
  }
  /** After Blood has changed the page: what is marked is what it says, and what it has done itself is no news. */
  const settles = () => {
    const here = page(), wants = here && marks.get(here)
    // Some browsers mark an empty text from outside of its line, and a word that is composed there would take the place of the line.
    const it = getSelection(), lies = (node?: Node | null, offset = 0) => !!line_of(node) || !it?.isCollapsed && [offset - 1, offset].some((n) => is_shut(node?.childNodes[n]))
    const outside = !lies(it?.anchorNode, it?.anchorOffset) || !lies(it?.focusNode, it?.focusOffset)
    if (here && wants && !composing && (marked() !== wants || outside)) {
      const [a, from, b, to] = wants.split(' ').map(Number) as [number, number, number, number], line = (id: number) => here.querySelector<HTMLElement>(`[data-line="${id}"]`)
      const [first, last] = [line(a), line(b)]
      if (first && last) { marks_from(first, from, last, to); told = wants; seen(last) }
    }
    watching.takeRecords()
  }
  /** The line that is written in is on the screen, above the keyboard of a phone and what stands on that by finger. */
  const seen = (line: HTMLElement) => {
    const it = getSelection()!, box = it.rangeCount && it.getRangeAt(0).getClientRects()[0] || line.getBoundingClientRect(), low = (visualViewport?.height ?? innerHeight) - 8 - (root.querySelector<HTMLElement>('[data-bar][data-low]:popover-open')?.offsetHeight ?? 0)
    if (box.bottom > low || box.top < 0) line.scrollIntoView({ block: 'nearest' })
  }

  const says_now = (line: HTMLElement, here: HTMLElement, was = '') => {
    const it = ends(), id = Number(line.dataset.line), text = says(line)
    tell({ what: 'writes', node: number(here), text: JSON.stringify({ Said: { it: { text, was, to: { line: id, at: it?.[1].line === id ? it[1].at : text.length }, composes: !!composing, when: Date.now() } } }) })
  }
  const asks = (here: HTMLElement, what: Asked) => { if (gone()) waits_too(here, what); else tell({ what: 'writes', node: number(here), text: JSON.stringify({ Said: { it: what } }) }) }
  /** As the keys do, so that there is one way back. */
  const goes_back = (here: HTMLElement, how: string) => tell({ what: 'keys', node: number(here), key: how === 'historyUndo' ? 'Mod+z' : 'Mod+Shift+z' })
  const lines_of = (here: HTMLElement) => [...here.querySelectorAll<HTMLElement>('[data-line]')]
  const stand = (here: HTMLElement, lines: Line[]) => places(lines, lines_of(here).map((line) => ({ id: line.dataset.line!, text: says(line) })))
  /** What a line is to say now, as if the browser had put it there. */
  const says_so = (here: HTMLElement, line: HTMLElement, text: string, at: number) => tell({ what: 'writes', node: number(here), text: JSON.stringify({ Said: { it: { text, was: marked(), to: { line: Number(line.dataset.line), at }, composes: false, when: Date.now() } } }) })
  /** One of those that have waited is done where the caret is now. */
  const does = (here: HTMLElement, what: Asked) => {
    if (what.how === END) { const last = lines_of(here).at(-1); if (last) { const [node, at] = shut(here, { line: Number(last.dataset.line), at: 0 }) ? [last.parentNode!, place_of(last) + 1] as const : spot(last, says(last).length); getSelection()!.collapse(node, at) } return }
    if (what.how === 'historyUndo' || what.how === 'historyRedo') { goes_back(here, what.how); return }
    // A picture has no letters, so a line under it is made first, as when somebody types there.
    if (what.how.startsWith('insert')) makes_room(here)
    const it = ends(), all = lines_of(here), place_in = (one: Place) => all.findIndex((line) => line.dataset.line === String(one.line))
    if (!it) return
    const [from, to] = place_in(it[0]) < place_in(it[1]) || it[0].line === it[1].line && it[0].at <= it[1].at ? it : [it[1], it[0]], line = all[place_in(from)]
    if (line && from.line === to.line) {
      const whole = says(line), caret = from.at === to.at, letters = LETTERS.test(what.how) && !what.text.includes('\n'), takes = what.how.startsWith('delete') && what.how !== 'deleteByCut' && what.how !== 'deleteByDrag'
      const [a, b] = takes && caret ? taken(whole, from.at, what.how) : [from.at, to.at]
      if ((letters || takes && a < b) && !shut(here, from) && !whole.slice(a, b).includes(THING)) { const text = letters ? what.text : ''; says_so(here, line, whole.slice(0, a) + text + whole.slice(b), a + text.length); return }
    }
    asks(here, { ...what, was: marked(), from, to })
  }

  /** What a browser did without asking first is asked for where one stood. */
  const unasked = (how: string): Asked => { const [line = 0, at = 0] = told.split(' ').map(Number); return { how, text: '', own: '', was: told, from: { line, at }, to: { line, at }, when: Date.now() } }
  /** What the browser has done by itself. When it has done more than put letters into a line, as some do while a word is composed, all of that is taken back, and Blood does what was asked. */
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
      // Safari takes the line of an empty text away and asks nothing first.
      const mine = asked ?? (how && told ? unasked(how) : undefined)
      asked = undefined
      if (here && mine) asks(here, mine); else settles()
      return
    }
    const was = asked?.was; asked = undefined
    for (const line of lines) { const here = text_of(line); if (line.isConnected && here) says_now(line, here, was) }
  }
  /** Whoever writes in a text that saves itself has not for a second, or leaves it or the page, and that is told. */
  const unsaved = new Map<HTMLElement, ReturnType<typeof setTimeout>>()
  const rests = (here: HTMLElement) => { clearTimeout(unsaved.get(here)); unsaved.delete(here); if (here.isConnected) tell({ what: 'rest', node: number(here) }) }
  const all_rest = () => { for (const here of [...unsaved.keys()]) rests(here) }
  root.addEventListener('focusout', (event) => { const here = text_of(event.target as Node); if (here && unsaved.has(here) && !here.closest('[data-text]')?.contains(event.relatedTarget as Node | null)) rests(here) })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') all_rest() })
  addEventListener('pagehide', all_rest)
  const watching = new MutationObserver((all) => heard(all))

  /** Nobody can write in a picture, and a browser that finds the caret there lets go of the letter. So the text makes a line under it first, and the browser goes on in that. */
  const makes_room = (here?: HTMLElement) => { const it = here && ends(); if (it && it[0].line === it[1].line && shut(here, it[1])) tell({ what: 'writes', node: number(here), text: '"Below"' }) }
  /** What is marked over several lines, when it begins or ends at a picture. */
  const over_picture = (here?: HTMLElement) => { const it = here && ends(); return it && it[0].line !== it[1].line && (shut(here, it[0]) || shut(here, it[1])) ? it : undefined }
  /** Chromium does nothing with what is marked from a picture on, neither when it is to go nor when something is to take its place. So Blood is asked for it by the key, and it is one step. */
  const replaces = (event: KeyboardEvent, letter: boolean, mod: boolean) => {
    const here = text_of(event.target as Node), it = over_picture(here)
    if (!here || !it) return
    // With Shift the one cuts, and with Alt the other takes back. A word that is put together goes on by itself in what is left.
    const begins = letter && (event.key === 'Process' || event.key === 'Dead'), goes = begins || !event.altKey && !event.shiftKey && (event.key === 'Backspace' || event.key === 'Delete')
    const how = goes ? 'deleteContentBackward' : letter ? 'insertText' : event.key === 'Enter' && !mod && !event.isComposing ? event.shiftKey ? 'insertLineBreak' : 'insertParagraph' : ''
    if (!how) return
    asks(here, { how, text: how === 'insertText' ? event.key : '', own: '', was: marked(), from: it[0], to: it[1], when: Date.now() })
    if (!begins) event.preventDefault()
  }
  root.addEventListener('keydown', (event) => {
    // The keyboard of an Android phone does not say which key it was, and that can be the one that takes the picture away. There it is the word that begins.
    // With Alt a letter is one on a Mac alone, and elsewhere it opens the browser's own menus.
    const mod = event.ctrlKey || event.metaKey, letter = !event.isComposing && (event.key === 'Process' || event.key === 'Dead' || [...event.key].length === 1 && (event.getModifierState('AltGraph') || !mod && (!event.altKey || MAC)))
    // Safari pastes nothing where nobody can write, and says nothing of it either.
    const pastes = mod && !event.altKey && event.key.toLowerCase() === 'v'
    if (letter || pastes) makes_room(text_of(event.target as Node))
    replaces(event, letter, mod)
    // From within a picture a browser marks no more than that, and Safari marks nothing when one stands at an end of the text.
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
    // What a browser has asked first it does at once or not at all.
    before = true; setTimeout(() => { before = false })
    // What is marked up to a picture is meant as it is marked, though Safari takes less. A word that is mended in it is meant alone.
    const how = event.inputType, it = ends(), range = over_picture(here) && how !== 'insertReplacementText' ? undefined : event.getTargetRanges()[0]
    const from = (range && place(range.startContainer, range.startOffset)) ?? it?.[0], to = (range && place(range.endContainer, range.endOffset)) ?? it?.[1]
    if (gone() && (how === 'historyUndo' || how === 'historyRedo')) { event.preventDefault(); waits_too(here, { ...unasked(''), how }); return }
    if (how === 'historyUndo' || how === 'historyRedo') { event.preventDefault(); goes_back(here, how); return }
    if (!from || !to || !it) return
    const text = event.data ?? event.dataTransfer?.getData('text/plain') ?? '', mine: Asked = { how, text, own: pasted(event.dataTransfer), was: marked(), from, to, when: Date.now() }
    asked = mine
    const line = here.querySelector<HTMLElement>(`[data-line="${from.line}"]`), whole = line ? says(line) : '', takes = how.startsWith('delete')
    const caret = it[0].line === it[1].line && it[0].at === it[1].at, edge = takes && caret && (how.endsWith('Forward') ? it[0].at >= whole.length : it[0].at === 0)
    if (gone() && waits_for.get(here)?.length && event.cancelable && !event.isComposing) { event.preventDefault(); asked = undefined; waits_too(here, mine); return }
    const letters = LETTERS.test(how) || takes && how !== 'deleteByCut' && how !== 'deleteByDrag'
    if (letters && from.line === to.line && !edge && !shut(here, from) && !text.includes('\n') && !whole.slice(Math.min(from.at, to.at), Math.max(from.at, to.at)).includes(THING)) return
    // Nobody can stop what comes from an IME. What becomes of it is heard afterwards.
    if (!event.cancelable || letters && !takes && event.isComposing) return
    event.preventDefault(); asked = undefined
    asks(here, mine)
  })
  root.addEventListener('input', (event) => {
    const here = text_of(event.target as Node), how = (event as InputEvent).inputType ?? ''
    if (!here) return
    const all = watching.takeRecords()
    // Nor does it ask when nothing is left to be taken away, and so nobody would come out of an empty heading or list at the top of a text.
    const nothing = how.startsWith('delete') && !before && !(event as InputEvent).isComposing && told && all.every((one) => line_of(one.target))
    if (all.length) heard(all, how)
    if (nothing) asks(here, unasked(how))
  })
  // What is marked across lines goes before a word is composed there, since a browser would take the lines apart while nobody can stop it.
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
    // The last letters may not have been told of yet, so the line says what it is before it is made to look as it is to.
    // While nobody hears of it the word stays as it is: what the program said last is without it.
    if (line?.isConnected && !gone()) { says_now(line, here); if (line.isConnected && !gone()) { draws(line); settles() } }
  })
  // What is copied is what Blood says of it: the words for other programs, and all of it for a text of ours.
  for (const what of ['copy', 'cut'] as const) root.addEventListener(what, (event) => {
    const here = text_of(event.target as Node), was = told
    if (!here || !event.clipboardData) return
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
    /** What Blood has drawn itself is no news, also where it is drawn out of sight. */
    drawn: () => { watching.takeRecords() },
    /** What a text says that the program has not heard, or nothing when it has heard all of it. */
    owes: (here: HTMLElement) => {
      const all = lines_of(here), asked = waits_for.get(here), lines = all.map((line, nth): Line => ({ id: line.dataset.line!, nth, was: (wanted.get(line) ?? []).map(([text, , , thing]) => (thing ? THING : text)).join(''), now: says(line) }))
      if (!asked?.length && lines.every(({ was, now }) => was === now)) return undefined
      const it = page() === here ? ends() : undefined, nth = (one: Place) => Math.max(0, all.findIndex((line) => line.dataset.line === String(one.line)))
      const marks = it && ([nth(it[0]), it[0].at, nth(it[1]), it[1].at] as [number, number, number, number])
      // Those with the caret as well, or it would not be found again.
      return { lines: lines.filter(({ was, now, nth }) => was !== now || nth === marks?.[0] || nth === marks?.[2]), marks, asked }
    },
    /** The same is said to the next program, line by line and then in the order in which it was asked, for as long as there is one. */
    pays: (here: HTMLElement, { lines = [], marks: at, asked: all = [] }: { lines?: Line[]; marks?: [number, number, number, number]; asked?: Asked[] }, on: () => boolean) => {
      // What is left of it stays with the text, in case that it is not heard this time either.
      const now = stand(here, lines), own = (text: string): Asked[] => [END, 'insertParagraph', 'insertText'].map((how) => ({ ...unasked(how), text: how === 'insertText' ? text : '' }))
      // What has no place any more, since the line has gone or has become another one, stands last on a line of its own.
      const left = [...all, ...now.left.flatMap(own)]
      waits_for.set(here, left)
      // They stand on the page before they are told, so that they are there still when this program falls on them as well.
      const others = [...now.at].filter(([, { i, text }]) => says(lines_of(here)[i]!) !== text)
      for (const [, { i, text }] of others) lines_of(here)[i]!.textContent = text
      watching.takeRecords()
      const is = (nth: number) => lines_of(here)[now.at.get(nth)?.i ?? nth]
      const stands = () => { const [first, last] = at ? [is(at[0]), is(at[2])] : []; if (at && first && last && page() === here) getSelection()!.setBaseAndExtent(...spot(first, at[1]), ...spot(last, at[3])) }
      // The caret as well, since letters may come between this program and the next.
      stands()
      for (const [nth, { i, text }] of others) {
        const line = lines_of(here)[i]
        if (!on()) return
        if (line) says_so(here, line, text, at?.[2] === nth ? Math.min(at[3], text.length) : text.length)
      }
      if (!on()) return
      stands()
      if (!left.length || !on()) return
      const was = document.activeElement
      if (was !== here) here.focus({ preventScroll: true })
      while (on() && left.length) does(here, left.shift()!)
      if (on() && was !== here) (was as HTMLElement | null)?.focus?.({ preventScroll: true })
    },
    /** It is not told of them again, and they stay on the page as they are. */
    leaves: (here: HTMLElement, lines: Line[] = []) => {
      waits_for.delete(here)
      for (const { i, text } of stand(here, lines).at.values()) { const line = lines_of(here)[i]!; if (says(line) !== text) line.textContent = text }
      watching.takeRecords()
    },
    /** What the program fell on is asked of the next one, before all else that has waited. The letters of a line stand on the page, and are read there. */
    fell: (here: HTMLElement, text: string) => {
      const it = JSON.parse(text) as string | { Said?: { it: Asked } }, what = it === 'Undo' ? { ...unasked(''), how: 'historyUndo' } : it === 'Redo' ? { ...unasked(''), how: 'historyRedo' } : typeof it === 'object' && it.Said?.it.how ? it.Said.it : undefined
      if (what) waits_for.set(here, [what, ...(waits_for.get(here) ?? [])])
    },
    /** Nobody will hear of it on this page any more. What has waited is shown at least, and comes back when the page is loaded anew. */
    ends: (here: HTMLElement) => {
      const all = waits_for.get(here) ?? [], line = lines_of(here).at(-1)
      if (all.length) line?.append(all.map(({ how, text }) => (how === 'insertParagraph' || how === 'insertLineBreak' ? '\n' : how.startsWith('insert') ? text : '')).join(''))
      here.contentEditable = 'false'
    },
    /** What is dropped in a text comes to stand where it was let go. */
    points: ({ target, clientX: x, clientY: y }: DragEvent) => {
      const here = text_of(target as Node), at = here && (document.caretPositionFromPoint?.(x, y) ?? document.caretRangeFromPoint?.(x, y))
      if (!here || !at) return
      here.focus({ preventScroll: true })
      if ('offsetNode' in at) getSelection()!.collapse(at.offsetNode, at.offset); else { getSelection()!.removeAllRanges(); getSelection()!.addRange(at) }
      tell({ what: 'marked' })
    },
    /** `count` is another one with each change that is not saved. */
    unsaved: (here: HTMLElement, count: string | undefined) => { clearTimeout(unsaved.get(here)); if (count) unsaved.set(here, setTimeout(() => rests(here), 1_000)); else unsaved.delete(here) },
    letters: (line: HTMLElement, all: string) => { wanted.set(line, (JSON.parse(all) as Letters[]).map(([text, looks, to, thing]) => [text, looks, to && (way(to) ?? ''), thing])); draws(line) },
    marks: (here: HTMLElement, places: string) => { marks.set(here, places) },
    copies: (here: HTMLElement, what: string) => { copies.set(here, JSON.parse(what) as string[]) },
    opens: (here: HTMLElement) => watching.observe(here, { subtree: true, childList: true, characterData: true, characterDataOldValue: true }),
  }
}
