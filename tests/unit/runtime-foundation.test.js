import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'bun:test';

import { BunHTTPServer } from '../../core/bun-runtime.js';
import * as fsp from 'node:fs/promises';
import * as path from 'node:path';
import { actions } from '../../core/actions.js';
import { authMiddleware, MiddlewareManager } from '../../core/middleware.js';
import { SESSION_COOKIE_NAME, getRequestIdentity, parseCookieHeader } from '../../core/request-identity.js';
import { sessionStore } from '../../core/session-store.js';
import { handleApiRequest } from '../../core/server/router.js';

const TEST_DIR = './test-runtime-pages';
const TEST_CONFIG_DIR = './test-runtime-config';
const TEST_MIDDLEWARE_DIR = './test-runtime-middleware';
const FINTECH_TEMPLATE_DIR = './templates/starter-fintech';
const DASHBOARD_TEMPLATE_DIR = './templates/starter-dashboard';

describe('Runtime Foundation', () => {
  beforeAll(async () => {
    await fsp.mkdir(path.join(TEST_DIR, "users"), { recursive: true });
    await fsp.writeFile(path.join(TEST_DIR, "index.html"), "<h1>Home</h1>");
    await fsp.writeFile(
      path.join(TEST_DIR, "users", "[id].js"),
      "export default function Page({ params }) { return params.id; }"
    );

    await fsp.mkdir(path.join(TEST_CONFIG_DIR, "src", "pages", "api", "users"), { recursive: true });
    await fsp.mkdir(path.join(TEST_CONFIG_DIR, "src", "pages", "context"), { recursive: true });
    await fsp.writeFile(
      path.join(TEST_CONFIG_DIR, "africode.config.js"),
      [
        "export default {",
        "  server: { port: 4321 },",
        "  directories: { pages: 'src/pages' },",
        "  custom: { label: 'configured-runtime' }",
        "};"
      ].join("\n")
    );
    await fsp.writeFile(
      path.join(TEST_CONFIG_DIR, "src", "pages", "index.js"),
      "export default function Page({ config }) { return config.custom.label + ':' + config.server.port; }"
    );
    await fsp.writeFile(
      path.join(TEST_CONFIG_DIR, "src", "pages", "context", "[id].js"),
      [
        "export default function Page(ctx) {",
        "  const required = ['req', 'url', 'pathname', 'params', 'sessionId', 'state', 'actions', 'sessionStore', 'route', 'config'];",
        "  const present = required.every((key) => key in ctx);",
        "  return JSON.stringify({ present, routeParam: ctx.params.id, routeParamMirror: ctx.route.params.id, isDynamic: ctx.route.isDynamic });",
        "}"
      ].join("\n")
    );
    await fsp.writeFile(
      path.join(TEST_CONFIG_DIR, "src", "pages", "api", "status.js"),
      [
        "export function GET({ config }) {",
        "  return new Response('get:' + config.custom.label);",
        "}",
        "",
        "export async function POST({ req }) {",
        "  const body = await req.json();",
        "  return new Response('post:' + body.name);",
        "}"
      ].join("\n")
    );
    await fsp.writeFile(
      path.join(TEST_CONFIG_DIR, "src", "pages", "api", "users", "[id].js"),
      "export function GET({ params }) { return new Response('user:' + params.id); }"
    );
    await fsp.writeFile(
      path.join(TEST_CONFIG_DIR, "src", "pages", "api", "context.js"),
      [
        "export function GET(ctx) {",
        "  const required = ['req', 'url', 'pathname', 'params', 'sessionId', 'state', 'actions', 'sessionStore', 'route', 'config'];",
        "  return {",
        "    present: required.every((key) => key in ctx),",
        "    pathname: ctx.pathname,",
        "    isApi: ctx.route.isApi,",
        "    configLabel: ctx.config.custom.label",
        "  };",
        "}"
      ].join("\n")
    );

    await fsp.mkdir(path.join(TEST_MIDDLEWARE_DIR, "pages", "api"), { recursive: true });
    await fsp.writeFile(
      path.join(TEST_MIDDLEWARE_DIR, "pages", "index.js"),
      "export default function Page({ configInjected, firstMiddleware, secondMiddleware }) { return [configInjected, firstMiddleware, secondMiddleware].join(':'); }"
    );
    await fsp.writeFile(
      path.join(TEST_MIDDLEWARE_DIR, "pages", "api", "status.js"),
      "export function GET({ configInjected }) { return new Response('api:' + configInjected); }"
    );
  });

  afterAll(async () => {
    await fsp.rm(TEST_DIR, { recursive: true, force: true });
    await fsp.rm(TEST_CONFIG_DIR, { recursive: true, force: true });
    await fsp.rm(TEST_MIDDLEWARE_DIR, { recursive: true, force: true });
  });

  beforeEach(() => {
    sessionStore.clear();
  });

  it("parses cookies and respects a valid session id", () => {
    const cookies = parseCookieHeader(`foo=bar; ${SESSION_COOKIE_NAME}=123e4567-e89b-12d3-a456-426614174000; theme=dark`);

    expect(cookies.foo).toBe("bar");
    expect(cookies[SESSION_COOKIE_NAME]).toBe("123e4567-e89b-12d3-a456-426614174000");

    const request = new Request("http://localhost", {
      headers: {
        cookie: `${SESSION_COOKIE_NAME}=123e4567-e89b-12d3-a456-426614174000`
      }
    });

    expect(getRequestIdentity(request)).toBe("123e4567-e89b-12d3-a456-426614174000");
  });

  it("creates and updates session-backed counters", () => {
    const sessionId = "123e4567-e89b-12d3-a456-426614174000";

    expect(actions.getCounter(sessionId)).toBe(0);
    expect(actions.incrementCounter(sessionId)).toBe(1);
    expect(actions.incrementCounter(sessionId)).toBe(2);
    expect(sessionStore.has(sessionId)).toBe(true);
    expect(sessionStore.get(sessionId).counter.value).toBe(2);
  });

  it("keeps auth middleware opt-in", async () => {
    const manager = new MiddlewareManager();
    manager.use(async () => ({ context: { flag: true } }));

    const context = { req: new Request("http://localhost/test"), pathname: "/test" };
    const result = await manager.run(context);

    expect(result).toBeNull();
    expect(context.flag).toBe(true);

    const guard = authMiddleware({ protectedPaths: ["/admin"], authorize: async () => false });
    const blocked = await guard({ pathname: "/admin", req: new Request("http://localhost/admin") });
    expect(blocked.response).toBeInstanceOf(Response);
    expect(blocked.response.status).toBe(401);
  });

  it("serves html pages and passes dynamic params to js routes", async () => {
    const server = new BunHTTPServer({ pagesDir: TEST_DIR });

    const home = await server.handleRequest(new Request("http://localhost/"));
    expect(await home.text()).toContain("Home");

    const profile = await server.handleRequest(new Request("http://localhost/users/42"));
    expect(await profile.text()).toBe("42");
  });

  it("loads africode.config.js and uses configured src/pages routes", async () => {
    const server = new BunHTTPServer({ projectRoot: TEST_CONFIG_DIR });

    const page = await server.handleRequest(new Request("http://localhost/"));
    expect(await page.text()).toBe("configured-runtime:4321");
    expect(server.port).toBe(4321);
    expect(server.pagesDir.replace(/\\/g, "/")).toEndWith("test-runtime-config/src/pages");

    const api = await server.handleRequest(new Request("http://localhost/api/status"));
    expect(await api.text()).toBe("get:configured-runtime");
  });

  it("handles configured src/pages/api methods, params, and unsupported methods", async () => {
    const server = new BunHTTPServer({ projectRoot: TEST_CONFIG_DIR });

    const getStatus = await server.handleRequest(new Request("http://localhost/api/status"));
    expect(getStatus.status).toBe(200);
    expect(await getStatus.text()).toBe("get:configured-runtime");

    const postStatus = await server.handleRequest(new Request("http://localhost/api/status", {
      method: "POST",
      body: JSON.stringify({ name: "wallet" }),
      headers: { "Content-Type": "application/json" }
    }));
    expect(postStatus.status).toBe(200);
    expect(await postStatus.text()).toBe("post:wallet");

    const dynamicUser = await server.handleRequest(new Request("http://localhost/api/users/42"));
    expect(dynamicUser.status).toBe(200);
    expect(await dynamicUser.text()).toBe("user:42");

    const unsupported = await server.handleRequest(new Request("http://localhost/api/status", {
      method: "DELETE"
    }));
    expect(unsupported.status).toBe(405);
    expect(unsupported.headers.get("Allow")).toBe("GET, POST");
    expect(await unsupported.text()).toBe("Method Not Allowed");
  });

  it("provides standardized route context and serializes object outputs as JSON", async () => {
    const server = new BunHTTPServer({ projectRoot: TEST_CONFIG_DIR });

    const page = await server.handleRequest(new Request("http://localhost/context/abc"));
    expect(page.headers.get("Content-Type")).toBe("text/html");
    const pageContext = JSON.parse(await page.text());
    expect(pageContext.present).toBe(true);
    expect(pageContext.routeParam).toBe("abc");
    expect(pageContext.routeParamMirror).toBe("abc");
    expect(pageContext.isDynamic).toBe(true);

    const api = await server.handleRequest(new Request("http://localhost/api/context"));
    expect(api.headers.get("Content-Type")).toBe("application/json");
    const apiContext = await api.json();
    expect(apiContext).toEqual({
      present: true,
      pathname: "/api/context",
      isApi: true,
      configLabel: "configured-runtime"
    });
  });

  it("executes fintech starter API routes through the configured runtime", async () => {
    const server = new BunHTTPServer({ projectRoot: FINTECH_TEMPLATE_DIR });

    const invalidAuth = await server.handleRequest(new Request("http://localhost/api/auth", {
      method: "POST",
      body: JSON.stringify({ email: "bad", password: "short" }),
      headers: { "Content-Type": "application/json" }
    }));
    expect(invalidAuth.status).toBe(400);
    expect((await invalidAuth.json()).code).toBe("INVALID_CREDENTIALS");

    const validAuth = await server.handleRequest(new Request("http://localhost/api/auth", {
      method: "POST",
      body: JSON.stringify({ email: "user@example.com", password: "correct-password" }),
      headers: { "Content-Type": "application/json" }
    }));
    expect(validAuth.status).toBe(200);
    expect((await validAuth.json()).user.kycStatus).toBe("verified");

    const wallet = await server.handleRequest(new Request("http://localhost/api/wallet"));
    expect(wallet.status).toBe(200);
    const walletData = await wallet.json();
    expect(walletData.wallet.currency).toBe("TZS");
    expect(walletData.transactions.length).toBeGreaterThan(0);

    const invalidTransfer = await server.handleRequest(new Request("http://localhost/api/transfer", {
      method: "POST",
      body: JSON.stringify({ amount: 1000 }),
      headers: { "Content-Type": "application/json" }
    }));
    expect(invalidTransfer.status).toBe(400);
    expect((await invalidTransfer.json()).code).toBe("RECIPIENT_REQUIRED");

    const approvedTransfer = await server.handleRequest(new Request("http://localhost/api/transfer", {
      method: "POST",
      body: JSON.stringify({ recipient: "merchant_demo", amount: 1000 }),
      headers: { "Content-Type": "application/json" }
    }));
    expect(approvedTransfer.status).toBe(202);
    expect((await approvedTransfer.json()).compliance.decision).toBe("approved");

    const blockedTransfer = await server.handleRequest(new Request("http://localhost/api/transfer", {
      method: "POST",
      body: JSON.stringify({ recipient: "merchant_demo", amount: 999999999999 }),
      headers: { "Content-Type": "application/json" }
    }));
    expect(blockedTransfer.status).toBe(403);
    expect((await blockedTransfer.json()).code).toBe("AML_LIMIT_EXCEEDED");

    const invalidWebhook = await server.handleRequest(new Request("http://localhost/api/webhooks/payment", {
      method: "POST",
      body: JSON.stringify({ type: "payment.succeeded" }),
      headers: { "Content-Type": "application/json" }
    }));
    expect(invalidWebhook.status).toBe(401);
    expect((await invalidWebhook.json()).code).toBe("INVALID_SIGNATURE");

    const validWebhook = await server.handleRequest(new Request("http://localhost/api/webhooks/payment", {
      method: "POST",
      body: JSON.stringify({ type: "payment.succeeded", transactionId: "txn_demo" }),
      headers: {
        "Content-Type": "application/json",
        "x-africode-signature": process.env.WEBHOOK_SIGNING_SECRET || "whsec_mock_africode_fintech"
      }
    }));
    expect(validWebhook.status).toBe(200);
    expect((await validWebhook.json()).transactionId).toBe("txn_demo");
  });

  it("discovers fintech APIs from src/pages in development mode", async () => {
    const pagesDir = path.join(process.cwd(), "templates/starter-fintech/src/pages");

    for (const endpoint of ["/api/auth", "/api/wallet", "/api/dashboard"]) {
      const response = await handleApiRequest(new Request(`http://localhost${endpoint}`), { pagesDir });
      expect(response).not.toBeNull();
      expect(response.status).toBe(200);
    }

    const nestedResponse = await handleApiRequest(new Request("http://localhost/api/webhooks/payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-africode-signature": process.env.WEBHOOK_SIGNING_SECRET || "whsec_mock_africode_fintech"
      },
      body: JSON.stringify({ type: "payment.succeeded", transactionId: "txn_dev_router" })
    }), { pagesDir });

    expect(nestedResponse.status).toBe(200);
    expect((await nestedResponse.json()).transactionId).toBe("txn_dev_router");
  });

  it("executes dashboard starter analytics API through the configured runtime", async () => {
    const server = new BunHTTPServer({ projectRoot: DASHBOARD_TEMPLATE_DIR });

    const response = await server.handleRequest(new Request("http://localhost/api/analytics"));
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.ok).toBe(true);
    expect(data.source).toBe(process.env.ANALYTICS_SOURCE || "mock");
    expect(data.metrics.length).toBeGreaterThan(0);
    expect(data.activity.length).toBeGreaterThan(0);
  });

  it("runs config middleware that allows and mutates route context", async () => {
    const server = new BunHTTPServer({
      projectRoot: TEST_MIDDLEWARE_DIR,
      configPath: false,
      config: {
        middleware: [
          () => ({ context: { firstMiddleware: "first" } }),
          (ctx) => ({ context: { configInjected: ctx.pathname, secondMiddleware: "second" } })
        ]
      }
    });

    const page = await server.handleRequest(new Request("http://localhost/"));
    expect(await page.text()).toBe("/:first:second");

    const api = await server.handleRequest(new Request("http://localhost/api/status"));
    expect(await api.text()).toBe("api:/api/status");
  });

  it("lets config middleware block with a Response", async () => {
    const server = new BunHTTPServer({
      projectRoot: TEST_MIDDLEWARE_DIR,
      configPath: false,
      config: {
        interceptors: (ctx) => {
          if (ctx.pathname === "/blocked") {
            return new Response("blocked by config", { status: 403 });
          }

          return {};
        }
      }
    });

    const blocked = await server.handleRequest(new Request("http://localhost/blocked"));
    expect(blocked.status).toBe(403);
    expect(await blocked.text()).toBe("blocked by config");

    const allowed = await server.handleRequest(new Request("http://localhost/"));
    expect(await allowed.text()).toBe("::");
  });
});
