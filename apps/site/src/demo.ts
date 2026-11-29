// Data for the "Define it. Check it. Play it." demo (visual-redesign D2). The activity is the
// core demo manifest; the broken copy points one edge at a node that does not exist, which the
// real validator reports. The code panel shows the real edges of the "breakLength" node. No React.
import studyBreak from '../../../activities/core-demo-study-break.json';

interface ManifestShape {
  activityId: string;
  nodes: { id: string; type: string; edges: { to: string; when?: unknown }[] }[];
}

/** The demo manifest as JSON data (validated in the browser before playback). */
export const DEMO_MANIFEST: unknown = studyBreak;

const FOCUS_NODE = 'breakLength';
export const MISSING_NODE = 'nap';

/** A copy whose last "breakLength" edge goes to `nap`, a node that does not exist. */
export function brokenManifest(): unknown {
  const copy = JSON.parse(JSON.stringify(studyBreak)) as ManifestShape;
  copy.activityId = 'core-demo-study-break-broken';
  const last = copy.nodes.find((n) => n.id === FOCUS_NODE)?.edges.at(-1);
  if (last === undefined) throw new Error('demo: the activity has no "breakLength" edges');
  last.to = MISSING_NODE;
  return copy;
}

export interface CodeLine {
  readonly n: number;
  readonly text: string;
  /** True for the line the broken copy changes. */
  readonly changed: boolean;
}

/** The "breakLength" node as short JSON lines; `when` conditions are abbreviated. */
export function codeLines(broken: boolean): readonly CodeLine[] {
  const node = (studyBreak as ManifestShape).nodes.find((n) => n.id === FOCUS_NODE);
  if (node === undefined) return [];
  const edges = node.edges.map((edge, i) => {
    const last = i === node.edges.length - 1;
    const to = broken && last ? MISSING_NODE : edge.to;
    const when = edge.when === undefined ? '' : ', "when": …';
    return { text: `    { "to": "${to}"${when} }${last ? '' : ','}`, changed: last };
  });
  const lines = [
    { text: '{', changed: false },
    { text: `  "id": "${node.id}",`, changed: false },
    { text: `  "type": "${node.type}",`, changed: false },
    { text: '  "edges": [', changed: false },
    ...edges,
    { text: '  ]', changed: false },
    { text: '}', changed: false },
  ];
  return lines.map((line, i) => ({ n: i + 1, text: line.text, changed: line.changed && broken }));
}
