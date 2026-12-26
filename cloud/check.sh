#!/bin/bash
# Checks what stands at Cloudflare in Cloudflare's own runtime, on this machine and with nobody's account: what an object promises to a program, and
# then all of Scope in one, built as it goes there. It needs Node, Bun and wasm-ld beside what `try` needs. What it has built stays in cloud/build.
set -euo pipefail
cd "$(dirname "$0")/.."
bun cloud/floor.ts
cloud/try
./deploy build
# Whether it sleeps when nobody asks, and a day of nine people, whose rows may not become more than budget.json says without somebody meaning it.
export PROGRAM=$PWD/cloud/build/scope.wasm; counted=$PWD/cloud/build/counted.json
bun cloud/bill/quiet.ts "$PROGRAM" & quiet=$!
bun cloud/bill/office.ts "$PROGRAM" "$counted"; bun cloud/bill/bill.ts "$counted" --holds; wait $quiet
exec node --test --test-reporter spec cloud/scope/scope.test.mjs
