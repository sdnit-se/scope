// The first script and the program can reach a city a little later than the page.
const script = document.querySelector('link[rel=modulepreload]')?.getAttribute('href') ?? 'host.js'
const sv = localStorage.getItem('scope.language') === 'sv'
let host
for (const seconds of [0, 1, 2, 4, 8, 15, 30]) {
  if (seconds) await new Promise((done) => setTimeout(done, seconds * 1000))
  try {
    // A browser remembers a failed module by its full address.
    host ??= await import(new URL(script + (seconds ? '?again=' + seconds : ''), document.baseURI).href)
    await host.begin()
    document.getElementById('waiting')?.remove()
    break
  } catch {
    const note = document.getElementById('waiting')
    if (note) note.textContent = seconds === 30
      ? (sv ? 'Scope kunde inte öppnas. Ladda om sidan.' : 'Scope could not open. Reload the page.')
      : (sv ? 'Scope försöker igen …' : 'Scope is trying again …')
  }
}
export {}
