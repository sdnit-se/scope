const named = (target: EventTarget | null) => target instanceof Element ? target.closest<HTMLElement>('[data-hint],[data-is~=alone][aria-label]') : null
const words = (one: HTMLElement) => one.dataset.hint ?? one.getAttribute('aria-label')

const beside = (sign: HTMLElement, name: HTMLElement) => {
  const view = visualViewport, left = view?.offsetLeft ?? 0, top = view?.offsetTop ?? 0
  const right = left + (view?.width ?? innerWidth), bottom = top + (view?.height ?? innerHeight)
  name.style.maxWidth = 'min(var(--beside),' + (right - left) + 'px)'
  name.style.maxHeight = (bottom - top) + 'px'
  const box = sign.getBoundingClientRect(), { width, height } = name.getBoundingClientRect()
  const across = sign.closest('nav') && box.right + width <= right
  const x = across ? box.right : (box.left + box.right - width) / 2
  const y = across ? (box.top + box.bottom - height) / 2 : box.top - height >= top ? box.top - height : box.bottom
  name.style.left = Math.max(left, Math.min(x, right - width)) + 'px'
  name.style.top = Math.max(top, Math.min(y, bottom - height)) + 'px'
}

export const names = (root: HTMLElement, apple: boolean) => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let sign: HTMLElement | null = null, name: HTMLElement | undefined, timer: ReturnType<typeof setTimeout> | undefined
  let next = 0, keyboard = false, held = false
  const hide = () => {
    clearTimeout(timer)
    if (name) {
      if (sign?.getAttribute('aria-describedby') === name.id) sign.removeAttribute('aria-describedby')
      name.remove()
      name = undefined
    }
    sign = null
    next = 0
  }
  const show = () => {
    if (!sign?.isConnected || !sign.getClientRects().length) return hide()
    const text = words(sign)
    if (!text) return hide()
    name = document.createElement('div')
    name.className = 'by-sign'
    name.id = 'by-sign'
    name.setAttribute('role', 'tooltip')
    name.popover = 'manual'
    name.textContent = text
    const keys = sign.dataset.keys ?? sign.getAttribute('aria-keyshortcuts')
    if (keys) name.appendChild(document.createElement('kbd')).textContent = keys.replace('Control+', apple ? '⌘ ' : 'Ctrl ')
    if (sign.getAttribute('aria-label') !== text && !sign.hasAttribute('aria-describedby')) sign.setAttribute('aria-describedby', name.id)
    document.body.append(name)
    name.showPopover()
    beside(sign, name)
  }
  const wait = (one: HTMLElement) => {
    clearTimeout(timer)
    sign = one
    timer = setTimeout(show, 400)
  }
  const leave = () => {
    const soon = name ? performance.now() + 300 : 0
    hide()
    next = soon
  }
  root.addEventListener('pointermove', (event) => {
    if (event.buttons || event.pointerType === 'touch') return
    const one = named(event.target)
    if (!one || one === sign && name) return
    if (one !== sign && sign) leave()
    if (reduced.matches || performance.now() < next) { sign = one; show() }
    else wait(one)
  }, { passive: true })
  document.addEventListener('pointerout', (event) => {
    if (!sign || event.pointerType === 'touch' || keyboard && sign === document.activeElement) return
    const to = event.relatedTarget as Node | null
    if (!sign.contains(to) && !name?.contains(to)) leave()
  })
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && name) { event.preventDefault(); event.stopPropagation() }
    keyboard = event.key === 'Tab' || event.key.startsWith('Arrow')
    hide()
  }, true)
  root.addEventListener('focusin', (event) => {
    if (!keyboard) return
    hide()
    sign = named(event.target)
    if (sign) show()
  })
  root.addEventListener('focusout', (event) => { if (sign === event.target) hide() })
  addEventListener('pointerdown', () => { keyboard = held = false; hide() }, true)
  addEventListener('click', hide, true)
  addEventListener('scroll', (event) => { if (event.target !== name) hide() }, true)
  addEventListener('resize', hide)
  addEventListener('blur', hide)
  visualViewport?.addEventListener('resize', hide)
  root.addEventListener('contextmenu', (event) => {
    if (held && sign) { event.preventDefault(); event.stopImmediatePropagation() }
  }, true)
  root.addEventListener('touchmove', hide, { passive: true })
  root.addEventListener('touchcancel', hide, { passive: true })
  root.addEventListener('touchend', (event) => {
    if (held && name) event.preventDefault()
    held = false
    hide()
  })
  return {
    holds(target: EventTarget | null) {
      const one = named(target)
      if (!one || one.closest('[data-drag],[data-widen],input,textarea,[contenteditable]')) return false
      held = true
      wait(one)
      return true
    },
    changed() {
      if (sign && (!sign.isConnected || name && words(sign) !== name.firstChild?.textContent)) hide()
    },
  }
}
