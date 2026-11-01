# Database

MySQL 8.4 runs in Docker and is reachable on port 3307 from the host. phpMyAdmin is available at [localhost:8081](http://localhost:8081). The schema and demo data are in `init/01_schema.sql` and `init/02_seed.sql`.

## Data model

`products` holds the catalogue. The initial seed adds four demo products.

## Data and backups

On this version, initialization only runs on a fresh volume. Existing volumes keep their original schema and data. The startup script's `dump` command exports a backup to `database/dump/webshop_dump.sql`. `reset-db` deletes the volume and recreates the demo database.
