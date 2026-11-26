# Inner-pages slice series — the Sovereign Ledger, page by page

Date: 2026-11-26 · Status: awaiting approval · Third series of the design-to-code work.

## Intent
Restyle every remaining route with the merged Sovereign Ledger system, from the nine designed Figma frames (section 2, "Inner pages · The Sovereign Ledger v1"): landing, about, products catalog, product detail template, services, AI doctrine index, blog list, legal template, and a new /demo page. Three slices, one ship.sh PR each, staged in template-family order so each slice ships working, reviewable software.

## Why
The homepage slice built the composites these pages assemble from (Screen, LedgerRow, SectorTile, StatFigure, chrome module, tokens, motion gate). Every inner page is now assembly plus its own template shape — and each page's restyle absorbs its legacy spacing debt (the `pt-32`-style compensations, ruling 8 of the homepage series). The Figma frames are extracted verbatim to `.impeccable/briefs/inner-pages-copy.json`; every content source is the repo's own data (products.ts, about/services page content, the policy pages' copy, /api/blogs at runtime, the RISKIPSO charter) — nothing invented.

## Slices (order = dependency + risk)

### Slice 1 — Products family (PR: feat(products))
- **Catalog** (frame 08): "Every instrument" — 16 products in 6 registers, two-column compact ledger (halves at wrap-0/732), rows = name + spec + price + arrow; groups reveal on scroll. Driven by `products.ts` + the copy JSON's register grouping.
- **Product detail template** (frame 09): one template ×16 — register chip, Display h1 + Lead from `products.ts`, price line (Mono Label), primary button + "Read the datasheet →", WHAT IT DOES chips, BUNDLED label, right half = the paper datasheet card (Card shadow, spec rows Mono Data/Mono Label) on the product-wash stage with the product plate (`public/products/*.png`; MiniFW-AI's plate needs the mark exported from Figma first). The whole main content sits in a `<main data-product="<slug>">` zone — the product accents finally go live, per DESIGN.md's Product Zone Rule.
- **Three bespoke pages** (user decision): riskipso, mini-fw-ai, contract-risk-analyzer keep their bespoke layouts and get restyled individually to the system — NOT migrated to the template. Three extra tasks.
- Absorbs the products family's spacing debt; every product page gets its accent zone.

### Slice 2 — Content family (PR: feat(pages))
- **About** (07): "The record of the house" — milestone ledger (year chip, event, label) from the existing content + the LEADERSHIP block (HOUYOUX / Ali Agus, from the existing page data); rows reveal on scroll.
- **Services** (10): split — left statement + "Talk to the team →", right the four registers as ruled lists (12 items from the existing page content).
- **AI doctrine index** (11): NEW `/ai-doctrine` route — the charter's five principles as the one dark band (num Mono Data / title Title / body Body-S in inv-*), linking to the two existing constitution articles; the articles themselves keep their long-form pages.
- **Blog list** (12): "Field notes" — LATEST ENTRY block + one-line ruled rows (date Mono Data, title, arrow), entries from `/api/blogs` at runtime, the frame's real empty state.

### Slice 3 — Forms & legal family (PR: feat(legal-demo))
- **Legal template** (13): one layout for license, privacy-policy, terms-of-use — H2 from the page, LAST UPDATED line, numbered sections, existing copy flowing in Body (16/26, max 68ch, never mono).
- **Landing** (06): the campaign statement page — "Cybersecurity for Indonesia." word-is-the-layout.
- **Demo request** (14): NEW `/demo` route with the real contact form (labels above fields, work-email validation with the error state from DESIGN.md, honeypot + CSRF + rate-limit to /api/contact, no newsletter, no invented commitments). The api's form UI finally has a home. Open items: the frame's `.example` email in "Prefer email?" gets the real site-wide address (homepage ruling) unless you provide a sales inbox; the frame's Name/Organisation placeholders are email-shaped artifacts and get neutral drafts at plan time.

## Approaches considered
- **Template families in three PRs (recommended)** — each family shares its template shape, so reviews judge one pattern per PR; staging redeploys per merge; a gate failure isolates to its family.
- **One mega-PR** — 9 templates + a new route in one review; a single finding blocks everything. Rejected.
- **Page-by-page PRs** — nine full process cycles for pages that share everything but their content; the ceremony dwarfs the work. Rejected.

## Constraints
- DESIGN.md normative (One Screen Rule — titles at header+40, sections 900px from 1024 up; Mono Fact; Sentence Case; No Kicker; Flat Ledger; Sharp Control; Single Band — one dark band per page; Product Zone; Plate Rule; Endorsement Rule).
- Copy authority: `inner-pages-copy.json` for EN; FR/ID drafted from EN following existing terminology; datasheet strings identical across locales. The blog frame's entry texts are placeholders — real entries come from the API only.
- Product plates: `public/products/*.png` exist except MiniFW-AI's — export the mark from Figma (sheet 07) in slice 1.
- Motion: reuse the homepage's gate/observer system (`motion.tsx`, `.js` class, `data-reveal`); each page's frame-specified moments (statement entrance, rows/groups/registers reveal, spec-row stagger) are compositions of the existing primitives; reduced-motion and script-failure rules unchanged.
- Sequence: PR #17 merges first (user decision); each slice branches from main; same machinery (herdr→deepseek, per-task reviews, one ship.sh per slice); staging redeploys after each merge.
- The nav's "Sectors" destination (ruling 5 of the homepage series) gains a real home if the sectors content lands inside the products family — confirm at slice-1 plan time whether it stays on /products/mini-fw-ai.

## Non-goals
The homepage (shipped), the two constitution articles' prose (existing content, restyled only as long-form if touched at all), Netlify preview fixes (separate job), the datasheet PDFs behind "Read the datasheet" (link target decided at plan time from existing assets — no invented documents).

## Anti-goals
DESIGN.md's rejected list applies everywhere: no stat-card grids, no icon cards, no second dark band, no product accent outside its zone, no white-on-teal, no invented figures/entries/addresses.
