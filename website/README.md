# AfriCode Framework Website

The official marketing website for the AfriCode Framework - showcasing African-inspired web components and design patterns.

## Features

- **African Design System**: Gold, Earth Brown, and African Red color palette
- **Responsive Layout**: Mobile-first design with smooth animations
- **Component Showcase**: Interactive examples of AfriCode components
- **Pattern Gallery**: Visual showcase of African cultural SVG patterns
- **Code Examples**: Clean, syntax-highlighted code snippets
- **Accessibility**: WCAG 2.1 AA compliant

## Getting Started

### Prerequisites

- Bun runtime (v1.0+)
- Node.js (v18+)

### Installation

```bash
# Install dependencies from the parent directory
cd ..
bun install

# Return to website directory
cd website
```

### Development

```bash
# Start development server
bun run dev

# The site will be available at http://localhost:3000
```

### Building for Production

```bash
# Build optimized assets
bun run build

# Preview production build
bun run preview
```

## Structure

```
website/
├── src/
│   ├── pages/
│   │   └── index.html      # Main landing page
│   ├── styles/
│   │   └── main.css        # African-inspired design system
│   └── js/
│       └── main.js         # Interactivity and animations
├── public/                  # Static assets
├── africode.config.js      # Framework configuration
├── package.json
└── README.md
```

## Design Highlights

### Color Palette
- **African Gold** (#D4AF37) - Primary brand color
- **Earth Brown** (#8B4513) - Secondary color
- **African Red** (#C41E3A) - Accent color
- **Dark Brown** (#2C2416) - Neutral/text color

### Typography
- **Headings**: Playfair Display (serif)
- **Body**: Inter (sans-serif)
- **Code**: JetBrains Mono (monospace)

### Patterns
The site showcases authentic African textile patterns:
- **Kente** (Ghana) - Geometric woven patterns
- **Adinkra** (Ghana/Ivory Coast) - Symbolic patterns
- **Mud Cloth** (Mali) - Traditional dye patterns
- **Ankara** (West Africa) - Vibrant circular motifs

## Components Used

The website demonstrates these AfriCode components:
- `af-nav-drawer` - Responsive navigation
- `af-button` - Call-to-action buttons
- `af-card` - Content cards
- `af-tabs` - Tabbed interfaces
- `af-input` - Form inputs
- `af-select` - Dropdown selects
- `af-checkbox` - Checkboxes
- `af-badge` - Status badges
- `af-chip` - Tag chips
- `af-breadcrumb` - Navigation breadcrumbs
- `af-list` - List components

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

This is a demonstration site for the AfriCode Framework. For framework contributions, see the parent directory.

## License

MIT License - See parent framework license for details.

## Credits

- **Design**: Inspired by African textile traditions
- **Framework**: Built with AfriCode v5.0.8
- **Developer**: Pius Boniphace
- **Location**: Tanzania 🇹🇿

---

Built with ❤️ using AfriCode Framework
