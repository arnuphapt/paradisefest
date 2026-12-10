# Christmas photo-booth frames and stickers

Date: 2026-12-08.
Purpose: ticket 11 of the paradisefest xmas activities spec, phase 3 (Christmas photo booth).
Tool: built-in image_gen.imagegen, one call per asset (15 calls); frames transparent_background=false, stickers transparent_background=true.
Processing: existing Python 3.14 / Pillow 13.0.0. No installs.
References inspected: .impeccable/mocks/xmas/ref-1.png, public/scrapbook/xmas/holly-sprig.png, public/scrapbook/xmas/wrap/tartan.png; existing public/scrapbook/xmas/README.md prompts.

## Canvas contract

Frame PNGs are exactly 600x1760 RGBA and overlay the photo strip in components/activities/photobooth.tsx (PhotoStrip). Photos are drawn at x=40, width=520, height=345, y=70+i*365. The frame is drawn after photos; caption text is drawn afterwards.

Precisely transparent openings, expressed as half-open Pillow crop / canvas rectangles (left, top, right, bottom):

- Photo 1: (40, 70, 560, 415).
- Photo 2: (40, 435, 560, 780).
- Photo 3: (40, 800, 560, 1145).
- Photo 4: (40, 1165, 560, 1510).
- Caption/sender band: (40, 1560, 560, 1690).

Pillow masks clear these openings to RGBA (0,0,0,0). Right and bottom endpoint pixels are also cleared, giving a conservative extra 1px clearance. No decoration overlaps a photo opening. Everything else is frame material except this endpoint clearance.

## Processing

Generated frame sources were 957x1644. Placeholder panel boundaries were remapped by resizing rectangular pieces with LANCZOS onto exact target boundary knots, then the five transparent openings were masked with Pillow.
Source x knots: frame-1 [0,63,894,957]; frame-2 [0,78,880,957]; frame-3 [0,54,903,957]. Target x knots: [0,40,560,600].
Source y knots: frame-1 [0,88,409,436,743,770,1076,1103,1413,1439,1599,1644]; frame-2 [0,114,433,455,776,797,1117,1138,1460,1480,1614,1644]; frame-3 [0,96,408,438,750,780,1093,1123,1435,1466,1604,1644].
Target y knots: [0,70,415,435,780,800,1145,1165,1510,1560,1690,1760].

Sticker sources were 1254x1254 RGBA. Alpha below 32 was cleared and alpha >=240 made opaque; each sticker was cropped to the resulting alpha bounding box, resized with LANCZOS to fit 440x440, and centered on transparent 512x512. After resizing, alpha below 16 was cleared and alpha >=240 made opaque. The generated thin white die-cut contour and interior transparent gaps were retained. No shadows were added.

For byte budgets, RGB was quantised with Pillow FASTOCTREE and no dithering, trying 256,192,128,96,64,48,32,24,16 colours until the decimal byte budget was met. The full cleaned alpha channel was reapplied after quantisation and fully transparent pixels were set to RGBA (0,0,0,0). Saving uses PNG optimize=True, compress_level=9 and converts back to RGBA, so files remain PNG colour type 6 rather than indexed P.
Selected RGB palette sizes: frame-1 24, frame-2 24, frame-3 256; sticker-01 32, 02 64, 03 32, 04 256, 05 32, 06 32, 07 32, 08 32, 09 32, 10 32, 11 32, 12 48.

## Verification

Pillow reopened the saved files and asserted dimensions, RGBA mode, decimal byte budgets (350,000 frame / 120,000 sticker), zero alpha in all five frame rectangles including right/bottom endpoints, and zero alpha at all four sticker corners. Sticker top and bottom 16px margins were also checked. Outside coverage counts nonzero-alpha pixels outside the five half-open openings; the small transparent endpoint clearance explains coverage below 100%.

| Name | Bytes | Size | Mode | Max alpha: W1,W2,W3,W4,caption | Outside alpha coverage | Corner alpha TL,TR,BL,BR |
| --- | ---: | --- | --- | --- | --- | --- |
| frame-1.png | 239104 | 600x1760 | RGBA | 0, 0, 0, 0, 0 | 98.480% | - |
| frame-2.png | 311892 | 600x1760 | RGBA | 0, 0, 0, 0, 0 | 98.480% | - |
| frame-3.png | 334201 | 600x1760 | RGBA | 0, 0, 0, 0, 0 | 98.480% | - |
| sticker-01.png | 57978 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-02.png | 108737 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-03.png | 112733 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-04.png | 106787 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-05.png | 119417 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-06.png | 86236 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-07.png | 106539 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-08.png | 70790 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-09.png | 87872 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-10.png | 108011 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-11.png | 67671 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |
| sticker-12.png | 117491 | 512x512 | RGBA | - | - | 0, 0, 0, 0 |

## Inspected previews

Composited each frame over four grey test-photo panels on cream, with grey caption strokes showing through the caption opening. Contact sheets and native 600x1760 previews were saved to:

C:/Users/bassb/AppData/Local/Temp/claude/s/270958103694/scratchpad/booth-previews/

- frame-1-grey.png, frame-2-grey.png, frame-3-grey.png
- frames-contact.png
- stickers-contact.png

Preview artwork is separate from deliverable PNGs. Deliverable assets contain no text, letters, numbers, logos or watermarks.

## Exact generation prompts

### frame-1.png

Source generation: exec-f83cf2e9-d69f-4748-b480-1228d73f4f5e.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Make a single full-bleed tall narrow decorative PHOTO STRIP, straight-on, aspect ratio 600:1760, filling the entire image edge to edge. Layout in a conceptual 600x1760 coordinate system: four plain flat cream rectangular placeholder panels x=40 to 560, y=70 to 415, 435 to 780, 800 to 1145, 1165 to 1510. Bottom plain blank caption panel x=40 to 560 y=1560 to 1690. Keep all artwork on the skinny 40px side borders, 70px top, 20px horizontal separators and bottom borders. Decorations stay OUTSIDE the panels, small details that fit skinny borders. This will be precision masked afterwards. Do not add inset margins outside the full bleed strip. No photos, no people, no lettering. Red-and-green TARTAN printed paper border, delicate tiny antique gold five-point stars on the side borders and separator bars. Small holly sprigs with red berries hugging the TOP LEFT and BOTTOM RIGHT corners, no other objects.
```

### frame-2.png

Source generation: exec-4d0b4a28-0b6b-4be4-a547-011d741c0ad3.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Make a single full-bleed tall narrow decorative PHOTO STRIP, straight-on, aspect ratio 600:1760, filling the entire image edge to edge. Layout in a conceptual 600x1760 coordinate system: four plain flat cream rectangular placeholder panels x=40 to 560, y=70 to 415, 435 to 780, 800 to 1145, 1165 to 1510. Bottom plain blank caption panel x=40 to 560 y=1560 to 1690. Keep all artwork on the skinny 40px side borders, 70px top, 20px horizontal separators and bottom borders. Decorations stay OUTSIDE the panels, small details that fit skinny borders. This will be precision masked afterwards. Do not add inset margins outside the full bleed strip. No photos, no people, no lettering. Natural warm KRAFT PAPER border with delicate stitched CREAM dashed seam around the outer edge and panel edges. A narrow pine garland with cranberry red berries across the TOP 70px band only. Small simple six-armed cream snowflakes spaced along the skinny side borders. Bottom border simple kraft.
```

### frame-3.png

Source generation: exec-7b98e93d-a179-4866-8837-fe8204a766fc.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Make a single full-bleed tall narrow decorative PHOTO STRIP, straight-on, aspect ratio 600:1760, filling the entire image edge to edge. Layout in a conceptual 600x1760 coordinate system: four plain flat cream rectangular placeholder panels x=40 to 560, y=70 to 415, 435 to 780, 800 to 1145, 1165 to 1510. Bottom plain blank caption panel x=40 to 560 y=1560 to 1690. Keep all artwork on the skinny 40px side borders, 70px top, 20px horizontal separators and bottom borders. Decorations stay OUTSIDE the panels, small details that fit skinny borders. This will be precision masked afterwards. Do not add inset margins outside the full bleed strip. No photos, no people, no lettering. Deep NIGHT-GREEN matte paper border. TINY warm cream and antique-gold fairy-light bulbs on fine forest green wire run down the skinny side borders and across each 20px separator around the photo panels. One antique gold five-point star centered within the TOP 70px band, modest in size. Bottom border dark green with tiny lights.
```

### sticker-01.png

Source generation: exec-ec4b6dcf-0f03-42be-8778-1f04f15dc76e.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One classic floppy cranberry red Santa hat, cream fluffy cuff and pompom, gently tilted right.
```

### sticker-02.png

Source generation: exec-7c3d53b8-078b-4866-92e5-e948e3103e02.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One wearable reindeer ANTLERS HEADBAND: two symmetrical kraft-brown branched antlers mounted on a narrow cranberry red U-shaped headband. No animal head, face, ears or other object. Entire band and antlers visible.
```

### sticker-03.png

Source generation: exec-49328a35-de63-4f9c-a16d-42f75d54a17e.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One simple round cranberry RED REINDEER NOSE, circular red felt sphere, gently dimensional with subtle matte highlight. No face, no animal, no strap, no other objects.
```

### sticker-04.png

Source generation: exec-19d283ba-4c3c-4a1f-a5e1-43c86308f3d4.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One hooked CANDY CANE, traditional cream and cranberry red diagonal stripes.
```

### sticker-05.png

Source generation: exec-bcd7ad7f-f8da-443f-881d-10fac60db183.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One GINGERBREAD MAN cookie, warm kraft brown, thin cream icing, tiny cranberry buttons, friendly simple face.
```

### sticker-06.png

Source generation: exec-c6919fbd-f38d-4761-ad91-4fabd7a81562.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One small SNOWMAN, cream paper snowballs, tiny charcoal eyes, carrot nose, cranberry knitted scarf, little forest green cap.
```

### sticker-07.png

Source generation: exec-20adbdf0-210f-4595-b9d0-fc18088f82eb.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One WRAPPED GIFT box, forest green paper, cranberry ribbon and bow, small muted gold dots, gentle three-quarter craft illustration.
```

### sticker-08.png

Source generation: exec-4211cca7-ffef-4439-ab30-237c8c342fa2.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One MISTLETOE sprig with oval forest green leaves and small CREAM WHITE berries, tied with a tiny cranberry red ribbon. Not holly; no red berries.
```

### sticker-09.png

Source generation: exec-b9e38ee2-bb2c-4299-a210-6e37cea70446.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One joined pair of antique GOLD JINGLE BELLS tied with a small cranberry ribbon, simple dark bell slots.
```

### sticker-10.png

Source generation: exec-efda722e-2ae1-45a6-8dc9-21c79143c5b3.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One simple five-point ANTIQUE GOLD STAR, slightly embossed matte gold paper, no face or other decoration.
```

### sticker-11.png

Source generation: exec-25e60a87-ea81-47df-a3f3-73dcd5984822.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One connected PAIR OF MITTENS, cranberry knitted wool with small cream snowflake patterns, forest green cuffs, joined by a thin looping cream cord.
```

### sticker-12.png

Source generation: exec-f9ff1032-53c9-473d-8212-99a2130011cd.png

```text
Use case: stylized-concept. Production Christmas photo-booth scrapbook PNG asset, warm vintage matte cut-paper craft with subtle paper fibres, softly faded printing, tactile handmade details. Palette cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a, night green #0a1a14. NO text, letters, numbers, logos, signatures or watermarks. No cast shadow, no drop shadow, no background scene, no perspective. Square 1:1 canvas. One centered isolated die-cut sticker, fully contained with generous transparent margin on all sides. Thin continuous WHITE paper contour border hugging the silhouette, approximately 5px at final 512px size. REAL alpha transparent background outside the white contour, including enclosed gaps. No background colour, no checkerboard drawn into art. NO SHADOW of any kind, no glow or dark halo. Tactile vintage printed paper illustration, gently dimensional yet matte; coherent Christmas scrapbook collection. Object occupies about 82% of canvas. SUBJECT: One cream ceramic CUP OF HOT COCOA with handle, dark chocolate cocoa and several white marshmallows visible on top, small cranberry stripe on cup, gentle curl of steam.
```




## Receipt printer assets — 2026-12-10

Purpose: Christmas booth printing treatment. Built-in `image_gen.imagegen` generated the printer and gingham material; Python 3.14 / Pillow 13.0.0 / NumPy 2.5.5 supplied sizing, alpha cleanup, an exactly aligned functional mask, palette optimization and preview compositing. No installs, code edits or git writes. Existing frame/sticker images were preserved.

Reference `10.png` was inspected for the wide front-facing housing/slot structure only. No reference copy, branding, embedded posts, pink interface or imagery was reproduced. Christmas palette: cranberry `#8e2a2a`, cream `#f6efe0`, forest `#2f5a3a`, restrained antique-gold warmth `#d9b45a`. The housing remains brushed silver/pewter with a fine cranberry end stripe and tiny holly detail.

### Exports and verification

| File | Bytes | Pixels | Mode | Corner alpha TL/TR/BL/BR |
| --- | ---: | --- | --- | --- |
| printer.png | 276040 | 1800 x 520 | RGBA | 0 / 0 / 0 / 0 |
| printer-slot-mask.png | 3746 | 1800 x 520 | L (luminance) | N/A; opaque grayscale, corner luminance 0 / 0 / 0 / 0 |
| gingham-cream.webp | 146326 | 512 x 512 | RGB | N/A; intentionally opaque |

All files are below the strict 300,000-byte ceiling. The printer is true RGBA rather than indexed PNG. Fully transparent RGB is zero; detached extraction specks were removed. The original housing was cropped to its alpha bounds and fitted inside 1720 x 430 while preserving proportions, then centered in the requested 1800 x 520 canvas. Final nonzero-alpha bounds: `(40, 68, 1760, 452)`.

To keep subtle metallic tone steps within the budget, the printer RGB was gently filtered at 1.8 px export resolution and quantized to 128 colors without dithering, then returned to RGBA with original cleaned edge alpha. Actual cranberry/forest accent pixels were retained using a separate 48-color local palette with a 0.55 px prefilter. No external cast/drop shadow is baked into the asset; the bevel, slot cavity and warm reflections are material self-shading.

Python verification output:

~~~text
printer.png | 276040 | 1800x520 | RGBA | alpha corners [0, 0, 0, 0]
printer-slot-mask.png | 3746 | 1800x520 | L | luminance corners [0, 0, 0, 0]
gingham-cream.webp | 146326 | 512x512 | RGB | intentionally opaque
Tile decoded edge max RGB differences: 0 0
~~~

### Slot mask contract and placement

The mask is derived from the final printer silhouette, not generated independently, so both files share the exact 1800 x 520 alignment.

- Dark feed aperture: approximately `x=179..1620`, top `y=332`.
- Foreground-mask top / upper lip: `y=328` (63.0769% of canvas height).
- White region: the opaque housing body at and below that lip, including the lower face and rounded lower corners; edge grays retain housing antialiasing.
- Black region: everything above the lip and everything outside the housing.
- The mask is an **opaque grayscale L image**. In CSS, use **`mask-mode: luminance`** with identical mask/image size and position. Its opaque black background is not an alpha mask. Canvas/Pillow consumers should use its grayscale values as the foreground overlay alpha.
- Suggested layer order: base printer; moving strip clipped to a viewport beginning at the lip; duplicate printer masked with `printer-slot-mask.png` as the foreground. Keep all coordinates scaled together. The lower plate then stays in front while the paper slides behind it and becomes visible below the housing.
- A centered native 600 px-wide strip spans `x=600..1199`, comfortably within the slot. At native scale the lip has `(452-328)=124` px of lower housing below it; account for this occluded length when positioning the strip's leading edge.

No photo strip, caption, number, button, logo or UI is baked into the printer.

### Seamless gingham processing

The generated cotton/paper fiber detail was retained as a subtle high-frequency material layer. The gingham bands were aligned to four exact 128 px periods across a 512 px tile, with 64 px checks and a half-check phase at the tile boundary. Colors are derived directly from cream `RGB(246,239,224)` and cranberry `RGB(142,42,42)`: a single band uses 12% cranberry strength, and crossings use the translucent combination (22.56%). This gives warm muted cranberry/cream checks rather than bright pink.

Opposite-edge material drift was removed in both axes. Lossless WebP preserves the final periodic pixels. Python confirmed maximum decoded RGB edge difference **0 horizontally and 0 vertically**. A 2 x 2 repeat was visually inspected: check widths continue evenly across both joins without an extra-wide stripe or boundary seam.

### Preview files (outside public)

Directory:
`C:\Users\bassb\AppData\Local\Temp\claude\s\270958103694\scratchpad\booth-printer-preview\`

- `preview.jpg` — 1200 x 1850 full composition: printer over gingham, existing 600 x 1760 `frame-1.png` used at 480 x 1408 display size and filled with four existing festive artwork samples for this preview only.
- `printing-half.jpg` — 1200 x 1120 intermediate strip reveal.
- `printing-stages.jpg` — 1500 x 900, 15% / 50% / 100% feed positions demonstrating the lower housing occlusion.
- `printer-mask-contact.jpg` — 1800 x 1120 printer and contrasting mask view.
- `gingham-2x2.jpg` — 1024 x 1024 repeat inspection.

All were inspected. Accepted: low front slot, rounded silver housing, restrained cranberry/forest detail, aligned foreground occlusion, readable four-shot framing and quiet cream-dominant gingham. Sample images and stage labels belong only to the previews; `frame-1.png` is unchanged. No previews were saved inside `public/`.

### Exact generation prompts

#### printer.png

Tool: built-in `image_gen.imagegen`, `transparent_background=true`.
Generated source: `C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-1f6fdd4e-ddb3-4c36-9fc5-fc2e00a95f22.png`.

~~~text
Use case: product-mockup. Asset: ONE isolated receipt/photo-strip printer housing for a Christmas photo booth, genuine transparent background. A very WIDE low horizontal rounded rectangular brushed silver / warm pewter metal printer housing, straight-on front elevation, perfectly horizontal, orthographic and symmetrical. Target canvas 1800 x 520, about 3.46:1. Entire housing contained within small transparent margin. Housing fills about 94% canvas width and 83% height. Fine horizontal brushed-metal grain, gently rounded corners, soft cream top-left reflections, restrained polished bevel around perimeter; softly dimensional but still front-on. ONE clearly defined straight dark charcoal horizontal paper-feed slot centered across about 76% of the housing width, placed NEAR THE LOWER EDGE at about 69% of the housing height. Thin upper slot lip, black aperture beneath, smooth continuous lower front plate. Lower plate below the slot is about 18% of the housing height. It must be easy to position a 4-shot paper strip emerging downward from behind this lip. ONLY a tiny tasteful cranberry #8e2a2a pinstripe on the far left end cap, perhaps a very small dark forest #2f5a3a holly leaf with two berries on the far right end; keep slot uninterrupted. Antique gold #d9b45a only as faint warm metal reflection; main material SILVER, not gold. Refined vintage Christmas scrapbook skin, cream #f6efe0, warm subtle light. No paper inserted, no printed strip, no buttons, no screens, no cables, no feet, no people, no text, numbers, logos, symbols or watermark. NO cast shadow or drop shadow outside object, NO ground/background, NO white sticker outline. Real alpha outside the entire housing including rounded corners. Metallic self-shading and dark slot cavity are allowed, external shadows are not.
~~~

#### printer-slot-mask.png

Tool: Pillow/NumPy, deterministic functional derivative of `printer.png`; no independent image-model call.

~~~text
Export the final 1800x520 printer silhouette as an 8-bit luminance mask. Black everywhere above y=328 and outside the housing; below y=328 copy the printer housing alpha into luminance so the lower front plate is white and its rounded antialiased boundary stays aligned. White means housing IN FRONT of the moving strip, black means no foreground occlusion. Preserve identical canvas size and placement.
~~~

#### gingham-cream.webp

Tool: built-in `image_gen.imagegen`, `transparent_background=false`, then periodic palette normalization described above.
Generated source: `C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-43e1c1c0-400d-45c7-afe2-60589bc238dd.png`.

~~~text
Use case: stylized-concept / material texture. One perfectly seamless square 512x512 repeat tile of SOFT LOW-CONTRAST CRANBERRY-AND-CREAM GINGHAM for a refined Christmas photo-booth page background. Warm cream base #f6efe0. Traditional evenly spaced horizontal and vertical translucent muted cranberry #8e2a2a bands, each laid over cream at only about 10–14 percent ink strength; crossings gently darker but still pale dusty warm cranberry, never bright pink or saturated red. Four complete gingham periods across the square, about 128px per period at final resolution, equal check widths with clean regular alignment. Very subtle matte cotton/paper fibre texture. Flat overhead evenly lit scan with NO shadows, shading gradient, vignette, folds, frayed edges, borders, objects, icons, text, numbers, logos or watermark. Pattern continues exactly through all four canvas edges, repeatable in both axes, opaque edge-to-edge. Quiet cream-dominant Christmas skin, understated vintage, not the reference's pink aesthetic.
~~~
