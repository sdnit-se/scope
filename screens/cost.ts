// Five cold visits to the invented company in Cloudflare's own runtime. If the run on main has not left its count yet, measure its screens here too.
import { statSync } from 'node:fs'
import { filled } from '../cloud/bill/filled.ts'
import { office } from '../cloud/bill/started.ts'
import { firstVisit, read, starts } from './stage.ts'

const limit = 40_000
const program = process.argv[2]!, next = process.argv[3]!, count = process.argv[4], earlier = process.argv[5]
const visit = async (next: string, trials: number) => {
  const it = await office(program, undefined, { next })
  try {
    await it.ask('/graphql')
    const { cookie } = await filled(it)
    await it.sql(
      "UPDATE setting_all SET value = json_array('kollega1@scope.example.test') WHERE name = 'screens.for'",
      "UPDATE company_all SET customer = 'former' WHERE id NOT IN (SELECT id FROM company_all ORDER BY id LIMIT 47)"
    )
    const browser = await starts({ still: true })
    try {
      const bytes: number[] = [], times: number[] = []
      for (let n = 0; n < trials; n++) {
        const mine = await browser.newContext({ viewport: { width: 1440, height: 900 } })
        const [name, value] = cookie.split('=')
        await mine.addCookies([{ name: name!, value: value!, url: it.at }])
        const page = await mine.newPage()
        await firstVisit(page)
        const response = await page.goto(it.at + '/next/customers')
        if (!response?.ok()) throw Error(`The first page answered ${response?.status()}`)
        const { after } = await read(page)
        await page.waitForTimeout(600)
        const files = await page.evaluate(() => [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].map((e) => {
          const { transferSize, encodedBodySize } = e as PerformanceResourceTiming
          return { path: new URL(e.name).pathname, transferSize, encodedBodySize }
        }))
        // The local worker can recompress a response. Count the release's actual Brotli bodies and the browser's headers and other replies.
        let total = 0
        for (const { path, transferSize, encodedBodySize } of files) {
          const name = path === '/next/customers' ? 'customers.first' : path.slice('/next/'.length)
          if (path.startsWith('/next/') && !path.endsWith('.woff2')) total += statSync(`${next}/${name}.br`).size - encodedBodySize
          total += transferSize
        }
        bytes.push(total); times.push(after)
        await mine.close()
      }
      const median = (all: number[]) => Math.round(all.sort((a, b) => a - b)[Math.floor(all.length / 2)]!)
      const total = median(bytes), took = median(times)
      if (trials > 1) console.log(`From program and answer to names, ms  ${times.map(Math.round).join('  ')}. Median ${took} ms.`)
      return total
    } finally { await browser.close() }
  } finally { await it.ends() }
}

const total = await visit(next, 5)
console.log(`The first page took ${total} bytes.`)
if (count) {
  const saved = Bun.file(count)
  const before = await saved.exists() ? Number(await saved.text()) : await visit(earlier!, 1)
  if (!Number.isSafeInteger(before) || before <= 0) throw Error('The previous size is missing.')
  const change = total - before
  const report = `${change >= 0 ? '+' : ''}${(change / 1000).toFixed(1)} KB against main, now ${(total / 1000).toFixed(1)} KB (${before} to ${total} bytes).`
  if (change > limit) throw Error(`${report} A change may add at most ${limit / 1000} KB.`)
  console.log(report)
  await Bun.write(count, String(total))
}
