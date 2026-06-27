# Build stage for shared package
FROM node:22-alpine AS shared-builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/shared/tsconfig.json ./packages/shared/
COPY packages/shared/src ./packages/shared/src
RUN pnpm install --filter @telehealth/shared
RUN pnpm --filter @telehealth/shared build

# API build
FROM node:22-alpine AS api-builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY apps/api/package.json ./apps/api/
COPY packages/shared/package.json ./packages/shared/
COPY --from=shared-builder /app/packages/shared/dist ./packages/shared/dist
COPY apps/api ./apps/api
COPY packages/shared ./packages/shared
RUN pnpm install --filter @telehealth/api --filter @telehealth/shared
RUN pnpm --filter @telehealth/api build

FROM node:22-alpine AS api
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY --from=api-builder /app/apps/api/dist ./dist
COPY --from=api-builder /app/apps/api/package.json ./
COPY --from=api-builder /app/node_modules ./node_modules
ENV NODE_ENV=production
EXPOSE 3001
CMD ["node", "dist/main"]

# Web build
FROM node:22-alpine AS web-builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
COPY --from=shared-builder /app/packages/shared/dist ./packages/shared/dist
COPY apps/web ./apps/web
COPY packages/shared ./packages/shared
RUN pnpm install --filter @telehealth/web --filter @telehealth/shared
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter @telehealth/web build

FROM node:22-alpine AS web
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=web-builder /app/apps/web/.next/standalone ./
COPY --from=web-builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=web-builder /app/apps/web/public ./apps/web/public
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
