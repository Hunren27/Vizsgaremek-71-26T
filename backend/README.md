# Backend

Express exposes JSON endpoints under `/api/v1` on port 8080. Routes validate inputs with Zod; the services and repositories use a `mysql2` connection pool. `GET /api/health` checks the database connection.

## Product API

`GET` and `POST` use `/products`; `GET`, `PUT`, `PATCH` and `DELETE` use `/products/:id`. Product writes take `name`, `description`, `price` and `stock`. Successful JSON responses use a `data` field; deletes return `204`. Product operations are currently available without login for development.

## Run locally

With MySQL running, copy `.env.example` to `.env`. Use `DB_HOST=localhost` and `DB_PORT=3307` if connecting to the Docker database from the host, then run `npm ci` and `npm run dev`. The backend and database connection settings must agree.
