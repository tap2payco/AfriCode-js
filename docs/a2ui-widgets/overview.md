# A2UI overview

AfriCode's A2UI implementation is in `core/a2ui.js`. It exports
`A2UIRenderer`, `A2UIProtocol`, and `initA2UI`, as well as a set of message
types. Consult the source and tests for the exact rendering behavior of the
installed package version.

`A2UI_TYPES` and the renderer switch include:

`component`, `form`, `list`, `card`, `modal`, `toast`, `progress`, `chart`,
`datatable`, `tabs`, `accordion`, `stepper`, and `dashboard-widget`.

The renderer's `render(message)` method rejects a top-level `html` payload.
Messages use structured component objects; this does not mean all rendering
paths sanitize every property or content string. A builder case can also emit
a custom-element tag that is absent from the current component registry.
Validate the produced tags against `COMPONENT_SCHEMA.json` and the
`componentMap` before relying on them.

## Security boundary

Treat AI-generated and user-controlled data as untrusted. In particular,
`A2UIRenderer.createElement()` assigns `content` strings to `innerHTML` for
some widget types, including tabs, accordions, and dashboard widgets. Do not
pass untrusted content through those fields. Use plain text or build DOM nodes
with safe text APIs in application code.

The generic component type also accepts a tag name. Validate tags against
`COMPONENT_SCHEMA.json` or an application-owned allowlist before rendering.
The A2UI renderer is not a sandbox and does not replace input validation,
authorization, or an HTML sanitizer where rich text is required.

## Minimal structured example

The `createElement()` API accepts a component type and props:

```javascript
const renderer = new A2UIRenderer(document.querySelector('#output'));
const card = renderer.createElement({
  type: 'card',
  props: { title: 'Welcome', content: 'Plain text only' },
});
document.querySelector('#output').appendChild(card);
```

Use the built-in structured widget types where practical. Do not send event
handler functions or executable code as AI-generated properties.
