#!/usr/bin/env bun
// How long it takes from a change to a part until it stands in the browser, and whether everything else is as it was: `./start company -- screens/loop.ts`, some twenty seconds. It
// changes `part/button.blood` and puts it back.
import { readFileSync, writeFileSync } from 'node:fs'
import { colleague, ends_by, starts } from './stage.ts'

const file = `${import.meta.dir}/part/button.blood`, was = readFileSync(file, 'utf8')
const dev = Bun.spawn([`${import.meta.dir}/dev.ts`], { env: { ...process.env, SCREENS_PORT: '18779' }, stdout: 'pipe', stderr: 'inherit' })
const puts_back = () => { writeFileSync(file, was); dev.kill() }
process.on('exit', puts_back)
ends_by(55)
let said = ''
void (async () => { for await (const part of dev.stdout) said += new TextDecoder().decode(part) })()
while (!said.includes('the screens:')) await Bun.sleep(50)

const browser = await starts(), page = await (await colleague(browser)).newPage(), wrong: string[] = []
page.on('pageerror', (one) => wrong.push(one.message))
await page.goto('http://localhost:18779/customers?words=ha'); await page.waitForSelector('[role=row] a')
await page.locator('[role=row] a').nth(2).click(); await page.waitForSelector('aside article')
const text = page.getByRole('textbox', { name: 'Write a note' })
await text.click(); await page.keyboard.type('half written'); await page.keyboard.press('ArrowLeft')
await page.locator('aside').getByRole('button', { name: /^When/ }).click(); await page.waitForSelector('[popover]')
await page.evaluate(() => { (globalThis as any).mine = document.querySelector('[contenteditable]') })
const state = () => page.evaluate(() => JSON.stringify([location.href, document.querySelector('[contenteditable]')!.textContent, getSelection()!.focusOffset, !!document.querySelector(':popover-open'), document.querySelector('[contenteditable]') === (globalThis as any).mine, document.activeElement?.textContent]))
const before = await state(), took: number[] = []
for (const [from, to, seen] of [['.Round(.Corner), .Hand', '.Round(.Full), .Hand', '999px'], ['.Round(.Full), .Hand', '.Round(.None), .Hand', '0px'], ['.Round(.None), .Hand', '.Round(.Corner), .Hand', '8px']] as const) {
  const now = readFileSync(file, 'utf8')
  if (!now.includes(from)) throw new Error(`there is no ${from}`)
  const began = performance.now()
  writeFileSync(file, now.replace(from, to))
  await page.waitForFunction((seen) => getComputedStyle(document.querySelector('nav button')!).borderRadius === seen, seen, { timeout: 15_000 })
  took.push(performance.now() - began)
  await page.waitForTimeout(300)
}
const after = await state()
console.log(`from a change to the browser: ${took.map((one) => `${(one / 1000).toFixed(1)} s`).join(', ')}`)
console.log(before === after ? `all as it was: ${after}` : `it was ${before}\nand is ${after}`, wrong.join('\n'))
await browser.close()
process.exit(before === after && !wrong.length ? 0 : 1)
