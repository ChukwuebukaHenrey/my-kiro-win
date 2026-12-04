# Extending DREAME

## Node types

### content

- Node type: `packages/node-types/src/content.ts` (`contentNodeType`, profile `core`)
- View: `packages/ui/src/views/ContentNodeView.tsx`
- Tests: `packages/node-types/test/node-types.test.ts`, `packages/node-types/test/node-types.property.test.ts`

### choice

- Node type: `packages/node-types/src/choice.ts` (`choiceNodeType`, profile `core`)
- View: `packages/ui/src/views/ChoiceNodeView.tsx`
- Tests: `packages/node-types/test/node-types.test.ts`, `packages/node-types/test/node-types.property.test.ts`

### outcome

- Node type: `packages/node-types/src/outcome.ts` (`outcomeNodeType`, profile `core`)
- View: `packages/ui/src/views/OutcomeNodeView.tsx`
- Tests: `packages/node-types/test/node-types.test.ts`, `packages/node-types/test/node-types.property.test.ts`

### collectionSelect

- Node type: `apps/shop-challenge/src/node-types/collectionSelect.ts` (`collectionSelectNodeType`, profile `shop-challenge`)
- View: `apps/shop-challenge/src/views/CollectionSelectNodeView.tsx`
- Tests: `apps/shop-challenge/test/collectionSelect.test.ts`, `apps/shop-challenge/test/collectionSelect.property.test.ts`

### recommendOutcome

- Node type: `apps/shop-challenge/src/node-types/recommendOutcome.ts` (`recommendOutcomeNodeType`, profile `shop-challenge`)
- View: `apps/shop-challenge/src/views/RecommendOutcomeNodeView.tsx`
- Tests: `apps/shop-challenge/test/recommendOutcome.test.ts`, `apps/shop-challenge/test/recommendOutcome.property.test.ts`

### recall

- Node type: `apps/practice-path/src/node-types/recall.ts` (`recallNodeType`, profile `practice-path`)
- View: `apps/practice-path/src/views/RecallNodeView.tsx`
- Tests: `apps/practice-path/test/recall.test.ts`, `apps/practice-path/test/recall.property.test.ts`

### reviewQueue

- Node type: `apps/practice-path/src/node-types/reviewQueue.ts` (`reviewQueueNodeType`, profile `practice-path`)
- View: `apps/practice-path/src/views/ReviewQueueNodeView.tsx`
- Tests: `apps/practice-path/test/reviewQueue.test.ts`, `apps/practice-path/test/reviewQueue.property.test.ts`

### masterySummary

- Node type: `apps/practice-path/src/node-types/masterySummary.ts` (`masterySummaryNodeType`, profile `practice-path`)
- View: `apps/practice-path/src/views/MasterySummaryNodeView.tsx`
- Tests: `apps/practice-path/test/masterySummary.test.ts`, `apps/practice-path/test/masterySummary.property.test.ts`

## Create a new app

Run `pnpm create-app <name>` from the repository root. It writes a Vite + React app to `apps/<name>/` that uses the shared `content`, `choice` and `outcome` node types and views, plus a sample activity at `activities/<name>-sample.json`. It writes nothing else; if either path already exists, it stops and writes nothing.

The name must match `^[a-z][a-z0-9]*(-[a-z0-9]+)*$`, be 2 to 31 characters long, and not be `core`, an existing app (`shop-challenge`, `practice-path`) or a workspace package name (`node-types`, `runtime`, `schema`, `storage`, `ui`, `link`, `lint`, `validate`, `create-app`).

`pnpm codegen` and the lint rules find the new app by its folder. Three shared files still name each app, so the Scaffold prints the exact lines to add. The CLI manifest test discovers top-level activity JSON files automatically; no additional expected-list edit is required. For `pnpm create-app quiz-sprint` it prints:

```text
1. In tools/validate/package.json "dependencies", add: "@dreame/quiz-sprint": "workspace:*",
2. In tools/validate/src/run.ts, add the import: import { appProfile as quizSprintProfile } from '@dreame/quiz-sprint/profile';
   and add to PROFILES: 'quiz-sprint': quizSprintProfile,
3. In tools/validate/test/shared-foundation.test.ts, add the import: import { appViews as quizSprintViews } from '@dreame/quiz-sprint/views';
   and add to APP_VIEWS: ['quiz-sprint', quizSprintViews],
4. Run: pnpm install
5. Run: pnpm check
6. Run: pnpm --filter @dreame/quiz-sprint run build
```

To add an app-specific node type, follow `.kiro/steering/new-node-type.md` and add a `### <type>` entry under "Node types" above.
