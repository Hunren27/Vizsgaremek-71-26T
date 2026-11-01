# Backend - Node.js REST API image
FROM node:24-alpine

WORKDIR /app

# Dependencies first: Docker caches this layer and reinstalls only when package*.json changes,
# so rebuilding after a code change is fast.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

# The upload folder must be writable by the non-root "node" user.
# A named volume mounted here inherits this ownership the first time it is created.
RUN mkdir -p /app/uploads && chown node:node /app/uploads

ENV NODE_ENV=production
USER node
EXPOSE 8080

# Exec form: Node receives SIGTERM directly and can shut down gracefully
CMD ["node", "src/server.js"]
