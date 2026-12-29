// Runs the object until it is stopped: object-runs.ts SCOPE.WASM FOLDER PORT OUTSIDE ADDRESS
import { readdirSync } from "node:fs"
import { laid, MODULES } from "../../cloud/config.ts"
import { given_from, started } from "../../cloud/local.ts"

const [wasm, keeps, port, outside, address] = process.argv.slice(2), cloud = `${import.meta.dir}/../../cloud`, at = `${keeps}/../laid`
const own = Object.fromEntries(readdirSync(cloud).filter((one) => one.endsWith(".js")).map((one) => [one, `${cloud}/${one}`]))
for (const name of Object.keys(own)) Object.assign(MODULES, { [name]: "esm" })
// The meter stands around the same modules, and lets a trial past the door.
Object.assign(MODULES, { "real.js": "esm" })
laid(at, { name: "scope-same", address, object: "company", vars: { SCOPE_OUTSIDE: outside, SCOPE_ADDRESS: address }, ...(process.env.SCOPE_FRONT && { pages: "front" }) } as never, "same", { ...own, "main.js": `${cloud}/bill/meter.js`, "real.js": `${cloud}/main.js`, "scope.wasm": wasm }, process.env.SCOPE_NEXT)
const it = await started(at, { port: Number(port), keeps, secrets: { SCOPE_SECRET: process.env.SCOPE_SECRET! }, ...(process.env.SCOPE_FRONT && { pages: given_from(process.env.SCOPE_FRONT) }), says: (line) => process.stderr.write(line) })
for (const signal of ["SIGTERM", "SIGINT"] as const) process.on(signal, () => void it.ends().finally(() => process.exit(0)))
