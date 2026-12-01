// @vitest-environment node
//
// Tests for scripts/check-prefix-sweep.mjs. Scratch cases build a git
// repository in a mkdtemp dir (removed afterEach; `git -C <dir>` on every call,
// and the toplevel is asserted to be the scratch dir before `git add`), copy the
// committed contract into it and plant old forms. Every planted old form is
// assembled from parts, so this file never carries the strings the gate
// reports (lesson detector-must-not-contain-its-own-token); a self-scan case
// proves it. The committed-contract cases read the real YAML files.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';
import * as checker from './check-prefix-sweep.mjs';

type Row = { id: string; old: string; new: string | null; class: string; assigned_task: string; match: string; pattern?: string; drop?: boolean; re: RegExp | null };
type Rule = { id: string; pattern: string; reason: string; example: string; re: RegExp };
type Hit = { row: Row; start: number; end: number };
type Result = { code: number; lines: string[] };

const {
  runCheck,
  findLineHits,
  loadContract,
  parseArgs,
  DOMAIN_ROOTS,
  EXCLUDED_PATHS,
  FREE_ONLY_OPTIONAL_ROOTS,
  PRO_PLUGIN_MAIN,
  MAPPING_REL,
  ALLOWLIST_REL,
  LINE_PREFILTER,
  REPO_ROOT,
} = checker as unknown as {
  runCheck: (o?: { root?: string; slices?: string[]; includeDocs?: boolean }) => Promise<Result>;
  findLineHits: (line: string, rows: Row[], rules: Rule[]) => Hit[];
  loadContract: (root?: string) => { rows: Row[]; rules: Rule[] };
  parseArgs: (argv: string[]) => { root: string; slices: string[]; includeDocs: boolean };
  DOMAIN_ROOTS: string[];
  EXCLUDED_PATHS: string[];
  FREE_ONLY_OPTIONAL_ROOTS: string[];
  PRO_PLUGIN_MAIN: string;
  MAPPING_REL: string;
  ALLOWLIST_REL: string;
  LINE_PREFILTER: RegExp;
  REPO_ROOT: string;
};

const execFileAsync = promisify(execFile);
const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-prefix-sweep.mjs');
const TEST_FILE = fileURLToPath(import.meta.url);

/** Assemble a string from parts so this file never holds it whole. */
const t = (...parts: string[]): string => parts.join('');

// Planted old forms (each matches exactly one committed row).
const META = t('_se', 'k_data'); // meta-sek-data, psl-2-4 (leading underscore: the \b trap)
const FN_TEXT = t('se', 'k_text'); // fn-sek-text, psl-2-3
const HOOK_TEXT_VALUE = t('se', 'k_text_value'); // hook-sek-text-value, psl-2-4 (contains FN_TEXT)
const NS = t('SE', 'K\\'); // ns-sek, psl-2-2
const NS_DECL = t('namespace S', 'EK;'); // ns-root-sek, psl-2-2
const NS_DECL_PRO = t('namespace SEKP', 'ro;'); // ns-root-sekpro, psl-2-2
const SENTINEL = t('__se', 'k_global_sections'); // allowlisted (json-sentinels), holds a table row's old form
const SLUG_CSS = t('className="se', 'k-mass-migration"'); // allowlisted CSS class spelling an old slug
// The spec's sweep tokens; LEGACY_STEM is the three-letter legacy stem, matched in any case.
const SWEEP_TOKENS = [t('se', 'k_'), t('SE', 'K\\'), t('SE', 'K_'), t('se', 'k/'), t('se', 'kp_'), t('SEKP', 'ro\\'), t('SE', 'K_PRO_'), t('se', 'kpro-')];
const LEGACY_STEM = new RegExp(t('w', 'cp'), 'i');

const COMMITTED = loadContract(REPO_ROOT);
const COMMITTED_MAPPING = readFileSync(join(REPO_ROOT, MAPPING_REL), 'utf8');
const COMMITTED_ALLOWLIST = readFileSync(join(REPO_ROOT, ALLOWLIST_REL), 'utf8');
const rowById = (id: string): Row => COMMITTED.rows.find((r) => r.id === id) as Row;

const tmpDirs: string[] = [];

function scratch(): string {
  const dir = mkdtempSync(join(tmpdir(), 'check-prefix-sweep-test-'));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function put(root: string, rel: string, content: string | Buffer = ''): void {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

const isFileRoot = (r: string): boolean => basename(r).includes('.') || r === 'Makefile';
/** Where a test plants a file inside a domain root. */
const plantPath = (r: string): string => (isFileRoot(r) ? r : `${r}/plant.txt`);

async function git(dir: string, ...args: string[]): Promise<string> {
  const { stdout } = await execFileAsync('git', ['-C', dir, ...args]);
  return stdout;
}

async function gitInitAndAdd(dir: string): Promise<void> {
  await git(dir, 'init', '-q');
  // Fence: every write-capable git call stays inside the scratch repository.
  expect(realpathSync((await git(dir, 'rev-parse', '--show-toplevel')).trim())).toBe(realpathSync(dir));
  await git(dir, 'add', '-A');
}

/**
 * A scratch repository with every domain root present and clean (the Pro
 * plugin main file included: the monorepo shape), the committed contract (or
 * the given YAML text; `null` leaves the file out), and `files`. `freeOnly`
 * leaves out the Pro plugin main file and every FREE_ONLY_OPTIONAL_ROOTS root
 * (the public export's shape); `proMain` overrides only the main file.
 */
async function makeTree(
  opts: { mapping?: string | null; allowlist?: string | null; skipRoot?: string; freeOnly?: boolean; proMain?: boolean; files?: Record<string, string | Buffer> } = {},
): Promise<string> {
  const root = scratch();
  if (opts.mapping !== null) put(root, MAPPING_REL, opts.mapping ?? COMMITTED_MAPPING);
  if (opts.allowlist !== null) put(root, ALLOWLIST_REL, opts.allowlist ?? COMMITTED_ALLOWLIST);
  for (const r of DOMAIN_ROOTS) {
    if (r === opts.skipRoot || (opts.freeOnly && FREE_ONLY_OPTIONAL_ROOTS.includes(r))) continue;
    put(root, plantPath(r), 'clean\n');
  }
  if (opts.proMain ?? !opts.freeOnly) put(root, PRO_PLUGIN_MAIN, 'clean\n');
  for (const [rel, content] of Object.entries(opts.files ?? {})) put(root, rel, content);
  await gitInitAndAdd(root);
  return root;
}

const last = (r: Result): string => r.lines[r.lines.length - 1];
const hitLines = (r: Result): string[] => r.lines.filter((l) => !l.startsWith('[check-prefix]'));

/** A minimal one-row mapping for the schema cases. */
const oneRowMapping = (row: string): string => `rows:\n${row}`;

describe('check-prefix-sweep', () => {
  describe('planted forms are assembled from parts and match their rows', () => {
    it('each planted form is the committed row old form', () => {
      expect(META).toBe(rowById('meta-sek-data').old);
      expect(FN_TEXT).toBe(rowById('fn-sek-text').old);
      expect(HOOK_TEXT_VALUE).toBe(rowById('hook-sek-text-value').old);
      expect(NS).toBe(rowById('ns-sek').old);
      expect(NS_DECL).toBe(rowById('ns-root-sek').old);
      expect(NS_DECL_PRO).toBe(rowById('ns-root-sekpro').old);
    });
  });

  describe('exit codes and output', () => {
    it('a clean tree exits 0 with a per-slice summary and a total line', async () => {
      const result = await runCheck({ root: await makeTree() });
      expect(result.code).toBe(0);
      expect(hitLines(result)).toEqual([]);
      expect(result.lines).toContain('[check-prefix] psl-2-4: 0 hits');
      expect(last(result)).toMatch(/^\[check-prefix\] clean: 0 hits \(\d+ files scanned, 0 binary skipped\)$/);
    });

    it('an old form exits 1 and prints file:line: old [row id slice]', async () => {
      const root = await makeTree({ files: { 'src/a.ts': `const ok = 1;\nconst k = '${FN_TEXT}';\n` } });
      const result = await runCheck({ root });
      expect(result.code).toBe(1);
      expect(hitLines(result)).toEqual([`src/a.ts:2: ${FN_TEXT} [fn-sek-text psl-2-3]`]);
      expect(result.lines).toContain('[check-prefix] psl-2-3: 1 hit');
      expect(last(result)).toMatch(/^\[check-prefix\] FAILED: 1 hit in 1 file \(\d+ files scanned, 0 binary skipped\)$/);
    });

    it('an underscore-prefixed form is caught (no word boundary before the prefix)', async () => {
      const root = await makeTree({ files: { 'src/b.php': `$flat${META} = get_post_meta($id, '${META}', true);\n` } });
      const result = await runCheck({ root });
      expect(result.code).toBe(1);
      expect(hitLines(result)).toEqual([
        `src/b.php:1: ${META} [meta-sek-data psl-2-4]`,
        `src/b.php:1: ${META} [meta-sek-data psl-2-4]`,
      ]);
    });

    it('a comment naming an old form is a hit (comments are not exempt)', async () => {
      const root = await makeTree({ files: { 'src/c.ts': `// reads ${META} on load\n` } });
      expect((await runCheck({ root })).code).toBe(1);
    });
  });

  describe('matching rules', () => {
    it('an allowlisted form on a line that also carries an old form reports only the old form', async () => {
      const root = await makeTree({ files: { 'src/d.php': `$k = '${SENTINEL}'; $m = '${META}'; echo '<div ${SLUG_CSS}>';\n` } });
      const result = await runCheck({ root });
      expect(result.code).toBe(1);
      expect(hitLines(result)).toEqual([`src/d.php:1: ${META} [meta-sek-data psl-2-4]`]);
    });

    it('an allowlisted form alone is clean', async () => {
      const root = await makeTree({ files: { 'src/e.php': `$k = '${SENTINEL}';\n<div ${SLUG_CSS}></div>\n` } });
      expect((await runCheck({ root })).code).toBe(0);
    });

    it('overlapping rows attribute to the longer row, and the slice counts sum to the total', async () => {
      const root = await makeTree({ files: { 'src/f.php': `apply_filters('${HOOK_TEXT_VALUE}', ${FN_TEXT}($v));\n` } });
      const result = await runCheck({ root });
      expect(hitLines(result)).toEqual([
        `src/f.php:1: ${HOOK_TEXT_VALUE} [hook-sek-text-value psl-2-4]`,
        `src/f.php:1: ${FN_TEXT} [fn-sek-text psl-2-3]`,
      ]);
      expect(result.lines).toContain('[check-prefix] psl-2-3: 1 hit');
      expect(result.lines).toContain('[check-prefix] psl-2-4: 1 hit');
      expect(last(result)).toMatch(/FAILED: 2 hits in 1 file/);
    });

    it('findLineHits resolves the longer row at the shared span', () => {
      const hits = findLineHits(HOOK_TEXT_VALUE, COMMITTED.rows, COMMITTED.rules);
      expect(hits.map((h) => h.row.id)).toEqual(['hook-sek-text-value']);
    });

    it('a root namespace declaration is caught by its regex row, also after a literal \\n', async () => {
      const root = await makeTree({
        files: {
          'site/web/app/plugins/section-editor-kit/includes/Foo.php': `<?php\n${NS_DECL}\nuse ${NS}Bar;\n`,
          'scripts/fixture.test.ts': `put(a, 'x.php', '<?php\\n${NS_DECL_PRO}\\nfinal class X {}');\n`,
        },
      });
      const result = await runCheck({ root });
      expect(hitLines(result)).toEqual([
        'scripts/fixture.test.ts:1: ' + NS_DECL_PRO + ' [ns-root-sekpro psl-2-2]',
        'site/web/app/plugins/section-editor-kit/includes/Foo.php:2: ' + NS_DECL + ' [ns-root-sek psl-2-2]',
        'site/web/app/plugins/section-editor-kit/includes/Foo.php:3: ' + NS + ' [ns-sek psl-2-2]',
      ]);
    });
  });

  describe('regex rows match by pattern, not by their display old form', () => {
    it('a function_exists guard hits the accessor row although the display form is the call', async () => {
      const guard = t("if (! function_exists('se", "k')) {");
      const root = await makeTree({ files: { 'site/web/app/themes/sage/app/x.php': `${guard}\n` } });
      const result = await runCheck({ root });
      expect(hitLines(result)).toEqual([`site/web/app/themes/sage/app/x.php:1: ${rowById('fn-sek').old} [fn-sek psl-2-3]`]);
    });

    it('an anchored slug row does not match inside a longer hyphenated name', async () => {
      // The row id spells the old slug, so it is assembled from parts too.
      const slugRowId = t('slug-se', 'k-config');
      const slug = rowById(slugRowId).old;
      const root = await makeTree({ files: { 'src/y.ts': `const id = '${slug}-extra';\nconst url = 'admin.php?page=${slug}';\n` } });
      const result = await runCheck({ root });
      expect(hitLines(result)).toEqual([`src/y.ts:2: ${slug} [${slugRowId} psl-2-5]`]);
    });
  });

  describe('--slice', () => {
    const files = { 'src/g.php': `${META}\n${FN_TEXT}\n${NS}Foo\n` };

    it('limits reported hits and the summary to the named slice', async () => {
      const result = await runCheck({ root: await makeTree({ files }), slices: ['psl-2-3'] });
      expect(result.code).toBe(1);
      expect(hitLines(result)).toEqual([`src/g.php:2: ${FN_TEXT} [fn-sek-text psl-2-3]`]);
      expect(result.lines.filter((l) => /^\[check-prefix\] psl-/.test(l))).toEqual(['[check-prefix] psl-2-3: 1 hit']);
    });

    it('repeats combine', async () => {
      const result = await runCheck({ root: await makeTree({ files }), slices: ['psl-2-2', 'psl-2-3'] });
      expect(hitLines(result)).toEqual([`src/g.php:2: ${FN_TEXT} [fn-sek-text psl-2-3]`, `src/g.php:3: ${NS} [ns-sek psl-2-2]`]);
      expect(last(result)).toMatch(/FAILED: 2 hits in 1 file/);
    });

    it('a slice with no hits exits 0 while others still have hits', async () => {
      const result = await runCheck({ root: await makeTree({ files }), slices: ['psl-2-6'] });
      expect(result.code).toBe(0);
    });

    it('known slices come from the mapping, so a later slice id is queryable', async () => {
      const mapping = oneRowMapping(`  - { id: later, old: '${META}', new: x, class: meta, assigned_task: psl-2-7, match: literal }\n`);
      const root = await makeTree({ mapping, files: { 'src/h.txt': `${META}\n` } });
      const result = await runCheck({ root, slices: ['psl-2-7'] });
      expect(result.code).toBe(1);
      expect(hitLines(result)).toEqual([`src/h.txt:1: ${META} [later psl-2-7]`]);
    });

    it('parseArgs collects repeated --slice values and --include-docs', () => {
      expect(parseArgs(['--slice', 'psl-2-2', '--slice', 'psl-2-3', '--include-docs'])).toMatchObject({
        slices: ['psl-2-2', 'psl-2-3'],
        includeDocs: true,
      });
    });
  });

  describe('binary files', () => {
    it('a binary file is skipped and counted, even when it holds an old form', async () => {
      const bin = Buffer.concat([Buffer.from([0x89, 0x50, 0x00, 0x01]), Buffer.from(` ${META} `)]);
      const root = await makeTree({ files: { 'public/x.png': bin } });
      const result = await runCheck({ root });
      expect(result.code).toBe(0);
      expect(last(result)).toMatch(/, 1 binary skipped\)$/);
    });
  });

  describe('domain', () => {
    it('one planted form per domain root is caught at its path', async () => {
      for (const r of DOMAIN_ROOTS) {
        const root = await makeTree({ files: { [plantPath(r)]: `x ${META}\n` } });
        const result = await runCheck({ root });
        expect(result.code, r).toBe(1);
        expect(hitLines(result), r).toEqual([`${plantPath(r)}:1: ${META} [meta-sek-data psl-2-4]`]);
      }
    }, 120_000);

    it('a docs-site hit prints with its docs-site/ prefix under --include-docs', async () => {
      const root = await makeTree();
      put(root, 'docs-site/src/content/page.mdx', `intro\nthe ${META} key\n`);
      await gitInitAndAdd(join(root, 'docs-site'));
      const result = await runCheck({ root, includeDocs: true });
      expect(result.code).toBe(1);
      expect(hitLines(result)).toEqual([`docs-site/src/content/page.mdx:2: ${META} [meta-sek-data psl-2-4]`]);
    });

    describe('free-only checkout (the public export: no Pro plugin, pro/, operations/ or release-source/)', () => {
      const SKIP_LINE = `[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: ${FREE_ONLY_OPTIONAL_ROOTS.join(', ')}`;

      it('names exactly the four optional roots, each a domain root', () => {
        expect(FREE_ONLY_OPTIONAL_ROOTS).toEqual(['site/web/app/plugins/section-editor-kit-pro', 'pro', 'operations', 'release-source']);
        for (const r of FREE_ONLY_OPTIONAL_ROOTS) expect(DOMAIN_ROOTS).toContain(r);
        expect(PRO_PLUGIN_MAIN.startsWith(`${FREE_ONLY_OPTIONAL_ROOTS[0]}/`)).toBe(true);
      });

      it('a clean free-only tree skips the absent optional roots with one logged line and exits 0', async () => {
        const result = await runCheck({ root: await makeTree({ freeOnly: true }) });
        expect(result.code).toBe(0);
        expect(result.lines.filter((l) => l.includes('free-only checkout'))).toEqual([SKIP_LINE]);
        expect(last(result)).toMatch(/^\[check-prefix\] clean: 0 hits/);
      });

      it('a free-only tree still sweeps every present root: a hit exits 1, with the same skip line', async () => {
        const result = await runCheck({ root: await makeTree({ freeOnly: true, files: { 'src/a.ts': `${META}\n` } }) });
        expect(result.code).toBe(1);
        expect(result.lines[0]).toBe(SKIP_LINE);
        expect(hitLines(result)).toEqual([`src/a.ts:1: ${META} [meta-sek-data psl-2-4]`]);
      });

      it('only the absent optional roots are named: a present one is swept, not skipped', async () => {
        const root = await makeTree({ freeOnly: true, files: { 'operations/x.md': `${META}\n` } });
        const result = await runCheck({ root });
        expect(result.code).toBe(1);
        expect(result.lines[0]).toBe('[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: site/web/app/plugins/section-editor-kit-pro, pro, release-source');
        expect(hitLines(result)).toEqual([`operations/x.md:1: ${META} [meta-sek-data psl-2-4]`]);
      });

      // psl-4-2: release-source/ (the public README's private source, P5) is a
      // domain root and, in a free-only checkout, an optional one.
      it('release-source is a domain root', () => {
        expect(DOMAIN_ROOTS).toContain('release-source');
      });

      it('with the Pro plugin main file absent and release-source/ absent, the root is skipped and named in the skip line (exit 0)', async () => {
        const result = await runCheck({ root: await makeTree({ proMain: false, skipRoot: 'release-source' }) });
        expect(result.code).toBe(0);
        expect(result.lines.filter((l) => l.includes('free-only checkout'))).toEqual([
          '[check-prefix] free-only checkout (Pro plugin absent): skipped domain root(s) with no tracked file: release-source',
        ]);
      });

      it('with the Pro plugin main file present and release-source/ absent, exit 2 naming only that root', async () => {
        const result = await runCheck({ root: await makeTree({ skipRoot: 'release-source' }) });
        expect(result.code).toBe(2);
        expect(last(result)).toContain('domain root(s) with no tracked file: release-source');
        expect(last(result)).toBe('[check-prefix] could not run: domain root(s) with no tracked file: release-source');
      });

      it('with the Pro plugin main file present nothing is skipped and no skip line prints', async () => {
        const result = await runCheck({ root: await makeTree() });
        expect(result.code).toBe(0);
        expect(result.lines.some((l) => l.includes('free-only checkout'))).toBe(false);
      });
    });

    it('EXCLUDED_PATHS names the contract directory and .context/', () => {
      expect(EXCLUDED_PATHS).toEqual(expect.arrayContaining(['scripts/prefix-rename/', '.context/']));
    });
  });

  describe('unread classes (each probe records no hit, with the reason it is excluded)', () => {
    const probes: Array<[string, string]> = [
      ['.context/praxis/specs/x/session.md', 'historic praxis records: excluded by EXCLUDED_PATHS and outside DOMAIN_ROOTS'],
      ['scripts/prefix-rename/notes.md', 'the contract directory: excluded by EXCLUDED_PATHS although under the scripts root'],
      ['plans/old-plan.md', 'dated planning records: outside DOMAIN_ROOTS'],
      ['.frameworks/praxis/route.md', 'framework definitions: outside DOMAIN_ROOTS'],
      ['.claude/skills/x.md', 'agent settings and skills: outside DOMAIN_ROOTS'],
      ['skill-analysis/x.md', 'dated analyses: outside DOMAIN_ROOTS'],
      ['.vscode/settings.json', 'editor settings: outside DOMAIN_ROOTS'],
      ['marketing-site/src/page.astro', 'a nested repository the spec domain omits: outside DOMAIN_ROOTS'],
    ];
    for (const [rel, why] of probes) {
      it(`no hit: ${rel} (${why})`, async () => {
        const root = await makeTree({ files: { [rel]: `${META}\n` } });
        const result = await runCheck({ root });
        expect(result.code).toBe(0);
        expect(hitLines(result)).toEqual([]);
      });
    }

    it('no hit: docs-site/ without --include-docs (a nested repository, read only with the flag)', async () => {
      const root = await makeTree();
      put(root, 'docs-site/page.mdx', `${META}\n`);
      await gitInitAndAdd(join(root, 'docs-site'));
      expect((await runCheck({ root })).code).toBe(0);
    });

    it('no hit: an untracked file inside a domain root (the domain is the tracked tree)', async () => {
      const root = await makeTree();
      put(root, 'src/untracked.ts', `${META}\n`);
      expect((await runCheck({ root })).code).toBe(0);
    });
  });

  describe('exit 2: the run could not complete', () => {
    it('a missing mapping file', async () => {
      const result = await runCheck({ root: await makeTree({ mapping: null }) });
      expect(result.code).toBe(2);
      expect(last(result)).toContain('missing scripts/prefix-rename/mapping.yaml');
    });

    it('a missing allowlist file', async () => {
      expect((await runCheck({ root: await makeTree({ allowlist: null }) })).code).toBe(2);
    });

    it('an unparsable YAML file', async () => {
      const result = await runCheck({ root: await makeTree({ mapping: 'rows: [\n  - {' }) });
      expect(result.code).toBe(2);
      expect(last(result)).toContain('cannot parse');
    });

    it('a row without assigned_task', async () => {
      const mapping = oneRowMapping(`  - { id: orphan, old: '${META}', new: x, class: meta, match: literal }\n`);
      const result = await runCheck({ root: await makeTree({ mapping }) });
      expect(result.code).toBe(2);
      expect(last(result)).toContain('(orphan): no assigned_task');
    });

    it('a regex row without a pattern, and an invalid pattern', async () => {
      const noPattern = oneRowMapping(`  - { id: r1, old: '${META}', new: x, class: meta, assigned_task: psl-2-4, match: regex }\n`);
      expect((await runCheck({ root: await makeTree({ mapping: noPattern }) })).code).toBe(2);
      const badPattern = oneRowMapping(`  - { id: r2, old: '${META}', new: x, class: meta, assigned_task: psl-2-4, match: regex, pattern: '(' }\n`);
      expect(last(await runCheck({ root: await makeTree({ mapping: badPattern }) }))).toContain('invalid pattern');
    });

    it('an unknown --slice', async () => {
      const result = await runCheck({ root: await makeTree(), slices: ['psl-9-9'] });
      expect(result.code).toBe(2);
      expect(last(result)).toContain('unknown --slice psl-9-9');
    });

    it('a missing domain root (the Pro plugin present: an optional root is as strict as any other)', async () => {
      const result = await runCheck({ root: await makeTree({ skipRoot: 'operations' }) });
      expect(result.code).toBe(2);
      expect(last(result)).toContain('domain root(s) with no tracked file: operations');
    });

    it('a missing non-optional root in a free-only checkout is still exit 2, naming only that root', async () => {
      const result = await runCheck({ root: await makeTree({ freeOnly: true, skipRoot: 'src' }) });
      expect(result.code).toBe(2);
      expect(result.lines).toEqual(['[check-prefix] could not run: domain root(s) with no tracked file: src']);
    });

    it('a git failure (the root is not a repository)', async () => {
      const root = scratch();
      put(root, MAPPING_REL, COMMITTED_MAPPING);
      put(root, ALLOWLIST_REL, COMMITTED_ALLOWLIST);
      const result = await runCheck({ root });
      expect(result.code).toBe(2);
      expect(last(result)).toContain('git ls-files failed');
    });

    it('an unreadable file (tracked but missing from the working tree)', async () => {
      const root = await makeTree({ files: { 'src/gone.ts': 'x\n' } });
      rmSync(join(root, 'src/gone.ts'));
      const result = await runCheck({ root });
      expect(result.code).toBe(2);
      expect(last(result)).toContain('cannot read src/gone.ts');
    });

    it('--include-docs without a docs-site/ repository', async () => {
      const result = await runCheck({ root: await makeTree(), includeDocs: true });
      expect(result.code).toBe(2);
      expect(last(result)).toContain('docs-site/ not found');
    });

    it('a bad argument (CLI, spawned with an args array and no shell)', async () => {
      const err = await execFileAsync('node', [SCRIPT, '--nope']).catch((e: { code: number; stderr: string }) => e);
      expect((err as { code: number }).code).toBe(2);
      expect((err as { stderr: string }).stderr).toContain('bad argument --nope');
      const missingValue = await execFileAsync('node', [SCRIPT, '--slice']).catch((e: { code: number }) => e);
      expect((missingValue as { code: number }).code).toBe(2);
    });

    it('the CLI maps a clean scratch tree to 0 and a hit to 1', async () => {
      const clean = await makeTree();
      const ok = await execFileAsync('node', [SCRIPT, '--root', clean]);
      expect(ok.stdout).toContain('clean: 0 hits');
      const dirty = await makeTree({ files: { 'src/z.ts': `${META}\n` } });
      const err = await execFileAsync('node', [SCRIPT, '--root', dirty]).catch((e: { code: number; stdout: string }) => e);
      expect((err as { code: number }).code).toBe(1);
      expect((err as { stdout: string }).stdout).toContain(`src/z.ts:1: ${META} [meta-sek-data psl-2-4]`);
    });
  });

  describe('the committed contract', () => {
    it('loads, and the real tree runs to a verdict (exit 0 or 1, never 2)', async () => {
      const result = await runCheck({});
      expect([0, 1]).toContain(result.code);
    });

    it('carries the five rename slices, and drop rows have no new form', () => {
      const slices = [...new Set(COMMITTED.rows.map((r) => r.assigned_task))].sort();
      expect(slices).toEqual(['psl-2-2', 'psl-2-3', 'psl-2-4', 'psl-2-5', 'psl-2-6']);
      const drops = COMMITTED.rows.filter((r) => r.drop === true);
      expect(drops).toHaveLength(3);
      for (const r of drops) expect(r.new, r.id).toBeNull();
    });

    it('no row new form contains any row old form or any spec sweep token', () => {
      const literalOlds = COMMITTED.rows.map((r) => r.old);
      for (const row of COMMITTED.rows) {
        if (row.new === null) continue;
        for (const old of literalOlds) expect(row.new.includes(old), `${row.id} new holds ${old}`).toBe(false);
        for (const tok of SWEEP_TOKENS) expect(row.new.includes(tok), `${row.id} new holds a sweep token`).toBe(false);
        expect(LEGACY_STEM.test(row.new), `${row.id} new holds the legacy stem`).toBe(false);
        for (const r of COMMITTED.rows) {
          if (r.re) {
            r.re.lastIndex = 0;
            expect(r.re.test(row.new), `${row.id} new matches ${r.id}`).toBe(false);
          }
        }
      }
    });

    it('no allowlist rule matches any mapping row old form', () => {
      for (const rule of COMMITTED.rules) {
        for (const row of COMMITTED.rows) {
          rule.re.lastIndex = 0;
          expect(rule.re.test(row.old), `${rule.id} matches ${row.id}`).toBe(false);
        }
      }
    });

    it('no allowlist rule shadows a row: each row old form, scanned as a line, hits its own row', () => {
      for (const row of COMMITTED.rows) {
        const ids = findLineHits(row.old, COMMITTED.rows, COMMITTED.rules).map((h) => h.row.id);
        expect(ids, row.id).toContain(row.id);
      }
    });

    it('the dev-environment-variables rule keeps the two e2e variables but no longer shadows the mu-plugin constant and class (psl-2-review H1)', () => {
      const rule = COMMITTED.rules.find((r) => r.id === 'dev-environment-variables') as Rule;
      const envVars = [t('SE', 'K_E2E_FIXTURES'), t('SE', 'K_E2E_FIXTURES_PATH')];
      for (const v of envVars) {
        rule.re.lastIndex = 0;
        expect(rule.re.test(`getenv('${v}')`), v).toBe(true);
        expect(findLineHits(`getenv('${v}')`, COMMITTED.rows, COMMITTED.rules), v).toEqual([]);
      }
      const constant = t('SE', 'K_E2E_FIXTURES_DIR');
      const klass = t('SE', 'K_E2E_Post_Search_Handler');
      expect(constant).toBe(rowById('const-sek-e2e-fixtures-dir').old);
      expect(klass).toBe(rowById('class-sek-e2e-post-search-handler').old);
      // The mu-plugin's own lines: the define (next to the allowlisted variable) and the instantiation.
      const defineLine = `define('${constant}', getenv('${envVars[1]}'));`;
      expect(findLineHits(defineLine, COMMITTED.rows, COMMITTED.rules).map((h) => h.row.id)).toEqual(['const-sek-e2e-fixtures-dir']);
      expect(findLineHits(`new ${klass}();`, COMMITTED.rows, COMMITTED.rules).map((h) => h.row.id)).toEqual(['class-sek-e2e-post-search-handler']);
    });

    it('every regex row matches its own display old form', () => {
      for (const row of COMMITTED.rows.filter((r) => r.match === 'regex')) {
        (row.re as RegExp).lastIndex = 0;
        expect((row.re as RegExp).test(row.old), row.id).toBe(true);
      }
    });

    it('every row old form passes the line prefilter', () => {
      for (const row of COMMITTED.rows) expect(LINE_PREFILTER.test(row.old), row.id).toBe(true);
    });

    it('every allowlist example is a content anchor on a real tracked line its pattern matches (or `none` with evidence)', () => {
      // Content anchor `<file> :: <excerpt>` (psl-3-review M2): the excerpt is
      // found by content, never by line number, so an edit above it cannot
      // move it. It must sit on exactly one line of the file, and the pattern
      // must match inside the excerpt itself and on the line that holds it.
      // Free-only checkout (psl-4-1): with the Pro plugin main file absent, an
      // anchor whose file is absent AND lies in a class the public export
      // excludes is skipped, with one logged line for the run. The classes are
      // listed here (the optional domain roots plus the Pro e2e tree), never
      // read from the export tooling, which the export itself excludes.
      const freeOnly = !existsSync(join(REPO_ROOT, PRO_PLUGIN_MAIN));
      const freeOnlyAbsentClasses = [...FREE_ONLY_OPTIONAL_ROOTS.map((r) => `${r}/`), 'tests/e2e/premium/'];
      const skipped: string[] = [];
      for (const rule of COMMITTED.rules) {
        if (rule.example.startsWith('none')) {
          expect(rule.example.length, rule.id).toBeGreaterThan('none'.length + 20);
          continue;
        }
        const sep = rule.example.indexOf(' :: ');
        expect(sep, `${rule.id} example has no ' :: ' separator`).toBeGreaterThan(0);
        const file = rule.example.slice(0, sep);
        const excerpt = rule.example.slice(sep + ' :: '.length);
        expect(excerpt.trim(), `${rule.id} excerpt`).not.toBe('');
        if (freeOnly && !existsSync(join(REPO_ROOT, file)) && freeOnlyAbsentClasses.some((c) => file.startsWith(c))) {
          skipped.push(`${rule.id} (${file})`);
          continue;
        }
        const holding = readFileSync(join(REPO_ROOT, file), 'utf8')
          .split('\n')
          .filter((line) => line.includes(excerpt));
        expect(holding, `${rule.id} excerpt must occur on exactly one line of ${file}`).toHaveLength(1);
        rule.re.lastIndex = 0;
        expect(rule.re.test(excerpt), `${rule.id} pattern must match inside the excerpt`).toBe(true);
        rule.re.lastIndex = 0;
        expect(rule.re.test(holding[0]), `${rule.id} example ${rule.example}`).toBe(true);
      }
      if (skipped.length > 0) {
        console.log(`[check-prefix-sweep.test] free-only checkout (Pro plugin absent): skipped ${skipped.length} allowlist anchor(s) in excluded files: ${skipped.join(', ')}`);
      }
    });

    it('no allowlist anchor sits in the root README.md (the public export replaces it)', () => {
      expect(COMMITTED.rules.filter((r) => r.example.startsWith('README.md :: ')).map((r) => r.id)).toEqual([]);
    });

    it('the rename-notice-old-calls rule covers the 1.0.1 notice and only the notice (psl-3-review H2)', () => {
      const rule = COMMITTED.rules.find((r) => r.id === 'rename-notice-old-calls') as Rule;
      const call = t('se', 'k()');
      const render = t('se', 'k_render_sections()');
      const notice = `If your theme calls \`${call}\` or \`${render}\`, change those calls.`;
      // The notice line: both old calls are subtracted.
      expect(findLineHits(notice, COMMITTED.rows, COMMITTED.rules)).toEqual([]);
      // Without the rule, the same line reports both rows: the rule is load-bearing.
      const withoutRule = COMMITTED.rules.filter((r) => r.id !== rule.id);
      expect(findLineHits(notice, COMMITTED.rows, withoutRule).map((h) => h.row.id).sort()).toEqual(['fn-sek', 'fn-sek-render-sections']);
      // An ordinary call, a backticked call alone, and the pair joined by "and" still report.
      for (const line of [`echo ${call};`, `Call \`${render}\` here.`, `\`${call}\` and \`${render}\``]) {
        expect(findLineHits(line, COMMITTED.rows, COMMITTED.rules).length, line).toBeGreaterThan(0);
      }
    });

    it('self-scan: the checker and this test file report no hit', () => {
      for (const file of [SCRIPT, TEST_FILE]) {
        const lines = readFileSync(file, 'utf8').split('\n');
        const hits = lines.flatMap((line, i) => findLineHits(line, COMMITTED.rows, COMMITTED.rules).map((h) => `${basename(file)}:${i + 1}: ${h.row.id}`));
        expect(hits).toEqual([]);
        for (const line of lines) {
          for (const tok of SWEEP_TOKENS) expect(line.includes(tok), `${basename(file)} holds a sweep token: ${line}`).toBe(false);
          expect(LEGACY_STEM.test(line), `${basename(file)} holds the legacy stem: ${line}`).toBe(false);
        }
      }
    });

    it('self-scan (literal): neither file spells any row old form as a plain substring', () => {
      // An anchored regex row (a page slug) cannot see its old form inside a
      // longer token such as a row id, but a closing fixed-string sweep can.
      for (const file of [SCRIPT, TEST_FILE]) {
        const lines = readFileSync(file, 'utf8').split('\n');
        const spelled = lines.flatMap((line, i) =>
          COMMITTED.rows.filter((row) => line.includes(row.old)).map((row) => `${basename(file)}:${i + 1}: ${row.id}`),
        );
        expect(spelled).toEqual([]);
      }
    });
  });
});
