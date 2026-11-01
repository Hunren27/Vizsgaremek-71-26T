# ---------- Stage 1: build the React app with Node ----------
FROM node:24-alpine AS build

WORKDIR /app

# Dependencies first (cached layer, reinstalled only when package*.json changes)
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Creates the static site in /app/dist
RUN npm run build

# ---------- Stage 2: serve the static files with Nginx ----------
# The final image contains only Nginx and the compiled files - no Node.js, no source code.
FROM nginx:1.28-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
