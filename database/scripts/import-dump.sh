#!/usr/bin/env bash
# Loads an SQL dump into the running webshop-db container.
# Usage: bash database/scripts/import-dump.sh [path/to/dump.sql]
#        (default file: database/dump/webshop_dump.sql)
set -euo pipefail

readonly CONTAINER="webshop-db"
readonly DEFAULT_FILE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/dump/webshop_dump.sql"
readonly DUMP_FILE="${1:-$DEFAULT_FILE}"

if [[ ! -f "$DUMP_FILE" ]]; then
  echo "Dump file not found: $DUMP_FILE" >&2
  exit 1
fi

if [[ "$(docker inspect --format '{{.State.Running}}' "$CONTAINER" 2>/dev/null)" != "true" ]]; then
  echo "The $CONTAINER container is not running. Start it first: ./webshop.sh up" >&2
  exit 1
fi

# -i forwards the file through stdin into the mysql client inside the container.
# The client inside the container defaults to latin1, so the character set is given explicitly.
docker exec -i "$CONTAINER" sh -c 'MYSQL_PWD=$MYSQL_ROOT_PASSWORD exec mysql -uroot --default-character-set=utf8mb4' < "$DUMP_FILE"

echo "Import finished: $DUMP_FILE"
