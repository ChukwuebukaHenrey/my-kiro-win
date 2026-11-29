// Step progress for the player's progress bar (visual-redesign design D5). Pure, no React.
// The total adapts to the branch taken: steps already visited plus the longest path still
// ahead of the current node, so the bar reaches the end exactly at an outcome.
import type { Runtime } from '@dreame/runtime';

export interface StepProgress {
  /** Steps shown so far, counting the current one (from 1). */
  readonly step: number;
  /** `step` plus the longest number of steps still possible after the current one. */
  readonly total: number;
}

/** Number of nodes on the longest path that starts at `id` (validated manifests are acyclic). */
function longestFrom(rt: Runtime, id: string, memo: Map<string, number>, depth = 0): number {
  const known = memo.get(id);
  if (known !== undefined) return known;
  const node = rt.nodes.get(id);
  // The depth guard keeps an unvalidated cycle from overflowing the stack.
  if (node === undefined || depth > rt.nodes.size) return 1;
  let best = 0;
  for (const edge of node.edges) best = Math.max(best, longestFrom(rt, edge.to, memo, depth + 1));
  const result = 1 + best;
  memo.set(id, result);
  return result;
}

/** `visited` is the attempt's path length (nodes entered, including the current one). */
export function stepProgress(rt: Runtime, visited: number, currentNodeId: string, memo: Map<string, number>): StepProgress {
  const step = Math.max(1, visited);
  const total = step - 1 + longestFrom(rt, currentNodeId, memo);
  return { step, total: Math.max(step, total) };
}
