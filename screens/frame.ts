// The first draw only creates nodes, sets their text or attributes and attaches them in order.
// Keep the shape and words, leaving all actions and the real control names to the live page.
export type Drawing = { page: (number | string)[]; css: string; then: { do: string; body: string }[] }
export const frame = ({ page, css }: Drawing, narrow: boolean) => {
  const nodes = [{ tag: '', attrs: '', inside: '' }]
  for (let i = 0; i < page.length;) {
    const op = page[i++], id = page[i++] as number
    if (op === 0) { nodes[id] = { tag: String(page[i++]), attrs: '', inside: '' }; continue }
    const node = nodes[id]!
    if (op === 1) node.inside = Bun.escapeHTML(String(page[i++]))
    else if (op === 2) {
      const key = String(page[i++]), value = String(page[i++])
      if (['class', 'data-is', 'style', 'placeholder', 'type'].includes(key) || key === 'href' && value.startsWith('#')) node.attrs += ` ${key}="${Bun.escapeHTML(value)}"`
    } else if (op === 4) {
      const parent = nodes[page[i++] as number]!
      if (page[i++] !== 0) throw Error('A first draw inserts before an existing node.')
      const { tag, attrs, inside } = node
      parent.inside += tag === '#' ? inside : `<${tag}${attrs}>${inside}` + (['input', 'img', 'br'].includes(tag) ? '' : `</${tag}>`)
    } else throw Error('A first draw changes an existing node.')
  }
  const size = narrow ? 'narrow' : 'broad'
  return `<style media="(${narrow ? 'max-width:599px' : 'min-width:600px'})">${css}#waiting>.${size}{display:block}</style><div inert aria-hidden="true" class="${size}">${nodes[0]!.inside}</div>`
}

// Use the same row height and colours as the list, including on a phone and in the dark.
export const waiting = `<style>
#waiting>div{display:none}
#waiting .list{overflow:hidden}
#waiting .empty{display:none}
#waiting .many{height:100vh!important;background:repeating-linear-gradient(to bottom,transparent 0 calc(var(--row) - 1px),var(--line) 0 var(--row))}
</style>`
