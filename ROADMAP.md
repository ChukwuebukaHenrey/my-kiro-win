# Roadmap

What is planned after the Kiroween 2026 build. Nothing on this page is built yet unless it says so. Each item is a plan, not a promise.

## Next (small, fits the current static design)

- **Share links.** `packages/link` holds only a README. The design (Architecture Spec §A3) encodes a manifest into a URL fragment, `#a=1.<base64url>`, with the 8 KB link and 64 KB JSON caps already enforced by the validator. The plan is a "Share" button on the Check page and a `/play#a=…` route in each app.
- **Check page for every app.** The Check page lives in Practice Path and checks only the `practice-path` profile, to keep the second validator out of the bundle. A profile picker that loads each validator on demand would serve Shop Challenge and new apps too.
- **Fewer hand edits for a new app.** `pnpm create-app` prints three shared-file edits (validate CLI profiles, its `package.json`, the shared-foundation test). Building quiz-sprint also needed a fourth, not printed: the validate CLI test lists the demo manifests by name. A generated profile index would remove all four.
- **Deploy quiz-sprint.** It builds and passes `pnpm check` but is not deployed (create-app design D9).
- **Screen-reader pass for Practice Path** (TalkBack/NVDA), still open.
- **Schema upgraders.** `schemaVersion` is 1 everywhere; the first format change needs a `v1→v2` upgrader and a fixture corpus that replays recorded action logs per version (Brief B9).
- **ESLint 10.** The repo stays on ESLint 9.39 on purpose (shop-challenge D50).

## Comparisons (before any advantage is claimed)

Our hypothesis is that a small, inspectable toolkit with explicit validation and Kiro-specific workflows makes structured playable applications easier to build and maintain. We will claim an advantage only where comparative testing shows one.

- **Plain React + Kiro**: implement the same custom mechanic plus a later requirement change; time-boxed to 3 hours. Not run yet.
- **H5P + Lumi**: create, modify, export and extend an equivalent activity.
- **Twine**: an equivalent branching activity.

Each report will state its limits, including that the operator is also the toolkit's author.

## v2: optional backend (designed, not built)

Architecture Spec §A8. Supabase (Postgres, Auth, Storage, Edge Functions):

- Tables `activities` (owner, title, manifest, hash, publish state) and `events` (attempt events; only counts are shown).
- Row-level security: owners read and write their own rows; the public reads only published manifests.
- Images re-encoded by an Edge Function, under a size cap, with generated names.
- Opt-in author stats (starts, completions, clicks); the current apps send no analytics.

Gates before any of this ships: an NDPA (Nigeria Data Protection Act 2023) privacy notice and lawful basis, GDPR where relevant, a takedown flow, rate limits, and a tested restore from backup. No Supabase code, dependency or configuration is in the repository today.

## Later

- Service worker and offline play.
- Matching and sequencing node types.
- A runtime AI adapter, behind the same validator.
- A pilot with real tutors and sellers, after the privacy check above.
- Ad formats and rewards.
