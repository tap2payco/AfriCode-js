import { html, Layout, patterns } from 'africode';

/**
 * Ultimate Landing Page
 * "The Rhythm of the Web"
 */
export default function LandingPage() {
    // Generate a rich pattern grid
    const allGenerators = Object.values(patterns).filter(fn => typeof fn === 'function' && fn.name.startsWith('generate'));
    const patternGrid = allGenerators.slice(0, 16).map(fn => {
        const bgUrl = fn({ size: 100, primaryColor: '#334155', secondaryColor: '#1e293b' });
        return html`<div class="pattern-cell" style="background-image: url('${bgUrl}')"></div>`;
    }).join('');

    return Layout({
        title: "AfriCode - The Rhythmic Web Framework",
        meta: html`
            <meta name="description" content="Build beautiful, performant web apps with African-inspired design.">
            <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
        `,
        children: html`
            <style>
                :root {
                    --bg-dark: #020204;
                    --text-main: #e2e8f0;
                    --brand-gold: #fbbf24;
                    --brand-green: #22c55e;
                }
                * { box-sizing: border-box; }
                body { 
                    font-family: 'Outfit', sans-serif; 
                    background: var(--bg-dark); color: var(--text-main); margin: 0;
                    overflow-x: hidden;
                }

                /* Navbar */
                .nav {
                    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
                    background: rgba(2, 2, 4, 0.85); backdrop-filter: blur(24px);
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                    padding: 0 40px; height: 80px;
                    display: flex; align-items: center; justify-content: space-between;
                }
                .nav-logo { font-weight: 800; font-size: 1.5rem; color: #fff; text-decoration: none; letter-spacing: -0.02em; }
                .nav-links { display: flex; gap: 40px; }
                .nav-links a { color: #94a3b8; text-decoration: none; font-size: 0.95rem; font-weight: 500; transition: color 0.2s; }
                .nav-links a:hover { color: var(--brand-gold); }

                /* Hero */
                .hero {
                    min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center;
                    text-align: center; position: relative; padding: 0 20px; overflow: hidden;
                }
                .hero-bg-container {
                    position: absolute; width: 150%; height: 150%; top: -25%; left: -25%; z-index: -1;
                    /* Subtle rotation animation */
                    animation: slowRotate 120s linear infinite;
                    opacity: 0.15;
                    background: radial-gradient(circle at center, transparent 30%, #020204 80%);
                }
                .hero-grid {
                    display: grid; grid-template-columns: repeat(8, 1fr); width: 100%; height: 100%;
                }
                .pattern-cell { background-size: cover; opacity: 0.5; }
                
                @keyframes slowRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

                .hero h1 {
                    font-size: clamp(4rem, 12vw, 8rem); font-weight: 900; letter-spacing: -0.04em;
                    line-height: 0.9; margin-bottom: 24px;
                    background: linear-gradient(135deg, #fff 30%, #94a3b8 100%);
                    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                }
                .hero p {
                    font-size: 1.4rem; color: #94a3b8; max-width: 600px; line-height: 1.5; margin-bottom: 48px; font-weight: 300;
                }
                .hero-actions { display: flex; gap: 20px; flex-wrap: wrap; justify-content: center; }
                .btn {
                    padding: 16px 32px; border-radius: 100px; font-weight: 700; font-size: 1rem;
                    text-decoration: none; transition: transform 0.2s ease, box-shadow 0.2s ease;
                }
                .btn-primary {
                    background: var(--brand-green); color: #020204;
                    box-shadow: 0 0 30px rgba(34, 197, 94, 0.3);
                }
                .btn-primary:hover { transform: scale(1.05); box-shadow: 0 0 50px rgba(34, 197, 94, 0.5); }
                .btn-secondary { background: rgba(255,255,255,0.05); color: #fff; border: 1px solid rgba(255,255,255,0.1); }
                .btn-secondary:hover { background: rgba(255,255,255,0.1); }

                /* Footer */
                footer {
                    border-top: 1px solid rgba(255,255,255,0.05); padding: 80px 40px;
                    background: #020204; text-align: center; color: #64748b;
                }
                .footer-links { display: flex; justify-content: center; gap: 32px; margin-bottom: 32px; }
                .footer-links a { color: #94a3b8; text-decoration: none; transition: color 0.2s; }
                .footer-links a:hover { color: #fff; }

            </style>

            <nav class="nav">
                <a href="/" class="nav-logo">AfriCode</a>
                <div class="nav-links">
                    <a href="/">Home</a>
                    <a href="/docs">Docs</a>
                    <a href="/components">Components</a>
                    <a href="https://github.com/africode" target="_blank">GitHub</a>
                </div>
            </nav>

            <section class="hero">
                <div class="hero-bg-container">
                    <div class="hero-grid">${patternGrid}</div>
                </div>
                
                <h1>AfriCode</h1>
                <p>The Rhythmic Web Framework. <br/> Built for speed, sovereignty, and soul.</p>
                
                <div class="hero-actions">
                    <a href="/docs" class="btn btn-primary">Start Building</a>
                    <a href="/components" class="btn btn-secondary">Component Library</a>
                </div>
            </section>

            <footer>
                <div class="footer-links">
                    <a href="/docs">Documentation</a>
                    <a href="/components">Components</a>
                    <a href="/blog">Blog</a>
                    <a href="/community">Community</a>
                </div>
                <p>&copy; 2026 AfriCode Framework. Open Source (MIT).</p>
                <div style="margin-top: 20px; font-size: 0.9rem; opacity: 0.6;">
                    Built with <span style="color: #ef4444;">♥</span> in Nairobi, Lagos, and Accra.
                </div>
            </footer>

            <script type="module">
                import { animateStaggered } from '/core/motion.js';
                // Subtle staggered entrance
                animateStaggered('.hero > *', { delay: 150, y: 40, duration: 1.2 });
            </script>
        `
    });
}
