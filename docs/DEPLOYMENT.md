# 🚀 Multi-Platform Deployment Guides

Because AfriCode leans heavily on **Bun** and **Vanilla Javascript**, compiling the framework constructs an incredibly slim, ultra-fast artifact. You have zero heavy Node.js `node_modules` bloated abstractions to drag around.

## 1. Docker (Recommended for Enterprise)
The most predictable way to deploy AfriCode inside AWS EC2, DigitalOcean, or bare-metal logic.
Create a `Dockerfile` at the root of the project:
```dockerfile
FROM oven/bun:1 as builder
WORKDIR /app
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile
COPY . .
# Transpiles and minifies the SDK down to <50KB!
RUN bun run build 

FROM oven/bun:1-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./
EXPOSE 3000
CMD ["bun", "run", "start"]
```

## 2. Railway
Railway possesses native support for Nixpacks, making deploying Bun-based SSR frameworks trivially simple.
1. Connect your Github Repository to Railway.
2. In the deployment settings, configure the Start Command: `bun run start`.
3. Railway automatically detects the `bun.lockb` and provisions the high-performance Bun runtime on the edge.

## 3. Vercel
Vercel is optimized heavily for Edge Workers and Serverless constructs. Since AfriCode uses standard Web `Response` / `Request` globals, mapping it to Vercel requires bridging into their Edge pipeline.
1. Make sure your local command builds out into `/dist`.
2. Configure your `vercel.json` to route standard inputs into the edge.
```json
{
  "version": 2,
  "builds": [
    { "src": "dist/server.js", "use": "@vercel/node" }
  ],
  "routes": [
    { "src": "/(.*)", "dest": "dist/server.js" }
  ]
}
```

## 4. Netlify
Netlify similarly accepts pre-compiled bundles securely.  
Inside `netlify.toml`:
```toml
[build]
  command = "bun run build"
  publish = "dist"

[dev]
  command = "bun run dev"
```

## 5. Bare-Metal AWS (EC2 / Lightsail)
If utilizing traditional Linux servers:
1. `curl -fsSL https://bun.sh/install | bash`
2. `git clone [repository]`
3. `bun install`
4. `bun run start` 

> [!TIP]
> Use **PM2** or **Systemd** to daemonize the `bun run start` procedure so it automatically restarts on instance crashes!
