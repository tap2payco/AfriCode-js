# Language and localization notes

AfriCode includes an `af-language-switcher` Web Component. It presents native
language names and emits a `lang-change` event when a user selects an option.
The component currently offers English (`en`), Kiswahili (`sw`), French
(`fr`), Arabic (`ar`), Amharic (`am`), and Yoruba (`yo`).

```html
<af-language-switcher current="en"></af-language-switcher>
```

```javascript
document.querySelector('af-language-switcher').addEventListener('lang-change', (event) => {
  const { code } = event.detail;
  document.documentElement.lang = code;
  // Load and apply the application's own translations here.
});
```

The component changes the document direction to RTL for Arabic and back to LTR
for other selections. It does **not** translate page content, provide locale
data, persist preferences, or implement an application-wide localization
system. Applications must supply and test their own translations, formatting,
fallback behavior, and accessibility.

For the current registered tag, attributes, and event metadata, see
[`COMPONENT_SCHEMA.json`](COMPONENT_SCHEMA.json). Cultural pattern generators
are separate visual utilities; see
[`docs/patterns/african-patterns.md`](docs/patterns/african-patterns.md).
