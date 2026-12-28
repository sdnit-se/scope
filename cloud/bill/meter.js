// The company as Cloudflare runs it, with a meter on it: what each operation, job and question costs, in what Cloudflare bills by. It stands where `main.js` does, for
// the trials alone, and that is called `real.js` then. `GET /bill` gives what has been counted, `DELETE /bill` begins anew, and `POST /bill` has the database do
// something that is not counted, as when a company of true size is laid into it. It says too how long each held the object, for on a machine of ours the clock goes on meanwhile.
import door from "./door.js"
import * as real from "./real.js"

const none = () => ({ calls: 0, read: 0, written: 0, asked: 0, ms: 0, longest: 0, largest: 0, questions: {} })
let bill = {}, files = { a: 0, b: 0 }, logged = 0, requests = 0, begun = 0, memory = 0, programs = 0

/** What a line of the log says that was done. The program says it when it ends a call or a job, whichever it was. */
let said = []
let readers = { calls: 0, active: 0, peak: 0, bytes: 0, growth: 0 }
for (const how of ["log", "warn", "error"]) {
  const real = console[how]
  console[how] = (...all) => {
    const text = all.join(" ")
    logged += text.length
    if (text[0] === "{") try { const { msg, message, fields, ...more } = JSON.parse(text), of = { ...more, ...fields }; if (["done", "job"].includes(msg ?? message)) said.push((msg ?? message) === "job" ? `job ${of.does}` : of.what); if (msg === "ran") programs++ } catch {}
    real(...all)
  }
}

/** R2 counts what writes and lists as one class, and what reads as another. */
const slow = {}
const poured = (bucket, trial) => bucket && new Proxy(bucket, { get: (it, name) => (...all) => {
  if (["put", "list", "createMultipartUpload"].includes(name)) files.a++
  else if (["get", "head"].includes(name)) files.b++
  // The next that is written fails, or arrives when nobody waits for it any more.
  if (name === "put" && slow.puts?.length) {
    const how = slow.puts.shift()
    return how === "fails" ? Promise.reject(new Error("the trial lets it fail")) : scheduler.wait(how).then(() => it.put(...all))
  }
  if (name === "get" && trial?.stall) {
    const where = trial.stall
    trial.stall = undefined
    if (where === "body") return { body: new ReadableStream({ start(c) { c.enqueue(Uint8Array.of(65)) } }) }
    return scheduler.wait(30_000).then(() => null)
  }
  return it[name](...all)
} })

export class Company extends real.Company {
  constructor(ctx, env) {
    const trial = {}
    super(ctx, { ...env, FILES: poured(env.FILES, trial), COPIES: poured(env.COPIES) })
    this.trial = trial
    begun++
    // WASM linear memory grows in pages and never shrinks. Its final size is its high-water mark.
    let reader, start
    Object.defineProperty(this, "reader", { get: () => reader, set: (next) => {
      if (next) {
        start = next.program.door.memory.buffer.byteLength
        readers.calls++
        readers.peak = Math.max(readers.peak, ++readers.active)
      } else {
        const bytes = reader.program.door.memory.buffer.byteLength
        readers.bytes = Math.max(readers.bytes, bytes)
        readers.growth = Math.max(readers.growth, bytes - start)
        readers.active--
      }
      reader = next
    } })
    const { storage } = ctx, { sql } = storage, of = (all, more) => new Proxy(all, { get: (it, name) => name in more ? more[name] : typeof it[name] === "function" ? it[name].bind(it) : it[name] })
    const exec = (text, ...values) => { const cursor = sql.exec(text, ...values); this.open?.push([text, cursor]); return cursor }
    // Cloudflare takes an alarm that is set for a row written.
    const setAlarm = (...all) => { const set = ["the alarm is set", { rowsRead: 0, rowsWritten: 1 }]; this.open ? this.open.push(set) : entered("the alarm", [set]); return storage.setAlarm(...all) }
    this.sql = sql
    // Lets the program break off by itself, as it does when it has a fault or no memory left: `times` times in an errand whose text `says` that.
    let scope
    Object.defineProperty(this, "scope", { get: () => scope, set: (it) => {
      scope = it
      const call = it?.call.bind(it)
      if (it) it.call = (errand) => { if (this.breaks?.times > 0 && new TextDecoder().decode(errand).match(this.breaks.says)) { this.breaks.times--; throw new Error("the trial lets it break off") } return call(errand) }
    } })
    this.ctx = of(ctx, { storage: of(storage, { sql: of(sql, { exec }), setAlarm }) })
  }
  /** One transaction, which nothing else can come between. Whoever has to begin again pays for both times. */
  whole(kind, body, knows) {
    if (this.open) return super.whole(kind, body, knows)
    this.open = []; said = []
    const since = performance.now()
    let answer
    try { return (answer = super.whole(kind, body, knows)) } finally {
      const path = kind === 0 ? new TextDecoder().decode(body.subarray(4, 300)).split(" ")[1]?.split("?")[0].replace(/[0-9a-f-]{36}/g, "…") : undefined
      entered(called(this).startsWith("put-back-") ? "a copy is put back" : said[0] ?? path ?? ["", "the alarm", "", "back from outside", "broke off outside", "a command", "", "it begins"][kind] ?? "", this.open, performance.now() - since, Math.max(body.length, answer?.length ?? 0))
      memory = this.scope?.door.memory.buffer.byteLength ?? memory
      this.open = undefined
    }
  }
  // Simulate losing the answer after a file transfer committed.
  lose(step) { this.loseNext = step }
  stall(where) { this.trial.stall = where }
  /** What becomes of the next that are written to R2: `fails`, or so many milliseconds late. */
  puts(how) { slow.puts = how }
  waitingForFiles() { return { reading: !!this.reader, queued: this.waiting ?? 0 } }
  async fetch(request) {
    requests++
    const answer = await super.fetch(request)
    if (this.loseNext && new URL(request.url).pathname.startsWith("/file/")) {
      const step = request.method === "GET" ? "download" : request.headers.has("x-scope-takes") ? "finish" : "begin"
      if (this.loseNext === step) {
        this.loseNext = undefined
        throw new Error("The trial lost the answer")
      }
    }
    return answer
  }
  async alarm(...all) { requests++; return super.alarm(...all) }
  async commanded(...all) { requests++; return super.commanded(...all) }
  /** Not through the meter. Whoever asks for rows gets them. */
  laid(texts) { return this.ctx.storage.transactionSync(() => texts.map((text) => this.sql.exec(text).toArray())) }
  broken(breaks) { this.breaks = breaks }
  /** As after a sleep: the next errand gets a program that knows nothing yet. */
  sleeps() { this.scope = undefined; return [] }
  /** What one question costs, and how SQLite goes about it. */
  tried(texts) {
    return texts.map((text) => {
      const plan = this.sql.exec(`EXPLAIN QUERY PLAN ${text}`).toArray().map((one) => one.detail), cursor = this.sql.exec(text), rows = cursor.toArray().length
      return { rows, read: cursor.rowsRead, written: cursor.rowsWritten, plan }
    })
  }
}

const called = (it) => it.ctx.id.name ?? ""

/** Writes down under a name what was asked for it. */
const entered = (name, open, ms = 0, bytes = 0) => {
  const one = bill[name] ??= none()
  one.calls++; one.ms += ms; one.longest = Math.max(one.longest, ms); one.largest = Math.max(one.largest, bytes)
  for (const [text, cursor] of open) {
    const its = one.questions[text] ??= { times: 0, read: 0, written: 0 }
    one.asked++; its.times++
    one.read += cursor.rowsRead; its.read += cursor.rowsRead
    one.written += cursor.rowsWritten; its.written += cursor.rowsWritten
  }
}

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/bill") {
      const now = { bill, files, logged, requests, begun, memory, programs, readers }
      if (request.method === "POST") try { return Response.json(await ctx.exports.Company.getByName(env.OBJECT)[new URL(request.url).search.slice(1) || "laid"](await request.json()) ?? null) } catch (e) { return Response.json({ why: `${e}` }, { status: 500 }) }
      if (request.method === "DELETE") { bill = {}; files = { a: 0, b: 0 }; logged = requests = begun = programs = 0; readers = { calls: 0, active: 0, peak: 0, bytes: 0, growth: 0 } }
      return Response.json(now)
    }
    // A whole day is asked within some seconds here, by one address.
    return door.fetch(request, { ...env, EACH: undefined, STRANGERS: undefined, FILES: poured(env.FILES), COPIES: poured(env.COPIES) }, ctx)
  },
}
