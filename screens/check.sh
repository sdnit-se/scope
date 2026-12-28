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
(export BLOOD_DB=$(./try stores)/screens-hand; mkdir -p .look; blood pkg fetch > /dev/null; blood build hand.main --dev -o .look/hand) & hand=$!
bun test screens/link.test.ts screens/picture.test.ts screens/pack.test.ts
(cd front && bun install --silent --frozen-lockfile --ignore-scripts)
front/node_modules/.bin/tsc -p screens/tsconfig.json
wait "$build"
bun test screens/letter/letter.test.ts
wait "$tests"
# A hand that presses at random, from another number each time. What it says when something breaks is how to have the same once more.
wait "$hand"
bun screens/hand/hand.ts .look/hand "${HAND:-20}"
