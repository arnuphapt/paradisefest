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

The site is an open white ruled-notebook spread, two pages with a centre gutter. Every gift is a keepsake collaged onto it: a polaroid with photo corners, a pressed bouquet, a fan of tarot cards, a boxed present, a photo strip, stacked index cards on a torn red scrap. Pieces overlap, tilt and break out of any grid. Washi tape holds them down, rubber stamps say what state they are in, and a few ink doodles and highlighter swipes sit in the margins.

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
- **Tomato** (`#e0452b`): the torn red scrap behind the live deeptalk keepsake, the wordmark underline. It does not carry text.
- **Tomato Deep** (`#c93a22`): fill of the primary sticker (create-link button). Paper text on it is 4.9:1.
- **Tomato Ink** (`#b3301a`): the only tomato used as text and stamp colour (both stamps, "from" line, ready status, wavy link underline), 6.3:1 on paper.

### Secondary
- **Cobalt** (`#2747c9`): secondary sticker, the tarot scrap, the deeptalk card back. Paper on cobalt is 7.1:1.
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

An open spread, not a grid of equals. Wide screens (1000px and up): container `min(1400px, 100%)`, two equal pages separated by a `clamp(48px, 6vw, 96px)` gutter, with a fixed gutter shadow behind them (`body:has([data-spread])::before`). Home: the left page holds the hero strip, the deeptalk keepsake (index-card deck on a torn red scrap, paperclip, stamp, margin note) and the Christmas ticket; the right page is a 6-column collage where the krathong polaroid, bouquet, tarot fan and photo strip overlap through grid spans and negative margins. FAQ and invitation form a second spread row. `/create/deeptalk` puts the heading, steps and a taped preview on the left page and the torn ruled settings sheet with index tabs on the right.

The catalogue is order-driven: entry 1 is the feature, entry 2 the ticket, entries 3 to 6 take fixed collage slots, and any entry from the 7th on flows in as a pink-scrap card with a doodle star and alternating tilt, with no CSS change.

Below 1000px `.page-left` and `.page-right` become `display: contents`, so the keepsakes form one column that alternates left and right with slight overlap. Below 700px the hero loses its strip and the binding dots appear. No horizontal overflow at 390 or 1440 (`overflow-x: clip` as a backstop).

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
`app/page.tsx` and `.keepsake`. A `<Link>` holds the focus ring and the whole collage. Feature (deeptalk): red torn scrap, two tilted ruled index cards, paperclip, ready stamp, yellow "ลองแต่งเลย" sticker. Ticket (Christmas): green scrap with the gift box popping out and a white note. Page items: art (polaroid, bouquet, tarot, photo strip) overlapping a torn white label with a "coming soon" stamp, status line, live count and a coloured action swipe. One staggered pasting entrance plays on load.

### Tape
`components/tape.tsx`: raster washi tape through `next/image`, `opacity: .86` and `mix-blend-mode: multiply` so pink and yellow stay translucent. Positioned with `.tape-tl`, `.tape-tr`, `.tape-tc`.

### Navigation
A Sriracha wordmark with a hand-drawn red underline swipe, tilted -1.5deg; nav links are Sriracha with a pink and a yellow marker swipe beneath, 44px tall. Footer is a dashed ink rule with the wordmark.

### Motion
Exponential ease-out `cubic-bezier(0.16, 1, 0.3, 1)`. The paste entrance (`@keyframes paste`) drops in from above with a little extra tilt. Under `prefers-reduced-motion` all animation and transition is disabled; the lifted state still applies instantly.

### Browser surfaces
Selection is cobalt with paper text; caret is Tomato Ink; scrollbar is a warm grey on paper; focus rings are 3px ink.

## Assets

Codex-generated rasters in `public/scrapbook/`, shipped via `next/image` with `alt=""` (decorative): krathong-photo (polaroid), krathong, bouquet, tarot, gift-box, photo-strip, dried-flowers-a and b, daisy, paperclip, scrap-red, scrap-blue, scrap-green, scrap-pink, tape-blue, tape-yellow, tape-pink. Unused: krathong.png, paper-torn-white.png. Every file is 1 to 3 MB at source; `next/image` serves resized WebP.

## Do's and Don'ts

### Do:
- **Do** keep all six `/create/<type>` destinations reachable from the home catalogue, plus the live gift counts.
- **Do** stamp deeptalk as ready ("พร้อมให้เล่น") and every other gift "coming soon" with the status line "กำลังเตรียมให้ใช้งาน".
- **Do** keep every paragraph on `paper` or `sun-tint` at 4.5:1 or better.
- **Do** keep native semantics: `<dialog>` with `showModal`, `<details>` / `<summary>` for FAQ, `role="tablist"` with arrow / Home / End, labelled inputs, and a visible 3px ink focus ring.
- **Do** make decorative images `alt=""` and size them with correct `sizes`.
- **Do** let a 7th catalogue entry flow in with no layout edits.

### Don't:
- **Don't** colour the page ground, or let a kraft, cork or pegboard look back in.
- **Don't** lay the catalogue out as a uniform grid of identical tiles.
- **Don't** use hard zero-blur offset shadows, gradient text, eyebrow labels above headings, emoji or unicode as icons, or many-vertex clip-path for torn edges.
- **Don't** put text on a scrap without a label or index card.
- **Don't** use bold on Sriracha, or drop Thai line-height below 1.3 for display and 1.7 for body.
- **Don't** animate under `prefers-reduced-motion`, or replay the pasting entrance beyond first paint.
- **Don't** change behaviour, data or copy to fit a layout; the stamp, sticker and margin-note strings are the only added copy.
