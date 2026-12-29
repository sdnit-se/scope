// Has the invented company move into a trial that is empty, by its door as people would: `stand company > FILE`, `./deploy NAME anew` and then
//
//     bun cloud/prove/invented.ts NAME FILE            in some minutes as large as a company of nine is after some years, with papers and pictures
//     bun cloud/prove/invented.ts NAME FILE small      only what stands in the file
//
// Afterwards `./deploy NAME in marketer@scope.example.test 168` gives a link for a phone that holds for a week. That is the owner.
import { readFileSync } from "node:fs"
import { arrange } from "../../stand/day/arranged.ts"
import { face, pdf, points, view } from "./drawn.ts"

const [name, file, small] = process.argv.slice(2), root = `${import.meta.dir}/../..`
const it = JSON.parse(readFileSync(`${process.env.XDG_CONFIG_HOME ?? `${process.env.HOME}/.config`}/scope/${name}.json`, "utf8"))
if (!it.gated) throw new Error(`${name} is no trial.`)
const by_hand = async (...words: string[]) => (await new Response(Bun.spawn([`${root}/deploy`, name!, "do", ...words], { stdin: null }).stdout).text()).trim()
type Who = Record<string, string>
const goes = async (who: Who, path: string, body: string | Uint8Array): Promise<any> => {
  const got = await fetch(it.address + path, { method: "POST", headers: { "x-gate": it.secrets.GATE, ...who, ...(typeof body === "string" && { "content-type": "application/json" }) }, body }), text = await got.text()
  // For half a minute after it was emptied some are still sent to the object from before, and hear that they shall come again.
  if (got.status === 503) { await Bun.sleep(2_000); return goes(who, path, body) }
  if (!got.ok) throw new Error(`${path}: ${got.status} ${text.slice(0, 600)}\n${typeof body === "string" ? body.slice(0, 300) : ""}`)
  return text ? JSON.parse(text) : undefined
}
const act = (who: Who) => async (what: string, input: object) => (await goes(who, "/do", JSON.stringify({ id: crypto.randomUUID(), steps: [{ do: what, with: input }] }))).answers[0]
const signed_in = async (who: string): Promise<Who> => ({ cookie: `__Host-twenty-session=${await by_hand("in", `${who}@scope.example.test`)}`, origin: it.address })

type Change = { kind: string; id: string; make?: boolean; set: Record<string, unknown> }
const key: Who = { authorization: `Bearer ${await by_hand("key", "invented", "owner")}` }, left = new Set<string>()
// What an area has that has not come over yet is left out, and told.
const knows = new Map<string, Set<string>>((await act(key)("kinds", {})).kinds.map((one: any) => [one.name, new Set(one.fields.map((field: any) => field.name))]))
const makes = async (who: Who, all: Change[]) => {
  const changes = all.filter((one) => knows.has(one.kind) || (left.add(one.kind), false))
  for (const one of changes) for (const field of Object.keys(one.set)) if (!knows.get(one.kind)!.has(field)) { left.add(`${one.kind}.${field}`); delete one.set[field] }
  const start = performance.now(), took: number[] = []
  for (let i = 0; i < changes.length; i += 200) { const since = performance.now(); await act(who)("change", { changes: changes.slice(i, i + 200) }); took.push(performance.now() - since) }
  if (changes.length) console.log(`${changes.length} ${changes[0]!.kind} in ${((performance.now() - start) / 1000).toFixed(1)} s, the longest 200 in ${Math.round(Math.max(...took))} ms`)
}
const given: Change[] = readFileSync(file!, "utf8").trim().split("\n").flatMap((one) => JSON.parse(one).steps[0].with.changes)
for (const kind of new Set(given.map((one) => one.kind))) await makes(key, given.filter((one) => one.kind === kind))
if (left.size) console.log(`left out, since nothing knows it yet: ${[...left].join(", ")}`)
const [admin, seller, colleague, recruiter, owner] = await Promise.all(["admin", "seller", "colleague", "recruiter", "marketer"].map(signed_in)) as [Who, Who, Who, Who, Who]

// ── As large as after some years ──

let seed = 7
/** The same company each time. */
const dice = (sides: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * sides) }
const one_of = <T>(all: readonly T[]) => all[dice(all.length)]!
const id = (kind: string, n: number) => `0a0b0c0d-0000-4000-8${kind}-${`${n}`.padStart(12, "0")}`, day = (days: number, hour = 9) => new Date(Math.floor(Date.now() / 86_400_000) * 86_400_000 + days * 86_400_000 + hour * 3_600_000).toISOString()
/** What the file has there already, so that it is something that can be chosen. */
const of = (kind: string, field: string) => given.filter((one) => one.kind === kind && one.set[field]).map((one) => one.set[field])
const MEMBERS = [0, 1, 2, 3, 4].map((n) => id("001", n)), plain = (text: string) => text.toLowerCase().replace(/[åä]/g, "a").replace(/ö/g, "o").replace(/[^a-z0-9]+/g, "-")
if (small !== "small") {
  const places = ["Fjällnäs", "Hamnvik", "Kungsängen", "Långholmen", "Mörkö", "Nybro", "Rödluvan", "Sandhamn", "Trosa", "Utö", "Vassvik", "Ystad", "Ängsö", "Öland", "Brunnsvik", "Dalarö", "Ekerö", "Furuvik", "Gränna", "Holmsund"], trades = ["Kraft", "Fastigheter", "Transport", "System", "Butiker", "Omsorg", "Mekanik", "Förlag", "Försäkring", "Bageri", "Kommun", "Skolor"]
  const names = [...new Set(given.filter((one) => one.kind === "company").map((one) => one.set.name as string)), ...places.flatMap((place) => trades.map((trade) => `${place} ${trade} AB`))].slice(0, 380), had = 140
  await makes(admin, names.slice(had).map((name, n) => ({ kind: "company", id: id("00c", had + n), make: true, set: { name, domain: `${plain(name.replace(/ AB$/, ""))}.example.test`, city: one_of(["Umeå", "Växjö", "Falun", "Visby", "Kalmar", "Luleå"]), country: "Sweden", owner: one_of([...MEMBERS.slice(1, 3), MEMBERS[4], null]), customer: one_of(of("company", "customer")), sort: one_of([...of("company", "sort"), null]) } })))
  const first = ["Aina", "Bertil", "Cecilia", "David", "Elsa", "Fredrik", "Gun", "Henrik", "Inga", "Johan", "Klara", "Linus", "Maja", "Noel", "Olivia", "Per", "Rebecka", "Simon", "Tyra", "Viktor"], last = ["Dalgren", "Eklund", "Forsman", "Grahn", "Hallberg", "Isaksson", "Jonsäter", "Källman", "Lundin", "Moberg", "Nyman", "Olin", "Palm", "Rosén", "Sandell", "Törnkvist", "Uhlin", "Viklund", "Wester", "Åhman", "Ödman", "Öberg", "Ström", "Zetterdal"]
  await makes(admin, Array.from({ length: 470 }, (_, n) => { const given = first[n % 20]!, family = last[Math.floor(n / 20)]!, at = had + (n % (names.length - had)); return { kind: "person", id: id("00b", 800 + n), make: true, set: { given, family, email: `${plain(given)}.${plain(family)}@${plain(names[at]!.replace(/ AB$/, ""))}.example.test`, phone: `+4670${3_000_000 + n * 37}`, company: id("00c", at), title: one_of(["IT-chef", "Inköpare", "VD", "Driftansvarig", "Ekonomichef", "Projektledare", "Upphandlare"]), known_as: ["customer"] } } }))
  const jobs = ["Nytt nätverk", "Förlängning", "Migrering", "Drift", "Säkerhetsgranskning", "Förstudie"]
  await makes(seller, Array.from({ length: 62 }, (_, n) => { const at = dice(names.length); return { kind: "deal", id: id("00d", 90 + n), make: true, set: { name: `${one_of(jobs)} ${names[at]!.replace(/ AB$/, "")}`, amount: { amount: 25_000 * (1 + dice(60)), currency: "SEK" }, company: id("00c", at), stage: one_of(["qualification", "meeting", "proposal", "negotiation", "won", "lost"]), sort: one_of(["consulting", "recruitment"]), owner: one_of([...MEMBERS.slice(1, 3), MEMBERS[4]]), closes: day(dice(200) - 60).slice(0, 10) } } }))
  const talk = ["Vi gick igenom läget och kom överens om nästa steg.", "De har en upphandling på gång efter sommaren och vill ha två konsulter på plats direkt.", "Budgeten är inte klar än. Hör av dig igen när kvartalet är stängt.", "Nöjda med leveransen hittills, men svarstiderna i ärendesystemet är för långa.", "Fick en rundtur i lokalerna och träffade hela driftgruppen.", "De jämför oss med två andra. Priset avgör inte ensamt, sade de.", "Skicka referenser från något liknande uppdrag senast på fredag.", "Kontraktet löper ut vid årsskiftet och de vill förlänga med ett år.", "Ny på posten sedan i våras och vill gärna ses över en lunch."], sums = ["Samtal", "Möte", "Lunch", "Avstämning", "Uppföljning", "Anteckning"]
  const notes: Change[] = [], links: Change[] = []
  for (let n = 0; n < 6_200; n++) {
    const at = dice(names.length), item = id("00e", 1_000 + n), asks = n % 5 === 0
    const body = [one_of(talk), ...(n % 3 ? [one_of(talk)] : []), ...(asks ? [`## Att göra\n\n- Ring ${one_of(first)}\n- Räkna på ${one_of(jobs).toLowerCase()}\n- **Boka** nästa möte`] : [])].join("\n\n")
    notes.push({ kind: "note", id: item, make: true, set: { heading: `${one_of(sums)} med ${names[at]!.replace(/ AB$/, "")}`, body, sort: one_of(["call", "meeting", "email", "note"]), happened: day(-dice(1_400) - 1, 7 + dice(10)) } })
    links.push({ kind: "about", id: id("016", 100_000 + n * 2), make: true, set: { item, target: id("00c", at) } })
    if (n % 2) links.push({ kind: "about", id: id("016", 100_001 + n * 2), make: true, set: { item, target: id("00b", at < had ? 132 + (at % 600) : 800 + ((at - had) % 470)) } })
  }
  for (const [n, who] of [seller, colleague, admin].entries()) await makes(who, notes.filter((_, i) => i % 3 === n))
  await makes(seller, links)
  // The owner has things to do too.
  await makes(owner, Array.from({ length: 24 }, (_, n) => ({ kind: "task", id: id("00a", 1_000 + n), make: true, set: { title: `${one_of(["Ring", "Skicka offert till", "Boka möte med", "Följ upp", "Förbered besök hos"])} ${names[n * 5]!.replace(/ AB$/, "")}`, body: one_of(talk), state: one_of(["todo", "todo", "doing", "done"]), owner: MEMBERS[4], due: day(n - 5, 7 + (n % 9)) } })))
  await makes(owner, Array.from({ length: 24 }, (_, n) => ({ kind: "about", id: id("016", 200_000 + n), make: true, set: { item: id("00a", 1_000 + n), target: id("00c", n * 5) } })))
  // Deals go a long way before they are won, and that is what a timeline tells.
  for (const stage of ["qualification", "meeting", "proposal"]) await makes(colleague, given.filter((one) => one.kind === "deal").slice(0, 60).map(({ id }) => ({ kind: "deal", id, set: { stage } })))
  await makes(seller, given.filter((one) => one.kind === "deal").slice(0, 60).map(({ id, set }) => ({ kind: "deal", id, set: { stage: set.stage } })))

  // ── Papers and pictures ──
  const sends = async (who: Who, name: string, on: string, bytes: Uint8Array, picture = false) => {
    const id = crypto.randomUUID()
    await act(who)("change", { changes: [{ kind: "file", id, make: true, set: { name } }] })
    for (let n = 0; n * 1_048_576 < bytes.length; n++) await goes(who, `/file/${id}/${n}`, bytes.slice(n * 1_048_576, (n + 1) * 1_048_576))
    await act(who)("file.done", { id, on, size: bytes.length, picture })
    return id
  }
  const start = performance.now(), work: (() => Promise<unknown>)[] = []
  let sent = 0
  const send = (...one: Parameters<typeof sends>) => work.push(async () => { await sends(...one); sent += one[3].length })
  for (let n = 0; n < 5; n++) work.push(async () => sends([admin, seller, colleague, recruiter, owner][n]!, "jag.png", MEMBERS[n]!, face(n), true))
  for (let n = 0; n < 60; n++) send(admin, "bild.png", id("00b", n * 9), face(n), true)
  const paper = (what: string, who: string) => pdf(`${what}`, [`Till ${who}`, "", ...Array.from({ length: 12 + dice(70) }, (_, n) => (n % 7 === 0 ? "" : one_of(talk)))])
  for (let n = 0; n < 160; n++) { const at = n % 8 ? dice(names.length) : n % 40, what = one_of(["Offert", "Ramavtal", "Kravlista", "Beställning", "Protokoll"]); send(one_of([seller, colleague]), `${what} ${names[at]!.replace(/ AB$/, "")}.pdf`, id("00c", at), paper(`${what} ${2023 + dice(4)}-${100 + n}`, names[at]!)) }
  for (let n = 0; n < 72; n++) { const { set } = given.find((one) => one.kind === "person" && one.id === id("00b", 60 + n))!, called = `${set.given} ${set.family}`; send(recruiter, `CV ${called}.pdf`, id("00b", 60 + n), pdf(called, [`${set.title ?? ""}`, "", "Erfarenhet", "", ...Array.from({ length: 30 }, (_, i) => (i % 6 === 0 ? `${2024 - i / 6} - ${one_of(names)}` : `   ${one_of(jobs)} och ${one_of(jobs).toLowerCase()}`))], undefined)) }
  // Some that are large, so that a file goes and comes in many parts.
  for (let n = 0; n < 3; n++) send(seller, `Presentation ${names[n]}.pdf`, id("00c", n), pdf(`Presentation för ${names[n]}`, talk, points(n, 1_800, 1_200)))
  for (let n = 0; n < 24; n++) work.push(async () => {
    const note = id("00e", 1_000 + n * 11), picture = await sends(seller, "besök.png", note, view(n))
    await act(seller)("change", { changes: [{ kind: "note", id: note, set: { heading: `Besök hos ${names[n]!.replace(/ AB$/, "")}`, body: `Vi blev visade runt hela förmiddagen.\n\n![](/file/${picture})\n\n${one_of(talk)}`, happened: day(-n - 1, 10) } }, { kind: "about", id: crypto.randomUUID(), make: true, set: { item: note, target: id("00c", n) } }] })
  })
  const many = work.length
  await Promise.all(Array.from({ length: 6 }, async () => { for (let one; (one = work.shift()); ) await one() }))
  console.log(`${many} papers and pictures in ${((performance.now() - start) / 1000).toFixed(1)} s, ${(sent / 1e6).toFixed(0)} MB`)
}
// Pages and lists are arranged by whoever works there, since a key has none of its own.
await arrange(act(admin))
// Each kind has a sign that Scope can draw, by what somebody thinks of when they look for one: when an applicant is met, how long an assignment runs.
const SIGNS: Record<string, string> = {
  company: "IconBuilding", person: "IconUsers", deal: "IconCurrencyDollar", task: "IconCheckbox", note: "IconNotes", file: "IconFiles", mailing: "IconMail", list: "IconList", dashboard: "IconChartBar",
  application: "IconCalendar", assignment: "IconClock", month: "IconReceipt", opening: "IconWorld", form: "IconDeviceLaptop",
}
const { rows: kinds } = await act(admin)("find", { kind: "kind", fields: ["name"], limit: 200 })
await act(admin)("change", { changes: kinds.filter((one: any) => one.name in SIGNS).map((one: any) => ({ kind: "kind", id: one.id, set: { icon: SIGNS[one.name] } })) })
// What everybody opens first stands above what is arranged.
const ALL: [string, string, string[], object?][] = [
  ["Alla företag", "company", ["name", "domain", "owner", "customer", "city", "latest"]], ["Alla personer", "person", ["name", "company", "title", "email", "phone"]],
  ["Alla affärer", "deal", ["name", "company", "owner", "amount", "closes"], { looks: "board", groups: { by: "stage", shown: ["qualification", "meeting", "proposal", "negotiation", "won", "lost"] } }],
  ["Alla uppgifter", "task", ["title", "about", "due", "state", "owner"]], ["Alla anteckningar", "note", ["title", "about", "sort", "happened", "made_by"]], ["Jobb", "opening", ["name", "state", "company", "owner"]], ["Ansökningar", "application", ["name", "stage", "opening", "person", "owner"]],
]
const order: Record<string, string[]> = { task: ["due"], note: ["-happened"], deal: [] }
await act(admin)("change", { changes: ALL.flatMap(([name, kind, columns, more], place) => { const view = crypto.randomUUID(); return [{ kind: "view", id: view, make: true, set: { name, looks: "table", ask: { kind, order: order[kind] ?? ["name"] }, columns: columns.map((field) => ({ field, width: 180 })), place, ...more } }, { kind: "entry", id: crypto.randomUUID(), make: true, set: { target: view, place } }] }) })
// What a trial cannot do yet is told where everybody looks first.
const UNDONE = { "form.sort": "Formulär och det som kommer in från webbplatsen", "sort.settle": "Sortering av mejl", "mailings.turn": "Utskick" }
const undone = (await Promise.all(Object.entries(UNDONE).map(([what, words]) => act(admin)(what, {}).then(() => "", (e) => (/inte klar i provet|There is nothing called/.test(e.message) ? `- ${words}` : ""))))).filter((one) => one), about = crypto.randomUUID()
const body = `Ett påhittat företag: inget här finns på riktigt, och allt får ändras och slängas.\n\nInget lämnar provet. Inga mejl skickas, och Google, Kleer och andra tillfrågas inte.${undone.length ? `\n\n## Inte klart än\n\n${undone.join("\n")}` : ""}`
await act(admin)("change", { changes: [{ kind: "note", id: about, make: true, set: { heading: "Om det här provet", body, sort: "note" } }, { kind: "entry", id: crypto.randomUUID(), make: true, set: { name: "Om det här provet", target: about, place: -1 } }] })
// What is one's own has a star, what goes by a day a calendar, and any other list the sign of what is in it.
const DAYS = ["due", "closes"]
const sign_of = (ask: { kind?: string; order?: string[] } | null) => JSON.stringify(ask).includes('["me"]') ? "IconStar" : ask?.order?.some((one) => DAYS.includes(one)) ? "IconCalendar" : (SIGNS[ask?.kind ?? ""] ?? "IconList")
const { rows: views } = await act(admin)("find", { kind: "view", fields: ["ask"], limit: 200 })
await act(admin)("change", { changes: views.map((one: any) => ({ kind: "view", id: one.id, set: { icon: sign_of(one.ask) } })) })
console.log("and it is arranged as one that has worked here for years")
