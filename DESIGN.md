---
name: Sydeco
description: Sovereign cyber defense and AI for institutions. Design system "The Sovereign Ledger", v1.
colors:
  bg: "#F5F6F6"
  paper: "#FFFFFF"
  surface: "#E9EAEA"
  wash: "#DFF0F2"
  ink: "#1C1E1F"
  muted: "#484848"
  accent: "#088898"
  accent-text: "#056A75"
  accent-ink: "#000000"
  hairline: "#D9DEDE"
  control-line: "#7A8080"
  danger: "#B42318"
  inv-bg: "#1C1E1F"
  inv-surface: "#282A2B"
  inv-ink: "#F5F6F6"
  inv-muted: "#9A9C9C"
  inv-accent: "#38A898"
  accent-hover: "#1C1E1F"
  accent-hover-ink: "#FFFFFF"
  riskipso-accent: "#0050D0"
  riskipso-accent-text: "#0050D0"
  riskipso-accent-ink: "#FFFFFF"
  riskipso-accent-hover: "#003072"
  riskipso-accent-hover-ink: "#FFFFFF"
  riskipso-wash: "#E9F1FE"
  riskipso-inv-accent: "#00CCFC"
  ritapi-accent: "#324B5F"
  ritapi-accent-text: "#324B5F"
  ritapi-accent-ink: "#FFFFFF"
  ritapi-accent-hover: "#0C2436"
  ritapi-accent-hover-ink: "#FFFFFF"
  ritapi-wash: "#E6F2FC"
  ritapi-inv-accent: "#7C98AE"
  sydecloud-accent: "#308AC0"
  sydecloud-accent-text: "#1074A9"
  sydecloud-accent-ink: "#000000"
  sydecloud-accent-hover: "#1C1E1F"
  sydecloud-accent-hover-ink: "#FFFFFF"
  sydecloud-wash: "#E2F3FF"
  sydecloud-inv-accent: "#459DD4"
  minifw-accent: "#1E3A8A"
  minifw-accent-text: "#1E3A8A"
  minifw-accent-ink: "#FFFFFF"
  minifw-accent-hover: "#1C1E1F"
  minifw-accent-hover-ink: "#FFFFFF"
  minifw-wash: "#EAF0FE"
  minifw-inv-accent: "#6D93EB"
typography:
  display-close:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "128px"
    fontWeight: 500
    lineHeight: "126px"
    letterSpacing: "-3.6px"
  display:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "64px"
    fontWeight: 500
    lineHeight: "65px"
    letterSpacing: "-2.3px"
  figure:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 500
    lineHeight: "58px"
    letterSpacing: "-1.6px"
  h2:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 500
    lineHeight: "42px"
    letterSpacing: "-1.1px"
  h3:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: "30px"
    letterSpacing: "-0.7px"
  title:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "26px"
    letterSpacing: "-0.5px"
  title-s:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: "20px"
  lead:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: "30px"
  lead-s:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: "28px"
  body:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "26px"
  body-s:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  body-xs:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "19px"
  nav:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "22px"
  button:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: "20px"
    letterSpacing: "-0.2px"
  label:
    fontFamily: "Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
  mono-label:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
    letterSpacing: "0.3px"
  mono-data:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
    letterSpacing: "0.3px"
  mono-chip:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: "15px"
    letterSpacing: "0.2px"
  mono-caps:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: "15px"
    letterSpacing: "0.6px"
rounded:
  control: "0px"
  chip: "2px"
  window: "8px"
  stage: "12px"
spacing:
  "4": "4px"
  "6": "6px"
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "20": "20px"
  "24": "24px"
  "32": "32px"
  "40": "40px"
  "48": "48px"
  "64": "64px"
  "96": "96px"
  "120": "120px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "12px 24px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.accent-hover-ink}"
  button-link:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    padding: "12px 0"
    height: "44px"
  chip-pass:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    typography: "{typography.mono-chip}"
    rounded: "{rounded.chip}"
    padding: "4px 8px"
  chip-tls:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.accent-text}"
    typography: "{typography.mono-chip}"
    rounded: "{rounded.chip}"
    padding: "4px 8px"
  chip-blocked:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.mono-chip}"
    rounded: "{rounded.chip}"
    padding: "4px 8px"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "44px"
  nav-bar:
    backgroundColor: "{colors.bg}"
    typography: "{typography.nav}"
    padding: "0 120px"
    height: "80px"
  ledger-row:
    typography: "{typography.title}"
    height: "88px"
  tile-sector:
    typography: "{typography.h3}"
    padding: "24px 0 40px"
    width: "588px"
  card-event:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "20px"
    width: "300px"
  console-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.mono-data}"
    padding: "0 20px"
    height: "44px"
  console-row-flagged:
    backgroundColor: "{colors.wash}"
  stat-figure:
    backgroundColor: "{colors.inv-bg}"
    textColor: "{colors.inv-accent}"
    typography: "{typography.figure}"
    padding: "0 0 0 32px"
    width: "282px"
  logo-horizontal:
    height: "32px"
    width: "132px"
  logo-mark:
    height: "32px"
    width: "44px"
  logo-stacked:
    height: "160px"
    width: "156px"
  product-plate:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.control}"
    size: "96px"
---

# Design System: Sydeco

Source of truth: Figma file `website-sydeco` (key `udllRQs3OotAJlx6ylKxOp`), page **Design System**. It holds the `Sydeco Core` variables (19 house colors, 35 product colors under `product/*`, 13 spacing steps, 4 radii), 19 text styles, 3 effect styles (`Shadow/Window`, `Shadow/Card`, `Focus/Ring`) and the components below. The page **Homepage v2 — Desktop 1440** holds the homepage composition (section 1) and the inner pages (section 2, 2026-11-24: landing, about, products catalog, product detail template, services, AI doctrine, blog, legal template, demo request — desktop 1440). This file mirrors the Figma system for code, and its frontmatter tokens are normative.

Status, 2026-11-25: the foundation is in code and normative — `src/app/[locale]/globals.css` carries the full token layer (colors, type scale, radii, product zones), Instrument Sans and DM Mono load through next/font, and `ui/{button,input,badge,card}` follow this system. The page components still carry legacy stock-shadcn overrides (`rounded-full`, blue classes, `dark:` utilities); they are the remaining work, and this system replaces them.

## Overview

**Creative North Star: "The Sovereign Ledger"**

Sydeco sells defense and AI to institutions that keep their own records: ministries, banks, hospitals, schools, law firms. The site should read like one of those records, kept in-house and accountable line by line. Products are entries in a ledger, figures carry the name of the datasheet they come from, and threats get verdicts. The page is a ruled sheet of cool paper written in one charcoal ink. One teal marks what you can act on or what was measured.

Density is calm. Desktop shows one section per screen with wide margins, and hairlines do the separating that boxes and shadows do on other sites. Character comes from precision rather than decoration: tight display tracking, mono for every fact, square controls. The only depth on a page is depicted product software (the console and its event card) resting on the lit teal stage in the hero.

Rejected: stat-card SaaS templates, icon-card feature grids, gradient text, glass, violet, and the current site's gray-and-blue shadcn look.

**Key Characteristics:**
- One light ground (`bg`), one ink, one teal; a single dark band per page. A product's own page swaps in that product's accent.
- Instrument Sans for words, DM Mono for every number, spec, price, address and verdict.
- Lists are hairline-ruled rows, peers are ruled tiles; nothing is boxed for the sake of it.
- Square controls; radius only where the page depicts software.
- Flat page; shadows only on depicted product objects.

## Colors

A near-neutral cool paper and charcoal palette with one deep teal, taken from the logo.

### Primary
- **Sydeco Teal** (accent): the brand teal from the logo. Fills the primary button, colors arrows, focus rings and figures. As text it only appears at 18px and up (3.9:1 on `bg`).
- **Deep Teal Text** (accent-text): the teal for small text on light grounds, used for links, edition labels, TLS chips and `.example` addresses (5.8:1 on `bg`).
- **Black Label** (accent-ink): the label on teal fills (5.0:1). White on teal is not allowed.
- **Teal Wash** (wash): the tint for flagged console rows, TLS chips, the hero stage and row hover.

### Neutral
- **Cool Paper** (bg): the page ground behind every light section.
- **White Sheet** (paper): raised or entered surfaces: the console window, the event card, input fields.
- **Ledger Grey** (surface): recessed panels such as the console titlebar, PASS chips and the how-to box.
- **Charcoal Ink** (ink): primary text (15.5:1), BLOCKED chips, the primary button's hover fill.
- **Logo Charcoal** (muted): secondary text, leads, inactive nav (8.5:1).
- **Hairline Grey** (hairline): 1px rules between rows, above tiles, under the header and above the footer. Decorative only (1.3:1).
- **Control Grey** (control-line): input and control borders (4.0:1 on `paper`, meets the 3:1 UI minimum).
- **Validation Red** (danger): form errors only, for the border and message (6.1:1).

### Dark band
- **Band Charcoal** (inv-bg) and **Band Rule** (inv-surface): the one dark section's ground and its column rules.
- **Band Paper** (inv-ink) and **Band Grey** (inv-muted): text and sources on the band (15.5:1 and 6.1:1).
- **Mid Teal** (inv-accent): the logo's lighter teal, for figures and focus on the band (5.8:1).

### Hover
- **Hover Step** (accent-hover, accent-hover-ink): the primary button's hover fill and label. On house pages these are ink with a paper label; product pages swap them.

### Product accents
On its own page, each product swaps in one accent sampled from its logo. These tokens replace `accent`, `accent-text`, `accent-ink`, `accent-hover`, `accent-hover-ink`, `wash` and `inv-accent` of the same role. Every pair passes WCAG AA.
- **Archangel:** its line-art logo has no hue, so it keeps the house teal (`product/archangel/*` aliases the house tokens).
- **RISKIPSO Blue** (riskipso-accent): the logo's mid-gradient blue, with a white label (6.9:1). Hover drops to the logo navy (riskipso-accent-hover), and the dark band uses the logo cyan (riskipso-inv-accent).
- **RitAPI Navy** (ritapi-accent): the logo navy lifted to a usable lightness, because the logo's own navy sits too close to ink to tell apart. It takes a white label (9.1:1). Hover drops back to the logo navy (ritapi-accent-hover).
- **MiniFW Navy** (minifw-accent): the navy of the MiniFW-AI app-icon tile, used as-is with a white label (10.4:1). The mark itself is black. Hover steps to ink, and the dark band uses a lighter blue (minifw-inv-accent, 5.6:1).
- **Sydecloud Blue** (sydecloud-accent): the wordmark blue used as-is, with a black label (5.5:1). Small text uses a darker blue (sydecloud-accent-text, 4.7:1).

**The One Teal Rule.** On house pages, teal is the only hue. It marks what you can act on or what was measured. If a teal element is neither clickable nor a measured value, make it ink.

**The Product Zone Rule.** A product accent lives only on that product's own page, below the header and above the footer. The header, footer, homepage and every house page stay teal, and one page never carries two product accents. The blues above are the only blues allowed anywhere.

**The Ink Verdict Rule.** Severity is shown in ink, never red. A blocked threat is an ink chip with paper text. `danger` exists only for form validation.

**The Single Band Rule.** One dark band per page, built only from `inv-*` tokens. There is no dark theme and no `.dark` variant.

## Typography

**Display Font:** Instrument Sans (with ui-sans-serif, system-ui)
**Body Font:** Instrument Sans
**Label/Mono Font:** DM Mono (with ui-monospace)

**Character:** A neutral grotesk set tight and medium-weight at display sizes, paired with a mono that turns every fact into a reading off an instrument.

### Hierarchy
- **Display Close** (500, 128/126, −3.6px): the close-word, with the brand name set huge above the final call to action. Once per page.
- **Display** (500, 64/65, −2.3px): page h1. At most 3 lines and 48 characters.
- **Figure** (500, 56/58, −1.6px): datasheet figures in the dark band, in Mid Teal.
- **H2** (500, 40/42, −1.1px): section heading, top-left of its screen.
- **H3** (600, 24/30, −0.7px): tile titles.
- **Title** (600, 20/26, −0.5px): ledger row names. **Title S** (500, 15/20): card titles.
- **Lead** (400, 20/30): hero lead and close line, muted, at most 2 lines. **Lead S** (400, 18/28): one-sentence section lead under an H2.
- **Body** (400, 16/26): long-form prose (blog, AI doctrine, legal), max 68ch. **Body S** (400, 14/20): descriptions, role lines, footer links. **Body XS** (400, 13/19): card body.
- **Nav** (400, 15/22), **Button** (500, 15/20, −0.2px), **Label** (500, 14/20) for form labels.
- **Mono Label** (500, 12/16, +0.3px, uppercase): console titles, prices, figure captions, proof line, locale switch.
- **Mono Data** (400, 12/16, +0.3px): IPs, specs and legal lines, in datasheet casing (`10 Gbps`, `<1 ms`).
- **Mono Chip** (500, 11/15, +0.2px, uppercase): verdict chips and console column heads.
- **Mono Caps** (500, 11/15, +0.6px, uppercase): footer column heads, edition labels, figure sources.

Uppercase is a property of the mono label styles (`text-transform: uppercase`), never typed into the copy.

**The Mono Fact Rule.** Every number, spec, price, address, verdict and legal line is set in DM Mono. Prose never is.

**The Sentence Case Rule.** Headings, buttons and nav are in sentence case. Only the mono label styles are uppercase.

**The No Kicker Rule.** No eyebrow labels above headings and no section numbers. Mono Caps is metadata that sits below or beside content, never a kicker above an H2.

## Layout

Desktop is drawn at 1440 × 900. The content wrap runs from 120 to 1320 (1200 wide), on 12 columns of 78px with 24px gutters. A half is 6 columns (588) and starts at x732, which is where the hero collage starts. A quarter is 3 columns (282), starting at 120, 426, 732 and 1038. Spacing comes from the 4px scale in the frontmatter, and a token's Tailwind step is px ÷ 4 (`spacing.16` is `p-4`).

Vertical rhythm inside a screen:
- Header 80; header to hero h1 40; h1 to lead 24; lead to buttons 40; buttons to proof line 24.
- Screen top to H2 96; H2 to lead 16; lead to content 32.
- Tile: rule to title 24, title to description 12, description to edition label 32, bottom 40.
- Ledger rows 88 tall; title to role 6; spec to arrow 20.
- Footer: rule to column heads 40, head to first link 16, links 12 apart.

Compositions in use: collage hero (text in the left half, a product console on the lit stage in the right half, window cut by the frame edge, event card over its lower-left corner), ledger rows, two-across ruled tiles, dark-band figures in four ruled columns, close-word, and four footer columns.

Responsive (provisional, not drawn in Figma yet): the side margin is 120 at 1440 and above, 64 from 1024 to 1439, 40 from 768 to 1023, and 20 below 768. Display scales to 40/42 on phones, H2 to 30/34, and Display Close to 64/62. Ledger rows put the spec block under the name below 768. Tiles go to one column, and figures go 2 × 2 below 1024 and 1 × 4 below 768. The one-section-per-screen rhythm applies from 1024 up.

**The One Screen Rule.** On desktop each section owns one 900px screen. Its H2 sits 96px from the top, and the next section never peeks in.

**The Two Compositions Rule.** No two consecutive sections share a composition. A ledger is followed by tiles, a band or a collage, never by another ledger.

## Elevation & Depth

The page is flat. Depth comes from the ground (paper over cool paper, the teal stage) and from hairlines, not from shadow. Shadows only appear on depicted product objects resting on the hero stage, and both use a cool charcoal (`rgba(18, 23, 26, a)`) with real offset and blur.

### Shadow Vocabulary
- **Window** (`box-shadow: 0 14px 32px rgba(18, 23, 26, 0.20)`): the depicted console window.
- **Card** (`box-shadow: 0 8px 20px rgba(18, 23, 26, 0.14)`): the event card laid over the console.
- **Focus ring** (`outline: 2px solid var(--accent); outline-offset: 2px`): every button and link. Inputs use their 2px teal border instead. On the dark band, use `inv-accent`.

**The Flat Ledger Rule.** Controls, rows, tiles and sections never cast shadows. If something needs separating, give it a hairline or space.

## Shapes

Controls are square. Buttons, inputs, tiles, rows and cards use `rounded.control` (0). Radius is only used to depict software: chips get 2px, the console window 8px, and the teal stage behind it 12px. Rules are 1px. The system's only icon is a right arrow (18px glyph in a 24px box, teal). The logo is a fixed asset with its own curves and gradient (see Logo under Components). It is exempt from these shape rules, and nothing else may borrow its forms.

**The Sharp Control Rule.** Anything you click, type into or read as a record has square corners. A rounded control means the work is drifting back to the old site.

## Components

All of these exist as Figma components on the Design System page. Instance them; don't redraw them.

### Logo
- **Asset:** `public/logo-sydeco.png` (512 × 512 PNG). It is the swoosh mark, two circles joined by a teal-gradient S, stacked over the rounded "Sydeco" wordmark in `#404041`. `public/logo sydeco.png` is a byte-identical duplicate. There is no vector master in the repo.
- **Lockups** (Figma sheet 01):
  - **Stacked:** the master as-is. For the cover, social, print and documents. Min 64px tall.
  - **Horizontal:** derived on the sheet: mark 32px tall, wordmark cap height half the mark, a 10px gap, caps centred on the mark. Use it in the header. Min 24px tall.
  - **Mark:** the mark alone, for the favicon, app icon, and places where the name is already present. Min 16px tall.
- **Clear space:** half the mark's height on every side (16px at header size).
- **Grounds:** `bg` or `paper` only. Never on teal, the hero stage, photos or the dark band, because no reversed version exists.
- **In code:** the current header renders the stacked PNG 40px tall, which shrinks the wordmark to about 10px. Use the horizontal lockup at 32px instead (export it from Figma at 2× and 3× into `/public`), with `alt="Sydeco"`. Ask for an SVG master before using it above 256px or in print.

### Product brands
Figma sheet 07 holds these, and the section "Product page template · one layout, four accents" shows them built.
- **Plate:** every product logo file ships on a white background, so it always sits on a paper plate (`product-plate`) with a hairline edge. Symbol logos get a square plate; the Sydecloud wordmark gets a 3:1 plate. Minimum sizes are 40px for RISKIPSO, RitAPI, Sydecloud and MiniFW-AI. Archangel needs 160px, because its thin line art fades out below that. Sources: `public/products/Archangel.png`, `riskipso-logo.png`, `RitAPI.png`, `SydeCloud.png`. MiniFW-AI exists only as vectors in Figma (a black mark, plus a 32px navy app-icon tile for favicons); export it to `public/products/` before using it in code.
- **Lockup:** the plate (56px), the product name in Title, and "by Sydeco" in Mono Caps. Sydecloud's wordmark carries the name, so it takes the endorsement alone. Archangel's lockup is name-only until a solid small mark exists.
- **Product page:** the house header and footer, then the lockup, a Display h1 and a Lead taken from `src/data/products.ts`. Below them come the primary button and a "See specifications" link in the product accent, the spec line in Mono Label, and the price. A product that is still in preparation shows a status chip instead of a price, and its call to action is "Contact sales". A product priced "Contact Sales" (MiniFW-AI) shows no price and uses the same call to action. The right half is a stage in the product wash, with the plate at about 280px and a paper datasheet card carrying Card shadow.
- **In code:** wrap only the product page's main content in a zone (for example `<main data-product="riskipso">`) that redefines `--color-sy-accent`, `--color-sy-accent-text`, `--color-sy-accent-ink`, `--color-sy-accent-hover`, `--color-sy-accent-hover-ink`, `--color-sy-wash` and `--color-sy-inv-accent` with that product's tokens. Two conditions make that re-skin work:
  - Declare the `sy-` colors in a plain `@theme` block. `globals.css` currently uses `@theme inline`, which bakes values into the utilities.
  - Declare the shadcn slot mapping (`--primary: var(--color-sy-accent)` and the rest) on `:root, [data-product]`, not on `:root` alone. A custom property resolves where it is declared, so a `:root`-only mapping keeps `bg-primary` teal inside the zone.

**The Plate Rule.** Product logos always sit on a paper plate with a hairline edge. They never go straight on cool paper, wash, a photo or the dark band, and they are never recoloured.

**The Endorsement Rule.** Every product lockup carries "by Sydeco" in Mono Caps.

**The Neutral Logo Rule.** A product whose logo has no hue keeps its own plate and uses the house teal; that is Archangel. A product with no logo at all uses the Sydeco plate and the house teal; that covers Legal Doc Verifier, Deep Learning Machine and All In One.

**The Typographic House Rule.** House lists (the homepage ledger, footer, menus) name products in type only. Plates appear on product pages, in lockups and in decks, never as row icons.

### Buttons
- **Shape:** square (0), 44px tall.
- **Primary:** Sydeco Teal fill, Black Label text in the button style, padding 12/24. One per screen, usually "Request a demo".
- **Hover / Focus:** hover steps the fill to the Hover Step (ink with paper text on house pages, the product's own hover on a product page), 120ms ease-out; press nudges down 1px; focus-visible shows the 2px teal ring with a 2px offset.
- **Link:** ink label plus a teal arrow, the same 44px hit area, no fill. Hover underlines the label and nudges the arrow 2px right.

### Chips
- **Style:** Mono Chip, 2px radius, padding 4/8.
- **Verdicts:** PASS on Ledger Grey with Logo Charcoal; TLS on Teal Wash with Deep Teal Text; BLOCKED on Charcoal Ink with paper. Chips are output, not filters, so there is no selected state.

### Cards / Containers
- **Ledger Row:** 88px, hairline below, name and role on the left, spec (Mono Data) and price (Mono Label) right-aligned, then the arrow. The whole row is the link. Hover fills Teal Wash and nudges the arrow.
- **Sector Tile:** 588 wide (6 columns, half the wrap), hairline on top, no box. H3 with the arrow right, one Body S line, then the edition label in Mono Caps teal.
- **Event Card:** paper, square, Card shadow, padding 20, 300 wide. Only used over a depicted product. Lifts 2px on hover, with the shadow unchanged.
- **Console Window:** paper, `rounded.window`, Window shadow, Ledger Grey titlebar in Mono Label. Rows are 44px Mono Data lines with a verdict chip; flagged rows take Teal Wash.
- **Hero Stage:** the lit ground behind the console, `rounded.stage`, filling the right half and bleeding 40px past the wrap. Its light comes from a linear wash (`#EDF4F5` to `#D2E7E9`) and a white radial glow (85% to 0) where the light falls. It is ruled like ledger paper with 1px lines (`#C2DBDD` at 55%) every 24px. These are art values that belong to the stage and are not tokens for anything else.

### Inputs / Fields
- **Style:** label (Label style) above; field on paper, 1px Control Grey border, square, 44px, 16px Body text so phones don't zoom, padding 0/12.
- **Focus:** the border goes to 2px Sydeco Teal.
- **Error:** the border goes to 2px Validation Red, with a Body XS message in red below that says how to fix it ("Enter a full work email, like name@agency.example."). Placeholders are never used as labels.

### Navigation
- **Header:** 80px on `bg` with a hairline below. The horizontal logo (32px) on the left, four destinations centered (Nav style, current page in ink, the rest muted, 40 apart), and the locale switch plus the primary button on the right. No sticky glass, no shadow, no blur.
- **Locale switch:** Mono Label `EN · FR · ID`, current locale in ink, middle-dot separators in both header and footer.
- **Footer:** hairline, horizontal colophon bar (horizontal logo, Mono Caps identity tag, and square "Return to top" control on the Lenis clock), four hairline-ruled Footer Columns of 3 grid columns each (Mono Caps head + entry count, Body S links with teal rule draw + right-arrow hover feedback, deployment specs under Contact), hairline, then the legal line in Mono Data with the locale switch on the right.
- **Mobile:** provisional. Logo and a square menu button; the menu opens as a full-height `bg` sheet with the same list, ruled by hairlines.

### Stat Figure (signature)
A datasheet number on the dark band: Figure in Mid Teal, the caption in Mono Label (Band Paper), and a source line in Mono Caps (Band Grey) naming the product it comes from. Each figure is 3 grid columns (282) wide. Columns are divided by Band Rule lines with the text 32px in.

### Close-word (signature)
"SYDECO" in Display Close, then a Lead line and the primary button. One per page, directly above the footer.

### Motion
One moment per screen, and nothing moves that isn't reporting something. The timing scale and curves are sampled from sentinelone.com's shipped CSS and stored as tokens: `dur/step` 120ms, `dur/state` 300ms, `dur/arrival` 700ms, `dur/loop` 2.5s; `ease/house` cubic-bezier(.4,0,.2,1), `ease/out` cubic-bezier(.22,1,.36,1).
- **Hero:** the console is a live instrument. In one 2.5s cycle: a flagged row's wash sweeps in from the left and its BLOCKED chip lands (t≈0.3s), a second threat alternates (t≈1.3s), the DPI label pulses once, and the event card re-runs its four lines 250ms apart at t=1.5s — hold finished first, steps arrive, hold again. The whole cycle pauses under the pointer. A cursor spotlight follows the pointer over the stage (transform-only, soft-light). The hero entrance plays once on load: text stack staggered 100ms apart, stage and window rising with `ease/out`.
- **Dark band:** figures roll once like an odometer when they enter the viewport — leftmost digit settles first, rightmost spins longest, resting on the real figures before and after.
- **States:** `dur/step` for the button's ink step, row wash and the 2px arrow nudge. The primary button presses down 1px; the event card lifts 2px.
- **Scroll transitions** (sampled from sentinelone.com, 2026-11-24, sanctioned for the homepage): sections enter once when they reach the viewport — a 30px rise with a 700ms `ease/out` fade, siblings staggered 80ms capped at 400ms, section rules drawing in `scaleX` 400ms from the left. Their exact mechanism is kept: an observer adds `.is-visible`, CSS does the rest. The hero exits with a parallax drift (stage −6%, text −3%, CSS `animation-timeline: scroll()`, transform-only, static if unsupported). Refused from the same sample: stacked-card scaling, gradient text sweeps, pinning and scroll-jacking. Script-failure safe: reveal styles are gated behind a `.js` root class; without script everything renders visible.
- **Never:** tilt, pinning or scroll-jacking; content hidden by default without script. Under `prefers-reduced-motion` the hero loop and spotlight stop and figures render at their final value; scroll entrances render open and the parallax drift is off; hover steps remain because they are feedback.
- **Reference:** `.impeccable/motion/specimen.html` is the runnable specimen of this section; the same choreography is applied as Figma Motion on the hero and band frames.

## Do's and Don'ts

### Do:
- **Do** bind every color to a token. In code, expose the frontmatter colors as Tailwind v4 `@theme` colors under a `sy-` prefix (`--color-sy-ink` gives `text-sy-ink`). shadcn already uses `accent` and `muted` for light greys in `src/components/ui`. Point shadcn's slots at the system instead: background→bg, foreground→ink, card/popover→paper, primary→accent, primary-foreground→accent-ink, secondary/muted→surface, muted-foreground→muted, accent→wash, accent-foreground→accent-text, destructive→danger, border→hairline, input→control-line, ring→accent, radius→0.
- **Do** load Instrument Sans (400/500/600) and DM Mono (400/500) through `next/font/google`, replacing Geist.
- **Do** use `accent-text` for teal text under 18px and `accent` for fills, arrows and large text.
- **Do** cite a source on every figure, in the Mono Caps line under it, from the product datasheet.
- **Do** give every button and link the 2px accent focus ring with a 2px offset: teal on house pages, the product accent inside a product zone. Inputs show focus with their 2px accent border instead. Keep hit areas at 44px.
- **Do** keep datasheet casing in Mono Data (`10 Gbps`, `<1 ms`), and let the Mono Label style uppercase prices and labels.
- **Do** use `.example` addresses in mockups and placeholders (`name@agency.example`).

### Don't:
- **Don't** use blue, violet, gradient text, glass or backdrop blur. The only blues allowed are the `riskipso-*`, `ritapi-*`, `sydecloud-*` and `minifw-*` tokens, inside their own product page. The hero stage's light is the only gradient in the system; the logo gradients belong to their assets.
- **Don't** put a product accent in the header, footer or a house page, or two product accents on one page.
- **Don't** place a product logo without its plate, recolour it, or use plates as icons in house lists.
- **Don't** retype the Sydeco wordmark, redraw or recolour the mark, or use the drawn ring from Homepage v2 (a retired stand-in). Place the logo components.
- **Don't** use `rounded-full` pills or any radius on buttons, inputs, tiles or cards.
- **Don't** build stat-card grids or icon-card feature grids; use ledger rows, ruled tiles or the dark band.
- **Don't** put white text on teal; the label on teal is Black Label. Product accents use their own `accent-ink`, which is white on RISKIPSO and RitAPI.
- **Don't** show severity in red; BLOCKED is ink. Red is for form validation only.
- **Don't** add a second dark section or a dark theme.
- **Don't** set prose, headings or buttons in mono, and don't set numbers in Instrument Sans outside the Figure style.
- **Don't** put kickers, eyebrows or section numbers above headings.
- **Don't** put shadows on controls, rows, tiles or sections.
- **Don't** put captions under images or phone numbers in a real format in mockups.

## Concept Card & Motion Engine (Awwwards Architecture)

- **Idea:** Sydeco's site is an institutional security ledger where every product is a line item, every figure cites its datasheet, and the live Archangel instrument inspects network flows on a single calibrated clock.
- **Metaphor:** An in-house sovereign ledger and telemetry register, written on cool paper in charcoal ink and ruled with 1px hairlines.
- **Signature:** Live Archangel Threat Monitor (GSAP-driven inspection sweep, non-blanking verdict lock, EventCard readout, and pointer stage spotlight) paired with a ledger-sheet route curtain (`#curtain`) and odometer datasheet band.
- **Emotion:** Authoritative, unhurried, and verifiable within the first three seconds: nothing phones home, nothing is decorative.
- **Motion verb:** Rule, register, and lock (`scaleX` hairline draws, `expo.out` vertical settle, edge-to-edge ink sheet fills on primary controls, and calibrated odometer rolls).
- **Screenshot:** Desktop hero (`1440×900`): left column Display copy, action bar, and 3-column hairline proof register aligned to the grid baseline; right column lit ruled stage (`rounded-stage`) symmetrically framing the interactive Archangel packet register and overlapping Event Card.
- **Theatre scaling:** No blocking fullscreen `#loader` on initial visit (`loaderMs: null`). Enterprise buyers orient immediately under 1s LCP while `data-intro` choreography plays on arrival. Continuous motion lives in the live console instrument (`idleMotion: true`) and the `#curtain` route transitions between pages.
- **One-clock engine:** `src/engine/` drives Lenis smooth scroll, GSAP `SplitText` (`data-split`), block/rule reveals (`data-reveal`, `data-rule`, `.sy-rule`), scroll parallax (`data-parallax`), header scroll-register hairline (`[data-scroll-rule]`), dark-band odometers (`[data-odometer]`), the Archangel console cycle, and a persistent OGL WebGL Cool Paper ledger field (`#gl`, `src/engine/gl/`, `src/motion/ledger-bg-shader.ts`) on `gsap.ticker`, reverting cleanly on every route navigation via `src/engine/next.tsx` and disabling GL cleanly under `prefers-reduced-motion` or Save-Data.
- **Genericness check:** Rejected floating 3D blobs, generic card grids, color-only nav/button hovers, and blocking 2.5s loaders; replaced button and nav hovers with ledger-sheet ink wipes and hairline rule draws in the concept's own verb.
