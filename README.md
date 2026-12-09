# Jazz — product website

Marketing site for Jazz, a dating app for adults (18+). Built with Next.js (App Router), React and GSAP.

The page does not scroll. Visitors move through 11 full-screen chapters with the mouse wheel, a swipe or the arrow keys. Maya, the in-app assistant, comes first, followed by How it works, Discover, Nearby, Chat & plans, Safety and Personalise.

English and Arabic are supported. Arabic uses a right-to-left layout and can be opened directly with `?lang=ar`.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

## Where things live

| What | Where |
| --- | --- |
| All website copy (English and Arabic) | `src/content/copy.ts` |
| Policy and support links, chapter colours | `src/content/site.ts` |
| Chapters | `src/components/chapters/` |
| Scroll-free chapter engine | `src/lib/engine.ts` |
| Styles | `src/app/globals.css`, `hud.css`, `chapters.css` |

## Before go-live

- Replace the placeholder links in `src/content/site.ts`: Privacy Policy, Child Safety Standards, Delete Account, Terms of Use and Support. Terms of Use and support must be approved first.
- Do not add store or web-app buttons, pricing, supported countries, Boost, verification, Maya availability or push-delivery claims until they are confirmed.
- Have a native speaker review the Arabic copy.
- All demo profiles are fictional and labelled as demos. The portraits are illustrations, not photos.
