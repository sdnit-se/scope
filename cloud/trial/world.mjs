// workerd with the trial in it, for whoever wants to ask it something.
import { spawn } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, readFileSync, copyFileSync, writeFileSync } from "node:fs"
import { request } from "node:http"
import { createServer } from "node:net"
import { tmpdir } from "node:os"
import { join } from "node:path"

const cloud = join(import.meta.dirname, "..")

export async function world(wasm = join(cloud, "scope.wasm"), flags = "") {
  const here = mkdtempSync(join(tmpdir(), "cloud-"))
  // It says when it makes a new instance and when it sets an alarm, which nobody else needs to know.
  copyFileSync(join(cloud, "near.js"), join(here, "near.js"))
  // A program may run for two seconds here and not for thirty, so that whoever tries that limit need not wait for it.
  writeFileSync(join(here, "run.js"), readFileSync(join(cloud, "run.js"), "utf8").replace("const SECONDS = 30,", "const SECONDS = 2,"))
  writeFileSync(join(here, "rim.js"), readFileSync(join(cloud, "rim.js"), "utf8").replace("this.door.__wasm_call_ctors()", "this.door.__wasm_call_ctors(); console.log('a new instance')").replace("this.ctx.storage.setAlarm(moment)", "(console.log('an alarm is set'), this.ctx.storage.setAlarm(moment))")
    // What only a trial asks of an object: a command, which comes by the door otherwise, a question to its database, and to begin anew as after a sleep.
    .replace("export default { fetch: (request, env) => ", `Company.prototype.sql = function (text) { return this.ctx.storage.sql.exec(text).raw().toArray() }; Company.prototype.anew = function () { this.scope = undefined }
export default { fetch: async (request, env) => request.url.includes("/its-own/") ? Response.json(await env.COMPANY.get(env.COMPANY.idFromName("company"))[request.url.split("/its-own/")[1]](...(await request.json())) ?? null) : `)); copyFileSync(wasm, join(here, "scope.wasm")); mkdirSync(join(here, ".data"))
  writeFileSync(join(here, "workerd.capnp"), readFileSync(join(cloud, "workerd.capnp"), "utf8").replace(/\n\);/, `${flags && `\n  v8Flags = ["${flags}"],`}\n);`))
  const free = createServer().listen(0, "127.0.0.1"); await new Promise((r) => free.on("listening", r))
  const { port } = free.address(); await new Promise((r) => free.close(r))
  let said = "", child
  const it = {
    here, port, get said() { return said }, get pid() { return child.pid },
    // The time until the first answer, with the program compiled anew.
    async start(flags = []) {
      const since = performance.now()
      child = spawn(join(cloud, "node_modules/workerd/bin/workerd"), ["serve", "--experimental", "workerd.capnp", `--socket-addr=http=127.0.0.1:${port}`, ...flags], { cwd: here })
      child.stdout.on("data", (d) => said += d); child.stderr.on("data", (d) => said += d)
      for (;;) { try { await it.ask("/nothing/0"); return performance.now() - since } catch { await new Promise((r) => setTimeout(r, 5)) } if (child.exitCode !== null) throw Error(said) }
    },
    ask: (path, { method = "GET", headers = {}, body } = {}) => new Promise((good, bad) => {
      const asks = request({ host: "127.0.0.1", port, path, method, headers }, (got) => {
        const all = []; got.on("data", (d) => all.push(d)); got.on("end", () => good({ status: got.statusCode, headers: got.headers, text: Buffer.concat(all).toString() }))
      })
      asks.on("error", bad); asks.end(body)
    }),
    ...Object.fromEntries(["commanded", "sql", "anew"].map((name) => [name, async (...all) => JSON.parse((await it.ask(`/its-own/${name}`, { method: "POST", body: JSON.stringify(all) })).text)])),
    // An open window, with all that it has heard.
    async window(path) {
      const line = new WebSocket(`ws://127.0.0.1:${port}${path}`); line.heard = []; line.onmessage = ({ data }) => line.heard.push(data)
      await new Promise((good, bad) => { line.onopen = good; line.onerror = bad }); return line
    },
    instances: () => said.split("a new instance").length - 1,
    alarms: () => said.split("an alarm is set").length - 1,
    // Memory of the process in MB.
    memory: () => Number(/VmRSS:\s+(\d+)/.exec(readFileSync(`/proc/${child.pid}/status`, "utf8"))[1]) / 1024,
    // Processor time that it has used, in ms.
    processor: () => { const all = readFileSync(`/proc/${child.pid}/stat`, "utf8").split(") ")[1].split(" "); return (Number(all[11]) + Number(all[12])) * 10 },
    async stop() { const gone = new Promise((r) => child.on("exit", r)); child.kill(); await gone },
    // At once: asked politely it waits for every window that a test has left open, and that is for ever.
    async end() { const gone = new Promise((r) => child.on("exit", r)); child.kill("SIGKILL"); await gone; rmSync(here, { recursive: true }) },
  }
  return it
}
