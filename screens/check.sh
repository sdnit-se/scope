#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
screens/make list
git diff --exit-code -- screens/page/parts/every.blood || { echo "There is another part than those in screens/page/parts/every.blood. screens/make list writes it." >&2; exit 1; }
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT
./try screens & tests=$!
screens/make quick & build=$!
screens/hand/press build & hand=$!
bun test screens/link.test.ts screens/lines.test.ts screens/picture.test.ts screens/pack.test.ts screens/taken.test.ts
bun install --cwd screens --silent --frozen-lockfile --ignore-scripts
screens/node_modules/.bin/tsc -p screens/tsconfig.json
wait "$build"
bun test screens/letter/letter.test.ts
wait "$tests"
wait "$hand"
bun screens/hand/hand.ts .look/hand known
.look/hand first screens/dist/signs.svg
