# Pages

## Three sorts of page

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

## What can be done with a record

It is said once, in `part/deed.blood`: its name, its key, a sentence, whether it can be taken back, and `how`, which gives nothing when it cannot be done now. A row, a menu, a key, the line, the page of keys and an agent take it from there.

    Deed { name: "trash", words: t"Move to trash", sign: .Trash, undo: .Back, how: { k, on => .. } }

`part.can(k, part.On { r, opens })` is all of it for one record, as menu lines, and `part.can_one("trash", k, on)` one of them. What it writes is said with `web.does(part.Do.Trash { .. })`. The site hears that and not the page, so it works wherever somebody is, and `scope.does({ Trash: { kind, ids } })` in the browser is the same. A `web.Site` says `does: .Some(part.does)`, in a test too.

What a deed needs to know first, it opens: `How { body: .Days(act) }` is a calendar, and the act has `web.TYPED` where the day goes. What only one page has stays a `part.Item` there.

## The same words everywhere

Companies (Företag) lives at `/customers`. Links to `/companies` open the same list. Search (Sök) finds text, Filter (Filtrera) sets rules. Save (Spara) saves a note. Search for Inbox (Inkorg) or Tasks (Uppgifter) to open Today (I dag), or Shared inbox (Delad inkorg) for the conversations the team shares.

## Search

It (Ctrl K, `page/line.blood`) lies over every page as `web.Site.over`. It holds the names of companies, people and deals while it is open, so a letter is answered without the server, and the server adds the rest below. A deed is in it by itself, and on the page of keys (`?`) when it has one. A page says what is open or picked with `v.about = [kind, id, ..]`, and `part.was_opened(mut v, link)` that somebody has opened a record, for "Recent".

What has a name of its own stands first: a place, a page of settings, what can be done, a record, something new. The other words that people have for these (`part/before.blood`) and the names of tabs only fill what that leaves empty. They come below it, but a word in full stands before a place or an action that is only called something that begins so (`Rapporter` is Figures, not Rapportera ett problem). They wait for the server's answer, and lead to nothing that writes at once unless the whole word is there. `page/first_place_tests.blood` holds that for every name and word and each beginning of them.

## Something new

It is an action with `body: .New(part.Newly { kind, given, leads, .. })`, and `part.new_one(k, words, newly)` gives it, or nothing where a form cannot make one. The form asks for what it is called and for every field that the kind says is needed, one after the other, and leaves out what is given already: what the list is filtered to, the lane, whose it is, what has a usual value. It opens when the server has it. When the server says no the form stands there with all that was written, and why at the field that it is about. What needs more than a field can hold, such as a design or a mailing, has a maker of its own and gives it to its list as `Lay { makes: .Some(item), .. }`. The part `makes` of the play makes one of every kind that a role may make.

## A list as a board or a calendar

It is a board with `looks=board` in its address, in a saved view, or with `Tab { looks: "board", .. }` for one that begins as one. It is by what the list is grouped by, or by the kind's `stage` or `state`. What the tab's test leaves out, such as won and lost, stands as closed lanes at the side. A card shows the name, the first column that says more, a sum or a day, and the owner. Where the kind has a `place` that can be set, cards keep the places that they are put in.

And it is a calendar with `looks=calendar`, a month or with `per=week` a week of it, by what the list is grouped by when that is a day, or by the day that the kind has something to do on (`days_by` in `page/days.blood`). A list that is grouped by a day has headings for as long as `per` says: `day`, `week`, `month`, `quarter` or `year`.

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

`hand/` presses at random: it opens a page with an invented company behind it, does what people do in any order and lets the answers come late, lost or refused, and a new release while somebody writes. After each step nothing typed may be gone without a word, no two things have one key, and in the end the same address opened anew shows the same. It says what broke as a number and the few steps that it takes, which make the test. `hand/take.ts` writes down anew what the server says when kinds or answers have changed.
