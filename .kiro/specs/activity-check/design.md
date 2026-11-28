# Design Document: activity-check

## Overview

A `/check` route in `apps/practice-path` with an Editor, three buttons (Check, Load the demo lesson, Load a broken example), a result panel and an optional player. The Check calls the existing `validateManifestText` with `practiceProfile`, so the page uses the same precompiled validator as the demo route and adds no validator code to the bundle. Two pure, React-free modules carry the logic: the Locator (JSON Pointer → offset, line, column) and the example list. The view only wires them.

## Decisions

- **D1 Practice profile only.** The page checks against `practiceProfile`. Adding the Shop or core profile would bundle a second validator (about 17 KB gzip) for little demo value. A manifest with another `profile` gets the validator's `schema/profile-mismatch` message, which the page shows like any other diagnostic.
- **D2 Hand-written Locator, no dependency.** A small recursive scanner over the JSON text follows the pointer segments and returns the value's start and end. Ajv paths are JSON Pointers already, so no conversion is needed. A repeated key resolves to its last occurrence, matching `JSON.parse`.
- **D3 Broken examples built from the demo in code.** Apart from the existing fixture (answer key), each example is the demo lesson with one edit applied to a parsed copy, then printed with two-space indentation. This keeps one source of lesson content and makes each break a one-line, reviewable change. The invalid-JSON example removes one comma from the Demo_Text.
- **D4 No progress, no storage.** The player on this page passes no `onFinish` that writes progress (Req 4.2). Editor text lives only in React state.
- **D5 Stale result guard.** The result stores the text it checked. When the Editor text differs, the page keeps the old diagnostics visible but marks them out of date and hides Play (Req 1.4).
- **D6 Plain-language stage names.** `parse` "Reading the JSON", `schema` "Shape of the file", `caps` "Size limits", `ids` "IDs", `refs` "References", `dag` "Loops", `terminal` "Endings", `conditions` "Rules and answers".

## Components

```
apps/practice-path/src/check/
  locate.ts      # locatePointer(text, pointer): Location | null — pure, never throws
  examples.ts    # DEMO_TEXT, BROKEN_EXAMPLES: { id, summary, expected: 'stage/code', text }[]
  stages.ts      # STAGE_LABELS, describePath(path)
apps/practice-path/src/app/
  CheckActivityView.tsx   # the Check_Page
  App.tsx                 # + route /check and header link
  LandingView.tsx         # + link card to /check
  practice.css            # + pp-check-* rules
```

### C1 locate.ts

```ts
export interface Location { readonly offset: number; readonly end: number; readonly line: number; readonly column: number; }
export function locatePointer(text: string, pointer: string): Location | null;
```

`pointer` `""` names the root. A pointer that does not start with `/` returns `null`. Segments unescape `~1` → `/` then `~0` → `~`. Array segments must be `0` or a number without a leading zero. The scanner checks JSON syntax only along the path it walks and the values it skips.

### C2 examples.ts

| id | summary | expected |
|---|---|---|
| `answer-key` | Question 2's answer key names an option that does not exist. | `conditions/dangling-ref` |
| `missing-step` | Question 3 leads to a step called `q9`, which does not exist. | `refs/dangling-ref` |
| `loop` | Question 5 leads back to question 2, so learners could go round forever. | `dag/cycle` |
| `unsafe-link` | The tutor link uses `http:` instead of `https:`. | `schema/schema` |
| `not-json` | A comma is missing, so the text is not valid JSON. | `parse/invalid-json` |

### C3 CheckActivityView.tsx

State: `text`, `checked: { text, result } | null`, `next` (index of the next Broken_Example), `notice` (polite live region), `play: { manifest, seed, run } | null`. Effects: focus the result heading after each Check. "Show in editor" calls `focus()` then `setSelectionRange(offset, end)` on the Editor ref.

## Error handling

The validator never throws (runtime-core). The Locator never throws (Req 5.2). A path the Locator cannot find shows no line and no "Show in editor" button.

## Testing strategy

- `test/locate.test.ts`: root, nested object and array values, escaped keys, repeated key, pretty-printed lines and columns, bad pointers, invalid JSON.
- `test/locate.property.test.ts`: **Property 1** (Req 5.1): for any JSON value and any path into it, the compact text at `offset..end` equals the compact text of the sub-value. **Property 2** (Req 5.2): never throws on any strings.
- `test/check-examples.test.ts`: the Demo_Text passes; each Broken_Example fails with its expected `stage/code`.
- `test/check-route.test.tsx`: the page opens with the demo; Load a broken example then Check shows the message, path and line; editing marks the result stale; Load the demo lesson, Check and Play shows the first node; no progress is written; axe finds no violations.

Property tests use fast-check, `numRuns >= 100`, tag `Feature: activity-check, Property N: <title>`. Test results are evidence for the properties tested, not a proof of correctness.
