# Products Family Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the products family — the catalog (16 products in 6 registers), the product-detail template ×13 (zones, plates, spec sheets), and the three bespoke product pages kept bespoke — in the Sovereign Ledger system.

**Architecture:** Catalog = a two-column register ledger driven by `products.ts` slugs + register groupings from the copy authority. Product detail = ONE template for every `[slug]` product: left half the record (register chip, Display h1, Body lead, price line, CTAs, capability chips, bundle label), right half the product zone's stage (wash + plate + the paper datasheet card with verbatim specs). The three bespoke pages (riskipso, mini-fw-ai, contract-risk-analyzer) keep their unique layouts and get the system treatment individually — they are NOT migrated to the template. All content is repo-real: `products.ts`, the datasheet PDFs, the copy JSON — nothing invented.

**Tech Stack:** Next.js 15 App Router, Tailwind v4 sy-* tokens, the merged composites (`Screen`, `LedgerRow` pattern, chrome module, `DEMO_HREF`, `linkFocus`), the motion gate system (`.js` + `data-reveal`).

**Spec:** `docs/superpowers/specs/2026-11-26-inner-pages-series-design.md` (approved) · **Copy authority:** `.impeccable/briefs/inner-pages-copy.json` (`catalog`, `productDetail` + `designerNotes`) · **Normative:** DESIGN.md (§Product brands, §Components, all rules).

## Global Constraints

- DESIGN.md hard rules: Product Zone (accent only inside `<main data-product>`, below header above footer; one accent per page; header/footer stay house teal); Plate (every logo on a paper plate, never recoloured; products with no logo take the Sydeco plate + house teal); Endorsement ("by Sydeco" Mono Caps on lockups); Mono Fact; Sentence Case; No Kicker; Flat Ledger; Sharp Control; Single Band (a product page has NO dark band unless its frame shows one — frame 09 shows none).
- Specs are VERBATIM from `products.ts.specifications` — keys and values untouched ("Power Consumption"/"150W", not the frame's shortened "Power"). The frame's shorthand loses to the data source.
- Content is never invented (PRODUCT.md): specs/prices from products.ts; datasheet links only to PDFs that exist in `public/products/`; the MiniFW plate is exported from Figma (Task 0), not drawn.
- One Screen Rule: each frame is one 900px screen at ≥1024; titles at header+40; the 96/16/32 rhythm.
- i18n: register heads and prose translated (follow existing `products*` terminology in messages); product names, specs, prices, chips identical across locales.
- Motion: existing gate system only (`data-reveal`, staggered groups/rows per the designer notes); no new mechanisms.
- Transport: herdr panes, `opencode run -m vultr/deepseek-v4.1-flash --auto`, per-task reviews, no task commits, ship.sh gates and commits once. Dev server rules as the homepage slice (never spawn your own; BLOCKED if :3000 is down).
- Gates: verify-sydeco green throughout (it checks /en/products, /en/products/riskipso, /en/products/contract-risk-analyzer, /en/products/mini-fw-ai — all touched here); lint clean.

## Review Focus

1. **Spec verbatim** — every spec row byte-matches `products.ts.specifications` for that slug; reviewer greps a sample across locales.
2. **Zone correctness** — accent utilities resolve to the product's accent ONLY inside the zone; header/footer/homepage untouched; one accent per page.
3. **Catalog copy fidelity** — register heads/rows byte-match the copy JSON for EN; FR/ID translated with names/specs/prices identical.
4. **No invention** — chips = products.ts features (all of them); datasheet links only to existing PDFs; no invented prices/specs/labels.
5. **Bespoke preservation** — the three bespoke pages keep their unique information/layout; the restyle is system-only (a reviewer diff-checks that no content sections vanished).

---

### Task 0 (controller): MiniFW-AI plate asset

Export the MiniFW-AI mark (Figma "Design System" page, sheet 07 product brands; a black mark per DESIGN.md §Product brands) to `public/products/MiniFW-AI.png` via the bridge's base64 export route. Verify with sips (dimensions + non-zero bytes).

### Task 1: Catalog — products/page.tsx

**Files:** Modify `src/app/[locale]/products/page.tsx` (rebuild); `messages/{en,fr,id}.json` (`productsPage.*` rework); optionally `src/components/ledger/register-row.tsx` (new, the compact catalog row).

**Interfaces:**
- Produces: the catalog per copy JSON `catalog` — H2 "Every instrument" (`text-h2`), lead-s "Sixteen products in six registers, one stack.", then SIX register groups flowing in two columns (halves at wrap-0 / wrap-732 per frame 08: FIREWALLS+AI & DOCUMENTS+CLOUD left, APPLICATION SECURITY+GOVERNANCE+BUNDLES right): Mono Caps register head, then compact ledger rows (name `text-title-s` + spec `text-mono-data` + price `text-mono-label` + arrow; whole row links to the product page; ~41px pitch per frame, hairline-ruled). Proof line in Mono Data. Groups reveal on scroll (`data-reveal` + stagger).
- Data: rows from `products.ts` names/slugs/hrefs + the copy JSON's register groupings and spec/price strings (spec/price as locale-invariant message data); heads translated per locale.
- Consumes: `Screen`, arrow/lucide pattern, chrome.

**Steps:**
- [ ] 1: Build the register-row + catalog; wire `products.ts` (getAllProducts + copy-JSON groupings) — delete the legacy catalog markup (grep first: `products/page.tsx` imports only it uses).
- [ ] 2: `productsPage.*` keys ×3 (heads translated; rows' spec/price identical; proof line translated).
- [ ] 3: Checks — lint/tsc clean; verify gate green; `curl -s localhost:3000/en/products | grep -c "Every instrument"` = 1; all 16 product hrefs present (`grep -o 'href="/en/products/[^"]*"' | sort -u | wc -l` ≥ 16); register heads render (`grep -c "FIREWALLS"` = 1).

### Task 2: Product detail template — products/[slug]/page.tsx

**Files:** Modify `src/app/[locale]/products/[slug]/page.tsx` (rebuild); `messages/{en,fr,id}.json` (`productDetail.*`); optionally `src/components/ledger/spec-sheet.tsx` (new).

**Interfaces:**
- Produces: the template per copy JSON `productDetail` + DESIGN.md §Product brands, for EVERY slug the `[slug]` route serves (the three bespoke slugs keep their static pages — `[slug]` does not serve them):
  - `<main data-product="{slug}">` wrapping all content below the header, above the footer.
  - Left half: register chip (products.ts `category`, Mono Label + uppercase class), `text-display` name, Body lead = `longDescription` verbatim, price line (`text-mono-label uppercase` — products.ts `price`; "FROM " prefix when the price is monthly), primary Button (DEMO_HREF) + "Read the datasheet →" (links the product's PDF in `public/products/` when one exists — slug→filename map in the task brief; hidden when none), WHAT IT DOES head + capability chips (ALL `products.ts.features`, Mono Chip), "Bundled in All In One" label (Mono Caps) when all-in-one's `bundledProducts` includes this slug.
  - Right half: the product stage per DESIGN.md — the product wash (`*-wash` zone token) ground, the plate (`image` on a paper plate with hairline; no image → the Sydeco plate + house teal per the Neutral Logo Rule), and the paper datasheet card (`bg-sy-paper`, Card shadow `0 8px 20px rgba(18,23,26,0.14)`, `rounded-window`): SPECIFICATIONS head (Mono Label) + every `specifications` pair (label `text-mono-data` left, value `text-mono-label` right), hairline-ruled.
  - Spec rows stagger on scroll (`data-reveal`).
- The zone's accent utilities (`bg-sy-accent`, `text-sy-accent-text`, wash, hover pair) resolve to the product's tokens via the merged `[data-product]` blocks — no new CSS.
- Consumes: `Screen`, `Button`, chrome, `DEMO_HREF`, `linkFocus`.

**Steps:**
- [ ] 1: Build the template (spec-sheet component + the page); map every `[slug]`-served product; datasheet PDF map (existing files only).
- [ ] 2: `productDetail.*` keys ×3 (register chip word, WHAT IT DOES, SPECIFICATIONS, BUNDLED label, datasheet link label — translated; names/specs/prices identical).
- [ ] 3: Checks — lint/tsc clean; verify green; for a sample slug (archangel): `curl -s localhost:3000/en/products/archangel` shows `data-product="archangel"`, all 8 spec values byte-identical to products.ts, the 6+ chips; `/fr/products/archangel` renders the FR chrome with identical specs; a no-image product renders the Sydeco plate path.

### Tasks 3–5: Bespoke product pages (one task each)

**Files (per task):** Modify `src/app/[locale]/products/riskipso/page.tsx` (T3), `src/app/[locale]/products/mini-fw-ai/page.tsx` (T4), `src/app/[locale]/products/contract-risk-analyzer/page.tsx` (T5); messages keys as needed.

**Interfaces (all three):**
- Keep the page's unique layout and content (its sections, edition cards, pricing blocks, taplink CTAs) — verify no content section is lost. Apply the system: `Screen` shells, sy-* tokens replace legacy utilities, `data-product` zone with the product's accent, `Button`/chips/hairline patterns, the plate for its logo, the 96/16/32 rhythm + `pt-32` debt absorbed, `data-reveal` motion, focus rings, sentence case, mono for every number/spec/price.
- Each page's existing i18n content stays (translate any new labels per the copy JSON terminology).
- Consumes: everything above; `public/products/` assets for each (RISKIPSO, MiniFW-AI [Task 0], Legal Doc Verifier plates).

**Steps (each task):**
- [ ] 1: Restyle the page (system-only changes; content preserved; a section-by-section inventory in the report proves nothing vanished).
- [ ] 2: Checks — lint/tsc clean; verify green (all three routes are in the gate); the zone accent resolves (grep the served CSS/classes); zero legacy utilities remain in the file (`grep -c "bg-gray-\|text-blue-\|rounded-full\|bg-gradient"` = 0).

### Task 6: Gate, review, ship

- [ ] 1: Stop :3000; verify gate green; production build + zone assertions (served CSS carries `[data-product=riskipso]`-style blocks; grep one).
- [ ] 2: Thermo-nuclear review of the whole working-tree diff → `.verify/review.md` (carry the Review Focus above + the series' rulings).
- [ ] 3: Fix wave if findings → ship.sh `feat(products): sovereign ledger product family — catalog, template, bespoke pages`. Leave the PR open; report; staging deploys AFTER the merge (per series design; follow the AGENTS.md stage etiquette: check DEPLOYED, announce the overwrite).
