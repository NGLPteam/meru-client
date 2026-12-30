# The Node version in the FROM line below is managed from mise.toml by
# mise/tasks/sync-tool-versions. Change it there, not here.
FROM node:24.24.0-trixie-slim AS base

RUN corepack enable

FROM base AS deps
ENV NODE_ENV=production
WORKDIR /app
COPY package.json yarn.lock* .yarnrc.yml ./

RUN --mount=type=cache,target=/root/.yarn YARN_CACHE_FOLDER=/root/.yarn yarn install

FROM base AS builder

WORKDIR /app

ENV HOSTNAME="0.0.0.0"
ENV NODE_ENV=production
ENV NEXT_SHARP_PATH=/app/node_modules/sharp
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000

# SCRAMBLED RUNTIME ENVS
ENV NEXT_PUBLIC_KEYCLOAK_REALM="NP--KC--REALM"
ENV NEXT_PUBLIC_KEYCLOAK_CLIENT_ID="NP--KC--CLIENT_ID"
ENV NEXT_PUBLIC_KEYCLOAK_URL="NP--KC--URL"
ENV NEXT_PUBLIC_FE_URL="NP--FE--URL"
ENV NEXT_PUBLIC_ADMIN_URL="NP--ADMIN--URL"
ENV NEXT_PUBLIC_API_URL="NP--API--URL"
ENV REDIS_CACHE="enabled"

COPY --from=deps /app/node_modules ./node_modules
COPY . ./

RUN --mount=type=cache,target=/app/.next/cache yarn build

COPY docker/entrypoint.sh /app/entrypoint.sh

RUN chmod +x /app/entrypoint.sh

ENTRYPOINT ["/app/entrypoint.sh"]

EXPOSE 3000

CMD ["yarn", "start"]
