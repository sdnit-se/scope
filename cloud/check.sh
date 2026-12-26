#!/bin/bash
# Checks what stands at Cloudflare in Cloudflare's own runtime, on this machine and with nobody's account: what an object promises to a program, and
# then all of Scope in one, built as it goes there. It needs Node, Bun and wasm-ld beside what `try` needs. What it has built stays in cloud/build.
set -euo pipefail
cd "$(dirname "$0")/.."
bun cloud/floor.ts
cloud/try
./deploy build
PROGRAM=$PWD/cloud/build/scope.wasm exec node --test --test-reporter spec cloud/scope/scope.test.mjs
