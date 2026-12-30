#!/usr/bin/env bash

set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

range=${1:+$1..}HEAD
log=$(mktemp)
trap 'rm -f "$log"' EXIT
leaks() { gitleaks "$@" --redact --verbose --no-banner --no-color; }

commits=$(git rev-list --count --no-merges "$range") merges=$(git rev-list --merges "$range")
if [ "$commits" = 0 ] && [ -z "$merges" ]; then echo "No commit in $range"; exit; fi
echo "Scanning every commit in $range"

for merge in $merges; do
  echo "The merge $merge"
  git show --format= --diff-merges=combined "$merge" > "$log"
  sed -n 's/^++//p' "$log" | leaks stdin
done

if [ "$commits" = 0 ]; then exit; fi
if [ -z "$(git log --no-merges --format= --numstat "$range" | awk 'NF && $1 != "0"')" ]; then echo "Nothing is added in $range"; exit; fi
leaks git --log-opts="--no-merges $range" 2>&1 | tee "$log"

if grep -q ' ERR ' "$log" || ! grep -qE ' [1-9][0-9]* commits scanned' "$log"; then
  echo "::error::gitleaks did not scan the commits in $range"
  exit 1
fi
