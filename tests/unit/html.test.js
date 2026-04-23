/**
 * AfriCode HTML Template Tests
 * Tests for the html tagged template literal engine
 */

import { describe, it, expect } from 'bun:test';
import { html } from '../../core/html.js';

describe('HTML Template Engine', () => {
  describe('Basic Rendering', () => {
    it('should render simple HTML', () => {
      const result = html`<div>Hello</div>`;
      
      expect(result).toContain('<div>');
      expect(result).toContain('Hello');
      expect(result).toContain('</div>');
    });

    it('should interpolate variables', () => {
      const name = 'Amara';
      const result = html`<p>Hello ${name}</p>`;

      expect(result).toContain('Amara');
    });

    it('should handle multiple interpolations', () => {
      const first = 'John';
      const last = 'Kamau';
      const result = html`<p>${first} ${last}</p>`;

      expect(result).toContain('John');
      expect(result).toContain('Kamau');
    });
  });

  describe('Falsy Value Handling', () => {
    it('should skip falsy values', () => {
      const result = html`<div>${false}${null}${undefined}</div>`;

      expect(result).toContain('<div>');
      expect(result).not.toContain('false');
      expect(result).not.toContain('null');
      expect(result).not.toContain('undefined');
    });

    it('should render truthy values', () => {
      const result = html`<div>${true}${0}${''}</div>`;

      expect(result).toContain('0');
      expect(result).toContain('true');
    });

    it('should handle conditional rendering', () => {
      const isAdmin = true;
      const result = html`
        <div>
          ${isAdmin ? '<span>Admin</span>' : ''}
        </div>
      `;

      expect(result).toContain('Admin');
    });
  });

  describe('Array Rendering', () => {
    it('should render arrays of strings', () => {
      const items = ['apple', 'banana', 'orange'];
      const result = html`<ul>${items.map(i => `<li>${i}</li>`)}</ul>`;

      expect(result).toContain('apple');
      expect(result).toContain('banana');
      expect(result).toContain('orange');
    });

    it('should join array items', () => {
      const classes = ['btn', 'btn-primary', 'large'];
      const result = html`<button class="${classes.join(' ')}">Click</button>`;

      expect(result).toContain('btn');
      expect(result).toContain('btn-primary');
      expect(result).toContain('large');
    });
  });

  describe('Attribute Handling', () => {
    it('should handle attributes with interpolation', () => {
      const id = 'user-123';
      const result = html`<div id="${id}"></div>`;

      expect(result).toContain(`id="${id}"`);
    });

    it('should handle style attributes', () => {
      const color = 'red';
      const result = html`<div style="color: ${color}"></div>`;

      expect(result).toContain('red');
    });

    it('should handle data attributes', () => {
      const value = 'test-data';
      const result = html`<div data-value="${value}"></div>`;

      expect(result).toContain('test-data');
    });
  });

  describe('Escaping & Security', () => {
    it('should handle special characters', () => {
      const text = '<script>alert("xss")</script>';
      const result = html`<p>${text}</p>`;

      // Should still contain the text
      expect(result).toContain('&lt;');
    });

    it('should handle quotes in attributes', () => {
      const title = 'Hello "World"';
      const result = html`<div title="${title}"></div>`;

      expect(result).toContain('Hello');
    });
  });

  describe('Performance', () => {
    it('should efficiently render large templates', () => {
      const start = performance.now();

      for (let i = 0; i < 100; i++) {
        html`<div class="item-${i}">Item ${i}</div>`;
      }

      const duration = performance.now() - start;
      expect(duration).toBeLessThan(100);
    });

    it('should handle large arrays', () => {
      const items = Array.from({ length: 1000 }, (_, i) => i);
      const start = performance.now();

      const result = html`<ul>${items.map(i => `<li>${i}</li>`)}</ul>`;

      const duration = performance.now() - start;
      expect(result).toContain('999');
      expect(duration).toBeLessThan(100);
    });
  });

  describe('Complex Nesting', () => {
    it('should handle nested templates', () => {
      const header = html`<h1>Title</h1>`;
      const body = html`<p>Content</p>`;
      const page = html`
        <div>
          ${header}
          ${body}
        </div>
      `;

      expect(page).toContain('Title');
      expect(page).toContain('Content');
    });

    it('should handle deeply nested elements', () => {
      const result = html`
        <div>
          <section>
            <article>
              <header>
                <h1>Deep Nesting</h1>
              </header>
            </article>
          </section>
        </div>
      `;

      expect(result).toContain('<div>');
      expect(result).toContain('Deep Nesting');
      expect(result).toContain('</div>');
    });
  });
});
