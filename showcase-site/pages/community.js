import { html, Layout } from 'africode';
import '../components/index.js';

export default function CommunityPage() {
    return Layout({
        title: "Community - AfriCode",
        children: html`
            <af-navbar logo="Community" theme="dark">
                <a href="/">Home</a>
                <a href="/docs">Docs</a>
                <a href="/patterns">Patterns</a>
                <a href="/about">About</a>
                <a href="/community" class="active">Community</a>
                <a href="/performance">Performance</a>
            </af-navbar>

            <main style="padding-top: 80px;">
                
                <!-- Hero Section -->
                <af-hero 
                    title="Join the Tribe." 
                    subtitle="Connect with thousands of developers building the future of the African web."
                >
                    <div slot="actions">
                        <af-button variant="primary" onclick="window.open('https://discord.gg/africode', '_blank')">
                            Join Discord
                        </af-button>
                        <af-button variant="outline" onclick="window.open('https://github.com/africode', '_blank')">
                            Star on GitHub
                        </af-button>
                    </div>
                </af-hero>

            <af-section title="The Rhythm of a Crowd.">
                <af-grid min-width="300px" gap="30px">
                    <af-card clickable>
                        <h3>Discord Community</h3>
                        <p style="margin-bottom: 20px;">
                            Real-time chat, show & tell, and debugging help from the core team.
                        </p>
                        <div style="display: flex; gap: 10px; align-items: center;">
                            <div style="width: 10px; height: 10px; background: var(--brand-green); border-radius: 50%;"></div>
                            <span style="font-size: 0.9rem; color: var(--slate-400);">1,240 Online</span>
                        </div>
                    </af-card>

                    <af-card clickable>
                        <h3>Twitter / X</h3>
                        <p style="margin-bottom: 20px;">
                            Follow @africode for release announcements and tips.
                        </p>
                        <af-button variant="ghost" size="sm">Follow Us &rarr;</af-button>
                    </af-card>

                    <af-card clickable>
                        <h3>GitHub Discussions</h3>
                        <p style="margin-bottom: 20px;">
                            Propose features and discuss the roadmap (RFCs).
                        </p>
                        <af-button variant="ghost" size="sm">View Roadmap &rarr;</af-button>
                    </af-card>
                </af-grid>
            </af-section>

                <!-- Events Section -->
                <af-section variant="muted">
                    <h2 style="font-size: 2rem; text-align: center; margin-bottom: 40px;">Upcoming Events</h2>
                    
                    <div style="max-width: 800px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px;">
                        <!-- Event Item -->
                        <div class="event-card">
                            <div class="date-badge">
                                <span>FEB</span>
                                <strong>28</strong>
                            </div>
                            <div class="event-info">
                                <h3>AfriCode v3.0 Roadmap Review</h3>
                                <p>Online Townhall • 2:00 PM EAT</p>
                            </div>
                            <af-button variant="outline" size="sm">RSVP</af-button>
                        </div>

                        <!-- Event Item -->
                        <div class="event-card">
                            <div class="date-badge" style="background: var(--kente-green);">
                                <span>MAR</span>
                                <strong>15</strong>
                            </div>
                            <div class="event-info">
                                <h3>Nairobi Tech Meetup</h3>
                                <p>iHub, Nairobi • 10:00 AM EAT</p>
                            </div>
                            <af-button variant="outline" size="sm">RSVP</af-button>
                        </div>
                    </div>
                </af-section>

            </main>

            <style>
                .event-card {
                    display: flex; align-items: center; gap: 20px;
                    background: var(--bg-base); border: 1px solid var(--border-color);
                    padding: 20px; border-radius: var(--radius-lg);
                    transition: transform 0.2s;
                }
                .event-card:hover { transform: translateY(-2px); border-color: var(--brand-gold); }
                
                .date-badge {
                    background: var(--maasai-red); color: white;
                    padding: 10px 16px; border-radius: var(--radius-md);
                    text-align: center; line-height: 1.2;
                }
                .date-badge span { display: block; font-size: 0.75rem; opacity: 0.9; }
                .date-badge strong { display: block; font-size: 1.25rem; }
                
                .event-info h3 { margin: 0 0 4px; font-size: 1.1rem; }
                .event-info p { margin: 0; color: var(--text-muted); font-size: 0.9rem; }
            </style>
        `
    });
}
