# Database

MySQL 8.4 runs in Docker and is reachable on port 3307 from the host. phpMyAdmin is available at [localhost:8081](http://localhost:8081). The schema and demo data are in `init/01_schema.sql` and `init/02_seed.sql`.

[ER diagram](docs/er-diagram.svg)

## Data model

- `users` and `account_types` store accounts and distinguish `USER` from `ADMIN`.
- `auth_sessions` stores the SHA-256 digest of each session token, its owner and UTC expiry. Deleting a user removes their sessions.
- `products` stores the catalogue and stock. `product_images` stores up to one binary image per product and its media type.
- `baskets` and `basket_progress` track `STARTED`, `PLACED`, `PAID` and `FULFILLED` baskets.
- `checkout_details` stores one delivery and payment snapshot per submitted basket. Keeping it separate lets existing volumes and historical fixtures upgrade without inventing addresses.
- `basket_products` records each product once per basket, with quantity and the checkout unit price.

The active basket is the newest `STARTED` basket after the last checkout. Checkout records `PAID` with a payment time for simulated cards, or `PLACED` with no payment time for cash on delivery. History uses `placed_at` and saved unit prices. Older fixtures without checkout details use the payment time and line totals.

Admins can advance cash-on-delivery orders from `PLACED` to `PAID`, setting `paid_at` in UTC. Fulfillment changes only `baskets.progress` from `PAID` to `FULFILLED`, preserving the payment time, checkout totals and stock.

Customer deletion removes only `STARTED` baskets and their lines in the same transaction as the account. Any other basket progress or a saved checkout record protects the account. The user foreign key on baskets prevents orphaned orders; deleting an eligible account cascades to its sessions.

## Demo data

A fresh database has 100 products, six example images, 10 users, 16 baskets and 31 basket lines. Local demo accounts include `admin@webshop.local` (`Admin123!`) and `anna.kovacs@example.com` (`Customer123!`).

Try baskets 1 (empty), 6 (sold-out product), 9 (quantity above stock), or 3 (historical price differs from the catalogue).

On an existing volume without an admin, register your own account, then use phpMyAdmin in the shop database to promote that specific account. Replace the example email and sign in again:

```sql
UPDATE users SET account_type = 'ADMIN' WHERE email = 'your-account@example.com';
```

## Data and backups

`up` and `rebuild backend` add missing tables and required codes without overwriting existing rows. Demo rows load only on a fresh volume. `check-db` runs the backend's read-only schema check against the running database. The startup script's `dump` command exports a backup to `database/dump/webshop_dump.sql`. `reset-db` deletes the volume and recreates the demo database.
