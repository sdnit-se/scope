#!/bin/bash
# Checks all of the screens: lint and tests, the types of what the browser runs beside them, and that all of it can be built. It needs Bun and wasm-ld beside what `try` needs.
set -euo pipefail
cd "$(dirname "$0")/.."
# The build and tests have separate stores. Make sure both see the same list of examples before they start.
screens/make list
git diff --exit-code -- screens/page/every.blood || { echo "There is another part than those in screens/page/every.blood. screens/make list writes it." >&2; exit 1; }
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
# A hand that presses at random, by the same eight numbers each time, so that a change is stopped only for what it did itself. New numbers are for each hour (scope-hand.yaml).
wait "$hand"
bun screens/hand/hand.ts .look/hand known
.look/hand first screens/dist/signs.svg
