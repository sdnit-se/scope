#!/usr/bin/env bun
import { filled } from "./filled.ts"
import { office } from "./started.ts"
import { PLANS } from "./bill.ts"

const STRETCH = 13
const FEW = 2

const sleeps = async (again: boolean, what: string, lay: string[]): Promise<boolean> => {
  const it = await office(process.argv[2]!, { settings: { SCOPE_OUTSIDE: "nowhere" } })
  try {
    await it.ask("/graphql")
    const { cookie } = await filled(it), headers = { cookie, origin: it.at, "content-type": "application/json" }
    const ask = () => fetch(`${it.at}/do`, { method: "POST", headers, body: JSON.stringify({ steps: [{ do: "me", with: {} }] }) }).then((got) => got.text())
    const window = new WebSocket(`${it.at.replace("http", "ws")}/live`, { headers } as never), open = await new Promise((so) => { window.onopen = () => so(true); window.onerror = () => so(false) })
    if (!open) throw new Error("No window opened.")

    await it.sql(...lay)
    await fetch(`${it.at}/do`, { method: "POST", headers, body: JSON.stringify({ steps: [{ do: "change", with: { changes: [{ kind: "company", id: "0a0b0c0d-0000-4000-800c-000000000007", set: { city: `${what} ${Math.random()}` } }] } }] }) })
    for (let n = 0, calls = 1; n < 15 && calls; n++) { await it.bill(); await Bun.sleep(1_000); calls = (await it.bill()).requests }
    await ask(); await it.bill(); await Bun.sleep(STRETCH * 1_000)
    const { requests } = await it.bill(); await ask()
    const slept = (await it.bill()).begun > 0, a_day = Math.round((requests * 86_400) / STRETCH)
    if (requests <= FEW && slept) { console.log(`Nobody asks, ${what}: called ${requests} times in ${STRETCH} seconds, and asleep.`); return true }
    if (!again) return false
    process.exitCode = 1
    if (requests > FEW) {
      console.log(`IT WAKES ITSELF, ${what}: ${requests} times in ${STRETCH} seconds with nobody asking, which makes ${a_day.toLocaleString("en-US")} requests a day of the ${PLANS.requests.free.toLocaleString("en-US")} that the free plan has. What waits:`)
      for (const one of (await it.sql("SELECT does, due, tries, trouble FROM job WHERE due IS NOT NULL ORDER BY due LIMIT 5"))[0]!) console.log(`  ${JSON.stringify(one)}`)
      for (const line of new Set(it.log().trim().split("\n").filter((one) => !one.startsWith("[mf:")).slice(-5))) console.log(`  the log: ${line.slice(0, 300)}`)
    }
    if (!slept) console.log(`IT STAYS AWAKE, ${what}: one that never sleeps takes ${(86_400 * 0.128).toLocaleString("en-US")} GB-s a day of the ${PLANS.awake.free.toLocaleString("en-US")} that the free plan has.`)
    return false
  } finally { await it.ends() }
}
const quiet = async (what: string, ...lay: string[]) => { if (!(await sleeps(false, what, lay))) await sleeps(true, what, lay) }
const LONG_AGO = "'2026-01-01T00:00:00.000000Z'", left = (n: number, does: string, due = LONG_AGO, trouble = "NULL") => `INSERT INTO job (uid, does, input, due, trouble) VALUES ('0a0b0c0d-0000-4000-8fff-${`${n}`.padStart(12, "0")}', '${does}', '', ${due}, ${trouble})`
await Promise.all([
  quiet("with a window open"),
  quiet("after a night with every round there is, with one that no release knows and one that may not leave",
    `UPDATE job SET due = ${LONG_AGO} WHERE every IS NOT NULL`, left(1, "no.such.thing"), left(2, "logos.fetch"), left(3, "sort.names")),
  quiet("while one is in hand that others wait for",
    left(4, "sort.names", "strftime('%Y-%m-%dT%H:%M:%S.000000Z', 'now', '+3 minutes')", "'It has not come to an end.'"), left(5, "sort.names")),
])
