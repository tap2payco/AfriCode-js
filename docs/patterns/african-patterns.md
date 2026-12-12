# Procedural SVG patterns

The `patterns` export provides functions in `core/patterns.js` that generate
decorative SVG data URLs inspired by textile and visual motifs. These
generators are visual utilities, not authoritative cultural references or
representations endorsed by the communities whose traditions inspired them.

```javascript
import { patterns } from '@africode/core';

const shukaUrl = patterns.generateShuka({
  primaryColor: '#c8102e',
  secondaryColor: '#111111',
  backgroundColor: '#8b0000',
  size: 40,
});

document.querySelector('.hero').style.backgroundImage = `url("${shukaUrl}")`;
```

The functions return a `data:image/svg+xml,...` URL. Examples of available
generators include `generateShuka`, `generateHadzabe`, `generateKanga`,
`generateKangaBorder`, `generateKente`, `generateAdinkra`,
`generateNdebelePaint`, `generateZuluBeads`, `generateKuba`,
`generateImigongo`, `generateTibeb`, `generateBogolan`, `generateAsoOke`,
`generateAnkara`, `generateBerber`, `generateAdire`, `generateTuareg`,
`generateGeez`, `generateBoli`, `generateCircuit`, and `generateYorubaAdire`.
The source is the complete export list.

## Input safety

Color values are interpolated into SVG markup by the generators. Pass only
trusted, validated color values; do not pass arbitrary user-supplied strings.
If accepting configurable colors, validate them against a strict format such
as `#RRGGBB` before calling a generator.

Patterns are generated locally; the functions do not fetch external assets.
