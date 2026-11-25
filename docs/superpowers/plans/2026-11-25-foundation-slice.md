# Sovereign Ledger Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire "The Sovereign Ledger" v1 into the shared layer — tokens, fonts, primitives, dark-mode removal — so later page slices assemble without restyling.

**Architecture:** The 19 `--color-sy-*` literal house values live in a plain `@theme` (→ `sy-*` utilities referencing `var(--color-sy-*)`); product zones re-define those variables directly with literal values; the shadcn slot mapping is declared on `:root, [data-product]`. Primitives keep their cva API and get restyled outputs. One commit at the end via ship.sh.

**Tech Stack:** Next.js 15 (App Router, turbopack), Tailwind CSS v4 (`@theme`), next-intl, class-variance-authority, next/font/google (Instrument Sans, DM Mono).

**Spec:** `docs/superpowers/specs/2026-11-25-foundation-slice-design.md` (approved). Token values live in **DESIGN.md frontmatter (normative)** — read it alongside this plan; values are copied from it verbatim, never re-typed from memory.

## Global Constraints

- DESIGN.md frontmatter is normative. On any conflict (Figma, old code, this plan's prose), DESIGN.md wins for code.
- All token values verbatim from DESIGN.md frontmatter, in px exactly as written there.
- No new dependencies. No new component APIs this slice.
- **No task commits.** ship.sh runs lint → build (with one network retry) → verify, then branches, commits, pushes and opens the PR. Nothing lands on main; never `--no-verify`.
- `sy-*` colors live in a **plain `@theme`** (never `@theme inline`), and the shadcn slot mapping is declared on `:root, [data-product]` — a custom property resolves where it is declared. Product zones re-define `--color-sy-*` directly with literal product values (DESIGN.md, "Product brands · In code"); no intermediate role layer.
- Uppercase only via `text-transform` classes, never typed copy. Sentence case for headings/buttons/nav.
- No dark theme (Single Band Rule): the `.dark` token block is deleted; `@custom-variant dark` and the `tw-animate-css` import **stay** so legacy `dark:` utilities stay inert (they must not fall back to `prefers-color-scheme`).
- `danger` (validation red) is for form validation only; verdicts are ink chips.
- `next/font/google` needs network at build. `module-not-found` on fonts = network, retry once, not a code error.
- Task checks run against the dev server already up on `http://localhost:3000` (turbopack hot-reloads). If :3000 isn't serving when you start a task, launch `npm run dev` in the background and wait for the first 200 before continuing. Verify/ship use port 3123 and need the :3000 server stopped.
- The dev server on :3000 is a background job of this session; stop it before Task 5's gate steps.

## Review Focus

1. **Zone re-skin broken by indirection** — the utilities must reference `var(--color-sy-*)` (plain `@theme`), and the product blocks must re-define those same variables with literal values. A `--sy-*` raw-role layer computes frozen at `:root` and blocks zone re-skin; do not reintroduce it. The traps to pin are `@theme inline` (which bakes the house hex into utilities) and any intermediate role layer. Pinned: Task 1 fix round probes the compiled CSS for `.bg-sy-accent { background-color: var(--color-sy-accent); }` plus the four product blocks; Task 5 Step 3 greps production CSS.
2. **Dark variant reactivation** — removing `@custom-variant dark` would make legacy `dark:` classes follow the OS preference and flip half-styled pages dark. Pinned: Task 1 keeps the line; Task 5 Step 3 asserts `:is(.dark` still exists in built CSS.
3. **Font variable mismatch** — the old code already had one (`--font-geist` set vs `--font-geist-sans` referenced). Pinned: Task 2 Step 3 greps that `--font-instrument-sans`/`--font-dm-mono` appear in both layout.tsx and globals.css identically.
4. **Primitive restyle breaking callers** — Badge is imported by ~19 files, Card ~14, Button ~13. Pinned: Task 3 must not change variant/size names or the exported names; only class strings change. `npm run lint` + route curls catch breakage.
5. **Legacy hard-coded grays clashing with new tokens** — accepted transition state per spec, but no route may error and text must stay readable on spot-checked pages. Pinned: per-task curls across locale roots, plus the full verify gate in Task 5.

---

### Task 1: Theme layer — tokens, type scale, slots in globals.css

**Files:**
- Modify: `src/app/[locale]/globals.css` (rewrite of everything except the imports, the `@custom-variant dark` line and `@layer base`)

**Interfaces:**
- Consumes: nothing yet (font vars from Task 2 arrive next; until then `--font-sans` falls back to the `ui-sans-serif` stack — harmless).
- Produces (consumed by Tasks 2–3 and every later slice):
  - **No `--sy-*` role layer** (round-1 ruling: it computes frozen at `:root` and blocks zone re-skin). The plain `@theme` holds the 19 `--color-sy-*` entries with **literal** house values from DESIGN.md `colors:` (`--color-sy-bg: #F5F6F6;` …) → utilities like `bg-sy-ink`, `text-sy-muted`, `border-sy-hairline` referencing `var(--color-sy-*)`.
  - `[data-product="riskipso"]`, `[data-product="ritapi"]`, `[data-product="sydecloud"]`, `[data-product="minifw"]` blocks, each **re-defining exactly the 7 zone roles** DESIGN.md's "In code" paragraph names — `--color-sy-accent --color-sy-accent-text --color-sy-accent-ink --color-sy-accent-hover --color-sy-accent-hover-ink --color-sy-wash --color-sy-inv-accent` — with that product's **literal** token values. No archangel block — it aliases the house teal.
  - Plain `@theme` text tokens (19 styles, px verbatim from DESIGN.md `typography:`): `--text-display-close --text-display --text-figure --text-h2 --text-h3 --text-title --text-title-s --text-lead --text-lead-s --text-body --text-body-s --text-body-xs --text-nav --text-button --text-label --text-mono-label --text-mono-data --text-mono-chip --text-mono-caps`, each with `--text-<name>--line-height`, plus `--letter-spacing` where DESIGN.md pins one (all except title-s/lead/lead-s/body/body-s/body-xs/nav) and `--font-weight` on every token (400 for the seven styles DESIGN.md pins at 400).
  - Plain `@theme` radii: `--radius-control: 0px; --radius-chip: 2px; --radius-window: 8px; --radius-stage: 12px;`
  - Plain `@theme` fonts: `--font-sans: var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif;` and `--font-mono: var(--font-dm-mono), ui-monospace, monospace;`
  - `@theme inline` shadcn slots, kept but trimmed: `--color-background: var(--background)`, `--color-foreground`, `--color-card(+-foreground)`, `--color-popover(+-foreground)`, `--color-primary(+-foreground)`, `--color-secondary(+-foreground)`, `--color-muted(+-foreground)`, `--color-accent(+-foreground)`, `--color-destructive`, `--color-border`, `--color-input`, `--color-ring`, and `--radius-sm: 0px; --radius-md: 0px; --radius-lg: 0px; --radius-xl: 0px;` (the old `calc(var(--radius) ± …)` chain is dropped).
  - Slot vars on `:root, [data-product]`, all pointing at the theme variables: `--background: var(--color-sy-bg); --foreground: var(--color-sy-ink); --card: var(--color-sy-paper); --card-foreground: var(--color-sy-ink); --popover: var(--color-sy-paper); --popover-foreground: var(--color-sy-ink); --primary: var(--color-sy-accent); --primary-foreground: var(--color-sy-accent-ink); --secondary: var(--color-sy-surface); --secondary-foreground: var(--color-sy-ink); --muted: var(--color-sy-surface); --muted-foreground: var(--color-sy-muted); --accent: var(--color-sy-wash); --accent-foreground: var(--color-sy-accent-text); --destructive: var(--color-sy-danger); --border: var(--color-sy-hairline); --input: var(--color-sy-control-line); --ring: var(--color-sy-accent); --radius: 0px;` (slot→role table per DESIGN.md's Do list; note `--accent-foreground` → accent-text.)
- Deleted from the file: the whole `.dark { … }` block, all `--sidebar-*` and `--chart-*` slot mappings and vars (unused — grep first, Step 3), the geist font references, and any `--sy-*` raw-role layer.

- [ ] **Step 1: Rewrite `src/app/[locale]/globals.css` to the structure above**

Keep `@import "tailwindcss"; @import "tw-animate-css"; @custom-variant dark (&:is(.dark *));` and the `@layer base` block untouched. Write values by reading DESIGN.md frontmatter as you type — no transcription from this plan's prose.

- [ ] **Step 2: Check the served CSS keeps `var()` references (plain `@theme`, not baked)**

Run: `curl -s http://localhost:3000/en | grep -oE '/_next/static[^"]+\.css' | sort -u | xargs -I{} curl -s "http://localhost:3000{}" | grep -oE '\.bg-sy-accent\{[^}]*\}'`
Expected: a rule containing `background-color: var(--color-sy-accent)` — a literal `#088898` here means the token landed in `@theme inline`; fix and re-check. (Until Task 3 no component uses `bg-sy-accent`, so Turbopack may not emit it at all — then verify by the compiled probe instead: utility references `var(--color-sy-*)`, no hex baked.)

- [ ] **Step 3: Confirm sidebar/chart slots were unused before trusting their deletion**

Run: `grep -rn "sidebar\|chart-1\|chart-2" src --include=*.tsx --include=*.ts`
Expected: no matches. If there are matches, keep those slots mapped to `sy` tokens instead of deleting.

- [ ] **Step 4: Lint + route smoke**

Run: `npm run lint`
Run: `for r in en fr id; do curl -s -o /dev/null -w "$r %{http_code}\n" http://localhost:3000/$r; done`
Expected: lint clean; three `200`s.

---

### Task 2: Fonts + dark-mode removal

**Files:**
- Modify: `src/app/[locale]/layout.tsx`
- Modify: `src/components/navbar.tsx` (remove import line 12 and the two `<ThemeToggle />` uses around lines 318 and 478)
- Delete: `src/components/theme-toggle.tsx`

**Interfaces:**
- Consumes: nothing from Task 1 (the `@theme` font mapping is already in place).
- Produces: `--font-instrument-sans` and `--font-dm-mono` custom properties on `<html>` via next/font variable classes — the names Task 1's `@theme` references.

- [ ] **Step 1: Swap fonts in `src/app/[locale]/layout.tsx`**

Replace the Geist imports and configs with:

```tsx
import { Instrument_Sans, DM_Mono } from "next/font/google";

const font = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument-sans",
});

const fontMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});
```

(DESIGN.md's Do list pins Instrument Sans at 400/500/600 and DM Mono at 400/500.) Put `${font.variable} ${fontMono.variable}` on the `<html>` element — Tailwind's preflight consumes `--font-sans` at `:root`, so body-only variables never resolve there — and leave `antialiased` as the body's only class.

- [ ] **Step 2: Remove the dark-mode bootstrap and the toggle**

In layout.tsx delete the whole `<head>` block (its only content is the `localStorage` theme script) — `<html lang={locale} suppressHydrationWarning>` keeps no `<head>` child. In navbar.tsx remove the `ThemeToggle` import and both usages. Delete `src/components/theme-toggle.tsx`.

- [ ] **Step 3: Grep the plumbing is gone and names match**

Run: `grep -rn "Geist\|theme-toggle\|classList.add" src --include=*.tsx`
Expected: no matches (the only `classList.add('dark')` was the deleted script).
Run: `curl -s http://localhost:3000/en | grep -oE 'instrument_sans_[a-z0-9_]+variable' | head -1` and `curl -s http://localhost:3000/en | grep -oE '/_next/static[^"]+\.css' | sort -u | xargs -I{} curl -s "http://localhost:3000{}" | grep -o -- '--font-instrument-sans: "Instrument Sans[^;]*;' | head -1`
Expected: one line each — next/font emits an obfuscated `instrument_sans_*variable` class onto `<html>`, and the served CSS defines `--font-instrument-sans: "Instrument Sans", "Instrument Sans Fallback";` (the raw custom-property name never appears in the HTML itself).

- [ ] **Step 4: Lint + locale smoke**

Run: `npm run lint` then `for r in en fr id; do curl -s -o /dev/null -w "$r %{http_code}\n" http://localhost:3000/$r; done`
Expected: lint clean; three `200`s.

---

### Task 3: Primitive restyle (button, input, badge, card)

**Files:**
- Modify: `src/components/ui/button.tsx`
- Modify: `src/components/ui/input.tsx`
- Modify: `src/components/ui/badge.tsx`
- Modify: `src/components/ui/card.tsx`

**Interfaces:**
- Consumes: Task 1's `sy-*` utilities (`bg-sy-accent` etc.), text tokens (`text-button`, `text-mono-chip`), radii (`rounded-control`, `rounded-chip`).
- Produces: unchanged export names and cva variant/size keys (`default/secondary/outline/ghost/link/destructive`, sizes `sm/default/lg/icon` for Button; `default/secondary/destructive/outline` + new `tls`/`blocked` for Badge). **Callers must not need edits.** Every `dark:*` class in these four files is stripped.

- [ ] **Step 1: Restyle `button.tsx` class strings only**

Base: square (`rounded-control`), `text-button`, focus `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent` (DESIGN.md Focus/Ring: 2px accent outline with 2px offset — not shadcn's 3px ring), keep the svg/disabled utility lines, drop all `dark:` and `shadow-xs`. Variants per DESIGN.md `components:` — primary is 44px, padding 12/24, teal fill, black label, hover steps to ink with paper label:
`default: "bg-sy-accent text-sy-accent-ink hover:bg-sy-accent-hover hover:text-sy-accent-hover-ink"` ·
`destructive: "bg-sy-danger text-sy-paper hover:bg-sy-danger/90"` ·
`outline: "border border-sy-control-line bg-sy-paper hover:bg-sy-wash"` ·
`secondary: "bg-sy-surface text-sy-ink hover:bg-sy-wash"` ·
`ghost: "hover:bg-sy-wash hover:text-sy-ink"` ·
`link: "text-sy-ink underline-offset-4 hover:underline"` (button-link: ink text, 12px vertical padding).
Sizes: `sm: "h-9 px-3 gap-1.5"`, `default: "h-11 px-6 py-3"`, `lg: "h-11 px-8"`, `icon: "size-11"`.

- [ ] **Step 2: Restyle `input.tsx`**

Input field per DESIGN.md: white sheet, 44px, control-line border, body type, square. Class core becomes `h-11 rounded-control border-sy-control-line bg-sy-paper px-3 text-sy-ink placeholder:text-sy-muted` with focus per DESIGN.md's input rule — the border goes to 2px accent, no ring: `focus-visible:border-2 focus-visible:border-sy-accent` — and invalid state `aria-invalid:border-2 aria-invalid:border-sy-danger`; file-input utilities kept, all `dark:` classes dropped.

- [ ] **Step 3: Restyle `badge.tsx` into chips + add tls/blocked**

Base: `inline-flex items-center justify-center rounded-chip px-2 py-1 text-mono-chip uppercase w-fit whitespace-nowrap shrink-0 transition-[color,box-shadow] overflow-hidden` — no border (chips are fills), no `font-medium` (the token carries 500). Variants: `default` = chip-pass `bg-sy-surface text-sy-muted` · new `tls: "bg-sy-wash text-sy-accent-text"` · new `blocked: "bg-sy-ink text-sy-paper"` · `secondary: "bg-sy-surface text-sy-ink"` · `outline: "bg-sy-paper text-sy-ink"` · `destructive: "bg-sy-danger text-sy-paper"`. Focus-ring utilities kept, `dark:` stripped.

- [ ] **Step 4: Restyle `card.tsx`**

`Card` becomes `bg-sy-paper text-sy-ink flex flex-col gap-6 rounded-control border border-sy-hairline py-5` — `shadow-sm` and `rounded-xl` gone (flat page, square corners). Subcomponents (Header/Title/Description/Action/Content/Footer) keep their layout utilities and only swap token utilities (`text-muted-foreground` stays — the slot now resolves to `--color-sy-muted`).

- [ ] **Step 5: Lint + route smoke across primitive-heavy pages**

Run: `npm run lint`
Run: `for r in en en/products en/blog en/about; do curl -s -o /dev/null -w "$r %{http_code}\n" http://localhost:3000/$r; done`
Expected: lint clean; four `200`s (these routes render all four primitives).

---

### Task 4: Delete the dead theme files

**Files:**
- Delete: `src/styles/tailwind.css`
- Delete: `src/styles/base.css`
- Delete: `src/styles/typography.css`
- Delete: `src/fonts/` (the `Mona-Sans.var.woff2` referenced only by the dead `base.css`), if present

**Interfaces:** none — proven dead before deletion.

- [ ] **Step 1: Prove only `blog.css` is imported from `src/styles/`**

Run: `grep -rn "styles/" src --include=*.tsx --include=*.ts --include=*.css | grep -v "src/styles/"`
Expected: exactly one match — `src/app/[locale]/blog/[slug]/page.tsx` importing `@/styles/blog.css`, which imports nothing.

- [ ] **Step 2: Delete the four files (or the three + dir if `src/fonts` is absent)**

`rm src/styles/tailwind.css src/styles/base.css src/styles/typography.css` and remove `src/fonts/` if it holds only Mona Sans.
Run: `grep -rn "Mona Sans\|--font-display" src --include=*.tsx --include=*.ts --include=*.css`
Expected: no matches.

- [ ] **Step 3: Lint + blog smoke**

Run: `npm run lint` then `curl -s -o /dev/null -w "en/blog %{http_code}\n" http://localhost:3000/en/blog`
Expected: lint clean; `200`.

---

### Task 5: Gate, review, ship

**Files:**
- Produce: `.verify/review.md` (via the review skill), then the PR via ship.sh.

**Interfaces:**
- Consumes: Tasks 1–4 changes as a dirty working tree (nothing is committed yet — that is the repo's rule).

- [ ] **Step 1: Stop the :3000 dev server**

Run: `kill $(lsof -t -iTCP:3000 -sTCP:LISTEN) 2>/dev/null; true`
Expected: nothing listening on :3000 (ship.sh's build and verify need a free `.next` and :3123).

- [ ] **Step 2: Run the verify gate**

Run: `bash .claude/skills/verify-sydeco/verify.sh`
Then read `.verify/last-run.txt` — Expected: `RESULT  … 0 failed` covering every en/fr/id route and both API paths. A fail here blocks shipping; fix and re-run.

- [ ] **Step 3: Assert the production CSS (the two Review-Focus traps)**

Run: `grep -rl "var(--color-sy-accent)" .next/static --include=*.css | head -1`
Expected: one file (product zones can re-skin).
Run: `grep -rl ":is(.dark" .next/static --include=*.css | head -1`
Expected: one file (dark variant inert, not OS-driven).

- [ ] **Step 4: Thermo-nuclear review of the whole diff**

Load the `thermo-nuclear-code-quality-review` skill and run it over the branch diff (all working-tree changes vs `main`). Act on findings or say why not, and write the outcome to `.verify/review.md`.

- [ ] **Step 5: Confirm the PR's untracked payload with the user**

`git status` will show, besides the code: `DESIGN.md`, `PRODUCT.md`, `.impeccable/`, `docs/` (contract — ship by default), and `AGENTS.md` (modified), plus `.agents/`, `.taste-skill/`, `skills-lock.json` (tooling state — unclear). Ask the user once which of the tooling files belong in the repo; do not decide for them.

- [ ] **Step 6: Ship**

Run: `bash .claude/skills/ship-sydeco/ship.sh "feat(design): sovereign ledger foundation — tokens, fonts, primitives"`
Expected: lint/build/verify pass, branch created, PR opened. Leave the PR open — merging is the human's call. Report what was verified, cite `.verify/last-run.txt` and `.verify/review.md`.

- [ ] **Step 7: Save the trail learning**

If the session learned anything the code can't tell the next person (e.g. the plain-`@theme` pattern's real behavior in turbopack, anything that fought back), save it: `trail note --title "<decision in plain words>"` with stdin text. It ships with the commit if run before Step 6 — prefer that order when something was learned.
