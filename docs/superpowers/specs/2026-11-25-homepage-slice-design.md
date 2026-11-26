# Homepage slice — Sovereign Ledger, screen by screen

Date: 2026-11-25 · Status: awaiting approval · Second slice of the design-to-code series.

## Intent
Rebuild the homepage (`/[locale]`) as the five screens designed in Figma "Homepage v2 — Desktop 1440" section 1, on the merged foundation (PR #14): collage hero with a live Archangel console, the six-product instrument ledger, MiniFW-AI ruled sector tiles, the dark datasheet band, close-word, and the four-column footer. Restyle the navbar and footer to the Sovereign Ledger once, here, since every later page slice inherits them.

## Why
The foundation (tokens, fonts, primitives) is merged; the composites it was built for (ledger rows, tiles, stat figures, console, event card) get built now, in visible context. Copy comes verbatim from the Figma frames (extracted to `.impeccable/briefs/homepage-copy.json` — the canonical source; do not retype).

## Goals
1. **Screens**: five 1440×900 compositions per DESIGN.md's One Screen Rule and grid (wrap 120→1320; half 588 at x732; quarters 282 at 120/426/732/1038). Page-local components under `src/components/home/`: `hero` (text stack + `ConsoleWindow` + `EventCard` on the lit stage, window cut by the frame edge), `stack` (six `LedgerRow`s), `sectors` (six `SectorTile`s, two columns), `figures` (dark band, four `StatFigure`s), `close` (close-word + primary button).
2. **Shared composites** extracted to `src/components/ledger/` (used by homepage now, inner pages next): `LedgerRow` (88px, hairline, hover Teal Wash + arrow nudge), `SectorTile`, `StatFigure`, `ConsoleWindow` (titlebar + 44px Mono Data rows + verdict chips + footer), `EventCard` (paper, Card shadow, padding 20), plus the 18px teal arrow element.
3. **Chrome**: navbar per DESIGN.md Navigation (80px, horizontal logo lockup centered between 4 destinations, locale switch `EN · FR · ID`, primary button, hairline below — no sticky/shadow/blur) and footer (4 columns + legal line + locale switch). Export Logo/Horizontal from Figma at 2× and 3× into `/public` (header renders it at 32px); the stacked PNG stays for other uses.
4. **i18n**: new `home.*` + `footer.*` keys in `messages/{en,fr,id}.json`. EN verbatim from `homepage-copy.json`; FR and ID drafted by me from EN, reviewed by the user in the PR. Datasheet strings (specs, prices, figures, console rows) stay untranslated mono data — only prose is localized. Links come from `src/data/products.ts` slugs.
5. **Motion** (DESIGN.md §Motion, specimen at `.impeccable/motion/specimen.html`): hero entrance stagger (100ms), console 2.5s loop (flagged-row wash sweep + BLOCKED chip lands, second threat alternates, DPI label pulse, event-card line replay), cursor spotlight on the stage (transform-only), dark-band odometer rolls on viewport enter, scroll entrances (30px rise, 700ms `ease/out`, staggered 80ms cap 400, rules drawing scaleX, parallax drift), all script-failure-safe behind a `.js` root class and fully off under `prefers-reduced-motion`. Hover feedback stays.
6. **Disposal**: the homepage drops `top-banner`, `home-popup`, and the old section components it no longer uses (`hero`, `sector-solutions`, `product-family`, `why-sydeco`, `cta-section`, `customer-stories` — each deleted only after grep proves no other route imports it; keys they alone used get pruned from all three message files).
7. **Gates**: verify-sydeco green, thermo-nuclear review → `.verify/review.md`, ship.sh. The parked foundation items that live on this page land here: 120ms `ease/house` on interactive steps, and the `sm`-hit-area question resolves per rendered context.

## Non-goals
Inner pages (Figma section 2, frames 06–14) — later slices, reusing this slice's composites. No product pages, no blog changes, no real contact email (see open items).

## Anti-goals
The rejected list (DESIGN.md): stat-card grids, icon cards, gradients beyond the hero stage, glass, rounded controls, second dark band, invented figures or addresses.

## Approaches considered
- **One PR, motion included (recommended)**: ~7 build tasks + review/ship; motion is the last tasks so a motion failure never blocks the static composition; one review pass over a coherent page.
- **Two PRs (static, then motion)**: smaller diffs, but the second PR re-reviews everything the first touched (hover/entrance CSS sits on the same selectors), and the shipped-static homepage would visibly lack its designed moments. Rejected.
- **Slice screens across PRs (hero+stack, then rest)**: rejected — the chrome (nav/footer) and grid live on every screen; splitting doubles integration risk for zero review savings.

## Constraints
- DESIGN.md frontmatter + prose normative; `homepage-copy.json` is the copy authority — verbatim, no rewording.
- Same transport as the foundation slice: herdr panes, `opencode run -m vultr/deepseek-v4.1-flash --auto`, per-task reviews, one ship.sh commit.
- The verify gate must stay green throughout; dev server on :3000 during tasks, stopped before ship.
- No new dependencies (lucide-react + framer-motion already installed; motion should prefer CSS per DESIGN.md — framer-motion only where CSS can't do it, per the specimen's approach).

## Open items (not blocking; flagged in the PR)
1. Footer contact email ships as `sales@sydeco.example` (DESIGN.md forbids invented addresses; no real inbox exists in the repo). One-string swap later.
2. Figure sanity pass deferred to the end per your instruction — one caption wording to verify against the RitAPI datasheet ("99.9% detection" vs "WEB ATTACKS BLOCKED"), noted in `homepage-copy.json`.
3. "Request a demo" buttons link to whatever the current CTA targets (checked during planning); if none exists, `#` anchor until a demo route exists.
