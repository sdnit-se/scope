#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
for one in sqlite copies lookout own rules; do ./try "$one"; done
./try types
( cd server/client && bun install --silent --frozen-lockfile && ./node_modules/.bin/tsc -p . )
exec own/prove.ts
