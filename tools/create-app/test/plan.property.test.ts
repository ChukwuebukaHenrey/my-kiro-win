// Property test for the planner (design "Correctness Properties", Property 1).
// Evidence for the property tested, not a proof of correctness.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { isValidName } from '../src/name.ts';
import { planFiles } from '../src/plan.ts';

const validName = fc.stringMatching(/^[a-z][a-z0-9]{0,8}(-[a-z0-9]{1,6}){0,3}$/).filter((n) => n.length >= 2 && n.length <= 31);
const anyName = fc.oneof(validName, fc.string({ maxLength: 40 }), fc.constantFrom('core', 'ui', 'practice-path', '../x', 'a/b', ''));

describe('planFiles', () => {
  // Feature: create-app, Property 1: The planner obeys the name rule, write scope and placeholder rule
  // **Validates: Requirements 1.1, 2.4, 3.1**
  it('Property 1: obeys the name rule, write scope and placeholder rule for any name', () => {
    fc.assert(
      fc.property(anyName, (name) => {
        const plan = planFiles(name);
        expect(plan.ok).toBe(isValidName(name));
        if (!plan.ok) return;
        const paths = plan.files.map((f) => f.path);
        expect(new Set(paths).size).toBe(paths.length);
        expect(paths).toContain(`activities/${name}-sample.json`);
        for (const file of plan.files) {
          const inApp = file.path.startsWith(`apps/${name}/`) && !file.path.includes('..');
          expect(inApp || file.path === `activities/${name}-sample.json`, file.path).toBe(true);
          expect(file.contents.includes('__APP_'), file.path).toBe(false);
          expect(file.contents.includes('\r'), file.path).toBe(false);
          expect(file.contents.startsWith('﻿'), file.path).toBe(false);
        }
      }),
      { numRuns: 100 },
    );
  });
});
