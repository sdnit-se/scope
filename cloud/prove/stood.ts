// All of Scope in Cloudflare's own runtime with everything set up for mail, beside a pretended Resend and Amazon that know what they were asked and live
// on when it dies. For the proofs that stand beside this.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { office, type Office } from "../bill/started.ts"

export type Who = Record<string, string>
export type Step = { do: string; with: unknown }
export const INFO = "info@scope.example.test", AMAZON = "POST email.eu-north-1.amazonaws.com"

export const until = async (holds: () => Promise<unknown>, seconds: number, every = 50) => {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await Bun.sleep(every)) if (await holds()) return true
  return false
}
/** Says what holds and what does not, and how much did not. */
export const holding = () => {
  const it = { failed: 0, is: (what: string, holds: unknown, more: unknown = "") => { if (!holds) it.failed++; console.log(holds ? "ok  " : "FAIL", what, holds ? "" : JSON.stringify(more)) } }
  return it
}

export const stood = async (program: string, stand: string) => {
  const dir = mkdtempSync(`${tmpdir()}/letters-`), keeps = `${dir}/kept`, port = 20_000 + Math.floor(Math.random() * 9_000), at = `http://127.0.0.1:${port}`

  // ── The world outside ──

  const world = JSON.parse(readFileSync(`${import.meta.dir}/../../stand/world.json`, "utf8"))
  world.resend.tells = `${at}/webhooks/messaging/resend`
  writeFileSync(`${dir}/world.json`, JSON.stringify(world))
  const outside = Bun.spawn([stand, `${dir}/world.json`], { stdout: "pipe", stderr: "inherit" })
  const first = await outside.stdout.getReader().read(), doors = JSON.parse(new TextDecoder().decode(first.value))
  const tell = async (what: string, body?: unknown, method = body === undefined ? "GET" : "POST"): Promise<any> => {
    const got = await fetch(`${doors.control}/${what}`, { method, body: body === undefined ? undefined : JSON.stringify(body) })
    if (!got.ok) throw new Error(`${what}: ${await got.text()}`)
    return got.json()
  }

  // ── Scope, which may die ──

  const settings = { SCOPE_OUTSIDE: doors.http }
  let office_now: Office = await office(program, { port, keeps, settings }), deaths = 0
  const dies = async () => {
    deaths++
    const all = Bun.spawnSync(["pgrep", "-f", "workerd"]).stdout.toString().trim().split("\n")
    const mine = all.filter((pid) => { try { return readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1]!.split(" ")[1] === `${process.pid}` } catch { return false } })
    if (!mine.length) throw new Error("there is no runtime to end")
    for (const pid of mine) process.kill(Number(pid), "SIGKILL")
    await Promise.race([office_now.ends().catch(() => {}), Bun.sleep(2_000)])
    office_now = await office(program, { port, keeps, settings })
  }
  /** Asks as somebody who does not give up: the same call with the same id, until there is an answer. */
  const does = async (who: Who, step: Step, id: string = crypto.randomUUID()): Promise<any> => {
    for (let tries = 0; ; tries++) {
      try {
        const got = await fetch(`${at}/do`, { method: "POST", headers: { ...who, origin: at, "content-type": "application/json" }, body: JSON.stringify({ id, steps: [step] }), signal: AbortSignal.timeout(20_000) })
        const said: any = await got.json()
        if (got.ok) return said.answers[0]
        if (got.status !== 503) throw Object.assign(new Error(`${step.do}: ${JSON.stringify(said)}`), { said })
      } catch (e: any) { if (e.said || tries > 200) throw e }
      await Bun.sleep(100)
    }
  }
  const find = async (who: Who, kind: string, more: object = {}) => (await does(who, { do: "find", with: { kind, limit: 1000, ...more } })).rows as any[]

  await office_now.ask("/graphql")
  const key = async (role: string) => ({ authorization: `Bearer ${await office_now.command("key", "proof", role)}` })
  const owner = await key("owner"), member = crypto.randomUUID(), names = await find(owner, "setting", { fields: ["name"] })
  const change = (changes: unknown[], who: Who = owner) => does(who, { do: "change", with: { changes } })
  const fill = (name: string, set: object) => {
    const one = names.find((one) => one.name === name)
    if (!one) throw new Error(`There is no setting ${name}.`)
    return { kind: "setting", id: one.id, set }
  }
  await change([
    fill("mail", { value: "https://AKIAEXAMPLEQUEUE@email.eu-north-1.amazonaws.com", secret: "queue-secret" }), fill("mail.from", { value: "crm@scope.example.test" }),
    fill("mail.senders", { value: [`Info <${INFO}>`, "Åsa på Scope <hello@scope.example.test>", "scope.example.test"] }), fill("mail.set", { value: "letters" }), fill("mail.pause", { value: 0.02 }),
    fill("reports.word", { secret: "a-word-for-amazon-alone" }), fill("resend", { value: "stand", secret: "re_example" }), fill("delivery.key", { value: "stand", secret: "whsec_c2VjcmV0" }),
    { kind: "mailbox", id: crypto.randomUUID(), make: true, set: { name: "Info", address: INFO, forwards_to: "scope-0123456789abcdefghijklmnop@in.example.test" } },
    { kind: "member", id: member, make: true, set: { given: "Sven", family: "Säljare", email: "seller@scope.example.test" } }, { kind: "holds", id: crypto.randomUUID(), make: true, set: { member, role: "seller" } },
  ])
  const sven: Who = { cookie: `twenty-session=${await office_now.command("in", "seller@scope.example.test")}` }

  return {
    at, tell, dies, does, find, change, fill, key, owner, sven, deaths: () => deaths, now: () => office_now,
    /** The letters that Amazon has taken, by the id that Scope gives each. */
    taken: async () => {
      const all = new Map<string, any[]>()
      for (const one of await tell("letters")) { const id = one.raw.match(/^Message-ID: <([0-9a-f-]{36})@/m)![1]; all.set(id, [...(all.get(id) ?? []), one]) }
      return all
    },
    letters: async () => new Map<string, any>((await find(owner, "letter", { fields: ["state", "said", "known_as", "sent_at", "subject"] })).map((one) => [one.id, one])),
    /** A mail from customer `i` with a file, which may be in base64 already. */
    comes: (i: number, file: string, as_it_is = true) => tell("resend/arrive", {
      to: ["scope-0123456789abcdefghijklmnop@in.example.test"],
      raw: [`From: Kund ${i} <kund${i}@kund.example.test>`, `To: ${INFO}`, `Subject: Fråga ${i}`, `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`, `Message-ID: <question-${i}@kund.example.test>`, "MIME-Version: 1.0",
        'Content-Type: multipart/mixed; boundary="b"', "", "--b", "Content-Type: text/plain; charset=utf-8", "", `Hej, det är ${i}.`, "--b", "Content-Type: application/pdf", `Content-Transfer-Encoding: ${as_it_is ? "8bit" : "base64"}`,
        `Content-Disposition: attachment; filename="${i}.pdf"`, "", file, "--b--", ""].join("\r\n"),
    }),
    ends: async () => { await Promise.race([office_now.ends().catch(() => {}), Bun.sleep(3_000)]); outside.kill(); rmSync(dir, { recursive: true, force: true }) },
    /** What the log says beside all that went as it should. */
    log: () => office_now.log().split("\n").filter((line) => !/"outcome":"ok"|200 OK|bringing|works out/.test(line)).slice(-30).join("\n"),
  }
}
