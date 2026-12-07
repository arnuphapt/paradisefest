# Christmas wrapping papers

Purpose: ticket 03 of the paradisefest xmas activities spec, phase 1 (wrapped gift box and snow globe).
Spec: plans/spec/2026-12-07_paradisefest-xmas-activities.md; ticket: plans/ticket/2026-12-07_paradisefest-xmas-activities_tickets/03-assets-phase1.md.
Date: 2026-12-08.
Tool: built-in image_gen.imagegen; transparent_background=false.

Palette: cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a.
Style references: public/scrapbook/gifts/*.png and .impeccable/mocks/xmas/ref-1.png through ref-4.png.

## Processing and verification

Opaque RGB 1024x1024 PNG textures for repeat-wrapped gift-box surfaces. Generated as flat, evenly illuminated paper scans.

Seamless processing with existing Pillow and NumPy (no installation): select horizontal/vertical periods by comparing overlapping source strips; wrap-quilt the overlaps using minimum-error dynamic-programming seams with a 5x5 smoothed RGB squared-error cost and matched seam endpoints; resize the quilted tile to 1024x1024; reconcile opposite edges with a 16-pixel cosine-falloff colour correction. This last correction deliberately makes opposing outer rows/columns identical. Mean edge differences are therefore zero; adjacent-pixel differences both inside the texture and immediately beside the edges were also checked. Full 2x2 repeated previews were inspected for broken motifs or visible boundary bands.

Period sizes before resizing (pixels): tartan 815x815; snowflake 684x677; kraft 853x851; pine 861x779.

MAD is the mean absolute RGB-channel difference in 8-bit levels (0-255). LR/TB compare opposite edges. Interior X/Y compare every adjacent column/row. Near-edge X/Y compare the first and last adjacent column/row pairs.

2x2 previews are 2048x2048 RGB PNGs, stored at:

- C:/Users/bassb/AppData/Local/Temp/claude/s/270958103694/scratchpad/wrap-tiles/tartan-2x2.png
- C:/Users/bassb/AppData/Local/Temp/claude/s/270958103694/scratchpad/wrap-tiles/snowflake-2x2.png
- C:/Users/bassb/AppData/Local/Temp/claude/s/270958103694/scratchpad/wrap-tiles/kraft-2x2.png
- C:/Users/bassb/AppData/Local/Temp/claude/s/270958103694/scratchpad/wrap-tiles/pine-2x2.png

## Files and exact prompts

### tartan.png

Dimensions: 1024x1024. Mode: RGB. Tool: image_gen.imagegen. Date: 2026-12-08.
Use: ticket 03, xmas activities phase 1; repeat wrapping-paper texture for the gift box.

Exact prompt:

```text
Use case: product-mockup. Asset type: SEAMLESS TILEABLE WRAPPING-PAPER TEXTURE for a 3D gift box, exactly 1024x1024 square, opaque RGB, full bleed. Flat directly overhead scan of real matte printed paper. This is ONLY a uniform material texture, not a tabletop photo, not a cut-out, not a sheet with visible edges, not a product mockup. Seamless periodic print: motifs and print bands continue correctly across every edge. Approximately SIX pattern repeats across the full width, moderately small print. Warm vintage subtle real paper fibres and softly faded pigment, cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Completely EVEN neutral diffuse lighting; no directional light falloff, shadows, vignette, border, folds, creases, tears, curled corners or perspective. NO text, letters, numbers, logos, signatures, watermarks or readable print. No objects lying on the paper.
PATTERN: Classic Christmas TARTAN PLAID in cranberry red and deep forest green, crossed cream bands and very THIN antique gold lines, about six small plaid repeat units in each direction. Printed woven-paper texture, not actual folded cloth. Crisp consistent orthogonal line rhythm and identical period throughout; no snowflakes, no motifs beyond tartan.
```

### snowflake.png

Dimensions: 1024x1024. Mode: RGB. Tool: image_gen.imagegen. Date: 2026-12-08.
Use: ticket 03, xmas activities phase 1; repeat wrapping-paper texture for the gift box.

Exact prompt:

```text
Use case: product-mockup. Asset type: SEAMLESS TILEABLE WRAPPING-PAPER TEXTURE for a 3D gift box, exactly 1024x1024 square, opaque RGB, full bleed. Flat directly overhead scan of real matte printed paper. This is ONLY a uniform material texture, not a tabletop photo, not a cut-out, not a sheet with visible edges, not a product mockup. Seamless periodic print: motifs and print bands continue correctly across every edge. Approximately SIX pattern repeats across the full width, moderately small print. Warm vintage subtle real paper fibres and softly faded pigment, cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Completely EVEN neutral diffuse lighting; no directional light falloff, shadows, vignette, border, folds, creases, tears, curled corners or perspective. NO text, letters, numbers, logos, signatures, watermarks or readable print. No objects lying on the paper.
PATTERN: Solid dark FOREST-GREEN paper printed with SMALL SIMPLE CREAM AND ANTIQUE GOLD SIX-ARMED SNOWFLAKES, distributed evenly in an understated regular repeat. Around six motifs fit across, each separated by generous flat green negative space. Fine matte paper fibre, tiny warm gold print without glare.
```

### kraft.png

Dimensions: 1024x1024. Mode: RGB. Tool: image_gen.imagegen. Date: 2026-12-08.
Use: ticket 03, xmas activities phase 1; repeat wrapping-paper texture for the gift box.

Exact prompt:

```text
Use case: product-mockup. Asset type: SEAMLESS TILEABLE WRAPPING-PAPER TEXTURE for a 3D gift box, exactly 1024x1024 square, opaque RGB, full bleed. Flat directly overhead scan of real matte printed paper. This is ONLY a uniform material texture, not a tabletop photo, not a cut-out, not a sheet with visible edges, not a product mockup. Seamless periodic print: motifs and print bands continue correctly across every edge. Approximately SIX pattern repeats across the full width, moderately small print. Warm vintage subtle real paper fibres and softly faded pigment, cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Completely EVEN neutral diffuse lighting; no directional light falloff, shadows, vignette, border, folds, creases, tears, curled corners or perspective. NO text, letters, numbers, logos, signatures, watermarks or readable print. No objects lying on the paper.
PATTERN: Natural warm BROWN KRAFT PAPER with TINY WHITE FIVE-POINT STARS AND DOTS, six small repeating clusters across. Subtle visible kraft fibres. Restrained sparse print, mostly plain warm kraft background, no large stars or gold foil, no other motifs.
```

### pine.png

Dimensions: 1024x1024. Mode: RGB. Tool: image_gen.imagegen. Date: 2026-12-08.
Use: ticket 03, xmas activities phase 1; repeat wrapping-paper texture for the gift box.

Exact prompt:

```text
Use case: product-mockup. Asset type: SEAMLESS TILEABLE WRAPPING-PAPER TEXTURE for a 3D gift box, exactly 1024x1024 square, opaque RGB, full bleed. Flat directly overhead scan of real matte printed paper. This is ONLY a uniform material texture, not a tabletop photo, not a cut-out, not a sheet with visible edges, not a product mockup. Seamless periodic print: motifs and print bands continue correctly across every edge. Approximately SIX pattern repeats across the full width, moderately small print. Warm vintage subtle real paper fibres and softly faded pigment, cranberry #8e2a2a, forest #2f5a3a, kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Completely EVEN neutral diffuse lighting; no directional light falloff, shadows, vignette, border, folds, creases, tears, curled corners or perspective. NO text, letters, numbers, logos, signatures, watermarks or readable print. No objects lying on the paper.
PATTERN: Warm CREAM PAPER with SMALL HAND-PRINTED FOREST-GREEN PINE SPRIGS and little clusters of CRANBERRY RED BERRIES. Delicate vintage botanical block-print, small isolated sprigs arranged in a consistent evenly spaced repeating field, approximately six repeat units across. Mostly cream negative space, subtle matte paper fibres.
```

## Optimisation 2026-12-08

Ticket 03 load-budget optimisation. These entries supersede the original dimensions/mode above. Existing Pillow 13.0.0 FASTOCTREE palette quantisation, no dithering, optimize=True, no installs. Quantisation preserves the photographic print and fibre treatment; native 100% crops and native-resolution 2x2 before/after comparisons were inspected. 1024px trials could not meet 300,000 bytes for tartan/pine, so only those two use LANCZOS resizing to 768px. After resizing, matching opposite edge pixels were averaged before quantisation; deterministic non-dithered mapping preserves exactly equal opposite RGB edges. All files remain opaque PNG with their existing filenames; mode P is indexed RGB colour without transparency.

- tartan.png - 2026-12-08: 1939909 -> 279205 bytes; 768x768; mode P; FASTOCTREE 64-colour palette, optimize=True; LANCZOS 1024 -> 768; L/R and T/B edge MAD 0.0000. Before/after 2x2 comparison: C:\Users\bassb\AppData\Local\Temp\claude\s\270958103694\scratchpad\wrap-tiles\tartan-after-2x2.png.
- snowflake.png - 2026-12-08: 1403932 -> 242076 bytes; 1024x1024; mode P; FASTOCTREE 256-colour palette, optimize=True; 1024 retained; L/R and T/B edge MAD 0.0000. Before/after 2x2 comparison: C:\Users\bassb\AppData\Local\Temp\claude\s\270958103694\scratchpad\wrap-tiles\snowflake-after-2x2.png.
- kraft.png - 2026-12-08: 1716411 -> 265350 bytes; 1024x1024; mode P; FASTOCTREE 256-colour palette, optimize=True; 1024 retained; L/R and T/B edge MAD 0.0000. Before/after 2x2 comparison: C:\Users\bassb\AppData\Local\Temp\claude\s\270958103694\scratchpad\wrap-tiles\kraft-after-2x2.png.
- pine.png - 2026-12-08: 1897198 -> 210892 bytes; 768x768; mode P; FASTOCTREE 256-colour palette, optimize=True; LANCZOS 1024 -> 768; L/R and T/B edge MAD 0.0000. Before/after 2x2 comparison: C:\Users\bassb\AppData\Local\Temp\claude\s\270958103694\scratchpad\wrap-tiles\pine-after-2x2.png.
