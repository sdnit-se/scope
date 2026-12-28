const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const time = { duration: 120, easing: 'ease-out' }

export const closing = (list: HTMLElement, count: string) => {
  if (!motion.matches || Number(list.dataset.rows) !== Number(count) + 1) return
  const grid = list.hasAttribute('data-window')
  const below: HTMLElement[] = []
  let row: HTMLElement | null | undefined, top: number, height: number
  return {
    leaves(one: Node) {
      if (!(one instanceof HTMLElement) || one.parentElement !== list || one.inert) return
      if (row !== undefined) { row = null; return }
      top = grid ? parseFloat(one.style.top) : one.offsetTop
      height = grid ? parseFloat(one.style.height) : one.offsetHeight
      if (!height) return
      row = one.cloneNode(true) as HTMLElement
      const end = grid ? Infinity : list.scrollTop + list.clientHeight
      for (let next = one.nextElementSibling; next instanceof HTMLElement; next = next.nextElementSibling) {
        if (!grid && next.offsetTop > end) break
        if (!next.inert) below.push(next)
      }
    },
    play() {
      if (!row || !list.isConnected) return
      row.inert = true
      row.setAttribute('aria-hidden', 'true')
      row.removeAttribute('id')
      for (const attr of ['role', 'data-key', 'data-at', 'data-reveal', 'tabindex']) row.removeAttribute(attr)
      for (const id of row.querySelectorAll('[id]')) id.removeAttribute('id')
      Object.assign(row.style, { position: 'absolute', top: top + 'px', left: '0', width: '100%', pointerEvents: 'none', transformOrigin: 'top' })
      list.append(row)
      const close = row.animate({ scale: ['1 1', '1 0'], opacity: [1, 0] }, time)
      close.onfinish = close.oncancel = () => row?.remove()
      for (const one of below) if (one.isConnected) one.animate({ translate: ['0 ' + height + 'px', '0 0'] }, time)
    },
  }
}
