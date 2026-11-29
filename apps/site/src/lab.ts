// The lab's manifest variants. Each fault is one small, real edit to
// activities/core-demo-study-break.json; the real validator decides what happens. The threshold is
// a safe value: it changes which ending a player reaches, and the activity still passes. No React.
import { STUDY_BREAK } from './data.ts';

export type FaultId = 'none' | 'dangling' | 'loop' | 'unsafe' | 'blank';

export interface Fault {
  readonly id: FaultId;
  readonly label: string;
  readonly hint: string;
}

export const FAULTS: readonly Fault[] = [
  { id: 'none', label: 'No fault', hint: 'The activity as written.' },
  { id: 'dangling', label: 'Missing step', hint: 'Point the last edge of "breakLength" at a node that does not exist.' },
  { id: 'loop', label: 'Loop', hint: 'Send "breakLength" back to "feeling", so a player could go round for ever.' },
  { id: 'unsafe', label: 'Unsafe link', hint: 'Change the link on the "longBreak" ending from https to http.' },
  { id: 'blank', label: 'Blank prompt', hint: 'Empty the question text of "feeling".' },
];

interface Edge {
  to: string;
  when?: { op: string; ref: unknown; value: unknown };
}
interface LabNode {
  id: string;
  type: string;
  config: Record<string, unknown>;
  edges: Edge[];
}
interface LabManifest {
  activityId: string;
  nodes: LabNode[];
}

export interface Variant {
  readonly manifest: unknown;
  /** The node shown in the code panel. */
  readonly focus: LabNode;
  /** A substring of the changed line in the code panel, or null. */
  readonly changed: string | null;
}

/** Default rest-need threshold of the "longBreak" edge in the demo manifest. */
export const DEFAULT_THRESHOLD = 3;

export function makeVariant(fault: FaultId, threshold: number): Variant {
  const m = structuredClone(STUDY_BREAK) as LabManifest;
  const node = (id: string): LabNode => {
    const n = m.nodes.find((x) => x.id === id);
    if (n === undefined) throw new Error(`lab: the demo manifest has no "${id}" node`);
    return n;
  };
  const breakLength = node('breakLength');
  const gte = breakLength.edges[0]?.when;
  if (gte !== undefined) gte.value = threshold;
  let focus = breakLength;
  let changed: string | null = threshold === DEFAULT_THRESHOLD ? null : `"restNeed"}, "value": ${threshold}`;

  if (fault === 'dangling') {
    const last = breakLength.edges.at(-1);
    if (last !== undefined) last.to = 'nap';
    changed = '"to": "nap"';
  } else if (fault === 'loop') {
    const last = breakLength.edges.at(-1);
    if (last !== undefined) last.to = 'feeling';
    changed = '"to": "feeling"';
  } else if (fault === 'unsafe') {
    focus = node('longBreak');
    const cta = focus.config['cta'] as { url: string } | undefined;
    if (cta !== undefined) cta.url = cta.url.replace('https://', 'http://');
    changed = '"url": "http://';
  } else if (fault === 'blank') {
    focus = node('feeling');
    focus.config['prompt'] = '   ';
    changed = '"prompt": "   "';
  }
  m.activityId = fault === 'none' ? m.activityId : `${m.activityId}-${fault}`;
  return { manifest: m, focus, changed };
}

export interface CodeLine {
  readonly n: number;
  readonly text: string;
  readonly changed: boolean;
}

/** One-line JSON with a space after each colon and comma, for the code panel. */
function inline(value: unknown): string {
  return JSON.stringify(value).replace(/":/g, '": ').replace(/,"/g, ', "');
}

/** The focus node as JSON lines: one option and one edge per line, so the panel stays short. */
export function codeLines(v: Variant): readonly CodeLine[] {
  const marker = '§§';
  const text = JSON.stringify(
    v.focus,
    (key, value: unknown) => (key === 'options' || key === 'edges' ? (value as unknown[]).map((x) => marker + inline(x)) : value),
    2,
  ).replace(new RegExp(`"${marker}(.*)"(,?)$`, 'gm'), (_, json: string, comma: string) => JSON.parse(`"${json}"`) + comma);
  return text.split('\n').map((line, i) => ({ n: i + 1, text: line, changed: v.changed !== null && line.includes(v.changed) }));
}
