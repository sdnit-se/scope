#!/usr/bin/env bash
# usage: check-secrets.sh [SINCE]: looks for secrets in every commit after SINCE, or in every one

set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

range=${1:+$1..}HEAD
log=$(mktemp)
trap 'rm -f "$log"' EXIT
leaks() { gitleaks "$@" --redact --verbose --no-banner --no-color; }

commits=$(git rev-list --count --no-merges "$range") merges=$(git rev-list --merges "$range")
if [ "$commits" = 0 ] && [ -z "$merges" ]; then echo "No commit in $range"; exit; fi
echo "Scanning every commit in $range"

# What a merge itself wrote are the lines that none of the commits it joins has. Git's own --remerge-diff would show them too, but in a clone
# without all blobs it asks the server for files that it has just made up.
for merge in $merges; do
  echo "The merge $merge"
  git show --format= --diff-merges=combined "$merge" > "$log"
  sed -n 's/^++//p' "$log" | leaks stdin
done

if [ "$commits" = 0 ]; then exit; fi
# A commit that only takes away has nothing to scan, and gitleaks does not count it. A file that is no text has a dash in place of its lines.
if [ -z "$(git log --no-merges --format= --numstat "$range" | awk 'NF && $1 != "0"')" ]; then echo "Nothing is added in $range"; exit; fi
leaks git --log-opts="--no-merges $range" 2>&1 | tee "$log"

# gitleaks also reports success when git failed or named no commits.
if grep -q ' ERR ' "$log" || ! grep -qE ' [1-9][0-9]* commits scanned' "$log"; then
  echo "::error::gitleaks did not scan the commits in $range"
  exit 1
fi
