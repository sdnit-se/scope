// node cloud/ready.mjs PROGRAM.wasm: starts a program that has just been built, lets it make ready what it needs whoever will ask, and writes its
// memory back into the file. So every instance is born with that, and nobody waits for it when an object wakes. It is given no database, no setting
// and no secret, and whatever it asks for but its log ends this.
import { readFileSync, writeFileSync } from "node:fs"

const file = process.argv[2], wasm = readFileSync(file), PAGE = 65536, READY = 6
const program = new WebAssembly.Module(wasm), env = {}
if (WebAssembly.Module.customSections(program, "ready").length) throw Error(`${file} has been made ready already`)
let box = 0n, door
const text = (from, length) => new TextDecoder().decode(new Uint8Array(door.memory.buffer, from, length))
for (const { name } of WebAssembly.Module.imports(program)) env[name] = () => { throw Error(`it asked for ${name}, which is not there when it is built`) }
// Whoever looks for a setting finds that nothing is set.
env.rim_setting = () => -1
Object.assign(env, { rim_kept: () => 0n, rim_keep: (number) => { box = number }, rim_answer: () => {}, rim_log: (_, from, length) => console.log(text(from, length)), rim_hmac: () => {} })
door = new WebAssembly.Instance(program, { env }).exports
door.__wasm_call_ctors()
const errand = Uint8Array.of(READY, 0, 0, 0, 0), from = door.blood_alloc(errand.length, 16) >>> 0
new Uint8Array(door.memory.buffer).set(errand, from); door.scope_call(from, errand.length); door.blood_free(from, errand.length)
if (!box) throw Error("the program kept nothing")

const number = (n) => { const out = []; do { out.push(n % 128 | (n > 127 ? 128 : 0)); n = Math.floor(n / 128) } while (n); return Buffer.from(out) }
// The same for one that is read as signed.
const signed = (n) => { const out = []; for (;;) { const seven = n & 127; n >>= 7; if (n === 0 && !(seven & 64) || n === -1 && seven & 64) { out.push(seven); return Buffer.from(out) } out.push(seven | 128) } }
const read = (at) => { let n = 0, by = 1, b; do { b = wasm[at++]; n += (b & 127) * by; by *= 128 } while (b & 128); return [n, at] }
const part = (kind, ...all) => { const whole = Buffer.concat(all); return Buffer.concat([Buffer.from([kind]), number(whole.length), whole]) }

// Everything in its memory that is not empty. A gap of a few empty bytes costs less than one more piece.
const memory = Buffer.from(door.memory.buffer), pieces = []
for (let at = 0; at < memory.length;) {
  while (at < memory.length && memory[at] === 0) at++
  if (at === memory.length) break
  let end = at, empty = 0
  while (end + empty < memory.length && empty < 16) if (memory[end + empty] === 0) empty++; else { end += empty + 1; empty = 0 }
  pieces.push(Buffer.concat([Buffer.from([0, 0x41]), signed(at), Buffer.from([0x0b]), number(end - at), memory.subarray(at, end)])); at = end
}
const CUSTOM = 0, MEMORY = 5, DATA = 11, kept = Buffer.alloc(8), parts = [wasm.subarray(0, 8)]
kept.writeBigInt64LE(box)
for (let at = 8; at < wasm.length;) {
  const kind = wasm[at], [length, begins] = read(at + 1), ends = begins + length
  if (kind === MEMORY) { const [, least] = read(begins + 2); parts.push(part(MEMORY, wasm.subarray(begins, begins + 2), number(memory.length / PAGE), wasm.subarray(least, ends))) }
  else if (kind === DATA) parts.push(part(DATA, number(pieces.length), ...pieces))
  // Where there is a count of the pieces it stands before the code.
  else if (kind === 12) parts.push(part(12, number(pieces.length)))
  else parts.push(wasm.subarray(at, ends))
  at = ends
}
parts.push(part(CUSTOM, number(5), Buffer.from("ready"), kept))
const made = Buffer.concat(parts); new WebAssembly.Module(made); writeFileSync(file, made)
console.log(`${file}: ${(wasm.length / 1e6).toFixed(2)} MB, and ${(made.length / 1e6).toFixed(2)} with what it has made ready in ${(memory.length / 1e6).toFixed(1)} MB of memory`)
