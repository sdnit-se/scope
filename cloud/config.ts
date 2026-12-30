import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"

export type Place = {
  name: string
  address: string
  also?: string[]
  through?: { zone: string; names: string[] }
  jurisdiction?: "eu" | "us"
  files?: boolean
  gated?: boolean
  world?: boolean
  free?: boolean
  object?: string
  abroad?: string
  pages?: string
  held?: boolean
  account?: string
  vars?: Record<string, string>
}

const numbered = (name: string, n: number) => `${(Number(BigInt(Bun.hash(name)) % 100_000_000n) + 1) * 10 + n}`

export const worker = ({ name, address, also = [], through, jurisdiction, files = true, gated, world, free, abroad, object, held, pages, vars = {} }: Place, revision: string) => {
  const names = [address, ...also].map((one) => new URL(one).hostname), theirs = through?.names ?? [], domains = names.filter((one) => !one.endsWith(".workers.dev") && !theirs.includes(one)), text = (value: string) => ({ type: "text", value })
  const limit = (n: number, limit: number) => ({ type: "rate-limit", namespace: numbered(name, n), simple: { limit, period: 10 } })
  const bucket = (what: string) => ({ type: "r2", name: `${name}-${what}`, ...(jurisdiction && { jurisdiction }) })
  return {
    name, compatibilityDate: "2026-12-01", compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    workersDev: names.some((one) => one.endsWith(".workers.dev")), ...(domains.length && { domains }), ...(theirs.length && { triggers: theirs.map((one) => ({ type: "fetch", pattern: `${one}/*`, zone: through!.zone })) }), previewUrls: false,
    env: {
      ASSETS: { type: "assets" }, ...(pages && { PAGES: { type: "worker", worker: pages }, SCOPE_FRONT: text(pages) }), ...(files && { FILES: bucket("files"), COPIES: bucket("copies"), COPIED: text(free ? "read" : "yes") }),
      EACH: limit(1, 3_000),
      STRANGERS: limit(2, 200),
      SCOPE_ADDRESS: text(address), REVISION: text(revision), ...(object && { OBJECT: text(object) }), ...(held && { HELD: text("yes") }), ...(jurisdiction && { JURISDICTION: text(jurisdiction) }), ...Object.fromEntries(Object.entries({ ...(((gated && !world) || held) && { SCOPE_OUTSIDE: "nowhere" }), ...vars }).map(([key, value]) => [key, text(value)])),
      ...(!free && { LOADER: { type: "worker-loader" }, SCOPE_RUNS: text("yes") }),
      SCOPE_SECRET: { type: "secret" }, ...(gated && { GATE: { type: "secret" } }), ...(abroad && { ABROAD: text(abroad), ABROAD_SECRET: { type: "secret" } }),
    },
    exports: { Company: { type: "durable-object", storage: "sqlite" } },
    assets: { runWorkerFirst: true },
    ...(!free && { limits: { cpuMs: 300_000, subrequests: 100_000 } }),
    observability: { enabled: true, redactQueryString: true, logs: { invocationLogs: false } },
  }
}

export const MODULES = { "main.js": "esm", "door.js": "esm", "rim.js": "esm", "near.js": "esm", "run.js": "esm", "paths.js": "esm", "scope.wasm": "wasm" }

const withEarlierScreens = (next: string, kept: string, out: string) => {
  cpSync(next, out, { recursive: true })
  mkdirSync(kept, { recursive: true })
  const record = `${kept}/left.json`, now = Date.now()
  const was: Record<string, number> = existsSync(record) ? JSON.parse(readFileSync(record, "utf8")) : {}, left: Record<string, number> = {}
  const files = (dir: string) => readdirSync(dir).filter((name) => /^[a-f0-9]{20}\./.test(name))
  const current = new Set(files(next))
  for (const name of current) if (!existsSync(`${kept}/${name}`)) cpSync(`${next}/${name}`, `${kept}/${name}`)
  for (const name of files(kept)) {
    if (current.has(name)) continue
    const since = was[name] ?? now
    if (since < now - 86_400_000) { rmSync(`${kept}/${name}`); continue }
    left[name] = since
    cpSync(`${kept}/${name}`, `${out}/${name}`)
  }
  writeFileSync(record, JSON.stringify(left))
}

export const laid = (at: string, place: Place, revision: string, from: Record<string, string>, next?: string) => {
  const out = `${at}/.cloudflare/output`, one = `${out}/v1/workers/default`
  rmSync(out, { recursive: true, force: true })
  mkdirSync(`${one}/bundle`, { recursive: true })
  for (const [name, file] of Object.entries(from)) cpSync(file, `${one}/bundle/${name}`)
  mkdirSync(`${one}/assets`, { recursive: true })
  if (next) withEarlierScreens(next, `${at}/older/next`, `${one}/assets/next`); else writeFileSync(`${one}/assets/empty`, "")
  const modules = Object.fromEntries(Object.keys(from).map((name) => [name, { type: MODULES[name as keyof typeof MODULES] ?? "esm" }]))
  writeFileSync(`${one}/worker.config.json`, JSON.stringify({ ...worker(place, revision), manifest: { type: "complete", mainModule: "main.js", modules } }, null, 2))
  writeFileSync(`${out}/v1/config.json`, JSON.stringify({ producer: { name: "scope", version: "1" }, ...(place.account && { settings: { accountId: place.account } }), buildContext: { isPreview: false } }))
  return one
}
