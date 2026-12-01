// @vitest-environment node
//
// Tests for scripts/if-pro.mjs, the Pro-presence guard (psl-1-review M2). The
// branch cases build a synthetic root in a mkdtemp dir (removed afterEach); the
// wiring case reads the real package.json.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as guard from './if-pro.mjs';

const { runGuard, parseArgs, shellQuote, isProPresent, skipLine, PRO_SIGNALS_REL, REPO_ROOT } = guard as {
  runGuard: (argv: string[], opts?: { rootDir?: string; scriptName?: string }) => number;
  parseArgs: (argv: string[]) => { skipExit?: number; command?: string; error?: string };
  shellQuote: (arg: string) => string;
  isProPresent: (rootDir?: string) => boolean;
  skipLine: (scriptName: string) => string;
  PRO_SIGNALS_REL: string[];
  REPO_ROOT: string;
};

const tmpDirs: string[] = [];

function scratch(signals: string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'if-pro-test-'));
  tmpDirs.push(root);
  for (const rel of signals) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), '');
  }
  return root;
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
  vi.restoreAllMocks();
});

/** Run the guard with console captured; returns the code and every printed line. */
function run(argv: string[], rootDir: string) {
  const out: string[] = [];
  const err: string[] = [];
  vi.spyOn(console, 'log').mockImplementation((line: string) => void out.push(line));
  vi.spyOn(console, 'error').mockImplementation((line: string) => void err.push(line));
  const code = runGuard(argv, { rootDir, scriptName: 'test:script' });
  return { code, out, err };
}

// A command that would leave a marker file if it ran.
function markerCommand(root: string): { argv0: string; marker: string } {
  const marker = join(root, 'ran.txt');
  return { argv0: `node -e "require('fs').writeFileSync(process.argv[1], 'x')" ${shellQuote(marker)}`, marker };
}

function exists(p: string): boolean {
  try {
    readFileSync(p);
    return true;
  } catch {
    return false;
  }
}

describe('if-pro: Pro absent', () => {
  it('--skip-exit=0 prints one skip line to stdout, exits 0 and does not run the command', () => {
    const root = scratch([]);
    const { argv0, marker } = markerCommand(root);
    const { code, out, err } = run(['--skip-exit=0', argv0], root);
    expect(code).toBe(0);
    expect(out).toEqual([skipLine('test:script')]);
    expect(out[0]).toBe('[test:script] Pro not present (pro/ or the Pro plugin is missing): skipping');
    expect(err).toEqual([]);
    expect(exists(marker)).toBe(false);
  });

  it('--skip-exit=2 prints one skip line to stderr, exits 2 and does not run the command', () => {
    const root = scratch([]);
    const { argv0, marker } = markerCommand(root);
    const { code, out, err } = run(['--skip-exit=2', argv0], root);
    expect(code).toBe(2);
    expect(err).toEqual([skipLine('test:script')]);
    expect(out).toEqual([]);
    expect(exists(marker)).toBe(false);
  });

  it.each(PRO_SIGNALS_REL.map((present) => [present]))('only %s present still counts as absent', (present) => {
    const root = scratch([present]);
    expect(isProPresent(root)).toBe(false);
    const { code, out } = run(['--skip-exit=0', 'node -e "process.exit(7)"'], root);
    expect(code).toBe(0);
    expect(out).toEqual([skipLine('test:script')]);
  });
});

describe('if-pro: Pro present', () => {
  it('runs the command and passes its exit code 0 through', () => {
    const root = scratch(PRO_SIGNALS_REL);
    expect(isProPresent(root)).toBe(true);
    const { argv0, marker } = markerCommand(root);
    const { code, out, err } = run(['--skip-exit=2', argv0], root);
    expect(code).toBe(0);
    expect(exists(marker)).toBe(true);
    expect(out).toEqual([]);
    expect(err).toEqual([]);
  });

  it('passes a non-zero exit code through unchanged, whatever --skip-exit says', () => {
    const root = scratch(PRO_SIGNALS_REL);
    expect(run(['--skip-exit=0', 'node -e "process.exit(3)"'], root).code).toBe(3);
    expect(run(['--skip-exit=2', 'node -e "process.exit(1)"'], root).code).toBe(1);
  });

  it('runs the command through the shell, so && chains work', () => {
    const root = scratch(PRO_SIGNALS_REL);
    expect(run(['--skip-exit=2', 'node -e "process.exit(0)" && node -e "process.exit(5)"'], root).code).toBe(5);
  });

  it("appends npm's extra args shell-quoted", () => {
    const root = scratch(PRO_SIGNALS_REL);
    const out = join(root, 'args.json');
    const cmd = `node -e "require('fs').writeFileSync(process.argv[1], JSON.stringify(process.argv.slice(2)))" ${shellQuote(out)}`;
    expect(run(['--skip-exit=0', cmd, '--run', "it's $HOME"], root).code).toBe(0);
    expect(JSON.parse(readFileSync(out, 'utf8'))).toEqual(['--run', "it's $HOME"]);
  });
});

describe('if-pro: bad arguments exit 2', () => {
  it.each([
    [[], 'expected --skip-exit=<0|2> first, got nothing'],
    [['vitest'], 'expected --skip-exit=<0|2> first, got "vitest"'],
    [['--skip-exit=1', 'vitest'], '--skip-exit must be 0 or 2, got 1'],
    [['--skip-exit=0'], 'no command given'],
  ])('%j', (argv, message) => {
    const root = scratch(PRO_SIGNALS_REL);
    expect(parseArgs(argv).error).toBe(message);
    const { code, err } = run(argv, root);
    expect(code).toBe(2);
    expect(err).toEqual([`[if-pro] could not run: ${message}`]);
  });
});

describe('if-pro: package.json wiring', () => {
  const scripts = (JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { scripts: Record<string, string> })
    .scripts;

  it.each([
    ['test:pro', 0, 'vitest --config pro/vite.config.ts'],
    ['type-check:pro', 0, 'tsc -p pro/tsconfig.json --noEmit'],
    ['build:premium', 2, 'tsc -p pro/tsconfig.json --noEmit && vite build --config pro/vite.config.ts'],
    ['package:pro', 2, 'node scripts/package-pro.mjs'],
    ['check:package-pro', 2, 'node scripts/check-package-pro.mjs'],
    ['release:pro', 2, 'npm run package:pro && npm run check:package-pro'],
  ])('%s runs through the guard with --skip-exit=%i', (name, skipExit, command) => {
    expect(scripts[name]).toBe(`node scripts/if-pro.mjs --skip-exit=${skipExit} '${command}'`);
  });

  it('no other script names the guard', () => {
    const guarded = Object.entries(scripts)
      .filter(([, cmd]) => cmd.includes('scripts/if-pro.mjs'))
      .map(([name]) => name)
      .sort();
    expect(guarded).toEqual(['build:premium', 'check:package-pro', 'package:pro', 'release:pro', 'test:pro', 'type-check:pro']);
  });
});
