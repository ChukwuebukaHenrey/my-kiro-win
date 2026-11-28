# Requirements Document

## Introduction

Outsider-review priority 2 (HANDOFF §2, "JSON playground"). This spec adds a "Check an activity" page to `apps/practice-path`. A lesson creator pastes or edits a manifest, checks it in the browser against the Practice Path profile, reads each diagnostic in plain language with its JSON path and line, jumps to the place in the editor, and plays the activity once it passes. A "Load a broken example" button loads a known-bad manifest, which the demo video uses ("break a manifest → validator rejects it with exact paths → fix → play"). Share links (`packages/link`), other profiles, saving the edited text and new node types are out of scope.

Written in Claude Code (not Kiro), following the format of the earlier Kiro specs; see the README section "How Kiro and other agents were used".

## Glossary

- **Check_Page**: the route `/check` of the Practice_App.
- **Editor**: the labelled `textarea` on the Check_Page that holds the manifest text.
- **Check**: one call of `validateManifestText(text, practiceProfile)` from `@dreame/schema` on the Editor text.
- **Locator**: the pure function `locatePointer(text, pointer)` in `apps/practice-path/src/check/locate.ts`.
- **Broken_Example**: one entry of `BROKEN_EXAMPLES` in `apps/practice-path/src/check/examples.ts`.
- **Demo_Text**: the Practice_App demo lesson `activities/practice-fractions.json`, printed with two-space indentation.

## Requirements

### Requirement 1: Edit and check

**User Story:** As a lesson creator, I want to paste a lesson and check it in the browser, so that I find structural errors before anyone plays it.

#### Acceptance Criteria

1. THE Check_Page SHALL show the Editor with the label "Activity JSON", filled with the Demo_Text when the page opens.
2. WHEN the user presses "Check", THE Check_Page SHALL run one Check on the current Editor text and show its result under a heading that receives focus.
3. THE Check_Page SHALL send no Editor text off the device and SHALL not store it. The Editor is the only free-text field in the Practice_App; `test/privacy-scan.test.ts` allows exactly one textarea, in `src/app/CheckActivityView.tsx`, and keeps its storage and network patterns for that file.
4. WHILE the Editor text differs from the text of the last Check, THE Check_Page SHALL show a note that the result is out of date and SHALL not offer "Play this activity".

### Requirement 2: Diagnostics

**User Story:** As a lesson creator, I want each problem named in plain words with its exact place, so that I can fix it without reading the validator source.

#### Acceptance Criteria

1. WHEN a Check returns diagnostics, THE Check_Page SHALL list at most `HARD_LIMITS.maxDiagnostics` of them in the validator's order, each with its message, its severity, its stage in plain words, its `stage/code`, and its JSON Pointer path (`(whole file)` for the empty path).
2. WHEN the Locator finds the position of a diagnostic path in the checked text, THE Check_Page SHALL show its line and column and a "Show in editor" button that focuses the Editor and selects the value at that path.
3. WHEN a Check has no error, THE Check_Page SHALL say that no errors were found and SHALL show the Brief §0 sentences on what the checks do not establish.

### Requirement 3: Broken examples

**User Story:** As a presenter, I want one button that loads a known-bad lesson, so that I can show the checker rejecting it.

#### Acceptance Criteria

1. THE `BROKEN_EXAMPLES` list SHALL hold, in this order: the fixture `activities/fixtures/broken-practice-answer-key.json`, an edge to a missing node, a loop, an `http:` tutor link, and text that is not valid JSON.
2. WHEN the user presses "Load a broken example", THE Check_Page SHALL put the next Broken_Example in the Editor, cycling through the list, clear the last result, and announce which example was loaded and what is wrong with it.
3. Each Broken_Example SHALL fail a Check with at least one error whose `stage/code` equals the one the example names.
4. WHEN the user presses "Load the demo lesson", THE Check_Page SHALL put the Demo_Text in the Editor and clear the last result.

### Requirement 4: Play

**User Story:** As a lesson creator, I want to play a lesson right after it passes, so that I can try it as a learner would.

#### Acceptance Criteria

1. WHEN the last Check has no error and the Editor text is unchanged, THE Check_Page SHALL offer "Play this activity", which plays the checked manifest with `ActivityPlayer`, the practice profile and views, and a new random seed.
2. THE Check_Page SHALL not record a played attempt in the progress store.

### Requirement 5: Locator

**User Story:** As a maintainer, I want the path-to-line mapping to be a pure, tested function, so that the line numbers shown can be trusted for the inputs tested.

#### Acceptance Criteria

1. THE Locator SHALL return `{ offset, end, line, column }` (line and column from 1) of the value that the RFC 6901 pointer names in the JSON text, or `null` when the text is not valid JSON up to that value or the pointer names no value; for a repeated key it SHALL use the last one, as `JSON.parse` does.
2. THE Locator SHALL never throw, for any string text and any string pointer.

### Requirement 6: Navigation, budget and repository rules

**User Story:** As a judge, I want the page easy to find and within the app's limits, so that adding it costs the app nothing it promised.

#### Acceptance Criteria

1. THE Practice_App header and landing page SHALL link to the Check_Page.
2. THE Practice_App build SHALL stay within the 150 KB gzip JavaScript budget that `scripts/check-dist.ts` enforces.
3. THE files of this spec SHALL add no dependency, use no inline style, `innerHTML`, `dangerouslySetInnerHTML`, `eval` or `new Function`, and use no phrase from the "Do not use" line of `.kiro/steering/product.md`.
