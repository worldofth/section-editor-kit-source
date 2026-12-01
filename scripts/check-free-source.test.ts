// @vitest-environment node
//
// Tests for scripts/check-free-source.mjs. Every case builds a synthetic tree
// in a mkdtemp dir (removed afterEach); nothing here points at the real source
// except the two cases that say so. The planted tokens come from the module's
// own exports, so this file never carries the strings it bans.
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import * as checker from './check-free-source.mjs';

const {
  runCheck,
  findHits,
  stripComments,
  syntaxFor,
  ADDED_TOKENS,
  EXCLUDED_TOKENS,
  CHECKED_TIER_A,
  REPO_ROOT,
} = checker as {
  runCheck: (root?: string) => { code: number; lines: string[] };
  findHits: (text: string, file: string) => Array<{ line: number; token: string }>;
  stripComments: (text: string, syntax: string) => string;
  syntaxFor: (file: string) => string;
  ADDED_TOKENS: string[];
  EXCLUDED_TOKENS: Array<{ token: string; reason: string; evidence: string }>;
  CHECKED_TIER_A: string[];
  REPO_ROOT: string;
};

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-free-source.mjs');

// A Tier A identifier that contains no added token, so each case sees one finding.
const TIER_A = CHECKED_TIER_A.find((id) => !ADDED_TOKENS.some((a) => id.includes(a))) as string;
const ADDED = ADDED_TOKENS[0];

const tmpDirs: string[] = [];

function scratch(): string {
  const dir = mkdtempSync(join(tmpdir(), 'check-free-source-test-'));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function put(root: string, rel: string, content = ''): void {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

/** A minimal free tree that passes: every scan root present, no token. */
function cleanTree(): string {
  const root = scratch();
  put(root, 'src/main.tsx', "export const answer = 42;\n");
  put(root, 'vite-plugins/shared-config.ts', 'export const base = "/";\n');
  put(root, 'build-profiles/free.yaml', 'fields: {}\n');
  put(root, 'vite.config.ts', 'export default {};\n');
  put(root, 'tsconfig.json', '{ "files": [] }\n');
  put(root, 'tsconfig.app.json', '{ "include": ["src"] }\n');
  put(root, 'tsconfig.node.json', '{ "include": ["vite.config.ts"] }\n');
  return root;
}

function lastLine(result: { lines: string[] }): string {
  return result.lines[result.lines.length - 1];
}

describe('check-free-source', () => {
  describe('exit codes', () => {
    it('a clean tree exits 0', () => {
      const result = runCheck(cleanTree());
      expect(result.code).toBe(0);
      expect(lastLine(result)).toContain('0 hits');
    });

    it('a planted Tier A identifier exits 1 and prints file:line: token', () => {
      const root = cleanTree();
      put(root, 'src/a.ts', `const ok = 1;\nconst x = ${TIER_A};\n`);
      const result = runCheck(root);
      expect(result.code).toBe(1);
      expect(result.lines).toContain(`src/a.ts:2: ${TIER_A}`);
      expect(lastLine(result)).toMatch(/FAILED: 1 hit in \d+ files scanned/);
    });

    it('every added token exits 1 on its own', () => {
      for (const token of ADDED_TOKENS) {
        const root = cleanTree();
        put(root, 'src/a.ts', `export const v = '${token}';\n`);
        const result = runCheck(root);
        expect(result.code, `token ${token}`).toBe(1);
        expect(result.lines).toContain(`src/a.ts:1: ${token}`);
      }
    });

    it('a planted Pro module name exits 1 (the global-sections module stems)', () => {
      const root = cleanTree();
      put(root, 'src/b.tsx', `import { X } from '@/lib/${ADDED_TOKENS[1]}Api';\n`);
      expect(runCheck(root).code).toBe(1);
    });

    it('a missing scan directory exits 2', () => {
      const root = cleanTree();
      rmSync(join(root, 'vite-plugins'), { recursive: true });
      const result = runCheck(root);
      expect(result.code).toBe(2);
      expect(lastLine(result)).toContain('scan root not found: vite-plugins');
    });

    it('a missing scan file exits 2', () => {
      const root = cleanTree();
      rmSync(join(root, 'vite.config.ts'));
      const result = runCheck(root);
      expect(result.code).toBe(2);
      expect(lastLine(result)).toContain('scan root not found: vite.config.ts');
    });

    it.skipIf(typeof process.getuid === 'function' && process.getuid() === 0)('an unreadable file exits 2', () => {
      const root = cleanTree();
      put(root, 'src/locked.ts', 'export {};\n');
      chmodSync(join(root, 'src/locked.ts'), 0o000);
      const result = runCheck(root);
      chmodSync(join(root, 'src/locked.ts'), 0o644);
      expect(result.code).toBe(2);
      expect(lastLine(result)).toContain('cannot read src/locked.ts');
    });

    it('the CLI maps the codes to the process exit status (args array, no shell)', () => {
      const clean = cleanTree();
      const dirty = cleanTree();
      put(dirty, 'src/a.ts', `const x = ${TIER_A};\n`);
      const missing = cleanTree();
      rmSync(join(missing, 'src'), { recursive: true });
      const run = (root: string) => spawnSync(process.execPath, [SCRIPT, '--root', root], { encoding: 'utf8' });
      expect(run(clean).status).toBe(0);
      const dirtyRun = run(dirty);
      expect(dirtyRun.status).toBe(1);
      expect(dirtyRun.stdout).toContain(`src/a.ts:1: ${TIER_A}`);
      const missingRun = run(missing);
      expect(missingRun.status).toBe(2);
      expect(missingRun.stderr).toContain('could not run');
      expect(spawnSync(process.execPath, [SCRIPT, '--bogus'], { encoding: 'utf8' }).status).toBe(2);
    });
  });

  describe('token matching', () => {
    it('matches a Tier A identifier only as a whole identifier', () => {
      expect(findHits(`const a = ${TIER_A}Extra;\n`, 'a.ts')).toEqual([]);
      expect(findHits(`const a = pre${TIER_A};\n`, 'a.ts')).toEqual([]);
      expect(findHits(`const a = ${TIER_A};\n`, 'a.ts')).toEqual([{ line: 1, token: TIER_A }]);
    });

    it('matches an added token as a substring of a longer identifier', () => {
      expect(findHits(`const a = pre${ADDED}Post;\n`, 'a.ts')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('scans test files, YAML, JSON and unknown extensions under the scope', () => {
      const root = cleanTree();
      put(root, 'src/c.test.tsx', `it('${ADDED}', () => {});\n`);
      expect(runCheck(root).code).toBe(1);
      const yamlRoot = cleanTree();
      put(yamlRoot, 'build-profiles/free.yaml', `${ADDED}: true\n`);
      expect(runCheck(yamlRoot).code).toBe(1);
      const jsonRoot = cleanTree();
      put(jsonRoot, 'tsconfig.app.json', `{ "paths": { "${ADDED}": [] } }\n`);
      expect(runCheck(jsonRoot).code).toBe(1);
      const mdRoot = cleanTree();
      put(mdRoot, 'src/notes.md', `<!-- ${ADDED} -->\n`);
      expect(syntaxFor('src/notes.md')).toBe('none');
      expect(runCheck(mdRoot).code).toBe(1);
    });

    it('scans a root tsconfig variant beyond the three named ones', () => {
      const root = cleanTree();
      put(root, 'tsconfig.extra.json', `{ "x": "${ADDED}" }\n`);
      expect(runCheck(root).code).toBe(1);
    });
  });

  describe('comment rule (D4: comments may name Pro history)', () => {
    it('allows a token in a // line comment', () => {
      expect(findHits(`// ${ADDED} used to live here\nconst a = 1;\n`, 'a.ts')).toEqual([]);
    });

    it('allows a trailing // comment but reports the code before it', () => {
      expect(findHits(`const a = 1; // ${ADDED}\n`, 'a.ts')).toEqual([]);
      expect(findHits(`const a = ${ADDED}; // ${ADDED}\n`, 'a.ts')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('allows a token in a single-line block comment', () => {
      expect(findHits(`/* ${ADDED} */ const a = 1;\n`, 'a.ts')).toEqual([]);
    });

    it('allows a token on a docblock * line inside a multi-line block', () => {
      expect(findHits(`/**\n * Summary.\n * ${ADDED} moved to Pro.\n */\nconst a = 1;\n`, 'a.tsx')).toEqual([]);
    });

    it('allows a token inside a JSX comment', () => {
      expect(findHits(`const a = <div>{/* ${ADDED} */}</div>;\n`, 'a.tsx')).toEqual([]);
    });

    it('reports code that follows a closed block comment on the same line', () => {
      expect(findHits(`/* note */ const a = ${ADDED};\n`, 'a.ts')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('reports the right line after a multi-line block comment', () => {
      expect(findHits(`/*\n one\n two\n*/\nconst a = ${ADDED};\n`, 'a.ts')).toEqual([{ line: 5, token: ADDED }]);
    });

    it('allows a token in a CSS block comment and reports it in a rule', () => {
      expect(findHits(`/* ${ADDED} */\n.a { color: red; }\n`, 'a.css')).toEqual([]);
      expect(findHits(`.${ADDED} { color: red; }\n`, 'a.css')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('treats // in CSS as text, not a comment', () => {
      expect(findHits(`.a { background: url(//x/${ADDED}.png); }\n`, 'a.css')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('allows a token in a YAML # comment and reports it as a key', () => {
      expect(findHits(`# ${ADDED}\nfields: {}\n`, 'a.yaml')).toEqual([]);
      expect(findHits(`fields: {} # ${ADDED}\n`, 'a.yaml')).toEqual([]);
      expect(findHits(`${ADDED}: false\n`, 'a.yaml')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('does not treat a # inside a quoted YAML value as a comment', () => {
      expect(findHits(`note: "a # ${ADDED}"\n`, 'a.yaml')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('allows a token in a JSONC comment in a tsconfig', () => {
      expect(findHits(`{\n  // ${ADDED}\n  "a": 1 /* ${ADDED} */\n}\n`, 'tsconfig.json')).toEqual([]);
    });

    it('does not treat comment markers inside strings as comments', () => {
      expect(findHits(`const u = 'http://x'; const v = ${ADDED};\n`, 'a.ts')).toEqual([{ line: 1, token: ADDED }]);
      expect(findHits(`const u = "// ${ADDED}";\n`, 'a.ts')).toEqual([{ line: 1, token: ADDED }]);
      expect(findHits(`const u = \`/* ${ADDED} */\`;\n`, 'a.ts')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('does not read an escaped slash pair in a regex literal as a comment start', () => {
      expect(findHits(`const r = /a\\/\\//; const v = ${ADDED};\n`, 'a.ts')).toEqual([{ line: 1, token: ADDED }]);
    });

    it('keeps newlines so line numbers survive stripping', () => {
      const text = `a // x\n/* y\n z */\nb\n`;
      expect(stripComments(text, 'c').split('\n')).toHaveLength(text.split('\n').length);
    });
  });

  describe('exclusions', () => {
    it('lists each excluded token once with a reason and measured evidence', () => {
      const tokens = EXCLUDED_TOKENS.map((e) => e.token);
      expect(new Set(tokens).size).toBe(tokens.length);
      for (const entry of EXCLUDED_TOKENS) {
        expect(entry.reason.length).toBeGreaterThan(20);
        expect(entry.evidence).toMatch(/\d+ whole-identifier hits in \d+ free files/);
      }
    });

    it('lets an excluded token through in code', () => {
      const root = cleanTree();
      const excluded = EXCLUDED_TOKENS[0].token;
      put(root, 'src/a.ts', `it('disables the paste button for ${excluded} section types', () => {});\nconst ${excluded} = true;\n`);
      expect(runCheck(root).code).toBe(0);
      expect(CHECKED_TIER_A).not.toContain(excluded);
    });

    it('excludes only the listed tokens: every other Tier A identifier stays checked', () => {
      const excluded = new Set(EXCLUDED_TOKENS.map((e) => e.token));
      expect(CHECKED_TIER_A.length).toBeGreaterThan(40);
      for (const token of CHECKED_TIER_A) {
        expect(excluded.has(token)).toBe(false);
        expect(findHits(`const a = ${token};\n`, 'a.ts')).toEqual([{ line: 1, token }]);
      }
    });
  });

  describe('self-containment (detector-must-not-contain-its-own-token)', () => {
    it('this checker text carries no added token and no checked Tier A identifier, scanned whole', () => {
      const text = readFileSync(SCRIPT, 'utf8');
      expect(findHits(text, 'check-free-source.txt')).toEqual([]);
    });
  });

  describe('the real tree', () => {
  it('the comment rule is load-bearing: a real free file names the Pro plugin folder only in a comment', () => {
    const folder = ADDED_TOKENS.find((tok) => tok.startsWith('section-editor-kit-')) as string;
    const text = readFileSync(join(REPO_ROOT, 'src/lib/migrations/failures.ts'), 'utf8');
    expect(text).toContain(folder);
    expect(findHits(text, 'src/lib/migrations/failures.ts')).toEqual([]);
    // Without the comment rule the same text is a hit (syntax 'none' matches the whole text).
    expect(findHits(text, 'failures.txt').map((h) => h.token)).toContain(folder);
  });

    it('the free source passes its own guard', () => {
      const result = runCheck(REPO_ROOT);
      expect(result.lines.join('\n')).toContain('clean');
      expect(result.code).toBe(0);
    });
  });
});
