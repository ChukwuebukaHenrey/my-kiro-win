// Entry of `pnpm create-app <name>` (design C3): wires the real file system and process to `run`.
// Runs under `node --experimental-strip-types` from the repository root.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run, type CliIo } from './run.ts';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const io: CliIo = {
  root: REPO_ROOT,
  exists: (path) => existsSync(path),
  writeFile: (path, contents) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents, 'utf8');
  },
  out: (line) => {
    console.log(line);
  },
  err: (line) => {
    console.error(line);
  },
};

process.exitCode = run(process.argv.slice(2), io);
