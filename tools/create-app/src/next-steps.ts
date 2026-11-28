// Next_Steps (design C3, D6; Requirement 4.2): the exact shared-file edits a new app needs,
// printed by the Scaffold instead of written, so it never writes outside its two folders.

/** `quiz-sprint` → `quizSprint`: the identifier prefix used in the import lines. */
export function camelName(name: string): string {
  const [first = '', ...rest] = name.split('-');
  return first + rest.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
}

export function NEXT_STEPS(name: string): readonly string[] {
  const camel = camelName(name);
  const pkg = `@dreame/${name}`;
  return [
    `1. In tools/validate/package.json "dependencies", add: "${pkg}": "workspace:*",`,
    `2. In tools/validate/src/run.ts, add the import: import { appProfile as ${camel}Profile } from '${pkg}/profile';`,
    `   and add to PROFILES: '${name}': ${camel}Profile,`,
    `3. In tools/validate/test/shared-foundation.test.ts, add the import: import { appViews as ${camel}Views } from '${pkg}/views';`,
    `   and add to APP_VIEWS: ['${name}', ${camel}Views],`,
    '4. Run: pnpm install',
    '5. Run: pnpm check',
    `6. Run: pnpm --filter ${pkg} run build`,
  ];
}
