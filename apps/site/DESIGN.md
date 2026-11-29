# DREAME landing: design record

Written in Claude Code (not Kiro), 29 Nov 2026, from the user's creative brief and the approved
retro-factory mock. It replaces the earlier cobalt landing in `apps/site` only; the shared
`@dreame/ui` theme and the three apps are unchanged.

## Direction

The page is one factory, visited in order: the machine plays an activity (hero), two products
come off the line (showcase), the line shows how an activity is made (how it works), the parts
are laid out (framework), a bench lets you break one (lab), and the line powers down (finale).
Each section has a different shape (machine, two scenes, a belt, a diagram, a workbench, a floor)
so the machine is not repeated, and the dense hero is followed by calmer sections.

## What is real, and what is illustration

| Thing on the page | Source |
|---|---|
| The machine's screen | `activities/site-coin-run.json`, validated in the browser by `validateManifest` and played by the real `ActivityPlayer` with a custom render registry (`src/machine/crt-views.tsx`), the same extension point an app uses |
| Coins, node id, lamps, character position, printed ticket | Read from the runtime's `AttemptState` (`vars.coins`, `currentNodeId`, `status`, `path`) |
| "6 nodes · checked, 0 errors" | The validator's result for that manifest |
| Shop preview | The live demo's items, prices, 2–3 item limit and $50 budget, read from `activities/shop-gift-bundle.json`; the budget sum is the page's own, labelled as a preview |
| Practice preview | The live demo's first question, answer key and explanation, from `activities/practice-fractions.json`; labelled as a preview |
| Production line stages | The `Stage` names of `packages/schema/src/diagnostics.ts`, in run order; `validateManifest` stops at the first stage with errors |
| Parts rack | The workspace packages and exports that exist; pipes are the real data flow (schema → validator → runtime → renderer; node types plug into three) |
| Lab | `activities/core-demo-study-break.json` with one real edit per fault; `validateManifestText` decides; the real `ActivityPlayer` plays it when it passes. Faults hit four different stages (refs, dag, schema, conditions) |
| Pixel world, clouds, conveyor tiles, robot arm, pedestal | Illustration (asset pack); they show no capability |

## Design system (`src/styles/`)

- **Colour:** charcoal surfaces `#19160f`–`#322c21`; cream text `#f3e9d2` / `#d8cbaf` / `#ab9f86`; olive controls `#b1c152`–`#3c4416`; amber lights `#f6a623`; CRT phosphor `#cde67f` on `#0d1109`; danger `#ff8a66` (text on dark).
- **Type:** display `ui-rounded, "SF Pro Rounded", "Nunito", …, system-ui` at 800–900 (no font download: none was approved); body system stack; mono `ui-monospace, …`. Fluid sizes with `clamp()`.
- **Shape and depth:** chunky keys with a solid bottom edge that sink 3 px when pressed (`.ds-key`); plates with screws; recessed panels; soft long shadows; film grain as one fixed 12 KB tile.
- **Lamps:** one idiom everywhere for state: off = dark brown, on = amber (or olive for "passed", coral for "stopped here").
- **The real player in the lab** is themed only by overriding its `--dr-*` tokens inside `.lab-player`; no shared CSS changed.

## Motion

Three tiers, all CSS (no animation library; JS only sets classes or a CSS custom property):

1. **Ambient** (slow, few, off screen = paused): conveyor tiles, chamber glow, clouds, coin spin, PLAY invite pulse.
2. **Triggered by the visitor:** key press, joystick tilt, CRT line wipe, player run/jump, coin "+N", beacon pulse while running, ticket printing at the end.
3. **Story** (scroll): the line's cube rolls with scroll progress and stations and stage lamps light in order; the rack's pipes flow for the chosen module; the finale arm swings in and the pedestal lights.

`prefers-reduced-motion`: no animation runs (checked in Chromium: `document.getAnimations()` is empty), smooth scroll is off, and everything still works. Continuous animations pause while their section is off screen (`.machine:not(.is-live) *`, IntersectionObserver).

## Interaction and accessibility

- Machine: PLAY key ("Machine key: Play / Pick / Again"), joystick (arrow keys, tap, or drag past a 12 px dead zone), or the screen's own buttons (roving tab stop, arrow keys). Focus moves to each new question heading, as in the shared player.
- Parts: WAI-ARIA tabs (arrow keys, Home, End). Lab faults: a native radio group; threshold: two buttons and a live `output`.
- Nav: lamp shows the section on screen (`aria-current`); under 900 px a Menu key opens the same links; Escape closes it.
- Every outside link: https only (the `External` component throws otherwise), new tab, `rel="noopener noreferrer"`, "(opens in a new tab)" for screen readers.
- No style attributes in markup (CSP `style-src 'self'`): position and progress values are set through the CSSOM (`style.setProperty`), which the policy allows.

## Assets

From the user's `dreame_asset_pack.zip` (AI-generated concepts). `scripts/prep_assets.py` (Pillow + numpy, run by hand) removed crop debris (border-touching fragments: pipe elbows, pipe T, portal, question cube, glass elbow, a loose ring on the vertical pipe, a sliver above the beacon), trimmed every prop, rescaled the run and jump sprites to the idle character's height on one shared cell and feet baseline (the source sets drew the character at 70–100 px), dropped three run frames clipped at the source edge, and wrote WebP. Result: 37 files, 352 KB (from about 5 MB of PNG). The beacon pulse is CSS glow over one clean frame, because the source strip's glow bled across frame edges.

## Evidence (29 Nov 2026)

- `pnpm check`: exit 0, 128 test files, 1,265 tests; `apps/site/test/site.test.tsx` has 12 (headings, links, axe scan, a full machine play-through to the gold and lift endings with the joystick and PLAY key, both previews, the tab set, each lab fault's stage and code, the threshold, and stop/restart).
- `pnpm --filter @dreame/site build`: 119,455 gzip bytes of JS (limit 153,600); CSS 13.7 KB gzip.
- Chromium via Playwright, production build served with the headers of `vercel.json`: 0 CSP violations, 0 console errors; about 300 KB transferred compressed on first load (JS 120 KB, images 270 KB raw WebP); no horizontal overflow at 390 px; screenshots at 1440, 820 and 390 px wide after three review passes.

## Limitations and compromises

- No real device or screen-reader run yet: the checks above are Chromium and axe in jsdom (axe catches some issues only; colour contrast is not part of that scan).
- The display font is whatever rounded face the visitor's system has (SF Pro Rounded on Apple devices); elsewhere it falls back to the system sans. Self-hosting a font needs the user's approval.
- The asset pack's raster props are 1× resolution; on large retina screens the biggest scene images are slightly soft. The monitor, deck, keys and joystick are CSS, so they stay sharp.
- The scroll story uses IntersectionObserver and a rAF-throttled scroll listener rather than CSS scroll-driven animations, for even support; without IntersectionObserver everything shows in its final state.
- The previews are summaries, not the apps: the shop preview omits occasions and the recommendation, the practice preview shows one question without retries. Both link to the live demos.
- Firecrawl was not available in this session; research used web search only (Rive hero/state-machine pages, scroll-driven animation support, Awwwards machine/scroll references).
