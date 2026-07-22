# AfriNavDrawer Component

A responsive navigation drawer component that works on both mobile and desktop devices. Part of the AfriCode Web Component library.

## Features

- Responsive navigation drawer (left or right position)
- Smooth slide animations
- Overlay support
- Accessibility features (keyboard navigation, ARIA labels)
- Customizable width
- Slot-based content system
- Programmatic API for opening/closing

## Basic Usage

```html
<af-nav-drawer id="mobile-menu" position="left" width="300px">
  <span slot="title">Main Menu</span>
  <div slot="content">
    <a href="/" class="nav-item active">Home</a>
    <a href="/about" class="nav-item">About</a>
    <a href="/services" class="nav-item">Services</a>
    <a href="/contact" class="nav-item">Contact</a>
  </div>
</af-nav-drawer>

<button onclick="document.getElementById('mobile-menu').open()">Open Menu</button>
```

## Attributes

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `position` | String | `left` | Position of the drawer: `left` or `right` |
| `width` | String | `280px` | Width of the drawer (CSS units: px, %, rem, etc.) |
| `overlay` | Boolean | `false` | Whether to show an overlay when drawer is open |

## Slots

| Slot Name | Description |
|-----------|-------------|
| `title` | Content for the drawer header title |
| `content` | Content for the main drawer area |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| `af-navdrawer-open` | `{ drawer: element }` | Fired when the drawer opens |
| `af-navdrawer-close` | `{ drawer: element }` | Fired when the drawer closes |

## Methods

| Method | Parameters | Description |
|--------|------------|-------------|
| `open()` | None | Opens the navigation drawer |
| `close()` | None | Closes the navigation drawer |
| `toggle()` | None | Toggles the open/close state |
| `getItems()` | None | Returns all navigation items |
| `setActiveItem(selector)` | `selector` (String) | Sets an item as active based on CSS selector |

## CSS Parts

| Part | Description |
|------|-------------|
| `drawer` | The main drawer container |
| `overlay` | The backdrop overlay (when `overlay` attribute is present) |
| `header` | The header section |
| `title` | The title element |
| `close-button` | The close button |
| `content` | The content area |

## Styling

The component exposes CSS variables for customization:

```css
af-nav-drawer {
  --af-bg: #ffffff; /* Background color */
  --af-text: #1f2937; /* Text color */
  --af-hover-bg: #f3f4f6; /* Hover background */
  --af-primary: #10b981; /* Active item color */
  --af-border-color: #e5e7eb; /* Border color */
  --af-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1); /* Shadow */
}
```

## Example: Right-positioned Drawer with Overlay

```html
<af-nav-drawer id="right-menu" position="right" width="280px" overlay>
  <span slot="title">Quick Menu</span>
  <div slot="content">
    <a href="/dashboard" class="nav-item">Dashboard</a>
    <a href="/analytics" class="nav-item">Analytics</a>
    <a href="/settings" class="nav-item">Settings</a>
  </div>
</af-nav-drawer>

<button onclick="document.getElementById('right-menu').open()">Open Quick Menu</button>
```

## Accessibility

- Keyboard navigation support (Tab to focus, Enter/Space to activate)
- Escape key closes the drawer
- Proper ARIA attributes for screen readers
- Focus management when drawer opens/closes
- Semantic HTML structure

## Integration with AfriCode Framework

The `af-nav-drawer` integrates seamlessly with other AfriCode components and follows the framework's design principles:

- Uses the same styling system as other components
- Follows the shadow DOM encapsulation pattern
- Integrates with the islands hydration system
- Compatible with A2UI protocol for AI-driven interfaces