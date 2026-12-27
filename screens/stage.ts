// What the scripts that look at the screens have in common: a browser, a colleague who is signed in, and as many people as the real company has.
import { chromium, type BrowserContext, type Page } from '../front/node_modules/playwright-core/index.mjs'

export type { Page }
export const at = process.env.SCREENS_AT ?? 'http://localhost:18777', pictures = `${import.meta.dir}/../.look`
/** Which engine: `BROWSER=webkit@1.54.2` is Safari 26.0, and `firefox@1.54.2` Firefox 140, the oldest that Scope has to work in. */
export const engine = (process.env.BROWSER ?? 'chromium').split('@')[0]!
/** `still` is without the beat of a display, for measuring. */
export const starts = async ({ still = false } = {}) => engine !== 'chromium' ? await (await import('../front/browser.ts')).launch(process.env.BROWSER) : await chromium.launch({ args: ['--no-sandbox', '--font-render-hinting=none', ...(still ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : [])] })
export const ends_by = (seconds: number, says = () => '') => setTimeout(() => { console.log(`it took longer than ${seconds} seconds\n${says()}`); process.exit(1) }, seconds * 1_000)

export type How = { as?: string; width?: number; touch?: boolean; dark?: boolean; sv?: boolean }
export const colleague = async (browser: Awaited<ReturnType<typeof starts>>, { as = 'seller', width = 1440, touch = width < 1000, dark = false, sv = false }: How = {}): Promise<BrowserContext> => {
  const mine = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, hasTouch: touch, ...(engine !== 'firefox' && { isMobile: width < 500 }), colorScheme: dark ? 'dark' : 'light', timezoneId: 'Europe/Stockholm' })
  await mine.request.get(`${process.env.CONTROL}/in?pass=start-${as}&to=/`, { maxRedirects: 0 })
  if (sv) await mine.addInitScript(() => { if (!localStorage.getItem('scope.language')) localStorage.setItem('scope.language', 'sv') })
  return mine
}

/** Brings the invented company up to 1,261 people. */
export const crowd = async (mine: BrowserContext) => {
  const does = async (name: string, input: object) => {
    const said = await mine.request.post(`${at}/do`, { data: { id: crypto.randomUUID(), steps: [{ do: name, with: input }] } })
    if (!said.ok()) throw new Error(await said.text())
    return (await said.json()).answers[0]
  }
  const lacks = 1_261 - (await does('find', { kind: 'person', fields: ['title'], limit: 2_000 })).rows.length, names = ['Ada', 'Bo', 'Cilla', 'Dan', 'Elsa', 'Folke', 'Greta'], places = ['Alm', 'Berg', 'Dal', 'Ek', 'Fors', 'Gran', 'Holm', 'Lind', 'Strand']
  for (let n = 0; n < lacks; n += 100) await does('change', { changes: Array.from({ length: Math.min(100, lacks - n) }, (_, i) => ({ kind: 'person', id: crypto.randomUUID(), make: true, set: { given: names[(n + i) % 7], family: `${places[(n + i) % 9]}${places[Math.floor((n + i) / 9) % 9]!.toLowerCase()}`, title: 'Network engineer' } })) })
}
