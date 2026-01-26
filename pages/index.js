import { html, Layout, patterns } from 'africode';

/**
 * Refined Landing Page
 * Premium glassmorphism and animation design.
 */
export default function LandingPage() {
    // Server-Side Pattern Generation
    const allGenerators = Object.values(patterns).filter(fn => typeof fn === 'function' && fn.name.startsWith('generate'));
    const patternGrid = allGenerators.slice(0, 16).map(fn => {
        const bgUrl = fn({ size: 80, primaryColor: '#1e293b', secondaryColor: '#0f172a' });
        return html`<div class="pattern-cell" style="background-image: url('${bgUrl}')"></div>`;
    }).join('');

    return Layout({
        title: "AfriCode - The Rhythmic Web Framework",
        meta: html`
            <meta name="description" content="Build beautiful, performant web apps with African-inspired design.">
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
        `,
        children: html`
            <style>
                * { box-sizing: border-box; }
                body { 
                    font-family: 'Inter', system-ui, sans-serif; 
                    background: #050508; color: #e2e8f0; margin: 0;
                    overflow-x: hidden;
                }

                /* Navbar */
                .nav {
                    position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
                    background: rgba(5, 5, 8, 0.8); backdrop-filter: blur(20px);
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                    padding: 0 40px; height: 70px;
                    display: flex; align-items: center; justify-content: space-between;
                }
                .nav-logo { font-weight: 900; font-size: 1.4rem; color: #fff; text-decoration: none; letter-spacing: -0.02em; }
                .nav-links { display: flex; gap: 32px; }
                .nav-links a { color: #94a3b8; text-decoration: none; font-size: 0.9rem; font-weight: 500; transition: color 0.2s; }
                .nav-links a:hover { color: #fcd116; }

                /* Hero Section */
                .hero {
                    min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center;
                    text-align: center; position: relative; padding: 0 20px;
                }
                .hero-bg {
                    position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: -1;
                    opacity: 0.1; display: grid; grid-template-columns: repeat(4, 1fr); pointer-events: none;
                }
                .pattern-cell { aspect-ratio: 1; background-size: cover; }

                .hero-badge {
                    background: rgba(30,181,58,0.15); border: 1px solid rgba(30,181,58,0.3);
                    color: #1eb53a; font-size: 0.8rem; font-weight: 600; padding: 8px 16px;
                    border-radius: 100px; text-transform: uppercase; letter-spacing: 0.1em;
                    margin-bottom: 24px;
                }
                .hero h1 {
                    font-size: clamp(3rem, 8vw, 6rem); font-weight: 900; letter-spacing: -0.04em;
                    line-height: 1; margin-bottom: 24px;
                    background: linear-gradient(to bottom right, #fff, #64748b);
                    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                }
                .hero p {
                    font-size: 1.25rem; color: #64748b; max-width: 560px; line-height: 1.6; margin-bottom: 40px;
                }
                .hero-actions { display: flex; gap: 16px; }
                .btn {
                    padding: 14px 28px; border-radius: 10px; font-weight: 600; font-size: 0.95rem;
                    text-decoration: none; transition: all 0.2s ease;
                }
                .btn-primary {
                    background: linear-gradient(135deg, #1eb53a, #16873a); color: #fff;
                    box-shadow: 0 4px 20px rgba(30,181,58,0.3);
                }
                .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(30,181,58,0.4); }
                .btn-secondary { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; }
                .btn-secondary:hover { background: #334155; }

                /* Features Section */
                .features {
                    padding: 100px 20px; max-width: 1200px; margin: 0 auto;
                    display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;
                }
                .feature-card {
                    background: linear-gradient(145deg, rgba(30,41,59,0.5), rgba(15,23,42,0.7));
                    border: 1px solid rgba(255,255,255,0.05); border-radius: 16px;
                    padding: 32px; backdrop-filter: blur(10px);
                }
                .feature-card h3 { font-size: 1.2rem; font-weight: 700; margin-bottom: 12px; color: #fff; }
                .feature-card p { color: #64748b; line-height: 1.6; font-size: 0.95rem; }
                .feature-icon { 
                    width: 48px; height: 48px; background: rgba(252,209,22,0.1); border-radius: 12px;
                    display: flex; align-items: center; justify-content: center; margin-bottom: 20px;
                    color: #fcd116; font-size: 1.5rem;
                }
            </style>

            <!-- Navigation -->
            <nav class="nav">
                <a href="/" class="nav-logo">AfriCode</a>
                <div class="nav-links">
                    <a href="/">Home</a>
                    <a href="/docs">Documentation</a>
                    <a href="/components">Components</a>
                </div>
            </nav>

            <!-- Hero -->
            <section class="hero">
                <div class="hero-bg">${patternGrid}</div>
                
                <div class="hero-badge">The Design System of Sovereignty</div>
                <h1>AfriCode</h1>
                <p>
                    A high-performance JavaScript framework that bridges modern web engineering 
                    with the fractal geometry and rich semiotics of African heritage.
                </p>
                <div class="hero-actions">
                    <a href="/docs" class="btn btn-primary">Get Started</a>
                    <a href="/components" class="btn btn-secondary">Explore Components</a>
                </div>
            </section>

            <!-- Features -->
            <section class="features">
                <div class="feature-card">
                    <div class="feature-icon">⚡</div>
                    <h3>Zero Compile</h3>
                    <p>No build step required. Write JS, ship JS. Powered by Bun for instant startup.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">🧩</div>
                    <h3>Web Components</h3>
                    <p>20+ production-ready components with African cultural patterns built-in.</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">🌍</div>
                    <h3>Cultural Expression</h3>
                    <p>Kente, Maasai, Ndebele patterns generated procedurally. Express your heritage.</p>
                </div>
            </section>

            <script type="module">
                import { animateStaggered } from '/core/motion.js';
                animateStaggered('.hero > *', { delay: 80, y: 20 });
                animateStaggered('.feature-card', { delay: 100, y: 30 });
            </script>
        `
    });
}
