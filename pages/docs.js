import { html, Layout } from 'africode';

/**
 * Refined Documentation Page
 * Enhanced visual design with glassmorphism and modern typography.
 */
export default function DocsPage() {
    return Layout({
        title: "Documentation - AfriCode",
        meta: html`<link rel="preconnect" href="https://fonts.googleapis.com">
                   <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">`,
        children: html`
            <style>
                /* Enhanced Design System */
                body { font-family: 'Inter', system-ui, sans-serif; background: #0a0a0f; color: #e2e8f0; margin: 0; }
                
                /* Glassmorphism Sidebar */
                .sidebar {
                    width: 280px; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(16px);
                    border-right: 1px solid rgba(255,255,255,0.05); padding: 30px 24px;
                    position: fixed; bottom: 0; top: 70px; overflow-y: auto;
                }
                .sidebar h3 { 
                    color: #fcd116; font-size: 0.7rem; text-transform: uppercase; 
                    letter-spacing: 0.15em; margin-bottom: 16px; font-weight: 700;
                }
                .sidebar a { 
                    display: block; color: #94a3b8; text-decoration: none; padding: 10px 16px;
                    border-radius: 8px; margin-bottom: 4px; font-size: 0.9rem; transition: all 0.2s ease;
                }
                .sidebar a:hover { background: rgba(255,255,255,0.05); color: #fff; }
                .sidebar .divider { height: 1px; background: rgba(255,255,255,0.05); margin: 24px 0; }

                /* Main Content */
                .content {
                    margin-left: 280px; padding: 60px 80px; max-width: 900px;
                }
                .content h1 { 
                    font-size: 3rem; font-weight: 800; letter-spacing: -0.03em;
                    background: linear-gradient(to right, #fff, #94a3b8);
                    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                    margin-bottom: 16px;
                }
                .content p.lead { font-size: 1.2rem; color: #94a3b8; line-height: 1.7; margin-bottom: 40px; }

                /* Code Blocks */
                .code-block {
                    background: linear-gradient(145deg, #1e293b, #0f172a);
                    padding: 24px 28px; border-radius: 12px; font-family: 'Fira Code', monospace;
                    border: 1px solid rgba(255,255,255,0.05); margin: 24px 0;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                }
                .code-block .prompt { color: #1eb53a; }
                .code-block .cmd { color: #e2e8f0; }

                /* Section Styling */
                section { margin-bottom: 80px; }
                section h2 { font-size: 1.8rem; font-weight: 700; margin-bottom: 16px; color: #fff; }
                section p { color: #94a3b8; line-height: 1.7; }

                /* File Tree */
                .file-tree { 
                    background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; 
                    padding: 24px; font-family: 'Fira Code', monospace; font-size: 0.85rem;
                }
                .file-tree .folder { color: #fcd116; }
                .file-tree .file { color: #94a3b8; }
                .file-tree .comment { color: #475569; }
            </style>

            <af-navbar logo="AfriCode" theme="dark">
                <a href="/">Home</a>
                <a href="/docs" class="active">Docs</a>
                <a href="/components">Components</a>
            </af-navbar>

            <div style="display: flex; min-height: 100vh; padding-top: 70px;">
                <!-- Sidebar -->
                <aside class="sidebar">
                    <h3>Getting Started</h3>
                    <a href="#install">Installation</a>
                    <a href="#structure">Project Structure</a>
                    <a href="#first-page">Your First Page</a>
                    
                    <div class="divider"></div>
                    
                    <h3>Core Concepts</h3>
                    <a href="#js-first">JS-First Architecture</a>
                    <a href="#routing">File-Based Routing</a>
                    <a href="#components">Web Components</a>
                    
                    <div class="divider"></div>
                    
                    <h3>API Reference</h3>
                    <a href="#html-tag">html\`\` Tag</a>
                    <a href="#layout">Layout Component</a>
                </aside>

                <!-- Content -->
                <main class="content">
                    <h1>Getting Started</h1>
                    <p class="lead">
                        Build the next generation of African web experiences with a framework 
                        designed for speed, sovereignty, and cultural expression.
                    </p>

                    <section id="install">
                        <h2>Installation</h2>
                        <p>Create a new project in seconds using the AfriCode CLI:</p>
                        
                        <div class="code-block">
                            <span class="prompt">$</span> <span class="cmd">bun x africode new my-app</span>
                        </div>
                        
                        <p>Then start the development server:</p>
                        
                        <div class="code-block">
                            <span class="prompt">$</span> <span class="cmd">cd my-app && bun run dev</span>
                        </div>
                    </section>

                    <section id="structure">
                        <h2>Project Structure</h2>
                        <p>AfriCode uses a file-based routing system. Create a file in <code>pages/</code> and it becomes a route.</p>

                        <div class="file-tree">
<pre>
<span class="folder">my-app/</span>
├── package.json
├── <span class="folder">pages/</span>
│   ├── index.js      <span class="comment">// → /</span>
│   ├── about.js      <span class="comment">// → /about</span>
│   └── <span class="folder">api/</span>
│       └── users.js  <span class="comment">// → /api/users</span>
├── <span class="folder">public/</span>
└── <span class="folder">styles/</span>
</pre>
                        </div>
                    </section>

                    <section id="first-page">
                        <h2>Your First Page</h2>
                        <p>Every page exports a default function that returns HTML:</p>

                        <div class="code-block">
<pre style="margin: 0; color: #e2e8f0;">
<span style="color: #c084fc;">import</span> { html, Layout } <span style="color: #c084fc;">from</span> <span style="color: #22d3ee;">'africode'</span>;

<span style="color: #c084fc;">export default function</span> <span style="color: #fcd116;">HomePage</span>() {
    <span style="color: #c084fc;">return</span> Layout({
        title: <span style="color: #22d3ee;">"My App"</span>,
        children: html\`
            <span style="color: #94a3b8;">&lt;h1&gt;</span>Hello Africa<span style="color: #94a3b8;">&lt;/h1&gt;</span>
        \`
    });
}
</pre>
                        </div>
                    </section>
                </main>
            </div>
        `
    });
}
