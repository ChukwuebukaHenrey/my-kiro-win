# Implementation Plan: activity-check

## Overview

Pure modules first (Locator, examples, stage labels) with their tests, then the page, the route and links, then the build-budget check. Task conventions are those of `.kiro/specs/create-app/tasks.md`.

## Tasks

- [x] 1. Pure modules
  - [x] 1.1 Write `src/check/locate.ts`, `src/check/stages.ts` and `src/check/examples.ts`
    - Design: C1, C2, D2, D3, D6. _Requirements: 3.1, 5.1, 5.2_
  - [x] 1.2 Write `test/locate.test.ts` and `test/locate.property.test.ts` (Properties 1 and 2) and `test/check-examples.test.ts`
    - _Requirements: 3.3, 5.1, 5.2_
    - Verify: `pnpm codegen; pnpm exec vitest run apps/practice-path/test/locate.test.ts apps/practice-path/test/locate.property.test.ts apps/practice-path/test/check-examples.test.ts; $LASTEXITCODE`

- [x] 2. Check_Page
  - [x] 2.1 Write `src/app/CheckActivityView.tsx`, add the `/check` route and header link in `App.tsx`, a link card in `LandingView.tsx`, and `pp-check-*` rules in `practice.css`
    - Design: C3, D1, D4, D5. _Requirements: 1.1–1.4, 2.1–2.3, 3.2, 3.4, 4.1, 4.2, 6.1, 6.3_
  - [x] 2.2 Write `test/check-route.test.tsx`
    - _Requirements: 1.1, 1.2, 1.4, 2.1, 2.2, 3.2, 4.1, 4.2_
    - Verify: `pnpm codegen; pnpm exec vitest run apps/practice-path/test; $LASTEXITCODE`

- [x] 3. Budget and full check
  - [x] 3.1 Build the app and run the full check
    - _Requirements: 6.2, 6.3_
    - Verify: `pnpm --filter @dreame/practice-path run build; $LASTEXITCODE`; `pnpm check; $LASTEXITCODE`

- [x] 4. Commit checkpoint (ask the user first; stage by explicit path)
