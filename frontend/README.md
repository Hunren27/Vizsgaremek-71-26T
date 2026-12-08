# Frontend

The frontend is a React and TypeScript app built with Vite. React Router handles page routes, Bootstrap provides styles, and Nginx serves the Docker build. The current storefront has a home page and a simple product editor at `/products`.

For local development, run `npm ci` and `npm run dev` in this folder. Vite proxies `/api` requests to the backend on port 8080 by default. Run `npm run build` for a type check and production build.

## CRUD test page

Open [`/dev/crud`](http://localhost:3000/dev/crud) directly. It has a separate layout and no storefront navigation link. Choose a table and operation, fill in any item keys, and edit the example JSON for writes. The page shows the API response or error.

The five protected resources need the backend's `DEV_CRUD_TOKEN`. The page keeps the token in memory only. Writes affect the connected database.

For an existing product, select **Termékek** and use **Termékkép** to upload, preview or remove an image.

The [backend docs](../backend/README.md) list the available endpoints.
