# Backend

Express exposes JSON endpoints under `/api/v1` on port 8080. Routes validate inputs with Zod; the services and repositories use a `mysql2` connection pool. `GET /api/health` checks the database connection.

## Product API

`GET` and `POST` use `/products`; `GET`, `PUT`, `PATCH` and `DELETE` use `/products/:id`. Product writes take `name`, `description`, `price` and `stock`. Successful JSON responses use a `data` field; deletes return `204`. Product operations are currently available without login for development.

For product images, use `GET`, `PUT` or `DELETE` on `/products/:id/image`. For `PUT`, send raw JPEG, PNG or WebP bytes (up to 2 MiB) with the matching `Content-Type`. The JSON product routes do not carry the image.

The development resources below are opt-in. Set a random `DEV_CRUD_TOKEN` of at least 32 characters in `backend/.env`, rebuild the backend and send `Authorization: Bearer <token>`.

| Collection | Item key | Writable fields |
|---|---|---|
| `/users` | `/:id` | `name`, `email`, `password`, `accountType` |
| `/account-types` | `/:code` | `code` |
| `/baskets` | `/:id` | `userId`, `progress`, `paidAt` (ISO 8601 or `null`) |
| `/basket-products` | `/:basketId/:productId` | `quantity`, `unitPrice`; both IDs on create |
| `/basket-progress` | `/:code` | `code` |

List/create use `GET`/`POST` on the collection. Read/update/delete use `GET`/`PUT`/`PATCH`/`DELETE` on an item. Writes return validation, not-found or conflict errors as appropriate. Passwords are hashed with bcrypt and never returned. The API cannot assign `ADMIN` or change the built-in lookup codes. Raw basket edits do not process payments or change stock.

## Database checks

The backend verifies its MySQL connection, required tables and columns, and built-in lookup codes before listening. `up` and `rebuild backend` run the same check first. Run `.\webshop.ps1 check-db` or `bash webshop.sh check-db` to check a running database without starting the API. For a backend running locally, use `npm run check:db` from this folder.

## Run locally

With MySQL running, copy `.env.example` to `.env`. Use `DB_HOST=localhost` and `DB_PORT=3307` if connecting to the Docker database from the host, then run `npm ci` and `npm run dev`. The backend and database connection settings must agree.
