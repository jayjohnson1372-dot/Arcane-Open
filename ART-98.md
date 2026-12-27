# The Arcane Open · Build 98 artwork

The new drawings were made with the built-in image generation tool using the existing game art as references. The running game plays registered sprite frames. It does not generate art during play.

## Game files

Paths are relative to the source archive.

| File | What it contains |
|---|---|
| `work/art/art-238.webp` | The 512 × 256 burrow, with a low earthen lip and grass clumps |
| `work/art/art-240.webp` | Six existing wake-up drawings, twelve new right-profile swing drawings and eight new dive drawings |
| `work/art/art-418.png` | Repainted forest bank with the guardian rooted in the same grass as the Glade |
| `work/art/art-429.png` | The guardian in the tree deal scene |
| `work/art/art-495.webp` | Four wing positions for each butterfly and four turning leaf frames |

The source sheets and the guardian study are under `design/98`. The bank and deal scene already use the full original PNGs. To repack the three sprite sheets, install the Node package `sharp` and run `node design/98/pack.cjs`. It writes to a separate `repacked` directory and compares each result with the shipped file. The game build uses the final art directly.

## Registration notes

- The gopher sheet has six columns of 320 × 320 cells. Its foot origin is (144, 272). The painted contact frame is cell 6, zero-based. The center of the club head is 138 pixels forward and 9 pixels above the origin. Mirror the complete pose around the foot origin for a left-handed view.
- The rear dive occupies cells 18 through 25. The rising tail connects the crouch, push-off and kick. Once the gopher clears the front bank, the foreground soil hides each successive part of his body. See `work/gopher.js` for cel exposure, the lip contour and the return path.
- The butterflies and leaf occupy three rows of four 96 × 96 cells. The pennant and fountain each use 24 frames drawn into reusable sheets. The tree uses the same sixteen light levels in the Glade and the offer screen. The eyes brighten first, followed by the hollow in the trunk.

## Generation prompts

### Side-profile swing

```text
Use case: illustration-story. Production sprite sheet. Image 1 row THREE is the model for the exact side silhouette, proportions, fur and direction. Image 2 is the model for paws, expression, club and color only. Draw exactly 12 sequential full-body 2D game sprites in a REGULAR 4 columns by 3 rows grid of identical square slots, landscape image 4:3. Transparent background, empty gutters, no cropping, no type or gridlines. The same chunky furry chestnut brown gopher in ALL twelve slots. Angry golf swing, fully SIDE ON looking RIGHT just like row three of image one. True 90 degree SIDE PROFILE only, facing EAST with ONE EYE and one rounded ear visible, nose jutting far to the RIGHT edge of the head, tiny tail at LEFT, two little front teeth at the right, plump bent legs and feet pointing right, no clothes. DO NOT show the viewer his face or chest. Hands together on the grip of one short steel golf iron, very clear continuous thin shaft and a silver wedge clubhead. No ball. In every frame same size, feet on same baseline, whole figure with space on every side including club. Camera completely fixed.
Pose sequence in reading order. Top row: addressing, holding club angled down to ground on his right; taking it back to his feet; pulling club down to the left; swinging it back horizontal to left. Middle row: winding it high back to upper left; top of backswing up above his shoulder; downstroke out to the left; striking down-right at ground to his RIGHT. Bottom row: club through low on right; horizontal on right; rising diagonally up right; follow through high to right watching the shot. Preserve exactly the same right-facing profile and angry scowl throughout. Expressive 2D hand inked cel shaded game, broad warm chocolate contour lines, soft highlights, simple clean fur shapes. No other objects, no scene, no effects, no motion lines, no shadows below feet. No front or three-quarter poses.
```

### Rear dive

```text
Use case: illustration-story. Transparent 2D animation sheet for the small chunky angry chestnut gopher in the two reference sheets, especially the straight BACK VIEW in row FIVE of image 1. EXACTLY EIGHT full body poses in a clean even grid, FOUR columns TWO rows, wide landscape image ratio 2:1. All eight seen directly FROM BEHIND facing away from camera, like looking north in a top down game. No faces. He is going to DIVE down into a tunnel. Draw the character ONLY, completely visible in mid-air with a lot of clean space between every pose, nothing else. No tunnel, no ground, no mask or shadow, no club, no text. Keep the same little round ears, tiny round furry light brown pompom tail, round brown bottom, two chunky little hind feet, dark paw pads, warm chestnut fur, 2D ink contours and highlights. Silhouette readable at 90px. 
Top row, one pose per square, from left: 1. standing fully upright with back to us. 2. half crouching on haunches; 3. deep crouch squatting low bending forwards, ears still just visible; 4. lifting off, nose pointing DOWN away from viewer, rump and round tail toward us. 
Bottom row 5. rolling forward over, rear feet tuck under, back to us, round rear end up. 6. upside down diving straight DOWN HEAD FIRST, head at bottom, tail high and hind feet kicking UP into air like a handstand. 7. same head-first downward dive, feet extended high above rump and one bent. 8. downward dive with paws held close together pointing upward. Keep rear view facing away in EVERY pose. Feet soles facing viewer as he dives. Full figure in every frame, no crop. All the same physical size and character. Follow the model, no outlines around the squares, no environmental elements. Transparent.
```

### Burrow

```text
Use case: precise-object-edit. Make a fresh higher resolution, hand inked 2D game sprite version of just the single EMPTY gopher burrow in reference 1, with an opening wide enough to fit the large chunky gopher in reference 2. Use image 2 only as a style guide. No character whatsoever. Transparent asset, WIDE horizontal oval burrow in the ground filling the canvas, symmetric in perspective as seen at a shallow overhead angle in a fantasy fairway, clear space around. The deep almost-black open oval itself must be HUGE, at least 75 percent of the image width, a smooth wide oblong, about twice as wide as high. Thin rich chocolate earth inner wall with cutaway shade under the back lip, completely clean and dark center, a very low thin rim of freshly dug umber soil and some broken earth clods around, a few small stones with warm amber highlights and a few tiny bright green grass tufts on sides and back rim. Thin UNBROKEN raised front lip of earth curving towards viewer acts as foreground. No objects in front of or inside the dark oval opening. No mound behind, no shadows outside. Flat transparent background. Use clean confident cartoon outlines varying from warm black to dark chestnut, strong legible cel shaded shapes and a few ochre highlights, little texture, same game. This is simply one wide hollow dark hole rimmed with a thin band of dirt. No text or ground plane, no background color, no animals.
```

### Guardian study

```text
Use case: stylized-concept. Production asset. Redesign the single magic guardian tree of image 1 to look genuinely ancient, ominous, mysterious and enchanted, as an isolated 2D video game sprite on real alpha transparency. The surrounding Glade in image 2 is the exact illustration STYLE to match, bold naturally varied near-black contours, flat high-contrast hand-inked medieval fantasy cel art, simple broad shapes, clear cut shadow shapes, gold light comes from upper left. Image 3 shows his magical lair. This is one full TREE ONLY, square-ish silhouette. It will be placed in front of that sunny forest at top center behind the fountain, read clearly at about 300px. No backdrop or other objects.
A huge, very old dark walnut oak guardian leans protectively over the path. Broad heavy rooted trunk. An uncanny solemn ancient face emerges organically from twisted deep ridges of dark bark itself, pronounced down-slanting heavy V brow, long wooden nose, two piercing PALE MINT glowing slits for eyes in pitch black hollow sockets, no pupils, solemn frown. Below the mouth a single modest luminous angular turquoise elongated diamond/star RUNE cut into a deep black teardrop-shaped knot in bark. No other bright marks. Gnarled twisting angular branches like crooked fingers extending to either side, some bare hooked tips, asymmetrical spreading crown with big, lush, SIMPLE scalloped foliage masses in dark pine, olive green and warm chartreuse highlights like the reference forest. Some draped strands of moss. Keep enough foliage that the upper branches connect naturally into the glade canopy. Thick roots dive DOWN into little tufts of the glade's yellow-green grass, a few round grey stones, a couple of small ochre mushrooms at the foot, mossy. No flat base or dirt platform. Dark wood in umber and desaturated plum shadows, golden amber light on ridges. Slight high camera angle like map objects in image 2. High craft, legible clean shapes and restrained details. Tree fills image with a slim transparent margin. No swirls, sparkles, text, scene, circle, frame, halo, logo, magic cloud, no horror gore, no grin, no neon coloring, no gradients of mist, no faces in other branches. No ground shadow. No forest background. Just this ONE tree.
```

### Glade and forest bank

```text
Use case: compositing. Target is image 1. This is a cropped game scenery layer, wide 2.05:1. The composition, aspect ratio, bold illustrated style and original bright colors of image 1 must stay the same. Make only this localized edit: replace the TWO small trees in the MIDDLE background with one imposing old enchanted oak guardian like the one in image 2. It must look like a natural part of this glade; illustrate the guardian with the SAME thick dark outlines, broadly simplified detail, clean cel shading and leaf shapes of the surrounding trees in image 1. Keep the ancient guardian's frowning bark face, slanting glowing pale mint eyes and luminous angular mint diamond rune in a dark hollow below his mouth, no other effects. The tree center is x 53% in image 1, directly behind the fountain jets, its huge crown extending from 25% to 81% of the frame's width and meshing organically into the existing canopy at the very top. The many broad mossy roots burrow into the bank and disappear into sunlit grass, leaves, little stones and flowers NOT jutting out over the road, with a cool deep dark green shadow BEHIND it and soft under-canopy shade on the ground. Darker more mysterious between the branches. The tree's base at 75% of the image height. Foreground must remain the same. Keep the winding path of golden dirt clear and the top of the turquoise fountain centered as shown. Match the old edges of image 1 EXACTLY, especially the tents on left and right, and the mushrooms, rocks and road. Do not put a badge or border around this tree. Don't draw a second tree face. No people, symbols other than that one diamond rune, or text.
```

### Tree deal clearing

```text
Use case: compositing. Replace only the guardian in image 1, the full-bleed landscape 3:2 forest illustration, with the EXACT guardian tree in image 2, preserving the mint carved rune inside his hollow, the two mint glowing slanted eyes, the heavy frowning brow, dark bark, the yellow-green moss, hanging moss, form, branch silhouette and broad green crown. This is an important game location with a fixed layout. Root the image 2 tree into the soil and plants of this forest. The new tree is perfectly centered with its entire canopy inside the painting. He occupies the TOP CENTRAL area from x 26% to 74% and y 2% to 58% of canvas. Size same as image 1. The glowing mint rune is at 50% width, about 44% down. Foliage with dark canopy shade and warm highlights from upper left. Push the forest further into cool deep petrol-green shadow behind the trunk with hanging moss and just a few tiny fireflies. An ominous sacred glen, pools of fading light, yet legible, lush and colorful. Main feature is the centered tree. No other faces. Preserve the large wide EMPTY clearing of dark shadowed grass across the ENTIRE bottom 40 percent for game controls later. Keep the big, bold, clean, chunky matte ink outlines, broad cut-paper cel shaded shapes and scale of image 1, fine details only in the guardian tree. Avoid blue fog, gradients covering the tree, photos, text, graphic elements, panels, lettering, people, cards or logos. Nothing in the foreground. Make the artwork fill the entire 3:2 rectangle, no margins or border.
```

### Butterflies and leaf

```text
Use case: illustration-story. Production animation sprites to match the simple inked fantasy cartoon art of reference image 1. Draw a clean isolated sprite sheet on transparent background, exactly TWELVE icons laid out four columns three rows. Ratio 4:3 landscape with even margins and generous transparent separation. FOUR evenly spaced sprites per row. Absolutely no letters, no grid lines. Bold dark brown contour, minimal cell-shaded highlights. Designed to read very clearly at 20px size like the daisies in reference.
Row ONE: four successive frames of the SAME tiny golden orange MONARCH BUTTERFLY with black outlines and a few cream dots, body pointing UP to top edge viewed from above, wings both fully extended in first frame, both halfway raised in second, nearly closed in third, wings together upright like a narrow blade in fourth. Consistent body and colors, one insect per frame, no scene.
Row TWO: same series but this is one luminous pale ice blue and mint butterfly with dark teal wing tips. Four distinct stages from wings spread fully, to half and then to closed.
Row THREE: four successive animation drawings of a single warm yellow ochre fall oak leaf turning over in the breeze left to right. First full blade, second blade curling, third almost edge on, fourth brown golden underside. Short brown stem and dark contour. 
Flat shaded bold shapes with color like the game, exquisite fairy tale illustration. Nothing else. Do not include the scene or any forest. No shadows or effects.
```

