---
name: paradisefest
description: Implemented Paper theme for the gift catalogue and deeptalk experience.
colors:
  accent: "#ab5265"
  accent-hover: "#914354"
  accent-soft: "#f5e9e9"
  background: "#faf9f6"
  surface: "#fffdf9"
  foreground: "#20201c"
  muted: "#706c63"
  border: "#e9e5dd"
  border-strong: "#d8d1c6"
  accent-foreground: "#ffffff"
  card-rose: "#9f5665"
  card-cream: "#fff9ee"
typography:
  display:
    fontFamily: "Anuphan, sans-serif"
    fontSize: "clamp(2.1rem, 3.8vw, 3.35rem)"
    fontWeight: 500
    lineHeight: 1.28
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Anuphan, sans-serif"
  label:
    fontFamily: "Anuphan, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
rounded:
  card: "20px"
  control: "12px"
  pill: "999px"
spacing:
  field-gap: "8px"
  tile-gap: "12px"
  page-gutter: "16px"
  card-padding: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    rounded: "{rounded.pill}"
    padding: "11px 20px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.foreground}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "11px 20px"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.pill}"
    padding: "11px 20px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.card}"
    padding: "24px"
---

# Design System: paradisefest

## Overview

This records the Paper look: warm paper surfaces, rose accents and a catalogue of gift tiles with preview frames. It is the only look; the pixel themes and the theme switcher were removed on 2026-11-22.

Preview frames are empty until renders from our own 3D models replace them. Never use images or copy from other sites.

## Colors

Primary: rose accent for main actions, highlighted heading text and focus. Soft rose supports secondary states. Neutral: warm background, cream surface, charcoal text, muted supporting text and two border strengths. The deeptalk card back uses card rose with card cream text (`app/globals.css:254`). Dark river and bouquet tiles are local image treatments, not a global dark theme.

**The Theme Rule.** Use the existing semantic theme variables for shared UI; keep image-specific art direction local to its tile.

## Typography

One family, Anuphan (OFL, Thai + Latin), loaded via next/font in `app/layout.tsx`, for headings, body and controls. Preserve Thai line height and readable wrapping.

## Layout

Main content and header use a centered maximum width of 1120px with 16px desktop gutters (`app/globals.css:113`). The desktop catalogue has four equal underlying columns with unequal tile spans: river spans four, bouquet two, Christmas and tarot one each, booth and deeptalk two each (`app/globals.css:127`).

At 701?950px, the catalogue becomes two columns. At 700px and below it keeps two underlying columns: river, bouquet, booth and deeptalk span both; Christmas and tarot remain side by side. Mobile tile gaps narrow to 10px (`app/globals.css:260`). Creator screens pair a sticky left preview with right settings; mobile stacks preview above settings (`app/globals.css:226`, `app/globals.css:318`).

## Elevation & Depth

Cream surfaces and thin borders establish most boundaries. Cards use a faint warm shadow; hover modestly increases depth. Dialogs use a larger shadow and dark backdrop (`app/globals.css:199`, `app/globals.css:211`)..

## Shapes

Cards use softly rounded corners; fields use the smaller control radius; buttons and tabs are pills. Mobile catalogue corners tighten to 18px. Dialogs use 22px corners and preview panels 24px (`app/globals.css:188`, `app/globals.css:211`, `app/globals.css:228`, `app/globals.css:284`).

## Components

Buttons have primary rose, secondary charcoal and bordered cream ghost variants. Small, medium and large sizes use 8px 14px, 11px 20px and 14px 24px padding; disabled controls reduce opacity (`app/globals.css:188`). Inputs retain native editing behavior, visible labels, cream fill and a strong border. Focus uses a rose outline (`app/globals.css:202`).

Navigation keeps the serif wordmark, native theme select and two text links. Tabs use a warm recessed pill track and raised selected surface; their keyboard behavior includes arrows, Home and End. Dialogs use native modal behavior with labelled titles (`components/themes/paper/controls.tsx:32`, `components/themes/paper/controls.tsx:67`). FAQ rows use native disclosure elements.

Gift tiles preserve text space beside cropped artwork: panoramic river photography, bouquet cutout, tarot fan, photo strips, Christmas SVG and overlapping conversation cards (`components/gift-visual.tsx:4`). Keep all six `/create/` destinations: krathong, bouquet, xmas, tarot, booth and deeptalk. Preserve the existing deeptalk creator and reveal behavior; the visual documentation does not imply that planned gifts or personal link saving are available.

**The Focus Rule.** Retain visible keyboard focus, labelled controls and the existing tab and dialog semantics when restyling components.

Hover transitions are short and local; the bouquet rotates slightly. The reduced-motion media query removes the listed tile, art, button and disclosure transitions and smooth scrolling (`app/globals.css:330`).

## Do's and Don'ts

- Do use semantic theme variables for shared surfaces, text and controls.
- Do preserve Thai typography, keyboard focus and native input semantics.
- Do retain the six product destinations and the existing deeptalk interactions.
- Don't replace the paradisefest identity with the reference site's identity.
- Don't imply that planned products or personal link saving are available.
