import { ahead, renew, start, tell } from './host.ts'

export const begin = async () => {
  await start()
  // From then on a fresh tab without a line says so in Scope's words, and comes back by itself.
  void navigator.serviceWorker?.register('sw.js', { scope: location.pathname.startsWith('/next/') ? '/next/' : '/' }).catch(() => {})
  // Where somebody writes the screens, a new version comes in by itself, with the state as it was.
  if (document.documentElement.dataset.writes !== undefined) new EventSource('/changed').onmessage = ({ data }) => { if (data === 'program') void renew(`/screens.wasm?${Date.now()}`); else location.reload() }
  else {
    // A new version drops every line, so it is looked for when that is back and when somebody returns. Nobody asks while nothing has happened, since that would wake the server for nothing.
    let first: string | undefined
    const check = async () => {
      if (document.hidden) return
      const { revision } = await fetch('/version', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})) as { revision?: string }
      first ??= revision
      if (!revision || revision === first) return
      tell({ what: 'newer' })
      ahead(revision)
      for (const what of ['line', 'visibilitychange']) document.removeEventListener(what, check)
    }
    for (const what of ['line', 'visibilitychange']) document.addEventListener(what, check)
    void check()
  }
}
