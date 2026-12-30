#!/usr/bin/env bun
import { rmSync } from "node:fs"
import { by_hand } from "../day/scope.ts"

const SUITE = "@modelcontextprotocol/conformance@0.2.0"
const VERSIONS: Record<string, string[]> = { "2026-07-28": ["--requirements", "2026-07-28"], "2025-11-25": ["--requirements", "2025-11-25"], "2025-06-18": ["--spec-version", "2025-06-18"], "2025-03-26": ["--spec-version", "2025-03-26"] }

const [only, ...flags] = process.argv.slice(2), versions = only && VERSIONS[only] ? [only] : Object.keys(VERSIONS), more = only && !VERSIONS[only] ? [only, ...flags] : flags
const key = await by_hand("key", "conformance", "owner"), to = `${process.env.SCOPE_SERVER}/mcp`
const door = Bun.serve({
  hostname: "127.0.0.1", port: 0, idleTimeout: 0,
  fetch: async (request) => {
    const headers = new Headers(request.headers)
    headers.set("authorization", `Bearer ${key}`)
    if (headers.get("origin") === `http://127.0.0.1:${door.port}`) headers.set("origin", process.env.SCREENS!)
    const got = await fetch(to, { method: request.method, headers, body: request.body, redirect: "manual" })
    return new Response(got.body, { status: got.status, headers: got.headers })
  },
})
const results = `${import.meta.dir}/../../.look/conform`
let failed = 0
try {
  for (const version of versions) {
    console.log(`\n── ${version} ──`)
    rmSync(`${results}/${version}`, { recursive: true, force: true })
    const it = Bun.spawn(["npx", "--yes", SUITE, "server", "--url", `http://127.0.0.1:${door.port}/mcp`, ...VERSIONS[version]!, "--expected-failures", `${import.meta.dir}/conform-${version}.yml`, "-o", `${results}/${version}`, ...more], { stdio: ["ignore", "inherit", "inherit"] })
    if (await it.exited) failed++
  }
  if (!only) {
    console.log("\n── where to ask to be let in ──")
    const it = Bun.spawn(["npx", "--yes", SUITE, "authorization", "--url", process.env.SCOPE_SERVER!, "--scenario", "authorization-server-metadata-endpoint", "-o", `${results}/authorization`, ...more], { stdio: ["ignore", "inherit", "inherit"] })
    if (await it.exited) failed++
  }
} finally {
  door.stop(true)
  await by_hand("key", "end", "conformance")
}
console.log(failed ? `\n${failed} of ${versions.length + (only ? 0 : 1)} do not hold.` : `\nAll ${versions.length + (only ? 0 : 1)} hold.`)
process.exit(failed ? 1 : 0)
