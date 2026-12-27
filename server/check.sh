#!/bin/bash
# Checks all of the server: lint and tests. The pipeline does it on two machines at once: `closed` is the three files that go through whole companies to
# see that nothing closed comes out, which take as long as all the others together, and `others` is the rest.
set -euo pipefail
cd "$(dirname "$0")/.."
closed=(server/base/{invented,leak,closed}_tests.blood)
case ${1:-} in
  "") exec ./try server ;;
  closed) exec ./try server -- "${closed[@]}" ;;
  others)
    # Whatever has a test in it, and not only what is called so.
    mapfile -t others < <(grep -rlE --include='*.blood' '^ *test "' server | sort | grep -vxF "$(printf '%s\n' "${closed[@]}")")
    [ ${#others[@]} -gt 50 ] || { echo "Only ${#others[@]} files with tests were found." >&2; exit 1; }
    exec ./try server -- "${others[@]}" ;;
  *) echo "It is: server/check.sh [closed | others]" >&2; exit 1 ;;
esac
