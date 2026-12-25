#!/bin/bash
# Checks all of the server: lint and tests, and then a build that is tried from outside, on main as it goes out. It needs Bun beside what `try` needs.
# `check.sh tests` stops after the tests, `check.sh trials` does only the last step, and `check.sh kill` only those parts of it that have "kill"
# in their name. The pipeline divides both, to be quick: into `base` and `areas`, and into `program` and `letters`.
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-}" in
  "" | tests | trials) ;;
  base) ./try blood lint server & ./try server/base; wait $!; exit ;;
  areas) exec ./try $(printf '%s\n' server/*/*_tests.blood | grep -v ^server/base/) ;;
  program) export LETTERS=no; set -- trials ;;
  *) exec server/prove/prove.sh "$@" ;;
esac
if [ "${1:-}" != trials ]; then
  ./try postgres & # Fetching it takes a while where it has never been.
  ./try server
  wait
fi
if [ "${1:-}" != tests ]; then ./try once server 'stand/*.blood' stand/world.json ':!*_tests.blood' -- server/prove/prove.sh; fi
