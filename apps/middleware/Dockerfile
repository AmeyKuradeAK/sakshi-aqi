FROM node:20-alpine AS builder
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy root workspace files
COPY pnpm-workspace.yaml package.json ./

# Copy shared package
COPY packages/shared ./packages/shared

# Copy middleware
COPY apps/middleware ./apps/middleware

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build shared
RUN pnpm --filter @sakshi-aqi/shared build

# Build middleware
RUN pnpm --filter middleware build

# Production runner
FROM node:20-alpine
WORKDIR /app

# Copy necessary files from builder
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/middleware/dist ./dist
COPY --from=builder /app/apps/middleware/package.json ./package.json

EXPOSE 3000
CMD ["node", "dist/index.js"]
