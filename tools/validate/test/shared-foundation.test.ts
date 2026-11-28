// Shared_Foundation_Test (create-app design C5, D10; Requirements 5.3, 8.1–8.3). Every app runs
// the same core node-type objects, the same core view components and the same reducer, so one
// fix in a shared package reaches every app. This is evidence for the properties tested, not a
// universal proof.
import { describe, expect, it } from 'vitest';
import { coreNodeTypes } from '@dreame/node-types';
import { createAttempt, createRuntime, reduce, type Action, type AttemptState, type Profile } from '@dreame/runtime';
import { validateManifest } from '@dreame/schema';
import { ChoiceNodeView, ContentNodeView, OutcomeNodeView, type RenderRegistry } from '@dreame/ui';
import { practiceViews } from '@dreame/practice-path/views';
import { appViews as quizSprintViews } from '@dreame/quiz-sprint/views';
import { shopViews } from '@dreame/shop-challenge/views';
import { PROFILES } from '../src/run.ts';
// Imported as a module so the test needs no file-system path.
import studyBreak from '../../../activities/core-demo-study-break.json';

/** Each app's view registry, by profile ID. */
const APP_VIEWS: ReadonlyArray<readonly [string, RenderRegistry]> = [
  ['shop-challenge', shopViews],
  ['practice-path', practiceViews],
  ['quiz-sprint', quizSprintViews],
];

const CORE_VIEWS = { content: ContentNodeView, choice: ChoiceNodeView, outcome: OutcomeNodeView } as const;
const CORE_TYPES = ['content', 'choice', 'outcome'] as const;

const SEED = 20261128;
const CLOCK = { now: 1_800_000_000_000 };
const ACTIONS: readonly Action[] = [
  { type: 'respond', nodeId: 'intro', response: {} },
  { type: 'respond', nodeId: 'feeling', response: { optionId: 'tired' } },
  { type: 'respond', nodeId: 'breakLength', response: { optionId: 'thirty' } },
];

function appProfiles(): Array<readonly [string, Profile]> {
  return Object.entries(PROFILES)
    .filter(([id]) => id !== 'core')
    .map(([id, profile]) => [id, profile as Profile] as const);
}

/** Replays ACTIONS on the core demo, relabelled with the profile's ID, under `profile`. */
function replay(profile: Profile): AttemptState {
  const result = validateManifest({ ...studyBreak, profile: profile.id }, profile);
  if (!result.ok) throw new Error(`${profile.id}: ${result.diagnostics.map((d) => d.message).join('; ')}`);
  const rt = createRuntime(profile, result.manifest);
  let state = createAttempt(rt, SEED, CLOCK);
  for (const action of ACTIONS) state = reduce(rt, state, action, CLOCK);
  return state;
}

describe('shared foundation', () => {
  it('lists every app profile and every app view registry', () => {
    expect(appProfiles().map(([id]) => id).sort()).toEqual(APP_VIEWS.map(([id]) => id).sort());
  });

  it('every app profile uses the core node-type objects of @dreame/node-types', () => {
    for (const [id, profile] of appProfiles()) {
      for (const type of CORE_TYPES) {
        const shared = coreNodeTypes.find((t) => t.type === type);
        expect(shared, type).toBeDefined();
        expect(profile.nodeTypes.find((t) => t.type === type), `${id} ${type}`).toBe(shared);
      }
    }
  });

  it('every app view registry uses the core view components of @dreame/ui', () => {
    for (const [id, views] of APP_VIEWS) {
      for (const type of CORE_TYPES) {
        expect(views.get(type), `${id} ${type}`).toBe(CORE_VIEWS[type]);
      }
    }
  });

  it('one core manifest and action list end the same way under every app profile', () => {
    const ends = appProfiles().map(([id, profile]) => {
      const s = replay(profile);
      return { id, status: s.status, node: s.currentNodeId, vars: s.vars };
    });
    expect(ends.length).toBeGreaterThanOrEqual(3);
    for (const end of ends) {
      expect({ ...end, id: '' }).toEqual({ id: '', status: 'finished', node: 'longBreak', vars: { restNeed: 4 } });
    }
  });
});
