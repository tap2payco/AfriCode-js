# AfriCode marketing site

This directory contains a static HTML, CSS, and JavaScript site introducing
AfriCode. It is separate from the Bun framework server and can be served as
static files.

## Pages

- `index.html` — overview and quick start
- `showcase.html` — showcase landing page
- `components.html` — component information
- `docs.html` — documentation overview
- `templates.html` — CLI starter descriptions
- `blog.html` — project updates
- `contact.html` — contact information

Shared styles and browser scripts are in `styles/` and `scripts/`.

## Local preview

From this directory, run the included static development script:

```sh
python -m http.server 3000
```

Then open `http://localhost:3000`. The npm `build` script is a no-op because
the site has no compilation step.

## Deployment

Deploy this directory as a static site. For Vercel, configure the project root
as `marketing-site/`; do not treat it as an AfriCode Bun API application. Check
the hosting provider's current static-site configuration before deployment.

Marketing copy is not a substitute for the root README or package
documentation. In particular, fintech templates are demonstrations and do
not perform live NIDA, TIPS, AML, or FIU operations.
