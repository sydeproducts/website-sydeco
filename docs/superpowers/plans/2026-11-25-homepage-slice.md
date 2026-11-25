# Homepage Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/[locale]` as the five designed homepage screens (collage hero, instrument ledger, sector tiles, dark figures band, close-word) with restyled chrome, on the merged Sovereign Ledger foundation.

**Architecture:** Five page-local section components under `src/components/home/` share one `Screen` shell (wrap margins + 900px rhythm); the reusable composites (`LedgerRow`, `SectorTile`, `StatFigure`, `ConsoleWindow`, `EventCard`) live in `src/components/ledger/` for the inner-page slices. All display copy lives in `messages/{en,fr,id}.json` under `home.*`/`footer.*`; hrefs come from `src/data/products.ts` slugs. Motion is CSS-first (observer + `.is-visible`, `animation-timeline`), added last, script-safe and reduced-motion-safe.

**Tech Stack:** Next.js 15 App Router, Tailwind v4 `sy-*` tokens (merged foundation), next-intl, lucide-react (the only icon: the arrow), framer-motion only where the specimen proves CSS can't.

**Spec:** `docs/superpowers/specs/2026-11-25-homepage-slice-design.md` (approved). **Copy authority:** `.impeccable/briefs/homepage-copy.json` — every visible string verbatim from there, never retyped. **Normative design:** `DESIGN.md` (frontmatter tokens + prose rules).

## Global Constraints

- DESIGN.md is normative; `homepage-copy.json` supplies copy byte-for-byte; Product Zone / Single Band / Mono Fact / Sentence Case / No Kicker / Flat Ledger / Sharp Control rules all apply.
- Copy is i18n: EN from the copy JSON; FR + ID drafted from EN following terminology already in `messages/fr.json` / `messages/id.json`. Datasheet strings (specs, prices, figures, console flows, verdicts, edition labels) are mono data — identical in all locales. Headings/buttons/nav sentence case, never typed uppercase.
- No task commits — ship.sh gates and commits once at the end. Never on main.
- Grid: content wrap 120→1320 at ≥1440; margins 64 (1024–1439), 40 (768–1023), 20 (<768). Halves: 588 at x732; quarters: 282 at x120/426/732/1038. One Screen Rule: `min-h-[900px]` per section from 1024 up. Rhythm: header→h1 40, h1→lead 24, lead→buttons 40, buttons→proof 24; screen top→H2 96, H2→lead 16, lead→content 32.
- Only icon = the right arrow (lucide `ArrowRight`, 18px glyph in a 24px box, teal; nudges 2px right on row/link hover). No other icons anywhere.
- The console's flow strings and verdicts are data, not copy: they render identically in all locales (`home.hero.console.*` values may be shared keys or literals — identical across locales either way).
- Motion (Task 7): everything gated behind a `.js` root class (added by script); fully off under `prefers-reduced-motion`; hover feedback remains. Timing tokens: `dur/step` 120ms, `dur/state` 300ms, `dur/arrival` 700ms; `ease/house` cubic-bezier(.4,0,.2,1), `ease/out` cubic-bezier(.22,1,.36,1) — add the two eases as `--ease-*` tokens in the plain `@theme` (globals.css) when Task 7 starts.
- Dev server runs on :3000 during tasks (hot reload checks); stop it before the gate. verify-sydeco must stay green throughout; `npm run lint` clean (max-warnings 0).
- Same transport as the foundation slice: herdr panes, `opencode run -m vultr/deepseek-v4.1-flash --auto`, per-task reviews.

## Review Focus

1. **Copy drift** — the #1 risk. Reviewer greps the rendered HTML (curl) against `homepage-copy.json`; every string byte-identical for EN, present for FR/ID.
2. **One Screen / grid violations** — sections must be ≥900px at desktop, wrap margins exact, no section peeking under the next. Checked via curl + the section component's classes.
3. **Mono Fact violations** — any number/spec/price/flow/figure in Instrument Sans is a finding. All datasheet strings wear `text-mono-data`/`text-mono-label`/`text-mono-caps` + `uppercase` pairing.
4. **Token bypasses** — any hex literal or legacy utility (`bg-gray-*`, `text-blue-*`, `rounded-full`, `shadow-*` outside the console/event-card) is a finding; only the hero stage's art values (#EDF4F5→#D2E7E9, #C2DBDD@55%) may be raw.
5. **i18n completeness** — every new key exists in all three locales; the three locale roots curl 200 and render their own hero (verify gate checks this).

---

### Task 0 (done, controller): logo assets

Exported from Figma component `Logo/Horizontal` (2210:1068): `public/logo-sydeco-horizontal-2x.png` (264×64) and `-3x.png` (396×96), verified via sips. No further work.

### Task 1: Chrome — navbar

**Files:**
- Create: `src/components/home/screen.tsx` (the `Screen` shell — wrap margins + 900px rhythm, shared by all five sections)
- Modify: `src/components/navbar.tsx` (rebuild)
- Modify: `messages/{en,fr,id}.json` (`navigation.*` updates)

**Interfaces:**
- Produces: `Screen` — `export function Screen({ children, className }: { children: React.ReactNode; className?: string })` rendering `<section className="min-[1024px]:min-h-[900px]">` with the wrap margins from Global Constraints; consumed by Tasks 3–6.
- Produces: navbar per DESIGN.md Navigation — 80px (`h-20`), `bg-sy-bg`, hairline below, horizontal logo at 32px (`/logo-sydeco-horizontal-2x.png`, `alt="Sydeco"`, linking home), four centered destinations (Products ⌄ → existing dropdown restyled: hairline top rule, square, `bg-sy-paper`; Sectors → `/products/mini-fw-ai`; AI Doctrine → the current locale's doctrine page (en/id → the EN page, fr → the FR page); About → `/about`), locale switch `EN · FR · ID` in Mono Label (current locale in ink, others muted — reuse the existing LanguageSwitcher logic restyled), primary Button "Request a demo" → `https://sydeco.taplink.id/`. Mobile per DESIGN.md provisional: logo + square menu button; full-height `bg` sheet with the same destinations, hairline-ruled. No sticky, no shadow, no blur.

**Steps:**
- [ ] **Step 1:** Rebuild `navbar.tsx` to the Interfaces block above, reusing the existing dropdown data/handling restyled (`border-sy-hairline`, `rounded-control`, `bg-sy-paper`, Nav type `text-nav`, active item ink/muted). Keep all links functional.
- [ ] **Step 2:** Add/adjust `navigation.*` keys in all three locales (destinations: Products, Sectors, AI Doctrine, About + existing allProducts etc. kept for the dropdown).
- [ ] **Step 3:** Create `home/screen.tsx` per Interfaces.
- [ ] **Step 4:** Checks — `npm run lint` clean; `for r in en fr id; do curl -s -o /dev/null -w "$r %{http_code}\n" http://localhost:3000/$r; done` → three 200s; `curl -s http://localhost:3000/en | grep -c "logo-sydeco-horizontal-2x"` ≥ 1; `curl -s http://localhost:3000/fr | grep -o "Secteurs\|Sectors"` returns the FR word (locale rendering live).

### Task 2: Chrome — footer

**Files:**
- Modify: `src/components/footer.tsx` (rebuild)
- Modify: `messages/{en,fr,id}.json` (`footer.*`)

**Interfaces:**
- Produces: footer per DESIGN.md Navigation/Footer — hairline; four columns of 3 grid columns each (heads in Mono Caps, links Body-S ink with underline on hover, 12px apart; column data + hrefs exactly as `homepage-copy.json` → `close.footerColumns`); hairline; legal line in Mono Data: `© 2026 PT SYDECO` (year dynamic) then the three legal links (Privacy policy / Terms of use / License — existing `footer.*` keys) then the locale switch right (`EN / FR / ID`). CONTACT column: Request a demo → taplink; `support@sydeco.co.id` → mailto.
- Consumes: `navigation.*` (Task 1), existing `footer.privacyPolicy/termsConditions/license` keys.

**Steps:**
- [ ] **Step 1:** Rebuild `footer.tsx`; keep the existing social links from the old footer as text links in the CONTACT column (Facebook/Twitter/Instagram/LinkedIn — real hrefs from the old file) if they fit the column structure; otherwise keep them out and note it in the report.
- [ ] **Step 2:** Add `footer.*` keys (column heads, link labels where not product names, legal line) in all three locales.
- [ ] **Step 3:** Checks — lint clean; three locale 200s; `curl -s http://localhost:3000/en | grep -c "support@sydeco.co.id"` ≥ 1; footer renders four column heads (grep for `PRODUCTS` and `CONTACT`).

### Task 3: Hero — collage

**Files:**
- Create: `src/components/ledger/console-window.tsx`, `src/components/ledger/event-card.tsx`
- Create: `src/components/home/hero.tsx`
- Modify: `messages/{en,fr,id}.json` (`home.hero.*`)

**Interfaces:**
- Produces: `ConsoleWindow` — paper, `rounded-window`, Window shadow (`0 14px 32px rgba(18,23,26,.20)`), Ledger Grey titlebar in Mono Label, rows 44px Mono Data with verdict chips (the foundation `Badge` variants: `default` = PASS, `tls`, `blocked`), flagged row `bg-sy-wash`, footer row (left Mono Data "6 FLOWS · 2 BLOCKED", right Mono Label link "VIEW LOGS →"). Props: plain data arrays (title, chip, rows, footer) — static for now; Task 7 animates. `.impeccable/design.json` components `console-row*` are the drop-in reference.
- Produces: `EventCard` — paper, square, Card shadow (`0 8px 20px rgba(18,23,26,.14)`), padding 20, Title-s/Mono-data/Body-xs strings, "View event →" link in Label. Lifts 2px on hover (Task 7 keeps shadow unchanged).
- Produces: `hero.tsx` inside `Screen` — left half (x120): Display h1 (`text-display`) "Sovereign cyber\ndefense and AI\nfor institutions", Lead, primary Button "Request a demo" (taplink) + link Button "Explore the stack →" (`text-sy-ink`, arrow teal, 44px hit, href `#stack`), proof line in Mono Label (uppercase). Right half from x732: the lit stage (`rounded-stage`, linear wash `#EDF4F5→#D2E7E9`, white radial glow 85%→0 where light falls, 1px rules `#C2DBDD`@55% every 24px — art values, raw hex allowed here only) bleeding 40px past the wrap, with `ConsoleWindow` on it cut by the frame edge and `EventCard` over its lower-left corner.
- Consumes: `Screen` (Task 1), `Button`/`Badge` (foundation).

**Steps:**
- [ ] **Step 1:** Build `ConsoleWindow` + `EventCard` from design.json + copy JSON data.
- [ ] **Step 2:** Build `hero.tsx` with the collage per Interfaces; render it from a temporary page edit (insert `<Hero/>` into `page.tsx` below the old hero, or standalone route temp file — implementer's call, reported).
- [ ] **Step 3:** Add `home.hero.*` keys ×3 locales (prose translated; console/flows/verdicts identical data).
- [ ] **Step 4:** Checks — lint clean; three 200s; `curl -s http://localhost:3000/en | grep -c "157.240.16.35"` = 1; `grep -c "10.42" messages/en.json` = `grep -c "10.42" messages/fr.json` = `grep -c "10.42" messages/id.json` (data identical across locales).

### Task 4: The stack — ledger

**Files:**
- Create: `src/components/ledger/ledger-row.tsx`, `src/components/home/stack.tsx`
- Modify: `messages/{en,fr,id}.json` (`home.stack.*`)

**Interfaces:**
- Produces: `LedgerRow` — 88px, hairline below, whole row is the link (href prop), Title name + Body-s role left, Mono-data spec + Mono-label price right-aligned, arrow (18px teal in 24px box) right, hover: `bg-sy-wash` + arrow nudge 2px (`duration-[120ms] ease-house` once tokens exist — plain `transition` acceptable until Task 7).
- Produces: `stack.tsx` inside `Screen` (id="stack") — H2 (`text-h2`) "The Sydeco stack", Lead-s, six `LedgerRow`s (data from `home.stack.*` keys + hrefs from copy JSON), proof line in Mono Data.
- Consumes: `Screen`, copy JSON `stack.rows`.

**Steps:**
- [ ] **Step 1:** Build `LedgerRow` + `stack.tsx`; wire into `page.tsx` below the hero (old sections still present — final assembly is Task 6).
- [ ] **Step 2:** Add `home.stack.*` keys ×3 (names/specs/prices identical across locales; roles + prose translated).
- [ ] **Step 3:** Checks — lint clean; three 200s; `curl -s http://localhost:3000/en | grep -c "Nothing phones home"` = 1; row hrefs: `curl -s http://localhost:3000/en | grep -o 'href="/en/products/archangel"'` present.

### Task 5: Sectors — ruled tiles

**Files:**
- Create: `src/components/ledger/sector-tile.tsx`, `src/components/home/sectors.tsx`
- Modify: `messages/{en,fr,id}.json` (`home.sectors.*`)

**Interfaces:**
- Produces: `SectorTile` — 588 wide (half column), hairline top, no box; H3 title + arrow, Body-s line, edition label in Mono Caps teal (`text-sy-accent-text`); whole tile links.
- Produces: `sectors.tsx` inside `Screen` — H2 "MiniFW-AI, tuned to the sector", Lead-s, six tiles in two columns (x120 and x732 halves) — Government, Financial, Hospital, School, Legal, Establishments with copy JSON bodies + edition labels + hrefs.
- Consumes: `Screen`, copy JSON `sectors.tiles`.

**Steps:**
- [ ] **Step 1:** Build `SectorTile` + `sectors.tsx`; wire below stack.
- [ ] **Step 2:** Add `home.sectors.*` keys ×3 (titles/labels identical — they're datasheet names; bodies translated).
- [ ] **Step 3:** Checks — lint clean; three 200s; `curl -s http://localhost:3000/en | grep -c "ESTABLISHMENTS EDITION"` = 1.

### Task 6: Figures, close-word, assembly, disposal

**Files:**
- Create: `src/components/ledger/stat-figure.tsx`, `src/components/home/figures.tsx`, `src/components/home/close.tsx`
- Modify: `src/app/[locale]/page.tsx` (final assembly)
- Delete: `src/components/{top-banner,hero,sector-solutions,product-family,why-sydeco,cta-section,home-popup}.tsx`
- Modify: `messages/{en,fr,id}.json` (`home.figures.*`, `home.close.*`; prune dead keys)

**Interfaces:**
- Produces: `StatFigure` — Figure in `text-figure` Mid Teal (`text-sy-inv-accent`) on the band, caption Mono Label (Band Paper), source line Mono Caps (Band Grey); 282 wide, columns divided by Band Rule lines, text 32px in.
- Produces: `figures.tsx` inside `Screen` — the one dark band: `bg-sy-inv-bg`, H2 + lead in Band Paper/Band Grey, four `StatFigure`s at the quarter positions. Values + captions + sources exactly from copy JSON `figures.items`.
- Produces: `close.tsx` inside `Screen` — "SYDECO" in `text-display-close`, lead "Cyber defense, built in Indonesia.", primary Button → taplink. Positioned directly above the footer.
- Produces: `page.tsx` = `Navbar, Hero, Stack, Sectors, Figures, Close, Footer` (inside `Screen`s). Old imports gone; the seven dead components deleted after `grep -rn "top-banner\|@/components/hero\|sector-solutions\|product-family\|why-sydeco\|cta-section\|home-popup" src` proves no other importer; their message keys (e.g. `homeRedesign.*`) pruned from all three locales only if no remaining file references them (grep the key names).
- Consumes: all previous tasks' components; copy JSON `figures`/`close`.

**Steps:**
- [ ] **Step 1:** Build `StatFigure`, `figures.tsx`, `close.tsx`.
- [ ] **Step 2:** Rewrite `page.tsx`; run the disposal greps; delete the seven files; prune dead keys.
- [ ] **Step 3:** Add remaining keys ×3.
- [ ] **Step 4:** Checks — lint clean; full route smoke: `for r in en fr id en/products en/blog en/about en/services; do curl -s -o /dev/null -w "$r %{http_code}\n" http://localhost:3000/$r; done` → all 200 (other pages must not break from key pruning); `curl -s http://localhost:3000/en | grep -c "SYDECO"` ≥ 2 (close-word + title); old keys: `grep -c "homeRedesign" messages/en.json` = 0.

### Task 7: Motion

**Files:**
- Modify: `src/app/[locale]/globals.css` (two `--ease-*` tokens + entrance/loop CSS), `src/app/[locale]/layout.tsx` or a small `src/components/home/motion-gate.tsx` (the `.js` class + observer script)
- Modify: `src/components/home/*.tsx` + `ledger/*` as needed for hooks/data attributes

**Interfaces:**
- Reference: `.impeccable/motion/specimen.html` — read it first; its choreography and gating are the spec. DESIGN.md §Motion is the contract: hero entrance (text stack 100ms stagger, stage/window rising `ease/out`), console 2.5s loop (flagged row wash sweeps in + BLOCKED chip lands t≈0.3s; second threat alternates t≈1.3s; DPI label pulses once; event card replays its four lines 250ms apart at t≈1.5s; loop pauses under pointer), cursor spotlight over the stage (transform-only, soft-light), band figures roll once like an odometer on viewport enter (leftmost digit settles first), scroll entrances (observer adds `.is-visible`; 30px rise, 700ms `ease/out` fade, siblings staggered 80ms capped 400ms; section rules draw `scaleX` 400ms from left), hero parallax drift (`animation-timeline: scroll()`, stage −6%, text −3%, static if unsupported). Everything hidden-by-default gated behind `.js`; all off under `prefers-reduced-motion`; hover feedback (120ms ink step, row wash, arrow nudge) remains.

**Steps:**
- [ ] **Step 1:** Add `--ease-house` and `--ease-out` tokens (plain `@theme` in globals.css); add the `.js` root gate (tiny inline script in layout head — no flash, no SSR mismatch) and the IntersectionObserver adding `.is-visible`.
- [ ] **Step 2:** Implement entrances + parallax + odometer + hero loop + spotlight per the specimen, CSS-first.
- [ ] **Step 3:** Checks — lint clean; three 200s; `curl -s http://localhost:3000/en | grep -c "prefers-reduced-motion"` ≥ 1 (in served CSS); `curl -s http://localhost:3000/en | grep -c "is-visible"` ≥ 1; script-failure proof: the page HTML without JS (curl) contains all section text (nothing hidden without the `.js` class).

### Task 8: Gate, review, ship

**Steps:**
- [ ] **Step 1:** Stop the :3000 dev server.
- [ ] **Step 2:** `bash .claude/skills/verify-sydeco/verify.sh` → read `.verify/last-run.txt`, expect 0 failed.
- [ ] **Step 3:** Thermo-nuclear review of the whole working-tree diff → `.verify/review.md` (record the deferred figure-sanity note: RitAPI caption "WEB ATTACKS BLOCKED" vs PRODUCT.md "99.9% detection" — user verifies against the datasheet; footer email = support@sydeco.co.id decision recorded).
- [ ] **Step 4:** `bash .claude/skills/ship-sydeco/ship.sh "feat(home): sovereign ledger homepage — five screens, chrome, motion"`. Leave the PR open; report what was verified.
