# Under the pages

## What the TypeScript does

`host/host.ts` does what a browser gives to nobody but a script: it touches the page as it is told, says what a hand, the server and the clock do, and holds the line to `/live`. It never touches a field that somebody is writing in, unless the page has made it something else. `host/hands.ts` is dragging, widening and holding still. `scope.say({ Filter: { words: "sten" } })` and `scope.state()` in the browser are for an agent.

When the program ends by a mistake, of ours or of the browser, nobody is to notice. After everything that happens the host takes a copy of what somebody would miss, and begins the program anew from the last one: with the same address, the same drafts and open parts, and the caret where it was. What was on its way goes again with the same id, and is done once. It hears once more what it fell on, and when it falls on that again it goes on without. When it falls four times in ten seconds though nobody does anything, the page says that it has stopped. The browser's console has each of them. So all that a part has for itself can be written as JSON and read again, and what is worked out from rows is left out of it, as `part.Shown` is.

What somebody writes meanwhile is in the browser's own field before a program hears of it, and `owed.ts` sees to it that none of it is lost. The old page stays until the new one has the same field, and is `aria-busy` for that long: letters go on into it, also a word that is being composed, while keys and presses do nothing. In a text a new line and what is taken away across lines is done to the page itself meanwhile (`acts` in `writes.ts`), so all that somebody has written stands there and nowhere else. Then the next program is told of the lines that say something else, as if they had just been typed, and of each new one by an Enter at the end of the one before. When a page stops for good it takes no more letters, and those that it had are there again once it is loaded anew. `lines.ts` says where a line goes back when a colleague has written in the same text meanwhile: theirs stays, and what has no place any more stands last on a line of its own. Letters go back only on the page that they were written on. The tab writes down only what this browser keeps anyway: such a field has `data-keeps`, which comes by itself where what is typed goes into something kept, and has to be said where it goes to the page as a message. So a secret or a confidential note is written nowhere. `screens/play --kept` counts the letters that are lost while all of this happens to somebody who types as fast as a browser takes it.

## Giving out a release

Scope checks the colleague’s email against the company setting `screens.for` on every request under `/next/`, including for each file. The setting starts empty. For a server of your own set `SCOPE_NEXT` to the absolute path of `screens/dist` after `screens/make`. The image and `./deploy build` do this for you. A browser asks for the page each time. It can keep every other file of the release for a year, privately, since each has a hash of its content in its name. The page names its files so a tab stays on its release. On a server of your own the older files stay beside the database. At Cloudflare, deploy from the same folder and keep `cloud/.deployed` between releases. That is where `./deploy` keeps these private files for a day after they change, outside the public list of releases.

During a rollout the page can try both its script and program again. Its small opener in `host/open.ts` runs as written, so use only TypeScript that a browser reads as is. The build checks its exact hash against the script policy in `server/base/screens.blood`.

One program serves every page. A new page gets a line in `main.blood`, the home page first. Only `screens/make quick` includes the examples at `/parts`. For a release, `make` asks the program for its first draw at each address. The browser shows that frame straight from the page while it fetches the program and the first answer. At a plain address, the page also has the exact first question that the program asked at both widths. It goes from the head with a new id and asks who is signed in first. The host can use the answer once, at that address and with that program. A refusal or a failed request leaves the program to ask for itself. Going to another page needs no other program.

See [what comes with a page](../SIZE.md) for the sizes of the programs and how to find the functions that cost most.

If a reply is lost, the call goes again with the same id. Writes wait in order in the open tab. After a 401 only a check of who is signed in may go out until the same colleague is back. A newer release leaves the tab alone. Keep anything that should survive closing it with `v.kept`, which is the same in all tabs of the browser.

## Letters

The host asks for the variable font when it starts. A preload in the head can hold the first drawing back for 100 ms in Chromium. The waiting frame uses the system letters while the font and the program are on the way. The rows use the font when it is ready in time. If it comes later the browser keeps what it has drawn for that visit.

The screens use [Inter 4.1](https://github.com/rsms/inter/releases/tag/v4.1) under the name Scope Sans. The [licence](inter-OFL.txt) is also in both files. `scope.woff2` carries printable ASCII and ` £©«®°·»ÄÅÉÖ×äåéö–—‘’“”•…€←↑→↓−`, beginning with a non-breaking space. `latin.woff2` carries the other 289 characters of the Latin set. The ranges in `index.html` let a name such as Łukasz bring in the letters it needs.

To divide [the source](https://github.com/rsms/inter/blob/v4.1/docs/font-files/InterVariable.woff2) again, use FontTools 4.68. Keep the weight axis and set optical size to 14. Keep `ccmp liga locl tnum kern mark mkmk rlig calt` and the copyright. Update the ranges from the character maps. Measure `letters_wide` in tenths of a pixel with `hb-shape --font-size=140 --variations=wght=500` on the uncompressed font, one letter at a time. At 14 px allow for −0.084 px of letter spacing per letter. At 12 px scale the advances without extra spacing.

## Two faults in Safari

Both were found in December 2026 with Playwright's WebKit, on Linux. Whether an iPhone has them has not been tried.

- **Safari 26.4 loses half of a value of 128 bits** on its way into a function, once that function has run for a while. Half of every new id was zeros then, and what was written about a record came back as unknown. WebKit 27.2 does not. So `make` builds the program without SIMD (`BLOOD_CPU=-mno-simd128`), which costs 25 KB, and refuses one that has any. It can go when nobody has a Safari older than 27.
- **Safari 26.0 computes wrongly now and then while it compiles in the background**, in about one start of a thousand: a value is another one, and mostly the program falls on it. Nothing in how the program is built holds that off. The host begins it anew, and the server checks what stood there before. The WebKit that calls itself 26.4 does not do it. A fall that comes only in `webkit@1.54.2`, and not when the same is told again, is this one.

`play.ts ids` looks for what such a fault does and not for its cause: it writes 1,500 notes in one start and looks at every id.
