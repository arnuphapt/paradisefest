# Christmas scrapbook assets

Date: 2026-12-07
Tool: built-in image_gen.imagegen, transparent_background=true. One generation call per asset; paperclip, twine bow and cream snowflake were regenerated to remove unwanted decoration.

Style references inspected before generation: .impeccable/mocks/xmas/ref-1.png through ref-4.png. These were visual references, not edit targets.

## Final processing

Python 3.14 with existing Pillow 13.0.0; no installation. Removed low-alpha (<32) generation residue, made near-opaque (>=240) material pixels opaque, cropped to the alpha bounding box, and placed centrally on a new RGBA canvas with transparent margins. The three washi strips were resized to fill 95% width and 90% height, and their alpha scaled to a maximum and centre value of 205. Other assets preserve aspect ratio and fit within 94% width / 92% height without upscaling. Fully transparent pixels have RGBA (0,0,0,0). No cast shadows were added.

## Files and final prompts

### scrap-red.png

Dimensions: 1536x1024. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One cranberry red paper scrap, subtle tone-on-tone snowflakes and tiny speckle print. Landscape 1536x1024 canvas. Hand-torn slightly wavy irregular rectangle, four torn edges with visible white paper fibre core, fills about 92% width and 87% height. No folds or layered papers.

### scrap-green.png

Dimensions: 1536x1024. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One forest green paper scrap with a fine muted pale pine-branch print. Landscape 1536x1024 canvas. Hand-torn slightly wavy irregular rectangle, four torn edges with visible white paper fibre core, fills about 92% width and 87% height. No folds or layered papers.

### scrap-blue.png

Dimensions: 1536x1024. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One vintage red, forest-green and cream tartan plaid paper scrap. Printed paper, not fabric. Landscape 1536x1024 canvas. Hand-torn slightly wavy irregular rectangle, four torn edges with visible white paper fibre core, fills about 92% width and 87% height. No folds or layered papers.

### scrap-pink.png

Dimensions: 1536x1024. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One plain kraft brown paper scrap with faint natural fibres. No pattern. Landscape 1536x1024 canvas. Hand-torn slightly wavy irregular rectangle, four torn edges with visible white paper fibre core, fills about 92% width and 87% height. No folds or layered papers.

### tape-blue.png

Dimensions: 2172x724. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One horizontal cream washi tape strip printed with small forest-green pine trees. Wide 3:1 canvas, one long horizontal strip itself about 3:1, fills most of frame, both short ends torn in small zigzags, top/bottom nearly straight with fibre texture. Thin translucent washi body, target alpha 205/255 at centre, printed design visible, unrolled flat.

### tape-yellow.png

Dimensions: 2172x724. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One horizontal cream washi tape strip printed with small antique-gold five-point stars and dots. Wide 3:1 canvas, one long horizontal strip itself about 3:1, fills most of frame, both short ends torn in small zigzags, top/bottom nearly straight with fibre texture. Thin translucent washi body, target alpha 205/255 at centre, printed design visible, unrolled flat.

### tape-pink.png

Dimensions: 2172x724. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One horizontal red and cream gingham plaid washi tape strip. Wide 3:1 canvas, one long horizontal strip itself about 3:1, fills most of frame, both short ends torn in small zigzags, top/bottom nearly straight with fibre texture. Thin translucent washi body, target alpha 205/255 at centre, printed design visible, unrolled flat.

### paperclip.png

Dimensions: 1024x1536. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Product photograph of EXACTLY ONE PLAIN unadorned antique brass metal paperclip. Classic slim nested oval wire stationery paperclip, vertical. Absolutely NO decorations attached: no ribbon, bow, flower, foliage, berries, holly, Christmas ornaments, tag or charm. ONLY bare brass wire, every gap between wires transparent. Straight overhead, centered with 6% empty transparent margin. 1024x1536 portrait canvas. Soft warm top-left lighting, realistic brass texture. Real alpha transparent background. NO surface, cast shadow, text, logo, watermark, or additional object.

### dried-flowers-a.png

Dimensions: 1024x1536. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One vertical sprig cluster: a realistic pine branch, exactly two forest-green die-cut paper holly leaves with embossed veins, and one bunch of glossy cranberry red berries. Stems joined at the bottom. Canvas aspect 1024:1536.

### dried-flowers-b.png

Dimensions: 1024x1536. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One vertical realistic pine sprig with one small natural brown pinecone and a few glossy cranberry red berries, joined at the bottom. No flowers. Canvas aspect 1024:1536.

### daisy.png

Dimensions: 1254x1254. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One symmetrical six-armed laser-cut natural wooden snowflake, light birch plywood, fine visible grain, subtle dark laser-cut edges and open transparent gaps. No flower. Canvas aspect 1254:1254.

### gift-box.png

Dimensions: 1254x1254. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One small gift box wrapped in vintage cranberry red, forest-green and cream tartan paper, cranberry satin ribbon and bow, blank kraft tag hanging on natural jute twine. Three-quarter top view showing the top and two sides, with no ground beneath. Canvas aspect 1254:1254.

### twine-bow.png

Dimensions: 1254x1254. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Product photograph of ONLY ONE SIMPLE BOW TIED FROM NATURAL JUTE TWINE. Exactly two small oval twine loops, one central knot and two loose tails, coarse tan twisted fibre. The twine itself is the entire object; no decoration whatsoever. NO flowers, poinsettia, pine, pinecone, holly, greenery, berries, leaves, ribbon, wreath, ornaments or tag. Open gaps between the twine are fully transparent. Straight overhead, centered, fits square canvas with small transparent margin. Warm softly lit top-left, realistic fibrous jute. Real transparent alpha background. NO drop shadow, surface, letters or watermark.

### baker-twine.png

Dimensions: 2172x724. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One loose horizontal length of red-and-white striped baker's twine, gently wavy across the canvas, natural twisted cotton cord, no bow, no knots. Cord spans most of the width. Canvas aspect 2172:724.

### tag-kraft.png

Dimensions: 1024x1536. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One blank vertical kraft shipping tag, clipped top corners, reinforced hole ring at the top and a natural jute twine loop through it. Large completely plain kraft surface for later text overlay. Transparent hole and gaps. Canvas aspect 1024:1536.

### star-gold.png

Dimensions: 1254x1254. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One single small five-point antique-gold chipboard star with slight fine glitter, thick real paperboard, warm muted metallic surface. Canvas aspect 1254:1254.

### photo-corner.png

Dimensions: 1254x1254. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Use case: product-mockup. Asset type: isolated Christmas scrapbook cutout PNG. Vintage warm photographic craft-material realism, real paper fibre and print texture, not vector, not cartoon. Palette cranberry #8e2a2a/#a3302c, forest #2f4f33/#3f6b43, kraft #c9a67a, cream #f3ead8, antique gold #c9a24a. Soft top-left lighting, matte materials unless explicitly metallic, satin or glossy berries. Single centred object on REAL alpha transparency, no background, no table, no cast shadow, no drop shadow, no glow, no checkerboard drawn into the image. Small transparent margin on every side. No text, letters, numbers, logos or watermarks. Camera straight above, object plane parallel to image, unless gift box specifies three-quarter top view. One antique-gold metal photo corner, right-angle triangular sleeve with delicate decorative edge, its 90-degree outer corner pointing to the TOP LEFT, horizontal top edge and vertical left edge. Subtle embossed ornament, hollow diagonal lip for a photograph. One corner only. Canvas aspect 1254:1254.

### snowflake-cream.png

Dimensions: 1254x1254. Tool: image_gen.imagegen. Date: 2026-12-07.

Prompt:

Product photograph of one SIMPLE SIX-ARMED CREAM FELT SNOWFLAKE cut from thick off-white wool felt. Entire object is uniform warm ivory #f3ead8, including all edges. Six radial straight arms with simple forked tips. Visible subtle fluffy wool fibres. NO brown edges, no wooden backing, no gold outline, no second layer, no glitter, no other decoration. All gaps transparent. Straight overhead, centered with 5% transparent margin, square canvas. Matte material, soft top-left lighting. Real alpha transparency, NO cast shadow, surface, text, logo or watermark.

## Additional Christmas decorations

Date: 2026-12-07. Tool: built-in image_gen.imagegen, transparent_background=true.

Fifteen additional photographic cutouts matching the existing assets and ref-1.png through ref-4.png. Python/Pillow processing: remove low-alpha generation residue (<32), normalize near-opaque material pixels (>=240) to 255, crop to the alpha bounds, resize proportionally to the required canvas with transparent margins, center, and save RGBA PNG. Maximum object bounds are 94% canvas width and 92% height; ornaments use 98% height so the closed jute loops reach close to the top edge. Fully transparent pixels have RGBA (0,0,0,0). No shadows or backgrounds were added. Existing PNG assets are unchanged.

Exact prompts follow. Each asset used one generation call with transparent_background=true.

### ornament-red.png

Dimensions: 1024x1536. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
One single PLAIN glossy cranberry red GLASS spherical Christmas bauble, smooth undecorated glass with a gentle softbox highlight; one plain antique gold crimped cap at its top, short narrow natural jute hanging loop attached to the cap. No patterns, printed motifs, bow, leaves or extra ornaments. Vertical portrait canvas 1024x1536. The short closed jute loop reaches nearly to the TOP edge, leaving only a small transparent safety margin; empty space inside loop transparent. Bauble centered below loop. Entire sphere and cap visible.
```


### ornament-gold.png

Dimensions: 1024x1536. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
One single spherical ANTIQUE GOLD GLITTER bauble, fine warm muted gold glitter texture; one plain antique gold crimped cap at its top, short narrow natural jute hanging loop attached to the cap, same simple construction as a classic glass bauble. No bow, leaves, pattern, stand or extra ornaments. Vertical portrait 1024x1536. The short closed jute loop reaches nearly to the TOP edge, leaving a small transparent safety margin. Empty loop hole transparent. Entire globe and cap visible.
```


### ornament-plaid.png

Dimensions: 1024x1536. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
One single spherical FABRIC-COVERED bauble in vintage cranberry red, forest green and cream TARTAN plaid, subtle real woven fabric texture neatly fitted to the sphere; one plain antique gold crimped cap at its top and a short narrow natural jute hanging loop, the same simple classic bauble construction. No bow, foliage or other objects. Vertical portrait 1024x1536. The short closed jute loop reaches nearly to the TOP edge, leaving a small transparent safety margin, loop hole transparent. Entire globe and cap visible.
```


### candy-cane.png

Dimensions: 1024x1536. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
One classic red-and-cream white striped candy cane, vertical with a curved hook at its top, tied with ONE SMALL FOREST-GREEN RIBBON BOW just below the curve. Real smooth hard sugar material with understated soft shine and cloth ribbon texture. No holly, pine, berries, tag or other decoration. Portrait 1024x1536. Complete candy cane, bow and tails visible with small transparent margin.
```


### bells.png

Dimensions: 1254x1254. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly TWO antique gold metal JINGLE BELLS, round hollow slotted bells with small dark slits, tied together by ONE CRANBERRY VELVET RIBBON BOW. Fine real brushed antique metal and soft velvet fibres. No flowers, pine, holly, leaves, tag or extra bells. Square 1254x1254; compact centered pair of bells below bow, entirely visible.
```

### poinsettia.png

Dimensions: 1254x1254. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE red POINSETTIA flower rosette with small central golden yellow bead-like stamens and a few green leaves behind the red bracts. Slightly PAPER-LIKE realistic craft flower, fine embossed veins and subtle matte fibres, rich cranberry petals. No pot, no stem bouquet, no pine, no berries, no ribbon. Square 1254x1254, whole rosette and leaves centered and visible.
```


### gingerbread.png

Dimensions: 1024x1536. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE GINGERBREAD MAN COOKIE, warm natural baked brown biscuit, rounded head, two arms and two legs, realistic lightly porous baked surface. Simple WHITE ICING details only: two round eyes, a small curved smile, three round buttons, narrow icing cuffs on arms and legs. No writing, lettering, clothes, hat, bow or other object. Portrait 1024x1536, complete upright cookie centered with a transparent margin.
```


### mitten.png

Dimensions: 1024x1536. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE RED KNITTED MITTEN, vertical with one thumb projecting gently to a side and a ribbed cuff at bottom. Thick natural wool yarn with visible knit stitches, cranberry red with ONE CREAM SNOWFLAKE KNITTED PATTERN on the back and cream trim at cuff. No hand inside, no second mitten, no hanger, no tag, no letters or numbers. Portrait 1024x1536. Whole mitten with natural soft fibre edge.
```


### pinecone.png

Dimensions: 1254x1254. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE natural brown pinecone with open overlapping woody scales and SLIGHTLY FROSTED CREAM WHITE TIPS, restrained fine frost just on scale edges. Detailed real pinecone texture, compact single pinecone viewed overhead with its long axis roughly vertical. No separate snow pile, foliage, needles, berries, ribbon, string or extra cone. Square 1254x1254, entirely visible.
```


### postage-stamp.png

Dimensions: 1024x1536. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE vintage PORTRAIT POSTAGE STAMP made of cream aged paper with genuine perforated scalloped paper edges, blank cream border surrounding an old-fashioned muted printed ILLUSTRATION OF A ROBIN ON A SNOWY BRANCH. The robin has a little warm red breast, snowy branch and muted soft forest background inside the printed stamp only. The entire stamp including all edges is isolated on transparency. ABSOLUTELY NO TEXT OR NUMBERS of any kind: no country name, postage price, date, currency, denominations, title, letters, initials, words, signature, cancellation mark or watermark. Leave all borders plain blank cream. Not a postcard or envelope. Portrait 1024x1536.
```

### sheet-music.png

Dimensions: 1536x1024. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE landscape torn scrap of AGED CREAM SHEET-MUSIC PAPER, warm faded cream paper with real fibres, irregular hand-torn edges and visible white paper core. Several horizontal five-line musical STAVES with dark printed MUSICAL NOTEHEADS, STEMS AND BEAMS ONLY. No words, no title, no lyrics, no letters, no composer, no numbers, no page number, no chord symbols, no dynamic marks, no tempo marks, no clefs, no watermark. The musical notation is the only print. No layered scraps or decorative props. Landscape 1536x1024; slightly wavy torn rectangle filling most of frame.
```


### wax-seal.png

Dimensions: 1254x1254. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE ROUND CRANBERRY RED WAX SEAL with one EMBOSSED FIVE-POINT STAR at its centre. Softly irregular round wax perimeter, raised wax lip, subtle satin sheen and real wax texture. Star symbol only, no lettering, initials, crest, ribbon, string, envelope, document or metal stamp tool. Square 1254x1254, flat overhead, complete isolated seal.
```


### orange-cinnamon.png

Dimensions: 1254x1254. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE DRIED ORANGE SLICE with translucent amber orange segments and dark warm rind, paired with exactly TWO short natural cinnamon sticks tied together with thin natural jute twine, resting diagonally across the lower part of the slice as one compact connected arrangement. Real dried citrus texture and rolled cinnamon bark. No pine, leaves, berries, stars, ribbon, extra fruit or extra cinnamon sticks. Square 1254x1254. Entire slice, both stick ends and twine visible, transparent gaps around and between objects.
```


### garland.png

Dimensions: 2172x724. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE HORIZONTAL PINE GARLAND SWAG, loose natural forest-green pine needles, a few clusters of cranberry red berries, several small natural pinecones and a few TINY ANTIQUE-GOLD JINGLE BELLS nestled among the needles. Gentle downward curve at centre; both ends naturally taper to fine sparse needles. Suitable to drape along the top edge of a web panel. The garland spans most of a WIDE 2172x724 canvas, small transparent margin, whole tapered ends visible. No bows, text banners, baubles, giant bells, hanging strings, wreath, frame, ground surface or separate loose props. Natural realistic branches and berries, transparent gaps between needles. One connected horizontal swag.
```


### holly-sprig.png

Dimensions: 1254x1254. Mode: RGBA. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact prompt:

```text
Use case: product-mockup. Asset type: isolated photographic Christmas scrapbook decoration PNG, a SINGLE object/group as specified below. Match a warm vintage handmade material world: cranberry #8e2a2a, forest green #2f5a3a, natural kraft #d2b48c, cream #f6efe0, antique gold #d9b45a. Real tactile materials with natural fibre, grain and slight wear. Photographic cut-out, not flat vector, not cartoon, not a painted scene. Soft top-left lighting, warm and restrained; matte unless the subject explicitly requires glossy glass, glitter, wax or shiny leaves. View directly straight-on from ABOVE, with the object plane parallel to the image plane. Centered and completely visible, small transparent margin on all sides. TRUE ALPHA TRANSPARENT BACKGROUND: every pixel outside the object must be fully transparent, including holes and gaps. No background, surface, backdrop, desk, ground plane, checkerboard drawing, cast shadow, drop shadow, ambient shadow halo, reflection beneath the object, glow or vignette. No text, letters, numbers, logos, signatures or watermarks. No extra decorations or objects beyond those explicitly requested. 
Exactly ONE compact HOLLY SPRIG of exactly TWO GLOSSY FOREST-GREEN HOLLY LEAVES and exactly THREE ROUND CRANBERRY RED BERRIES attached at their base. Real pointed scalloped leaf edges, visible embossed natural veins and subtle glossy highlights. No extra leaves or berries, no pine needles, flower, ribbon, twine, snow or other objects. Square 1254x1254, a single compact centered sprig.
```
