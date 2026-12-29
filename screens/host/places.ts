// A list with several destinations, or with rows that wrap. The answer names a destination
// and the card that will follow this one. Nothing is reordered until Blood has heard it.
type Zone = { list: string; key: string; columns: number }
const zoneOf = (node: HTMLElement) => JSON.parse(node.dataset.zone!) as Zone
/** The nearest one of this list. One of another list may lie in it, as the columns of a letter lie in its sections. */
const zoneAt = (node: Element | null, list: string) => {
  for (let zone = node?.closest<HTMLElement>('[data-zone]'); zone; zone = zone.parentElement?.closest<HTMLElement>('[data-zone]')) if (zoneOf(zone).list === list) return zone
  return undefined
}
const cards = (zone: HTMLElement, name: string) => [...zone.querySelectorAll<HTMLElement>(`[data-rides^="${CSS.escape(name)} "]`)].filter(e => zoneAt(e, name) === zone)
const position = (zone: HTMLElement, before?: HTMLElement) => {
  const { list, key } = zoneOf(zone)
  return JSON.stringify({ zone: key, before: before?.dataset.rides!.slice(list.length + 1) ?? '' })
}

export const places = (node: HTMLElement, list: HTMLElement, name: string) => {
  const home = zoneAt(node, name), card = node.closest<HTMLElement>(`[data-rides^="${CSS.escape(name)} "]`)
  if (!home || !card) return
  const grid = zoneOf(home).columns > 0
  const all = cards(home, name), at = all.indexOf(card)
  const move = (way: number, along: boolean) => {
    if (!grid && along) {
      const lanes = [list, ...list.querySelectorAll<HTMLElement>('[data-zone]')].filter(e => e.dataset.zone && zoneOf(e).list === name)
      const lane = lanes[lanes.indexOf(home) + way]
      return lane && position(lane, cards(lane, name)[at])
    }
    let to = at + way
    // Days on a sheet: above and below is another week.
    const across = Number(list.dataset.across)
    if (across && !along) {
      const days = [...list.querySelectorAll<HTMLElement>('[data-zone]')], day = days[days.indexOf(home) + way * across]
      return day && position(day)
    }
    if (grid && !along) {
      const from = card.getBoundingClientRect()
      let nearest = Infinity
      for (const [i, other] of all.entries()) {
        const box = other.getBoundingClientRect(), dy = (box.top - from.top) * way
        if (dy <= 0) continue
        const score = dy + Math.abs(box.left - from.left)
        if (score < nearest) { nearest = score; to = i }
      }
      if (!Number.isFinite(nearest)) return
    }
    return all[to] && position(home, all[to > at ? to + 1 : to])
  }

  const lift = (x: number, y: number) => {
    // The copy travels outside scrolling lanes and cannot take focus or receive a hit.
    const box = card.getBoundingClientRect(), copy = card.cloneNode(true) as HTMLElement
    copy.inert = true
    copy.setAttribute('aria-hidden', 'true')
    copy.dataset.lifted = ''
    Object.assign(copy.style, { position: 'fixed', pointerEvents: 'none', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, overflow: 'hidden', boxShadow: 'var(--float)' })
    // What lies on nothing of its own would be read together with what it passes over.
    if (getComputedStyle(card).backgroundColor === 'rgba(0, 0, 0, 0)') copy.style.background = 'var(--near)'
    document.body.append(copy)
    // Out of something that lies over the page it goes above that.
    if (node.closest('[popover]')) { Object.assign(copy.style, { margin: 0, border: 0, right: 'auto', bottom: 'auto', padding: getComputedStyle(card).padding }); copy.popover = 'manual'; copy.showPopover() }
    card.dataset.origin = ''
    let frame = 0, target: HTMLElement | undefined, drop: string | undefined
    const follow = (left: number, top: number) => {
      cancelAnimationFrame(frame)
      copy.style.translate = `${left - x}px ${top - y}px`
      if (target) delete target.dataset.insert
      drop = undefined
      const lane = zoneAt(document.elementFromPoint(left, top), name)
      if (!lane || !list.contains(lane)) return
      // Keep following a held finger at the edge, including when the board and its lanes scroll independently.
      let moved = false
      for (let e: HTMLElement | null = lane; e; e = e.parentElement) {
        const rect = e.getBoundingClientRect(), before = [e.scrollLeft, e.scrollTop]
        const by = (a: number, b: number) => { const near = Math.min(a, b); return near < 40 ? (b < a ? 1 : -1) * Math.ceil((40 - Math.max(0, near)) / 3) : 0 }
        if (e.scrollWidth > e.clientWidth && getComputedStyle(e).overflowX === 'auto') e.scrollLeft += by(left - rect.left, rect.right - left)
        if (e.scrollHeight > e.clientHeight && getComputedStyle(e).overflowY === 'auto') e.scrollTop += by(top - rect.top, rect.bottom - top)
        if (e.scrollLeft !== before[0] || e.scrollTop !== before[1]) moved = true
      }
      if (moved) frame = requestAnimationFrame(() => follow(left, top))
      const here = cards(lane, name)
      const next = here.find(one => {
        const r = one.getBoundingClientRect()
        return grid ? top < r.top || (top < r.bottom && left < r.left + r.width / 2) : top < r.top + r.height / 2
      })
      if (lane === home && (next === card || next === all[at + 1])) return
      drop = position(lane, next)
      target = next ?? here.at(-1) ?? lane
      target.dataset.insert = !here.length ? 'inside' : grid ? (next ? 'left' : 'right') : next ? 'top' : 'bottom'
    }
    const end = (drops: boolean) => {
      cancelAnimationFrame(frame)
      copy.remove()
      delete card.dataset.origin
      if (target) delete target.dataset.insert
      if (drops && drop && target?.hasAttribute('data-tick') && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        const place = target, tick = place.querySelector('.sign')!
        place.dataset.taken = ''
        const draw = tick.animate({ scale: ['0 1', '1 1'], opacity: [.25, 1] }, { duration: 200, easing: 'ease-out' })
        draw.onfinish = draw.oncancel = () => { delete place.dataset.taken }
      }
      return drop
    }
    return { follow, end }
  }
  return { move, lift }
}

export const gridWidth = (edge: HTMLElement, name: string) => {
  const grid = zoneAt(edge, name)
  if (!grid) return
  const columns = zoneOf(grid).columns
  if (!columns) return
  const style = getComputedStyle(grid), gap = parseFloat(style.columnGap) || 0
  const width = grid.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
  return { from: Number(edge.getAttribute('aria-valuenow')), step: (width + gap) / columns }
}
