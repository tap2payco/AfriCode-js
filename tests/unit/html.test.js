/**
 * AfriCode HTML Template Tests
 * Tests for the html tagged template literal engine
 */

import { describe, it, expect } from 'bun:test';
import { html, Layout, RawHtml } from '../../core/html.js';

describe('HTML Template Engine', () => {
  describe('Basic Rendering', () => {
    it('should render simple HTML', () => {
      const result = html`<div>Hello</div>`;
      
      expect(result.toString()).toContain('<div>');
      expect(result.toString()).toContain('Hello');
      expect(result.toString()).toContain('</div>');
    });

    it('should interpolate variables', () => {
      const name = 'Amara';
      const result = html`<p>Hello ${name}</p>`;

      expect(result.toString()).toContain('Amara');
    });

    it('should handle multiple interpolations', () => {
      const first = 'John';
      const last = 'Kamau';
      const result = html`<p>${first} ${last}</p>`;

      expect(result.toString()).toContain('John');
      expect(result.toString()).toContain('Kamau');
    });

    it('should return RawHtml instance', () => {
      const result = html`<div>Test</div>`;
      expect(result).toBeInstanceOf(RawHtml);
    });

    it('should allow Layout to omit the default stylesheet', () => {
      const result = Layout({
        title: 'Shell Test',
        stylesheet: false,
        children: html`<main>Ready</main>`
      });

      expect(result.toString()).toContain('<title>Shell Test</title>');
      expect(result.toString()).not.toContain('africanity.css');
      expect(result.toString()).toContain('<main>Ready</main>');
    });
  });

  describe('Falsy Value Handling', () => {
    it('should skip falsy values', () => {
      const result = html`<div>${false}${null}${undefined}</div>`;

      expect(result.toString()).toContain('<div>');
      expect(result.toString()).not.toContain('false');
      expect(result.toString()).not.toContain('null');
      expect(result.toString()).not.toContain('undefined');
    });

    it('should render truthy values', () => {
      const result = html`<div>${true}${0}${''}</div>`;

      expect(result.toString()).toContain('0');
      expect(result.toString()).toContain('true');
    });

    it('should handle conditional rendering', () => {
      const isAdmin = true;
      const result = html`
        <div>
          ${isAdmin ? html`<span>Admin</span>` : ''}
        </div>
      `;

      expect(result.toString()).toContain('Admin');
    });
  });

  describe('Array Rendering', () => {
    it('should render arrays of strings', () => {
      const items = ['apple', 'banana', 'orange'];
      const result = html`<ul>${items.map(i => `<li>${i}</li>`)}</ul>`;

      expect(result.toString()).toContain('apple');
      expect(result.toString()).toContain('banana');
      expect(result.toString()).toContain('orange');
    });

    it('should join array items', () => {
      const classes = ['btn', 'btn-primary', 'large'];
      const result = html`<button class="${classes.join(' ')}">Click</button>`;

      expect(result.toString()).toContain('btn');
      expect(result.toString()).toContain('btn-primary');
      expect(result.toString()).toContain('large');
    });

    it('should handle arrays of nested templates', () => {
      const items = [
        html`<li>Item 1</li>`,
        html`<li>Item 2</li>`,
        html`<li>Item 3</li>`,
      ];
      const result = html`<ul>${items}</ul>`;
      
      const output = result.toString();
      expect(output).toBe('<ul><li>Item 1</li><li>Item 2</li><li>Item 3</li></ul>');
      expect(output).not.toContain('&lt;li&gt;');
    });

    it('should handle empty arrays', () => {
      const items = [];
      const result = html`<ul>${items}</ul>`;
      expect(result.toString()).toBe('<ul></ul>');
    });
  });

  describe('Attribute Handling', () => {
    it('should handle attributes with interpolation', () => {
      const id = 'user-123';
      const result = html`<div id="${id}"></div>`;

      expect(result.toString()).toContain(`id="${id}"`);
    });

    it('should handle style attributes', () => {
      const color = 'red';
      const result = html`<div style="color: ${color}"></div>`;

      expect(result.toString()).toContain('red');
    });

    it('should handle data attributes', () => {
      const value = 'test-data';
      const result = html`<div data-value="${value}"></div>`;

      expect(result.toString()).toContain('test-data');
    });
  });

  describe('Escaping & Security - Plain Strings', () => {
    it('should escape script tags in plain strings', () => {
      const userInput = '<script>alert("xss")</script>';
      const result = html`<p>${userInput}</p>`;
      const output = result.toString();

      expect(output).toContain('&lt;script&gt;');
      expect(output).not.toContain('<script>');
    });

    it('should escape HTML entities in plain strings', () => {
      const userInput = '<img src=x onerror="alert(1)">';
      const result = html`<p>${userInput}</p>`;
      const output = result.toString();

      expect(output).toContain('&lt;img');
      expect(output).not.toContain('<img');
    });

    it('should escape single quotes', () => {
      const userInput = "It's a test";
      const result = html`<span>${userInput}</span>`;
      expect(result.toString()).toContain('&#039;');
    });

    it('should escape ampersands', () => {
      const userInput = 'A & B';
      const result = html`<p>${userInput}</p>`;
      expect(result.toString()).toContain('A &amp; B');
    });

    it('should handle special characters', () => {
      const text = '<script>alert("xss")</script>';
      const result = html`<p>${text}</p>`;

      expect(result.toString()).toContain('&lt;');
    });

    it('should handle quotes in attributes', () => {
      const title = 'Hello "World"';
      const result = html`<div title="${title}"></div>`;

      expect(result.toString()).toContain('Hello');
      expect(result.toString()).toContain('&quot;');
    });
  });

  describe('REGRESSION: Nested html() Bug Fix', () => {
    it('should NOT escape nested html() output (core bug fix)', () => {
      const button = html`<af-button>Click Me</af-button>`;
      const page = html`<div>${button}</div>`;
      
      const output = page.toString();
      expect(output).toBe(
        '<div><af-button>Click Me</af-button></div>'
      );
      expect(output).not.toContain('&lt;af-button&gt;');
    });

    it('should preserve component attributes in nested templates', () => {
      const navbar = html`<af-navbar logo="MyApp" theme="dark"></af-navbar>`;
      const app = html`<div>${navbar}</div>`;
      
      const output = app.toString();
      expect(output).toContain('<af-navbar');
      expect(output).toContain('logo="MyApp"');
      expect(output).toContain('theme="dark"');
      expect(output).not.toContain('&lt;af-navbar');
    });

    it('should handle deeply nested templates', () => {
      const innerButton = html`<button>Click</button>`;
      const card = html`<div class="card">${innerButton}</div>`;
      const page = html`<main>${card}</main>`;
      
      const output = page.toString();
      expect(output).toBe(
        '<main><div class="card"><button>Click</button></div></main>'
      );
      expect(output).not.toContain('&lt;button&gt;');
    });

    it('should handle complex component composition', () => {
      const button = html`<af-button variant="primary">Submit</af-button>`;
      const form = html`<af-form>${button}</af-form>`;
      const card = html`<af-card>${form}</af-card>`;
      const page = html`<div class="app">${card}</div>`;

      const output = page.toString();
      expect(output).toContain('<af-button');
      expect(output).toContain('<af-form');
      expect(output).toContain('<af-card');
      expect(output).not.toContain('&lt;af-');
    });

    it('should safely render user content mixed with markup', () => {
      const userComment = '<img src=x onerror="alert(1)">';
      const post = html`<article><p>User said: ${userComment}</p></article>`;

      const output = post.toString();
      // User markup is escaped
      expect(output).toContain('&lt;img src=x');
      // But article structure is not
      expect(output).toContain('<article>');
      expect(output).not.toContain('&lt;article&gt;');
    });

    it('should handle nav + hero + content layout (real-world)', () => {
      const nav = html`<nav><a href="/">Home</a></nav>`;
      const hero = html`<section class="hero"><h1>Welcome</h1></section>`;
      const content = 'Main content here';
      const footer = html`<footer>© 2026</footer>`;

      const page = html`<!DOCTYPE html>
<html>
<body>
${nav}
${hero}
<main>${content}</main>
${footer}
</body>
</html>`;

      const output = page.toString();
      expect(output).toContain('<nav>');
      expect(output).toContain('<section class="hero">');
      expect(output).toContain('<footer>');
      expect(output).toContain('Main content here');
      expect(output).not.toContain('&lt;nav&gt;');
    });
  });

  describe('Mixed raw and escaped content', () => {
    it('should handle component library pattern', () => {
      function Card({ title, content }) {
        return html`<div class="card"><h2>${title}</h2><p>${content}</p></div>`;
      }

      function Page({ cards }) {
        return html`<div class="page">${cards}</div>`;
      }

      const cards = [
        Card({ title: 'Card 1', content: 'Content 1' }),
        Card({ title: 'Card 2', content: 'Content 2' }),
      ];
      const page = Page({ cards });

      const output = page.toString();
      expect(output).toContain('<div class="card">');
      expect(output).toContain('<h2>Card 1</h2>');
      expect(output).toContain('<p>Content 1</p>');
      expect(output).not.toContain('&lt;div class=');
    });

    it('should mix user input and components safely', () => {
      const username = '<script>alert("xss")</script>';
      const profile = html`<div class="user"><span>User: ${username}</span></div>`;
      const page = html`<article>${profile}</article>`;

      const output = page.toString();
      expect(output).toContain('<div class="user">');
      expect(output).toContain('&lt;script&gt;');
      expect(output).not.toContain('<script>');
    });
  });

  describe('RawHtml class', () => {
    it('should create RawHtml instance', () => {
      const raw = new RawHtml('<b>bold</b>');
      expect(raw).toBeInstanceOf(RawHtml);
    });

    it('should return content via toString()', () => {
      const raw = new RawHtml('<i>italic</i>');
      expect(raw.toString()).toBe('<i>italic</i>');
    });

    it('should return content via valueOf()', () => {
      const raw = new RawHtml('<u>underline</u>');
      expect(raw.valueOf()).toBe('<u>underline</u>');
    });

    it('should prevent escaping when used in template', () => {
      const raw = new RawHtml('<mark>highlight</mark>');
      const result = html`<div>${raw}</div>`;
      expect(result.toString()).toBe('<div><mark>highlight</mark></div>');
      expect(result.toString()).not.toContain('&lt;mark&gt;');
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
      expect(result.toString()).toContain('999');
      expect(duration).toBeLessThan(100);
    });

    it('should handle nested templates efficiently', () => {
      const start = performance.now();

      for (let i = 0; i < 50; i++) {
        const inner = html`<span>Item ${i}</span>`;
        html`<div>${inner}</div>`;
      }

      const duration = performance.now() - start;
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

      expect(page.toString()).toContain('Title');
      expect(page.toString()).toContain('Content');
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

      expect(result.toString()).toContain('<div>');
      expect(result.toString()).toContain('Deep Nesting');
      expect(result.toString()).toContain('</div>');
    });
  });

  describe('Edge cases', () => {
    it('should handle template with no interpolations', () => {
      const result = html`<div>Static content</div>`;
      expect(result.toString()).toBe('<div>Static content</div>');
    });

    it('should handle consecutive interpolations', () => {
      const a = html`<a>`;
      const b = html`<b>`;
      const result = html`${a}${b}`;
      expect(result.toString()).toBe('<a><b>');
    });

    it('should handle special characters in URLs', () => {
      const url = '/page?id=123&name=test&value=a&b';
      const result = html`<a href="${url}">Link</a>`;
      const output = result.toString();
      
      expect(output).toContain('href=');
      expect(output).toContain('&amp;');
    });
  });
});
