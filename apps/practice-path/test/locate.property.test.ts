// Property tests for the Locator (activity-check design "Testing strategy"; Requirements 5.1, 5.2).
// Evidence for the properties tested, not a proof of correctness.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { locatePointer } from '../src/check/locate.ts';

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

function escapeSegment(segment: string): string {
  return segment.replaceAll('~', '~0').replaceAll('/', '~1');
}

/** Every pointer into `value`, with the sub-value it names. */
function pointers(value: Json, prefix = ''): Array<readonly [string, Json]> {
  const out: Array<readonly [string, Json]> = [[prefix, value]];
  if (Array.isArray(value)) {
    value.forEach((item, i) => out.push(...pointers(item, `${prefix}/${i}`)));
  } else if (value !== null && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      const item = value[key];
      if (item !== undefined) out.push(...pointers(item, `${prefix}/${escapeSegment(key)}`));
    }
  }
  return out;
}

describe('locatePointer properties', () => {
  // Feature: activity-check, Property 1: the located span is the sub-value's text
  // **Validates: Requirements 5.1**
  it('Property 1: for any JSON value and path into it, the span at offset..end is the sub-value text', () => {
    fc.assert(
      fc.property(fc.jsonValue({ maxDepth: 4 }), fc.boolean(), (raw, pretty) => {
        const value = JSON.parse(JSON.stringify(raw)) as Json;
        const text = pretty ? JSON.stringify(value, null, 2) : JSON.stringify(value);
        for (const [pointer, sub] of pointers(value)) {
          const loc = locatePointer(text, pointer);
          expect(loc, pointer).not.toBeNull();
          if (loc === null) return;
          expect(JSON.parse(text.slice(loc.offset, loc.end))).toEqual(sub);
          const before = text.slice(0, loc.offset).split('\n');
          expect(loc.line).toBe(before.length);
          expect(loc.column).toBe((before.at(-1) ?? '').length + 1);
        }
      }),
      { numRuns: 200 },
    );
  });

  // Feature: activity-check, Property 2: the Locator never throws
  // **Validates: Requirements 5.2**
  it('Property 2: never throws for any text and pointer', () => {
    const jsonish = fc.stringMatching(/^[[\]{}",:0-9a-z \\/~-]*$/);
    fc.assert(
      fc.property(fc.oneof(fc.string(), jsonish), fc.oneof(fc.string(), jsonish), (text, pointer) => {
        locatePointer(text, pointer);
      }),
      { numRuns: 500 },
    );
  });
});
