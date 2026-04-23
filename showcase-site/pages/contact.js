import { html, Layout } from 'africode';
import '../components/index.js';

export default function ContactPage() {
    return Layout({
        title: "Contact Us - AfriCode",
        children: html`
            <af-navbar logo="AfriCode" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/about">About</a>
                <a href="/community">Community</a>
                <a href="/performance">Performance</a>
                <a href="/contact" class="active">Contact</a>
            </af-navbar>

            <main style="padding-top: 80px;">
                <af-hero 
                    title="Let's Talk." 
                    subtitle="Have a question about the framework? Want to collaborate? We are listening."
                ></af-hero>

                <af-section>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: start;">
                        
                        <!-- Contact Form -->
                        <af-card title="Send a Message" style="border: 1px solid var(--border-color);">
                            <af-form action="/api/contact" style="display: flex; flex-direction: column; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-size: 0.9rem; color: var(--text-muted);">Name</label>
                                    <af-input placeholder="Your Name" style="width: 100%;"></af-input>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-size: 0.9rem; color: var(--text-muted);">Email</label>
                                    <af-input type="email" placeholder="name@company.com" style="width: 100%;"></af-input>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-size: 0.9rem; color: var(--text-muted);">Message</label>
                                    <textarea placeholder="How can we help?" style="
                                        background: var(--bg-base); 
                                        border: 1px solid var(--border-color); 
                                        border-radius: var(--radius-md); 
                                        padding: 12px; 
                                        color: var(--text-main); 
                                        font-family: var(--font-sans); 
                                        min-height: 150px; 
                                        width: 100%; box-sizing: border-box; resize: vertical;
                                        outline: none;
                                    "></textarea>
                                </div>
                                <af-button type="submit" variant="primary" style="width: 100%;">Send Message</af-button>
                            </af-form>
                        </af-card>

                        <!-- Info Column -->
                        <div style="display: flex; flex-direction: column; gap: 30px;">
                            <div>
                                <h3 style="color: var(--text-main); font-size: 1.2rem; margin-bottom: 10px;">Office</h3>
                                <p style="color: var(--text-muted); line-height: 1.6; margin: 0;">
                                    <strong>AfriCode HQ</strong><br>
                                    Kilimani, Nairobi<br>
                                    Kenya
                                </p>
                            </div>

                            <div>
                                <h3 style="color: var(--text-main); font-size: 1.2rem; margin-bottom: 10px;">Email</h3>
                                <a href="mailto:hello@africode.dev" style="color: var(--brand-gold); text-decoration: none; font-size: 1.1rem;">hello@africode.dev</a>
                            </div>

                            <div style="background: rgba(30, 41, 59, 0.5); border: 1px solid var(--border-color); padding: 24px; border-radius: var(--radius-lg);">
                                <h3 style="margin-top: 0; color: var(--brand-green);">Community Support</h3>
                                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 16px;">
                                    Need technical help? The quickest way is often via our Discord server.
                                </p>
                                <af-button variant="outline" size="sm" onclick="window.location.href='/community'">Go to Community</af-button>
                            </div>
                        </div>
                    </div>
                </af-section>

            </main>
        `
    });
}
