#!/bin/bash
# Checks what stands at Cloudflare in Cloudflare's own runtime, on this machine and with nobody's account: what an object promises to a program, and
# then all of Scope in one, built as it goes there. It needs Node, Bun and wasm-ld beside what `try` needs. What it has built stays in cloud/build.
set -euo pipefail
cd "$(dirname "$0")/.."
# What can go side by side does, since most of it is waiting. Each says what it found when it is done, and one that does not hold ends this.
said=$(mktemp -d); trap 'kill $(jobs -p) 2> /dev/null || true; cat "$said"/* 2> /dev/null; rm -rf "$said"' EXIT; trap 'exit 1' INT TERM
beside() { local name=$1; shift; "$@" > "$said/$name" 2>&1 & }
# Only an exact copy from main can stand in for the Worker and front. The release screens are always built here.
held() {
  find server/client/scope.ts cloud/build/{scope.wasm,program.by,program.made,counted.json,types.made,front,front.list,front.made} -type f -print0 |
    sort -z | xargs -0 sha256sum
}
if [[ ${PROVED:-} == true ]]; then
  held | cmp - .look/proved
  echo "The Worker, bill and front are those checked on main."
fi
beside install npm install --silent --no-audit --no-fund --prefix cloud; install=$!
if [[ ${PROVED:-} != true ]]; then
  beside screens ./deploy build --screens; screens=$!
  bun cloud/floor.ts
  # The trial uses the same Blood store as the Worker. Let the Worker have it first.
  ./deploy build --worker
  wait "$install"
  beside trial cloud/try installed; trial=$!
  # Whether it sleeps when nobody asks, and a day of nine people, whose rows may not become more than budget.json says without somebody meaning it.
  export PROGRAM=$PWD/cloud/build/scope.wasm; counted=$PWD/cloud/build/counted.json
  beside quiet bun cloud/bill/quiet.ts "$PROGRAM"; quiet=$!
  beside scope node --test --test-reporter spec cloud/scope/scope.test.mjs; scope=$!
  bun cloud/bill/office.ts "$PROGRAM" "$counted"; bun cloud/bill/bill.ts "$counted" --holds
  for one in $trial $quiet $scope; do wait "$one"; done
  wait "$screens"
else
  # Let deploy check the marks it will use again at release time.
  ./deploy build
  wait "$install"
fi
bun cloud/prove/screens.ts
bun cloud/prove/hands.ts
mkdir -p .look
if [[ ${PROVED:-} == true ]]; then held | cmp - .look/proved; else held > .look/proved; fi
python3 scripts/size.py
