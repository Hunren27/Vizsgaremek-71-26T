# Frontend

The frontend is a React and TypeScript app built with Vite. React Router handles page routes, Bootstrap provides styles, and Nginx serves the Docker build.

For local development, run `npm ci` and `npm run dev` in this folder. Vite proxies `/api` requests to the backend on port 8080 by default. Run `npm run build` for a type check and production build.

## CRUD test page

Open [`/dev/crud`](http://localhost:3000/dev/crud) directly. It has a separate layout and no storefront navigation link. Choose a table and operation, fill in any item keys, and edit the example JSON for writes. The page shows the API response or error.

Sign in as an admin before changing products or images. The other five resources need the separate `DEV_CRUD_TOKEN`. The page keeps that token in memory only. Writes affect the connected database.

For an existing product, select **Termékek** and use **Termékkép** to upload, preview or remove an image.

The [backend docs](../backend/README.md) list the available endpoints.

## Product images

On `/admin/products`, choose a JPEG, PNG or WebP file up to 2 MiB when creating or editing a product. Check the preview and submit the form. Choosing another file replaces the image. **Kép törlése** stages removal; save and confirm to remove only the image. Undo a pending change with **Képmódosítás visszavonása**.

The editor saves the product first to obtain its ID. If the image request fails, the form keeps the saved ID and selection so you can retry without duplicating the product.

Featured products prioritize items with images. Cards, details, carts, checkout, order history and admin tables show the current image. Missing or unreadable images fall back to the product initial.

## User Flows

### 1. Customer Flow (Browse -> Cart -> Checkout -> Account)
1. **Home (`/`)**: View featured products and navigate to the shop (`/uzlet`).
2. **Shop (`/uzlet`)**: Filter products (by name, max price, stock) and sort results; click a product card.
3. **Product Details (`/uzlet/:id`)**: Add a quantity. Guests use browser storage. Signing in merges available quantities into the saved account cart, then clears the guest copy.
4. **Cart Drawer**: Slide-out panel to adjust quantities, remove items, check free shipping threshold (20,000 HUF), and proceed to checkout.
5. **Checkout (`/penztar`)**: Guests return here after authentication. Submit shipping details and payment choice to `POST /api/v1/orders`. A changed price, basket or insufficient stock requires review. Only a confirmed order clears the cart.
6. **Account (`/fiokom`)**: View the profile and signed-in customer's order history from `GET /api/v1/orders`.

### 2. Authentication Flow
1. **Login / Register (`/bejelentkezes`)**: Switch between login and registration tabs; submit credentials (`POST /api/v1/auth/login` or `/register`).
2. The browser receives a session cookie. Customers go to the shop and admins to the editor. `AuthProvider` restores the session from `GET /api/v1/auth/me` and signs out through `POST /api/v1/auth/logout`.

### 3. Admin Flow (Protected `ADMIN` Routes)
1. **Products (`/admin/products`)**: Create, edit, and delete catalog items (`GET/POST/PUT/DELETE /api/v1/products`).
2. **Orders (`/admin/orders`)**: Filter saved orders by payment and fulfillment status. Use **Fizetés rögzítése** after collecting cash on delivery. Use **Teljesítés** to confirm fulfillment of a paid order. **Frissítés** loads changes made by other admins.
3. **Users (`/admin/users`)**: Create customer logins with a name, email and password. The list shows submitted order counts. Customers with orders have a visible deletion restriction. For other customers, **Törlés** asks for confirmation before removing the account and its open carts. A conflicting checkout refreshes the list and shows an error.
