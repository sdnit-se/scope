#!/bin/bash
# Checks a server of one's own: lint and tests of it and of what it stands on, the client that the screens and everybody else have, and then the
# server itself, tried from outside.
set -euo pipefail
cd "$(dirname "$0")/.."
for one in sqlite copies own; do ./try "$one"; done
./try types
( cd server/client && bun install --silent --frozen-lockfile && ./node_modules/.bin/tsc -p . )
exec own/prove.ts
