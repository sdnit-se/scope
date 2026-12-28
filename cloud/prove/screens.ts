// The real release files, through the same door as in around.ts. The company in this trial admits a colleague named by a cookie.
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { brotliDecompressSync } from "node:zlib"
import { laid } from "../config.ts"
import { started } from "../local.ts"

const cloud = `${import.meta.dir}/..`, build = `${cloud}/build`, next = `${build}/next`, dir = mkdtempSync(`${tmpdir()}/screens-`)
const modules = Object.fromEntries(["main", "door", "paths", "near", "run"].map(name => [name + ".js", `${cloud}/${name}.js`]))
modules["rim.js"] = `${import.meta.dir}/company.js`
try {
  const seat = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response() }), port = seat.port!, address = `http://127.0.0.1:${port}`
  seat.stop(true)
  laid(dir, { name: "scope-trial", address, object: "company" }, "one", `${build}/front`, modules, next)
  const it = await started(dir, { port, secrets: { SCOPE_SECRET: "a word" } })
  try {
    const page = readFileSync(`${next}/customers.first`, "utf8")
    const files: Record<string, string> = JSON.parse(/data-files='([^']+)'/.exec(page)?.[1] ?? "{}")
    if (!files["screens.wasm"]) throw Error("Customers names no screens program.")
    for (const [name, plain] of Object.entries({ ...files, customers: "customers.first" })) {
      if (name !== "customers" && (!/^[a-f0-9]{20}\.[a-z0-9.-]+$/.test(plain) || plain.slice(21) !== name)) throw Error(`Unexpected release name for ${name}.`)
      const path = name === "customers" ? name : plain, file = plain.endsWith(".woff2") ? plain : plain + ".br"
      const answer = await fetch(`${it.address}/next/${path}`, { headers: { cookie: "twenty-session=named", "accept-encoding": plain === file ? "identity" : "br" }, decompress: false })
      const body = Buffer.from(await answer.arrayBuffer())
      if (!answer.ok || !body.equals(readFileSync(`${next}/${file}`))) throw Error(`The Worker did not serve ${file} (${answer.status}).`)
      if (plain !== file && (answer.headers.get("content-encoding") !== "br" || !brotliDecompressSync(body).equals(readFileSync(`${next}/${plain}`)))) throw Error(`${file} did not unpack to ${plain}.`)
    }
    console.log(`The Worker served Customers and ${Object.keys(files).length} release files.`)
  } finally { await it.ends() }
} finally { rmSync(dir, { recursive: true, force: true }) }
