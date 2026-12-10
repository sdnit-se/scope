#!/bin/sh
# Regenerates src/database/typeorm/core/core-baseline.sql, which run-instance-commands
# loads into an empty database. Run it against a database that `nx database:init`
# has just built (no workspaces), with a pg_dump that matches the server's version.
# Usage: scripts/generate-core-baseline.sh <postgres url>   (PG_DUMP overrides pg_dump)
set -eu

url=${1:?usage: $0 <postgres url of a freshly initialised database>}
out=$(dirname "$0")/../src/database/typeorm/core/core-baseline.sql

# setup-db creates the schema; node-postgres cannot run psql meta-commands or COPY.
${PG_DUMP:-pg_dump} --schema=core --no-owner --no-privileges --inserts --rows-per-insert=1000 \
  --exclude-table-data='core._typeorm_migrations' "$url" |
  grep -v -E '^(\\|SET |SELECT pg_catalog\.set_config|CREATE SCHEMA |--|$)' >"$out"
