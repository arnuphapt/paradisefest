---
name: paradisefest
description: An open white ruled-notebook journal where every gift is a collaged keepsake of cut-outs, torn paper and tape.
colors:
  tomato: "#e0452b"
  tomato-deep: "#c93a22"
  tomato-ink: "#b3301a"
  cobalt: "#2747c9"
  pea: "#a9c23f"
  pea-tint: "#e6efbd"
  bubblegum: "#f5a3c7"
  bubblegum-tint: "#fbd9e8"
  sunflower: "#f6d33c"
  sun-tint: "#fbefa6"
  ink: "#1d1a17"
  paper: "#fdfdfb"
  muted: "#5b5249"
  ruled-blue: "#b9c6ea"
typography:
  display:
    fontFamily: "Sriracha, Anuphan, sans-serif"
    fontSize: "clamp(2.1rem, 3.9vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
  headline:
    fontFamily: "Sriracha, Anuphan, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 400
    lineHeight: 1.4
  title:
    fontFamily: "Sriracha, Anuphan, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Anuphan, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Anuphan, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.65
rounded:
  control: "8px"
  scrap: "6px"
  sticker: "1.2em 1.5em 1.1em 1.6em"
spacing:
  page-gutter: "clamp(16px, 3vw, 48px)"
  gutter-gap: "clamp(48px, 6vw, 96px)"
  rule-step: "34px"
  card-padding: "30px 28px 40px 54px"
components:
  button-primary:
    backgroundColor: "{colors.tomato-deep}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sticker}"
    padding: "0.4em 1.3em"
    typography: "{typography.title}"
  button-secondary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sticker}"
    padding: "0.4em 1.3em"
  button-ghost:
    backgroundColor: "{colors.bubblegum}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sticker}"
    padding: "0.4em 1.3em"
  button-highlight:
    backgroundColor: "{colors.sunflower}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sticker}"
    padding: "0.4em 1.3em"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 14px"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.scrap}"
    padding: "30px 28px 40px 54px"
  keepsake-label:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.scrap}"
    padding: "18px 22px 28px"
  stamp-live:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.tomato-ink}"
    rounded: "{rounded.scrap}"
    padding: "0 12px 1px"
  stamp-soon:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.tomato-ink}"
    rounded: "{rounded.scrap}"
    padding: "0 12px 1px"
  tab:
    backgroundColor: "{colors.pea}"
    textColor: "{colors.ink}"
    rounded: "12px 12px 3px 3px"
    padding: "8px 22px 6px"
  toast:
    backgroundColor: "{colors.sun-tint}"
    textColor: "{colors.ink}"
    padding: "24px 18px 18px"
---

# Design System: paradisefest

## Overview

**Creative North Star: "The Open Journal"**

The site is an open white ruled-notebook spread, two pages with a centre gutter. Every gift is a keepsake collaged onto it: a polaroid with photo corners, a boxed present, a heart-sealed envelope, stacked index cards on a torn red scrap. Pieces overlap, tilt and break out of any grid. Washi tape holds them down, rubber stamps say what state they are in, and a few ink doodles and highlighter swipes sit in the margins.

The ground is white. Colour arrives only as torn construction paper, real cut-out objects and tape; it never floods the page. All reading happens on white paper, either the notebook page itself or a torn paper label. Motion is small and physical: pieces are pasted down once, then lift when touched.

**Key Characteristics:**
- White ruled paper (`app/globals.css:75`), a gutter shadow in the centre of two-page layouts, and punched binding dots down the left edge on mobile.
- Real raster keepsakes from `public/scrapbook/` (see Assets), served through `next/image`, collaged with CSS `rotate`, negative margins and grid overlap, never a uniform tile grid.
- Sriracha marker-hand display over Anuphan body; Thai line-height stays generous (1.4 to 1.9).
- Torn edges come from SVG `mask-image` or from the torn construction-paper rasters, never from many-vertex clip-path.
- Every keepsake tilts at rest, then straightens, lifts and deepens its shadow on hover and keyboard focus.

## Colors

Construction-paper brights on a white page; paper white and ink carry all the reading.

### Primary
- **Tomato** (`#e0452b`): the torn red scrap behind the live xmas keepsake, the wordmark underline. It does not carry text.
- **Tomato Deep** (`#c93a22`): fill of the primary sticker (create-link button). Paper text on it is 4.9:1.
- **Tomato Ink** (`#b3301a`): the only tomato used as text and stamp colour (both stamps, "from" line, ready status, wavy link underline), 6.3:1 on paper.

### Secondary
- **Cobalt** (`#2747c9`): secondary sticker, the plaid hero scrap. Paper on cobalt is 7.1:1.
- **Pea** (`#a9c23f`): the Christmas ticket scrap, first index tab, green sticker. **Pea Tint** (`#e6efbd`) is the ticked-question highlighter swipe.

### Tertiary
- **Bubblegum** (`#f5a3c7`): ghost sticker, the "coming soon" detail swipes, nav and heading highlighter swipes. **Bubblegum Tint** (`#fbd9e8`) is the soft accent alias.
- **Sunflower** (`#f6d33c`): highlighter under key words, the ready CTA sticker, third index tab. **Sun Tint** (`#fbefa6`): sticky notes and toasts.

### Neutral
- **Paper** (`#fdfdfb`): the page and every label, card and dialog. Ruled lines are `#6f8bd633` on the page and **Ruled Blue** (`#b9c6ea`) inside cards.
- **Ink** (`#1d1a17`): all body text, doodle strokes, the focus ring.
- **Muted** (`#5b5249`): secondary copy on paper, 7.2:1.

### Named Rules
**The White Ground Rule.** The page is paper. Saturated colour is limited to scraps, cut-outs, tape and stickers, each smaller than the paper around it.

**The Paper Carries Text Rule.** Body copy sits on `paper` or `sun-tint`. If a sentence would land on a scrap, it gets a label or an index card first.

**The One Ink Rule.** Doodle strokes, outlines and the focus ring are all `ink`.

## Typography

**Display Font:** Sriracha (weight 400 only, Thai and Latin, `app/layout.tsx:12`), fallback Anuphan then sans-serif
**Body Font:** Anuphan (Thai and Latin), sans-serif

**OG Image Font:** Chakra Petch (bundled TTF in `assets/fonts`, used only in `app/g/[slug]/opengraph-image.tsx` because the image renderer cannot read the woff2 that `next/font` serves). Replace it with a Sriracha TTF when one is added; do not use it on the site.

**Character:** Sriracha is a Thai marker hand for anything written into the journal: headlines, stickers, stamps, tab names, nav links, card questions. Anuphan stays quiet and legible for every paragraph, label and field.

### Hierarchy
- **Display** (400, `clamp(2.1rem, 3.9vw, 3.5rem)`, 1.4): the home headline on its torn strip; the create heading uses the same scale.
- **Headline** (400, 1.7 to 2.7rem, 1.3 to 1.5): keepsake titles, section titles.
- **Title** (400, 1.1 to 1.45rem, 1.6): stickers, tabs, workspace headings, nav links.
- **Body** (400, 0.92 to 1.05rem, 1.7 to 1.9): paragraphs, capped near 65 to 68ch.
- **Label** (600 to 700, 0.875 to 0.95rem, 1.65): field labels, status lines. No uppercase, no tracking.

### Named Rules
**The No Faux Bold Rule.** Sriracha has one weight; `font-synthesis-weight: none` stops browsers from smearing it. Hierarchy comes from size.

**The Thai Air Rule.** Display line-height never drops below 1.3 and body stays 1.7 or more so tone marks clear the line above.

## Layout

Home is a vertical stack of album pages on a mat (`--mat`, linen grain). Container `min(1400px, 100%)`, pages 14px radius with a 2px dashed stitch inset 10px, ~22px of mat between them, slim cream header bar above. Page 1: hero collage of three torn scraps with a torn cream card holding the h1, a dashed underline, the sub-line and a primary sticker to `#activities`. Page 2: `<section id="activities">` with the catalogue as mounted photos. Page 3: the FAQ as a ruled journaling sheet. The footer sits on the mat. Layout lives in `app/home.css`; the old two-page spread (`body:has([data-spread])` gutter) remains only on the create pages. `/create/xmas` puts the heading, steps and a taped preview on the left page and the torn ruled settings sheet with index tabs on the right.

The catalogue is order-driven, with no per-type CSS: entries 1-2 are large mounts (about a third of the width each), entries 3-4 are compact horizontal cards stacked in the right third, and entries 5 and up flow into an `auto-fill, minmax(220px, 1fr)` grid of small mounts with alternating tilt and mounting (corners or washi). Photos are `public/scrapbook/gifts/<type>.png`, zoomed inside the mount (`photos` map in `app/page.tsx`) so the subject fills the frame.

700-999px: catalogue in 2 columns, help page stacked. Below 700px: pages 8px from the edge, hero card full width, catalogue entry 1 full width and everything after it in 2 columns, FAQ and tag stacked; the nav keeps three compact links under the wordmark. No horizontal overflow at 390 or 1440 (`overflow-x: clip` as a backstop).

## Elevation & Depth

Depth is physical: paper lying on paper. Every shadow has an offset and a soft blur; there are no hard block shadows or coloured halos.

### Shadow Vocabulary
- **Scrap** (`0 1px 1px #1d1a1730, 0 6px 12px -3px #1d1a1730, 0 16px 26px -12px #1d1a1738`): resting paper, FAQ sheet, sticky note.
- **Lift** (`0 2px 2px #1d1a1738, 0 18px 24px -6px #1d1a1745, 0 34px 44px -16px #1d1a1755`): hovered interactive paper.
- **Drop / Drop-lift** (`filter: drop-shadow` pairs): a whole keepsake, cut-outs included, casts one shadow that follows its alpha. Deepens on hover and focus.
- **Dialog** (`0 2px 2px #1d1a1740, 0 30px 60px -12px #1d1a1788`) above a `#1d1a17a6` backdrop.

### Named Rules
**The Tape Holds Rule.** On hover and focus the keepsake rotates to 0 and rises 8px; its shadow deepens from Drop to Drop-lift.

## Shapes

Hand-cut, not machined. Scraps use irregular radii such as `4px 10px 5px 9px`; stickers use an organic `1.2em 1.5em 1.1em 1.6em / 1.5em 1.1em 1.6em 1.2em` outline with a 3px paper border. Torn edges are SVG masks tiled at 200px by 12px (or the torn rasters). Stamps are 3px bordered boxes under a worn-ink mask. Photo corners are 34px black triangles. Binding holes are a repeating radial-gradient column. Highlighter swipes are bottom-weighted linear-gradient bands behind a word, never gradient text.

## Components

### Buttons
Die-cut stickers (`components/ui/button.tsx`, `.sticker`). Primary Tomato Deep with paper text; secondary Cobalt; ghost Bubblegum with ink; highlight Sunflower with ink (the live-gift CTA); also blue and pea modifiers for catalogue links. Slight rotation, 44px minimum height; hover flattens, rises and scales 1.04; active presses 1px; disabled is 55% opacity and desaturated; focus is a 3px ink outline.

### Cards / Containers
`components/ui/card.tsx` is a torn ruled sheet: an outer wrapper carries the drop shadow, an inner `.scrap-card-paper` carries the ruled paper, binding holes on the left and the torn-bottom mask. The creator preview and reveal stage are a white ruled paper laid over two torn scraps (blue and red) with tape, a paperclip and a pressed flower.

### Inputs / Fields
Rounded 2px `#7f95d6` boxes on white, Anuphan 1rem, 3px ink focus outline plus a pale highlight fill, Muted placeholder, read-only fill `#eef1fb`. Every field keeps a real `<label htmlFor>`.

### Tabs
Coloured index tabs (pea, bubblegum, sunflower) with rounded top corners; the selected tab is saturated, taller and wavy-underlined, above a panel with a soft top rule. `role="tab"`, arrow, Home and End keys unchanged.

### Dialog
A native `<dialog>` as a taped ruled sheet, one pink and one blue CSS tape at the top corners, -0.5deg tilt and a pasted-in entrance. Content scrolls in `.sheet-dialog-body`.

### Toast
A sticky note (`sun-tint` default; pale pea, amber and tomato for ok, warn and error via `data-tone`), a translucent tape strip and alternating tilt.

### Keepsake (signature)
`app/page.tsx` and `.mount`. A `<Link>` holds the focus ring and the whole mount: a torn scrap (`scrapFor(type)`), a white-bordered photo with corners or a washi strip (paperclip on the first), and a stitched caption label overlapping the photo's bottom edge with title, one-line detail, ready or coming-soon stamp, live count and the action sticker. Coming-soon photos are desaturated. A type without a photo falls back to `GiftVisual`. One entrance plays once on first paint: the album pages slide up in order.

### Tape
`components/tape.tsx`: raster washi tape through `next/image`, `opacity: .86` and `mix-blend-mode: multiply` so pink and yellow stay translucent. Positioned with `.tape-tl`, `.tape-tr`, `.tape-tc`.

### Navigation
A Sriracha wordmark with a hand-drawn red underline swipe, tilted -1.5deg; nav links are Sriracha with a pink and a yellow marker swipe beneath, 44px tall. Footer is a dashed ink rule with the wordmark.

### Motion
Exponential ease-out `cubic-bezier(0.16, 1, 0.3, 1)`. The paste entrance (`@keyframes paste`) drops in from above with a little extra tilt. Under `prefers-reduced-motion` all animation and transition is disabled; the lifted state still applies instantly.

### Browser surfaces
Selection is cobalt with paper text; caret is Tomato Ink; scrollbar is a warm grey on paper; focus rings are 3px ink.

## Assets

Codex-generated rasters in `public/scrapbook/`, shipped via `next/image` with `alt=""` (decorative): krathong-photo (polaroid), krathong, gift-box, dried-flowers-a and b, daisy, paperclip, scrap-red, scrap-blue, scrap-green, scrap-pink, tape-blue, tape-yellow, tape-pink. Unused: krathong.png, paper-torn-white.png. Every file is 1 to 3 MB at source; `next/image` serves resized WebP.

## Do's and Don'ts

### Do:
- **Do** keep all six `/create/<type>` destinations reachable from the home catalogue, plus the live gift counts.
- **Do** stamp krathong and xmas as ready ("พร้อมให้เล่น") and every other gift "coming soon" with the status line "กำลังเตรียมให้ใช้งาน".
- **Do** keep every paragraph on `paper` or `sun-tint` at 4.5:1 or better.
- **Do** keep native semantics: `<dialog>` with `showModal`, `<details>` / `<summary>` for FAQ, `role="tablist"` with arrow / Home / End, labelled inputs, and a visible 3px ink focus ring.
- **Do** make decorative images `alt=""` and size them with correct `sizes`.
- **Do** let a 7th catalogue entry flow in with no layout edits.

### Don't:
- **Don't** colour the page ground, or let a kraft, cork or pegboard look back in, except under the seasonal xmas theme.
- **Don't** lay the catalogue out as a uniform grid of identical tiles.
- **Don't** use hard zero-blur offset shadows, gradient text, eyebrow labels above headings, emoji or unicode as icons, or many-vertex clip-path for torn edges.
- **Don't** put text on a scrap without a label or index card.
- **Don't** use bold on Sriracha, or drop Thai line-height below 1.3 for display and 1.7 for body.
- **Don't** animate under `prefers-reduced-motion`, or replay the pasting entrance beyond first paint.
- **Don't** change behaviour, data or copy to fit a layout; the stamp, sticker and margin-note strings are the only added copy.

## Seasonal theme: xmas

A per-page re-papering of the scrapbook as a vintage Christmas album, applied only to Christmas pages: `/create/xmas` and the recipient pages `/g/<slug>` of xmas gifts (globe, tree, booth). Home, `/create/krathong`, krathong recipient pages, FAQ and not-found use the base skin. Layout, composition, copy, behaviour and data are unchanged.

- **Opt-in:** a Christmas page wraps its content in `<div data-season="xmas">` (`display: contents`, so the body flex layout is untouched) and passes `season="xmas"` to seasonal components (`SeasonDecor`, `Scrap`, `Tape`). `art(name, season?)` in `lib/season.ts` returns `/scrapbook/xmas/<name>.png` when a season is given, else `/scrapbook/<name>.png`; use it for every cut-out that has a seasonal twin. Names without a twin (`krathong-photo`) stay literal. There is no global switch; a page that passes nothing renders the base skin.
- **CSS:** all rules live in `app/season-xmas.css`, imported from `app/globals.css`, scoped under `[data-season="xmas"]`. Page-level rules key off the wrapper through `:has`: tokens on `html:has([data-season="xmas"])` (outranks `:root`), the album page on `body:has([data-season="xmas"])`. The `:has` argument ignores a wrapper hidden with inline `display: none` (Next keeps the previous route in the DOM on client navigation), so the skin follows the visible page.
- **Tokens:** paper `#f6efe0`, ink `#2b211c`, muted `#5e4f42`; tomato / tomato-deep / tomato-ink are cranberry (`#a3302c` / `#8e2a2a` / `#8a2622`); cobalt is forest green `#2f5a3a`; pea sage `#a9b98a`; bubblegum kraft `#d2b48c`; sun antique gold `#d9b45a`; mat `#2f4a34`.
- **Ground:** forest-green mat on `html`; `body` is the cream album page with a dashed cranberry stitch (`outline` inset 12px, 8px under 700px). Papers and stickers carry a dashed stitch line; selected tabs a tartan band; dialog tapes are gold-star and gingham.
- **Display font:** Mali (`--font-hand`) on `.editor-heading h1`, `.site-wordmark`, and the snowy-night event picker banner/tags; line-height 1.38, weight 700.
- **Decor slots** (`components/season-decor.tsx`, `<SeasonDecor slot="stage" season="xmas" />`, decorative, `pointer-events: none`, hidden below 700px): `stage` (gold photo corners on opposite corners + a star, in `.stage-paper` of the creator preview). `/create/xmas` is the snowy-night event scene (`components/activities/xmas-mode-picker.tsx`) whose three objects link to `/create/xmas/tree|booth|globe`, one creator page per mode.
- **Snow globe** (`/create/xmas/globe`, `/g/<slug>` with `mode: "globe"`): full-screen night scene on the `.xt-page` shell, three.js scene in `components/activities/snow-globe-scene.ts` (interior `public/scrapbook/xmas/globe/scene.gltf`), Thai copy, display font `--font-hand`, body font the theme sans. Colours: night `#2e2b45`, berry `#9c1b2e`, linen `#e5d6c2`. Presents are real buttons (numbered list under the globe) as well as 3D tap targets.
- **Motion:** unchanged; nothing new loops.
