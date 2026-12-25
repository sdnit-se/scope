#!/usr/bin/env bash
# Checks, tests and builds the front end. `check.sh types` only sees whether the screens still fit the server, which is all that a change to the
# server can break. The pipeline divides the rest, to be quick, into `tests 1/2` and so on and `build`, which is all but those.
set -euo pipefail
cd "$(dirname "$0")"

../try types & # It takes a while where nobody has met this server before.
bun install --frozen-lockfile
wait $!
if [ "${1:-}" = types ]; then bun run typecheck; exit; fi
if [[ ${1:-} = tests ]]; then bun run packages; bun run test --shard "$2"; exit; fi
bun run lint
bun run typecheck
if [ "${1:-}" != build ]; then bun run test; fi
../try once front/packages front/bun.lock front/tsconfig.base.json -- bash -c "cd front && bun run test:packages"
bun run build
