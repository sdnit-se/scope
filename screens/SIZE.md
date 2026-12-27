# What comes with a page

At 09365e9 the list program was 1,139,504 bytes or 336,974 over the line with Brotli. Of the original bytes, 1,036,217 were code and 99,712 were in the data section. With the shared encoders the same list was 1,094,102 bytes or 333,381 packed. Parts went from 276,271 to 272,981 packed.

To look inside the program, in a scratch copy of `screens/make` replace `--strip-blame` with `--symbols` and `--strip-debug` with `-g`. Run `screens/make one`, then from the repository root run

```sh
wasm-opt --metrics --all-features --disable-simd screens/dist/*.screens.wasm
wasm-objdump -x screens/dist/*.screens.wasm | sed -n 's/^ - func\[[0-9]*\] size=//p' | sort -rn | head -40
```

The named build differs slightly because Blood cannot keep symbols and strip blame at once. The original had 1,097 functions. Counting their bodies after optimization and grouping specializations by name gives these figures. Inlined work counts toward its caller. These figures overlap and cannot be added to estimate savings after compression.

| Work | Bytes of code |
| --- | ---: |
| Generated JSON readers and writers | 90,038 |
| Other JSON functions | 67,549 |
| Of those two groups, 13 vector codecs and 11 decode functions | 33,671 + 28,714 |
| Other standard library functions | 317,020 |
| Framework, parts, pages | 140,843 + 124,073 + 120,783 |
| 45 callback wrappers | 103,486 |
| `screens_begin` | 56,263 |
| `List.asks` and `List.on` | 37,222 + 23,068 |
| `percent_encode_at` and `percent_escape_mask32` | 23,729 + 6,249 |
| `App.draws` | 19,031 |
| `part.value` and `part.picks` | 18,513 + 17,706 |

A find now shares its request encoder across row types. A record keeps its JSON, and finding ids in a condition reads the strings directly. A small byte loop avoids expanding a vector encoder into scalar instructions for Safari. The Unicode case tables (13,950 bytes before compression) support names and searches in many languages. The program includes neither grapheme tables nor a time zone database. The browser supplies the local offset.

In a later trial the list, Today and the dashboards weighed 333,701, 271,724 and 363,652 packed bytes separately, or 469,638 together. Adding the examples brought this to 485,384. A release therefore has a single program without examples, and changing pages needs zero more bytes of program. Blood 0.0.25 emits a standalone WebAssembly module for each area, with its own memory, function table, allocator and reachable framework. Its WebAssembly target rejects `--emit dylib` and `--export-rt`. Sharing the framework needs a linkable area with imports for that runtime and its functions, or a compiler split at the page boundary that also routes indirect calls. Splitting on observed calls would leave unvisited actions in the wrong area.

The named build for the 485,384-byte trial has 1,490 functions, 1,499,196 bytes in its code section and 121,925 in data. Of the function bodies, 91 callbacks account for 370,969 bytes. That includes the page work the compiler inlined into the callbacks. Generated JSON functions account for 108,784 bytes and the rest of JSON for 74,902. Among them are 18 vector codecs taking 34,566 bytes and 19 decoders taking 32,530. The next largest groups are other standard library functions (292,397), parts (193,921), the framework (144,812), pages (137,930) and the writer (74,181). Individual functions include `screens_begin` at 56,570 bytes, `List.asks` at 36,304, `draw_chart` at 26,091 and `List.on` at 21,982.

## From the answer to visible names

To see what takes time inside the program, a measuring build supplied a Blood extern service whose only operation recorded a number with `performance.now()`. It marked the start and end of the steps of `App.draws` and `Data.came`. A separate Chromium trace measured style, layout and paint, with nested paint events counted once. No measuring code ships.

On the list with Today and the record, five first visits at a quarter of the processor showed where to start. The program first drew an empty list, drew it again with the answer, then drew more rows when the browser measured the list. The medians for the three draws together were 95 ms in the page view, 55 ms asking for its data, 34 ms reading kinds, 28 ms splitting the reply and checking it, 14 ms working out the changes, 10 ms drawing the menu and 29 ms saving recovery copies. Reading the initial arguments and later events took 41 ms. Chromium spent 74 ms on style, 41 ms on layout and 27 ms preparing and painting. These medians vary with the machine and do not add up to the median visit.

The first answer can now go into the program together with the address. It only supplies the exact questions asked. A filter or a record at a different address still asks what it needs. A successful answer skips the decoder for a refusal. A new list draws enough rows for the viewport straight away and waits to ask for spare rows until somebody scrolls. A page that gets its answer late follows the ordinary path.

On the same invented company with 47 customers, five alternating cold visits with tracing reduced the time from the later of instantiation and the first answer to visible names from 869 to 565 ms. The warm interval went from 371 to 306 ms. On a quieter machine the first trial took 375 ms cold. The 300 ms goal remains open. Separating the decoder for saved state cost more code at the boundary and gave no reliable speedup, so it stayed as it was.

The independent browser run with `./start company -- screens/measure.ts visits` had a median first paint of 356 ms cold and 340 ms warm. Names were visible at 1,370 and 831 ms. The first page took 498.2 KB cold, including its answer, and 18.2 KB warm. The browser transferred zero bytes for the program, script, drawings and typeface on the return visit.

With Figures on the branch at 8efec20, the release program was 528,716 bytes packed. The same browser run took 601.4 KB cold, including 17.6 KB for the answer, and 18.2 KB warm. The first paint was at 436 ms cold and 460 ms warm, and the names at 2,034 and 1,659 ms on a busy machine. The time after the program and the answer were both there was 735 and 712 ms. It asked once for `/version` on each visit.

## One program in two files

`screens/make` keeps the names until after the cut. In the linked program, Blood gives the methods of `web.Page` names with the kind of page in them. Binaryen’s `wasm-dis` shows which callbacks in the table call those methods. From these, `later.ts` follows the calls in that same program. It leaves out everything also reachable from any other callback, an export or a function it cannot place. The list goes to `wasm-split`. Only then are the names removed and each file squeezed. No part of a second build has to match the first.

The second file puts functions into the first one's table. A page already open can keep taking letters and answers while the next is on its way. The last address asked for opens when it comes. After a fault the browser puts both files in place before it restores the saved state. To keep the program whole, use `screens/make one`.

The two largest functions in a trial with the writer grew mostly after linking. Before `wasm-opt`, the record’s `happened` took 25,628 bytes and called the writer, its reader, the timeline and the next step. `List.asks` took 40,745 and called `Open.asks` of 48,707. With `-Oz`, Binaryen put these helpers into their only caller. The two functions took 116,612 and 95,841 bytes. With `--one-caller-inline-max-function-size=100` they took 22,998 and 37,354. Packed with Brotli, the whole program took 831,369 bytes after Blood’s full LTO, 832,144 with plain `-Oz` and 825,680 with the limit.

## The check on every change

`cloud/check.sh` counts the release files for a first visit to Customers in Swedish. These are the page, script, first part of the program, first drawings, words and typeface. The check gives the size of the second file separately. At 8efec20 they took 591,748 bytes. The browser measures the replies to `/do` and `/version` and the time separately in `screens/measure.ts visits`.

Each run on main keeps its count under the commit that was measured. When the base of the queue has one, the check reports the change and fails if it exceeds the limit in `cloud/check.sh`. With no earlier count it reports this release’s size alone. Nothing needs to open the earlier page under a later release’s policy.
