# AfriCode Marketing Site

Professional marketing website for AfriCode v5.0.14 - the Bun-native full-stack framework and CLI.

## 📁 Structure

```
marketing-site/
├── index.html           # Landing page with hero and features
├── showcase.html        # Public examples and showcase landing page
├── blog.html            # Release notes and framework updates
├── templates.html       # Starter layouts and template ideas
├── components.html      # Web Components showcase
├── docs.html            # Complete documentation
├── package.json        # Project metadata
├── styles/
│   └── main.css       # Complete responsive styling
├── scripts/
│   └── main.js        # Interactive features (smooth scroll, copy, etc)
└── README.md          # This file
```

## 🚀 Quick Start

### Local Development

**Option 1: Using Python**

```bash
cd marketing-site
python -m http.server 3000
# Open http://localhost:3000
```

**Option 2: Using Bun scripts**

```bash
bun run dev
# Open http://localhost:3000
```

**Option 3: Using Node.js HTTP Server**

```bash
npm install -g http-server
cd marketing-site
http-server . -p 3000
# Open http://localhost:3000
```

**Option 4: Using Python's built-in server**

```bash
cd marketing-site
python -m http.server 3000
# Open http://localhost:3000
```

## 📄 Pages

### 1. Landing Page (index.html)

- Hero section with value proposition
- 9 core features showcased
- Quick start steps
- Performance metrics
- Call-to-action buttons
- Content reflects the current v5.0.14 framework and CLI workflow.

### 2. Showcase (showcase.html)

- Public gallery for example builds
- Notes the distinction between the marketing showcase and the framework route at `/showcase`
- Guides users toward templates and install steps

### 3. Blog (blog.html)

- Release notes and framework updates
- Implementation guidance and roadmap notes

### 4. Templates (templates.html)

- Starter layouts for launch pages, dashboards, payments, and content portals

### 5. Components Showcase (components.html)

- Web Components are documented by practical UI category.
- The source registry is the authority for the current component set.

### 6. Documentation (docs.html)

- Installation instructions
- Quick start guide
- Core concepts:
  - Web Components
  - File-based routing
  - Reactive state management
- Advanced topics:
  - Database access and migrations
  - WebSocket and real-time runtime support
  - Middleware pipeline
  - Authentication
- Deployment guides for:
  - Vercel/Netlify
  - Heroku
  - Docker
- Performance tips
- Support links

## 🎨 Design Features

- **Modern & Professional**: Clean design with gradient accents
- **Fully Responsive**: Mobile, tablet, and desktop optimized
- **Fast Performance**: Zero external dependencies, pure CSS
- **Accessible**: Semantic HTML, proper contrast ratios
- **Interactive**: Smooth scrolling, copy buttons, animations
- **Professional Color Scheme**:
  - Primary: #007bff (Blue)
  - Secondary: #9c27b0 (Purple)
  - Accent: #ff6b6b (Red)

## 🚀 Deployment Options

### Vercel (Recommended for Static Sites)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from marketing-site directory
cd marketing-site
vercel deploy
```

### Netlify

```bash
# Drag and drop marketing-site folder to Netlify
# Or use Netlify CLI:
npm i -g netlify-cli
cd marketing-site
netlify deploy --prod --dir=.
```

### GitHub Pages

```bash
# Push marketing-site to GitHub repository
# Enable GitHub Pages in repository settings
# Point to marketing-site directory
```

### Heroku

```bash
# Create app
heroku create my-africode-marketing

# Deploy
git subtree push --prefix marketing-site heroku main
```

### Docker

```dockerfile
FROM nginx:alpine
COPY marketing-site /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### AWS S3 + CloudFront

```bash
# Upload marketing-site to S3 bucket
aws s3 sync marketing-site/ s3://my-bucket/

# Create CloudFront distribution pointing to bucket
```

## 📋 Content Management

### Update Links

- **npm Package**: Update link in docs.html and footer
- **GitHub**: Update repository links across all pages
- **Support**: Add email or chat widget to docs.html

### Customize

- Update company name/logo in navbar
- Change colors in `styles/main.css` (`:root` variables)
- Add/remove sections as needed
- Update version references when the framework package version changes.

## 🔍 SEO

- Meta descriptions on all pages
- Open Graph tags (customize in head)
- Semantic HTML structure
- Mobile-friendly responsive design
- Fast loading (no heavy dependencies)

To improve SEO further, add to each page's `<head>`:

```html
<meta property="og:title" content="Page Title" />
<meta property="og:description" content="Page description" />
<meta property="og:image" content="https://..." />
<meta name="twitter:card" content="summary_large_image" />
```

## 🔐 Security

- No user input processing (static site)
- No external dependencies
- No tracking/analytics
- HTTPS ready for deployment
- CSP headers recommended on server

## 📊 Analytics (Optional)

Add Google Analytics to `<head>` of all pages:

```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    dataLayer.push(arguments);
  }
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## 📱 Mobile Optimization

- All pages fully responsive
- Touch-friendly buttons (min 48px)
- Mobile navigation included
- Images optimized
- Fast load times

Test on mobile:

- Chrome DevTools device emulation
- Physical devices
- BrowserStack or similar services

## 🎯 Performance

- **Size**: < 500KB total (HTML + CSS + JS)
- **Load Time**: < 1 second on 4G
- **Lighthouse Score**: 95+
- **No external CDNs**: Fast on all networks

## 📞 Support

- Documentation: See docs.html
- GitHub Issues: https://github.com/tap2payco/AfriCode-js/issues
- npm: https://www.npmjs.com/package/africode

## 📄 License

AGPL v3 - See LICENSE file in main repository

## 🎉 Next Steps

1. **Customize** - Update company info, colors, content
2. **Deploy** - Choose hosting platform above
3. **Monitor** - Add analytics and error tracking
4. **Iterate** - Collect feedback and improve
5. **Market** - Share links on social media, newsletters, etc

---

Built with care for the African developer community. Built with AfriCode v5.0.14.
