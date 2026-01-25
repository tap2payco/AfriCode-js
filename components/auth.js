/**
 * AfriCode Auth Component
 * A "Profound Dark" themed login/register form.
 * 
 * Usage: <af-auth></af-auth>
 */

import { AfriCodeComponent, registerComponent } from './base.js';

export class AfriAuth extends AfriCodeComponent {
    constructor() {
        super();
        this.mode = 'login'; // login | register
    }

    connectedCallback() {
        this.render();
        this.setupEvents();
    }

    setupEvents() {
        const form = this.shadowRoot.querySelector('form');
        const toggle = this.shadowRoot.querySelector('.toggle-mode');

        if (toggle) {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.mode = this.mode === 'login' ? 'register' : 'login';
                this.render();
                this.setupEvents();
            });
        }

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = this.shadowRoot.querySelector('#email').value;
                const password = this.shadowRoot.querySelector('#password').value;
                const feedback = this.shadowRoot.querySelector('.feedback');

                feedback.textContent = 'Processing...';

                try {
                    const res = await fetch('/api/auth', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: this.mode, email, password })
                    });

                    const data = await res.json();

                    if (data.error) {
                        feedback.textContent = data.error;
                        feedback.style.color = '#ef4444';
                    } else {
                        feedback.textContent = 'Success! Redirecting...';
                        feedback.style.color = '#22c55e';
                        setTimeout(() => window.location.href = '/', 1000);
                    }
                } catch (err) {
                    feedback.textContent = 'Network Error';
                }
            });
        }
    }

    render() {
        const isLogin = this.mode === 'login';

        this.shadowRoot.innerHTML = `
      <style>
        :host {
            display: block;
            font-family: 'Inter', system-ui;
            max-width: 400px;
            margin: 0 auto;
        }
        .auth-card {
            background: #1e293b;
            border: 1px solid #334155;
            border-radius: 12px;
            padding: 32px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        h2 {
            margin-top: 0;
            color: white;
            text-align: center;
            font-weight: 800;
        }
        .input-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            color: #94a3b8;
            font-size: 0.9rem;
            margin-bottom: 8px;
        }
        input {
            width: 100%;
            padding: 12px;
            background: #0f172a;
            border: 1px solid #334155;
            border-radius: 6px;
            color: white;
            font-size: 1rem;
            box-sizing: border-box; 
        }
        input:focus {
            border-color: #1EB53A;
            outline: none;
        }
        button {
            width: 100%;
            padding: 12px;
            background: #1EB53A;
            color: white;
            border: none;
            border-radius: 6px;
            font-weight: 700;
            cursor: pointer;
            font-size: 1rem;
            transition: all 0.2s;
        }
        button:hover {
            opacity: 0.9;
            transform: translateY(-1px);
        }
        .footer {
            margin-top: 20px;
            text-align: center;
            font-size: 0.9rem;
            color: #94a3b8;
        }
        .toggle-mode {
            color: #FCD116;
            cursor: pointer;
            text-decoration: underline;
        }
        .feedback {
            text-align: center;
            margin-bottom: 16px;
            min-height: 20px;
            font-size: 0.9rem;
        }
      </style>

      <div class="auth-card">
        <h2>${isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        <div class="feedback"></div>
        <form>
            <div class="input-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" required placeholder="you@example.com">
            </div>
            <div class="input-group">
                <label for="password">Password</label>
                <input type="password" id="password" required placeholder="••••••••">
            </div>
            <button type="submit">${isLogin ? 'Sign In' : 'Sign Up'}</button>
        </form>
        <div class="footer">
            ${isLogin ? 'New here?' : 'Already have an account?'}
            <span class="toggle-mode">${isLogin ? 'Create an account' : 'Sign in'}</span>
        </div>
      </div>
    `;
    }
}

registerComponent('af-auth', AfriAuth);
