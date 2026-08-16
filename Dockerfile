# --- deps & build ---
FROM node:20-alpine AS builder

# bcrypt is a native module and needs a toolchain to compile on install
RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# drop devDependencies now that the build output exists, so the next
# stage only has to copy a production-sized node_modules
RUN npm prune --omit=dev

# --- runtime ---
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# node:20-alpine ships an unprivileged "node" user already
USER node

# Default; actually controlled by the PORT env var at runtime (src/main.ts)
EXPOSE 3000

# All config below is read from process.env at startup — none of it is
# baked into the image. Provide it via `docker run --env-file .env`,
# `docker compose`, or your platform's env var dashboard (Render/Railway):
#   PORT, CORS_ORIGIN
#   MONGO_URI
#   JWT_ACCESS_SECRET, JWT_ACCESS_EXPIRES_IN
#   JWT_REFRESH_SECRET, JWT_REFRESH_EXPIRES_IN
#   SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD, SUPER_ADMIN_NAME
#   S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY,
#   S3_FORCE_PATH_STYLE, S3_PUBLIC_BASE_URL
# See .env.example for descriptions/defaults.

CMD ["node", "dist/main.js"]
