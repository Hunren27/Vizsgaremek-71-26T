#!/usr/bin/env bash
# Exports the webshop database to database/dump/webshop_dump.sql (exam deliverable).
# Usage: bash database/scripts/export-dump.sh      (or: ./webshop.sh dump)
#
# bash writes the redirected output byte by byte, so the UTF-8 dump stays intact.
# (Windows PowerShell 5.1 would re-encode it - see export-dump.ps1 for that case.)
set -euo pipefail

readonly CONTAINER="webshop-db"
readonly DUMP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/dump"
readonly DUMP_FILE="$DUMP_DIR/webshop_dump.sql"

if [[ "$(docker inspect --format '{{.State.Running}}' "$CONTAINER" 2>/dev/null)" != "true" ]]; then
  echo "The $CONTAINER container is not running. Start it first: ./webshop.sh up" >&2
  exit 1
fi

mkdir -p "$DUMP_DIR"

# The variables are expanded INSIDE the container, from its own environment (database/.env).
# MYSQL_PWD avoids the "password on the command line" warning.
docker exec "$CONTAINER" sh -c 'MYSQL_PWD=$MYSQL_ROOT_PASSWORD exec mysqldump -uroot \
  --databases $MYSQL_DATABASE --routines --triggers --single-transaction --hex-blob \
  --default-character-set=utf8mb4' > "$DUMP_FILE"

echo "Dump written to database/dump/webshop_dump.sql"
