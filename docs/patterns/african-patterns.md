# African Cultural SVG Patterns

The AfriCode framework includes a comprehensive procedural SVG pattern engine that generates authentic African textile and cultural patterns. These patterns are procedurally generated on-the-fly, providing lightweight and culturally relevant design elements for African-centered applications.

## Overview

The pattern engine generates SVG patterns inspired by traditional African textiles, artwork, and cultural motifs from across the continent:

- **East Africa**: Maasai Shuka, Kanga, Kitenge, Hadzabe cave art
- **West Africa**: Ghana Kente, Adinkra symbols, Nigeria Aso-Oke, Ankara prints
- **Central Africa**: Bogolanfini (Mud Cloth), Kuba Shoowa, Imigongo
- **Southern Africa**: Ndebele geometric murals, Zulu beadwork, Xhosa patterns
- **Horn of Africa**: Ethiopian Tibeb patterns

## Available Patterns

### East African Patterns

#### Maasai Shuka
Traditional red checkered blanket pattern from Kenya and Tanzania.

```javascript
import { generateShuka } from '@africode/core';

const shukaPattern = generateShuka({
  primaryColor: '#FF0000',
  secondaryColor: '#000000',
  backgroundColor: '#8B0000',
  size: 40
});
```

#### Hadzabe Cave Art
Inspired by ancient Tanzanian hunter-gatherer cave paintings with earth tones.

```javascript
import { generateHadzabe } from '@africode/core';

const hadzabePattern = generateHadzabe({
  earthColor: '#8B4513',
  ochreColor: '#CD853F',
  size: 50
});
```

#### Kanga Border
Traditional Tanzanian/Kenyan textile border patterns.

```javascript
import { generateKangaBorder } from '@africode/core';

const kangaPattern = generateKangaBorder({
  primaryColor: '#1EB53A',
  accentColor: '#FCD116',
  size: 30
});
```

### West African Patterns

#### Ghana Kente
Royal cloth patterns of