# Texts and letters

## A text: a note, a task, a mail

`part/prose.blood` is a text as data: lines, and what each stands in. `prose.read(prose.Kept { body, blocks })` reads what the server has of a note or a task, and `prose.kept(lines, was)` gives what it is to have, with every block that nobody touched byte for byte as it was. `part/prose_words.blood` writes the same in words with Markdown's marks, `part/prose_read.blood` reads them line by line, and `part/prose_marks.blood` the marks within a line. `part/written.json` is what the old editor makes of each block and mark, written by its own test, and the tests here hold all of that there and back.

`part.read_text(title, prose.Kept { body, blocks })` is what one reads of it: without the empty rows of old letters, without its title once more, and of a long one the beginning, with `is_cut`. `part.written_text(mut v, lines)` draws it. To write in one, ask for the draft first, since what has just been written comes in there, and then for what goes by it:

```blood
let draft = part.draft(mut v, "note ${c.id}")
let sends = if draft.is_empty() { web.nothing() } else { web.sends(draft.text, "", web.say(Msg.Write { text: draft.text.now.clone() })) }
part.writer(mut v, t"Write a note", draft, sends)
```

In `on`, `prose.kept(prose.drafted(text), prose.Kept {})` is the `body` and the `blocks` that the server gets. All that a hand does in it is data (`prose.Did`), and `part/prose_write.blood` says what becomes of the text. In a test `p.writes("Write a note", "Called\nand more")` types, `p.asks("Write a note", "deleteContentBackward")` is what a browser asks, and `p.holds` is what stands there.

A text that is there already is `part.text_of(mut v, "note", r, t"Text")`, where `r` has its `body` and `blocks`. It is written in where it stands and saves itself when somebody rests, without a word to the page. What has not been saved lies in the browser, so it is there without a line, when the tab was closed and in another window. When a colleague has written in the same text, both are kept (`prose.merged`), and only where two wrote other words in the same place do both stand after each other. In a test `p.rests("Text")` is when somebody has not written for a second.

A confidential note stays plain words until today's screens are gone (`page/case.blood`), and is not written in the writer: colleagues read it there every day, and what a mark is kept as, such as `**so**`, would stand in it.

A text has no row of tools. What is done to words stands over those that are marked, or right above the keyboard while somebody writes by finger: Blood draws it in the box of the text (`data-bar`), and `host/over.ts` shows it and puts it in its place. What comes in, what it is, when it was and what sends it stand in one row under it (`part.Foot`).

Whom somebody names after `@`, and what a line can be after `/`, is looked for by the part itself. A picture or a file that is dropped, pasted or picked in a text goes to the server at once and stands where the caret is. Until its text is saved nobody else sees it. The words wait for no file: a text is saved without those that are still on their way (`prose.is_lacking`), and once more with each that has come, which is put on it in the same call (`d.puts_on`). A new note gives the rest of that to the text itself with `d.goes_on_with(name, prose.left(..))`, so it goes on wherever somebody is by then, and in another tab when this one has been closed. A text that may hold less than all has `only`, such as `["bulletList", "bold", "link"]`, and nothing else gets in, however it comes. Whoever holds a text themselves, such as a letter, draws it with `part.written_in`, and can put things of its own in it with `prose.Did.Puts`.

The browser puts letters into a line by itself, since that is what an IME, a mended spelling and the keyboard of a phone need, and `host/writes.ts` tells what the line says afterwards. Before anything else, such as a new line or a paste, the browser is stopped and Blood does it. Where a browser does more than letters without asking, it is taken back. A line in which a word is being composed is not touched.

## A letter to many

`part/letter.blood` is a letter, or the design that letters follow, as data: sections, their columns and the parts in those. All that is done to one (`places`, `doubles`, `in_columns`) is a function there, and what stands in a part is kept as the server has it. `part/letter_dials.blood` says what one can change of each thing in it.

Nobody here says how it looks. `letter/` is a small program, `letter.wasm`, whose whole work is the server's `scope.designer.drawn`. The browser fetches it when somebody opens the first letter, and `host/letter.ts` puts what it draws into a page of its own, so that a phone's width holds in it. A view gives it with `.Attr("letter", l.asked(brand, values, marks, dark))` on an `iframe`, and what the server has drawn with `.Attr("letter-page", html)`, which stands there until `v.has("letter")`. `letter/drawn.json` has the hash of 32 letters: `letter/draw_tests.blood` holds the server to it, and `letter/letter.test.ts` the program that has been built. When the server is to draw otherwise, the failing test says what belongs there.
