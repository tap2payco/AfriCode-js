import { html, Layout } from 'africode';
import db from '../core/db.js';

/**
 * Server-Side Data Loader
 * Runs on the server before rendering.
 */
export async function loader() {
    // 1. Ensure table exists (Auto-migration for demo)
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            role TEXT
        )
    `);

    // 2. Seed if empty
    const count = db.get("SELECT COUNT(*) as c FROM users").c;
    if (count === 0) {
        db.run("INSERT INTO users (name, role) VALUES (?, ?)", ["Kwame", "Admin"]);
        db.run("INSERT INTO users (name, role) VALUES (?, ?)", ["Amara", "Developer"]);
        db.run("INSERT INTO users (name, role) VALUES (?, ?)", ["Zainab", "Designer"]);
    }

    // 3. Fetch Data
    const users = db.query("SELECT * FROM users ORDER BY id DESC");

    return { users };
}

/**
 * Users Page
 * Receives data from the loader.
 */
export default function UsersPage({ data }) {
    const { users } = data;

    return Layout({
        title: "Users - AfriCode Data",
        children: html`
            <af-navbar logo="Data Demo" theme="dark"></af-navbar>

            <main style="max-width: 800px; margin: 0 auto; padding: 40px; padding-top: 100px;">
                <af-card title="Server Data Loader">
                    <p style="margin-bottom: 20px;">
                        This data was fetched from <strong>SQLite</strong> on the server 
                        <em>before</em> the HTML was sent to your browser. Zero client-side waterfalls.
                    </p>

                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        ${users.map(user => html`
                            <div style="
                                display: flex; justify-content: space-between; align-items: center;
                                padding: 16px; background: #1e293b; border-radius: 8px; border: 1px solid #334155;
                            ">
                                <div style="display: flex; align-items: center; gap: 12px;">
                                    <af-avatar name="${user.name}"></af-avatar>
                                    <div>
                                        <div style="font-weight: 600; color: #fff;">${user.name}</div>
                                        <div style="font-size: 0.8rem; color: #94a3b8;">${user.role}</div>
                                    </div>
                                </div>
                                <af-badge variant="success">Active</af-badge>
                            </div>
                        `)}
                    </div>
                </af-card>
            </main>
        `
    });
}
