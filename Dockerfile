FROM node:20-bookworm-slim AS base

# 1. Install dependencies only when needed
FROM base AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# 2. Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# 3. Production image, copy all files and run Next.js
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV SHOWCASE_CAPTURE_ENABLED=1
ENV SHOWCASE_CAPTURE_ALLOW_REMOTE=1

# Install the browser version matching package-lock.json, plus its Debian
# libraries. Use a shared path so the non-root runtime user can launch it.
COPY --from=deps /app/node_modules/playwright /tmp/showcase-install/node_modules/playwright
COPY --from=deps /app/node_modules/playwright-core /tmp/showcase-install/node_modules/playwright-core
RUN node /tmp/showcase-install/node_modules/playwright/cli.js install --with-deps chromium \
    && rm -rf /tmp/showcase-install /var/lib/apt/lists/*

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 --ingroup nodejs --no-create-home nextjs

COPY --from=builder /app/public ./public

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

# Fail the image build if standalone tracing omitted Playwright's runtime files
# or if the non-root user cannot access the installed browser.
RUN node -e "const { chromium } = require('playwright'); if (!require('node:fs').existsSync(chromium.executablePath())) throw new Error('Chromium runtime is missing');"

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]

