# KIRO_LOG — DREAME

> Entries from Days 2–4 on use the entry template in §6 of `docs/Kiro_Setup_and_Operating_Playbook.md`.
> The Day 1 entry was written before that playbook was in the workspace and keeps its original format.
> From 27 Nov 2026, with hackathon staff's OK, later work was finished with Claude Code after the Kiro credits ran out (see README "How Kiro was used"). `Kiro features` line lists only the Kiro files they followed.

## 2026-11-18 — Day 1

- **Goal:** Set up the empty pnpm/TypeScript workspace, the Kiro steering files and the Context7 MCP configuration for DREAME.
- **Kiro features used:**
  - Spec workflow: the requirements, design and task list for the Day 1 setup were written and executed task by task. `.kiro/specs/dreame-day1-workspace-setup/`
  - Steering: seven steering files were written with rules taken from the Brief, the Architecture Spec and the Submission Checklist. `.kiro/steering/product.md`
  - MCP: connected; confirmed by the user in the Kiro MCP panel. `.kiro/settings/mcp.json`
- **Failed actions:**
  - Writing `.kiro/settings/mcp.json` with the editor tool failed: the write was denied by a Kiro permission rule (kiro-scope) covering `.kiro/settings/`. The user created the file by hand.
  - `Remove-Item .git.ignore` was blocked by Kiro's safety policy as a destructive delete. A manual deletion did not take effect, and the user chose to keep the file.
  - The first Context7 connection attempt in Kiro, with `npx` as the command, failed. The error text was not captured.
- **Files created:**
  - `.kiro/steering/product.md`
  - `.kiro/steering/tech.md`
  - `.kiro/steering/structure.md`
  - `.kiro/steering/security.md`
  - `.kiro/steering/activity-authoring.md`
  - `.kiro/steering/testing.md`
  - `.kiro/steering/new-node-type.md`
  - `.kiro/specs/dreame-day1-workspace-setup/requirements.md`
  - `.kiro/specs/dreame-day1-workspace-setup/design.md`
  - `.kiro/specs/dreame-day1-workspace-setup/tasks.md`
  - `.kiro/specs/dreame-day1-workspace-setup/.config.kiro`
  - `.kiro/specs/dreame-day1-workspace-setup/tasks.meta.json` (Kiro's task-tracking file)
  - `.kiro/settings/mcp.json` (written by hand by the user, see Failed actions)
  - `pnpm-workspace.yaml`
  - `package.json`
  - `tsconfig.base.json`
  - `apps/shop-challenge/README.md`
  - `apps/practice-path/README.md`
  - `packages/schema/README.md`
  - `packages/runtime/README.md`
  - `packages/node-types/README.md`
  - `packages/link/README.md`
  - `packages/storage/README.md`
  - `packages/ui/README.md`
  - `tools/create-app/README.md`
  - `tools/validate/README.md`
  - `activities/README.md`
  - `docs/kiro-evidence/README.md`
  - `.github/workflows/ci.yml`
  - `.gitignore`
  - `.gitattributes`
  - `KIRO_LOG.md`
  - `pnpm-lock.yaml`
- **Commands and results** (PowerShell 5.1.22000.2538, run from the workspace root):
  - `node --version` → `v22.23.5`, exit 0
  - `pnpm --version` → `12.21.0`, exit 0
  - `Test-Path .kiro/hooks` → `False`
  - `.kiro/settings/mcp.json` check → no BOM; `context7` = `{"command":"npx","args":["-y","@upstash/context7-mcp"]}`. `npx -y @upstash/context7-mcp` was not run.
  - `pnpm install` → exit 0; `pnpm-lock.yaml` created with typescript 7.0.2 and simple-git-hooks 2.14.0; the postinstall script wrote `.git/hooks/pre-commit` running `pnpm check`; no ignored-build warning
  - `pnpm exec tsc --version` → `Version 7.0.2`, exit 0, matches the lockfile version
  - `Select-String -Path .git/hooks/pre-commit -Pattern 'pnpm check'` → 1 match (line 9)
  - `pnpm check extra` → `not implemented yet`, exit 0, no `git status` change
  - `pnpm validate extra` → `not implemented yet`, exit 0, no `git status` change
  - `pnpm test:shared extra` → `not implemented yet`, exit 0, no `git status` change
  - `powershell -NoProfile -Command "pnpm check"` → `not implemented yet`, exit 0
  - `git check-ignore -v .kiro/steering/product.md` → no output, exit 1
  - `git check-ignore -v .kiro/settings/mcp.json` → no output, exit 1
  - `git check-ignore -v pnpm-lock.yaml` → no output, exit 1
  - `git check-ignore -v KIRO_LOG.md` → no output, exit 1
  - `git ls-files design-refs` → no output
  - `git check-ignore -v design-refs/linktree.webp` → `.gitignore:4:design-refs/`, exit 0
  - `git ls-files --eol LICENSE README.md` → no line-ending-only changes
  - `git restore -- README.md` → exit 0; `git status --porcelain -- README.md` and `git diff HEAD -- README.md` print nothing
  - Planning_Docs scan (`Select-String` with the seven secret and personal-data patterns from the design) → 0 matches in all three docs
  - `Remove-Item .git.ignore` → blocked by Kiro's safety policy (see Failed actions)
  - `git diff --stat -- .kiro/settings/mcp.json` → no output, exit 0; the file is unchanged, with no BOM and no `env` or `headers` fields
- **Decisions:**
  - typescript 7.0.2 printed a `Version` line, so the Decision 3 fallback to an older TypeScript line was not needed.
  - `pnpm install` showed no ignored-build warning, so the `allowBuilds` key in `pnpm-workspace.yaml` was kept unchanged (no Decision 4 change).
  - `.git.ignore` contained exactly `design-refs` and `.gitignore` has `design-refs/`, so its deletion was authorized; after the blocked delete, the user chose to keep it untracked and unstaged.
- **Problems and fixes:**
  - The editor-tool write of `.kiro/settings/mcp.json` was denied; the user created the file by hand. The file has CRLF line endings on disk, which `.gitattributes` (`* text=auto eol=lf`) normalizes to LF in the repository.
  - `pwsh` is not installed, so the PowerShell 7 repeat of `pnpm check` was skipped.
  - The first Context7 connection attempt with `npx` as the command failed (error text not captured). Changing the command to `cmd` with args `/c npx -y @upstash/context7-mcp` was suggested, but `git diff --stat -- .kiro/settings/mcp.json` printed nothing and the file still has `"command": "npx"`, so that change was not made. The user later confirmed Context7 as connected in the Kiro MCP panel with the unchanged file.
- **Open items:**
  - `Kiro_Setup_and_Operating_Playbook.md` is missing from the workspace.
  - `.git.ignore` is still present, untracked and unstaged.
  - The PowerShell 7 check of the stub scripts has not been run.

## 2026-11-20 — runtime-core spec done

Spec: `runtime-core / tasks 1–10`
Kiro did: Built the schema composer, the Ajv standalone build, the reducer and registry, the graph validator, the property tests and the validate CLI; 62 of 62 runtime-core tasks are done; decisions D1–D12 were approved by the user on 2026-11-19 and are listed in "Decisions for the user" of `.kiro/specs/runtime-core/design.md`.
Caught by: Task 9.2 checks: `pnpm codegen` exit 0, `pnpm typecheck` exit 0, `pnpm test:shared` exit 0 with 21 test files and 378 tests, `pnpm validate activities/*.json` exit 0 with one PASS line, `pnpm validate activities/fixtures/broken-dangling-edge.json` exit 1 with one `refs/dangling-ref` diagnostic, `pnpm validate` with no arguments exit 2, and `pnpm check` exit 0; the three most recent GitHub Actions CI runs on `main` passed.
Fix: None needed.
Kiro features: Spec workflow and tasks, steering, Context7 MCP, sub-agent task runs, fast-check property tests.

## 2026-11-20 — Sub-agent runs timed out

Spec: `runtime-core / tasks 3.6, 5.2, 9.1`
Kiro did: Ran each of these tasks in one sub-agent run.
Caught by: The sub-agent runs for tasks 3.6, 5.2 and 9.1 timed out or aborted.
Fix: Split each of these tasks into smaller tasks.
Kiro features: Spec tasks, sub-agents.

## 2026-11-20 — Generated validators too large

Spec: `runtime-core / Ajv standalone build`
Kiro did: Generated `packages/node-types/generated/core.validators.js`.
Caught by: `pnpm codegen` printed 428,768 bytes JS for that file.
Fix: Requirement 3 of spec `ui-renderer` sets a byte budget for the generated validators.
Kiro features: Spec tasks.

## 2026-11-20 — Day 4 hooks not created

Spec: `runtime-core`
Kiro did: Finished Days 2–4 without creating the Kiro hooks of Brief §8 Day 4.
Caught by: The HANDOFF review of deferred items in `docs/HANDOFF.md` §3.
Fix: Requirement 17 of spec `ui-renderer` adds the Kiro hooks.
Kiro features: Spec workflow.

## 2026-11-21 — ui-renderer spec done

Spec: `ui-renderer`
Kiro did: Built `@dreame/ui`, the smaller validator module, the scans, `EXTENDING.md`, `validate:hook` and the four Kiro hook files; 59 of 59 ui-renderer tasks are marked done in `.kiro/specs/ui-renderer/tasks.md`; decisions D13–D23 and the Playbook reconciliation P1–P12 are in `.kiro/specs/ui-renderer/design.md`.
Caught by: Task 9 checkpoint: `pnpm check` exit 0 on the re-run, with 513 tests; task 12.2: `pnpm check` exit 0, with 52 test files and 550 tests in 84 s, Properties 1–10 passing and axe reporting 0 violations (`color-contrast` disabled under jsdom; the tokens test checks contrast).
Fix: None needed.
Kiro features: Spec workflow and tasks, steering, agent hooks, sub-agent task runs, fast-check property tests.

## 2026-11-21 — Validator module over budget

Spec: `ui-renderer / Requirement 3`
Kiro did: Generated the `core` validator module.
Caught by: `pnpm codegen` printed 428,768 bytes JS before the change.
Fix: Set Ajv `inlineRefs: false` and `code.lines: false` (D14); the module is now 167,384 bytes raw and 11,465 bytes gzip, against limits of 180,000 and 14,000.
Kiro features: Spec tasks.

## 2026-11-21 — Check failed under machine load

Spec: `ui-renderer / task 9`
Kiro did: Ran `pnpm check` at the task 9 checkpoint.
Caught by: `pnpm check` exited 1 after 428.8 s; Vitest reported 6 `[vitest-pool]: Failed to start forks worker ... Timeout waiting for worker to respond` errors, and all 486 tests that ran passed; the cause was machine load, with CPU at 100% and another project's `vite build` running.
Fix: A re-run with no code change passed with exit 0, 513 tests and Vitest 265.2 s.
Kiro features: Spec tasks.

## 2026-11-21 — Regression hook timeout raised

Spec: `ui-renderer / task 12.1`
Kiro did: Measured `pnpm -s test:shared` at 98.82 s, over the 96 s threshold of the 120 s Regression_Hook (H2) timeout.
Caught by: The Requirement 17.10 timing step, checked against the Requirement 17.11 threshold.
Fix: The user raised the H2 timeout from 120 s to 180 s and kept `pnpm -s test:shared`; the new threshold is 144 s.
Kiro features: Agent hooks.

## 2026-11-21 — Rejection focus and CI enforcement deferred

Spec: `ui-renderer`
Kiro did: Left focus after a rejected response, and dependency-cruiser and ESLint `react/no-danger` CI enforcement, out of the ui-renderer scope.
Caught by: Design questions answered by the user on 2026-11-20, recorded in "User answers (2026-11-20)" of `.kiro/specs/ui-renderer/design.md`.
Fix: Both moved to the shop-challenge spec: Requirement 12 covers rejection handling and Requirement 18 covers CI enforcement of the boundary and DOM rules.
Kiro features: Spec workflow.

## 2026-11-22 — shop-challenge spec done

Spec: `shop-challenge`
Kiro did: Built `@dreame/shop-challenge` with the `collectionSelect` and `recommendOutcome` node types, the WhatsApp and Telegram contact channel modules and `tools/lint`, and put the app live at https://my-kiro-win-shop-challenge.vercel.app/; 104 of 104 shop-challenge tasks are marked done in `.kiro/specs/shop-challenge/tasks.md`; decisions D24–D54 are in `.kiro/specs/shop-challenge/design.md`.
Caught by: Final checks of tasks 25.1 and 25.2: `pnpm check` exit 0 with 81 test files and 820 tests in 139.8 s; `pnpm --filter @dreame/shop-challenge build` exit 0 with 131,892 gzip bytes of JS against a limit of 153,600; `pnpm -s depcruise` exit 0 with 194 modules, 732 dependencies and 0 violations; `pnpm -s lint` exit 0 with 167 files and 0 problems; `pnpm validate activities/*.json` exit 0 with two PASS lines; `pnpm validate activities/fixtures/broken-shop-over-budget.json` exit 1 with one `select-unsatisfiable` diagnostic, as intended; the live `/` and `/play/demo/shop-gift-bundle` returned status 200 with all four hosting headers; the user's Android, keyboard, screen-reader and GitHub MIT-license checks passed.
Fix: None needed.
Kiro features: Spec workflow and tasks, steering, agent hooks, sub-agent task runs, fast-check property tests.

## 2026-11-22 — Post-task check timeout raised

Spec: `shop-challenge / task 12.0`
Kiro did: Measured `pnpm check` at 224.6 s at checkpoint 11 against the 300 s Post_Task_Hook timeout.
Caught by: The timing step of decision D53 in `.kiro/specs/shop-challenge/design.md`; the measurement was under the 240 s trigger, and D53 was applied early.
Fix: The user approved a 600 s timeout on 2026-11-21 and task 12.0 raised the Post_Task_Hook timeout from 300 s to 600 s.
Kiro features: Agent hooks.

## 2026-11-22 — Second TypeScript copy for the lint tools

Spec: `shop-challenge / tools/lint`
Kiro did: Added ESLint and dependency-cruiser in `tools/lint`.
Caught by: `typescript-eslint` 8.73.0 supports `typescript` below 6.1.0, and TypeScript 7.0.2 exposes no classic compiler API (decision D51 in `.kiro/specs/shop-challenge/design.md`); `depcruise --info` lists typescript@6.0.3.
Fix: `typescript` 6.0.3 in `tools/lint` only, approved by the user on 2026-11-20; the root stays on 7.0.2.
Kiro features: Spec workflow.

## 2026-11-22 — Wiring hook replies

Spec: `shop-challenge / node type and view files`
Kiro did: Wrote the Shop Challenge node type and view files with the wiring hook enabled.
Caught by: On a new node type file the hook wired the app's `index.ts` and `profile.ts`, added the `EXTENDING.md` entry, added tests and ran `pnpm -s test:shared`; on a new view file it wired `registry.ts`; it fired twice per new file and replied "already wired" the second time; one test the hook wrote had a type error.
Fix: None needed for the "already wired" replies; the fix for the type error is not recorded.
Kiro features: Agent hooks.

## 2026-11-22 — Checkpoint tasks missing from the task graph

Spec: `shop-challenge / checkpoint tasks`
Kiro did: Ran spec tasks in order from the task list.
Caught by: Checkpoint tasks were not in the task dependency graph, so the task list with status ready skipped them.
Fix: Each checkpoint is run by hand after reading it with `task_get`; the practice-path `tasks.md` records this in Requirement 24.16.
Kiro features: Spec tasks.

## 2026-11-26 — practice-path spec done

Spec: `practice-path`
Kiro did: Built `@dreame/practice-path` with the `recall`, `reviewQueue` and `masterySummary` node types, `packages/storage`, progress export, import and clear, and the tutor share link; tasks 1–24 landed in `294cee1` and tasks 25–27 in `e7d97e6`, and the app is live at https://my-kiro-win-practice-path.vercel.app/.
Caught by: Property 16 (second-merge idempotence) failed at seed -408745390, because trimming the oldest records changes the union; the user found that the lesson page had no way back to the landing page, where export lives.
Fix: Requirement 13.9 and Property 16 were narrowed to the case where the untrimmed union fits both caps; a "Back to home" link was added above the player and after "Practice again" (`e7d97e6`).
Kiro features: Spec workflow and tasks, steering, agent hooks, sub-agent task runs, fast-check property tests.

## 2026-11-27 — Shared UI visual pass

Spec: none (UI polish)
Kiro did: Work completed: The shared theme tokens and `components.css`, the app CSS and the create-app template were restyled in `e04c419`.
Caught by: `pnpm check` as the pre-commit hook, and the contrast tests in `packages/ui/test/tokens.test.ts`.
Fix: None needed.
Kiro features: Followed `.kiro/steering/*.md`; no Kiro hook ran.

## 2026-11-28 — activity-check spec: the Check page

Spec: `activity-check` (written in the Kiro spec format)
Work completed: The `/check` page in Practice Path validates pasted JSON with the existing precompiled validator, shows each diagnostic with its JSON path, line and column, selects the value in the editor, and plays the activity once it passes. Five broken examples: the answer-key fixture, an edge to a missing node, a loop, an `http:` tutor link and invalid JSON.
Caught by: (1) the practice-path privacy scan failed, because it allows no textarea in the app; (2) in Chrome, "Show in editor" selected the value but left the textarea scrolled to the end; (3) a locator test expected `null` for `[1,` at `/0`, which the requirement ("valid JSON up to that value") does not ask for.
Fix: (1) the scan allows exactly one textarea, in `src/app/CheckActivityView.tsx`, and keeps its storage and network patterns for that file (activity-check Requirement 1.3); (2) the page scrolls the textarea to the line by hand; (3) the test was corrected. Practice Path JS grew from 134,722 to 139,044 gzip bytes (limit 153,600).
Kiro features: Followed steering and the spec format; fast-check properties for the locator; no Kiro hook ran.

## 2026-11-28 — create-app done: a third app in 1.4 s, plus hand edits

Spec: `create-app / tasks 3–12`
Kiro did: Tasks 1–2 were completed in Kiro (`f76f48a`).
Work completed: Added the planner, the CLI (`pnpm create-app <name>`), folder-based discovery for the root `pnpm codegen`, the generalised `react-free-no-ui` lint rule, `./views` exports, the shared-foundation test and the EXTENDING.md section, then built `apps/quiz-sprint` with the Scaffold.
Caught by: The handoff listed an open bug: the name rule allowed `ui`, `runtime` and other workspace package names, so `@dreame/<name>` could clash. Measured run: `pnpm create-app quiz-sprint` took 1,380 ms wall time and wrote 22 files, 670 lines. Hand edits afterwards: 1 line in `tools/validate/package.json` and 2 lines in `tools/validate/src/run.ts` (both printed by the Scaffold), the sample rewritten as the three-question score quiz (95 lines), and one fix the Scaffold did not print: `tools/validate/test/run.test.ts` lists the demo manifests by name and needed 1 more line. One-time work for the first new app: the shared-foundation test (new file) and two workspace dev dependencies for it. `pnpm --filter @dreame/quiz-sprint run build` took 14.8 s, 123,666 gzip bytes of JS.
Fix: `RESERVED_NAMES` now also holds `node-types`, `runtime`, `schema`, `storage`, `ui`, `link`, `lint`, `validate` and `create-app`; the unprinted test edit is listed in ROADMAP.md.
Kiro features: Followed steering and the existing create-app spec; fast-check Property 1 for the planner; no Kiro hook ran.

## 2026-11-28 — activity-author custom agent config

Spec: none (Brief §5)
Kiro did: Configuration: `.kiro/agents/activity-author.json` follows the Kiro custom-agent configuration reference: read and write tools only, writes allowed only to new `activities/*.json` files (fixtures and the demo manifests excluded), shell and web denied, and the activity-authoring, product and security steering files plus the demo manifests loaded as resources.
Caught by: Not yet; the validate hook (H1) is meant to check whatever the agent writes.

## 2026-11-28 — activity-author instructions tested

Spec: none (Brief §5 custom agent)
Kiro did: Kiro gave a sub-agent `prompt` and `permissions` of `.kiro/agents/activity-author.json`,
Trial: The sub-agent was asked for a six-question Practice Path lesson on photosynthesis from six facts given in the request; it read the steering files and the fractions demo, and wrote only `activities/practice-photosynthesis.json` (intro, six `recall` questions, `reviewQueue`, `masterySummary`), with no commands run.
Caught by: `git status` showed that one new file and nothing else; `pnpm validate activities/practice-photosynthesis.json` printed PASS on the first run; the answers and explanations were then read against the six given facts by hand, because the validator does not check facts. The validate CLI test lists the demo manifests by name and needed one more line.
Fix: Added the file to the expected list in `tools/validate/test/run.test.ts`, and added the lesson to Practice Path as its second demo (`src/demos.ts`, with a route test).
Kiro features: Custom agent config and steering, used as instructions outside Kiro.

## 2026-11-29 — Landing site rebuilt as an interactive factory

Spec: none (landing redesign from the user's brief; record in `apps/site/DESIGN.md`)
Work completed: Done in Claude Code. `apps/site` was rebuilt in the retro-factory direction of the user's mock: a machine whose screen plays the new `activities/site-coin-run.json` through the real validator, runtime and `ActivityPlayer` with a custom render registry; a showcase with previews built from the demos' real items and question; a scroll-driven production line showing the validator's stages; a parts rack of the real packages; a lab where four injected faults are rejected by the real validator at four different stages; and a footer scene. The user's asset pack was cleaned and converted to 37 WebP files (352 KB).
Caught by: (1) the storage privacy scan failed, because the parts copy named the browser storage global in plain text; (2) the validate CLI test lists the demo manifests by name and needed the new manifest; (3) jsx-a11y flagged a radio label whose text sat too deep and a `tabIndex` on the code panel; (4) browser checks found the intro text overflowing the screen, the PLAY key and the screen's button both announced as "Play", and flex gaps splitting the hint text; (5) the sprite sets drew the character at different sizes, and the beacon strip's glow bled across frames.
Fix: (1) reworded to "the browser's local storage"; (2) one more expected line in `tools/validate/test/run.test.ts`; (3) flattened the label and dropped the `tabIndex`; (4) a larger monitor and shorter intro, the key renamed "Machine key: Play", the hint text wrapped in one span; (5) sprites rescaled onto one cell and baseline, beacon glow drawn in CSS. `pnpm check` exit 0 with 1,265 tests; site JS 119,455 gzip bytes; 0 CSP violations under the `vercel.json` headers in Chromium.
Kiro features: Followed `.kiro/steering/*.md` (security, product wording, testing); no Kiro hook ran.
