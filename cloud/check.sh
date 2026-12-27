#!/bin/bash
# Checks what stands at Cloudflare in Cloudflare's own runtime, on this machine and with nobody's account: what an object promises to a program, and
# then all of Scope in one, built as it goes there. It needs Node, Bun and wasm-ld beside what `try` needs. What it has built stays in cloud/build.
set -euo pipefail
cd "$(dirname "$0")/.."
bun cloud/floor.ts
npm install --silent --no-audit --no-fund --prefix cloud
# What can go side by side does, since most of it is waiting. Each says what it found when it is done, and one that does not hold ends this.
said=$(mktemp -d); trap 'kill $(jobs -p) 2> /dev/null || true; cat "$said"/* 2> /dev/null; rm -rf "$said"' EXIT; trap 'exit 1' INT TERM
beside() { local name=$1; shift; "$@" > "$said/$name" 2>&1 & }
beside trial cloud/try; trial=$!
./deploy build
# A first visit to Customers in Swedish, including the words and the typeface. Only the files of the release count here.
limit=40000
bytes=$(wc -c cloud/build/next/{customers.first.br,*.host.js.br,*.screens.wasm.br,*.signs.svg.br,*.sv.txt.br,*.woff2} | awk 'END { print $1 }')
for later in cloud/build/next/*.later.wasm.br; do
  if [ -f "$later" ]; then echo "After the first drawing  $(wc -c < "$later") bytes"; fi
done
# The pipeline puts the count of main in `first.bytes`, and nobody else does. This one goes beside it.
mkdir -p .look; echo "$bytes" > .look/now.bytes
if [ -s .look/first.bytes ]; then
  before=$(cat .look/first.bytes)
  awk -v was="$before" -v now="$bytes" -v limit="$limit" -v exact="${EXACT:-}" 'BEGIN {
    printf "First page compared with main  %+.1f KB (%+d bytes), now %.1f KB (%d bytes)\n", (now-was)/1000, now-was, now/1000, now
    if (exact == "true" && now-was > limit) { printf "One change may add at most %d KB.\n", limit/1000; exit 1 }
  }'
else echo "First page  $bytes bytes. No earlier count."
fi
# Whether it sleeps when nobody asks, and a day of nine people, whose rows may not become more than budget.json says without somebody meaning it.
export PROGRAM=$PWD/cloud/build/scope.wasm; counted=$PWD/cloud/build/counted.json
beside quiet bun cloud/bill/quiet.ts "$PROGRAM"; quiet=$!
beside scope node --test --test-reporter spec cloud/scope/scope.test.mjs; scope=$!
bun cloud/bill/office.ts "$PROGRAM" "$counted"; bun cloud/bill/bill.ts "$counted" --holds
for one in $trial $quiet $scope; do wait "$one"; done
