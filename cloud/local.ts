// A finished build, run on a machine of ours by the runtime that Cloudflare has, with nobody's account. It reads the very file that `cf deploy` reads.
import { Database } from "bun:sqlite"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { Log, LogLevel, Miniflare, Response } from "miniflare"

type How = { port?: number; keeps?: string; secrets?: Record<string, string>; /** The other Worker that gives pages. */ pages?: (request: { url: string }) => Response; says?: (line: string) => void }

/** Starts what lies in `at`. `keeps` is a folder for the object's database and the files, or nothing to have them for as long as this runs. */
export const started = async (at: string, { port = 0, keeps, secrets = {}, pages, says = () => {} }: How = {}) => {
  const one = `${at}/.cloudflare/output/v1/workers/default`, { manifest, env, ...config } = JSON.parse(readFileSync(`${one}/worker.config.json`, "utf8"))
  // The runtime here knows of no EU.
  delete env.JURISDICTION
  if (env.PAGES) env.PAGES = { type: "fetcher", handler: pages ?? (() => new Response("", { status: 404 })) }
  for (const [name, value] of Object.entries(secrets)) env[name] = { type: "text", value }
  const modules = Object.fromEntries(Object.keys(manifest.modules).map((name) => { const { type } = manifest.modules[name], file = readFileSync(`${one}/bundle/${name}`); return [name, { type, contents: type === "wasm" ? file : `${file}` }] }))
  const it = new Miniflare({
    host: "127.0.0.1", port, telemetry: { enabled: false }, ...(keeps && { resourcePersistencePath: keeps }),
    log: new (class extends Log { override log(line: string) { says(`${line}\n`) } })(LogLevel.INFO), handleStructuredLogs: ({ message }) => says(`${message}\n`),
    workers: [{ config: { ...config, env, assets: { ...config.assets, directory: `${one}/assets`, hasUserWorker: true }, manifest: { mainModule: manifest.mainModule, modules } }, dev: { stripCfConnectingIp: false } }],
  } as ConstructorParameters<typeof Miniflare>[0])
  return { address: (await it.ready).origin, ends: () => it.dispose() }
}

/** A folder of pages, as the other Worker gives them. */
export const given_from = (folder: string) => ({ url }: { url: string }) => {
  const { pathname } = new URL(url), file = `${folder}${pathname === "/" ? "/index.html" : decodeURIComponent(pathname)}`
  if (pathname.includes("..") || !existsSync(file) || !statSync(file).isFile()) return new Response("", { status: 404 })
  return new Response(readFileSync(file), { headers: { "content-type": Bun.file(file).type, "cache-control": pathname.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache" } })
}

export const database_with = (table: string, kept: string) => {
  const rows = (at: string) => { const it = new Database(at); try { return (it.query(`SELECT count(*) AS n FROM "${table}"`).get() as { n: number }).n } catch { return -1 } finally { it.close() } }
  const all = (readdirSync(kept, { recursive: true }) as string[]).filter((one) => /(^|\/)do\/.*[0-9a-f]{64}\.sqlite$/.test(one)).map((one) => ({ at: `${kept}/${one}`, n: rows(`${kept}/${one}`) }))
  return all.filter(({ n }) => n >= 0).sort((a, b) => b.n - a.n)[0]
}
