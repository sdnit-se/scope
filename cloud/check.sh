#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
said=$(mktemp -d); trap 'kill $(jobs -p) 2> /dev/null || true; cat "$said"/* 2> /dev/null; rm -rf "$said"' EXIT; trap 'exit 1' INT TERM
beside() { local name=$1; shift; "$@" > "$said/$name" 2>&1 & }
held() {
  find server/client/scope.ts cloud/build/{scope.wasm,program.by,program.made,counted.json,types.made} -type f -print0 |
    sort -z | xargs -0 sha256sum
}
if [[ ${PROVED:-} == true ]]; then
  held | cmp - .look/proved
  echo "The Worker and the bill are those checked on main."
fi
beside install npm install --silent --no-audit --no-fund --prefix cloud; install=$!
if [[ ${PROVED:-} != true ]]; then
  beside screens ./deploy build --screens; screens=$!
  bun cloud/floor.ts
  ./deploy build --worker
  wait "$install"
  beside trial cloud/try installed; trial=$!
  export PROGRAM=$PWD/cloud/build/scope.wasm; counted=$PWD/cloud/build/counted.json
  beside quiet bun cloud/bill/quiet.ts "$PROGRAM"; quiet=$!
  beside scope node --test --test-reporter spec cloud/scope/scope.test.mjs; scope=$!
  bun cloud/bill/office.ts "$PROGRAM" "$counted"; bun cloud/bill/bill.ts "$counted" --holds
  for one in $trial $quiet $scope; do wait "$one"; done
  wait "$screens"
else
  ./deploy build
  wait "$install"
fi
bun cloud/prove/screens.ts
bun cloud/prove/hands.ts
mkdir -p .look
if [[ ${PROVED:-} == true ]]; then held | cmp - .look/proved; else held > .look/proved; fi
./try program rules .look/rules
.look/rules size
