// Planner (design C2, D2; Requirements 1.1, 2.4, 3.1, 3.3): renders every template file for an
// App_Name in memory. It reads the template and writes nothing; `run.ts` does the writing.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { derive, isValidName, RESERVED_NAMES } from './name.ts';

export interface PlannedFile {
  /** Path relative to the Root, with `/` separators. */
  readonly path: string;
  /** UTF-8 text with LF line endings and no BOM. */
  readonly contents: string;
}

export type PlanResult =
  | { readonly ok: false; readonly error: string }
  | { readonly ok: true; readonly files: readonly PlannedFile[] };

export const TEMPLATE_DIR: string = fileURLToPath(new URL('../template/', import.meta.url));

const TEMPLATE_SUFFIX = '.tmpl';
const PLACEHOLDER_MARK = '__APP_';

/** Every file under `dir`, as `/`-separated paths relative to `dir`, sorted. */
function listTemplate(dir: string, prefix = ''): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
    const rel = prefix === '' ? entry.name : `${prefix}/${entry.name}`;
    if (entry.isDirectory()) out.push(...listTemplate(dir, rel));
    else if (entry.isFile()) out.push(rel);
  }
  return out.sort();
}

/** The reason `name` fails the name rule (Requirement 1.2), or `null` when it passes. */
export function nameError(name: string): string | null {
  if (name === '') return 'create-app: give an app name, for example: pnpm create-app quiz-sprint';
  if (name.length < 2 || name.length > 31) return `create-app: the app name must be 2 to 31 characters long (got ${name.length})`;
  if (RESERVED_NAMES.includes(name)) return `create-app: "${name}" is reserved (${RESERVED_NAMES.join(', ')})`;
  if (!isValidName(name)) {
    return 'create-app: the app name must be lower-case letters and digits in words joined by single hyphens, starting with a letter (rule ^[a-z][a-z0-9]*(-[a-z0-9]+)*$)';
  }
  return null;
}

function render(text: string, name: string): string {
  const p = derive(name);
  return text
    .replace(/^﻿/, '')
    .replace(/\r\n/g, '\n')
    .replaceAll('__APP_PKG__', p.pkg)
    .replaceAll('__APP_TITLE__', p.title)
    .replaceAll('__APP_CLASS__', p.className)
    .replaceAll('__APP_ID__', p.id);
}

/**
 * Renders every template file for `name`. Rejects a name that fails the name rule. Throws if a
 * rendered path or file still holds a placeholder, which means the template has an unknown one.
 */
export function planFiles(name: string, templateDir: string = TEMPLATE_DIR): PlanResult {
  const error = nameError(name);
  if (error !== null) return { ok: false, error };
  const files: PlannedFile[] = [];
  for (const rel of listTemplate(templateDir)) {
    if (!rel.endsWith(TEMPLATE_SUFFIX)) continue;
    const path = render(rel.slice(0, -TEMPLATE_SUFFIX.length), name);
    const contents = render(readFileSync(join(templateDir, rel), 'utf8'), name);
    if (path.includes(PLACEHOLDER_MARK) || contents.includes(PLACEHOLDER_MARK)) {
      throw new Error(`create-app: ${rel} has a placeholder that is not one of __APP_ID__, __APP_PKG__, __APP_TITLE__, __APP_CLASS__`);
    }
    files.push({ path, contents });
  }
  return { ok: true, files };
}
