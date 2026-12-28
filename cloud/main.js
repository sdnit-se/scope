// What Cloudflare runs: the Worker that everybody meets, and the object that is the company.
import * as rim from "./rim.js"
export { default } from "./door.js"

const MINUTE = 60_000, ELSEWHERE = "elsewhere"
/** So often it may be woken within an hour. No work of ours comes near that, but something that stays due and that nobody can do would wake it many times a second. */
const OFTEN = 3_000

export class Company extends rim.Company {
  /** Which version the object is of, since it takes up a new one a moment after the Worker does, and in which city it stands. It writes nothing. */
  async stands() {
    this.place ??= (await (await fetch("https://www.cloudflare.com/cdn-cgi/trace")).text().catch(() => "")).match(/^colo=(.*)$/m)?.[1] ?? ""
    return { object: this.env.REVISION, place: this.place }
  }

  /** Has everything be as it was at that moment, or at a mark that this gave, from when the object begins anew. Gives the mark that leads back. */
  async backTo(when) {
    const { storage } = this.ctx
    return storage.onNextSessionRestoreBookmark(/^\d{4}-/.test(when) ? await storage.getBookmarkForTime(new Date(when)) : when)
  }
  anew() { this.ctx.abort("it begins anew") }

  /** Ends an object that a copy was tried in, or one that a trial has left. Of a company nothing goes away like this. */
  async emptied() {
    const { id: { name } } = this.ctx
    if (!name.startsWith("put-back-") && !(this.env.GATE && name !== this.env.OBJECT)) throw new Error("This is no object for trials.")
    this.scope = this.due = undefined
    await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll()
  }

  /**
   * The program is woken, and it says itself when it wants to be woken next. Cloudflare gives an alarm up for good when it has thrown seven times, and lets only one be at
   * work at a time. So this never throws, and it does not wait for what goes on outside: a night with the bookkeeping would hold up every letter. The object stays awake for
   * as long as that takes. Should it go away meanwhile, somebody comes again within a minute.
   */
  async alarm() {
    const { id: { name } } = this.ctx, again = Date.now() + MINUTE
    // One that was the company until a copy took its place does nothing any more, or every letter would go twice.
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

  /**
   * For half a minute after another object has become the company, the door of the version before still sends some people to this one, and whatever they wrote here would be
   * lost. So it hangs up, and they are asked to come again.
   */
  met() { const { id: { name } } = this.ctx, { OBJECT } = this.env; if (OBJECT && name && name !== OBJECT && !name.startsWith("put-back-")) throw new Error(ELSEWHERE) }

  once(mark, until) {
    const { kv } = this.ctx.storage, used = (kv.get("hands") ?? []).filter(([, end]) => end > Date.now())
    if (used.some(([one]) => one === mark)) return false
    kv.put("hands", [...used, [mark, until]])
    return true
  }

  /** `itself` when it is this very object that is meant, whether it is the company or not yet. */
  commanded(words, comes, itself) { if (!itself) this.met(); return super.commanded(words, comes) }

  /** An object that has no alarm at all, such as one that was put back from a copy, asks the program at once when the next one shall be. */
  async fetch(request) {
    this.met()
    if (!this.minded) {
      this.minded = true
      if ((await this.ctx.storage.getAlarm()) === null) this.wakes(Date.now())
    }
    return super.fetch(request)
  }
}
