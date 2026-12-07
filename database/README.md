# Database

MySQL 8.4 runs in Docker and is reachable on port 3307 from the host. phpMyAdmin is available at [localhost:8081](http://localhost:8081). The schema and demo data are in `init/01_schema.sql` and `init/02_seed.sql`.

[ER diagram](docs/er-diagram.svg)

## Data model

- `users` and `account_types` store accounts and distinguish `USER` from `ADMIN`.
- `products` stores the catalogue and stock.
- `baskets` and `basket_progress` track `STARTED`, `PAID` and `FULFILLED` baskets.
- `basket_products` records each product once per basket, with quantity and the checkout unit price.

`PAID` and `FULFILLED` baskets can be listed by `paid_at` for order history. The saved unit price preserves the original price.

## Demo data

A fresh database has 100 products, 10 users, 16 baskets and 31 basket lines. Local demo accounts include `admin@webshop.local` (`Admin123!`) and `anna.kovacs@example.com` (`Customer123!`).

Try baskets 1 (empty), 6 (sold-out product), 9 (quantity above stock), or 3 (historical price differs from the catalogue).

## Data and backups

On this version, initialization only runs on a fresh volume. Existing volumes keep their original schema and data. The startup script's `dump` command exports a backup to `database/dump/webshop_dump.sql`. `reset-db` deletes the volume and recreates the demo database.
