# OfferEnginez Web

Public frontend for **OfferEnginez** — from local business lead to live multi-channel campaign in 90 seconds, fully automated.

Live: https://offerenginez.com · https://offerenginez.pages.dev

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS (asphalt / olive / gold / cream brand)
- React Router v7
- TanStack Query
- Lucide icons
- Deployed to Cloudflare Pages

## Routes

- `/` — Landing page (hero, pain, solution, what-gets-built, comparison, pricing, math, FAQ, footer CTA)
- `/login` — Email + tier sign-in
- `/dashboard` — Authenticated dashboard (stats, campaign launcher, campaign table, asset viewer)
- `/dashboard/hot` — Hot leads view with close-sequence trigger
- `/checkout/success` — Stripe redirect target

## Local dev

```bash
npm install
npm run dev
```

Set `VITE_API_BASE` in `.env` to point at the OfferEnginez API.
Production builds use `https://kjwidgetz-api.onrender.com` from `.env.production`.

## Build

```bash
npm run build      # outputs dist/
npm run preview    # serves dist/ locally
```

## Deploy

```bash
npx wrangler@3 pages deploy dist --project-name=offerenginez --branch=main
```
