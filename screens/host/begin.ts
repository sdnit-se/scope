import { renew, start } from './host.ts'

await start('/screens.wasm')
// Where somebody writes the screens, a new version comes in by itself, with the state as it was.
if (document.documentElement.dataset.writes !== undefined) new EventSource('/changed').onmessage = ({ data }) => { if (data === 'program') void renew(`/screens.wasm?${Date.now()}`); else location.reload() }
