// Plain-language names for the validator stages (activity-check design D6, Requirement 2.1). No React.
import type { Stage } from '@dreame/schema';

export const STAGE_LABELS: Readonly<Record<Stage, string>> = Object.freeze({
  parse: 'Reading the JSON',
  schema: 'Shape of the file',
  caps: 'Size limits',
  ids: 'IDs',
  refs: 'References',
  dag: 'Loops',
  terminal: 'Endings',
  conditions: 'Rules and answers',
});

/** The JSON Pointer as shown on the page; the empty pointer names the whole file. */
export function describePath(path: string): string {
  return path === '' ? '(whole file)' : path;
}
