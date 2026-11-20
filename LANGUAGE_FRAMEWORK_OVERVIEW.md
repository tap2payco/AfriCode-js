# 🌍 AfriCode Language Framework - Complete Overview

## Executive Summary

The **AfriCode Language Framework** is a sophisticated multi-layered system that integrates African languages, cultural semantics, and digital-first localization. It's built on vanilla JavaScript Web Components and combines:

1. **Language Switching** - Multi-language support with native language names
2. **Cultural Semantics** - African terminology embedded in components (Swahili proverbs, Kanga structure)
3. **Procedural Pattern Generation** - SVG textile patterns from across Africa
4. **Design System Integration** - African fractal geometry and color symbolism

---

## 📚 Core Language Architecture

### 1. Language Switcher Component (`af-language-switcher`)

**Location:** [components/language-switcher.js](components/language-switcher.js)

#### Supported Languages:

| Code | Language         | Direction |
| ---- | ---------------- | --------- |
| `en` | English          | LTR       |
| `sw` | Kiswahili        | LTR       |
| `fr` | Français         | LTR       |
| `ar` | العربية (Arabic) | RTL       |
| `am` | አማርኛ (Amharic)   | LTR       |
| `yo` | Yorùbá           | LTR       |

#### Key Features:

- **Glass-morphism UI** with smooth transitions
- **RTL/LTR Support** - Arabic changes document direction automatically
- **Event Emission** - Fires `lang-change` event on selection
- **Attribute-based** - Use `<af-language-switcher current="en"></af-language-switcher>`

```html
<!-- Usage -->
<af-language-switcher current="en"></af-language-switcher>

<!-- Listen for changes -->
<script>
  document.querySelector('af-language-switcher').addEventListener('lang-change', (e) => {
    console.log('Language changed to:', e.detail.code);
  });
</script>
```

---

## 🗣️ Cultural Semantics

### Swahili Proverb Integration

The framework deeply integrates **Swahili proverbs** as a layer of cultural meaning:

#### Kanga Card Structure

The [KangaCard](components/kanga-card.js) component mirrors the authentic Kanga textile structure:

```
┌─────────────────────────────────┐
│       PINDO (Border)            │  ← Decorative frame
│  ┌───────────────────────────┐  │
│  │                           │  │
│  │   MJI (Center/Home)       │  │  ← Main content area
│  │   (Your HTML content)     │  │
│  │                           │  │
│  └───────────────────────────┘  │
│       JINA (Proverb)            │  ← Swahili proverb + translation
└─────────────────────────────────┘
```

#### Terminology:

- **Pindo** = Border/Frame (from Swahili "pindo" = edge)
- **Mji** = Central content area (Swahili "mji" = home/town)
- **Jina** = Proverb section (Swahili "jina" = name/proverb)

#### Example Usage:

```html
<af-kanga-card
  theme="tanzania"
  proverb="Haraka haraka haina baraka."
  proverb-translation="Hurry hurry has no blessing."
>
  <h3>Project Title</h3>
  <p>Your content here...</p>
</af-kanga-card>
```

#### Available Themes:

- `tanzania` - Green & Gold (Tanzanian flag colors)
- `maasai` - Red & Black (Maasai warrior tradition)
- `ndebele` - Blue & Gold (South African geometric patterns)

---

## 🎨 Cultural Pattern Engine

**Location:** [core/patterns.js](core/patterns.js)

### Procedural SVG Generation for African Textiles

The pattern engine generates lightweight SVG patterns on-the-fly for 17+ African cultures:

#### **EAST AFRICA**

| Textile      | Function                | Origin         | Colors           |
| ------------ | ----------------------- | -------------- | ---------------- |
| Maasai Shuka | `generateShuka()`       | Tanzania/Kenya | Red, Black, Gold |
| Kanga        | `generateKangaBorder()` | Tanzania/Kenya | Green, Gold      |
| Kitenge      | `generateKitenge()`     | East Africa    | Blue, Green      |
| Hadzabe      | `generateHadzabe()`     | Tanzania       | Earth tones      |
| Tibeb        | `generateTibeb()`       | Ethiopia       | Green, Gold      |

#### **WEST AFRICA**

| Textile | Function            | Origin      | Meaning                      |
| ------- | ------------------- | ----------- | ---------------------------- |
| Kente   | `generateKente()`   | Ghana       | Royalty, Wisdom, Celebration |
| Adinkra | `generateAdinkra()` | Ghana       | Proverbs, Wisdom, Philosophy |
| Bogolan | `generateBogolan()` | Mali        | Earth, Tradition             |
| Aso-Oke | `generateAsoOke()`  | Nigeria     | Royal garment                |
| Ankara  | `generateAnkara()`  | West Africa | Wax print celebration        |

#### **SOUTHERN AFRICA**

| Textile       | Function            | Origin       | Cultural Context        |
| ------------- | ------------------- | ------------ | ----------------------- |
| Ndebele       | `generateNdebele()` | South Africa | Geometric precision     |
| Zulu Beadwork | `generateZulu()`    | South Africa | Love letters, community |
| Swazi         | `generateSwazi()`   | Eswatini     | Monarchy, warriors      |
| Xhosa         | `generateXhosa()`   | South Africa | Dignity, coming of age  |

#### **CENTRAL AFRICA**

| Textile     | Function             | Origin |
| ----------- | -------------------- | ------ |
| Kuba Shoowa | `generateKuba()`     | DRC    |
| Imigongo    | `generateImigongo()` | Rwanda |

### Usage:

```javascript
import { patterns } from 'africode';

// Generate a Maasai Shuka pattern
const shukaPattern = patterns.generateShuka({
  primaryColor: '#FF0000',
  secondaryColor: '#000000',
  backgroundColor: '#8B0000',
  stripeWidth: 4,
  size: 40,
});

// Use as background
document.body.style.backgroundImage = `url("${shukaPattern}")`;
```

---

## 🌍 Cultural Card Component

**Location:** [components/cultural-card.js](components/cultural-card.js)

Interactive card showcasing all supported cultures with:

- Pattern visualization
- Region information
- Culture name badge
- Hover animations

```html
<af-cultural-card culture="ndebele" interactive></af-cultural-card>
```

#### Supported Cultures (18 total):

- **East Africa (5):** Maasai, Hadzabe, Swahili, Kitenge, Tibeb
- **West Africa (5):** Ashanti/Akan, Adinkra, Bogolan, Yoruba, Ankara
- **Central Africa (2):** Kuba Shoowa, Imigongo
- **Southern Africa (4):** Ndebele, Zulu, Swazi, Xhosa

---

## 🎯 Design System Integration

### Fractal Geometry & Fibonacci Scaling

The framework implements **African scaling principles**:

```javascript
// CSS Variables from core design tokens
--space-1: 1px
--space-3: 3px
--space-5: 5px
--space-8: 8px      // Fibonacci sequence
--space-13: 13px    // 8+5
--space-21: 21px    // 13+8
--space-34: 34px    // 21+13
--space-55: 55px    // 34+21
```

This creates a **harmonic scaling system** inspired by African fractal patterns found in:

- Beadwork geometry
- Kuba cloth symmetry
- Fulani metalwork

### Cultural Color Symbolism

| Culture            | Color        | Meaning                       |
| ------------------ | ------------ | ----------------------------- |
| **Maasai**         | Black        | Wisdom, holiness, "Black God" |
| **Yoruba**         | White        | Purity, spirituality          |
| **Kange/Tanzania** | Green + Gold | Nature, wealth, sovereignty   |
| **Ndebele**        | Blue + Gold  | Royal blue, precious metal    |

---

## 📱 Architecture Overview

```
┌─────────────────────────────────────────┐
│        Language Framework Layer          │
├─────────────────────────────────────────┤
│ • af-language-switcher                  │
│ • RTL/LTR Direction Management          │
│ • lang-change Event Emission            │
├─────────────────────────────────────────┤
│   Cultural Semantics & Components        │
├─────────────────────────────────────────┤
│ • af-kanga-card (Swahili structure)     │
│ • af-cultural-card (Pattern showcase)   │
│ • Theme attributes (tanzania/maasai)    │
─ Proverb slots for social meaning        │
├─────────────────────────────────────────┤
│    Procedural Pattern Engine             │
├─────────────────────────────────────────┤
│ • core/patterns.js (18 textile types)   │
│ • SVG generation (on-demand)            │
│ • Color customization                   │
├─────────────────────────────────────────┤
│      Design System (CSS Variables)       │
├─────────────────────────────────────────┤
│ • Fibonacci spacing scale                │
│ • Cultural color palette                 │
│ • Glass-morphism effects                 │
│ • African geometric tokens               │
└─────────────────────────────────────────┘
```

---

## 🔧 Technical Stack

| Component          | Technology             | Purpose                        |
| ------------------ | ---------------------- | ------------------------------ |
| Web Components     | Custom Elements API    | Encapsulated, reusable UI      |
| Shadow DOM         | HTML5 Standard         | Style isolation                |
| SVG Patterns       | Procedural Generation  | Lightweight, scalable textiles |
| State Management   | Proxy-based Reactivity | Language/theme state           |
| CSS Variables      | Design Tokens          | Consistent theming             |
| Vanilla JavaScript | No frameworks          | Zero-dependency                |

---

## 🌐 Language Support Matrix

| Language  | Component Support | Proverb Support | Direction | Status     |
| --------- | ----------------- | --------------- | --------- | ---------- |
| Kiswahili | ✅ Native         | ✅ Primary      | LTR       | **Active** |
| English   | ✅ Full           | ✅ Translations | LTR       | **Active** |
| Arabic    | ✅ Full           | ⏳ Planned      | RTL       | **Active** |
| Amharic   | ✅ Included       | ⏳ Planned      | LTR       | **Alpha**  |
| Yoruba    | ✅ Included       | ⏳ Planned      | LTR       | **Alpha**  |
| French    | ✅ Included       | ⏳ Planned      | LTR       | **Beta**   |

---

## 📖 Examples

### Example 1: Multi-language Landing Page

```html
<af-navbar theme="tanzania" logo="Umoja">
  <af-language-switcher current="en"></af-language-switcher>
</af-navbar>

<af-hero title="Umoja" subtitle="Unity in Diversity">
  <af-kanga-card proverb="Ubuntu ngumuntu ngabantu.">
    <h2>Welcome</h2>
  </af-kanga-card>
</af-hero>
```

### Example 2: Language Change Handler

```javascript
const switcher = document.querySelector('af-language-switcher');

switcher.addEventListener('lang-change', (e) => {
  const { code } = e.detail;

  // Update content language
  document.documentElement.lang = code;

  // Load language-specific content
  import(`./i18n/${code}.json`).then((module) => {
    updatePageContent(module.default);
  });
});
```

### Example 3: Pattern-based Branding

```javascript
import { patterns } from 'africode';

// Create a culture-specific theme
const maasaiTheme = {
  primary: patterns.generateShuka(),
  accent: patterns.generateMaasaiBeadwork(),
};

// Apply to page
document.documentElement.style.setProperty('--bg-primary', `url("${maasaiTheme.primary}")`);
```

---

## 🚀 Roadmap: Phase 2-4 Language Enhancements

### Phase 2 (Current)

- ✅ Core language switching mechanism
- ✅ 18 cultural pattern types
- ⏳ **Planned:** Swahili proverb corpus expansion

### Phase 3

- ⏳ **Planned:** Multi-language proverb system
- ⏳ **Planned:** Voice narration (African languages)
- ⏳ **Planned:** Localized documentation

### Phase 4

- ⏳ **Planned:** AI-powered cultural translation
- ⏳ **Planned:** Real-time language detection
- ⏳ **Planned:** Community proverb contribution system

---

## 🤝 Contributing

To contribute to the language framework:

1. **Add new African languages:** Enhance `language-switcher.js`
2. **Expand proverb library:** Create `i18n/` JSON files
3. **Add textile patterns:** Extend `core/patterns.js`
4. **Improve translations:** Help with proverb localization

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

---

## 📄 License

MIT — including proprietary and commercial use. See `LICENSE`.

---

## 🎓 Key Concepts

### The Kanga as a Symbol

The Kanga textile (East African ceremonial cloth) is central to the framework philosophy:

- **Pindo** = Community borders (collective identity)
- **Mji** = Individual expression (personal space)
- **Jina** = Shared wisdom (cultural knowledge)

This mirrors the framework's design philosophy:

- **Consistency** through design tokens
- **Flexibility** through component customization
- **Meaning** through cultural semantics

### Fractal Beauty

African textiles use mathematical patterns that repeat at different scales—the framework mirrors this with:

- Component nesting
- CSS custom properties cascading
- Recursive pattern generation

---

## 📞 Support

For questions about the language framework:

- 📧 Email: contributors@africode.dev
- 🐙 GitHub: Issues & Discussions
- 💬 Discord: Community channel

---

**Built with ♥ by the AfriCode collective** 🌍
