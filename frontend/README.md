# Frontend

The frontend is a React and TypeScript app built with Vite. React Router handles page routes, Bootstrap provides styles, and Nginx serves the Docker build. The current storefront has a home page and a simple product editor at `/products`.

For local development, run `npm ci` and `npm run dev` in this folder. Vite proxies `/api` requests to the backend on port 8080 by default. Run `npm run build` for a type check and production build.

The [backend docs](../backend/README.md) list the available endpoints.
