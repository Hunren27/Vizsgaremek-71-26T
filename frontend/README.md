# Frontend

The frontend is a React and TypeScript app built with Vite. React Router handles page routes, Bootstrap provides styles, and Nginx serves the Docker build.

For local development, run `npm ci` and `npm run dev` in this folder. Vite proxies `/api` requests to the backend on port 8080 by default. Run `npm run build` for a type check and production build.

## CRUD test page

Open [`/dev/crud`](http://localhost:3000/dev/crud) directly. It has a separate layout and no storefront navigation link. Choose a table and operation, fill in any item keys, and edit the example JSON for writes. The page shows the API response or error.

Sign in as an admin before changing products or images. The other five resources need the separate `DEV_CRUD_TOKEN`. The page keeps that token in memory only. Writes affect the connected database.

For an existing product, select **Termékek** and use **Termékkép** to upload, preview or remove an image.

The [backend docs](../backend/README.md) list the available endpoints.
## User Flows

### 1. Customer Flow (Browse -> Cart -> Checkout -> Account)
1. **Home (`/`)**: View featured products and navigate to the shop (`/uzlet`).
2. **Shop (`/uzlet`)**: Filter products (by name, max price, stock) and sort results; click a product card.
3. **Product Details (`/uzlet/:id`)**: Select quantity and add item to the cart (`CartContext` + `localStorage`).
4. **Cart Drawer**: Slide-out panel to adjust quantities, remove items, check free shipping threshold (20,000 HUF), and proceed to checkout.
5. **Checkout (`/penztar`)**: Submit shipping and payment details to simulate an order in browser storage.
6. **Account (`/fiokom`)**: Signed-in customers can view their profile and locally stored order history.

### 2. Authentication Flow
1. **Login / Register (`/bejelentkezes`)**: Switch between login and registration tabs; submit credentials (`POST /api/v1/auth/login` or `/register`).
2. The browser receives a session cookie. Customers go to the shop and admins to the editor. `AuthProvider` restores the session from `GET /api/v1/auth/me` and signs out through `POST /api/v1/auth/logout`.

### 3. Admin Flow (Protected `ADMIN` Routes)
1. **Products (`/admin/products`)**: Create, edit, and delete catalog items (`GET/POST/PUT/DELETE /api/v1/products`).
2. **Orders (`/admin/orders`)**: List and filter browser-local orders and mark paid orders as `FULFILLED`.
3. **Users (`/admin/users`)**: Create and delete browser-local demo entries. This screen does not manage real login accounts yet.
