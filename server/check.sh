#!/bin/bash
# One runner takes the tests of closed records and a few other long ones. The other takes every remaining test and lints the whole server.
set -euo pipefail
cd "$(dirname "$0")/.."
closed=(server/base/{invented,leak,closed,undo}_tests.blood server/{mailbox/mailbox,kleer/kleer,days/days}_tests.blood)
case ${1:-} in
  "") exec ./try server ;;
  closed) exec ./try "${closed[@]}" --slowest 6 ;;
  others)
    # Whatever has a test in it, and not only what is called so.
    mapfile -t others < <(grep -rlE --include='*.blood' '^ *test "' server | sort | grep -vxF "$(printf '%s\n' "${closed[@]}")")
    [ ${#others[@]} -gt 50 ] || { echo "Only ${#others[@]} files with tests were found." >&2; exit 1; }
    exec ./try server -- "${others[@]}" ;;
  *) echo "It is: server/check.sh [closed | others]" >&2; exit 1 ;;
esac
