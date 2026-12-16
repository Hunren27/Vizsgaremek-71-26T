# Backend

Express exposes JSON endpoints under `/api/v1` on port 8080. Routes validate inputs with Zod; the services and repositories use a `mysql2` connection pool. `GET /api/health` checks the database connection.

## Accounts and sessions

| Route under `/api/v1` | Result |
|---|---|
| `POST /auth/register` | Send `name`, `email`, `password`. Creates a customer and signs them in (201). Duplicate email returns 409. |
| `POST /auth/login` | Send `email`, `password`. Returns the signed-in user (200) or 401 for incorrect credentials. |
| `GET /auth/me` | Returns `data.user` or `null` for guests and expired sessions. |
| `POST /auth/logout` | Revokes the session and clears the cookie (204). |

Emails are trimmed and lowercased. Passwords require at least eight characters and at most 72 UTF-8 bytes for bcrypt. Login and registration share a limit of 20 requests per IP every 15 minutes per API process.

The browser sends an eight-hour HttpOnly, SameSite=Strict cookie through the same-origin proxy (Secure over HTTPS). MySQL stores only a digest of the random token so logout can revoke it immediately. Each authorized request reads the current database role. `USER` maps to `CUSTOMER`; only `ADMIN` grants administrative access. See [account setup](../database/README.md#demo-data).

## Product API

`GET` and `POST` use `/products`; `GET`, `PUT`, `PATCH` and `DELETE` use `/products/:id`. Product writes take `name`, `description`, `price` and `stock`. Successful JSON responses use a `data` field; deletes return `204`. Product and image reads are public. Writes require an admin session (401 for guests, 403 for customers).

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

For `npm test`, initialize a separate MySQL database named `webshop_test` with both SQL files from `database/init` in order. Copy `.env.test.example` to `.env.test` and set credentials with access to that database. The HTTP integration test checks registration, sign-in, expiry, logout and product permissions.
