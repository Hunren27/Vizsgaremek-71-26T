# WebShopProject

WebShopProject is an online shop built as an exam project. Customers can browse the catalogue, add items to a basket and place an order. Admins can manage products, review orders, record cash payments and mark paid orders as fulfilled. The separate `/dev/crud` page tests the REST API. Product images are stored in MySQL.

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

## Current state

The catalogue, accounts, signed-in carts, checkout, customer order history and admin product editor use MySQL. [Sign in](http://localhost:3000/bejelentkezes) or register to merge a guest cart and place an order. See [admin setup](database/README.md#demo-data) for new and existing databases.

Card payments are simulated. At [Admin orders](http://localhost:3000/admin/orders), record cash on delivery after collection, then mark the paid order fulfilled. Customers see the saved status in their order history.

At [Admin users](http://localhost:3000/admin/users), admins can create customer logins and see each customer's order count. Deleting a customer requires confirmation and is blocked once they have submitted an order, even before payment.

At [Admin products](http://localhost:3000/admin/products), preview, upload, replace or remove a product image. The storefront and order views use the current product image or a product initial when no image is available. The [frontend guide](frontend/README.md#product-images) covers file limits and saving.

Verified with the frontend production build, backend schema check and [HTTP integration tests](backend/README.md#run-locally) on MySQL 8.4. Chromium checks covered guest carts, registration, checkout, account history, admin fulfillment, customer management and the product image workflow.

## Next steps

1. **Demo catalogue:** Replace the shared sample image with product-specific photos.
2. **Image delivery:** Consider smaller thumbnail variants if the catalogue grows. The browser currently scales each original image.
