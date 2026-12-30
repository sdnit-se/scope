void (async () => {
  const script = document.querySelector('link[rel=modulepreload]')?.getAttribute('href') ?? 'host.js'
  const name = document.querySelector('link[as=fetch]')?.getAttribute('href')
  const { page, steps } = document.currentScript?.dataset ?? {}
  const address = location.href, mount = location.pathname.startsWith('/next/') ? '/next' : ''
  const call = page && steps && address === location.origin + mount + page ? `{"id":"${crypto.randomUUID()}"${steps}` : undefined
  const began = performance.now()
  const first = call && {
    name, address, steps, call, began,
    answer: fetch('/do', { method: 'POST', headers: { 'content-type': 'application/json' }, body: call })
      .then(async (reply) => reply.status === 200 ? { date: reply.headers.get('date'), body: new Uint8Array(await reply.arrayBuffer()) } : undefined)
      .catch(() => undefined)
  }
  const sv = (localStorage.getItem('scope.language') ?? localStorage.getItem('scope-language') ?? navigator.language).startsWith('sv')
  document.documentElement.lang = sv ? 'sv' : 'en'
  if (document.readyState === 'loading') await new Promise((done) => document.addEventListener('DOMContentLoaded', done, { once: true }))
  let host
  for (let seconds = 0, times = 0; ; seconds = Math.min(30, seconds * 2 || 1), times++) {
    if (seconds) await new Promise((done) => { setTimeout(done, seconds * 1000); addEventListener('online', done, { once: true }) })
    try {
      host ??= await import(new URL(script + (times ? '?again=' + times : ''), document.baseURI).href)
      await host.begin(times ? undefined : first)
      document.getElementById('waiting')?.remove()
      break
    } catch {
      const note = document.getElementById('waiting')
      if (note) note.textContent = sv ? 'Scope går inte att nå. Försöker igen …' : 'Scope cannot be reached. It is trying again by itself …'
      if (seconds === 30 && await fetch('/version', { cache: 'no-store' }).then((answer) => answer.ok, () => false)) location.reload()
    }
  }
})()
