import * as rim from "./rim.js"
export { default } from "./door.js"

const MINUTE = 60_000, ELSEWHERE = "elsewhere"
const OFTEN = 3_000

export class Company extends rim.Company {
  async stands() {
    this.place ??= (await (await fetch("https://www.cloudflare.com/cdn-cgi/trace")).text().catch(() => "")).match(/^colo=(.*)$/m)?.[1] ?? ""
    return { object: this.env.REVISION, place: this.place }
  }

  async backTo(when) {
    const { storage } = this.ctx
    return storage.onNextSessionRestoreBookmark(/^\d{4}-/.test(when) ? await storage.getBookmarkForTime(new Date(when)) : when)
  }
  anew() { this.ctx.abort("it begins anew") }

  async emptied() {
    const { id: { name } } = this.ctx
    if (!name.startsWith("put-back-") && !(this.env.GATE && name !== this.env.OBJECT)) throw new Error("This is no object for trials.")
    this.scope = this.due = undefined
    await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll()
  }

  async alarm() {
    const { id: { name } } = this.ctx, again = Date.now() + MINUTE
    if (name && name !== this.env.OBJECT) return
    if (this.env.HELD) return this.wakes(again)
    const hour = Math.floor(again / 60 / MINUTE)
    if (this.hour !== hour) { this.hour = hour; this.often = 0 }
    if (++this.often === OFTEN) console.error(JSON.stringify({ level: "error", msg: "it is woken all the time, so something is due that nobody does. From now on once a minute" }))
    this.woken(again)
      .then(() => { if (this.due === again) this.wakes(0) })
      .catch((e) => console.error(JSON.stringify({ level: "error", msg: "what was due broke off, and is tried again", why: `${e}` })))
  }

  wakes(moment) { super.wakes(moment && this.often >= OFTEN && moment < Date.now() + MINUTE / 2 ? Date.now() + MINUTE : moment) }

  met() { const { id: { name } } = this.ctx, { OBJECT } = this.env; if (OBJECT && name && name !== OBJECT && !name.startsWith("put-back-")) throw new Error(ELSEWHERE) }

  once(mark, until) {
    const { kv } = this.ctx.storage, used = (kv.get("hands") ?? []).filter(([, end]) => end > Date.now())
    if (used.some(([one]) => one === mark)) return false
    kv.put("hands", [...used, [mark, until]])
    return true
  }

  commanded(words, comes, itself) { if (!itself) this.met(); return super.commanded(words, comes) }

  async fetch(request) {
    this.met()
    if (!this.minded) {
      this.minded = true
      if ((await this.ctx.storage.getAlarm()) === null) this.wakes(Date.now())
    }
    return super.fetch(request)
  }
}
