import { html, Layout } from '@africode/core';

/**
 * Home Page — React Interop Starter
 * Route: /
 *
 * This starter demonstrates mounting React components inside AfriCode
 * pages using the <af-react> wrapper component.
 *
 * The React component is loaded via a client-side island script.
 */
export default function HomePage() {
    return Layout({
        title: "AfriCode + React",
        children: html`
            <af-navbar logo="React App" theme="dark"></af-navbar>

            <main style="max-width: 1000px; margin: 0 auto; padding: 40px;">
                <af-hero
                    title="AfriCode + React"
                    subtitle="React components as islands inside a Bun-first framework."
                    pattern="kente">
                </af-hero>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; margin-top: 40px;">
                    <af-card>
                        <h3>Islands Architecture</h3>
                        <p>React mounts inside <code>&lt;af-react&gt;</code> Web Components. AfriCode handles routing, builds, and HMR.</p>
                    </af-card>

                    <af-card>
                        <h3>State Bridge</h3>
                        <p>Use <code>useAfriCodeStore()</code> to subscribe React components to AfriCode's reactive state.</p>
                    </af-card>
                </div>

                <af-section title="Live React Island" variant="muted">
                    <af-react id="react-counter"></af-react>
                </af-section>
            </main>

            <script type="module">
                import React, { useState } from 'react';
                import { AfriReact } from 'africode/components/react.js';

                function Counter() {
                    const [count, setCount] = useState(0);
                    return React.createElement('div', { style: { padding: '24px', textAlign: 'center' } },
                        React.createElement('h3', { style: { color: 'var(--text-primary)' } }, 'React Counter'),
                        React.createElement('p', { style: { fontSize: '2rem', margin: '16px 0' } }, count),
                        React.createElement('button', {
                            onClick: () => setCount(c => c + 1),
                            style: {
                                padding: '10px 24px',
                                background: 'linear-gradient(135deg, #1eb53a, #fcd116)',
                                border: 'none', borderRadius: '8px',
                                fontWeight: 700, cursor: 'pointer'
                            }
                        }, 'Increment')
                    );
                }

                const wrapper = document.getElementById('react-counter');
                if (wrapper) wrapper.mount(Counter);
            </script>
        `
    });
}
