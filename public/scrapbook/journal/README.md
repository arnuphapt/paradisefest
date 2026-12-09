# Home tone 1 journal assets

Date: 2026-12-09
Purpose: home tone 1, the approved light ivory journal with dusty rose and sage.
Tool: built-in image_gen.imagegen, transparent_background=true; one independent generation per requested asset. Export/crop/alpha cleanup/optimisation: existing Python 3.11, Pillow 12.3.0 and NumPy 2.5.2; no installs.

## Reference and scope

Visual references inspected: .impeccable/mocks/home-sections/a-aesthetic-1.png and a-aesthetic-1-mobile.png, with palette notes in .impeccable/mocks/home-sections/README.md.
Quiet curated vintage journal: warm ivory #f6f1e7, pale linen #e8dfd0, dusty rose #c6a4a0, faded sage #aab4a0 and muted sand #d7c6ad, with antique brass #b99d65 and faded sepia ink. These are target hues; fibre/print/material variation is retained.
All thirteen production images are isolated artwork with true alpha. No wording, numerals, UI, photo content, fake transparency checkerboard or baked drop shadows were added to these production files. The stamp is botanical artwork only, the ticket is blank, and the postmark has no lettering/date. CSS can supply shadows when the page is implemented.

## Export verification

Final PNGs were independently reopened, decoded and verified in Python for dimensions, RGBA mode, four-corner alpha, transparent outer borders, zero RGB in fully transparent pixels and a strict 250,000-byte ceiling. No corner exceptions.

| Name | Bytes | Size | Mode | Corner alpha TL/TR/BL/BR |
| --- | ---: | --- | --- | --- |
| paper-card.png | 184534 | 1400 x 1000 | RGBA | 0 / 0 / 0 / 0 |
| paper-strip.png | 114518 | 2000 x 300 | RGBA | 0 / 0 / 0 / 0 |
| paper-tag.png | 104561 | 520 x 160 | RGBA | 0 / 0 / 0 / 0 |
| stamp-flower.png | 191516 | 420 x 520 | RGBA | 0 / 0 / 0 / 0 |
| washi-rose.png | 79587 | 520 x 140 | RGBA | 0 / 0 / 0 / 0 |
| washi-sage.png | 83782 | 520 x 140 | RGBA | 0 / 0 / 0 / 0 |
| washi-sand.png | 80851 | 520 x 140 | RGBA | 0 / 0 / 0 / 0 |
| postmark.png | 34364 | 520 x 260 | RGBA | 0 / 0 / 0 / 0 |
| doodle-heart.png | 4758 | 420 x 160 | RGBA | 0 / 0 / 0 / 0 |
| ticket-sage.png | 223927 | 520 x 300 | RGBA | 0 / 0 / 0 / 0 |
| dried-flowers.png | 248456 | 700 x 900 | RGBA | 0 / 0 / 0 / 0 |
| paperclip-brass.png | 65626 | 220 x 520 | RGBA | 0 / 0 / 0 / 0 |
| photo-corner-sand.png | 20945 | 160 x 160 | RGBA | 0 / 0 / 0 / 0 |

Total PNG bytes: 1437425. Largest PNG: 248456 bytes.

Raw Python result:

~~~text
Name                        Bytes       Size Mode  Corner alpha (TL TR BL BR)
paper-card.png             184534  1400x1000 RGBA  0 0 0 0
paper-strip.png            114518   2000x300 RGBA  0 0 0 0
paper-tag.png              104561    520x160 RGBA  0 0 0 0
stamp-flower.png           191516    420x520 RGBA  0 0 0 0
washi-rose.png              79587    520x140 RGBA  0 0 0 0
washi-sage.png              83782    520x140 RGBA  0 0 0 0
washi-sand.png              80851    520x140 RGBA  0 0 0 0
postmark.png                34364    520x260 RGBA  0 0 0 0
doodle-heart.png             4758    420x160 RGBA  0 0 0 0
ticket-sage.png            223927    520x300 RGBA  0 0 0 0
dried-flowers.png          248456    700x900 RGBA  0 0 0 0
paperclip-brass.png         65626    220x520 RGBA  0 0 0 0
photo-corner-sand.png       20945    160x160 RGBA  0 0 0 0
PASS: 13/13 exact-size RGBA PNGs; all corners/borders alpha=0; each <=250000 bytes.
Total PNG bytes: 1437425. Largest PNG: 248456 bytes.
~~~

## Transparency and size treatment

The generated images were cropped to visible alpha, sized onto exact requested canvases with transparent insets, and cleaned of near-transparent exterior noise. Proportions were preserved for flowers, clip, postmark, stamp, corner and doodle; plain rectangular paper/tape surfaces were fitted to their intended aspect ratios.
Near-opaque object/paper pixels are made opaque; edge antialiasing and fine stems are retained. Fully transparent pixels have zero RGB. Paper edge RGB is preserved separately during quantisation so deckle fibres do not disappear into a body palette.
The generator returned opaque tape bodies despite the transparency prompt. Pillow remapped those alpha channels to a maximum 153/255 (60 percent opacity) for genuinely translucent washi. The postmark is capped at 102/255 (40 percent ink opacity). Other objects retain ordinary opaque material centres with antialiased contours.
The small paper-tag string hole contains real enclosed transparent pixels (490 at export size); the ticket perforations are also transparent (441 enclosed pixels), as are the paperclip loop interiors. These were checked as enclosed alpha-zero regions rather than white-painted holes.
Adaptive RGB quantisation without dithering was used only where necessary to fit the strict RGBA budget. The large card centre is deliberately very quiet; its finest native-resolution texture is reduced to preserve size and a clean deckle. No output was converted to indexed PNG.

| Asset | Surface colours | Prefilter radius | Max alpha |
| --- | --- | ---: | ---: |
| paper-card.png | 4 | 2.2 | 255 |
| paper-strip.png | 8 | 1.4 | 255 |
| paper-tag.png | original | 0 | 255 |
| stamp-flower.png | 32 | 0.8 | 255 |
| washi-rose.png | original | 0 | 153 |
| washi-sage.png | original | 0 | 153 |
| washi-sand.png | original | 0 | 153 |
| postmark.png | original | 0 | 102 |
| doodle-heart.png | original | 0 | 255 |
| ticket-sage.png | original | 0 | 255 |
| dried-flowers.png | 128 | 0.3 | 255 |
| paperclip-brass.png | original | 0 | 255 |
| photo-corner-sand.png | original | 0 | 255 |

## Preview and visual comparison

Preview directory: C:/Users/bassb/AppData/Local/Temp/claude/s/270958103694/scratchpad/journal-preview/
- journal-intro-events.png / journal-intro-events.jpg: composite recreating the intro and Events card arrangement with the exported pieces.
- comparison-full.jpg / comparison.jpg: composite beside the approved mock, full and lighter viewing sizes.
- source-contact.jpg / final-contact.jpg: source and final asset inspection boards.
- approved-desktop.jpg / approved-mobile.jpg: reduced inspection copies of the approved mock.
- generation-records.json, export-records.json, verification.txt and verification.json: provenance and export/check evidence.
- composite-copy.json: preview-only Thai text.

The composite uses the existing public/scrapbook/gifts/krathong.png and public/scrapbook/xmas/event/backdrop.png; a small existing public/scrapbook/xmas/event/gift.png cut-out supports the Christmas event corner. All page wording, buttons, simple rules, background grain, photo overlays and shadows in the composite are preview-only. They are not baked into the production images.
Pillow/Tahoma and Segoe Print provide approximate preview typography; this is an asset/material composition check, not an HTML/CSS implementation or an exact font reproduction.
Compared the final pieces and the intro/Events composite with both approved mocks. The ivory paper, pale tape, dusty-rose stamp, faded postmark and delicate botanical scale match the direction; no clearly mismatched piece required regeneration. A spacing issue in the preview card was corrected without changing production artwork.
No preview/contact images are stored inside public/. No application code edits or git writes.

## Exact generation prompts

### paper-card.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-d2ec080b-b31d-4a32-b6d2-6599860259a8.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: paper-card.png, target 1400x1000. One blank warm ivory rectangular paper card, broad landscape shape 1.4:1, softly irregular delicate deckle/torn edges ALL FOUR SIDES, narrow white exposed fibres. Fine slightly aged cotton-paper grain, centre very plain and uninterrupted for HTML content; low texture contrast, no lines, no border, no photo inset, no stamps or decorative marks. Not multiple paper layers. Fill 94% width and 92% height.
~~~

### paper-strip.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-b971a9dc-d15d-4cef-8781-09b50eeec2f6.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: paper-strip.png, target 2000x300. One blank warm ivory very long horizontal paper strip, ratio 6.67:1, subtle naturally torn top and bottom edges and short ends, understated white fibres, very plain centre for HTML intro sentence or header navigation. Single flat thin paper strip, no lines or border, not ribbon or tape. Fill 96% width and 80% height.
~~~

### paper-tag.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-21b2a935-7ae4-4a9a-8b5b-67f606f5838f.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: paper-tag.png, target 520x160. One SMALL quiet muted kraft/sand #d7c6ad paper label, long horizontal ratio 3.25:1, approximately rectangular with very slightly softened/torn short edges, plain centre for HTML tag text. ONE small round STRING HOLE at the left, actually punched through with genuine transparent alpha inside the hole, no white disk and NO string attached. Restrained thin paper label, not a bulky luggage tag, no printed border, no metal eyelet. Fill 92% width and 75% height.
~~~

### stamp-flower.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-dfabd6e1-005d-4c0b-a24e-a3316b6e6b14.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: stamp-flower.png, target 420x520. One vintage rectangular POSTAGE STAMP in faded dusty rose #c6a4a0 and warm ivory, upright portrait ratio 0.81:1. Delicately perforated/scalloped paper edge on every side, narrow warm ivory paper border, subtle aged grain. Centre contains an elegant small pressed-flower botanical illustration: tiny ivory baby's-breath blossoms and thin brown dried stems over faded dusty-rose background, fine vintage engraved / botanical print style. ABSOLUTELY NO NUMBERS, DENOMINATION, LETTERS, WORDS, COUNTRY NAME or unreadable fake writing. No cancellation mark on stamp itself. Fill about 86% of canvas.
~~~

### washi-rose.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-40532c19-efd4-4d11-93dd-8732fb160a5b.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: washi-rose.png, target 520x140. One short piece of translucent dusty-rose #c6a4a0 WASHi PAPER TAPE, wide horizontal ratio 3.7:1, natural tiny fibres, plain unprinted muted colour, straight long edges and slightly irregular hand-torn short ENDS. GENUINELY SEMI-TRANSPARENT paper across its entire body, approximately 55-65 percent opaque, background colour can show through. Not an opaque paper label. No decorative pattern. Fill 92% width and 75% height.
~~~

### washi-sage.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-efdbf746-685f-4f1a-90d8-b2c2eca0fdbf.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: washi-sage.png, target 520x140. One short piece of translucent faded-sage #aab4a0 WASHI PAPER TAPE, wide horizontal ratio 3.7:1, natural tiny fibres, plain unprinted muted colour, straight long edges and slightly irregular hand-torn short ENDS. GENUINELY SEMI-TRANSPARENT paper across its entire body, approximately 55-65 percent opaque, background colour can show through. Not an opaque paper label. No decorative pattern. Fill 92% width and 75% height.
~~~

### washi-sand.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-34a74c2c-9e77-49c0-9c63-4224c1412e60.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: washi-sand.png, target 520x140. One short piece of translucent muted-sand #d7c6ad WASHI PAPER TAPE, wide horizontal ratio 3.7:1, natural tiny fibres, plain unprinted muted colour, straight long edges and slightly irregular hand-torn short ENDS. GENUINELY SEMI-TRANSPARENT paper across its entire body, approximately 55-65 percent opaque, background colour can show through. Not an opaque paper label. No decorative pattern. Fill 92% width and 75% height.
~~~

### postmark.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-d84d7230-c006-428e-849d-89ac68b25f12.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: postmark.png, target 520x260. One faded vintage POSTAL CANCELLATION INK MARK ONLY, no stamp or paper. A thin imperfect DOUBLE ROUND CIRCLE at the RIGHT, crossed by four delicate horizontal WAVY LINES extending towards the LEFT. Wide horizontal ratio 2:1. Desaturated warm sepia-brown ink #776659 at about 40 percent opacity, distressed irregular ink transfer, very thin fine lines, organically faded. Genuine transparent alpha within the circle and BETWEEN all ink strokes; only the ink has semi-transparent colour. ABSOLUTELY NO LETTERS, WORDS, CITY NAME, DATE, NUMBERS, stamps, labels, backgrounds or paper. Circle empty inside. Fill 90% width and 75% height.
~~~

### doodle-heart.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-2eace1c3-1097-4267-b75e-ed388723b463.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: doodle-heart.png, target 420x160. One delicate hand-drawn dusty-rose #b98983 ink UNDERLINE ending at the RIGHT in one SMALL OPEN OUTLINE HEART. Wide horizontal 2.625:1. A single thin gently curved horizontal pen stroke occupying about 72 percent of width, ending in a tiny loose heart in the last 15 percent of width. Restrained elegant personal-journal annotation, not a bold cartoon heart, no fill in heart. Natural fine slightly uneven pen pressure and subtle distressed ink texture. Genuine alpha outside ink and inside heart, thin line about 2-3 pixels at final 420px width. Fill about 90% width with ample transparent vertical space.
~~~

### ticket-sage.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-0cc5f89d-e3e5-42d5-a232-cc32c51fafca.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: ticket-sage.png, target 520x300. One blank vintage ticket stub made of pale faded-sage #aab4a0 paper, horizontal rectangle ratio 1.73:1, fine fibrous slightly aged paper. Softly rounded / notched short-side corners, tiny semicircular punched notches down the short ends and a delicate vertical line of true punched perforation holes near the RIGHT quarter. Simple thin unprinted ivory line border allowed, quiet very plain centre. Genuine transparent alpha in notches and punched holes. ABSOLUTELY NO LETTERS, NUMBERS, SERIALS or printed text. Fill 90% width and 82% height.
~~~

### dried-flowers.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-1065fe2f-3417-4a8d-ba8c-dbc333addb41.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: dried-flowers.png, target 700x900. Exactly ONE delicate pressed dried BABY'S BREATH SPRIG, upright portrait ratio 0.78:1, thin warm brown natural branching stems bearing many TINY warm ivory/cream dried blossoms, occasional faded-sage leaf fragments. Narrow airy botanical silhouette, soft dried flower petals with real fine texture, light pale antique botanical herbarium feel. The stalk begins near bottom left and branches gently upward/right, with delicate tiny buds near top. No vase, bouquet wrap, twine, tape, loose flowers, label or additional object. True transparent alpha between EVERY flower and branch, not an opaque white silhouette. No shadows. Fill about 85% width and 90% height.
~~~

### paperclip-brass.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-3035e4b5-a37c-4e19-85d5-4678c5dcbfd0.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: paperclip-brass.png, target 220x520. Exactly ONE classic elongated U-shaped PAPERCLIP of thin antique BRASS wire, upright vertical ratio approximately 0.42:1, seen directly overhead. Outer and inner rounded loops form the recognisable ordinary paperclip, long narrow straight sides, small open end near lower side, slightly worn warm brass #b99d65 metal with natural subtle highlights and patina. Not a bulldog clip, pin, carabiner or binder clip. The centre and space between wire loops MUST be genuinely transparent. No paper attached, no chain, no cast shadow, not glowing. Fill about 60% of width and 88% of height.
~~~

### photo-corner-sand.png

Generated source: C:\Users\bassb\.codex\generated_images\01a257ee-7937-7273-a392-22ae468d45fc\exec-3312bada-7738-4309-ace6-035011c3448e.png

~~~text
Use case: product-mockup. Production raster cut-out for paradisefest HOME TONE 1, a curated quiet vintage personal journal, not loud craft. Match warm ivory #f6f1e7, pale linen #e8dfd0, muted sand #d7c6ad, dusty rose #c6a4a0 and faded sage #aab4a0. Soft diffuse upper-left surface illumination only; gentle real paper/material grain. Exactly ONE isolated object on genuine transparent alpha, fully contained with small transparent margin on ALL sides. Overhead orthographic product photography / scanned journal ephemera, flat front-facing plane, realistic delicate material. NO baked cast shadow or drop shadow, no halo, no glow, no background surface, no checkerboard, no text, letters, numerals, logos, captions, UI or watermark. Asset: photo-corner-sand.png, target 160x160. Exactly ONE small muted SAND #d7c6ad PAPER PHOTO CORNER pocket, square composition. Small roughly right-angled triangular folded paper sleeve / corner mount, long diagonal edge faces down-right, the right angle at top-left. Matte aged ivory-sand paper with subtle grain and a delicate diagonal fold crease showing the small pocket, restrained single layer with no fancy ornament. No photograph, no metal, no text, no shadow beneath it. Genuine transparent alpha outside the triangular paper object, especially bottom-right empty area. Fully contained, fill about 80% width and height, 10% clear margin.
~~~
