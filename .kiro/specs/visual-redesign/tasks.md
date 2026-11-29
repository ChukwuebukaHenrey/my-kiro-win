# Implementation Plan: visual-redesign

Conventions: those of `.kiro/specs/create-app/tasks.md` (PowerShell 5.1, explicit-path staging, no new dependency without asking, `pnpm check` green, banned phrases, claims only in Brief §0/§0a wording). Model fit: Opus for 1–4 (design work), Sonnet for 5 and 7 (screenshots, verify-only, docs from facts).

- [x] 1. Shared theme: brand tokens, chunky buttons, heading font stack (design D3, D4, F1); keep the contrast tests green; mirror in the create-app template (D9)
- [x] 2. Typeform-style player in `packages/ui` and the app views: progress bar, large prompts and option cards with letter badges, renamed actions, feedback motion, results with illustration slot and score ring (D5); update tests that assert button names
- [x] 3. Shop and Practice home pages and Shop play screens (D6, D7); simplified footer
- [x] 4. `apps/site` landing page (D1, D2): logo SVG, hero, live activity + graph with Break it / Fix it, showcase cards, how it works, built-with section, footer; tests; build within budget
- [ ] 5. Screenshots of the three app flows for the showcase cards (`apps/site/public/shots/*.webp`), taken from local builds
- [ ] 6. Wire the illustrations from `design-refs/illustrations/` when the user provides them (copy into each app's `public/illustrations/`, set width/height, lazy below the fold); list them and the font in ASSETS.md
- [ ] 7. Docs: README (landing URL, screenshots/GIFs), KIRO_LOG entry (Agent: Claude Code), SUBMISSION testing instructions; full `pnpm check`; every app build
- [ ] 8. Ask the user to approve commits, then push (last step)

## User actions

- Create the Vercel project **`dreame`**: Import Git repository `ChukwuebukaHenrey/my-kiro-win`, Root Directory `apps/site`, Framework Preset Vite, Node 22.x, "Include files outside the root directory in the Build Step" on, no environment variables (same as the other two projects). The first build succeeds only after the push that adds `apps/site`.
- Generate the illustrations in `docs/ILLUSTRATIONS.md` into `design-refs/illustrations/`.
- Approve (or decline) downloading the Nunito variable font (SIL OFL) for self-hosting.

## Progress notes (29 Nov 2026)

- Tasks 1–4 done, then redone on 29 Nov after the user's mock `design-refs/DREAME_ Playable experiences, beautifully built (1).png`: one cobalt accent `#1238d6` for every app (the earlier per-app coral/green was removed), soft shadows, 12–18px radii, native radio buttons, a thin progress bar (`packages/ui/src/progress.ts`), choice button renamed "Next". `ActivityPlayer` gained an optional `onStep` callback.
- `apps/site` follows the mock section by section (hero with two app windows, examples, dark foundation band, "Define it. Check it. Play it." with real JSON + real player and Break it / Fix it, closing CTA, footer). The mock's "Share with a link" card is replaced by the `pnpm create-app` scaffold, because share links are not built. Emoji stand in for product photos. Bundle 108,343 gzip bytes; tests in `apps/site/test/site.test.tsx`.
- Font: system stack kept (the Nunito download was not approved).
- Open: task 5 (screenshots, optional), 6 (illustrations, when the user provides them), 7 (docs: README, KIRO_LOG are being edited by the user — do not touch without asking), 8 (commit/push with approval). The site build is not in `.github/workflows/ci.yml`; ask before adding it.

