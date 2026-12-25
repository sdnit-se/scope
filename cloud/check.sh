#!/bin/bash
# Checks what stands at Cloudflare in Cloudflare's own runtime, on this machine and with nobody's account: what an object promises to a program, and
# then all of Scope in one. It needs Node and wasm-ld beside what `try` needs.
set -euo pipefail
cd "$(dirname "$0")/.."
cloud/try
program=$PWD/cloud/build/checked.wasm; mkdir -p cloud/build
BLOOD_WASM_LD=$PWD/cloud/wasm-ld ./try blood build cloud/scope --emit cdylib --target wasm32-unknown-unknown -o "$program"
# As `deploy` does: it is born with its book.
node cloud/ready.mjs "$program"
PROGRAM=$program exec node --test --test-reporter spec cloud/scope/scope.test.mjs
