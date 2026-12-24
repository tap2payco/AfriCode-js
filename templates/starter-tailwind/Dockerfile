# AfriCode production image: one Bun process serving the app with `africode start`.
#
#   docker build -t my-app .
#   docker run -p 3000:3000 --env-file .env my-app
#
# Runs on any host that runs containers. See DEPLOYMENT.md in @africode/core.

ARG BUN_VERSION=1.3

# Install dependencies and run the project's build script, if it has one.
FROM oven/bun:${BUN_VERSION}-alpine AS build
WORKDIR /app
COPY package.json bun.lock* ./
RUN if [ -f bun.lock ]; then bun install --frozen-lockfile; else bun install; fi
COPY . .
RUN if grep -q '"build"' package.json; then bun run build; fi

# Runtime image: production dependencies and the built app only.
FROM oven/bun:${BUN_VERSION}-alpine
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
COPY package.json bun.lock* ./
RUN if [ -f bun.lock ]; then bun install --frozen-lockfile --production; else bun install --production; fi \
    && mkdir -p /app/data && chown bun:bun /app/data
COPY --from=build --chown=bun:bun /app .

# The database lives in /app/data. Mount a volume there or a new container
# starts with an empty one:  docker run -v app-data:/app/data ...
ENV DB_FILE=/app/data/app.db
VOLUME ["/app/data"]

USER bun
EXPOSE 3000
STOPSIGNAL SIGTERM
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD bun -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"

# Run the CLI directly so Bun is PID 1 and receives SIGTERM for a graceful drain.
CMD ["bun", "node_modules/@africode/core/bin/africode.js", "start"]
