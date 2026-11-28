// Example tests for the Check_Page examples (activity-check design C2; Requirements 3.1, 3.3).
// Evidence for the examples listed, not a proof of correctness.
import { describe, expect, it } from 'vitest';
import { validateManifestText } from '@dreame/schema';
import { BROKEN_EXAMPLES, DEMO_TEXT } from '../src/check/examples.ts';
import { locatePointer } from '../src/check/locate.ts';
import { practiceProfile } from '../src/profile.ts';

describe('check examples', () => {
  it('the demo text passes the check', () => {
    const result = validateManifestText(DEMO_TEXT, practiceProfile);
    expect(result.ok).toBe(true);
  });

  it('lists the five broken examples in the design order', () => {
    expect(BROKEN_EXAMPLES.map((e) => e.id)).toEqual(['answer-key', 'missing-step', 'loop', 'unsafe-link', 'not-json']);
  });

  for (const example of BROKEN_EXAMPLES) {
    it(`${example.id} fails with ${example.expected}`, () => {
      const result = validateManifestText(example.text, practiceProfile);
      expect(result.ok).toBe(false);
      const codes = result.diagnostics
        .filter((d) => d.severity === 'error')
        .map((d) => `${d.stage}/${d.code}`);
      expect(codes).toContain(example.expected);
    });

    it(`${example.id}: every error path inside valid JSON is found by the locator`, () => {
      const result = validateManifestText(example.text, practiceProfile);
      for (const d of result.diagnostics) {
        if (d.stage === 'parse') continue;
        expect(locatePointer(example.text, d.path), `${d.code} at ${d.path}`).not.toBeNull();
      }
    });
  }
});
