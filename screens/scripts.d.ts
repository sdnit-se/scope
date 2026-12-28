// What the scripts beside the pages stand on, for `tsc`: Bun, and Playwright, which `stage.ts` reads from a file without its types.
declare const Bun: any
interface ImportMeta { dir: string }
declare module 'bun:sqlite' { export class Database { constructor(...how: unknown[]); query<Row = any, Given = any>(sql: string): any; [name: string]: any } }
declare module 'bun:test'
declare module '*/playwright-core/index.mjs' { export * from 'playwright-core' }
