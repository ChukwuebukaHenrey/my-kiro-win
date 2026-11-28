// Node types of the quiz-sprint profile in profile order: the core types only. Imports no
// generated code and no React, so the codegen script and the validate CLI can load it.
import type { AnyNodeType } from '@dreame/runtime';
import { coreNodeTypes } from '@dreame/node-types';

export const appNodeTypes: readonly AnyNodeType[] = [...coreNodeTypes];
