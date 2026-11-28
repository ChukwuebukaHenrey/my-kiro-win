// I/O shell of the Scaffold (design C3, D2; Requirements 1.2, 1.3, 3.1–3.3, 4.1). Every check
// runs and every file is rendered before the first write. File access goes through `CliIo`, so
// tests run it against a temporary Root.
import { NEXT_STEPS } from './next-steps.ts';
import { planFiles } from './plan.ts';

export interface CliIo {
  /** The folder the Scaffold writes into; `/`-joined with planned paths. */
  readonly root: string;
  exists(path: string): boolean;
  /** Writes UTF-8 without BOM, creating parent folders. */
  writeFile(path: string, contents: string): void;
  out(line: string): void;
  err(line: string): void;
}

const USAGE = 'usage: pnpm create-app <name> [--root <dir>]';

function join(root: string, rel: string): string {
  return root.endsWith('/') || root.endsWith('\\') ? `${root}${rel}` : `${root}/${rel}`;
}

function countLines(text: string): number {
  if (text === '') return 0;
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
}

/** Parses `<name> [--root <dir>]`; returns the name and root, or an error line. */
export function parseArgs(argv: readonly string[]): { name: string; root: string | null } | { error: string } {
  let name: string | null = null;
  let root: string | null = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] ?? '';
    if (arg === '--root') {
      const value = argv[i + 1];
      if (value === undefined || value === '') return { error: `create-app: --root needs a folder. ${USAGE}` };
      root = value;
      i++;
    } else if (arg.startsWith('-')) {
      return { error: `create-app: unknown option ${arg}. ${USAGE}` };
    } else if (name === null) {
      name = arg;
    } else {
      return { error: `create-app: give one app name only. ${USAGE}` };
    }
  }
  return { name: name ?? '', root };
}

/** Runs the Scaffold. Returns the exit code: 0 when every file was written, 1 otherwise. */
export function run(argv: readonly string[], io: CliIo): number {
  const args = parseArgs(argv);
  if ('error' in args) {
    io.err(args.error);
    return 1;
  }
  const root = args.root ?? io.root;
  const plan = planFiles(args.name);
  if (!plan.ok) {
    io.err(plan.error);
    return 1;
  }
  const appDir = `apps/${args.name}`;
  const taken = [appDir, ...plan.files.map((f) => f.path)].find((rel) => io.exists(join(root, rel)));
  if (taken !== undefined) {
    io.err(`create-app: ${taken} already exists; nothing was written`);
    return 1;
  }
  let lines = 0;
  for (const file of plan.files) {
    io.writeFile(join(root, file.path), file.contents);
    lines += countLines(file.contents);
    io.out(`  wrote ${file.path}`);
  }
  io.out(`create-app: wrote ${plan.files.length} files, ${lines} lines`);
  io.out('Next steps:');
  for (const step of NEXT_STEPS(args.name)) io.out(step);
  return 0;
}
