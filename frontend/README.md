# Frontend

The frontend is a React and TypeScript app built with Vite. React Router handles page routes, Bootstrap provides styles, and Nginx serves the Docker build. The current storefront has a home page and a simple product editor at `/products`.

For local development, run `npm ci` and `npm run dev` in this folder. Vite proxies `/api` requests to the backend on port 8080 by default. Run `npm run build` for a type check and production build.

## CRUD test page

Open [`/dev/crud`](http://localhost:3000/dev/crud) directly. It has a separate layout and no storefront navigation link. Choose a table and operation, fill in any item keys, and edit the example JSON for writes. The page shows the API response or error.

The five protected resources need the backend's `DEV_CRUD_TOKEN`. The page keeps the token in memory only. Writes affect the connected database.

For an existing product, select **Termékek** and use **Termékkép** to upload, preview or remove an image.

The [backend docs](../backend/README.md) list the available endpoints.
## User Flows

### 1. Customer Flow (Browse -> Cart -> Checkout -> Account)
1. **Home (`/`)**: View featured products and navigate to the shop (`/uzlet`).
2. **Shop (`/uzlet`)**: Filter products (by name, max price, stock) and sort results; click a product card.
3. **Product Details (`/uzlet/:id`)**: Select quantity and add item to the cart (`CartContext` + `localStorage`).
4. **Cart Drawer**: Slide-out panel to adjust quantities, remove items, check free shipping threshold (20,000 HUF), and proceed to checkout.
5. **Checkout (`/penztar`)**: Fill in validated shipping details and payment method, submit order (`POST /api/v1/orders`), and view order confirmation.
6. **Account (`/fiokom`)**: Authenticated customers can view their profile and track past order statuses (`PAID` / `FULFILLED`).

### 2. Authentication Flow
1. **Login / Register (`/bejelentkezes`)**: Switch between login and registration tabs; submit credentials (`POST /api/v1/auth/login` or `/register`).
2. Store JWT token (`Authorization: Bearer <token>`) and user role (`CUSTOMER` or `ADMIN`), then redirect accordingly.

### 3. Admin Flow (Protected `ADMIN` Routes)
1. **Products (`/admin/products`)**: Create, edit, and delete catalog items (`GET/POST/PUT/DELETE /api/v1/products`).
2. **Orders (`/admin/orders`)**: List and filter incoming orders; mark paid orders as `FULFILLED` (`PATCH /api/v1/orders/:id`).
3. **Users (`/admin/users`)**: Create new accounts (`POST /api/v1/users`) and delete users with confirmation (blocked if existing orders are present).
