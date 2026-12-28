// A report must still work when the program that draws the page has stopped.
declare const BUTTONS: string[]
declare const PLACES: string[]
const buttons = new Set(BUTTONS), places = new Set(PLACES)
const last: string[] = []
let page = '', version = ''
export const release = (revision: string) => { version ||= revision }

export const visited = (address: string) => {
  const [, place = '', record] = address.split('?')[0]!.split('/')
  if (address.startsWith('/settings/wrong') && page) return
  const area = places.has(place) ? place : 'record'
  page = '/' + (place ? area : 'today') + (record ? '/…' : '')
}

export const pressed = (element: Element) => {
  if (location.pathname.endsWith('/settings/wrong')) return
  const control = element.closest('button,a,[role=menuitem],[data-step]')
  if (!control || control.getAttribute('href')?.endsWith('/settings/wrong')) return
  // Only names in the program, never what the element contains, even for a button named after a record.
  const key = control.getAttribute('data-step') ?? ''
  last.push(buttons.has(key) ? key : control.localName === 'a' ? 'Link' : 'Button')
  if (last.length > 5) last.shift()
}

export const context = (file: string) => ({
  page, presses: last.join(' → '), version: [version, file].join(' ').trim(),
  browser: `${navigator.userAgent.match(/(?:Edg|Firefox|FxiOS|CriOS|Chrome|Version)\/[\d.]+/g)?.join(' ').replace('Version/', 'Safari/') || 'Browser'} · ${innerWidth} × ${innerHeight} · ${document.documentElement.lang === 'sv' ? 'sv' : 'en'}`,
})

type Report = ReturnType<typeof context> & { stopped: string; words?: string }
let first: Report | undefined
export const failed = (file: string, why: unknown) => {
  if (first) return
  // No error messages, addresses or function names supplied by a page.
  const frames = why instanceof Error && why.stack?.match(/wasm-function\[\d+\](?::0x[\da-f]+)?|host\.js:\d+:\d+/gi)
  first = { ...context(file), stopped: frames ? frames.slice(0, 4).join(' ← ') : 'Screen' }
}

let restarted = false
export const recovered = (stopped: boolean) => {
  if (!first) return
  const sv = document.documentElement.lang === 'sv'
  const details = { ...first, stopped: (stopped ? 'Stopped · ' : 'Restarted · ') + first.stopped }
  first = undefined
  if (!stopped && restarted) return
  restarted = true
  const state = document.createElement('p')
  state.role = 'status'
  const send = async (report: Report, receipt: HTMLElement, refused?: () => void) => {
    receipt.textContent = sv ? 'Skickar …' : 'Sending …'
    const id = crypto.randomUUID(), body = JSON.stringify({ id, steps: [{ do: 'wrong.tell', with: report }] })
    const tryAgain = async () => {
      const answer = await fetch('/do', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: !report.words }).catch(() => undefined)
      if (!answer || answer.status >= 500) {
        receipt.textContent = sv ? 'Låt fliken vara öppen tills rapporten skickats.' : 'Keep this tab open until the report is sent.'
        if (!navigator.onLine) addEventListener('online', tryAgain, { once: true })
        else setTimeout(tryAgain, 10_000)
        return
      }
      const result = await answer.json().catch(() => undefined) as { answers?: unknown[]; field?: string } | undefined
      if (answer.ok && result?.answers?.length) receipt.textContent = sv ? 'Rapporten har kommit fram.' : 'Report received.'
      else {
        receipt.textContent = result?.field === 'words'
          ? (sv ? 'Korta texten och försök igen.' : 'Shorten the text and try again.')
          : (sv ? 'Rapporten gick inte att skicka.' : 'Could not send the report.')
        refused?.()
      }
    }
    await tryAgain()
  }
  void send(details, state)
  if (!stopped) return
  const panel = document.createElement('section'), title = document.createElement('h2'), again = document.createElement('button')
  title.role = 'alert'
  title.textContent = sv ? 'Sidan har stannat' : 'This page has stopped'
  again.textContent = sv ? 'Ladda om sidan' : 'Reload page'
  again.onclick = () => location.reload()
  const top = (document.activeElement?.getBoundingClientRect().top ?? 0) > innerHeight / 2
  panel.style.cssText = `position:fixed;${top ? 'top' : 'bottom'}:12px;inset-inline:12px;margin:auto;max-width:440px;max-height:45dvh;z-index:2147483647;overflow:auto;display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:16px;background:var(--sheet,Canvas);color:var(--ink,CanvasText);border-radius:var(--corner-large,12px);box-shadow:var(--float,0 0 0 1px)`
  state.style.cssText = 'color:var(--soft);margin-left:auto'
  const words = document.createElement('textarea'), add = document.createElement('button'), receipt = document.createElement('p')
  receipt.role = 'status'
  words.setAttribute('aria-label', sv ? 'Vad hände?' : 'What happened?')
  words.placeholder = sv ? 'Vad hände?' : 'What happened?'
  words.style.cssText = 'width:100%;min-height:68px;max-height:120px;padding:10px;border:1px solid var(--edge-seen);border-radius:var(--corner);background:var(--ground)'
  add.textContent = sv ? 'Skicka mer information' : 'Send more details'
  add.disabled = true
  words.oninput = () => { add.disabled = !words.value.trim() }
  add.onclick = () => {
    words.readOnly = true; add.disabled = true; receipt.hidden = false
    void send({ ...details, words: words.value.trim() }, receipt, () => { words.readOnly = false; add.disabled = false })
  }
  for (const button of [add, again]) button.style.cssText = 'padding:8px 12px;min-height:40px;border-radius:var(--corner);cursor:pointer;font-weight:var(--firm)'
  again.style.cssText += ';background:var(--act);color:var(--on-act);margin-left:auto'
  add.style.cssText += ';border:1px solid var(--edge);background:var(--well)'
  receipt.style.cssText = 'color:var(--soft);width:100%'
  receipt.hidden = true
  panel.append(title, state, words, add, again, receipt)
  document.body.append(panel)
}
