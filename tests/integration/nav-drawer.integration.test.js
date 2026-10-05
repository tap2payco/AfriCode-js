/**
 * Integration tests for AfriNavDrawer component with the AfriCode framework
 */

import { describe, it, expect } from 'bun:test';
import { html } from '../../core/html.js';

describe('AfriNavDrawer Integration', () => {
  it('should be importable and constructible', async () => {
    // Dynamically import the component
    const { AfriNavDrawer } = await import('../../components/nav-drawer.js');
    
    // Verify the component class exists
    expect(AfriNavDrawer).toBeDefined();
    expect(typeof AfriNavDrawer).toBe('function');
    
    // Create an instance
    const drawer = new AfriNavDrawer();
    expect(drawer).toBeInstanceOf(AfriNavDrawer);
  });

  it('should have correct default properties', async () => {
    const { AfriNavDrawer } = await import('../../components/nav-drawer.js');
    const drawer = new AfriNavDrawer();
    
    expect(drawer.isOpen).toBe(false);
    expect(drawer.position).toBe('left');
    expect(drawer.width).toBe('280px');
    expect(drawer.overlay).toBe(false);
  });

  it('should integrate with HTML template system', async () => {
    const { AfriNavDrawer: _AfriNavDrawer } = await import('../../components/nav-drawer.js');
    
    // Test that it can be used in HTML templates
    const template = html`
      <af-nav-drawer id="test-drawer" position="left" width="300px">
        <span slot="title">Test Menu</span>
        <div slot="content">
          <a href="/home" class="nav-item">Home</a>
          <a href="/about" class="nav-item">About</a>
        </div>
      </af-nav-drawer>
    `;
    
    expect(template).toBeDefined();
    expect(template.__type).toBe('RawHtml');
    expect(template.toString()).toContain('<af-nav-drawer');
    expect(template.toString()).toContain('slot="title"');
    expect(template.toString()).toContain('slot="content"');
  });

  it('should be registered in the component map', async () => {
    // Import the component registry
    const componentMap = (await import('../../components/index.js')).componentMap;
    
    expect(componentMap).toBeDefined();
    expect(componentMap['af-nav-drawer']).toBeDefined();
    expect(typeof componentMap['af-nav-drawer']).toBe('function');
  });

  it('should have corresponding export in index', async () => {
    // Import the index to check export exists
    const { AfriNavDrawer } = await import('../../components/index.js');
    
    expect(AfriNavDrawer).toBeDefined();
    expect(typeof AfriNavDrawer).toBe('function');
  });
});