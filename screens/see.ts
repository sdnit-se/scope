#!/usr/bin/env bun
// Looks at the screens that `dev.ts` has standing, in Chromium, and leaves pictures in .look/. It takes seconds, and ends by itself after forty of them.
//
//     ./start company -- screens/see.ts /customers                               as a seller sees it on a desk
//     ./start company -- screens/see.ts /customers 390 dark 'await page.click("text=Stenvik")'
//
// Numbers are widths, `dark` and `sv` are what they say, and any other text is done to the page (Playwright's `page`) before the picture.
import { mkdirSync } from 'node:fs'
import { chromium } from '../front/node_modules/playwright-core/index.mjs'

const args = process.argv.slice(2), address = args[0] ?? '/', widths = args.filter((one) => /^\d+$/.test(one)).map(Number)
const steps = args.slice(1).filter((one) => !/^(\d+|dark|sv)$/.test(one)), at = process.env.SCREENS_AT ?? 'http://localhost:18777', to = `${import.meta.dir}/../.look`
mkdirSync(to, { recursive: true })
setTimeout(() => { console.log('it took longer than forty seconds'); process.exit(1) }, 40_000)

const browser = await chromium.launch({ args: ['--no-sandbox', '--font-render-hinting=none'] })
await Promise.all((widths.length ? widths : [1440]).map(async (width) => {
  const mine = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, hasTouch: width < 1000, isMobile: width < 500, colorScheme: args.includes('dark') ? 'dark' : 'light', timezoneId: 'Europe/Stockholm' })
  await mine.request.get(`${process.env.CONTROL}/in?pass=start-seller&to=/`, { maxRedirects: 0 })
  if (args.includes('sv')) await mine.addInitScript(() => localStorage.setItem('scope.language', 'sv'))
  const page = await mine.newPage(), wrong: string[] = []
  page.on('pageerror', (one) => wrong.push(`error: ${one.message}\n${one.stack?.slice(0, 400)}`))
  page.on('console', (one) => { if (one.type() !== 'debug') wrong.push(`${one.type()}: ${one.text().slice(0, 300)}`) })
  page.on('response', (one) => { if (one.status() >= 400) wrong.push(`${one.status()} ${one.url()}`) })
  page.setDefaultTimeout(5_000)
  await page.goto(at + address, { waitUntil: 'load', timeout: 10_000 })
  await page.waitForTimeout(700)
  for (const step of steps) {
    try { const said = await new Function('page', `return (async () => { ${step} })()`)(page); if (said !== undefined) console.log(said) } catch (e) { wrong.push(`step: ${(e as Error).message.slice(0, 600)}`); break }
    await page.waitForTimeout(150)
  }
  await page.screenshot({ path: `${to}/${width}.png`, timeout: 10_000 })
  console.log(`${width}: ${new URL(page.url()).pathname}${new URL(page.url()).search}\n${(await page.innerText('body')).replace(/\n+/g, ' | ').slice(0, 500)}\n${wrong.join('\n')}`)
}))
await browser.close()
process.exit(0)
