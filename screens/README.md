# The new screens

Pages in Blood that run in the browser. `web/` is the small framework, `part/` what pages are put together of, `page/` the pages, `host/` the TypeScript under it all. It goes away when Blood's own framework comes, so a page knows only `web.` and `part.`

The state is data, what happens is data, and a page is a function of the state:

    something happens → `on` makes another state of it → `asks` says what that wants to know → `view` draws it → the browser is told of what has changed

## A part

A function that takes the view first, what it needs, and then what can be left out, by name. Its look stands beside it and touches nothing else. This is `sorry` in `part/field.blood`.

```blood
const SORRY: web.Look = web.look("sorry", [.Row(.S3), .Ink(.Late), .Type(.Small)])

/// Why something was not taken, under what it is about.
pub fn sorry(mut v: web.View, english: str) {
    if english.is_empty() { return }
    v.el("p", SORRY, [.Role("alert")]) { v =>
        sign(mut v, .Warning, same: true)
        v.text(v.tongue.word(english))
    }
}
fn sorry_shown(mut v: web.View) { sorry(mut v, "The address lacks its end, such as .se") }
```

- **How Scope looks and speaks is in [BRAND.md](BRAND.md)**, and a page explains nothing.
- **A look says only what is in `web/css.blood`**: its colours, sizes, spaces and corners have names, and another one does not compile. The signs are drawn in `part/signs.svg` and named in `part/sign.blood`.
- **Theirs hangs to the left, ours to the right**: `part.contact` is somebody at a customer, `part.colleague` one of us, and you are solid. A main button has our corner too, since it is you who does it.
- **A day is written in one way**, `Mon 28 Dec`, and what people type for one, for a time or for a sum is understood in `part/said.blood`.
- **Below 600 pixels** `v.narrow` holds. A look has `.Narrow` and `.Broad`, and a column of a table says with `spot` where it stands in a row of two lines.

- **`t"..."` is words of ours**, and `v.say` says them. A name from the database is a `str`, for `v.text`. One does not pass for the other. `t"$n [note|notes] by $day"` knows numbers, days, moments and sums. The Swedish of what you add stands in a file of your part, `words/NAME.txt`, and a test says what lacks it. `sv.txt` has the older ones, and nobody adds there.
- **No text explains.** A heading, a label or a button says it alone, and one that cannot has the wrong name. Words of more than that are for what went wrong, for a question before something final, for what a list has none of, for what somebody has to do and is told nowhere else, and for what they would guess wrong about what is theirs, such as a trash that does not empty itself. When something gets another name, the earlier one goes on finding it in the search (`part/before.blood`).
- **A state of its own** is `let open = v.own("open", false)`, asked for inside the part's element. `open.now` is what it is, `open.set(true)` something to give to a button. `v.kept("name", ..)` stays in the browser. One that is more than set, such as columns, has an `on` and is asked for with `v.part` (`part/table.blood`).
- **What a button does is a value**: `web.say(Msg.Open { id })`, `web.go(address)`, `open.set(false).and(..)`. What is typed, picked or dropped comes where `web.TYPED` stands: `web.say(Msg.Rename { id, name: web.TYPED })`.
- **What somebody writes is never lost.** A text is sent with `web.sends(draft, "", web.say(..))`: the field is free at once, this browser keeps the words until the server has them, and they stand there again with the reason when it says no. What goes along with it, such as a day, is `v.along(..)` and `web.sends_along(..)`. What is asked for in a small form that somebody opens is `let name = part.begun(mut v, "what it is")`: `name.text` stands in the field, `name.types()` hears it, and `name.goes(act)` sends it. It is there again when they open the form next, with `part.begins_again(mut v, name.was_there, name.clears())` beside it. A secret is `v.own`, which is kept nowhere. What is typed belongs to a record, so `part.panel` and `part.value` want its id. In a field Ctrl+Z is the field's.
- **A page that saves by itself**, such as one with a letter, sends with `s.call = d.sends_own(steps, 400, s.call)`: letters that follow each other go as one, and `d.fate(s.call)` says in `asks` what became of it. `d.keep(name, text)` has the browser keep something until it is kept as `""`, also when the tab is closed, and `d.kept(name)` reads it.
- **Files** are dropped or pasted in an element that has `.Files(web.say(Msg.Files { picked: web.TYPED }))`, or picked by a press on something in it that `.Chooses`. `d.sends_files(picked, record)` in `on` does the rest, and `v.files` are those on their way.
- **A picture for a letter** comes in the same way, and `d.brings(picked)` has the browser make one of it that all mail programs show, or cut one that is there anew (`host/picture.ts`). `d.fate(call)` says how it goes, and `d.brought(call)` what it has become.
- **Dragging, widening and menus** are set on an element (`web.drags`, `web.widens`, `.Menu`), and work by mouse, finger and keyboard. A finger holds still for a moment before it drags, but for what has `data-grip`: that is held at the touch, and the arrows alone move what it is on.
- Call a body in one place. A small part such as `v.el` needs `@inline` when the body uses the current item of a loop. Leave it off `List.draws` and `part.table` so the pages share the code that draws their rows.
- `sorry_shown` puts it on the page `/parts`, by day and by night, at rest, under the pointer, pressed and with the keyboard.

## A value

`part.told(mut v, "company", "owner", r)` is one field of a record on a line, `part.title` the same over it, and `part.value(mut v, kind, field, r)` the value alone, wherever it stands. `r` is a `web.Record`, and `web.record_of(row)` makes one of a row. The field is taken as the server describes it, so one that a company has made itself is shown and changed without a line of ours, and the page says nothing in `on`.

- Enter, Tab and leaving save. Escape lets it be. A letter begins, Delete empties, Ctrl+C copies. Each saving is told with a way back.
- What cannot be taken stands there with why until somebody has written it anew or let it be, whether we said no (`many` is no number) or the server.
- When a colleague has written there meanwhile, that is said before anything goes over it: keep theirs, or write mine.
- What one may not write says why when it is pressed.
- `part.said(v.tongue, field, json)` is the value as text, in the language of whoever reads.

## A text

`part/prose.blood` is a text as data: lines, and what each stands in. `prose.read(prose.Kept { body, blocks })` reads what the server has of a note or a task, and `prose.kept(lines, was)` gives what it is to have, with every block that nobody touched byte for byte as it was. `part/prose_words.blood` is the same in words with Markdown's marks. `part/written.json` is what the old editor makes of each block and mark, written by its own test, and the tests here hold all of that there and back.

`part.read_text(title, prose.Kept { body, blocks })` is what one reads of it: without the empty rows of old letters, without its title once more, and of a long one the beginning, with `is_cut`. `part.written_text(mut v, lines)` draws it. To write in one, ask for the draft first, since what has just been written comes in there, and then for what goes by it:

```blood
let draft = part.draft(mut v, "note ${c.id}")
let sends = if draft.is_empty() { web.nothing() } else { web.sends(draft.text, "", web.say(Msg.Write { text: draft.text.now.clone() })) }
part.writer(mut v, t"Write a note", draft, sends)
```

In `on`, `prose.kept(prose.drafted(text), prose.Kept {})` is the `body` and the `blocks` that the server gets. All that a hand does in it is data (`prose.Did`), and `part/prose_write.blood` says what becomes of the text. In a test `p.writes("Write a note", "Called\nand more")` types, `p.asks("Write a note", "deleteContentBackward")` is what a browser asks, and `p.holds` is what stands there.

A text that is there already is `part.text_of(mut v, "note", r, t"Text")`, where `r` has its `body` and `blocks`. It is written in where it stands and saves itself when somebody rests, without a word to the page. What has not been saved lies in the browser, so it is there without a line, when the tab was closed and in another window. When a colleague has written in the same text, both are kept (`prose.merged`), and only where two wrote other words in the same place do both stand after each other. In a test `p.rests("Text")` is when somebody has not written for a second.

Whom somebody names after `@`, and what a line can be after `/`, is looked for by the part itself. A picture or a file that is dropped, pasted or picked in a text goes to the server at once and stands where the caret is. Until its text is saved nobody else sees it. The words wait for no file: a text is saved without those that are still on their way (`prose.is_lacking`), and once more with each that has come, which is put on it in the same call (`d.puts_on`). A new note gives the rest of that to the text itself with `d.goes_on_with(name, prose.left(..))`, so it goes on wherever somebody is by then, and in another tab when this one has been closed. A text that may hold less than all has `only`, such as `["bulletList", "bold", "link"]`, and nothing else gets in, however it comes. Whoever holds a text themselves, such as a letter, draws it with `part.written_in`, and can put things of its own in it with `prose.Did.Puts`.

The browser puts letters into a line by itself, since that is what an IME, a mended spelling and the keyboard of a phone need, and `host/writes.ts` tells what the line says afterwards. Before anything else, such as a new line or a paste, the browser is stopped and Blood does it. Where a browser does more than letters without asking, it is taken back. A line in which a word is being composed is not touched.

## A letter to many

`part/letter.blood` is a letter, or the design that letters follow, as data: sections, their columns and the parts in those. All that is done to one (`places`, `doubles`, `in_columns`) is a function there, and what stands in a part is kept as the server has it. `part/letter_dials.blood` says what one can change of each thing in it.

Nobody here says how it looks. `letter/` is a small program, `letter.wasm`, whose whole work is the server's `scope.designer.drawn`. The browser fetches it when somebody opens the first letter, and `host/letter.ts` puts what it draws into a page of its own, so that a phone's width holds in it. A view gives it with `.Attr("letter", l.asked(brand, values, marks, dark))` on an `iframe`, and what the server has drawn with `.Attr("letter-page", html)`, which stands there until `v.has("letter")`. `letter/drawn.json` has the hash of 32 letters: `letter/draw_tests.blood` holds the server to it, and `letter/letter.test.ts` the program that has been built. When the server is to draw otherwise, the failing test says what belongs there.

## A page

Most pages are a list. One of any kind is there without a line of ours: `/deal`, `/task`, or a kind that a company has made itself (`page/any.blood`). It has the server's fields as columns, saved views as its first line, and grouping, filters of which all or any one has to fit (`page/rules.blood`), a figure of one's own choice below each column (`page/sums.blood`), picking several or all, copying them as they are read, what one does with a row and the record beside it. All that somebody does with it stands in its address (`ListAt`).

A page with more to say gives a `Lay` to the same list. `page/customers.blood` is one, with headings from `customers.standing`, columns that are no fields, and lists of its own:

    s.list.asks(at, lay, mut d)
    s.list.draws(at, lay, mut v) { v, r, key => a_column_of_mine(mut v, r, key) }

A record of any kind is `page/record.blood`, beside its list and with `full=yes` by itself. Under its name stands what says what it is, then the next step, a place to write, and all that has happened. At its side stands whatever leads to it from another kind, as the server's fields say it: a field `links` that reads `person.company`, or `about.item about.target` when a third record joins the two. In what order, and which fields first, comes from how the company has laid out the page of that kind. `part.address_of(kind, id)` is where it stands by itself. A page that opens records has an `Open` in its state and `One { said: OpenSaid }` among what is said in it, and gives a `Way` for where its presses lead:

    s.one.asks("task", at.open, mut d)
    s.one.draws(way, .None, [], mut v)

Anything else is a file in `page/` and a line in `main.blood`, with four things, and every field in them something that it is from the beginning:

- **rows**, `web.Record` or a struct with `@derive(std.Json, web.Row)`, whose fields are what the server is asked for and are called what they are there;
- **an address**, a struct of texts. `open` stands in the path, the others behind the question mark, and back and forward work by themselves;
- **a state**, and an enum of **what is said** in it, whose fields have names, since an agent says the same;
- **`asks`, `on` and `view`.** `d.find(mut s.rows, scope.Find { .. })` in `asks` is all it takes: what comes is kept true. `part.each` and `part.table` draw it, and ask what to say while there is none. Rows go at once when the question is about another record. `d.change([..], t"Note written.")` in `on` shows at once, says so with a way back, and goes back with the server's sentence when it is refused.

**What can be done with a record is said once**, in `part/deed.blood`: its name, its key, a sentence, whether it can be taken back, and `how`, which gives nothing when it cannot be done now. A row, a menu, a key, the line, the page of keys and an agent take it from there.

    Deed { name: "trash", words: t"Move to trash", sign: .Trash, undo: .Back, how: { k, on => .. } }

`part.can(k, part.On { r, opens })` is all of it for one record, as menu lines, and `part.can_one("trash", k, on)` one of them. What it writes is said with `web.does(part.Do.Trash { .. })`. The site hears that and not the page, so it works wherever somebody is, and `scope.does({ Trash: { kind, ids } })` in the browser is the same. A `web.Site` says `does: .Some(part.does)`, in a test too.

**The same words everywhere.** Companies (Företag) lives at `/customers`. Links to `/companies` open the same list. Search (Sök) finds text, Filter (Filtrera) sets rules. Save (Spara) saves a note. Search for Inbox (Inkorg) or Tasks (Uppgifter) to open Today (I dag), or Shared inbox (Delad inkorg) for the conversations the team shares.

**Search** (Ctrl K, `page/line.blood`) lies over every page as `web.Site.over`. It holds the names of companies, people and deals while it is open, so a letter is answered without the server, and the server adds the rest below. A deed is in it by itself, and on the page of keys (`?`) when it has one. A page says what is open or picked with `v.about = [kind, id, ..]`, and `part.was_opened(mut v, link)` that somebody has opened a record, for "Recent".

What a deed needs to know first, it opens: `How { body: .Days(act) }` is a calendar, and the act has `web.TYPED` where the day goes. What only one page has stays a `part.Item` there.

**What is slow in a browser:** a style that asks what an element holds (`:has(..)`), since every cell is asked again at each change, and a drawing from another file (`<use href="/signs.svg#..">`), which is read again whenever new ones are drawn. Both doubled the time of a press. What only shows works out nothing for changing it, since there are hundreds of them.

**Something new** is an action with `body: .New(part.Newly { kind, given, leads, .. })`, and `part.new_one(k, words, newly)` gives it, or nothing where a form cannot make one. The form asks for what it is called and for every field that the kind says is needed, one after the other, and leaves out what is given already: what the list is filtered to, the lane, whose it is, what has a usual value. It opens when the server has it. When the server says no the form stands there with all that was written, and why at the field that it is about. What needs more than a field can hold, such as a design or a mailing, has a maker of its own and gives it to its list as `Lay { makes: .Some(item), .. }`. The part `makes` of the play makes one of every kind that a role may make.

**A list is a board** with `looks=board` in its address, in a saved view, or with `Tab { looks: "board", .. }` for one that begins as one. It is by what the list is grouped by, or by the kind's `stage` or `state`. What the tab's test leaves out, such as won and lost, stands as closed lanes at the side. A card shows the name, the first column that says more, a sum or a day, and the owner. Where the kind has a `place` that can be set, cards keep the places that they are put in.

**And a calendar** with `looks=calendar`, a month or with `per=week` a week of it, by what the list is grouped by when that is a day, or by the day that the kind has something to do on (`days_by` in `page/days.blood`). A list that is grouped by a day has headings for as long as `per` says: `day`, `week`, `month`, `quarter` or `year`.

## A test

Without a browser, in milliseconds. `page/customers_tests.blood` has them all.

```blood
let p = web.trial(site, "/customers", [("company", companies())], kinds: kinds())
p.press("Stenvik Energi")
p.press("Name: Stenvik Energi")
p.types("Name", "Stenvik Kraft")
p.keys("Name", "Enter")
assert p.shows("Stenvik Kraft")
p.refuses("Somebody was first.")
p.settles()
assert p.shows("Stenvik Energi")
```

`p.with_server()?` holds what a page asks for against the fields that the server names.

`hand/` presses at random: it opens a page with an invented company behind it, does what people do in any order and lets the answers come late, lost or refused. After each step nothing typed may be gone without a word, no two things have one key, and in the end the same address opened anew shows the same. It says what broke as a number and the few steps that it takes, which make the test. `hand/take.ts` writes down anew what the server says when kinds or answers have changed.

## The host

`host/host.ts` does what a browser gives to nobody but a script: it touches the page as it is told, says what a hand, the server and the clock do, and holds the line to `/live`. It never touches a field that somebody is writing in, unless the page has made it something else. `host/hands.ts` is dragging, widening and holding still. `scope.say({ Filter: { words: "sten" } })` and `scope.state()` in the browser are for an agent.

When the program ends by a mistake, of ours or of the browser, nobody is to notice. After everything that happens the host takes a copy of what somebody would miss, and begins the program anew from the last one: with the same address, the same drafts and open parts, and the caret where it was. What was on its way goes again with the same id, and is done once. It hears once more what it fell on, and when it falls on that again it goes on without. When it falls four times in ten seconds though nobody does anything, the page says that it has stopped. The browser's console has each of them. So all that a part has for itself can be written as JSON and read again, and what is worked out from rows is left out of it, as `part.Shown` is.

## Giving out a release

Scope checks the colleague’s email against the company setting `screens.for` on every request under `/next/`, including for each file. The setting starts empty. For a server of your own set `SCOPE_NEXT` to the absolute path of `screens/dist` after `screens/make`. The image and `./deploy build` do this for you. A browser asks for the page each time. It can keep every other file of the release for a year, privately, since each has a hash of its content in its name. The page names its files so a tab stays on its release. On a server of your own the older files stay beside the database. At Cloudflare, deploy from the same folder and keep `cloud/.deployed` between releases. That is where `./deploy` keeps these private files for a day after they change, outside the public list of releases.

During a rollout the page can try both its script and program again. Its small opener in `host/open.ts` runs as written, so use only TypeScript that a browser reads as is. The build checks its exact hash against the script policy in `server/base/screens.blood`.

One program serves every page. A new page gets a line in `main.blood`, the home page first. Only `screens/make quick` includes the examples at `/parts`. For a release, `make` asks the program for its first draw at each address. The browser shows that frame straight from the page while it fetches the program and the first answer. Going to another page needs no other program.

See [what comes with a page](SIZE.md) for the sizes of the programs and how to find the functions that cost most.

If a reply is lost, the call goes again with the same id. Writes wait in order in the open tab. After a 401 only a check of who is signed in may go out until the same colleague is back. A newer release leaves the tab alone. Keep anything that should survive closing it with `v.kept`, which is the same in all tabs of the browser.

## Two faults in Safari

Both were found in December 2026 with Playwright's WebKit, on Linux. Whether an iPhone has them has not been tried.

- **Safari 26.4 loses half of a value of 128 bits** on its way into a function, once that function has run for a while. Half of every new id was zeros then, and what was written about a record came back as unknown. WebKit 27.2 does not. So `make` builds the program without SIMD (`BLOOD_CPU=-mno-simd128`), which costs 25 KB, and refuses one that has any. It can go when nobody has a Safari older than 27.
- **Safari 26.0 computes wrongly now and then while it compiles in the background**, in about one start of a thousand: a value is another one, and mostly the program falls on it. Nothing in how the program is built holds that off. The host begins it anew, and the server checks what stood there before. The WebKit that calls itself 26.4 does not do it. A fall that comes only in `webkit@1.54.2`, and not when the same is told again, is this one.

`play.ts ids` looks for what such a fault does and not for its cause: it writes 1,500 notes in one start and looks at every id.

## Every day

| | |
|---|---|
| `screens/try` | what the compiler says and all tests, in some 15 seconds. `screens/try web` is the framework alone, `screens/try page/customers_tests.blood -k note` one test |
| `screens/hand/press` | twenty seconds of a hand that presses at random, from another number each time. `300` for so many seconds, `again 4711` for one that broke |
| `./start company -- screens/dev.ts` | the screens with the invented company. What is changed is there in two seconds, with the state as it was |
| `screens/make` | what people get, in `dist/`, and with `quick` in two seconds and larger |
| `./start company -- screens/books.ts` | a year of invented bookkeeping, notes and mail, so that customers stand under every heading |
| `./start company -- screens/letters.ts` | mail to many: a design, mails that are written, one that waits and six that went |
| `./start company -- screens/mailed.ts` | presses a mailing through as its owner does, and counts the letters that the pretended outside took |
| `./start company -- screens/see.ts /customers 390 dark` | a picture in `.look/` |
| `screens/play` | builds the release, makes a fresh company with the books filled in, and plays through all the screens with axe. It takes its own ports and leaves an open company alone |
| `screens/play --built` | the same with the release already in `screens/dist`. Give the names of parts to play those alone, as in `screens/play --built record halves` |
| `screens/play --heads` | the heads of fifty pages at 950 pixels, one below the other in `.look/HEADS-950.png`. Use `screens/play --built --heads` to reuse the release. |
| `./start company -- screens/play.ts` | plays through all of it, with axe. `env BROWSER=webkit@1.60.0` before it is Safari 26.4, the oldest that is tried, `webkit` the newest, and `firefox@1.54.2` Firefox 140 |
| `./start company -- screens/writing.ts` | writes as people do, with a word that is composed, what is copied and a colleague who changes something meanwhile, in the engine that `BROWSER` says |
| `screens/play --built --keys` | after `screens/make`, 32 keys each in Customers, Today, a record and a note, with 1,261 people and 6,452 notes in a fresh company. From keydown to the painted frame, at a quarter of the processor |
| `./start company -- screens/measure.ts visits` | cold and warm visits through the server itself, after `screens/make` and with the invented seller named in `screens.for` |
| `env FELL=1` before `play` | writes down all that the program is told when it falls, for `page/fell_tests.blood`, which tells it again and says where |
| `./start company -- screens/measure.ts` | how quick it is with the processor at a quarter, and the first page over "Fast 4G" |

`screens/play` needs no other window. Use it through `heph screens/play` from the clone. The browser part takes about a minute on a busy machine. A failure says where the page stood and what the last calls and answers were, and gives the path to a picture of each open tab of that part in `.look/`.

For `see.ts`, `play.ts` and `measure.ts` against a company that is already there, `SCREENS_PORT=18777 ./start company -- screens/dev.ts still` stands in another window with what `make` has made.
