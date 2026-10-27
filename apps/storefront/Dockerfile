# syntax=docker/dockerfile:1
# Build from the repository root:
#   docker build -f apps/storefront/Dockerfile .

# ---- dependencies -----------------------------------------------------------
FROM node:24-alpine AS deps
RUN npm install -g pnpm@12.11.2
WORKDIR /app
# Manifests only, so this layer stays cached until a dependency changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/storefront/package.json apps/storefront/
COPY packages/shared/package.json packages/shared/
COPY packages/ui/package.json packages/ui/
COPY packages/commerce/package.json packages/commerce/
# The app and the workspace packages it depends on; root tooling is skipped.
RUN pnpm install --frozen-lockfile --filter "@ordexe/storefront..."

# ---- build ------------------------------------------------------------------
FROM deps AS build
COPY tsconfig.base.json ./
COPY packages ./packages
COPY apps/storefront ./apps/storefront
# NEXT_PUBLIC_* values are inlined into the bundle at build time.
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_STOREFRONT_URL
ARG NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_STOREFRONT_URL=$NEXT_PUBLIC_STOREFRONT_URL \
    NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN=$NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_OPTIONS=--max-old-space-size=3072
RUN pnpm --filter "@ordexe/storefront" build

# ---- runtime (standalone server) -------------------------------------------
FROM node:24-alpine AS runtime
# HOSTNAME must stay 0.0.0.0 (not 127.0.0.1) so store rewrites in
# src/proxy.ts are treated as internal by Next; see internalUrl() there.
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
# Standalone output is rooted at the repository root (outputFileTracingRoot),
# so server.js lands at apps/storefront/server.js.
COPY --from=build --chown=node:node /app/apps/storefront/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/storefront/.next/static ./apps/storefront/.next/static
COPY --from=build --chown=node:node /app/apps/storefront/public ./apps/storefront/public
USER node
EXPOSE 3000
CMD ["node", "apps/storefront/server.js"]
