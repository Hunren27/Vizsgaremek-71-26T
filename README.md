# WebShopProject

WebShopProject is an online shop built as an exam project. It is designed to let customers browse the product catalogue, add items to a basket, and place an order. An administration area will let staff review orders, mark them as fulfilled, and manage customer accounts. The separate `/dev/crud` page tests the REST API. Product images are stored in MySQL.

## Stack and architecture

- Frontend: React, TypeScript, Vite, Bootstrap and Nginx
- Backend: Node.js 24 and Express
- Database: MySQL 8.4
- Local environment: Docker Compose

```mermaid
flowchart LR
    Browser["Browser"] --> Frontend["React / Nginx :3000"]
    Frontend -->|REST /api| API["Express :8080"]
    API -->|SQL| Database["MySQL :3306"]
```

Nginx serves the frontend and proxies API requests. Express validates requests and reads or writes MySQL. The browser never connects directly to the database.

## Run locally

Start Docker Desktop (or Docker Engine with Compose), then run one of these from the repository root:

```text
.\webshop.ps1 up
bash webshop.sh up
```

Open [localhost:3000](http://localhost:3000). On first run, the script copies missing `.env` files from the examples. `up` applies additive schema changes to existing volumes. Demo data loads only on a fresh volume.

| Script command | What it does |
|---|---|
| `up`, `down`, `restart` | Start, stop or restart the stack while keeping the database volume |
| `status`, `logs <part>` | Inspect containers or follow logs (`db`, `backend`, `frontend`) |
| `rebuild <part>` | Rebuild and restart one part |
| `check-db` | Validate the running database with the backend's settings |
| `dump` | Export a SQL backup |
| `reset-db` | Delete the MySQL volume and reload the schema and demo data |

## Component docs

- [Frontend](frontend/README.md)
- [Backend](backend/README.md)
- [Database](database/README.md) and [ER diagram](database/docs/er-diagram.svg)

Review feature branches, then merge locally and push. This project does not use pull requests.

## Planned features

1. **Storefront UI:** Build a responsive catalogue, product details, basket and checkout so customers can browse and place orders.
2. **Customer login:** Let customers sign in with email and password and see their own order history.
3. **Admin login:** Provide an admin sign-in and restrict admin pages and API operations to the `ADMIN` role.
4. **Order status:** List paid orders in the admin area and let admins mark completed orders as `FULFILLED`.
5. **User management:** Let admins create and delete customer accounts. Ask for confirmation before deleting and show a clear message if existing orders prevent deletion.
