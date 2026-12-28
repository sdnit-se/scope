// What stands between a fresh tab and nothing when there is no line at all. It keeps no page and no word of anybody's: each page comes from Scope as ever, and only when nobody answers does this say so,
// in Scope's own words, and brings the page that was asked for as soon as somebody does.
type Asked = Event & { request: Request; preloadResponse?: Promise<Response | undefined>; respondWith(answer: Promise<Response>): void; waitUntil(what: Promise<unknown>): void }
const mine = self as unknown as { skipWaiting(): void; registration: { navigationPreload?: { enable(): Promise<void> } } }

/** Runs in that page. */
const tries = () => {
  const kept = (name: string) => { try { return localStorage.getItem(`scope.${name}`) } catch { return null } }
  const sv = kept('language') === 'sv', look = JSON.parse(kept('look') ?? '""') as string
  document.documentElement.lang = sv ? 'sv' : 'en'
  if (look) document.documentElement.style.colorScheme = look
  if (sv) { document.querySelector('h1')!.textContent = 'Scope går inte att nå'; document.querySelector('p')!.textContent = 'Sidan kommer av sig själv när du har kontakt igen.'; document.querySelector('button')!.textContent = 'Försök nu' }
  let wait = 2, timer: ReturnType<typeof setTimeout>, asks = false
  const again = async () => {
    if (asks) return
    asks = true; clearTimeout(timer)
    if (await fetch('/version', { cache: 'no-store' }).then((answer) => answer.ok, () => false)) return location.reload()
    asks = false; wait = Math.min(30, wait * 1.5); timer = setTimeout(again, wait * 1000)
  }
  timer = setTimeout(again, wait * 1000)
  addEventListener('online', again)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void again() })
  document.querySelector('button')!.onclick = again
}
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Scope</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100dvh;display:grid;place-content:center;justify-items:center;gap:8px;padding:20px;text-align:center;font:14px/20px system-ui;background:light-dark(#eff1f8,#0e1013);color:light-dark(#18191d,#f3f4f6)}h1{margin:0;font-size:21px;line-height:28px}p{margin:0 0 12px;color:light-dark(#4b4f56,#b6b8be)}button{font:inherit;font-weight:600;min-height:40px;padding:0 16px;border:0;border-radius:8px;background:light-dark(#4549e8,#565af2);color:#fff}</style>
<h1>Scope cannot be reached</h1><p role="status">The page comes by itself when you are connected again.</p><button type="button">Try now</button><script>(${tries})()</script></html>`

addEventListener('install', () => mine.skipWaiting())
// The page is asked for while this still wakes, so that nobody waits for it. Firefox gives up when nobody answers that, and shows its own page without asking here, so it goes without.
addEventListener('activate', (event) => (event as Asked).waitUntil((navigator.userAgent.includes('Firefox/') ? undefined : mine.registration.navigationPreload?.enable()) ?? Promise.resolve()))
addEventListener('fetch', (happened) => {
  const event = happened as Asked
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET') return
  event.respondWith((async () => {
    try { return await event.preloadResponse ?? await fetch(event.request) }
    catch { return new Response(page, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }) }
  })())
})
