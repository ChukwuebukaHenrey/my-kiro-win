# Design Document: visual-redesign (landing site + player and app polish)

Written in Claude Code (not Kiro), 28 Nov 2026, from the user's direction in chat. Status: approved direction, not started. A new session builds it from `tasks.md`.

## User direction (28 Nov 2026, verbatim decisions)

- A product landing page for DREAME, its own Vercel project named **`dreame`** (the user creates the project in the dashboard; the Vercel connector returned 403 and the CLI is not installed).
- Use **illustrations** via `docs/ui-illustration-builder.txt`. Prompts are in `docs/ILLUSTRATIONS.md`; the user generates them into `design-refs/illustrations/*.webp` (private folder). Until they exist, use the logo mark and CSS shapes.
- Use the user's logo `design-refs/DREAME modular playmark logo.png` (cobalt "D" with a play triangle and three modular bars + heavy black geometric wordmark). Recreate the mark as an inline SVG component (crisp, tiny, transparent); render the wordmark as text in the heading font. Do not commit `design-refs/`.
- Font: decided by the agent. Decision **F1**: headings `"Nunito", system-ui, …` at weight 800–900, body stays on the system stack. Nunito (SIL OFL) is self-hosted as one variable WOFF2 under `packages/ui/src/theme/fonts/` **only after the user approves the download** (state file, source and size when asking); until then the stack falls back to system-ui and nothing breaks. List it in ASSETS.md.
- References are **design references only, not dependencies** (no `@xyflow/react`, no Rive runtime, no new packages without asking):
  - **React Flow** → landing structure: a working, interactive activity near the top, then examples, then a clear route into the toolkit; node-graph visuals.
  - **Rive** → creative feel: bold headings, short motion that shows choices changing an outcome (CSS/SVG only, `prefers-reduced-motion` respected).
  - **GDevelop** → showcase: big preview cards for Shop Challenge, Practice Path (and Check an activity) with screenshots and "Try demo" buttons.
  - **Typeform** → activity screens: one question per screen, large prompt, large choices with letter badges, readable feedback, one obvious next action.
- Mood references in `design-refs/`: Duolingo learning-path redesigns (mascot-led, chunky "3D" buttons with a darker bottom edge, bold flat colour, rounded cards, progress bars).
- Commit and push are the **last** step, after the user's approval.

## Decisions

- **D1 `apps/site`** (package `@dreame/site`): a static Vite + React site, no router needed beyond `/` (single page, anchors), no codegen of its own; it plays activities with `coreProfile` from `@dreame/node-types` (core validator about 11.5 KB gzip). Copy `vercel.json` (§A3 headers/CSP), `index.html`, `tsconfig.json`, `vite.config.ts`, `scripts/check-dist.ts` (150 KB gzip) from `tools/create-app/template` by hand (not via `pnpm create-app`, which would add a profile and a sample activity). Add a light test file (renders, links https + rel, no inline style, axe). Add the site build to `.github/workflows/ci.yml` only if the user agrees (steering: edit CI only when a task says so — the task says so, ask anyway).
- **D2 Landing sections** (in order):
  1. Header: logo mark + "DREAME", links: Demo · Apps · How it works · GitHub.
  2. Hero (Rive-like): bold headline + subline using only Brief §0/§0a wording, buttons "Try the checker" (Practice `/check`) and "Play a demo", illustration `hero-connect`.
  3. **Live activity + graph** (React-Flow-like): left an SVG node graph of `activities/core-demo-study-break.json` with hand-placed node positions; right the real `ActivityPlayer` (core profile). The current node and the taken path light up as the visitor answers; different answers end at different outcomes ("choices change the outcome"). A "Break it" toggle swaps in a copy with one edge to a missing node and shows the validator diagnostic (path + message) and a red dashed edge; "Fix it" restores. Uses the real validator.
  4. Showcase (GDevelop-like): three big cards — Shop Challenge, Practice Path, Check an activity — each with a screenshot (taken from the live apps, saved as WebP in `apps/site/public/shots/`), audience line, "Try demo" (https, new tab, rel noopener noreferrer).
  5. How it works: manifest → validator stages → runtime → apps, as a horizontal node strip (SVG/CSS), plus "Make your own app: `pnpm create-app`".
  6. Built with Kiro (and Claude Code): the honest summary from README.
  7. Footer: GitHub, MIT, privacy line ("No sign-up · No tracking · Open source"), illustration `wave`.
- **D3 Brand tokens** in `packages/ui/src/theme/tokens.css`: brand cobalt `#1238D6` (logo), ink `#16181D`; per-app accent overrides: Shop coral (`#E4572E` family, check contrast), Practice green (`#1F8A4C` family). Keep `packages/ui/test/tokens.test.ts` contrast checks green; add pairs for any new text/background combos.
- **D4 Chunky buttons**: `.dr-button-primary` solid fill + 4px darker bottom border, pressed state moves down 2px; min height 48px; bold label. Secondary: white with 2px border + bottom edge.
- **D5 Typeform-style player** (`packages/ui` `ActivityPlayer`, `ChoiceNodeView`, `ContentNodeView`, `OutcomeNodeView`, and app views): a top progress bar ("Step n of N" from the path length vs the longest path, or answered questions / total questions in Practice), one task per screen, prompt at `--dr-font-size-2xl`, options as large cards with A/B/C/D letter badges (also selectable by pressing the letter key — optional, only if simple and accessible), the primary action renamed from "Submit" to "Check answer" (Practice) / "Next" (choice) — update the tests that assert button names. Feedback: icon + colour + one short line, a 150 ms slide/fade (disabled under reduced motion). Results: `celebrate` illustration, Practice score ring (CSS `conic-gradient`), missed topics as chips.
- **D6 Shop**: product tiles with large emoji on a tinted square, clear selected state (check badge + lift), budget meter thicker with green → amber → red states and sticky at the bottom on mobile, a receipt-style bundle card, `shop-gift`/`shop-bundle` illustrations.
- **D7 App home pages**: a hero with illustration (`shop-gift`, `practice-pencil`), a filled "Play the demo" button, demo cards showing topic, question count and minutes; a "Made with DREAME" link to the landing site; footer simplified (one "Opens in a new tab" note via the existing visually-hidden pattern, keep the tests' accessible names).
- **D8 Budgets**: each app ≤ 150 KB gzip JS (now Practice 140,108; Shop 132,331; quiz-sprint 123,666). Illustrations are images, not JS; lazy-load below the fold (`loading="lazy"`, width/height set).
- **D9 Template**: mirror the shared changes in `tools/create-app/template` so new apps get them (quiz-sprint can be regenerated or edited by hand).

## Out of scope

New node types, share links, a backend, analytics, a router-based multi-page site, adding React Flow/Rive packages.
