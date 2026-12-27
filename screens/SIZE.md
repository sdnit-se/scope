# What comes with a page

At 09365e9 the list program was 1,139,504 bytes or 336,974 over the line with Brotli. Of the original bytes, 1,036,217 were code and 99,712 were in the data section. With the shared encoders the same list was 1,094,102 bytes or 333,381 packed. Parts went from 276,271 to 272,981 packed.

To look inside the program, in a scratch copy of `screens/make` replace `--strip-blame` with `--symbols` and `--strip-debug` with `-g`. Run `screens/make`, then from the repository root run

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
