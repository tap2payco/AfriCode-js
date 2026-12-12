# `af-nav-drawer`

`af-nav-drawer` is a registered Web Component in `components/nav-drawer.js`.
It renders a fixed side drawer with optional overlay and a title/content slot.

```html
<af-nav-drawer id="menu" position="left" width="18rem" overlay>
  <span slot="title">Main menu</span>
  <nav slot="content">
    <a class="nav-item" href="/">Home</a>
    <a class="nav-item" href="/about">About</a>
  </nav>
</af-nav-drawer>

<button id="open-menu" type="button">Open menu</button>
<script type="module">
  const drawer = document.querySelector('#menu');
  document.querySelector('#open-menu').addEventListener('click', () => drawer.open());
</script>
```

## Attributes and slots

- `open`: opens the drawer; remove the attribute to close it.
- `position`: `left` or `right` (defaults to `left`).
- `width`: CSS width value (defaults to `280px`).
- `overlay`: adds a clickable backdrop when present.
- `title` slot: drawer heading; `content` slot: drawer content.

## Methods and events

- `open()`, `close()`, and `toggle()` control the drawer.
- `getItems()` returns descendant elements matching `.nav-item` within the
  slotted content.
- `setActiveItem(selector)` removes `.active` from those items and applies it
  to the first element in the host matching the selector.
- `af-navdrawer-open` and `af-navdrawer-close` are emitted with
  `event.detail.drawer` set to the component.
- Pressing Escape closes an open drawer.

The component exposes `drawer`, `overlay`, `header`, `title`, `close-button`,
and `content` CSS parts. It does not currently implement focus trapping or
focus restoration; add and test those behaviors if the application requires
them for its accessibility target.
