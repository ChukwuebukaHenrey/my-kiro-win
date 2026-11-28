// The quiz-sprint profile: the node types bound to their precompiled validators.
import { defineProfile, type Profile } from '@dreame/runtime';
import { appNodeTypes } from './node-types/index.ts';
import {
  response_choice,
  response_content,
  response_outcome,
  validateManifest,
} from '../generated/quiz-sprint.validators.js';

export const APP_PROFILE_ID = 'quiz-sprint';

export const appProfile: Profile = defineProfile({
  id: APP_PROFILE_ID,
  nodeTypes: appNodeTypes,
  validateSchema: validateManifest,
  responseValidators: {
    content: response_content,
    choice: response_choice,
    outcome: response_outcome,
  },
});
