// Example tests for the Scaffold shell, next steps and codegen discovery (design C3, C4;
// Requirements 1.2, 1.3, 3.1, 3.3, 4.1, 4.2, 5.1, 10.1). Evidence for the cases listed, not a
// proof of correctness.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { codegenPackages } from '../src/codegen-all.ts';
import { NEXT_STEPS, camelName } from '../src/next-steps.ts';
import { planFiles } from '../src/plan.ts';
import { parseArgs, run, type CliIo } from '../src/run.ts';

const SRC = fileURLToPath(new URL('../src/', import.meta.url));
const temps: string[] = [];

afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function tempRoot(): string {
  const dir = mkdtempSync(join(tmpdir(), 'create-app-'));
  temps.push(dir);
  return dir;
}

function realIo(root: string): CliIo & { readonly stdout: string[]; readonly stderr: string[] } {
  const stdout: string[] = [];
  const stderr: string[] = [];
  return {
    root,
    stdout,
    stderr,
    exists: (path) => existsSync(path),
    writeFile: (path, contents) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, contents, 'utf8');
    },
    out: (line) => stdout.push(line),
    err: (line) => stderr.push(line),
  };
}

function listAll(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)).split(sep).join('/'))
    .sort();
}

describe('parseArgs', () => {
  it('reads the name and --root', () => {
    expect(parseArgs(['quiz', '--root', 'x'])).toEqual({ name: 'quiz', root: 'x' });
    expect(parseArgs([])).toEqual({ name: '', root: null });
  });
  it('rejects unknown options, a second name and a bare --root', () => {
    for (const argv of [['--force', 'a1'], ['a1', 'b2'], ['a1', '--root']]) {
      expect(parseArgs(argv)).toHaveProperty('error');
    }
  });
});

describe('run', () => {
  it('rejects a missing, bad or reserved name with one error line and writes nothing', () => {
    for (const argv of [[], ['Bad_Name'], ['x'], ['ui'], ['practice-path'], ['a'.repeat(32)]]) {
      const root = tempRoot();
      const io = realIo(root);
      expect(run(argv, io), argv.join(' ')).toBe(1);
      expect(io.stderr.length).toBe(1);
      expect(io.stdout).toEqual([]);
      expect(listAll(root)).toEqual([]);
    }
  });

  it('refuses when the app folder or sample already exists, writing nothing', () => {
    for (const existing of ['apps/demo-app/README.md', 'activities/demo-app-sample.json']) {
      const root = tempRoot();
      mkdirSync(dirname(join(root, existing)), { recursive: true });
      writeFileSync(join(root, existing), 'keep', 'utf8');
      const io = realIo(root);
      expect(run(['demo-app'], io)).toBe(1);
      expect(io.stderr.join('\n')).toMatch(/already exists/);
      expect(listAll(root)).toEqual([existing]);
    }
  });

  it('writes every planned file as UTF-8 without BOM and with LF, under the two allowed places only', () => {
    const root = tempRoot();
    const io = realIo(root);
    expect(run(['demo-app'], io)).toBe(0);
    const plan = planFiles('demo-app');
    if (!plan.ok) throw new Error(plan.error);
    const written = listAll(root);
    expect(written).toEqual(plan.files.map((f) => f.path).sort());
    for (const path of written) {
      expect(path.startsWith('apps/demo-app/') || path === 'activities/demo-app-sample.json', path).toBe(true);
      const bytes = readFileSync(join(root, path));
      expect(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf, path).toBe(false);
      expect(bytes.includes(0x0d), path).toBe(false);
    }
  });

  it('prints each path, the totals and the next steps', () => {
    const io = realIo(tempRoot());
    expect(run(['demo-app'], io)).toBe(0);
    const plan = planFiles('demo-app');
    if (!plan.ok) throw new Error(plan.error);
    for (const file of plan.files) expect(io.stdout).toContain(`  wrote ${file.path}`);
    expect(io.stdout.join('\n')).toMatch(new RegExp(`wrote ${plan.files.length} files, \\d+ lines`));
    expect(io.stdout.slice(-NEXT_STEPS('demo-app').length)).toEqual([...NEXT_STEPS('demo-app')]);
    expect(io.stderr).toEqual([]);
  });

  it('honours --root', () => {
    const root = tempRoot();
    const io = realIo('/does/not/matter');
    expect(run(['demo-app', '--root', root], io)).toBe(0);
    expect(existsSync(join(root, 'activities', 'demo-app-sample.json'))).toBe(true);
  });
});

describe('NEXT_STEPS', () => {
  it('gives the three shared edits, then install, check and build', () => {
    expect(camelName('quiz-sprint')).toBe('quizSprint');
    const steps = NEXT_STEPS('quiz-sprint').join('\n');
    expect(steps).toContain('"@dreame/quiz-sprint": "workspace:*",');
    expect(steps).toContain("import { appProfile as quizSprintProfile } from '@dreame/quiz-sprint/profile';");
    expect(steps).toContain("'quiz-sprint': quizSprintProfile,");
    expect(steps).toContain("import { appViews as quizSprintViews } from '@dreame/quiz-sprint/views';");
    expect(steps).toContain("['quiz-sprint', quizSprintViews],");
    expect(steps).toMatch(/pnpm install[\s\S]*pnpm check[\s\S]*pnpm --filter @dreame\/quiz-sprint run build/);
  });
});

describe('codegenPackages', () => {
  it('lists node-types first, then every app with a codegen script, in folder order', () => {
    const root = tempRoot();
    const app = (folder: string, pkg: object): void => {
      mkdirSync(join(root, 'apps', folder), { recursive: true });
      writeFileSync(join(root, 'apps', folder, 'package.json'), JSON.stringify(pkg), 'utf8');
    };
    app('b-app', { name: '@dreame/b-app', scripts: { codegen: 'x' } });
    app('a-app', { name: '@dreame/a-app', scripts: { codegen: 'x' } });
    app('no-codegen', { name: '@dreame/no-codegen', scripts: {} });
    mkdirSync(join(root, 'apps', 'empty'));
    expect(codegenPackages(root)).toEqual(['@dreame/node-types', '@dreame/a-app', '@dreame/b-app']);
  });

  it('finds the apps of this repository', () => {
    const names = codegenPackages();
    expect(names[0]).toBe('@dreame/node-types');
    expect(names).toContain('@dreame/practice-path');
    expect(names).toContain('@dreame/shop-challenge');
  });

  it('rejects a package name with shell characters', () => {
    const root = tempRoot();
    mkdirSync(join(root, 'apps', 'bad'), { recursive: true });
    writeFileSync(join(root, 'apps', 'bad', 'package.json'), JSON.stringify({ name: 'x & y', scripts: { codegen: 'x' } }));
    expect(() => codegenPackages(root)).toThrow(/unexpected package name/);
  });
});

describe('Scaffold imports (Requirement 10.1)', () => {
  it('imports only node:* modules and files in tools/create-app/src', () => {
    for (const file of readdirSync(SRC).filter((f) => f.endsWith('.ts'))) {
      const source = readFileSync(join(SRC, file), 'utf8');
      for (const m of source.matchAll(/^import[^'"]*['"]([^'"]+)['"]/gm)) {
        const spec = m[1] ?? '';
        expect(spec.startsWith('node:') || /^\.\/[\w-]+\.ts$/.test(spec), `${file}: ${spec}`).toBe(true);
      }
    }
  });
});
