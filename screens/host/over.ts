export const over_words = (root: HTMLElement, ends: () => void) => {
  let finger = false, down = false, frame = 0
  const lays = () => {
    frame = 0
    for (const bar of root.querySelectorAll<HTMLElement>('[data-bar]')) {
      const box = bar.closest('[data-text]')!, it = getSelection(), at = document.activeElement
      const words = it?.rangeCount && !it.isCollapsed && box.contains(it.anchorNode) && !bar.contains(it.anchorNode) ? [...it.getRangeAt(0).getClientRects()].filter((one) => one.width) : []
      const whole = it?.isCollapsed && box.contains(it.anchorNode) ? (it.anchorNode instanceof Element ? it.anchorNode : it.anchorNode?.parentElement)?.closest('[data-line][contenteditable=false]') : undefined
      if (whole) words.push(whole.getBoundingClientRect())
      const stays = bar.contains(at) || !!bar.querySelector(':popover-open'), shows = stays || box.contains(at) && (at as HTMLElement).contentEditable === 'true' && (finger || !!words.length && !down)
      if (bar.matches(':popover-open') !== shows) { if (shows) bar.showPopover(); else bar.hidePopover() }
      if (!shows || stays) continue
      bar.style.width = finger ? '100%' : ''; bar.style.borderRadius = finger ? '0' : ''; bar.toggleAttribute('data-low', finger)
      bar.style.padding = finger ? '6px 12px' : ''; (bar.firstElementChild as HTMLElement).style.gap = finger ? '16px' : ''
      const { width, height } = bar.getBoundingClientRect(), view = visualViewport!, first = words[0], last = words.at(-1)
      if (finger) { bar.style.left = '0'; bar.style.top = `${view.offsetTop + view.height - height}px`; continue }
      bar.style.left = `${Math.max(4, Math.min(first!.left - 8, innerWidth - width - 4))}px`
      const over = first!.top - height - 8, under = last!.bottom + 8, is_under = whole && whole !== box.querySelector('[data-line]') && under + height + 4 <= innerHeight
      bar.style.top = `${over > 4 && !is_under ? over : Math.min(under, innerHeight - height - 4)}px`
    }
    ends()
  }
  const soon = () => { frame ||= requestAnimationFrame(lays) }
  root.addEventListener('pointerdown', (event) => { finger = event.pointerType === 'touch'; down = !finger && !(event.target as Element).closest('[data-bar]'); soon() }, true)
  for (const one of ['pointerup', 'pointercancel']) addEventListener(one, () => { down = false; soon() }, true)
  for (const one of ['focusin', 'focusout', 'scroll']) root.addEventListener(one, soon, { capture: true, passive: true })
  document.addEventListener('selectionchange', soon); addEventListener('resize', soon)
  for (const one of ['resize', 'scroll']) visualViewport?.addEventListener(one, soon)
  return soon
}
