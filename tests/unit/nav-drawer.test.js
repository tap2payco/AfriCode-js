/**
 * Unit tests for AfriNavDrawer component
 */

import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { AfriNavDrawer } from '../../components/nav-drawer.js';

// Mock the custom elements registry for testing
class MockElement {
  constructor() {
    this.attributes = new Map();
    this.eventListeners = new Map();
    this.shadowRoot = null;
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  getAttribute(name) {
    return this.attributes.get(name);
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  addEventListener(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  dispatchEvent(event) {
    const listeners = this.eventListeners.get(event.type) || [];
    listeners.forEach(listener => listener(event));
    return true;
  }

  attachShadow() {
    this.shadowRoot = { innerHTML: '' };
    return this.shadowRoot;
  }
}

describe('AfriNavDrawer', () => {
  let drawer;

  beforeEach(() => {
    // Set up global environment for testing
    global.HTMLElement = MockElement;
    global.customElements = {
      get: () => null,
      define: () => {}
    };
    global.CSSStyleSheet = class {};
    
    drawer = new AfriNavDrawer();
  });

  afterEach(() => {
    // Clean up globals
    delete global.HTMLElement;
    delete global.customElements;
    delete global.CSSStyleSheet;
  });

  it('should initialize with correct default properties', () => {
    expect(drawer.isOpen).toBe(false);
    expect(drawer.position).toBe('left');
    expect(drawer.width).toBe('280px');
    expect(drawer.overlay).toBe(false);
  });

  it('should set position from attribute', () => {
    drawer = new AfriNavDrawer();
    drawer.setAttribute('position', 'right');
    expect(drawer.position).toBe('right');
  });

  it('should set width from attribute', () => {
    drawer = new AfriNavDrawer();
    drawer.setAttribute('width', '320px');
    expect(drawer.width).toBe('320px');
  });

  it('should detect overlay attribute', () => {
    drawer = new AfriNavDrawer();
    drawer.setAttribute('overlay', '');
    expect(drawer.overlay).toBe(true);
  });

  it('should toggle open state correctly', () => {
    expect(drawer.isOpen).toBe(false);
    drawer.toggle();
    expect(drawer.isOpen).toBe(true);
    drawer.toggle();
    expect(drawer.isOpen).toBe(false);
  });

  it('should open drawer', () => {
    drawer.open();
    expect(drawer.isOpen).toBe(true);
    expect(drawer.getAttribute('open')).toBe('');
  });

  it('should close drawer', () => {
    drawer.open();
    expect(drawer.isOpen).toBe(true);
    
    drawer.close();
    expect(drawer.isOpen).toBe(false);
    expect(drawer.hasAttribute('open')).toBe(false);
  });
});