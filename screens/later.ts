// The pages that may come after the first drawing. New pages, and anything that a page here shares with one outside the list, come first.
const later = new Set(['settings', 'figures', 'mailings', 'designer', 'import', 'bookkeeping'])
export const pages = (source: string) => {
  const all = Array.from(source.matchAll(/^ +web\.page<page\.(\w+),.*>\("([^"]+)"\),$/gm), ([, type, name]) => ({ type: type!, name: name! }))
  if (!all.length || all.length !== source.match(/^ +web\.page</gm)?.length) throw Error('Each page has one line in main.blood.')
  return all
}
export const after = (all: ReturnType<typeof pages>) => all.filter(({ type, name }) =>
  type !== all[0]?.type && later.has(name) && all.every((page) => page.type !== type || later.has(page.name)))

/** Blood puts the methods of a page behind anonymous callbacks in the function table. With @inline(never) the callback still calls the named
 * implementation of web.Page. Read the names, table and calls of the very file we cut, before Binaryen can fold the method into the callback. */
export const separate = (wat: string, types: Set<string>) => {
  const calls = new Map<string, Set<string>>(), table = new Set<string>(), kept = new Set<string>()
  let body = kept
  for (const line of wat.split('\n')) {
    if (line.startsWith(' (')) {
      body = kept
      const fn = /^ \(func \$([^ )]+)/.exec(line)
      if (fn) { body = new Set(); calls.set(fn[1]!, body) }
      if (line.startsWith(' (elem ')) for (const name of line.matchAll(/\$([^ )]+)/g)) table.add(name[1]!)
      const entry = /^ \((?:export .* \(func|start) \$([^ )]+)/.exec(line)
      if (entry) kept.add(entry[1]!)
    }
    for (const call of line.matchAll(/\((?:call|return_call|ref\.func) \$([^ )]+)/g)) body.add(call[1]!)
  }
  const late = new Set<string>()
  for (const name of table) {
    const methods = [...calls.get(name) ?? []].filter((call) => call.startsWith('blood$screens_page.web_Page_'))
    const type = methods.length === 1 && /_for_(\w+)_[a-f0-9]+\$/.exec(methods[0]!)?.[1]
    if (name.startsWith('qfnthunk_') && type && types.has(type)) late.add(name)
    else kept.add(name)
  }
  // Iterating a Set visits the names added on the way, once apiece. Keep even a function of unknown origin and everything that it calls.
  const follow = (from: Set<string>) => { for (const name of from) for (const next of calls.get(name) ?? []) from.add(next) }
  follow(late)
  for (const name of calls.keys()) if (!late.has(name)) kept.add(name)
  follow(kept)
  return [...late].filter((name) => !kept.has(name) && calls.has(name))
}

if (import.meta.main) {
  const [file, out] = process.argv.slice(2)
  const types = new Set(after(pages(await Bun.file('main.blood').text())).map((page) => page.type))
  const names = separate(await Bun.$`wasm-dis ${file!}`.quiet().text(), types)
  if (names.length) {
    const list = file + '.later'
    await Bun.write(list, names.join('\n') + '\n')
    await Bun.$`wasm-split ${file!} --split-funcs ${'@' + list} --no-placeholders --primary-output ${out + '/screens.wasm'} --secondary-output ${out + '/later.wasm'}`
    console.log(`The second file takes ${names.length} functions.`)
  }
}
