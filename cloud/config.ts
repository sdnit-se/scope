// What a company is made of at Cloudflare, written down once: for `./deploy`, and for the trials that run the same on a machine of ours. It is the
// form of a finished build, `.cloudflare/output/v1`, which `cf deploy --prebuilt` takes as it is.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"

export type Place = {
  /** What it is called there. Everything of it begins with this name. */
  name: string
  /** The company's own address, such as https://crm.example.com. Sessions, links in letters and Google's way back hang on it. */
  address: string
  /** Every other address that leads there. */
  also?: string[]
  /** Those names among them that lie with somebody else, and the zone here that they come through. */
  through?: { zone: string; names: string[] }
  /** Where the company and its files lie, for good: it cannot be changed afterwards. */
  jurisdiction?: "eu" | "us"
  /** Whether the account has R2. Without it nobody can send files, and there is no copy outside of the object. */
  files?: boolean
  /** Whether it is a trial: nobody comes in without the word in `GATE`, and nothing leaves it, no letter and no question to anybody's server. */
  gated?: boolean
  /** A trial of the world itself, from which things do leave. */
  world?: boolean
  /** Whether the account has Cloudflare's free plan, which gives no more time than it gives everybody. */
  free?: boolean
  /** What the object is called. It stands for good where it first came to be, so it is chosen among several. */
  object?: string
  /** Where its copies go besides, `https://KEY@BUCKET.s3.ZONE.amazonaws.com/FOLDER`. The secret of that key is `ABROAD_SECRET`. */
  abroad?: string
  /** While a company goes back in time, so that nothing leaves and nobody writes before it has been put in order. */
  held?: boolean
  account?: string
  vars?: Record<string, string>
}

/** The same on every file that the front end is made of. Nothing runs in the page but what was built with it, and no other site shows it in a frame. */
const HEADERS = `/*
  Content-Security-Policy: script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; frame-ancestors 'self'; object-src 'none'; base-uri 'self'
  X-Content-Type-Options: nosniff
  Strict-Transport-Security: max-age=31536000
/assets/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
`

/** A number of its own for each limit, since those of one account that have the same number count together. */
const numbered = (name: string, n: number) => `${(Number(BigInt(Bun.hash(name)) % 100_000_000n) + 1) * 10 + n}`

export const worker = ({ name, address, also = [], through, jurisdiction, files = true, gated, world, free, abroad, object, held, vars = {} }: Place, revision: string) => {
  const names = [address, ...also].map((one) => new URL(one).hostname), theirs = through?.names ?? [], domains = names.filter((one) => !one.endsWith(".workers.dev") && !theirs.includes(one)), text = (value: string) => ({ type: "text", value })
  const limit = (n: number, limit: number) => ({ type: "rate-limit", namespace: numbered(name, n), simple: { limit, period: 10 } })
  const bucket = (what: string) => ({ type: "r2", name: `${name}-${what}`, ...(jurisdiction && { jurisdiction }) })
  return {
    name, compatibilityDate: "2026-12-01", compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    // A name in a zone of the same account gets its entry and its certificate by itself.
    workersDev: names.some((one) => one.endsWith(".workers.dev")), ...(domains.length && { domains }), ...(theirs.length && { triggers: theirs.map((one) => ({ type: "fetch", pattern: `${one}/*`, zone: through!.zone })) }), previewUrls: false,
    env: {
      ASSETS: { type: "assets" }, ...(files && { FILES: bucket("files"), COPIES: bucket("copies"), COPIED: text(free ? "read" : "yes") }),
      // One office has one address, and somebody who works makes some ten calls in a second at the most.
      EACH: limit(1, 3_000),
      // The pictures in a mailing are all fetched from a few addresses of Google's.
      STRANGERS: limit(2, 200),
      SCOPE_ADDRESS: text(address), REVISION: text(revision), ...(object && { OBJECT: text(object) }), ...(held && { HELD: text("yes") }), ...(jurisdiction && { JURISDICTION: text(jurisdiction) }), ...Object.fromEntries(Object.entries({ ...(((gated && !world) || held) && { SCOPE_OUTSIDE: "nowhere" }), ...vars }).map(([key, value]) => [key, text(value)])),
      // Where a program of an agent runs, which only the paid plan has. `SCOPE_RUNS` says to the program that there is such a place.
      ...(!free && { LOADER: { type: "worker-loader" }, SCOPE_RUNS: text("yes") }),
      SCOPE_SECRET: { type: "secret" }, ...(gated && { GATE: { type: "secret" } }), ...(abroad && { ABROAD: text(abroad), ABROAD_SECRET: { type: "secret" } }),
    },
    exports: { Company: { type: "durable-object", storage: "sqlite" } },
    // Everybody may have the front end's files, but for those of a trial. The page itself is only given at the company's own address.
    assets: { runWorkerFirst: gated ? true : ["/", "/index.html", "/next", "/next/*"] },
    // A night with Kleer reads for minutes, and what it reads takes some time to go through.
    ...(!free && { limits: { cpuMs: 300_000, subrequests: 100_000 } }),
    // Only the lines that the program writes, which name nobody. What Cloudflare would write by itself has addresses in it, and lies outside the EU.
    observability: { enabled: true, redactQueryString: true, logs: { invocationLogs: false } },
  }
}

/** The modules that Cloudflare runs, as they stand in this folder. Nothing puts them together, so what runs there is what one reads here. */
export const MODULES = { "main.js": "esm", "door.js": "esm", "rim.js": "esm", "near.js": "esm", "run.js": "esm", "paths.js": "esm", "scope.wasm": "wasm" }

/** Unlike the public files in releases.json, these cannot be fetched from the company by a deploy.
 * Keep them on the machine that deploys, for a day starting when they leave the current release. */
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

/** Lays a build out in `at`. The front end's files are in `front`, and `from` has the modules. */
export const laid = (at: string, place: Place, revision: string, front: string, from: Record<string, string>, next?: string) => {
  const out = `${at}/.cloudflare/output`, one = `${out}/v1/workers/default`
  rmSync(out, { recursive: true, force: true })
  mkdirSync(`${one}/bundle`, { recursive: true })
  for (const [name, file] of Object.entries(from)) cpSync(file, `${one}/bundle/${name}`)
  // Cloudflare packs what it gives out by itself, for whoever can unpack it.
  cpSync(front, `${one}/assets`, { recursive: true, filter: (file) => !/\.(br|gz)$/.test(file) })
  writeFileSync(`${one}/assets/_headers`, HEADERS)
  // Every request for these files, packed or plain, meets the Worker before the assets.
  if (next) withEarlierScreens(next, `${at}/older/next`, `${one}/assets/next`)
  const modules = Object.fromEntries(Object.keys(from).map((name) => [name, { type: MODULES[name as keyof typeof MODULES] ?? "esm" }]))
  writeFileSync(`${one}/worker.config.json`, JSON.stringify({ ...worker(place, revision), manifest: { type: "complete", mainModule: "main.js", modules } }, null, 2))
  writeFileSync(`${out}/v1/config.json`, JSON.stringify({ producer: { name: "scope", version: "1" }, ...(place.account && { settings: { accountId: place.account } }), buildContext: { isPreview: false } }))
  return one
}
