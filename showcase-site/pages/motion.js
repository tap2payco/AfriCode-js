import { html, Layout } from 'africode';
import { animate, stagger, spring } from 'motion';

export default function MotionPage() {
    return Layout({
        title: "Motion & Animation",
        children: html`
            <af-navbar logo="Motion" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/about">About</a>
                <a href="/community">Community</a>
                <a href="/performance">Performance</a>
                <a href="/contact">Contact</a>
            </af-navbar>

            <main style="max-width: 1000px; margin: 120px auto; padding: 0 20px;">
                <div style="text-align: center; margin-bottom: 60px;">
                    <h1 class="motion-title" style="font-size: 3.5rem; margin-bottom: 20px;">
                        Native <span style="color: var(--kente-gold);">Performance</span>.
                    </h1>
                    <p style="font-size: 1.25rem; color: #94a3b8;">
                        Powered by <code>motion</code> (Motion One). <br>
                        The same API as Framer Motion, but 10x lighter.
                    </p>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 40px;">
                    
                    <!-- Staggered List -->
                    <af-card title="Staggered Entrance">
                        <ul class="stagger-list" style="list-style: none; padding: 0;">
                            <li style="background: rgba(255,255,255,0.05); padding: 15px; margin-bottom: 10px; border-radius: 8px;">Item 1</li>
                            <li style="background: rgba(255,255,255,0.05); padding: 15px; margin-bottom: 10px; border-radius: 8px;">Item 2</li>
                            <li style="background: rgba(255,255,255,0.05); padding: 15px; margin-bottom: 10px; border-radius: 8px;">Item 3</li>
                            <li style="background: rgba(255,255,255,0.05); padding: 15px; margin-bottom: 10px; border-radius: 8px;">Item 4</li>
                        </ul>
                        <af-button id="replay-stagger" variant="outline" size="sm" style="margin-top: 10px;">Replay</af-button>
                    </af-card>

                    <!-- Spring Physics -->
                    <af-card title="Spring Physics">
                        <div style="height: 150px; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.2); border-radius: 8px; cursor: pointer;" id="spring-box-container">
                            <div id="spring-box" style="width: 60px; height: 60px; background: var(--brand-green); border-radius: 12px;"></div>
                        </div>
                        <p style="font-size: 0.9rem; color: #94a3b8; margin-top: 10px;">Click/Tap to trigger spring</p>
                    </af-card>

                    <!-- Keyframes -->
                    <af-card title="Complex Keyframes">
                        <div style="height: 150px; display: flex; align-items: center; justify-content: center;">
                            <div id="keyframe-loader" style="width: 40px; height: 40px; border: 4px solid var(--maasai-red); border-radius: 50%;"></div>
                        </div>
                    </af-card>
                </div>

            </main>

            <script type="module">
                import { animate, stagger, spring } from 'motion';

                // 1. Title Animation
                animate(".motion-title", { y: [50, 0], opacity: [0, 1] }, { duration: 1 });

                // 2. Stagger List
                function playStagger() {
                    animate(
                        ".stagger-list li", 
                        { x: [-100, 0], opacity: [0, 1] }, 
                        { delay: stagger(0.1), duration: 0.5, easing: "ease-out" }
                    );
                }
                playStagger();
                document.getElementById('replay-stagger').addEventListener('click', playStagger);

                // 3. Spring Box
                const box = document.getElementById('spring-box');
                document.getElementById('spring-box-container').addEventListener('click', () => {
                    animate(
                        box, 
                        { rotate: 180, scale: [1, 1.5, 1] }, 
                        { easing: spring() }
                    );
                });

                // 4. Keyframe Loader (Infinite)
                animate(
                    "#keyframe-loader",
                    { 
                        scale: [1, 1.2, 1], 
                        borderColor: ["var(--maasai-red)", "var(--kente-gold)", "var(--maasai-red)"] 
                    },
                    { duration: 2, repeat: Infinity }
                );
            </script>
        `
    });
}
