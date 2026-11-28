# DREAME illustrations: prompts to generate

Generate these in order. Image 0 is the mascot; every later image uses image 0 as the attached reference, with the scene prompt filled into the template from `docs/ui-illustration-builder.txt`.

## How to save them

- Save each image as a **transparent PNG**, square **1024 × 1024**, then export a **WebP** copy (quality about 80, target under 120 KB; for example with squoosh.app in the browser).
- Put the WebP files in `design-refs/illustrations/` with the exact file names below. That folder is private (gitignored); I copy the ones each app needs into its `public/` folder and list them in `ASSETS.md`.
- They must be your own generations (not copied artwork), with no text, logos or watermarks.

## 0. The mascot (base reference): `mascot-base.webp`

Use this prompt on its own (no reference image):

> A friendly cartoon mascot for a playful learning-games toolkit called DREAME. The body is one soft, rounded shape based on a capital letter "D" seen from the front: flat on the left side, fully rounded on the right, slightly taller than wide, like a plump pebble. Body colour: rich cobalt blue (#1238D6) with a subtle lighter-blue gradient highlight on the upper right. On its belly, a small white rounded play-triangle pointing right. Two large white oval eyes near the top with round black pupils and a small white shine dot in each; a small, happy open smile. Two short stubby rounded arms and two short stubby rounded legs in a slightly darker blue (#0B2A9E). No fingers, no clothes, no accessories, no ears, no nose. Standing upright, facing the viewer, arms relaxed, a cheerful, curious expression.
>
> Clean 2D vector-style cartoon illustration. Rounded organic shapes, smooth edges, bold colour fills, minimal detail, subtle gradient shading, a thin darker-blue outline. No photorealism, 3D rendering, clay texture, pixelation, sketch lines or surface texture. Centred, complete character visible with comfortable space around it. Transparent background. No text, logos, watermark or scenery.

Check before going on: the play triangle and the "D" body shape should read clearly at small size (64 px).

## Scenes (fill each into the builder template, with `mascot-base` attached)

| # | File | Used on | ACTION | POSE | POSITION | FACING | EXPRESSION | PROP |
|---|---|---|---|---|---|---|---|---|
| 1 | `hero-connect.webp` | Landing page hero | Connecting two rounded rectangular cards with a short curved line, like snapping building blocks together | Leaning forward, one arm holding a small white rounded card, the other arm pressing a second card against a short blue connector line | centre | three-quarter view, toward the right | focused, pleased, small tongue-out concentration smile | two small white rounded cards joined by a thick blue curved line |
| 2 | `check-inspect.webp` | Landing "check" section; Check page before the first check | Inspecting a small card through a magnifying glass | One arm holding a magnifying glass up to its eye, the other holding a small white card at arm's length | centre | three-quarter view, toward the left | curious, eyebrows raised (expressed by the eye shape only) | a round magnifying glass with a blue handle, and a small white card |
| 3 | `check-error.webp` | Check page when errors are found | Spotting a problem and raising a warning | Both arms up, holding a small red rounded warning card above its head, feet apart | centre | front | surprised, eyes wide, mouth a small "o" | a red rounded card with a white exclamation shape (a simple bar and dot, not a letter) |
| 4 | `celebrate.webp` | Results screens; Check page "no errors" | Jumping for joy | Mid-jump, both arms raised high, legs tucked | centre | front | delighted, eyes closed in happy arcs, wide smile | none |
| 5 | `shop-gift.webp` | Shop Challenge home | Carrying a wrapped gift box toward the viewer | Holding a gift box in both arms in front of its belly, one foot stepping forward | centre | three-quarter view, toward the right | excited, big smile | a coral (#F2643D) gift box with a yellow ribbon bow |
| 6 | `shop-bundle.webp` | Shop Challenge bundle result | Peeking happily into a shopping bag | Holding a paper shopping bag open with both arms, leaning over to look inside | centre | three-quarter view, toward the left | pleased, satisfied | a coral paper shopping bag with rounded handles |
| 7 | `practice-pencil.webp` | Practice Path home | Writing in a notebook with a large pencil | Sitting, notebook on its lap, one arm holding a big pencil like a pole | centre | three-quarter view, toward the right | concentrating, small smile | a green (#1F8A4C) notebook and a large yellow pencil |
| 8 | `practice-think.webp` | Practice Path review round | Thinking about an answer | Standing, one arm under its chin, the other on its side, head tilted | centre | three-quarter view, toward the left | thoughtful, eyes looking up and to the side | none |
| 9 | `wave.webp` | Landing footer; quiz-sprint home | Waving hello | Standing, one arm raised and waving, the other relaxed | centre | front | warm, welcoming smile | none |
| 10 | `lost.webp` | Not-found pages | Confused, holding a map upside down | Holding an unfolded map with both arms, head tilted | centre | front | puzzled, one eye slightly squinted | a small folded paper map in light yellow |

## Optional

| File | Used on | Prompt |
|---|---|---|
| `og-card.png` (1200 × 630) | Link previews on social media | Make this one yourself, not with the generator: the DREAME logo on the left, `hero-connect` on the right, white background. I can also build it from the logo and image 1 if you prefer. |

When the files are in `design-refs/illustrations/`, tell me, and I will wire them in. Until then the pages use the logo mark and CSS shapes in those spots, so nothing is blocked.
