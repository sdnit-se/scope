// Dragging, widening and pressing long, once for all that has it. Blood says what can be dragged among what (`.Drag`, `.Rides`, `.Widen`) and hears where it was put. While it is on its
// way only what moves is touched, and Blood hears nothing, so it follows the hand whatever else there is to do.
import { gridWidth, places } from './places.ts'
type Tell = (what: { what: string; node: number; text?: string }) => void
type One = { key: string; from: number; to: number; riders: HTMLElement[]; by: number }
type Held = { node: HTMLElement; list: HTMLElement } & ({ travel: { follow(x: number, y: number): void; end(drops: boolean): string | undefined } } | { travel?: undefined; across: boolean; x: number; y: number; all: One[]; at: number; before: string | undefined })

const MOVED = 4, LIFTED = 350
const named = (node: HTMLElement, what: 'drag' | 'widen') => { const [name = '', ...key] = (node.dataset[what] ?? '').split(' '); return { name, key: key.join(' '), list: node.closest<HTMLElement>(`[data-list="${CSS.escape(name)}"]`)! } }
/** As wide as it is now, which may be more than was asked for, when it takes what the others leave. */
const wide = (edge: HTMLElement) => Math.round(edge.closest('[data-rides]')!.getBoundingClientRect().width)
/** What is open beside a list, whose left edge this is. */
const beside = (edge: HTMLElement) => edge.dataset.widen === 'panel open' ? edge.closest('div:has(+[data-panel])')!.nextElementSibling as HTMLElement : undefined
const within = (edge: HTMLElement, px: number) => `${Math.min(Number(edge.getAttribute('aria-valuemax')), Math.max(Number(edge.getAttribute('aria-valuemin')), Math.round(px)))}`
const riders = (list: HTMLElement, name: string, key: string) => list.querySelectorAll<HTMLElement>(`[data-rides="${CSS.escape(`${name} ${key}`)}"]`)

export const hands = (root: HTMLElement, number: (node: Node) => number, tell: Tell) => {
  let held: Held | undefined, widens: { node: HTMLElement; step?: number; panel?: boolean; tracks: string[]; at: number; list: HTMLElement; name: string; x: number; from: number; now: number } | undefined
  let stirred = false
  let down: { node: HTMLElement; x: number; y: number; touch: boolean; pointer: number; finger?: number; timer?: ReturnType<typeof setTimeout> } | undefined, dropped = 0
  let at = { x: 0, y: 0 }, glides = 0
  const others = new Map<number, { x: number; y: number; when: number; fast: number; pane: HTMLElement | undefined }>()
  // How wide the columns are while one of them is made wider.
  const sheet = document.head.appendChild(document.createElement('style'))
  const lets_go = () => { clearTimeout(down?.timer); down = undefined }

  // Those of a list as they stand, along the way that they go.
  const placed = (list: HTMLElement, name: string) => {
    const all = [...list.querySelectorAll<HTMLElement>(`[data-drag^="${CSS.escape(name)} "]`)].map((one) => ({ key: named(one, 'drag').key, box: (one.closest(`[data-rides^="${CSS.escape(name)} "]`) ?? one).getBoundingClientRect() }))
    const across = all.length > 1 && all[0]!.box.top === all[1]!.box.top
    return { across, all: all.map(({ key, box }): One => ({ key, from: across ? box.left : box.top, to: across ? box.right : box.bottom, riders: [...riders(list, name, key)], by: 0 })) }
  }
  const lifts = (node: HTMLElement, x: number, y: number) => {
    const { name, key, list } = named(node, 'drag'), travel = places(node, list, name)?.lift(x, y)
    if (travel) { held = { node, list, travel }; return }
    const { across, all } = placed(list, name)
    held = { node, list, across, x, y, all, at: all.findIndex((one) => one.key === key), before: undefined }
    for (const one of all[held.at]!.riders) one.dataset.lifted = ''
    list.dataset.parting = ''
  }
  const follows = (x: number, y: number) => {
    if (held?.travel) return held.travel.follow(x, y)
    const { all, at, across } = held!, by = across ? x - held!.x : y - held!.y, me = all[at]!, size = me.to - me.from
    // It goes before the first whose middle it has not passed.
    const [front, back] = [me.from + by, me.to + by]
    let to = at
    for (let i = at + 1; i < all.length; i++) if (back > (all[i]!.from + all[i]!.to) / 2) to = i
    for (let i = at - 1; i >= 0; i--) if (front < (all[i]!.from + all[i]!.to) / 2) to = i
    for (const [i, one] of all.entries()) {
      const px = i === at ? by : i > at && i <= to ? -size : i < at && i >= to ? size : 0
      if (one.by !== px) for (const rider of one.riders) rider.style.translate = across ? `${px}px` : `0 ${px}px`
      one.by = px
    }
    held!.before = to === at ? undefined : (all[to > at ? to + 1 : to]?.key ?? '')
  }
  const stirs = (x: number, y: number) => { stirred ||= !down || Math.hypot(x - down.x, y - down.y) > MOVED; at = { x, y }; follows(x, y) }
  const pane_of = (from: Element | null) => { for (let one = from as HTMLElement | null; one; one = one.parentElement) if (one.scrollHeight > one.clientHeight && /auto|scroll/.test(getComputedStyle(one).overflowY)) return one; return undefined }
  const rolls = (pane: HTMLElement | undefined, by: number) => {
    if (!pane || !held) return false
    const was = pane.scrollTop; pane.scrollTop += by
    if (pane.scrollTop === was) return false
    stirred = true; follows(at.x, at.y); return true
  }
  const ends = (drops: boolean) => {
    cancelAnimationFrame(glides); others.clear()
    if (held) {
      const { list, node } = held, before = held.travel ? held.travel.end(drops) : held.before
      if (!held.travel) {
        delete list.dataset.parting
        for (const one of held.all) for (const rider of one.riders) { delete rider.dataset.lifted; rider.style.translate = '' }
      }
      held = undefined; dropped = performance.now()
      if (drops && before !== undefined) tell({ what: 'drop', node: number(node), text: before })
    }
    if (widens) {
      const { node, from, now } = widens
      widens = undefined; dropped = performance.now()
      if (drops && now !== from) tell({ what: 'widened', node: number(node), text: `${now}` })
      sheet.textContent = ''
    }
    lets_go()
  }

  root.addEventListener('pointerdown', (event) => {
    if (event.button || held || widens) return
    if (down?.touch) { lets_go(); return }
    const target = event.target as Element, edge = target.closest<HTMLElement>('[data-widen]')
    if (edge) {
      const { name, list } = named(edge, 'widen'), panel = beside(edge)
      if (panel) {
        const from = Math.round(panel.getBoundingClientRect().width)
        widens = { node: edge, panel: true, list: panel, name, tracks: [], at: 0, x: event.clientX, from, now: from }
        return
      }
      const grid = gridWidth(edge, name)
      if (grid) {
        widens = { node: edge, list, name, tracks: [], at: 0, x: event.clientX, ...grid, now: grid.from }
        return
      }
      const from = wide(edge), row = edge.closest('[role=row]')!
      widens = { node: edge, list, name, tracks: getComputedStyle(row).getPropertyValue('--tracks').trim().split(' '), at: [...row.children].indexOf(edge.closest('[data-rides]')!), x: event.clientX, from, now: from }
      return
    }
    const node = target.closest<HTMLElement>('[data-drag]')
    // In a field one marks words, and what lies over a card is not the card.
    if (!node || node.contains(target.closest('input,textarea,[popover]'))) return
    down = { node, x: event.clientX, y: event.clientY, touch: event.pointerType !== 'mouse', pointer: event.pointerId }
    at = { x: down.x, y: down.y }
    stirred = false
    // A grip is held at the touch. After even the shortest wait a finger that moves at once would scroll the page.
    if (down.touch && target.closest('[data-grip]')) lifts(node, down.x, down.y)
    else if (down.touch) down.timer = setTimeout(() => { if (down) { lifts(down.node, down.x, down.y); navigator.vibrate?.(10) } }, LIFTED)
  })
  addEventListener('pointermove', (event) => {
    if (down && event.pointerId !== down.pointer) return
    if (widens?.panel) {
      widens.now = Number(within(widens.node, widens.from + widens.x - event.clientX))
      sheet.textContent = `[data-panel]{width:${widens.now}px!important}`
    } else if (widens) {
      widens.now = Number(within(widens.node, widens.from + (event.clientX - widens.x) / (widens.step ?? 1)))
      if (widens.step) {
        sheet.textContent = `[data-rides="${CSS.escape(widens.node.dataset.widen!)}"]{grid-column-end:span ${widens.now}!important}`
        return
      }
      const tracks = widens.tracks.map((one, i) => (i === widens!.at ? `${widens!.now}px` : one))
      sheet.textContent = `[data-list="${CSS.escape(widens.name)}"] [role=row]{grid-template-columns:${tracks.join(' ')}!important}`
    } else if (held) stirs(event.clientX, event.clientY)
    else if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > (down.touch ? 3 * MOVED : MOVED)) {
      // A finger that moves before it has been held still scrolls the page.
      if (down.touch) lets_go(); else { lifts(down.node, down.x, down.y); follows(event.clientX, event.clientY) }
    }
  })
  // What is held and let go where it was is not put anywhere: it is asked what can be done with it.
  const lets_off = () => {
    const still = held && !stirred && down?.touch ? down : undefined
    ends(!still)
    if (still) setTimeout(() => still.node.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: still.x, clientY: still.y })))
  }
  addEventListener('pointerup', (event) => { if (!down || event.pointerId === down.pointer) lets_off() })
  // A browser takes the pointer away from a finger that it has begun to do something with. What is lifted goes on with the finger itself.
  addEventListener('pointercancel', (event) => { if (!held && !widens && event.pointerId === down?.pointer) lets_go() })
  const touched = (event: TouchEvent) => [...event.changedTouches].some((one) => down?.finger === undefined || one.identifier === down.finger)
  root.addEventListener('touchstart', (event) => {
    for (const one of event.changedTouches) {
      if (down?.touch && down.finger === undefined) down.finger = one.identifier
      else if (held && one.identifier !== down?.finger) { cancelAnimationFrame(glides); others.set(one.identifier, { x: one.clientX, y: one.clientY, when: event.timeStamp, fast: 0, pane: pane_of(one.target as Element) }) }
    }
    if (held && others.size) event.preventDefault()
  }, { passive: false })
  root.addEventListener('touchmove', (event) => {
    if (held) for (const one of event.changedTouches) {
      const other = others.get(one.identifier)
      if (!other) { if (down?.finger === undefined || one.identifier === down.finger) stirs(one.clientX, one.clientY); continue }
      const by = other.y - one.clientY, took = Math.max(1, event.timeStamp - other.when)
      rolls(other.pane, by); Object.assign(other, { x: one.clientX, y: one.clientY, when: event.timeStamp, fast: .7 * by / took + .3 * other.fast })
    }
    if (held || widens) event.preventDefault()
  }, { passive: false })
  root.addEventListener('touchcancel', (event) => { if (touched(event)) ends(false); else for (const one of event.changedTouches) others.delete(one.identifier) })
  root.addEventListener('touchend', (event) => {
    if (touched(event)) { lets_off(); return }
    event.preventDefault()
    for (const one of event.changedTouches) {
      const other = others.get(one.identifier)
      others.delete(one.identifier)
      if (!other || event.timeStamp - other.when > 60) continue
      let { fast } = other, before = event.timeStamp
      const glide = (now: number) => { const by = fast * Math.min(32, now - before); before = now; fast *= .95; if (Math.abs(fast) > .02 && rolls(other.pane, by)) glides = requestAnimationFrame(glide) }
      glides = requestAnimationFrame(glide)
    }
  }, { passive: false })
  // The press that ends a drag is no press.
  root.addEventListener('click', (event) => { if (performance.now() - dropped < 50) { event.stopImmediatePropagation(); event.preventDefault() } }, true)
  // A lifted thing is not a menu, and a link that is dragged is not a file.
  root.addEventListener('contextmenu', (event) => { if (held) { event.stopImmediatePropagation(); event.preventDefault() } }, true)
  root.addEventListener('dragstart', (event) => { if ((event.target as Element).closest?.('[data-drag],[data-list]')) event.preventDefault() })

  // Pressing twice on an edge makes the column as wide as what it holds.
  root.addEventListener('dblclick', (event) => {
    const edge = (event.target as Element).closest<HTMLElement>('[data-widen]')
    if (edge && beside(edge)) { tell({ what: 'widened', node: number(edge), text: '0' }); return }
    if (!edge || gridWidth(edge, named(edge, 'widen').name)) return
    const { name, key, list } = named(edge, 'widen'), all = [...riders(list, name, key)]
    // For a moment each is as wide as what it holds.
    sheet.textContent = `[data-rides="${CSS.escape(`${name} ${key}`)}"]{width:max-content!important}`
    const most = Math.max(...all.map((one) => one.getBoundingClientRect().width))
    sheet.textContent = ''
    tell({ what: 'widened', node: number(edge), text: within(edge, Math.ceil(most)) })
  })

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (held || widens)) { ends(false); event.stopImmediatePropagation(); return }
    const way = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : 0, target = event.target as HTMLElement
    if (!way) return
    // A grip is there for nothing else, so the arrows alone move what it is on.
    const grip = target.closest('[data-grip]'), drag = grip ? grip.closest<HTMLElement>('[data-drag]') : target.closest<HTMLElement>('[data-drag]') ?? undefined
    if (beside(target)) {
      tell({ what: 'widened', node: number(target), text: within(target, beside(target)!.getBoundingClientRect().width - way * (event.shiftKey ? 64 : 16)) })
    } else if (target.dataset.widen !== undefined) {
      const grid = gridWidth(target, named(target, 'widen').name)
      tell({ what: 'widened', node: number(target), text: within(target, grid ? grid.from + way : wide(target) + way * (event.shiftKey ? 64 : 16)) })
    } else if (drag && (grip || event.altKey && !drag.contains(target.closest('input,textarea,select,[contenteditable=true],[popover]')))) {
      const { name, key, list } = named(drag, 'drag'), destinations = places(drag, list, name)
      if (destinations) {
        const text = destinations.move(way, event.key === 'ArrowLeft' || event.key === 'ArrowRight')
        if (text !== undefined) tell({ what: 'drop', node: number(drag), text })
      } else {
        const { all } = placed(list, name), at = all.findIndex((one) => one.key === key), to = at + way
        if (to >= 0 && to < all.length) tell({ what: 'drop', node: number(drag), text: way < 0 ? all[to]!.key : (all[to + 1]?.key ?? '') })
      }
    } else return
    event.preventDefault(); event.stopImmediatePropagation()
  })
  return { busy: () => !!(held || widens) }
}
