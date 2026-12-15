# Paper Paws Passport

Standalone React + Vite source for the Paper Paws wildlife passport website. No Higgsfield-only dependencies are required.

Live site (GitHub Pages): https://danielchangroy-commits.github.io/paperpaws/

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Build and deploy

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`. On Netlify or Vercel use build command `npm run build` and output directory `dist`. Cloudflare Pages can use the same build command and output directory.

## Notes

- Passport progress and collected stamps are saved in the visitor's browser via localStorage; progress does not sync between devices.
- The website is not password-protected or QR-restricted. A QR code only opens the URL; it does not control access. Add authentication before treating the site as private.
- `noindex` discourages search engines from indexing the site but is not security.
- Animal photos are bundled in `public/animals/`; credits and license links are displayed on each animal page.
- Fonts DM Sans and Caveat load from Google Fonts. The site still works if the font service is unavailable, with local sans-serif fallbacks.
