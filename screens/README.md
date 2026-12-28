# The new screens

Pages in Blood that run in the browser. Five minutes here, and then the README of the folder that you work in.

The state is data, what happens is data, and a page is a function of the state:

    something happens → `on` makes another state of it → `asks` says what that wants to know → `view` draws it → the browser is told of what has changed

| | |
|---|---|
| `page/` | the pages, and how one is made and tried: [page/README.md](page/README.md) |
| `part/` | what pages are put together of, from a button to a table: [part/README.md](part/README.md). Writing in a text and in a letter to many: [part/WRITING.md](part/WRITING.md) |
| `web/` | the small framework under them. It goes away when Blood's own comes, so a page knows only `web.` and `part.` |
| `host/` | the TypeScript that a browser gives to nobody but a script, giving out a release, and two faults in Safari: [host/README.md](host/README.md) |
| `letter/` | the small program that draws letters to many |
| `words/` | the Swedish, a file for each part. `sv.txt` has the older ones, and nobody adds there |
| `hand/` | a hand that presses at random until something breaks |
| `BRAND.md` | [how Scope looks and speaks](BRAND.md): colours, letters, room, words. Read it before you draw or write anything that a person sees |
| `main.blood` | which page stands at which address |

The first line of each file says what is in it: `head -1 screens/page/*.blood`.

## Your first change

1. `./start company -- screens/dev.ts` stands with an invented company behind it, and says where. What you change is there in four to ten seconds, the longer the more places use it, with the state as it was.
2. Look at `/parts` before you make something. Each thing is made once.
3. Write a test beside it, as in `page/customers_tests.blood`, and run it with `screens/try page/customers_tests.blood -k note`.
4. `screens/try` is all tests, and `screens/hand/press` twenty seconds of the hand.
5. `screens/play --built lists` plays one part in a browser. `screens/play` is all of it.

## Where to go

| You want to change | Go to |
|---|---|
| what can be done with a record: a line in a menu, a key, a way back | `part/deed.blood` |
| how a field is shown, read or changed | `part/value.blood`. What people type for a day or a sum: `part/said.blood` |
| what a list of a kind shows when nobody has said anything | `USUAL` in `page/list.blood` |
| what a list asks for, its headings and its order | `page/list.blood` |
| how a list looks and what it hears | `page/listed.blood`, and its rows `part/table.blood` |
| the head of a list: tabs, whose, search, what is offered | `page/list_head.blood` |
| what is picked, and how it is copied | `page/picked.blood` |
| filters, saved lists, figures below columns, a file of a list | `page/filtered.blood` and `page/rules.blood`, `page/saved.blood`, `page/sums.blood`, `page/export.blood` |
| a board, a calendar | `page/board.blood` and `part/board.blood`, `page/days.blood` |
| the page of a record | `page/record.blood`. What has happened: `page/told.blood`. What stands at its side: `page/sides.blood`. How a company has laid it out: `page/arranged.blood` |
| what somebody is asked for when they make something new | `part/newly.blood` |
| the places at the side | `part/side.blood`. Among the settings: `part/settings.blood` |
| what Ctrl K finds | `page/line.blood` |
| Today, the shared inbox, a mail | `page/today.blood`, `page/team.blood`, `page/mail.blood` |
| mail to many | `page/mailings.blood`, `page/mailing.blood`, `page/lists.blood`, and the letter itself `page/letter.blood` |
| charts and dashboards | `page/figures.blood`, `part/chart.blood`, `part/groups.blood` |
| a colour, a size, a space | `BRAND.md` first, and then `web/css.blood`. A sign: `part/sign.blood` |
| what is asked of the server and when | `web/data.blood` |
| a whole page | a file in `page/`, a line in `main.blood`, and [page/README.md](page/README.md) |

## What holds everywhere

- **A page explains nothing.** [BRAND.md](BRAND.md) says how Scope looks and speaks.
- **`t"..."` is words of ours**, and a test says what lacks its Swedish. A name from the database is a `str`. One does not pass for the other.
- **What somebody writes is never lost**: not by a closed tab, a refusal or a line that is away. `part/README.md` says how that comes by itself.
- **Nothing is offered that whoever sits there may not do.** `k.may` and `v.bars(kind)` say so.
- **Everything goes by keyboard, by mouse and by finger**, at 390, 950 and 1440 pixels, by day and by night.
- **No question is asked twice** for what stands there already. What comes is kept true by itself.
- **TypeScript is only in `host/`.** A page needs none.

## Every day

| | |
|---|---|
| `screens/try` | what the compiler says and all tests, in some 15 seconds. `screens/try web` is the framework alone, `screens/try page/customers_tests.blood -k note` one test |
| `screens/hand/press` | twenty seconds of a hand that presses at random, from another number each time. `300` for so many seconds, `again 4711` for one that broke |
| `./start company -- screens/dev.ts` | the screens with the invented company. What is changed is there in four to ten seconds, nearly all of them the compiler's, with the state as it was |
| `screens/make` | what people get, in `dist/`, and with `quick` in some ten seconds after a change, and larger |
| `./start company -- screens/see.ts /customers 390 dark` | a picture in `.look/` |
| `screens/play` | builds the release, makes a fresh company with the books filled in, and plays through all the screens with axe. It takes its own ports and leaves an open company alone |

And now and then:

| | |
|---|---|
| `./start company -- screens/books.ts` | a year of invented bookkeeping, notes and mail, so that customers stand under every heading |
| `./start company -- screens/letters.ts` | mail to many: a design, mails that are written, one that waits and six that went |
| `./start company -- screens/mailed.ts` | presses a mailing through as its owner does, and counts the letters that the pretended outside took |
| `./start company -- bun screens/loop.ts` | how long a change to a part takes until it stands in the browser, and whether the state is as it was. It changes `part/button.blood` and puts it back |
| `./start company -- bun screens/winter.ts` | a brand, a design, a picture and a letter that somebody has begun, for whoever looks at the designer |
| `./start company -- bun screens/held.ts` | an answer to a customer that is held, withdrawn and sent, and what arrived at the invented mail server |
| `./start company -- bun screens/mail.ts` | a personal mail through the invented Gmail: one in Sent, with its copy and its signature |
| `./start company -- bun screens/files.ts` | files that are looked at where they lie: a table, a workbook, a Word document, and what is too large |
| `./start company -- bun screens/bar-lists.ts` | presses each bar of some 2,500 charts, and counts whether the list behind it has as many |
| `screens/play --built` | the same with the release already in `screens/dist`. Give the names of parts to play those alone, as in `screens/play --built record halves` |
| `screens/play --kept` | how many letters are lost while the program falls, is exchanged, stops or goes with the page. `BROWSER` says in which browser, and a name such as `falls` which part |
| `screens/play --heads` | the heads of fifty pages at 950 pixels, one below the other in `.look/HEADS-950.png`. Use `screens/play --built --heads` to reuse the release. |
| `screens/play --built --wraps` | what takes more room than it should on any page, at 390, 950 and 1440 in both languages: more than one line, too high a row, a bar in two rows, the same words on many buttons. What is left stands in `wraps.txt`, and it only becomes less |
| `./start company -- screens/play.ts` | plays through all of it, with axe. `env BROWSER=webkit@1.60.0` before it is Safari 26.4, the oldest that is tried, `webkit` the newest, and `firefox@1.54.2` Firefox 140 |
| `./start company -- screens/writing.ts` | writes as people do, with a word that is composed, what is copied and a colleague who changes something meanwhile, in the engine that `BROWSER` says |
| `screens/play --built --keys` | after `screens/make`, 32 keys each in Customers, Today, a record and a note, with 1,261 people and 6,452 notes in a fresh company. From keydown to the painted frame, at a quarter of the processor |
| `./start company -- screens/measure.ts visits` | cold and warm visits through the server itself, after `screens/make` and with the invented seller named in `screens.for` |
| `env FELL=1` before `play` | writes down all that the program is told when it falls, for `page/fell_tests.blood`, which tells it again and says where |
| `./start company -- screens/measure.ts` | how quick it is with the processor at a quarter, and the first page over "Fast 4G" |

`screens/play` needs no other window. Use it through `heph screens/play` from the clone. The browser part takes about a minute on a busy machine. A failure says where the page stood and what the last calls and answers were, and gives the path to a picture of each open tab of that part in `.look/`.

The scripts for held answers, mail, files and bars write, so they want `SCREENS_TRIAL=1` and a fresh company. They, `see.ts`, `play.ts` and `measure.ts` go against screens that stand already: `SCREENS_PORT=18777 ./start company -- screens/dev.ts still` stands in another window with what `make` has made.
