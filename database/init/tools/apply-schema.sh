#!/bin/sh
# Run the same additive schema on an existing volume, without applying demo data.
export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
exec mysql -uroot --default-character-set=utf8mb4 "$MYSQL_DATABASE" < /docker-entrypoint-initdb.d/01_schema.sql
