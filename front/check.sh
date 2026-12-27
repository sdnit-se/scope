#!/usr/bin/env bash
# Checks, tests and builds the front end. The pipeline does it on three machines at once: `check.sh tests 1/2`, `check.sh tests 2/2` and `check.sh others`.
# `check.sh types` only sees whether the screens still fit the server, which is all that a change to the server can break.
set -euo pipefail
cd "$(dirname "$0")"

../try types & # It takes a while where nobody has met this server before.
bun install --frozen-lockfile
wait $!
others() {
  bun run lint
  bun run typecheck
  ../try once front/packages front/bun.lock front/tsconfig.base.json -- bash -c "cd front && bun run test:packages"
  bun run build
}
case ${1:-} in
  types) bun run typecheck ;;
  tests) bun run test --shard="$2" ;;
  others) others ;;
  "") # Side by side. What the others say comes when they are done, and one that does not hold ends this.
    bun run packages; said=$(mktemp); trap 'cat "$said"; rm -f "$said"' EXIT
    others > "$said" 2>&1 & rest=$!
    bun run test; wait $rest ;;
  *) echo "It is: front/check.sh [types | tests N/M | others]" >&2; exit 1 ;;
esac
