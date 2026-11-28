# DREAME

A small, open-source toolkit for structured playable activities (quizzes, practice lessons, product pickers), defined as JSON manifests, checked by a validator before playback, and played by a pure runtime with an accessible React renderer. Built for Kiroween 2026 (Skeleton Crew).

**Live apps** (no sign-up, no tracking):

- **Shop Challenge**, for small online sellers: build a gift bundle under a budget, then contact the seller. https://my-kiro-win-shop-challenge.vercel.app/
- **Practice Path**, for tutors: answer, read why, and missed questions come back in a review round. https://my-kiro-win-practice-path.vercel.app/
- **Check an activity** (in Practice Path): paste or break a manifest, see each error with its exact JSON path and line, fix it, then play it. https://my-kiro-win-practice-path.vercel.app/check

## The problem

AI coding agents can generate interactive learning and promo activities quickly, but the output can contain structural errors: branches that point nowhere, loops that trap players, invalid answer references, unsafe links. The toolkit checks activity definitions against documented structural and supported semantic rules before playback. These checks catch specified errors, such as missing references or prohibited cycles. They do not establish factual accuracy, accessibility, the correctness of custom code, or that every possible interaction behaves as intended. Property-based tests provide evidence for the properties tested; they are not a universal proof of correctness.

Our hypothesis is that a small, inspectable toolkit with explicit validation and Kiro-specific workflows makes structured playable applications easier to build and maintain. We will claim an advantage only where comparative testing shows one (see [ROADMAP.md](ROADMAP.md#comparisons-before-any-advantage-is-claimed); no comparison has been run yet).

## Quick start

Needs Node 22 and pnpm 12 (the version is pinned in `package.json` `packageManager`).

```sh
pnpm install
pnpm check                                    # codegen â†’ tsc â†’ depcruise â†’ lint â†’ vitest â†’ validate
pnpm validate activities/*.json               # check manifests from the command line
pnpm validate activities/fixtures/broken-practice-answer-key.json   # fails on purpose
pnpm --filter @dreame/practice-path run build # build one app (checks the 150 KB gzip JS budget)
pnpm create-app my-app                        # scaffold a new app (see EXTENDING.md)
```

To run an app locally: `pnpm --filter @dreame/practice-path exec vite` (or `@dreame/shop-challenge`, `@dreame/quiz-sprint`) after `pnpm codegen`.

## How it works

```mermaid
flowchart LR
  M["activities/*.json<br/>manifest"] --> V
  subgraph schema["packages/schema"]
    V["validator<br/>parse â†’ schema â†’ caps â†’ ids â†’ refs â†’ loops â†’ endings â†’ rules"]
  end
  V -- "diagnostics with JSON paths" --> X["Check page / CLI / Kiro hook"]
  V -- "valid manifest" --> R
  subgraph runtime["packages/runtime (no React)"]
    R["pure reducer<br/>seeded RNG, conditions, effects"]
  end
  NT["packages/node-types<br/>content Â· choice Â· outcome"] --> R
  AT["app node types<br/>collectionSelect Â· recall Â· â€¦"] --> R
  R --> UI["packages/ui<br/>ActivityPlayer + views"]
  UI --> A1["apps/shop-challenge"]
  UI --> A2["apps/practice-path"]
  UI --> A3["apps/quiz-sprint"]
```

- **Manifests** are JSON: nodes, edges with conditions, variables, limits. The node graph must be acyclic; retries and review rounds are runtime policy, not back-edges.
- **Validator** (`packages/schema`): TypeBox schemas compiled ahead of time with Ajv standalone code (no Ajv in the browser), then graph and semantic stages. Every diagnostic has a stage, a code, a JSON Pointer path and a plain-language message.
- **Runtime** (`packages/runtime`): a pure reducer `(state, action) â†’ state`. Time and randomness come only from its inputs, so the same seed and actions give the same result.
- **Node types** are plugins: a config schema, a response schema, `validate` and `reduce`. Shared ones live in `packages/node-types`; app-specific ones live in their app.
- **Apps** are static Vite + React sites with a strict Content-Security-Policy, no backend, no accounts and no analytics. Practice Path keeps progress on the device only ([PRIVACY.md](PRIVACY.md)).

## Repository layout

```
apps/            shop-challenge, practice-path (live), quiz-sprint (made with create-app, not deployed)
packages/        schema, runtime, node-types, ui, storage   (link: planned, see ROADMAP.md)
tools/           validate (CLI + Kiro hook), lint (ESLint + dependency-cruiser), create-app (scaffold)
activities/      demo manifests; fixtures/ holds manifests that are broken on purpose
.kiro/           specs/, steering/, hooks/, agents/activity-author.json, settings/mcp.json
```

## Evidence

- `pnpm check` runs on every commit (pre-commit hook) and in CI. Latest full run: 127 test files, 1,252 tests, exit 0.
- Property-based tests (fast-check) include: every manifest that passes validation reaches an outcome within its transition limit for every generated answer sequence tested; the validator does not crash on generated random JSON; the reducer gives the same result for the same seed and actions.
- JS budget per app: 150 KB gzip, checked by each app's build. Practice Path 139,044 bytes; Shop Challenge 132,331; quiz-sprint 123,666.
- Adding an app: `pnpm create-app quiz-sprint` wrote 22 files (670 lines) in 1.4 s; see [KIRO_LOG.md](KIRO_LOG.md) for the hand edits that followed. A shared-foundation test checks that every app uses the same core node-type objects, the same core views and the same reducer results.
- Extending: [EXTENDING.md](EXTENDING.md). Planned work: [ROADMAP.md](ROADMAP.md). Third-party licences: [ASSETS.md](ASSETS.md).

## How Kiro and other agents were used

This project was built for a Kiro hackathon, so here is exactly which agent did what. Commit hashes are on `main`.

**Built with Kiro (IDE, spec-driven), 18â€“27 Nov 2026**: commits `bd0d0e6` to `f76f48a`.

- Specs in `.kiro/specs/`: `dreame-day1-workspace-setup`, `runtime-core`, `ui-renderer`, `shop-challenge`, `practice-path`, and `create-app` (requirements, design, tasks 1â€“2). Kiro wrote the requirements, design and task lists, and ran the tasks with sub-agents.
- Steering in `.kiro/steering/` (product claims, security, structure, tech, testing, activity authoring, new node types, model switching).
- Agent hooks in `.kiro/hooks/`: validate a manifest on save, run the shared tests on runtime changes, wire new node types and views, and run `pnpm check` after each spec task.
- MCP: Context7 for library docs (`.kiro/settings/mcp.json`).
- The runtime, validator, node types, renderer, both live apps, the lint tools and the property-based tests all came from those Kiro spec runs. [KIRO_LOG.md](KIRO_LOG.md) records what Kiro did and what the checks caught.

**Built with Claude Code (Anthropic's CLI agent, model Claude Opus 5.5), 27â€“28 Nov 2026**, after the Kiro credits ran low:

- `e04c419`: the visual pass for both apps (theme tokens, cards, header, landing pages, budget meter, answer feedback).
- The `activity-check` spec (`.kiro/specs/activity-check/`) and the Check page with its JSON-path locator and broken examples.
- `create-app` tasks 3â€“12: planner, CLI, folder-based codegen discovery, the generalised lint rule, the quiz-sprint app, the shared-foundation test and the EXTENDING.md section.
- The `activity-author` agent config (`.kiro/agents/activity-author.json`), written to the Kiro custom-agent format but not run in Kiro (no Kiro credits were left). Its instructions were run once by a Claude Code sub-agent instead, which wrote `activities/practice-photosynthesis.json`; the validator passed it and the facts were checked by hand (KIRO_LOG.md).
- This README, ROADMAP.md, ASSETS.md and the later KIRO_LOG entries.

Claude Code worked inside the same rules: it followed the Kiro steering files and wrote its specs in the same requirements/design/tasks format, but Kiro's hooks did not run in those sessions. The same `pnpm check` ran instead as the pre-commit hook. Entries in KIRO_LOG.md say which agent did the work.

## Licence

MIT, see [LICENSE](LICENSE).
