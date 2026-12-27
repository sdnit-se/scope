// A letter to many as it will look, in a page of its own, since a phone's width and the looks of a letter hold for a page as a whole. Nothing runs in it. What Blood draws over it, such as
// what one presses to change a part (`data-lies` with its id), is laid where that part stands (`data-id`), which only a browser can say.
const letters = new Map<HTMLIFrameElement, string>()
const sizes = new ResizeObserver(() => lays())

const draws = (frame: HTMLIFrameElement) => {
  const page = frame.contentDocument
  // Before its own page has come there is another one, which goes away again.
  if (page?.URL !== 'about:srcdoc') return
  const next = new DOMParser().parseFromString(letters.get(frame)!, 'text/html').documentElement
  for (const one of next.querySelectorAll('img')) one.decoding = 'sync'
  page.documentElement.replaceWith(page.adoptNode(next))
  sizes.disconnect()
  for (const one of letters.keys()) { if (one.contentDocument?.body) sizes.observe(one.contentDocument.body); if (one.isConnected) sizes.observe(shell(one)) }
}
export const letter = (frame: HTMLIFrameElement, html: string) => {
  if (!letters.has(frame)) frame.addEventListener('load', () => { draws(frame); lays() })
  letters.set(frame, html)
  draws(frame)
}

/** The letter and what lies over it stand in one thing, as wide as the letter, and that in another, which is as wide as there is room. */
const shell = (frame: HTMLIFrameElement) => frame.parentElement!.parentElement!
export const lays = () => {
  for (const frame of letters.keys()) {
    if (!frame.isConnected) { letters.delete(frame); continue }
    const page = frame.contentDocument, paper = frame.parentElement!, around = shell(frame), wide = Number(frame.dataset.wide)
    if (page?.URL !== 'about:srcdoc' || !page.body) continue
    frame.style.width = `${wide}px`
    const high = Math.ceil(page.body.getBoundingClientRect().height), scale = Math.min(1, around.clientWidth / wide)
    frame.style.height = `${high}px`
    Object.assign(paper.style, { width: `${wide}px`, height: `${high}px`, transformOrigin: '0 0', transform: scale < 1 ? `scale(${scale})` : '', marginInlineStart: `${Math.max(0, (around.clientWidth - wide * scale) / 2)}px` })
    around.style.height = `${high * scale}px`
    const at = new Map<Element, DOMRect>()
    for (const one of paper.querySelectorAll<HTMLElement>('[data-lies]')) {
      const box = page.querySelector(`[data-id="${CSS.escape(one.dataset.lies!)}"]`)?.getBoundingClientRect(), outer = at.get(one.parentElement!.closest('[data-lies]')!)
      // What a phone does not show has no place there.
      one.style.display = box?.height ? '' : 'none'
      if (!box) continue
      at.set(one, box)
      Object.assign(one.style, { left: `${box.left - (outer?.left ?? 0)}px`, top: `${box.top - (outer?.top ?? 0)}px`, width: `${box.width}px`, height: `${box.height}px` })
    }
  }
}
