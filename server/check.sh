#!/bin/bash
# Checks all of the server: lint and tests.
set -euo pipefail
cd "$(dirname "$0")/.."
exec ./try server
