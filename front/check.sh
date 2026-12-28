#!/usr/bin/env bash
# Checks, tests and builds the front end. The tests and the other checks share the install and generated client.
# `check.sh types` only sees whether the screens still fit the server, which is all that a change to the server can break.
set -euo pipefail
cd "$(dirname "$0")"

../try types & # It takes a while where nobody has met this server before.
bun install --frozen-lockfile
wait $!
others() {
  bun run lint
  if [[ -n ${SCOPE_CI:-} ]]; then bun test ./src/areas/__tests__/swedish.test.ts; fi
  bun run typecheck
  ../try once front/packages front/bun.lock front/tsconfig.base.json -- bash -c "cd front && bun run test:packages"
  # In CI, cloud/check.sh builds this very front with the generated client and keeps the release.
  if [[ -z ${SCOPE_CI:-} ]]; then bun run build; fi
}
case ${1:-} in
  types) bun run typecheck ;;
  tests) bun run test --shard="$2" ;;
  others) others ;;
  "")
    # On a runner the three Jest workers need all the memory once the type checks finish.
    if [[ -n ${SCOPE_CI:-} ]]; then
      others
      bun run test --maxWorkers=3
      exit
    fi
    # Side by side, and all that does not hold is said, not only what is first.
    bun run packages; said=$(mktemp) bad=0
    ( others ) > "$said" 2>&1 & rest=$!
    trap 'pkill -P $rest || true; kill $rest 2> /dev/null || true; rm -f "$said"; exit 1' INT TERM
    bun run test || bad=1; wait $rest || bad=1
    cat "$said"; rm -f "$said"; exit $bad ;;
  *) echo "It is: front/check.sh [types | tests N/M | others]" >&2; exit 1 ;;
esac
