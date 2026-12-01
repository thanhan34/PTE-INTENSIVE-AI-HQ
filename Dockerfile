FROM node:24-bookworm-slim AS base
WORKDIR /hq
RUN npm install -g pnpm@10.32.1
ENV NEXT_TELEMETRY_DISABLED=1 TURBO_TELEMETRY_DISABLED=1
COPY . .
RUN pnpm install --frozen-lockfile && pnpm build
USER node
FROM base AS web
EXPOSE 3000
CMD ["pnpm","--filter","@hq/web","start"]
FROM base AS worker
CMD ["pnpm","--filter","@hq/worker","start"]