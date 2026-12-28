# Parts

What pages are put together of. All of them stand on `/parts` in each of their states, when `screens/dev.ts` runs. Look there before you make one: each thing is made once.

## How one is made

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

- **A look says only what is in `web/css.blood`**: its colours, sizes, spaces and corners have names, and another one does not compile. The signs are drawn in `part/signs.svg` and named in `part/sign.blood`.
- **Theirs hangs to the left, ours to the right**: `part.contact` is somebody at a customer, `part.colleague` one of us, and you are solid. A main button has our corner too, since it is you who does it.
- **A day is written in one way**, `Mon 28 Dec`, and what people type for one, for a time or for a sum is understood in `part/said.blood`.
- **Below 600 pixels** `v.narrow` holds. A look has `.Narrow` and `.Broad`, and a column of a table says with `spot` where it stands in a row of two lines.

- **`t"..."` is words of ours**, and `v.say` says them. A name from the database is a `str`, for `v.text`. One does not pass for the other. `t"$n [note|notes] by $day"` knows numbers, days, moments and sums. The Swedish of what you add stands in a file of your part, `words/NAME.txt`, and a test says what lacks it. `sv.txt` has the older ones, and nobody adds there.
- **A state of its own** is `let open = v.own("open", false)`, asked for inside the part's element. `open.now` is what it is, `open.set(true)` something to give to a button. `v.kept("name", ..)` stays in the browser. One that is more than set, such as columns, has an `on` and is asked for with `v.part` (`part/table.blood`).
- **What a button does is a value**: `web.say(Msg.Open { id })`, `web.go(address)`, `open.set(false).and(..)`. What is typed, picked or dropped comes where `web.TYPED` stands: `web.say(Msg.Rename { id, name: web.TYPED })`.
- **What somebody writes is never lost.** A text is sent with `web.sends(draft, "", web.say(..))`: the field is free at once, this browser keeps the words until the server has them, and they stand there again with the reason when it says no. What goes along with it, such as a day, is `v.along(..)` and `web.sends_along(..)`. What is asked for in a small form that somebody opens is `let name = part.begun(mut v, "what it is")`: `name.text` stands in the field, `name.types()` hears it, and `name.goes(act)` sends it. It is there again when they open the form next, with `part.begins_again(mut v, name.was_there, name.clears())` beside it. A secret is `v.own`, which is kept nowhere. What is typed belongs to a record, so `part.panel` and `part.value` want its id. In a field Ctrl+Z is the field's.
- **A page that saves by itself**, such as one with a letter, sends with `s.call = d.sends_own(steps, 400, s.call)`: letters that follow each other go as one, and `d.fate(s.call)` says in `asks` what became of it. `d.keep(name, text)` has the browser keep something until it is kept as `""`, also when the tab is closed, and `d.kept(name)` reads it.
- **Files** are dropped or pasted in an element that has `.Files(web.say(Msg.Files { picked: web.TYPED }))`, or picked by a press on something in it that `.Chooses`. `d.sends_files(picked, record)` in `on` does the rest, and `v.files` are those on their way.
- **A picture for a letter** comes in the same way, and `d.brings(picked)` has the browser make one of it that all mail programs show, or cut one that is there anew (`host/picture.ts`). `d.fate(call)` says how it goes, and `d.brought(call)` what it has become.
- **Dragging, widening and menus** are set on an element (`web.drags`, `web.widens`, `.Menu`), and work by mouse, finger and keyboard. A finger holds still for a moment before it drags, but for what has `data-grip`: that is held at the touch, and the arrows alone move what it is on.
- Call a body in one place. A small part such as `v.el` needs `@inline` when the body uses the current item of a loop. Leave it off `List.draws` and `part.table` so the pages share the code that draws their rows.
- `sorry_shown` puts it on the page `/parts`, by day and by night, at rest, under the pointer, pressed and with the keyboard.

**What is slow in a browser:** a style that asks what an element holds (`:has(..)`), since every cell is asked again at each change, and a drawing from another file (`<use href="/signs.svg#..">`), which is read again whenever new ones are drawn. Both doubled the time of a press. What only shows works out nothing for changing it, since there are hundreds of them.

## The value of a field

`part.told(mut v, "company", "owner", r)` is one field of a record on a line, `part.title` the same over it, and `part.value(mut v, kind, field, r)` the value alone, wherever it stands. `r` is a `web.Record`, and `web.record_of(row)` makes one of a row. The field is taken as the server describes it, so one that a company has made itself is shown and changed without a line of ours, and the page says nothing in `on`.

- Enter, Tab and leaving save. Escape lets it be. A letter begins, Delete empties, Ctrl+C copies. Each saving is told with a way back.
- What cannot be taken stands there with why until somebody has written it anew or let it be, whether we said no (`many` is no number) or the server.
- When a colleague has written there meanwhile, that is said before anything goes over it: keep theirs, or write mine.
- What one may not write says why when it is pressed.
- `part.said(v.tongue, field, json)` is the value as text, in the language of whoever reads.

To write in a text, or in a letter to many, read [WRITING.md](WRITING.md).
