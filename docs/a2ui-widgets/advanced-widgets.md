# A2UI widget types

`A2UIRenderer.createElement()` has builder cases for the widget types below.
These cases are not a guarantee that every generated custom-element tag is
registered or that a full charting/dashboard implementation is present.
Consult `core/a2ui.js` and validate emitted tags against
`COMPONENT_SCHEMA.json`.

| Type               | Current purpose                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `chart`            | Emits an `af-chart` element with type, data, labels, optional title/options; `af-chart` is not currently in the component registry    |
| `datatable`        | Emits an `af-datatable` element with columns, rows, optional title/options; `af-datatable` is not currently in the component registry |
| `tabs`             | Emits `af-tabs`, `af-tab-button`, and `af-tab-content` elements; check all tags against the current manifest                          |
| `accordion`        | Emits `af-accordion` and `af-accordion-panel` child elements; check child tags and content handling                                   |
| `stepper`          | Creates registered `af-stepper` plus `af-step` children; check child tag behavior                                                     |
| `dashboard-widget` | Emits `af-dashboard-widget`, which is not currently in the component registry                                                         |

Example:

```javascript
const element = renderer.createElement({
  type: 'chart',
  props: {
    type: 'bar',
    title: 'Monthly totals',
    labels: ['Jan', 'Feb'],
    data: [12, 19],
  },
});
```

## Content safety

Do not treat these widgets as automatically sanitized. Some widget builders
write string content to `innerHTML` (notably tabs, accordion panels, and
dashboard-widget content). Never pass untrusted or AI-generated markup through
those fields. For dynamic text, construct DOM elements and set `textContent`.

No general responsive-layout, pagination, sorting, keyboard-accessibility, or
network-loading behavior is promised by this API. Implement and test any such
requirements in the application.
