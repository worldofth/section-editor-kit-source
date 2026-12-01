// @vitest-environment node
//
// Locks the free release build's input contract (plugin-directory-submission
// pds-998-1; lesson build-input-set-is-what-the-toolchain-reads): the
// release-input snapshot's path list, Tailwind's explicit source list in
// src/index.css, and the VITE_* environment guard shared by package:free and
// check:package. No case runs a build or touches build/ or a real dist/; the
// guard cases pass explicit env objects, never process.env (Vitest runs Vite in
// serve mode, where a local .env still feeds VITE_* keys into process.env).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as checker from './check-package.mjs';
import * as packager from './package-free.mjs';

interface RuleResult {
  name: string;
  status: 'pass' | 'fail' | 'error';
  hits: string[];
  allowlisted: string[];
  message?: string;
}

interface ChannelRules {
  channel: string;
  excludedRelPrefixes: readonly string[];
  headerLine: string | null;
  headerAfter: string | null;
  requiredPaths: readonly string[];
  forbidUpdaterPatterns: boolean;
}

const {
  SOURCE_STATUS_PATHS,
  DISCOVERABLE_CONFIG_PATHSPECS,
  viteEnvKeys,
  CHANNELS,
  CHANNEL_HEADER_LINE,
  PackageFreeError,
  channelRules,
  channelOutputs,
  parseChannelArgs,
  filterKeptForChannel,
  insertChannelHeader,
  updateUriHeaderLines,
  writeZip,
} = packager as {
  SOURCE_STATUS_PATHS: readonly string[];
  DISCOVERABLE_CONFIG_PATHSPECS: readonly string[];
  viteEnvKeys: (env: Record<string, string | undefined>) => string[];
  CHANNELS: readonly string[];
  CHANNEL_HEADER_LINE: string;
  PackageFreeError: new (message: string) => Error;
  channelRules: (channel: unknown) => ChannelRules;
  channelOutputs: (channel: string) => { dir: string; tree: string; zip: string };
  parseChannelArgs: (argv: string[]) => string;
  filterKeptForChannel: (kept: string[], rules: Pick<ChannelRules, 'excludedRelPrefixes'>) => { kept: string[]; excluded: string[] };
  insertChannelHeader: (text: string, rules: Pick<ChannelRules, 'headerLine' | 'headerAfter'>) => string;
  updateUriHeaderLines: (text: string) => string[];
  writeZip: (o?: { parentDir?: string; rootName?: string; outZip?: string }) => Promise<number>;
};
const { exitCodeFor, formatReport } = checker as {
  exitCodeFor: (results: Array<Pick<RuleResult, 'name' | 'status'>>, o?: { allowPlaceholderUrls?: boolean }) => number;
  formatReport: (results: RuleResult[], o?: { allowPlaceholderUrls?: boolean }) => { text: string; code: number };
};

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel: string): string => readFileSync(join(REPO_ROOT, rel), 'utf8');
const withoutCssComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '');

describe('SOURCE_STATUS_PATHS (package:free release-input snapshot)', () => {
  it('watches every tracked input the build reads, including the paths pds-998-1 added', () => {
    for (const path of [
      'site/web/app/plugins/section-editor-kit',
      'packages',
      'scripts/package-free.mjs',
      'src',
      'public',
      'build-profiles',
      'vite-plugins',
      'vite.config.ts',
      'tsconfig.json',
      'tsconfig.app.json',
      'tsconfig.node.json',
      'package.json',
      'package-lock.json',
      '.gitignore',
      '.ignore',
    ]) {
      expect(SOURCE_STATUS_PATHS).toContain(path);
    }
  });

  it('names only paths that exist in the repo, never a glob', () => {
    for (const path of SOURCE_STATUS_PATHS) {
      expect(existsSync(join(REPO_ROOT, path)), path).toBe(true);
      expect(path, path).not.toMatch(/[*?[]/);
    }
  });

  it('is frozen', () => {
    expect(Object.isFrozen(SOURCE_STATUS_PATHS)).toBe(true);
  });
});

describe('DISCOVERABLE_CONFIG_PATHSPECS (config files the build would discover)', () => {
  // A git pathspec glob: `*` matches any run of characters, `/` included (no
  // other wildcard is used here); every other character is literal.
  const matchesPathspec = (pathspec: string, path: string): boolean => {
    const pattern = pathspec
      .split('*')
      .map((part) => part.replace(/[.+?^$()|[\]\\{}]/g, '\\$&'))
      .join('.*');
    return new RegExp(`^${pattern}$`).test(path);
  };

  it('covers every root config name Vite and its PostCSS loader discover', () => {
    const discovered = [
      // Vite 7 DEFAULT_CONFIG_FILES
      'vite.config.js',
      'vite.config.mjs',
      'vite.config.ts',
      'vite.config.cjs',
      'vite.config.mts',
      'vite.config.cts',
      // postcss-load-config search places (package.json is in SOURCE_STATUS_PATHS)
      '.postcssrc',
      '.postcssrc.json',
      '.postcssrc.yaml',
      '.postcssrc.yml',
      '.postcssrc.ts',
      '.postcssrc.cts',
      '.postcssrc.mts',
      '.postcssrc.js',
      '.postcssrc.cjs',
      '.postcssrc.mjs',
      'postcss.config.ts',
      'postcss.config.cts',
      'postcss.config.mts',
      'postcss.config.js',
      'postcss.config.cjs',
      'postcss.config.mjs',
    ];
    for (const name of discovered) {
      expect(DISCOVERABLE_CONFIG_PATHSPECS.some((spec) => matchesPathspec(spec, name)), name).toBe(true);
    }
    expect(DISCOVERABLE_CONFIG_PATHSPECS.some((spec) => matchesPathspec(spec, 'src/vite.config.js'))).toBe(false);
  });

  it('is a frozen list of globs, exempt from the exists rule', () => {
    expect(Object.isFrozen(DISCOVERABLE_CONFIG_PATHSPECS)).toBe(true);
    expect([...DISCOVERABLE_CONFIG_PATHSPECS].sort()).toEqual(['.postcssrc*', 'postcss.config.*', 'vite.config.*']);
    for (const spec of DISCOVERABLE_CONFIG_PATHSPECS) expect(spec, spec).toContain('*');
  });

  it('joins SOURCE_STATUS_PATHS in the one status snapshot', () => {
    expect(read('scripts/package-free.mjs')).toContain(
      "git(['status', '--porcelain', '--', ...SOURCE_STATUS_PATHS, ...DISCOVERABLE_CONFIG_PATHSPECS])",
    );
  });

  it('reports a new untracked file that matches a pathspec although no match existed before', () => {
    const repo = mkdtempSync(join(tmpdir(), 'sek-pathspec-'));
    try {
      const status = (): string =>
        execFileSync('git', ['-C', repo, 'status', '--porcelain', '--', ...DISCOVERABLE_CONFIG_PATHSPECS], {
          encoding: 'utf8',
        });
      execFileSync('git', ['init', '--quiet', repo]);
      expect(status()).toBe('');
      writeFileSync(join(repo, 'vite.config.js'), 'export default {}\n');
      writeFileSync(join(repo, '.postcssrc.json'), '{}\n');
      expect(status().split('\n').filter(Boolean).sort()).toEqual(['?? .postcssrc.json', '?? vite.config.js']);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
});

describe('src/index.css declares its Tailwind sources explicitly', () => {
  const css = withoutCssComments(read('src/index.css'));

  it('turns automatic source detection off on the utilities directive', () => {
    expect(css).toMatch(/@tailwind\s+utilities\s+source\(none\)\s*;/);
    expect(css).not.toMatch(/@tailwind\s+utilities\s*;/);
  });

  it('has no whole-framework import that would bring automatic detection back', () => {
    for (const match of css.matchAll(/@import\s+["']tailwindcss["']([^;]*);/g)) {
      expect(match[1]).toContain('source(none)');
    }
  });

  it('replaces the old deny-list: no @source not line', () => {
    expect(css).not.toMatch(/@source\s+not\b/);
  });

  it('lists src and only existing in-repo product paths, never prose or nested repos', () => {
    const sources = [...css.matchAll(/@source\s+(?!inline\()["']([^"']+)["']\s*;/g)].map((m) => m[1]);
    expect(sources.length).toBeGreaterThan(0);
    const cssDir = join(REPO_ROOT, 'src');
    const resolved = sources.map((source) => relative(REPO_ROOT, resolve(cssDir, source)));
    expect(resolved).toContain('src');
    for (const rel of resolved) {
      expect(rel === '' || rel.startsWith('..'), rel).toBe(false);
      expect(existsSync(join(REPO_ROOT, rel)), rel).toBe(true);
      expect(realpathSync(join(REPO_ROOT, rel)).startsWith(realpathSync(REPO_ROOT) + sep), rel).toBe(true);
      for (const banned of ['.context', '.frameworks', 'docs-site', 'marketing-site']) {
        expect(rel === banned || rel.startsWith(banned + sep), `${rel} is under ${banned}`).toBe(false);
      }
    }
  });
});

describe('viteEnvKeys (the VITE_* environment guard)', () => {
  it('returns only VITE_-prefixed keys, sorted, and never a value', () => {
    const env = {
      VITE_ZETA: 'secret-zeta-value',
      PATH: '/usr/bin',
      VITE_ALPHA: '',
      NOT_VITE_X: 'x',
      vite_lower: 'y',
      SEK_BUILD_PROFILE: 'build-profiles/free.yaml',
    };
    const keys = viteEnvKeys(env);
    expect(keys).toEqual(['VITE_ALPHA', 'VITE_ZETA']);
    expect(keys.join(' ')).not.toContain('secret-zeta-value');
  });

  it('returns an empty list for an environment without VITE_* keys', () => {
    expect(viteEnvKeys({ PATH: '/usr/bin', HOME: '/home/x' })).toEqual([]);
  });

  it('runs before the build in both scripts, and the checker reuses the packager function', () => {
    const packagerSource = read('scripts/package-free.mjs');
    const guard = packagerSource.indexOf('viteEnvKeys(process.env)');
    expect(guard).toBeGreaterThan(-1);
    expect(guard).toBeLessThan(packagerSource.indexOf("execFileAsync('npm', ['run', 'build:free']"));

    const checkerSource = read('scripts/check-package.mjs');
    expect(checkerSource).toMatch(/import\s*\{[^}]*\bviteEnvKeys\b[^}]*\}\s*from\s*'\.\/package-free\.mjs'/);
    expect(checkerSource).not.toContain("startsWith('VITE_')");
    const checkerGuard = checkerSource.indexOf('viteEnvKeys(process.env)');
    expect(checkerGuard).toBeGreaterThan(-1);
    expect(checkerGuard).toBeLessThan(checkerSource.indexOf("execFileAsync('npm', ['run', 'build:free']"));
  });

  it("maps the checker's env-guard could-not-run result to exit 2 and prints it without a freshness result", () => {
    const results: RuleResult[] = [
      { name: 'main-file', status: 'pass', hits: [], allowlisted: [] },
      { name: 'source-parity', status: 'pass', hits: [], allowlisted: [] },
      {
        name: 'env-guard',
        status: 'error',
        hits: [],
        allowlisted: [],
        message: 'could not run the freshness rebuild: VITE_* variables are set in the environment (VITE_HISTORY_LIMIT)',
      },
    ];
    expect(exitCodeFor(results)).toBe(2);
    expect(exitCodeFor(results, { allowPlaceholderUrls: true })).toBe(2);
    const { text, code } = formatReport(results, { allowPlaceholderUrls: true });
    expect(code).toBe(2);
    expect(text).toContain('ERROR env-guard');
    expect(text).toContain('VITE_HISTORY_LIMIT');
    expect(text).not.toMatch(/^(PASS|FAIL|ERROR) freshness$/m);
    expect(text.split('\n').at(-1)).toBe('COULD NOT RUN: env-guard');
  });
});

// The channel contract (public-source-launch psl-3-1, spec D8, plan P4). Pure
// functions only: no case builds, and the one real file read is the committed
// main file, read-only. The field name is built at run time.
const URI_FIELD = ['Update', ' URI:'].join('');

const HEADER = `<?php
/**
 * Plugin Name: Section Editor Kit
 * Version:     1.0.0
 * Requires PHP:      8.2
 * Requires at least: 6.7
 */

if (! defined('ABSPATH')) {
    exit;
}
`;

describe('channelRules (the one source of every channel difference)', () => {
  it('knows exactly github and wporg, in release order', () => {
    expect(CHANNELS).toEqual(['github', 'wporg']);
    expect(Object.isFrozen(CHANNELS)).toBe(true);
  });

  it('github: the header line after Requires at least, nothing excluded, no pattern scan, the updater class required', () => {
    const rules = channelRules('github');
    expect(rules).toEqual({
      channel: 'github',
      excludedRelPrefixes: [],
      headerLine: CHANNEL_HEADER_LINE,
      headerAfter: 'Requires at least:',
      requiredPaths: ['includes/Updater/GitHubUpdater.php'],
      forbidUpdaterPatterns: false,
    });
    expect(CHANNEL_HEADER_LINE).toBe(` * ${URI_FIELD}        https://github.com/worldofth/section-editor-kit`);
    expect(Object.isFrozen(rules)).toBe(true);
    expect(Object.isFrozen(rules.requiredPaths)).toBe(true);
  });

  it('wporg: no header line, includes/Updater/ excluded, updater patterns forbidden', () => {
    expect(channelRules('wporg')).toEqual({
      channel: 'wporg',
      excludedRelPrefixes: ['includes/Updater/'],
      headerLine: null,
      headerAfter: null,
      requiredPaths: [],
      forbidUpdaterPatterns: true,
    });
  });

  it.each([['svn'], [''], [undefined], ['GitHub']])('throws a PackageFreeError naming the accepted values for %j', (channel) => {
    expect(() => channelRules(channel)).toThrow(PackageFreeError);
    expect(() => channelRules(channel)).toThrow('expected one of github, wporg');
  });

  it('lays the outputs out per P4: build/<channel>/section-editor-kit/ and its ZIP beside it', () => {
    for (const channel of CHANNELS) {
      const out = channelOutputs(channel);
      expect(relative(REPO_ROOT, out.dir)).toBe(join('build', channel));
      expect(relative(REPO_ROOT, out.tree)).toBe(join('build', channel, 'section-editor-kit'));
      expect(relative(REPO_ROOT, out.zip)).toBe(join('build', channel, 'section-editor-kit.zip'));
    }
    expect(() => channelOutputs('svn')).toThrow(PackageFreeError);
  });
});

describe('parseChannelArgs (package-free.mjs CLI: exactly one --channel, nothing else)', () => {
  it.each(['github', 'wporg'])('accepts --channel=%s', (channel) => {
    expect(parseChannelArgs([`--channel=${channel}`])).toBe(channel);
  });

  it.each([
    ['no argument', [], 'no channel given: pass --channel=<github|wporg>'],
    ['a bare --channel', ['--channel'], '--channel needs a value'],
    ['a space-separated value', ['--channel', 'wporg'], '--channel needs a value'],
    ['an empty value', ['--channel='], 'unknown channel "": expected one of github, wporg'],
    ['an unknown value', ['--channel=svn'], 'unknown channel "svn": expected one of github, wporg'],
    ['a repeated --channel', ['--channel=github', '--channel=wporg'], '--channel given 2 times (github, wporg)'],
    ['the same channel twice', ['--channel=wporg', '--channel=wporg'], '--channel given 2 times (wporg, wporg)'],
    ['an extra positional argument', ['--channel=wporg', 'build/x'], 'unexpected argument: build/x'],
    ['an extra flag', ['--channel=wporg', '--force'], 'unexpected argument: --force'],
    ['a positional channel name', ['github'], 'no channel given'],
  ])('refuses %s with a named PackageFreeError', (_label, argv, message) => {
    expect(() => parseChannelArgs(argv)).toThrow(PackageFreeError);
    expect(() => parseChannelArgs(argv)).toThrow(message);
  });
});

describe('filterKeptForChannel (applied to the kept set before staging)', () => {
  const kept = ['section-editor-kit.php', 'includes/Thing.php', 'includes/Updater/GitHubUpdater.php', 'includes/UpdaterNote.php'];

  it('drops only paths under includes/Updater/ for wporg (a prefix, not a stem)', () => {
    expect(filterKeptForChannel(kept, channelRules('wporg'))).toEqual({
      kept: ['section-editor-kit.php', 'includes/Thing.php', 'includes/UpdaterNote.php'],
      excluded: ['includes/Updater/GitHubUpdater.php'],
    });
  });

  it('keeps everything for github', () => {
    expect(filterKeptForChannel(kept, channelRules('github'))).toEqual({ kept, excluded: [] });
  });
});

describe('insertChannelHeader (the github main-file transform, shared with source-parity)', () => {
  const github = (): ChannelRules => channelRules('github');

  it('inserts the line once, directly after Requires at least, and changes no other byte', () => {
    const out = insertChannelHeader(HEADER, github());
    const lines = out.split('\n');
    const at = lines.indexOf(CHANNEL_HEADER_LINE);
    expect(at).toBeGreaterThan(-1);
    expect(lines[at - 1]).toBe(' * Requires at least: 6.7');
    expect(lines.filter((l) => l === CHANNEL_HEADER_LINE)).toHaveLength(1);
    expect([...lines.slice(0, at), ...lines.slice(at + 1)].join('\n')).toBe(HEADER);
    expect(updateUriHeaderLines(out)).toEqual([CHANNEL_HEADER_LINE]);
  });

  it('keeps a CRLF file CRLF (the new line reuses the anchor line\'s ending)', () => {
    const crlf = HEADER.replace(/\n/g, '\r\n');
    expect(insertChannelHeader(crlf, github())).toBe(insertChannelHeader(HEADER, github()).replace(/\n/g, '\r\n'));
  });

  it('returns the text unchanged for wporg (headerLine null)', () => {
    expect(insertChannelHeader(HEADER, channelRules('wporg'))).toBe(HEADER);
  });

  it('refuses a docblock with no Requires at least line', () => {
    expect(() => insertChannelHeader(HEADER.replace(' * Requires at least: 6.7\n', ''), github())).toThrow(
      'expected exactly one "Requires at least:" line in the header docblock, found 0',
    );
  });

  it('refuses a docblock with two Requires at least lines', () => {
    expect(() => insertChannelHeader(HEADER.replace(' */', ' * Requires at least: 6.8\n */'), github())).toThrow(
      'found 2',
    );
  });

  it('counts only the FIRST docblock: a Requires at least line in a later comment does not count', () => {
    const later = `${HEADER}/**\n * Requires at least: 9.9\n */\n`;
    expect(insertChannelHeader(later, github()).split('\n').filter((l) => l === CHANNEL_HEADER_LINE)).toHaveLength(1);
  });

  it.each([
    ['the github value', ` * ${URI_FIELD}        https://github.com/worldofth/section-editor-kit`],
    ['another value', ` * ${URI_FIELD} https://example.org/x`],
    ['a lower-case field', ` * ${URI_FIELD.toLowerCase()} x`],
  ])('refuses a main file that already carries an Update URI line (%s)', (_label, line) => {
    const withLine = HEADER.replace(' * Version:', `${line}\n * Version:`);
    expect(() => insertChannelHeader(withLine, github())).toThrow(PackageFreeError);
    expect(() => insertChannelHeader(withLine, github())).toThrow('already carries an Update URI header line');
  });

  it('refuses a file with no header docblock', () => {
    expect(() => insertChannelHeader('<?php\n// Requires at least: 6.7\n', github())).toThrow('no /** … */ header docblock');
  });

  it('applies to the committed main file, which carries no Update URI line itself (read-only)', () => {
    const source = read('site/web/app/plugins/section-editor-kit/section-editor-kit.php');
    expect(updateUriHeaderLines(source)).toEqual([]);
    const out = insertChannelHeader(source, github());
    expect(updateUriHeaderLines(out)).toEqual([CHANNEL_HEADER_LINE]);
    expect(out.replace(`${CHANNEL_HEADER_LINE}\n`, '')).toBe(source);
  });
});

describe('writeZip (no default output: every caller names its paths)', () => {
  it('rejects a call without parentDir and outZip before touching the filesystem', async () => {
    await expect(writeZip()).rejects.toThrow(PackageFreeError);
    await expect(writeZip({ parentDir: tmpdir() })).rejects.toThrow('writeZip needs parentDir and outZip');
  });

  it('is called with the channel paths by the free packager (source text)', () => {
    expect(read('scripts/package-free.mjs')).toContain(
      'writeZip({ parentDir: out.dir, rootName: PLUGIN_SLUG, outZip: out.zip })',
    );
  });
});
