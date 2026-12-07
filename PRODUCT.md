# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

(inferred from code and copy, not confirmed by Dice) People who want to give someone close to them a small, handmade-feeling online gift or shared activity: partners, friends, family. The giver builds it on the site; the receiver opens it from a link or QR code, mostly on a phone.

## Product Purpose

paradisefest lets a person make an interactive gift or activity themselves and send it as a link or QR code. Success is the receiver opening it and feeling the giver made it for them.

## Positioning

Every gift is an activity the giver assembles and the receiver plays through (floating a krathong, opening a box, writing a valentine card, deeptalk question cards), not a static e-card.

## Operating Context

Two sides: the creator flow (`/create/<type>`, live preview beside settings) and the receiver reveal (`/g/<slug>`, shared via link, QR, Open Graph image). Thai-first copy.

## Capabilities and Constraints

- Live today: deeptalk card creation, preview, share link + QR, reveal. Counts of sent gifts per type come from Supabase.
- Live: deeptalk, krathong, bouquet, cake, crochet, booth, tarot, couple-cards, and xmas (wrapped gift + snow globe; 3D tree and Christmas booth coming soon). Planned, not live: valentine. UI must never imply coming-soon modes or activities work yet.
- Dice confirmed (2026-11-30): more interactive activities of this kind will keep being added; the catalogue must take new tiles without redesign.
- Stack: Next.js 16, React 19, Tailwind 4, Supabase. No personal accounts or saved links.

## Brand Commitments

- Name `paradisefest`, lowercase wordmark.
- Voice: warm, close, plain Thai ("ส่งความรู้สึกดี ๆ ที่คุณทำเองกับมือ").

## Evidence on Hand

No real testimonials, user numbers beyond the live gift counts, press, or photography. Do not fabricate any.

## Product Principles

1. Handmade over polished: the giver should feel they made something.
2. The receiver's moment matters most; the reveal must work flawlessly on a phone.
3. Honest about what is live versus coming soon.
4. Room for many future activities.

## Accessibility & Inclusion

Thai line-height and wrapping preserved; keyboard focus, labelled controls, native dialog/tab/disclosure semantics, reduced motion respected.
