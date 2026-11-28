// Demo text and Broken_Examples for the Check_Page (activity-check design C2, D3; Requirement 3.1).
// Each example apart from the fixture is the demo lesson with one edit, printed with two-space
// indentation, so every break is a one-line change to review. No React.

import fractions from '../../../../activities/practice-fractions.json';
import answerKey from '../../../../activities/fixtures/broken-practice-answer-key.json';

export interface BrokenExample {
  readonly id: string;
  /** What is wrong, in plain words; announced when the example is loaded. */
  readonly summary: string;
  /** The `stage/code` of an error the validator reports for this example. */
  readonly expected: string;
  readonly text: string;
}

interface EditableNode {
  id: string;
  edges: { to: string }[];
  config: Record<string, unknown>;
}

interface EditableManifest {
  activityId: string;
  nodes: EditableNode[];
}

function print(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/** The demo lesson as the Editor first shows it. */
export const DEMO_TEXT: string = print(fractions);

function node(manifest: EditableManifest, id: string): EditableNode {
  const found = manifest.nodes.find((n) => n.id === id);
  if (found === undefined) throw new Error(`examples: the demo lesson has no node "${id}"`);
  return found;
}

/** A parsed copy of the demo with `edit` applied, printed. */
function edited(activityId: string, edit: (m: EditableManifest) => void): string {
  const copy = JSON.parse(DEMO_TEXT) as EditableManifest;
  copy.activityId = activityId;
  edit(copy);
  return print(copy);
}

/** The demo text with the comma after `"version": 1` removed. */
function withoutComma(): string {
  const marker = '"version": 1,';
  if (!DEMO_TEXT.includes(marker)) throw new Error('examples: the demo lesson has no version line');
  return DEMO_TEXT.replace(marker, '"version": 1');
}

export const BROKEN_EXAMPLES: readonly BrokenExample[] = Object.freeze([
  Object.freeze({
    id: 'answer-key',
    summary: "Question 2's answer key names an option that does not exist.",
    expected: 'conditions/dangling-ref',
    text: print(answerKey),
  }),
  Object.freeze({
    id: 'missing-step',
    summary: 'Question 3 leads to a step called q9, which does not exist.',
    expected: 'refs/dangling-ref',
    text: edited('broken-missing-step', (m) => {
      node(m, 'q3').edges = [{ to: 'q9' }];
    }),
  }),
  Object.freeze({
    id: 'loop',
    summary: 'Question 5 leads back to question 2, so learners could go round forever.',
    expected: 'dag/cycle',
    text: edited('broken-loop', (m) => {
      node(m, 'q5').edges = [{ to: 'q2' }];
    }),
  }),
  Object.freeze({
    id: 'unsafe-link',
    summary: 'The tutor link uses http: instead of https:.',
    expected: 'schema/schema',
    text: edited('broken-unsafe-link', (m) => {
      const share = node(m, 'result').config['tutorShare'] as { url: string };
      share.url = share.url.replace('https:', 'http:');
    }),
  }),
  Object.freeze({
    id: 'not-json',
    summary: 'A comma is missing, so the text is not valid JSON.',
    expected: 'parse/invalid-json',
    text: withoutComma(),
  }),
]);
