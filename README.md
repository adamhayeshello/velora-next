# VÉLORA — The Art of Fragrance

Proper professional Next.js rebuild of the VÉLORA perfume concept store.
Original design preserved: ivory/champagne/gold/espresso editorial palette,
serif headlines, travelling bottle with cap/spray scent journey.

## Stack
Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS ·
GSAP/ScrollTrigger · Lenis smooth scroll · Three.js mist atmosphere ·
Vitest unit tests · ESLint + Prettier

## Run
```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Scripts
`lint` · `typecheck` · `test` · `format` · `build`

## Structure
- `app/` — routes: home, shop, collections/[family], product/[slug] (8),
  scent-journey, atelier, scent-finder, story, contact, faq, shipping,
  returns, privacy, terms, checkout (demo-labelled)
- `components/` — Header (mega menu), Hero (scroll framing + Three.js),
  ScentJourney (cap/spray/timeline), Atelier, Families, TopShelf, Quiz,
  GiftBuilder, Reviews, CartDrawer, SearchOverlay, ProductCard/Detail…
- `lib/` — products data, cart logic + tests, store context
- `public/images/` — product and brand imagery

## Notes
- Concept/model store: demo pricing, sample reviews, demo checkout.
  No backend/admin, no real orders or payments, no invented contact details.
- Longevity/projection figures are illustrative reference profiles.
- Deploy: import the repo into Vercel (Next.js auto-detected).
  Set `NEXT_PUBLIC_SITE_URL` to the production URL.
