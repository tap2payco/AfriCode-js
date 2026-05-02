# 📚 AfriCode Samples — LLM Training Reference

This directory contains **hand-curated, production-grade code samples** designed for AI agent consumption. These samples define the "shape" of native AfriCode applications and serve as templates for code generation.

## 🎯 Usage by AI Agents

When building an AfriCode app, AI agents should:

1. **Study the appropriate sample** based on app type
2. **Copy the file structure** (not the implementation details)
3. **Replace component logic** with feature-specific code
4. **Preserve compliance patterns** (NIDA verification, AML screening, TIPS integration)
5. **Test against the samples** to ensure consistency

## 📁 Sample Applications

### 🟦 `basic-app/` — Minimal Hello World
**Purpose**: Demonstrate foundational AfriCode structure (5 files)  
**Use When**: Building simple informational sites, dashboards, dashboards  
**Key Files**:
- `package.json` — Minimal dependencies, Bun entry point
- `pages/index.html` — File-based routing, Web Components
- `styles/theme.css` — Design tokens (CSS variables)
- `core/app.js` — Reactive state initialization
- `pages/api/hello.js` — Simple API route

**AI Agent Pattern**:
```
1. Copy basic-app directory structure
2. Modify pages/ for your routes
3. Use af-* components from core/components
4. Create API routes in pages/api/
5. Test with: bun test basic-app/
```

---

### 💳 `fintech-kiosk/` — Payment Flow (USSD & App)
**Purpose**: Complete Lipa Namba (Pay By Number) payment flow  
**Use When**: Building fintech apps, merchant checkouts, TIPS integrations  
**Key Files**:
- `pages/index.html` — Entry point with merchant info
- `pages/[payment-id].html` — Dynamic payment verification route
- `pages/api/payment.js` — Payment initiation & processing
- `components/payment-form.js` — af-payment-form with validation
- `components/nida-verify.js` — Automatic NIDA verification
- `components/confirmation.js` — Transaction result display
- `core/merchant-service.js` — Merchant data & limits
- `core/compliance-check.js` — AML/TIPS validation

**Compliance Built-In**:
- ✅ NIDA verification (NIN + PIN)
- ✅ AML screening (FIU database check)
- ✅ Transaction logging (FIU reporting queue)
- ✅ TIPS message signing (Ed25519)

**AI Agent Pattern**:
```
1. Copy fintech-kiosk for any payment flow
2. Update merchant-service.js with your merchant ID
3. Configure NIDA/TIPS credentials in .env
4. Customize payment-form.js for your UI
5. Test: bun test fintech-kiosk/tests/integration/payment.test.js
```

---

### 🎨 `cultural-showcase/` — Pattern Generation
**Purpose**: Display procedural SVG patterns (Kente, Shuka, Ndebele)  
**Use When**: Building apps with cultural aesthetics  
**Key Files**:
- `pages/index.html` — Pattern gallery
- `pages/[pattern-type].html` — Individual pattern viewer
- `core/pattern-service.js` — SVG generation & caching
- `components/pattern-grid.js` — af-pattern-grid display

**Generated Patterns**:
- Kente (Ghana)
- Shuka (Maasai)
- Ndebele (South Africa)
- Kitenge (East Africa)

**AI Agent Pattern**:
```
1. Import pattern generators: import { patterns } from 'africode/core/patterns.js'
2. Generate SVG: const svg = patterns.generateShuka({ scale: 2 })
3. Inject as data URL: style.backgroundImage = `url("${svg}")`
4. No external assets needed — 100% procedural
```

---

### 👤 `admin-dashboard/` — Multi-User App
**Purpose**: Role-based authentication, protected routes, data tables  
**Use When**: Building admin panels, team applications  
**Key Files**:
- `pages/auth/login.html` — Authentication entry
- `pages/auth/register.html` — Registration with email verification
- `pages/dashboard/index.html` — Protected admin view
- `pages/dashboard/users/index.html` — User management
- `pages/api/auth.js` — Session management API
- `components/data-table.js` — Sortable, paginated table
- `middleware/auth-check.js` — Route protection
- `middleware/role-check.js` — Role-based access control

**Authentication Features**:
- ✅ Argon2id password hashing (Bun native)
- ✅ HttpOnly cookies (SameSite=Strict)
- ✅ Email verification flow
- ✅ Password reset with secure tokens

**AI Agent Pattern**:
```
1. Use admin-dashboard for any app requiring login
2. Extend middleware/role-check.js for custom roles
3. Add protected routes in pages/dashboard/[role]/
4. Create API endpoints in pages/api/[resource].js
5. Secure all data fetches with auth headers
```

---

## 📋 Sample Structure Template

All samples follow this consistent structure:

```
sample-name/
├── package.json                 # Minimal Bun config
├── pages/                       # File-based routes
│   ├── index.html              # Entry page
│   ├── [id].html               # Dynamic routes
│   └── api/
│       ├── hello.js            # GET/POST handlers
│       └── [resource].js
├── components/                  # Web Components
│   ├── form-widget.js
│   └── data-display.js
├── core/                        # Business logic
│   ├── app-service.js
│   ├── data-layer.js
│   └── compliance-check.js
├── styles/                      # Theme & tokens
│   └── theme.css
├── migrations/                  # Database schema
│   └── 001_init.sql
└── tests/                       # Test pyramid
    ├── unit/
    ├── integration/
    └── e2e/
```

---

## 🔒 Compliance Checklist

Every sample includes these **non-negotiable compliance patterns**:

- [ ] Input validation with schema (core/validation.js)
- [ ] NIDA verification for any identity flow
- [ ] AML screening for any financial transaction
- [ ] FIU transaction logging (24-hour window)
- [ ] HttpOnly cookies for sessions (no localStorage)
- [ ] CORS headers on all API routes
- [ ] Rate limiting on auth endpoints
- [ ] Database migrations versioned with timestamps

---

## 🧪 Testing Each Sample

```bash
# Run all tests for a sample
bun test samples/fintech-kiosk/tests/

# Unit tests only (70%)
bun test samples/fintech-kiosk/tests/unit/

# Integration tests only (20%)
bun test samples/fintech-kiosk/tests/integration/

# E2E critical journeys (10%)
bun test samples/fintech-kiosk/tests/e2e/
```

---

## 🚀 Using a Sample as a Starter

```bash
# Copy a sample
cp -r samples/basic-app/ my-new-app

# Install & run
cd my-new-app
bun install
bun run dev

# Visit http://localhost:3000
```

---

## 📊 Sample Inventory

| Sample | Size | Dependencies | Compliance | Target Use |
|--------|------|--------------|-----------|-----------|
| basic-app | 5 files | 0 external | None | Learning, info sites |
| fintech-kiosk | 15 files | Bun only | NIDA, TIPS, AML | Payment flows |
| cultural-showcase | 8 files | patterns.js | None | Cultural UX |
| admin-dashboard | 20 files | Bun only | Auth, RBAC | Multi-user apps |

---

## ✅ Quality Standards

All samples are audited for:
- ✅ No external npm dependencies (Bun native only)
- ✅ Web Components (no frameworks)
- ✅ Accessibility (WCAG 2.1 AA)
- ✅ Mobile-first responsive design
- ✅ Zero JavaScript errors on startup
- ✅ 100% test coverage for critical paths
- ✅ Compliance patterns included by default

---

## 📞 Contributing Samples

To add a new reference sample:

1. Create `samples/my-feature/` directory
2. Include all 7 standard folders (pages/, components/, core/, styles/, migrations/, tests/, package.json)
3. Document with inline comments (AI consumption focus)
4. Add to this README
5. Run: `bun test samples/my-feature/`
6. Verify no external dependencies

---

**Last Updated**: May 2, 2026  
**Framework Version**: 5.0.0  
**Sample Version**: 1.0
