# Foundation slice — Sovereign Ledger into the shared layer

Date: 2026-11-25 · Status: approved (as written, no changes requested) · First slice of the design-to-code series

## Intent
Wire "The Sovereign Ledger" v1 into the site's shared layer — fonts, tokens, primitives — so every following page slice assembles fast and nothing gets restyled twice. The current stock shadcn + Geist look is what this replaces (DESIGN.md status note).

## Why
The system is fully decided: DESIGN.md frontmatter tokens (normative), `.impeccable/design.json` drop-in HTML/CSS, Figma Homepage v2 + inner pages 06–14. Every existing page sits on `globals.css` + `ui/*`, so the shared layer re-points them all at once. Foundation-first was picked over homepage-first (components would be extracted twice) and one-inner-page-first (validates less of the type scale).

## Goals
1. **Fonts** — Instrument Sans (`--font-sans`) + DM Mono (`--font-mono`) via `next/font/google` in `src/app/[locale]/layout.tsx`. Geist deleted.
2. **Tokens** in `src/app/[locale]/globals.css`, values verbatim from DESIGN.md frontmatter:
   - the 19 house `--color-sy-*` entries in a **plain `@theme`** with literal values (not `@theme inline` — that would bake the house hex into the utilities)
   - shadcn slot vars (`--background`, `--primary`, `--ring`…) declared on `:root, [data-product]` and mapped to `var(--color-sy-*)` (a custom property resolves where it is declared; `--accent-foreground` → `--color-sy-accent-text`)
   - `[data-product="riskipso|ritapi|sydecloud|minifw"]` blocks re-defining the 7 zone roles among `--color-sy-*` with each product's literal accent values (tokens defined here; wired onto pages in later slices; archangel aliases house teal, no block)
   - radius tokens: control 0, chip 2, window 8, stage 12 (spacing needs nothing — Tailwind's 4px scale already matches DESIGN.md)
   - text tokens for all 19 type styles → utilities (`text-display-close` … `text-mono-caps`), uppercase via `text-transform` only, never typed
3. **Primitives** restyled to design.json specs: `ui/button` (44px square, teal fill, black label, hover → ink + paper label), `ui/input` (44px, control-line border), `ui/card`, `ui/badge` → chip variants (pass / tls / blocked).
4. **Dark mode dies here** — `.dark` block in globals.css, theme bootstrap script in layout.tsx, `ThemeToggle` + its two navbar uses removed. Single Band Rule: one dark band per page, built from `inv-*`; there is no dark theme.
5. **Dead CSS deleted** — `src/styles/tailwind.css`, `base.css`, `typography.css` (nothing imports them; only the self-contained `blog.css` is imported anywhere).
6. **Gate green** — verify-sydeco passes (all en/fr/id routes + both APIs); thermo-nuclear review of the diff to `.verify/review.md`; one PR via ship.sh carrying the untracked design contract (DESIGN.md, PRODUCT.md, `.impeccable/`) plus this doc.

Page composites that need visible context (LedgerRow, SectorTile, StatFigure, ProductPlate, nav/footer, hero console) land with the homepage slice, extracted on first use — no speculative component APIs in this PR.

## Non-goals (this slice)
- No page restyles: navbar, footer, hero, homepage, inner pages keep current layouts (accepted transition state: old layouts with new fonts/colors partially applied).
- No `[data-product]` wiring onto product pages.
- No motion, no responsive redesign, no Figma edits.

## Anti-goals
Stat-card SaaS look, gradient text, glass, violet, gray-blue shadcn neutrals, rounded pills (DESIGN.md "Rejected"). No new dependencies.

## Constraints
- DESIGN.md frontmatter is normative; on conflict with Figma or old code, DESIGN.md wins for code.
- `next/font/google` needs network at build — offline `module-not-found` on fonts is the network, not a code error; retry once.
- Work ships only through `ship.sh`; never on main.

## Left to the builder (plan decides)
Token file layout, exact shadcn slot → sy-* mapping table, chip API (variant prop vs classes), fate of `tw-animate-css`, message-file cleanup if any keys become unused.
