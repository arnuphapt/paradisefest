# Christmas event entry assets — direction B

Date: 2026-12-08.
Purpose: xmas event entry page (/create/xmas), direction B — snowy night village.
Tool: built-in image_gen.imagegen; five generation calls, one per asset, followed by existing Python 3.14 / Pillow 13.0.0. No installation.
Visual contracts opened before generation: .impeccable/mocks/xmas-event/b-snowy-night.png and b-snowy-night-mobile.png.

## Composition contract

Separate production images for HTML/CSS composition. No heading, wordmark, navigation, activity label, button, checkmark, selection outline, logo, watermark or readable writing is baked into any image. No people or identifiable faces. The booth strip has four festive still-life pictures: Santa hat, mittens, ornament, snowy pines.

- backdrop.png: 2400x1100 opaque landscape; snowy cottages and a church at the sides, torn-paper hills, warm lights across the middle, quiet central foreground and cream snow across approximately the bottom quarter. Irregular outer paper tears meet cream album paper.
- backdrop-mobile.png: 1080x1920 opaque portrait; sky above, distant village through the middle and a deep quiet snow foreground over the lower half. The lower foreground supports three stacked object rows and HTML labels beside them.
- tree.png: 900x1200 RGBA; gold star, red baubles, warm lights, envelope tag and burlap-wrapped pot.
- booth.png: 900x1200 RGBA; cranberry/cream cabinet, brass trim, blank illuminated sign, half-open curtain and the four-picture strip without faces.
- gift.png: 900x1200 RGBA; opened tartan box, lifted velvet-bow lid and a cabin/pines snow globe in kraft shred.

All three objects preserve generated cream die-cut contours, have no cast/drop shadow, use a near-frontal standing view and sit at a shared alpha-content baseline y=1152 on the same 900x1200 canvas. The gift is optically broader, as in the approved mock. Labels and interaction cues belong to HTML/CSS.

Palette: night green #0a1a14, forest #2f5a3a, cream #f6efe0, antique gold #d9b45a, cranberry #8e2a2a, kraft #d2b48c. Matte photographic craft treatment, soft top-left material shading.

## Final processing

Generated source dimensions: desktop background 1852x849; mobile background 941x1672; objects 1086x1448 RGBA. Backdrops were fitted to the exact requested dimensions using Pillow ImageOps.fit / LANCZOS, centred at (0.5,0.5).

Objects: clear source alpha <32, make alpha >=240 opaque, crop to the remaining alpha bounding box, then LANCZOS thumbnail to fit 820x1104 without changing aspect ratio. Composite onto a fresh transparent 900x1200 canvas, horizontally centred and bottom-aligned at y=1152. After resizing, clear alpha <12 and make alpha >=240 opaque. The resulting 32px outer margin is fully transparent on all four sides. Antialiased edge alpha between those thresholds is preserved.

To avoid black colour fringes, object colour processing starts on a cream RGB matte under the cleaned alpha. Apply a small Gaussian reduction of high-frequency generation grain (tree radius 2.0px, booth 1.2px, gift 2.0px at final resolution). Each RGB channel is quantised independently to min(255, round(value/8)*8). This retains many more material colours than a small global palette, especially in the red bow, warm glass and gold details. Reapply the original cleaned alpha and clear all zero-alpha RGB to (0,0,0). Object PNGs remain actual RGBA mode / PNG colour type 6.

Backdrops: reduce high-frequency grain with Gaussian radius 3.5px desktop / 3.0px mobile, convert to YCbCr, and soften only Cb/Cr further with Gaussian radius 6px. Quantise Y to multiples of 4 and Cb/Cr to multiples of 4 relative to neutral 128 (clip to 0..255), convert back to RGB, then MEDIANCUT to a 256-colour opaque palette, without dithering. These files use mode P / PNG colour type 3, no tRNS transparency, and decode to fully opaque RGB/RGBA. Backgrounds are deliberately softer than foreground objects to satisfy the PNG budget; this is visible at native resolution. Fine-grain reduction and colour quantisation are the quality/size tradeoff, not an alternate art style.

All PNGs use optimize=True and compress_level=9. Several compression candidates were compared; coarse octree palettes and coarse RGB/background chroma quantisation were rejected for visible colour stepping. The final desktop/mobile composites and final sky detail comparison were opened for inspection against the approved direction. The generated object designs required no regeneration.

## Verification

Pillow reopened the final PNGs and asserted exact sizes, decimal budgets (450,000 bytes per background, 350,000 per object), fully opaque backgrounds without a transparency chunk, actual RGBA object modes, object alpha extrema 0..255, zero alpha at all corners, and fully transparent 32px object margins.

| Name | Bytes | Dimensions | Stored mode | Corner alpha TL,TR,BL,BR |
| --- | ---: | --- | --- | --- |
| backdrop.png | 432,797 | 2400x1100 | P, opaque | - |
| backdrop-mobile.png | 283,002 | 1080x1920 | P, opaque | - |
| tree.png | 339,659 | 900x1200 | RGBA | 0,0,0,0 |
| booth.png | 313,731 | 900x1200 | RGBA | 0,0,0,0 |
| gift.png | 341,222 | 900x1200 | RGBA | 0,0,0,0 |

Total PNG bytes: 1,710,411.

Raw assertion output:

```text
ASSERTIONS: 5/5 dimensions and decimal byte budgets; backdrops fully opaque; object RGBA corners and 32px margins alpha=0.
```

## Preview evidence

Temporary preview folder:
C:/Users/bassb/AppData/Local/Temp/claude/s/270958103694/scratchpad/xmas-event-previews/

- desktop-composite.png: full 2400x1100 backdrop, three objects in a row standing on the snow, with no UI text/selection cue.
- mobile-composite.png: full 1080x1920 mobile backdrop, three object rows in the snow foreground, right half left open for HTML labels.
- backdrop-sky-final-compare.png and backdrop-snow-final-compare.png: original/final 100% patches, original on the left.
- backdrop-mobile-sky-final-compare.png and backdrop-mobile-snow-final-compare.png: original/final mobile patches.
- objects-final.png: final objects together on night green for alpha-edge inspection.
- processing.json: final processing metadata.

Desktop preview placement: alpha-cropped objects resized to fit 610x760; centres x=430,1200,1970, common baseline y=1020. Mobile preview: alpha-cropped objects fit 390x320; centre x=285, baselines y=1180,1515,1850. These are illustration-only previews, not page code or a fixed UI layout requirement.

Only the five PNGs and this README belong to the production asset directory. No code, dependency or git writes were performed.

## Exact generation prompts

### backdrop.png

Tool: image_gen.imagegen. Date: 2026-12-08. transparent_background=false.
Reference image: .impeccable/mocks/xmas-event/b-snowy-night.png (approved visual contract, not final UI content).
Source generation: exec-c4e99548-0f80-4886-b251-a941938f90cc.png.

```text
Production raster asset for paradisefest Christmas event entry page, direction B SNOWY NIGHT. Use the supplied approved mock ONLY as visual reference / source of the materials, scene and object design; remove ALL interface content from the result. Match its photographic matte torn-paper scrapbook collage, tactile fibres, cream die-cut edges, soft top-left illumination, night green #0a1a14, forest #2f5a3a, cream #f6efe0, antique gold #d9b45a, cranberry #8e2a2a and kraft #d2b48c. NO text, letters, numbers, logos, signatures, watermark, UI header, label cards, buttons, tick/checkmark, selected-state contour, red dashed outline or nav. NO people or identifiable human faces anywhere, including tiny photos. Do not recreate the full webpage. Create ONLY the wide LANDSCAPE snowy night village BACKDROP from the approved scene. OPAQUE full bleed image, target exactly 2400x1100, aspect ratio 24:11. Dark green night sky as subtly fibrous matte paper, a FEW small cream paper snowflakes near the upper corners. Rolling forest-green hills with natural irregular TORN PAPER edges, tiny warm-lit cottages, small snowy pines, one small church with a steeple. Keep most cottages and the church near LEFT and RIGHT edges and farther back, not huge in the foreground. A thin string of tiny warm golden fairy lights crosses the MIDDLE of the scene, gently sagging and weaving between the background trees. CREAM TORN-PAPER SNOW GROUND occupies the BOTTOM 25 percent with a naturally irregular torn top edge. Keep the central region x=600..1800, y=250..900 CALM, open and uncluttered so three large object stickers can be placed later. NO large foreground Christmas tree, booth or gift. The OUTER image edges meet the exact cream album colour #f6efe0 through a very narrow irregular natural cream paper tear/fade, so it fits within an album page. The whole asset remains opaque. No book binding, frame, heading slips, twine bow, labels, button, UI or rectangular cards. Landscape with enough variation and paper grain to avoid smooth gradient banding.
```

### backdrop-mobile.png

Tool: image_gen.imagegen. Date: 2026-12-08. transparent_background=false.
Reference image: .impeccable/mocks/xmas-event/b-snowy-night-mobile.png (approved visual contract, not final UI content).
Source generation: exec-db1505df-ac33-4c38-8479-1d319cd9256a.png.

```text
Production raster asset for paradisefest Christmas event entry page, direction B SNOWY NIGHT. Use the supplied approved mock ONLY as visual reference / source of the materials, scene and object design; remove ALL interface content from the result. Match its photographic matte torn-paper scrapbook collage, tactile fibres, cream die-cut edges, soft top-left illumination, night green #0a1a14, forest #2f5a3a, cream #f6efe0, antique gold #d9b45a, cranberry #8e2a2a and kraft #d2b48c. NO text, letters, numbers, logos, signatures, watermark, UI header, label cards, buttons, tick/checkmark, selected-state contour, red dashed outline or nav. NO people or identifiable human faces anywhere, including tiny photos. Do not recreate the full webpage. Create ONLY a PORTRAIT mobile snowy night village BACKDROP, exactly 1080x1920, aspect ratio 9:16. Same night-green torn-paper world as the reference. OPAQUE full bleed scene, no album binding or UI. TOP quarter: calm dark green fibrous paper sky with only a FEW small cream paper snowflakes at corners. MIDDLE quarter: distant rolling forest-green torn-paper hills, a sparse snowy village of TINY warm-lit cottages and a small church, small pine trees, a gently sagging thin string of warm fairy lights across the village. LOWER HALF: a DEEP OPEN CREAM #f6efe0 TORN-PAPER SNOW GROUND for three upright objects to be stacked/stand in rows later. Use subtle broad torn snow layers in that lower half but leave the foreground calm; only tiny distant pines at the far edges, no cottages in the lower foreground. NO large tree, booth, gift or snow globe anywhere. A narrow natural irregular cream paper tear/fade around the OUTER edges meets cream album paper, while remaining fully opaque. No header, heading slips, labels, twine bow, checkmark, button, card or UI. Tactile print and fibre texture instead of airbrushed gradients.
```

### tree.png

Tool: image_gen.imagegen. Date: 2026-12-08. transparent_background=true.
Reference image: .impeccable/mocks/xmas-event/b-snowy-night.png (approved visual contract, not final UI content).
Source generation: exec-6ba4e762-056a-4e95-94f3-c4bc94236eb9.png.

```text
Production raster asset for paradisefest Christmas event entry page, direction B SNOWY NIGHT. Use the supplied approved mock ONLY as visual reference / source of the materials, scene and object design; remove ALL interface content from the result. Match its photographic matte torn-paper scrapbook collage, tactile fibres, cream die-cut edges, soft top-left illumination, night green #0a1a14, forest #2f5a3a, cream #f6efe0, antique gold #d9b45a, cranberry #8e2a2a and kraft #d2b48c. NO text, letters, numbers, logos, signatures, watermark, UI header, label cards, buttons, tick/checkmark, selected-state contour, red dashed outline or nav. NO people or identifiable human faces anywhere, including tiny photos. Do not recreate the full webpage. Extract / recreate ONLY the requested single object as a complete standing UPRIGHT die-cut STICKER, on a REAL transparent alpha background. Portrait 3:4 canvas, target 900x1200. Single object centred, fully contained, small clear transparent margin on every side. Match the other objects as a set: photographic craft realism, same near-frontal standing perspective, only a very slight right-side three-quarter view, similar optical scale. Thick continuous matte CREAM #f6efe0 sticker-paper outline around the outer silhouette, about 14 pixels at final 900px width, crisply cut and gently antialiased. Absolutely NO drop shadow, cast shadow, dark halo, ground plane, scenery, loose decorative stars outside the object, extra sticker, label card or washi tape. Internal material shading is soft and subtle. Do not draw a checkerboard background; outside the cream outline must have real zero-alpha pixels. ONLY the decorated Christmas TREE from the LEFT choice in the approved mock: dense natural forest-green pine boughs, a substantial antique GOLD five-point STAR at its top, scattered CRANBERRY RED baubles, a delicate string of tiny warm golden lights. A small plain paper ENVELOPE TAG hangs from one branch, folded envelope shape without writing or symbol. Upright tree stands in a burlap-wrapped pot tied with natural twine. All foliage, star, pot and tag remain one compact object. No additional floor, snow mound, background trees or floating stars. Avoid excessive glossy highlights; keep the antique matte paper/sticker treatment of the approved mock.
```

### booth.png

Tool: image_gen.imagegen. Date: 2026-12-08. transparent_background=true.
Reference image: .impeccable/mocks/xmas-event/b-snowy-night.png (approved visual contract, not final UI content).
Source generation: exec-924dece1-a84f-42f8-bc94-5e95147c3ced.png.

```text
Production raster asset for paradisefest Christmas event entry page, direction B SNOWY NIGHT. Use the supplied approved mock ONLY as visual reference / source of the materials, scene and object design; remove ALL interface content from the result. Match its photographic matte torn-paper scrapbook collage, tactile fibres, cream die-cut edges, soft top-left illumination, night green #0a1a14, forest #2f5a3a, cream #f6efe0, antique gold #d9b45a, cranberry #8e2a2a and kraft #d2b48c. NO text, letters, numbers, logos, signatures, watermark, UI header, label cards, buttons, tick/checkmark, selected-state contour, red dashed outline or nav. NO people or identifiable human faces anywhere, including tiny photos. Do not recreate the full webpage. Extract / recreate ONLY the requested single object as a complete standing UPRIGHT die-cut STICKER, on a REAL transparent alpha background. Portrait 3:4 canvas, target 900x1200. Single object centred, fully contained, small clear transparent margin on every side. Match the other objects as a set: photographic craft realism, same near-frontal standing perspective, only a very slight right-side three-quarter view, similar optical scale. Thick continuous matte CREAM #f6efe0 sticker-paper outline around the outer silhouette, about 14 pixels at final 900px width, crisply cut and gently antialiased. Absolutely NO drop shadow, cast shadow, dark halo, ground plane, scenery, loose decorative stars outside the object, extra sticker, label card or washi tape. Internal material shading is soft and subtle. Do not draw a checkerboard background; outside the cream outline must have real zero-alpha pixels. ONLY the vintage PHOTO BOOTH CABINET from the MIDDLE choice in the approved mock. Entire full-height free-standing CRANBERRY and CREAM cabinet with fine antique BRASS trim, gently curved top, one softly lit sign panel that is COMPLETELY BLANK, camera lens and small light on the front, cranberry velvet curtain HALF OPEN revealing a small empty seat. A slim PHOTO STRIP protrudes from the slot, with EXACTLY FOUR tiny festive picture windows showing ONLY still life objects: a Santa hat, a mitten pair, a red ornament, and snowy pine trees. ABSOLUTELY NO human heads, faces, people, portraits, writing or numbers in these mini photos. Cabinet must match the approved cranberry-and-cream design. No selected-state dashed outline, tick badge, label tag, decorative stars or snowy scenery.
```

### gift.png

Tool: image_gen.imagegen. Date: 2026-12-08. transparent_background=true.
Reference image: .impeccable/mocks/xmas-event/b-snowy-night.png (approved visual contract, not final UI content).
Source generation: exec-5a2e98f3-cce9-4101-91b2-905b3f99d884.png.

```text
Production raster asset for paradisefest Christmas event entry page, direction B SNOWY NIGHT. Use the supplied approved mock ONLY as visual reference / source of the materials, scene and object design; remove ALL interface content from the result. Match its photographic matte torn-paper scrapbook collage, tactile fibres, cream die-cut edges, soft top-left illumination, night green #0a1a14, forest #2f5a3a, cream #f6efe0, antique gold #d9b45a, cranberry #8e2a2a and kraft #d2b48c. NO text, letters, numbers, logos, signatures, watermark, UI header, label cards, buttons, tick/checkmark, selected-state contour, red dashed outline or nav. NO people or identifiable human faces anywhere, including tiny photos. Do not recreate the full webpage. Extract / recreate ONLY the requested single object as a complete standing UPRIGHT die-cut STICKER, on a REAL transparent alpha background. Portrait 3:4 canvas, target 900x1200. Single object centred, fully contained, small clear transparent margin on every side. Match the other objects as a set: photographic craft realism, same near-frontal standing perspective, only a very slight right-side three-quarter view, similar optical scale. Thick continuous matte CREAM #f6efe0 sticker-paper outline around the outer silhouette, about 14 pixels at final 900px width, crisply cut and gently antialiased. Absolutely NO drop shadow, cast shadow, dark halo, ground plane, scenery, loose decorative stars outside the object, extra sticker, label card or washi tape. Internal material shading is soft and subtle. Do not draw a checkerboard background; outside the cream outline must have real zero-alpha pixels. ONLY the opened TARTAN GIFT BOX from the RIGHT choice in the approved mock. The square box is wrapped in matte cranberry/forest-green tartan paper with fine cream and antique-gold lines. Its lifted lid stands behind it, topped with a big deep CRANBERRY VELVET BOW. Inside the open box, nestled in visible KRAFT PAPER SHRED, is one clear glass SNOW GLOBE containing a tiny warm-lit snowy cabin and small pines, on an antique gold base. Show the opening and its contents with only slight three-quarter perspective, front-facing enough to sit with the tree and cabinet. The lifted lid, ribbon, box and globe are one compact sticker silhouette. No gift tags, extra parcels, snow ground, labels, selected cues or scenery outside the globe.
```


