# Implementation Plan: visual-redesign

Conventions: those of `.kiro/specs/create-app/tasks.md` (PowerShell 5.1, explicit-path staging, no new dependency without asking, `pnpm check` green, banned phrases, claims only in Brief §0/§0a wording). Model fit: Opus for 1–4 (design work), Sonnet for 5 and 7 (screenshots, verify-only, docs from facts).

- [ ] 1. Shared theme: brand tokens, chunky buttons, heading font stack (design D3, D4, F1); keep the contrast tests green; mirror in the create-app template (D9)
- [ ] 2. Typeform-style player in `packages/ui` and the app views: progress bar, large prompts and option cards with letter badges, renamed actions, feedback motion, results with illustration slot and score ring (D5); update tests that assert button names
- [ ] 3. Shop and Practice home pages and Shop play screens (D6, D7); simplified footer
- [ ] 4. `apps/site` landing page (D1, D2): logo SVG, hero, live activity + graph with Break it / Fix it, showcase cards, how it works, built-with section, footer; tests; build within budget
- [ ] 5. Screenshots of the three app flows for the showcase cards (`apps/site/public/shots/*.webp`), taken from local builds
- [ ] 6. Wire the illustrations from `design-refs/illustrations/` when the user provides them (copy into each app's `public/illustrations/`, set width/height, lazy below the fold); list them and the font in ASSETS.md
- [ ] 7. Docs: README (landing URL, screenshots/GIFs), KIRO_LOG entry (Agent: Claude Code), SUBMISSION testing instructions; full `pnpm check`; every app build
- [ ] 8. Ask the user to approve commits, then push (last step)

## User actions

- Create the Vercel project **`dreame`**: Import Git repository `ChukwuebukaHenrey/my-kiro-win`, Root Directory `apps/site`, Framework Preset Vite, Node 22.x, "Include files outside the root directory in the Build Step" on, no environment variables (same as the other two projects). The first build succeeds only after the push that adds `apps/site`.
- Generate the illustrations in `docs/ILLUSTRATIONS.md` into `design-refs/illustrations/`.
- Approve (or decline) downloading the Nunito variable font (SIL OFL) for self-hosting.
