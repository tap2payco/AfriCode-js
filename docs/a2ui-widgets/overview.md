# A2UI Widgets Overview

The A2UI (Agent-to-User Interface) system enables AI agents to generate interactive UI components declaratively without executing arbitrary code. This provides a secure bridge between AI responses and user interfaces.

## Core Concept

A2UI allows AI agents to return structured data describing UI components rather than raw HTML or JavaScript. The framework then renders these components safely, preventing XSS attacks and maintaining consistency.

## Available Widget Types

### Basic Components
- `component` - Generic component wrapper
- `form` - Interactive forms with validation
- `list` - Collection of items
- `card` - Content containers with titles
- `modal` - Overlay dialogs
- `toast` - Temporary notification messages
- `progress` - Progress indicators

### Advanced Components (New)
- `chart` - Data visualization charts
- `datatable` - Interactive data tables
- `tabs` - Tabbed interfaces
- `accordion` - Collapsible sections
- `stepper` - Multi-step processes
- `dashboard-widget` - Dashboard components

## Security Model

A2UI enforces strict security measures:
- No arbitrary code execution
- Sanitized input validation
- Whitelist-based component creation
- XSS prevention mechanisms

## Usage Pattern

AI agents return structured objects describing the desired UI:

```javascript
{
  type: 'card',
  props: {
    title: 'Welcome',
    content: 'This is a sample card'
  }
}
```

The A2UI renderer converts this to appropriate AfriCode components safely.