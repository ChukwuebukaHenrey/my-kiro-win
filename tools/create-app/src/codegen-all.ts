// Root `pnpm codegen` (design C4, D4; Requirement 5.1): runs the `@dreame/node-types` codegen,
// then the codegen of every `apps/*` package that defines a `codegen` script, in folder order.
// Stops at the first failure with its exit code. Imports only `node:*` modules.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const PACKAGE_NAME = /^@dreame\/[a-z][a-z0-9-]*$/;

interface PackageJson {
  readonly name?: unknown;
  readonly scripts?: { readonly codegen?: unknown };
}

/** Package names to run, in order: node-types first, then each app with a codegen script. */
export function codegenPackages(root: string = REPO_ROOT): string[] {
  const names = ['@dreame/node-types'];
  const appsDir = join(root, 'apps');
  if (!existsSync(appsDir)) return names;
  const folders = readdirSync(appsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
  for (const folder of folders) {
    const pkgPath = join(appsDir, folder, 'package.json');
    if (!existsSync(pkgPath)) continue;
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as PackageJson;
    if (typeof pkg.name !== 'string' || typeof pkg.scripts?.codegen !== 'string') continue;
    // The name is passed to a shell on Windows, so accept only package-name characters.
    if (!PACKAGE_NAME.test(pkg.name)) throw new Error(`codegen-all: ${pkgPath} has an unexpected package name`);
    names.push(pkg.name);
  }
  return names;
}

function main(): number {
  for (const name of codegenPackages()) {
    const result = spawnSync('pnpm', ['--filter', name, 'run', 'codegen'], {
      cwd: REPO_ROOT,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    if (result.status !== 0) {
      console.error(`codegen-all: ${name} codegen failed (exit ${String(result.status ?? result.signal)})`);
      return result.status ?? 1;
    }
  }
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
