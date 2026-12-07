# Gift catalogue photographs

Date: 2026-12-07
Tool: built-in image_gen.imagegen; transparent_background=false.
Final files: opaque RGB PNG, 1536x1024 landscape.

Photographs were visually checked in their original landscape shape and with a centered square crop. The xmas photo was reframed with image_gen.imagegen for more breathing room. Final dimensions and RGB mode were normalized using the existing Python/Pillow installation.

Year-round photos use neutral settings; xmas.png is the dedicated Christmas scene. The question marks and hearts are requested graphic symbols.

## Files and exact final prompts

### krathong.png

Dimensions: 1536x1024. Mode: RGB. Tool: image_gen.imagegen. Date: 2026-12-07.

Exact final prompt:

```text
Use case: product-mockup. Create one REAL PHOTOGRAPH, not an illustration, not a scrapbook layout, not a cutout. Final canvas exactly 1536x1024 landscape 3:2, fully opaque RGB photograph filling the whole canvas. No transparent pixels, no frame, no border. A beautifully photographed small handmade gift subject, centered with generous breathing room on ALL four sides. Keep the entire essential subject in the central 60% width and central 75% height so both 3:2 and centered near-square object-fit:cover crops work. Do not crop the main object or its important details. Real physical material texture, subject sharp, soft shallow-depth-of-field backdrop, soft window light from the upper-left, warm slightly faded vintage film colour, restrained delicate grain. Warm neutral tabletop still life on linen, kraft, pale wood or cream cloth unless the subject explicitly specifies water. Background completely NON-CHRISTMAS except the dedicated Christmas gift photo: no pine, holly, snow, ornaments, tartan, candy canes, Christmas tree, fairy-light holiday decor, or seasonal embellishments. No people's faces, no recognizable people. NO TEXT OR LETTERS ANYWHERE: no words, captions, logos, numbers, card titles, readable print, packaging marks, watermarks or signature. Only the specifically requested question-mark or heart symbols may appear; these are simple drawings, not writing. Do not add unrequested props that compete with the one subject.
SUBJECT: A traditional Thai banana-leaf krathong, folded pointed green banana leaves in a round floating vessel, golden marigolds and a purple orchid, ONE lit candle and EXACTLY THREE incense sticks. It is floating on dark calm water with soft warm amber bokeh reflections in the distance. Sharp krathong and natural candle flame; background softly blurred. Candle light balanced with soft top-left ambient light. This photograph is a waterside still life, not a tabletop scene. No text on incense, no background people, no Christmas objects.
```


### xmas.png

Dimensions: 1536x1024. Mode: RGB. Tool: image_gen.imagegen. Date: 2026-12-07.

Sequence: initial generation using the original prompt reproduced at the end of the final edit prompt below, then a framing edit using that generated image as the reference.

Initial edit-reference image: C:\Users\bassb\.codex\generated_images\01a24dbf-ea86-7692-91c2-6842173de5e6\exec-2cb6e498-5f0e-4e81-882b-a9745a94d7e7.png

Exact final prompt:

```text
Edit the supplied photograph. Keep EXACTLY the same subject, material, colour, warm vintage photographic style, top-left soft window lighting and warm neutral setting. WIDEN THE CAMERA FRAMING substantially: pull the camera back about 40 percent so the entire subject arrangement is smaller and centered. The complete object including EVERY protruding paper corner, flower, stem, twine tail, pine tip, bow or card corner must fit within the CENTRAL 50 PERCENT OF THE IMAGE WIDTH and CENTRAL 65 PERCENT OF THE HEIGHT. Leave generous real photographic background space on all sides. The purpose is a CENTERED SQUARE CROP of this 1536x1024 landscape photograph that still shows the complete subject with breathing room. Do not change subject proportions. Extend the existing photographic background naturally, not a solid-colour border, not a pasted inset. The main arrangement is one centered group. No second object, duplicate, frame or border. Real opaque photograph 1536x1024. No text, letters, words, logos, numbers, card titles, Roman numerals, watermark or readable print. Preserve the requested question-mark/heart symbols only. Keep the tartan gift box, cranberry bow, blank kraft tag and little pine sprig together INSIDE the central crop-safe region.
Original subject and photographic constraints to preserve:
Use case: product-mockup. Create one REAL PHOTOGRAPH, not an illustration, not a scrapbook layout, not a cutout. Final canvas exactly 1536x1024 landscape 3:2, fully opaque RGB photograph filling the whole canvas. No transparent pixels, no frame, no border. A beautifully photographed small handmade gift subject, centered with generous breathing room on ALL four sides. Keep the entire essential subject in the central 60% width and central 75% height so both 3:2 and centered near-square object-fit:cover crops work. Do not crop the main object or its important details. Real physical material texture, subject sharp, soft shallow-depth-of-field backdrop, soft window light from the upper-left, warm slightly faded vintage film colour, restrained delicate grain. Warm neutral tabletop still life on linen, kraft, pale wood or cream cloth unless the subject explicitly specifies water. Background completely NON-CHRISTMAS except the dedicated Christmas gift photo: no pine, holly, snow, ornaments, tartan, candy canes, Christmas tree, fairy-light holiday decor, or seasonal embellishments. No people's faces, no recognizable people. NO TEXT OR LETTERS ANYWHERE: no words, captions, logos, numbers, card titles, readable print, packaging marks, watermarks or signature. Only the specifically requested question-mark or heart symbols may appear; these are simple drawings, not writing. Do not add unrequested props that compete with the one subject.
SUBJECT: One small gift box wrapped in vintage red/forest-green/cream TARTAN paper with a CRANBERRY SATIN BOW and matching ribbon, a completely BLANK kraft tag on natural jute twine. One natural pine sprig rests beside it. This is the ONE Christmas-themed photo. Gift centered on warm pale wood with cream cloth, warm softly blurred background, three-quarter top view showing top and sides. Entire gift, bow, tag and little sprig fit within the central crop-safe area. No text, print, logos, numbers or writing on the tag.
```


