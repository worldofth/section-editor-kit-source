import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { computeArtifacts } from './generate-design-contract.mjs';

const projectRoot = resolve(import.meta.dirname, '..');
const CONTRACT_PATH = resolve(
  projectRoot,
  '.context/frontend/subjects/wp-component-editor/design-contract.md',
);

describe('design-contract freshness', () => {
  it(
    'committed design-contract.md matches generated output',
    () => {
      try {
        execSync('npm run check:design-contract', { cwd: projectRoot, stdio: 'pipe' });
      } catch (err) {
        // check-design-contract-freshness.js distinguishes two failure modes
        // by exit code:
        //   exit 1 — the committed contract is stale; regenerating fixes it
        //   exit 2 — the computation itself failed (a brand source could not
        //            be loaded/parsed); regenerating will NOT fix it and will
        //            re-fail identically
        const status = (err as { status?: number }).status;
        const stderr = (err as { stderr?: Buffer }).stderr?.toString().trim();
        const detail = stderr ? `\n${stderr}` : '';
        if (status === 2) {
          throw new Error(
            'Design-contract computation failed (a brand source could not be loaded/parsed) ' +
              '— this is not a staleness problem, so running npm run generate:design-contract ' +
              'will not fix it.' + detail,
          );
        }
        throw new Error(
          'design-contract.md is stale — run npm run generate:design-contract to update.' + detail,
        );
      }
    },
    30_000,
  );
});

describe('design-contract generator idempotence', () => {
  it('computeArtifacts produces byte-identical output across repeat calls on unchanged input', () => {
    const first = computeArtifacts();
    const second = computeArtifacts();
    expect(second.contractText).toBe(first.contractText);
  });
});

/**
 * Minimal reproduction of the borrowed Impeccable detector's
 * parseYamlSubset() (design-system.mjs lines 79-106), per
 * generator/frontmatter-contract.md: flat/indentation-nested `key: value` and
 * `key:` maps only; NO list support (any line whose first non-space run has
 * no top-level colon — including a `- foo` sequence item — is silently
 * skipped); simple scalar coercion (quoted strings, true/false, null/~,
 * numbers, else string).
 *
 * Reproduced here (not imported — the real detector lives outside this repo
 * at /home/tom/projects/frontend-ai-examples/impeccable/) so this test can
 * mechanically prove assumption A4: the single-file dual-audience contract
 * is safe under the subset parser because unknown top-level keys, list
 * syntax, and the prose body below the frontmatter fence are all inert to
 * it, not a parse error.
 */
function parseYamlSubset(text: string): Record<string, unknown> {
  const lines = text.split('\n');
  const root: Record<string, unknown> = {};
  const stack: { indent: number; obj: Record<string, unknown> }[] = [{ indent: -1, obj: root }];

  for (const rawLine of lines) {
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) continue;
    const indent = rawLine.length - rawLine.trimStart().length;
    const line = rawLine.trim();
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue; // no top-level colon (e.g. a `- foo` list item) — silently skipped

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const parent = stack[stack.length - 1].obj;

    const key = line.slice(0, colonIdx).trim();
    const rawValue = line.slice(colonIdx + 1).trim();

    if (rawValue === '') {
      const nested: Record<string, unknown> = {};
      parent[key] = nested;
      stack.push({ indent, obj: nested });
    } else {
      parent[key] = parseScalar(rawValue);
    }
  }
  return root;
}

function parseScalar(raw: string): unknown {
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1);
  }
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (raw === 'null' || raw === '~') return null;
  if (/^-?\d+$/.test(raw)) return Number(raw);
  if (/^-?\d+\.\d+$/.test(raw)) return Number(raw);
  return raw;
}

function extractFrontmatter(fileText: string): string {
  const match = /^---\n([\s\S]*?)\n---/.exec(fileText);
  if (!match) throw new Error('design-contract.md has no frontmatter fence');
  return match[1];
}

describe('design-contract frontmatter — subset-parser contract (A4)', () => {
  const fileText = readFileSync(CONTRACT_PATH, 'utf-8');
  const frontmatter = extractFrontmatter(fileText);
  const parsed = parseYamlSubset(frontmatter);

  it('parses colors as a flat name -> hex map with every alias resolved', () => {
    const colors = parsed.colors as Record<string, string>;
    expect(colors).toBeDefined();
    expect(Object.keys(colors).length).toBeGreaterThan(0);
    for (const [, value] of Object.entries(colors)) {
      expect(value).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(value).not.toContain('{'); // no unresolved DTCG alias reached the parser
    }
  });

  it('parses typography.scale as a flat name -> px size map', () => {
    const typography = parsed.typography as { scale: Record<string, string> };
    expect(typography).toBeDefined();
    expect(typography.scale).toBeDefined();
    for (const [, value] of Object.entries(typography.scale)) {
      expect(value).toMatch(/^\d+(\.\d+)?px$/);
    }
    expect(typography.scale.xs).toBeDefined();
    expect(typography.scale['5xl']).toBeDefined();
  });

  it('parses rounded as a flat name -> px map, keeping the pill name', () => {
    const rounded = parsed.rounded as Record<string, string>;
    expect(rounded).toBeDefined();
    expect(rounded.pill).toBe('9999px');
    // detector pill-flag rule: a name matching /(full|pill|round|rounded-full)$/
    // with a value >= 99px passes
    expect(/(?:full|pill|round|rounded-full)$/.test('pill')).toBe(true);
    expect(Number.parseInt(rounded.pill, 10)).toBeGreaterThanOrEqual(99);
  });

  it('is inert to unknown top-level keys and list syntax (assumption A4)', () => {
    const withExtras = frontmatter + '\nmeta:\n  owner: nobody\nbudget-profile:\n  - one\n  - two\n';
    expect(() => parseYamlSubset(withExtras)).not.toThrow();
    const reparsed = parseYamlSubset(withExtras);
    // the three consumed keys are unaffected by the extra content
    expect(reparsed.colors).toEqual(parsed.colors);
    expect(reparsed.typography).toEqual(parsed.typography);
    expect(reparsed.rounded).toEqual(parsed.rounded);
    // the list under budget-profile contributed nothing (no list support)
    expect(reparsed['budget-profile']).toEqual({});
  });

  it('is inert to a prose body appended below the frontmatter fence', () => {
    const withBody = fileText + '\n\n## Craft Floor\n\nSome prose the parser never reads.\n';
    const bodyFrontmatter = extractFrontmatter(withBody);
    expect(parseYamlSubset(bodyFrontmatter)).toEqual(parsed);
  });
});
