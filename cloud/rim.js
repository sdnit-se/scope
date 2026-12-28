// The rim of JavaScript that Cloudflare needs around the program. It carries bytes, begins and ends transactions, and decides nothing.
import { DurableObject } from "cloudflare:workers"
import { Buffer } from "node:buffer"
import * as node from "node:crypto"
import { near } from "./near.js"
import program from "scope.wasm"

const reads = new TextDecoder(), writes = new TextEncoder()
const NOTHING = -1, REFUSED = -2
const NULL = 0, WHOLE = 1, REAL = 2, TEXT = 3, BYTES = 4
const ASKED = 0, WOKEN = 1, OUTSIDE = 2, BACK = 3, BROKE_OFF = 4, COMMANDED = 5, BEGUN = 7, KNOWS = 8
/** So long, in milliseconds, others wait for whoever has the object alone, and no longer: a copy is made anew tomorrow, and people work now. */
const MOST_ALONE = 60_000
// Each call that reads or writes a file moves at most one 1 MiB part to or from the local bucket. A slow part must
// not keep the company's only reader, nor leave an unlimited number of callers waiting.
const MOST_READING = 5_000, WAITING_READERS = 12
class ReadersBusy extends Error {}
const STAYS = 0, AGAIN = 2, GOES_OUTSIDE = 3, ALONE = 4, GOES_ON = 5, READING = 6
const none = new Uint8Array()
const BROKEN = { code: "broken", sentence: "Something went wrong on the server. It has been logged." }
// What the program had made ready when it was built, as `ready.mjs` left it: the number of the box that it lies in.
const [born] = WebAssembly.Module.customSections(program, "ready")
const BOX = born ? new DataView(born).getBigInt64(0, true) : 0n
// An instance never gives memory back, so one that has grown beyond this is let go when its errand has ended.
const LARGE = 32 * 1024 * 1024

// One instance of the program. `sql` is the database it may ask, if any, and `from` the object that it works for outside.
class Program {
  constructor(sql, settings, from) {
    // What waits to be taken, and what the errand wants done when it has ended well.
    const left = []
    const at = (from, length) => new Uint8Array(this.door.memory.buffer, from, length)
    const text = (from, length) => reads.decode(at(from, length))
    const give = (bytes, to, room) => { if (bytes.length <= room) at(to, room).set(bytes); else left.push([bytes.slice()]); return bytes.length }
    const refused = (e) => { left.push([writes.encode(e.message)]); return REFUSED }
    const asked = (t, tn, v, vn) => {
      if (!sql) throw Error("There is no database outside.")
      return sql.exec(text(t, tn), ...values(at(v, vn)))
    }
    const env = {
      rim_text: (t, tn, v, vn, to, room) => {
        try {
          const row = asked(t, tn, v, vn).raw().toArray()[0]
          if (row === undefined || row[0] === null) return NOTHING
          const said = `${row[0]}`, size = Buffer.byteLength(said)
          if (size <= room) writes.encodeInto(said, at(to, room)); else left.push([said])
          return size
        } catch (e) { return refused(e) }
      },
      rim_rows: (t, tn, v, vn, to, room) => { try { return give(packed(asked(t, tn, v, vn)), to, room) } catch (e) { return refused(e) } },
      rim_size: () => sql?.databaseSize ?? 0,
      rim_left: () => left[0].reduce((sum, part) => sum + Buffer.byteLength(part), 0),
      rim_take: (to, room) => {
        let into = at(to, room)
        for (const part of left.shift()) if (typeof part === "string") writes.encodeInto(part, into); else { into.set(part); into = into.subarray(part.length) }
      },
      rim_answer: (from, length) => { this.answer = at(from, length).slice() },
      rim_now: () => Date.now(),
      rim_random: (to, length) => { crypto.getRandomValues(at(to, length)) },
      rim_log: (level, from, length) => { console[level > 3 ? "error" : level > 2 ? "warn" : "log"](text(from, length)) },
      rim_digest: (sha256, d, dn, to, room) => { at(to, room).set(node.createHash(sha256 ? "sha256" : "sha1").update(at(d, dn)).digest()) },
      rim_hmac: (sha256, k, kn, d, dn, to, room) => { at(to, room).set(node.createHmac(sha256 ? "sha256" : "sha1", at(k, kn)).update(at(d, dn)).digest()) },
      rim_seal: (k, kn, n, nn, a, an, d, dn, to, room) => {
        const seals = node.createCipheriv("aes-256-gcm", at(k, kn), at(n, nn)).setAAD(at(a, an)), out = at(to, room)
        out.set(seals.update(at(d, dn))); seals.final(); out.set(seals.getAuthTag(), dn)
      },
      rim_unseal: (k, kn, n, nn, a, an, d, dn, to, room) => {
        const opens = node.createDecipheriv("aes-256-gcm", at(k, kn), at(n, nn)).setAAD(at(a, an)).setAuthTag(at(d + dn - 16, 16))
        try { at(to, room).set(opens.update(at(d, dn - 16))); opens.final(); return 0 } catch { return NOTHING }
      },
      rim_same: (a, an, b, bn) => (an === bn && node.timingSafeEqual(at(a, an), at(b, bn)) ? 1 : 0),
      rim_alarm: (moment) => { this.alarm = moment },
      rim_kept: () => this.kept ?? BOX,
      rim_keep: (box) => { this.kept = box },
      rim_setting: (n, nn, to, room) => { const said = settings[text(n, nn)]; return typeof said === "string" ? give(writes.encode(said), to, room) : NOTHING },
      rim_tell: (from, length) => { this.tells.push(text(from, length)) },
      rim_hang_up: () => { this.hangsUp = true },
      rim_web: new WebAssembly.Suspending(async (q, qn, b, bn, to, room) => {
        const given = at(q, qn).slice(), look = new DataView(given.buffer)
        const [first, ...lines] = reads.decode(given.subarray(8)).trimEnd().split("\n"), [method, url] = first.split(" ")
        try {
          const headers = lines.map((line) => line.split(/: (.*)/s, 2)), body = bn ? at(b, bn).slice() : undefined
          const timeout = look.getUint32(0, true) * 1000, most = look.getUint32(4, true)
          const web = /^https?:/.test(url)
          const pending = web ? fetch(url, { method, headers, body, redirect: "manual", signal: AbortSignal.timeout(timeout) }) : near(from, method, url, headers, body)
          // Nobody can call back what is being written. Until it has ended its place is given to nobody else.
          if (from.reading && method === "PUT") from.late = pending.then(() => {}, () => {}).then(() => { from.late = undefined })
          const [got, parts] = from.reading ? await readPart(pending, most, timeout, from.signal)
            : await pending.then(async response => [response, await whole(response, most)])
          const length = give(joined(got.status, parts ? 1 : 0, lined(got.headers)), to, room)
          left.push(parts ?? [])
          return length
        } catch (e) { return refused(e) }
      }),
      rim_rest: new WebAssembly.Suspending((milliseconds) => scheduler.wait(milliseconds)),
    }
    this.door = new WebAssembly.Instance(program, { env }).exports
    if (!born) this.door.__wasm_call_ctors()
  }

  call(errand) {
    const from = this.lend(errand)
    this.door.scope_call(from, errand.length)
    this.door.blood_free(from, errand.length)
    return this.answer
  }

  // The same where the program may wait. It stands still in the middle then, so it needs an instance for itself.
  async wait(errand) { await WebAssembly.promising(this.door.scope_call)(this.lend(errand), errand.length); return this.answer }

  // Lays the errand into the program's memory and says where.
  lend(errand) {
    this.tells = []; this.hangsUp = false; this.alarm = this.answer = undefined
    const from = this.door.blood_alloc(errand.length, 16) >>> 0
    new Uint8Array(this.door.memory.buffer).set(errand, from)
    return from
  }
}

function values(bytes) {
  const look = new DataView(bytes.buffer, bytes.byteOffset, bytes.length), all = []
  for (let i = 0; i < bytes.length;) {
    const kind = bytes[i++]
    if (kind === NULL) all.push(null)
    else if (kind === WHOLE || kind === REAL) { all.push(look.getFloat64(i, true)); i += 8 }
    else {
      const from = i + 4; i = from + look.getUint32(i, true)
      all.push(kind === TEXT ? reads.decode(bytes.subarray(from, i)) : bytes.slice(from, i))
    }
  }
  return all
}

// Rows as `unpacked` in rim.blood reads them. The room is kept for the next time.
let room = new Uint8Array(65536), look = new DataView(room.buffer)
function packed(cursor) {
  let i = 8, n = 0
  const more = (size) => {
    if (i + size <= room.length) return
    const larger = new Uint8Array(Math.max(room.length * 2, i + size))
    larger.set(room); room = larger; look = new DataView(room.buffer)
  }
  const put = (text) => {
    const size = text.length, from = i
    more(4 + size * 3); i += 4
    // Most are short and plain, and for those a call to the encoder costs more than all the rest.
    if (size < 64) for (let n = 0, c; n < size && (c = text.charCodeAt(n)) < 128; n++) room[i++] = c
    if (i - from - 4 < size) i = from + 4 + writes.encodeInto(text, room.subarray(from + 4)).written
    look.setUint32(from, i - from - 4, true)
  }
  for (const name of cursor.columnNames) put(name)
  for (const row of cursor.raw()) {
    n++
    for (const one of row) {
      more(13)
      if (one === null) room[i++] = NULL
      else if (typeof one === "number") { room[i++] = Number.isSafeInteger(one) ? WHOLE : REAL; look.setFloat64(i, one, true); i += 8 }
      else if (typeof one === "string") { room[i++] = TEXT; put(one) }
      else { room[i++] = BYTES; look.setUint32(i, one.byteLength, true); more(4 + one.byteLength); room.set(new Uint8Array(one), i += 4); i += one.byteLength }
    }
  }
  look.setUint32(0, cursor.columnNames.length, true); look.setUint32(4, n, true)
  return room.subarray(0, i)
}

// Bytes and lengths behind each other. A number stands as four bytes.
function joined(...parts) {
  const all = parts.map((one) => typeof one === "number" ? new Uint8Array(Uint32Array.of(one).buffer) : one)
  const out = new Uint8Array(all.reduce((sum, one) => sum + one.length, 0))
  let i = 0
  for (const one of all) { out.set(one, i); i += one.length }
  return out
}

// A bucket GET takes no signal. Stop waiting for the headers as well as for the stream.
// If the headers come later the body is discarded without resuming the program.
async function readPart(pending, most, timeout, caller) {
  const clock = AbortSignal.timeout(Math.min(timeout, MOST_READING))
  const signal = caller ? AbortSignal.any([clock, caller]) : clock
  let reader
  const stop = () => { reader?.cancel().catch(() => {}) }
  signal.addEventListener("abort", stop, { once: true })
  try {
    const read = pending.then(async got => {
      if (signal.aborted || Number(got.headers.get("content-length")) > most) {
        got.body?.cancel().catch(() => {})
        signal.throwIfAborted()
        return [got, undefined]
      }
      reader = got.body?.getReader()
      const parts = []
      let size = 0
      while (reader) {
        const { done, value } = await reader.read()
        signal.throwIfAborted()
        if (done) break
        if ((size += value.length) > most) { stop(); return [got, undefined] }
        parts.push(value)
      }
      return [got, parts]
    })
    return await until(read, signal)
  } finally { signal.removeEventListener("abort", stop) }
}

async function until(promise, signal) {
  signal.throwIfAborted()
  let abort
  const gone = new Promise((_, no) => { abort = () => no(signal.reason) })
  signal.addEventListener("abort", abort, { once: true })
  try { return await Promise.race([promise, gone]) }
  finally { signal.removeEventListener("abort", abort) }
}

// The body of an answer in the parts that it came in, or nothing when it is more than was asked for. Then nobody waits for the rest.
async function whole(got, most) {
  if (Number(got.headers.get("content-length")) > most) { await got.body?.cancel(); return undefined }
  const parts = []
  let size = 0
  for await (const part of got.body ?? []) { if ((size += part.length) > most) return undefined; parts.push(part) }
  return parts
}

const lined = (headers) => writes.encode([...headers].map(([name, value]) => `${name}: ${value}\n`).join(""))
const errand = (kind, body, knows) => joined(Uint8Array.of(kind | (knows ? KNOWS : 0)), knows?.length ?? 0, knows ?? none, body)

// The words that a window may hear, in the answer that lets it in, and what it hears of `what`: `heard_by` in host.blood.
const HEARS = "x-scope-hears"
const heardBy = (words, what) => { const may = (words ?? "").split(" "); return [...new Set(what.split(" ").filter((one) => may.includes(one.replace(/\.[^:]*/, ""))).map((one) => one.split(":")[0]))].join(" ") }

class Undone extends Error {}
class BrokeOff extends Error {}

export class Company extends DurableObject {
  // A window says now and then that it is there still, and that is answered without waking anybody.
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong")) }

  // One errand from beginning to end: a transaction, and when it wants something done outside, that and another transaction. One that has to be alone
  // keeps all others waiting until it wants something for which it has not, or has ended. `again` asks as whoever sent the errand, for a program that it has run outside.
  async done(kind, body, again, signal) {
    let ends, mine, job
    // Asked once each time that the object has woken. Somebody else may have been quicker while this waited for the answer.
    if (this.due === undefined) { const due = await this.ctx.storage.getAlarm(); this.due ??= due ?? 0 }
    // The object has just begun, so whatever was outside when it ended never comes back.
    if (!this.begun) { this.begun = true; this.whole(BEGUN, none) }
    try {
      for (;;) {
        while (this.alone && !ends) {
          const theirs = this.alone
          if (await Promise.race([theirs, scheduler.wait(MOST_ALONE).then(() => true)]) && this.alone === theirs) {
            this.alone = undefined
            console.error(JSON.stringify({ level: "error", msg: "somebody had the object alone for too long, and the others go on" }))
          }
        }
        // It took too long, and what it had read may be of another moment than what it would read now.
        if (ends && this.alone !== mine) { ends(); ends = undefined; kind = BROKE_OFF; body = joined(job.length, job) }
        let answer
        try { answer = this.whole(kind, body) } catch (e) {
          // When it breaks off halfway through something, it is told so once, writes that down, and nothing waits for what will not end.
          if (!(e instanceof BrokeOff) || !job || kind === BROKE_OFF) throw e
          kind = BROKE_OFF; body = joined(job.length, job)
          continue
        }
        if (![GOES_OUTSIDE, ALONE, GOES_ON, READING].includes(answer[0])) return answer
        if (answer[0] === ALONE) this.alone ??= mine = new Promise((go) => { ends = () => go(false) })
        // What it wants done outside without being alone, nobody has to wait for: the files of a copy take half an hour when it is the first.
        else if (answer[0] === GOES_OUTSIDE && ends) { this.alone = undefined; ends(); ends = undefined }
        job = answer.subarray(7)
        if (answer[0] === GOES_ON) { kind = BACK; body = joined(job.length, job); continue }
        // Wait before allocating the outside instance, including when a program asks for several files together.
        // Ordinary calls still have the database. A failed read releases the next reader too.
        const reading = answer[0] === READING, sent = job
        // Whoever is turned away may have kept a place for what they were to write. The program is told that nothing comes of it.
        const nothing = () => this.done(BROKE_OFF, joined(sent.length, sent)).catch(() => {})
        if (reading && this.reader) {
          this.waiting ??= 0
          if (this.waiting >= WAITING_READERS) { await nothing(); throw new ReadersBusy() }
          this.waiting++
          try {
            const clock = AbortSignal.timeout(MOST_READING * 2)
            const limit = signal ? AbortSignal.any([clock, signal]) : clock
            while (this.reader) await until(this.reader.done, limit)
          } catch { await nothing(); throw new ReadersBusy() }
          finally { this.waiting-- }
        }
        if (reading && signal?.aborted) { await nothing(); throw new ReadersBusy() }
        const from = { env: this.env, ctx: this.ctx, again, reading, signal }, other = new Program(undefined, this.env, from)
        let got = none, release
        if (reading) this.reader = { program: other, done: new Promise((go) => { release = go }) }
        try { got = (await other.wait(errand(OUTSIDE, job))).subarray(7); kind = BACK } catch (e) { broke(e, other); kind = BROKE_OFF }
        finally { if (reading) { this.reader = undefined; release() } }
        if (from.late) { this.ctx.waitUntil(from.late.then(nothing)); throw new ReadersBusy() }
        body = joined(job.length, job, got)
      }
    } finally { if (ends) { if (this.alone === mine) this.alone = undefined; ends() } }
  }

  // Sets the one alarm, or none with 0. Each that is set costs a row written, and the program says after nearly every errand when it wants to be woken, so the same moment is
  // not set again.
  wakes(moment) {
    if (moment === this.due) return
    this.due = moment
    moment ? this.ctx.storage.setAlarm(moment) : this.ctx.storage.deleteAlarm()
  }

  whole(kind, body, knows) {
    const { storage } = this.ctx, scope = this.scope ??= new Program(storage.sql, this.env)
    let answer
    try {
      storage.transactionSync(() => {
        try { answer = scope.call(errand(kind, body, knows)) } catch (e) { broke(e, scope); throw new BrokeOff() }
        if (![STAYS, GOES_OUTSIDE, ALONE, GOES_ON, READING].includes(answer[0])) throw new Undone()
      })
    } catch (e) {
      if (!(e instanceof Undone)) {
        // What broke off left its instance as it stood, so the next errand gets a new one.
        this.scope = undefined
        throw e
      }
      return answer[0] === AGAIN ? this.whole(kind, body, answer.subarray(7)) : answer
    } finally {
      if (scope.door.memory.buffer.byteLength > LARGE) this.scope = undefined
    }
    if (scope.alarm !== undefined) this.wakes(scope.alarm)
    // A window that has been told `bye` goes by itself. A line that is only closed here it would notice ten seconds later.
    for (const window of this.ctx.getWebSockets()) {
      // One that has been hung up on stands here until the other end says goodbye, which a telephone that fell asleep never does. Whoever sends to it breaks.
      if (window.readyState !== WebSocket.READY_STATE_OPEN) continue
      if (scope.hangsUp) { window.send("bye"); window.close(1012); continue }
      for (const what of scope.tells) { const heard = heardBy(window.deserializeAttachment(), what); if (heard) window.send(heard) }
    }
    return answer
  }

  async fetch(request) {
    const { pathname, search } = new URL(request.url), head = writes.encode(`${request.method} ${pathname}${search} HTTP/1.1\n${reads.decode(lined(request.headers))}`)
    // A call of a program is a call of whoever sent the program, with all that they came with. It is no request to the object, so it does not come by `fetch` of whatever stands around this.
    const came = new Headers(request.headers), again = (body) => Company.prototype.fetch.call(this, new Request(new URL("/do", request.url), { method: "POST", headers: came, body, signal: request.signal })).then((got) => got.text())
    came.delete("content-length")
    let answer
    try { answer = await this.done(ASKED, joined(head.length, head, new Uint8Array(await request.arrayBuffer())), again, request.signal) } catch (e) {
      if (e instanceof ReadersBusy) return Response.json({ code: "busy", sentence: "Files are busy, please try again in a few seconds." }, { status: 503, headers: { "retry-after": "5" } })
      // It would break off again, so nobody is to ask again, as the door does when the object itself has gone.
      if (e instanceof BrokeOff) return Response.json(BROKEN, { status: 500 })
      throw e
    }
    const look = new DataView(answer.buffer), status = look.getUint16(1, true), end = 7 + look.getUint32(3, true)
    const headers = reads.decode(answer.subarray(7, end)).split("\n").filter(Boolean).map((line) => line.split(/: (.*)/s, 2))
    if (status !== 101) return new Response([204, 304].includes(status) ? null : answer.subarray(end), { status, headers })
    const [theirs, ours] = Object.values(new WebSocketPair())
    // What it may hear stays with it, also while the object sleeps.
    ours.serializeAttachment(headers.find(([name]) => name === HEARS)?.[1] ?? "")
    this.ctx.acceptWebSocket(ours)
    if (answer.length > end) ours.send(reads.decode(answer.subarray(end)))
    return new Response(null, { status, headers: headers.filter(([name]) => name !== HEARS), webSocket: theirs })
  }

  async alarm() { await this.woken() }

  // Has the program do what is due. The alarm that called has gone by then, and another one may be set before the work begins.
  async woken(again = 0) { this.due = 0; this.wakes(again); await this.done(WOKEN, none) }

  // What `door.js` lets through for whoever has the word that Scope was put here with.
  async commanded(words, comes = "") {
    const named = writes.encode(words.join("\0")), answer = await this.done(COMMANDED, joined(named.length, named, writes.encode(comes))), look = new DataView(answer.buffer)
    return { status: look.getUint16(1, true), said: reads.decode(answer.subarray(7 + look.getUint32(3, true))) }
  }

  webSocketMessage() {}
  webSocketClose(window, code) { try { window.close(code) } catch {} }
}

function broke(e, { door }) {
  const [kind, place, name] = new Uint32Array(door.memory.buffer, door.__blood_last_trap_ptr() >>> 0, 3)
  console.error(JSON.stringify({ level: "error", msg: "the program broke off", why: `${e}`, trap: `kind ${kind} in function ${name} at ${place}`, stack: e.stack }))
}

export default { fetch: (request, env) => env.COMPANY.get(env.COMPANY.idFromName("company")).fetch(request) }
