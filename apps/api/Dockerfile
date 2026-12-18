# The hosted chord reader: the API in read-only demo mode, with only the chord reader open to the
# Pages origin. Build from the repo root:  docker build -f apps/api/Dockerfile -t reharm-reader .
# Needs at run time: ANTHROPIC_API_KEY (a secret) and a writable volume at /data for the monthly budget.
FROM node:22-slim

WORKDIR /app

# Workspace manifests first so the install layer is cached. Only the API and theory-core are installed
# (tsx is the API's runner, so those two's dev dependencies come along; the web app's and root's don't).
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/theory-core/package.json packages/theory-core/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci -w @reharm/api -w @reharm/theory-core --include-workspace-root=false --ignore-scripts --no-audit --no-fund \
  && npm cache clean --force

COPY packages/theory-core/tsconfig.json packages/theory-core/
COPY packages/theory-core/src packages/theory-core/src
COPY apps/api/tsconfig.json apps/api/
COPY apps/api/src apps/api/src
COPY apps/api/demo apps/api/demo

# Read-only demo server with the public reader. The month's spend lives on the volume, so a restart or a
# redeploy keeps the $ cap; /api/health says readerUsage "saved" when it can write there.
ENV NODE_ENV=production \
    DEMO_MODE=true \
    READ_CHART_PUBLIC=true \
    READ_USAGE_FILE=/data/read-usage.json \
    PORT=8787

EXPOSE 8787
WORKDIR /app/apps/api
CMD ["node", "--import", "tsx", "src/index.ts"]
