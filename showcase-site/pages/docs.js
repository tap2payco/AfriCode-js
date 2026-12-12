import { html, Layout } from 'africode';
import '../components/index.js'; // Load Design System

export default function DocsPage() {
  return Layout({
    title: 'Documentation - AfriCode',
    children: html`
      <af-navbar logo="Docs" theme="dark">
        <a href="/">Home</a>
        <a href="/docs" class="active">Docs</a>
        <a href="/patterns">Patterns</a>
        <a href="/about">About</a>
        <a href="/community">Community</a>
        <a href="/performance">Performance</a>
        <a href="/contact">Contact</a>
      </af-navbar>

      <!-- Sidebar Layout -->
      <div style="display: flex; min-height: 100vh; padding-top: 80px;">
        <!-- Sidebar -->
        <aside
          style="width: 250px; position: fixed; top: 80px; bottom: 0; left: 0; overflow-y: auto; border-right: 1px solid var(--border-color); background: var(--bg-base); padding: 20px;"
        >
          <nav style="display: flex; flex-direction: column; gap: 4px;">
            <div
              style="font-weight: 600; font-size: 0.8rem; color: var(--brand-gold); letter-spacing: 0.05em; margin: 20px 0 10px;"
            >
              GETTING STARTED
            </div>
            <a href="#intro" class="doc-link active">Introduction</a>
            <a href="#install" class="doc-link">Installation</a>
            <a href="#structure" class="doc-link">Project Structure</a>

            <div
              style="font-weight: 600; font-size: 0.8rem; color: var(--brand-gold); letter-spacing: 0.05em; margin: 20px 0 10px;"
            >
              CORE CONCEPTS
            </div>
            <a href="#routing" class="doc-link">File-Based Routing</a>
            <a href="#components" class="doc-link">Web Components</a>
            <a href="#deployment" class="doc-link">Deployment Direction</a>

            <div
              style="font-weight: 600; font-size: 0.8rem; color: var(--brand-gold); letter-spacing: 0.05em; margin: 20px 0 10px;"
            >
              ECOSYSTEM
            </div>
            <a href="/components" class="doc-link">Components</a>
            <a href="/integrations" class="doc-link">Integrations</a>
          </nav>
        </aside>

        <!-- Main Content -->
        <main style="flex: 1; margin-left: 250px; padding: 60px 80px;">
          <af-hero
            title="Documentation"
            subtitle="Build Bun-native applications with file-based routes and registered Web Components."
            align="left"
          ></af-hero>

          <af-section id="intro" title="Introduction">
            <p>
              AfriCode is a Bun-native full-stack framework developed and maintained by Creotix
              Technologies. It provides file-based routing, API routes, Web Components, server
              utilities, patterns, and project starters.
            </p>
            <af-alert variant="info">
              The fintech and compliance modules are scaffolding. They do not perform live NIDA,
              TIPS, AML, or FIU operations.
            </af-alert>
          </af-section>

          <af-section id="install" title="Installation" variant="muted">
            <p>Install Bun 1.3.12 or newer, then install the AfriCode CLI and create a project.</p>
            <pre
              style="background: var(--slate-950); padding: 24px; border-radius: 12px; border: 1px solid var(--glass-border); overflow-x: auto; color: var(--brand-green);"
            >
bun add --global @africode/core@5.0.15
create-africode my-app
cd my-app
bun install
africode dev</pre
            >
          </af-section>

          <af-section id="structure" title="Project Structure">
            <af-grid min-width="250px" gap="24px">
              <af-card>
                <h3>pages/</h3>
                <p style="font-size: 0.9rem; color: var(--text-muted);">
                  File-system routing. Create <code>about.js</code> to get <code>/about</code>.
                </p>
              </af-card>
              <af-card>
                <h3>components/</h3>
                <p style="font-size: 0.9rem; color: var(--text-muted);">
                  Reusable browser elements initialized with <code>init()</code> from
                  <code>@africode/core/browser</code>.
                </p>
              </af-card>
              <af-card>
                <h3>styles/</h3>
                <p style="font-size: 0.9rem; color: var(--text-muted);">
                  Global styles and design tokens from the AfriCode styles package.
                </p>
              </af-card>
              <af-card>
                <h3>core/</h3>
                <p style="font-size: 0.9rem; color: var(--text-muted);">
                  Framework internals. You rarely need to touch this.
                </p>
              </af-card>
            </af-grid>
          </af-section>

          <af-section id="routing" title="File-Based Routing">
            <p>
              Files in the configured pages directory map to routes. For example,
              <code>src/pages/index.js</code> maps to <code>/</code>,
              <code>src/pages/users/[id].js</code> maps to a dynamic route, and
              <code>src/pages/api/status.js</code> defines an API route.
            </p>
            <p>
              API handlers export a function named for the HTTP method, such as <code>GET</code> or
              <code>POST</code>.
            </p>
          </af-section>

          <af-section id="components" title="Web Components" variant="muted">
            <p>
              Initialize registered browser components with
              <code>import { init } from '@africode/core/browser'; init();</code>. Check the
              repository's <code>COMPONENT_SCHEMA.json</code> for current tags, attributes, and
              events.
            </p>
          </af-section>

          <af-section id="deployment" title="Deployment Direction">
            <p>
              AfriCode applications require an environment that supports their Bun runtime and data
              needs. AMD AI Cloud and Alibaba Cloud are target environments to evaluate, not bundled
              integrations, managed infrastructure, or platform certifications.
            </p>
          </af-section>
        </main>
      </div>

      <style>
        .doc-link {
          display: block;
          padding: 8px 12px;
          color: var(--text-muted);
          text-decoration: none;
          border-radius: var(--radius-sm);
          font-size: 0.95rem;
          transition: all 0.2s;
        }
        .doc-link:hover {
          color: var(--text-main);
          background: var(--slate-800);
        }
        .doc-link.active {
          color: var(--brand-gold);
          background: rgba(251, 191, 36, 0.1);
          font-weight: 500;
        }

        h2 {
          font-size: 1.8rem;
          margin-bottom: 20px;
          color: var(--text-main);
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 10px;
        }
        p {
          line-height: 1.7;
          color: var(--text-muted);
          margin-bottom: 1.5rem;
          font-size: 1.05rem;
        }
      </style>
    `,
  });
}
