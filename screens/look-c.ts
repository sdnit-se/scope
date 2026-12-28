#!/usr/bin/env bun
import { at, colleague, pictures, starts } from './stage.ts'
const browser = await starts()
const see = async (name: string, how: object, does: (page: any) => Promise<unknown>) => {
  const page = await (await colleague(browser, { width: 950, dark: true, ...how })).newPage(); page.setDefaultTimeout(8000)
  await page.goto(`${at}/customers?view=all`); await page.locator('[role=row] a').nth(5).click(); await page.getByRole('textbox', { name: 'Write a note' }).waitFor(); await page.waitForTimeout(400)
  try { await does(page) } catch (e) { console.log(name, (e as Error).message.split('\n').slice(0, 3).join(' ')) }
  await page.waitForTimeout(350); await page.screenshot({ path: `${pictures}/c-${name}.png` })
  console.log(name, JSON.stringify(await page.evaluate(() => { const bar = document.querySelector('[data-bar]:popover-open')?.getBoundingClientRect(), foot = document.querySelector('.writer-foot')?.getBoundingClientRect(); return { bar: bar && [bar.left, bar.top, bar.width, bar.height].map(Math.round), foot: foot && [foot.left, foot.top, foot.width, foot.height].map(Math.round) } })))
  await page.context().close()
}
const words = 'Called about the harbour, they want a price for twelve switches before Friday'
const writes = async (page: any) => { await page.getByRole('textbox', { name: 'Write a note' }).click(); await page.keyboard.type(words) }



await see('day', {}, async (page) => { await writes(page); await page.getByRole('button', { name: /^When/ }).click(); await page.getByRole('button', { name: 'Yesterday' }).first().click() })
await see('kind', { dark: false }, async (page) => { await writes(page); await page.getByRole('button', { name: 'Activity type' }).click() })
await see('finger', { touch: true }, async (page) => { await page.getByRole('textbox', { name: 'Write a note' }).tap(); await page.keyboard.type(words) })
await see('finger390', { touch: true, width: 390 }, async (page) => { await page.getByRole('textbox', { name: 'Write a note' }).tap(); await page.keyboard.type(words) })

await browser.close()
