// The first script and the program can reach a city a little later than the page, and somebody may open it on a train. It goes on trying for as long as the page is there.
const script = document.querySelector('link[rel=modulepreload]')?.getAttribute('href') ?? 'host.js'
const sv = localStorage.getItem('scope.language') === 'sv'
let host
for (let seconds = 0, times = 0; ; seconds = Math.min(30, seconds * 2 || 1), times++) {
  // It is tried at once when the network is back.
  if (seconds) await new Promise((done) => { setTimeout(done, seconds * 1000); addEventListener('online', done, { once: true }) })
  try {
    // A browser remembers a failed module by its full address.
    host ??= await import(new URL(script + (times ? '?again=' + times : ''), document.baseURI).href)
    await host.begin()
    document.getElementById('waiting')?.remove()
    break
  } catch {
    const note = document.getElementById('waiting')
    if (note) note.textContent = sv ? 'Scope går inte att nå. Det försöker igen av sig självt …' : 'Scope cannot be reached. It is trying again by itself …'
    // When Scope is there and this still does not come, the page may be older than what lies there now.
    if (seconds === 30 && await fetch('/version', { cache: 'no-store' }).then((answer) => answer.ok, () => false)) location.reload()
  }
}
export {}
