# Code Related: landing page (Next.js 14)

## Run it locally
```bash
npm install
npm run dev        # http://localhost:3000
```

## Build a static site
```bash
npm run build      # static export goes to /out
```
Upload the `out` folder to any host (Vercel, Netlify, cPanel). Open it through a web server, because the page will not load from a double-clicked file.

## Stack
- Next.js 14 (App Router, static export) and TypeScript
- framer-motion for reveals, the pinned story, layout reordering and the drawer and palette
- Lenis for smooth scrolling
- three.js for the hero's 3D `< / >` brand mark (silver brackets and an orange glass slash)

## Where things live
- `lib/data.ts`: every bit of copy, the 35 trades, 14 cities, services, plans and FAQ
- `lib/store.tsx`: shared state for the chosen trade, city and service stack
- `components/*`: one file per section
- `app/globals.css`: the design system and all section styles

## Before going live
- The contact form opens the visitor's email app (mailto). Connect it to your form backend or CRM.
- The pipeline and diff numbers are labelled as samples. Swap in real case data when you have it.
