// The docs-link contract (gl-3-4).
//
// The free SEK plugin links into this site from its admin pages, help tabs and
// readme. GitHub installs never auto-update, so an installed copy keeps those
// links for as long as its owner leaves it alone: once 1.0.0 is public, every
// page and every heading id listed in docs-links.json must keep existing. A
// rename needs a redirect, never a silent move. This test fails when a listed
// page file or heading id stops existing. It runs no build.
//
// docs-links.json is GENERATED in the monorepo by scripts/export-docs-links.mjs
// from the plugin's link sources. Never edit it by hand. Refresh step: run
// `npm run generate:docs-links` in the monorepo, then commit the JSON in
// docs-site. (`npm run check:docs-links` in the monorepo fails while the copy
// is stale.)
//
// HOW HEADING IDS ARE COMPUTED. This mirrors the build, not a convention:
//   - @astrojs/markdown-satteri's createHeadingIdsPlugin() (satteri-processor.js)
//     gives a heading `existingId` when it already has an `id` property, and
//     otherwise `slugger.slug(text)` from github-slugger, where `text` is the
//     heading's text content (inline code, links and emphasis reduced to text).
//     The only explicit id the build honours is an `id` attribute on a JSX/HTML
//     heading. `{#id}` is NOT supported (satteri's headingAttributes option is
//     never enabled, and in MDX `{#id}` is a JavaScript expression), so a
//     heading line carrying it fails this test with the file named.
//   - MDX builds a fresh heading-ids plugin, and so a fresh slugger, for EACH
//     compiled file (mdx/create-processor.js). An imported `_generated`
//     fragment is compiled on its own: its ids never dedupe against the page's
//     headings or against other fragments. A page's id set is therefore the
//     union of the page body (one slugger, document order) and each imported
//     fragment (its own slugger).
//   - Headings inside fenced code blocks are code, not headings.
//
// Test-only seam: set DOCS_LINKS_JSON to an absolute path to run this test
// against a scratch copy of the JSON (the negative controls use it). The
// committed JSON is never edited to prove a failure.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import GithubSlugger from 'github-slugger';
import { describe, expect, it } from 'vitest';

const DOCS_DIR = resolve(import.meta.dirname, '..', '..', 'content', 'docs');
const JSON_PATH = process.env.DOCS_LINKS_JSON
  ? resolve(process.env.DOCS_LINKS_JSON)
  : resolve(import.meta.dirname, 'docs-links.json');

interface PathEntry {
  path: string;
  from: string[];
}
interface AnchorEntry {
  path: string;
  id: string;
  from: string[];
}
interface Contract {
  generatedBy: string;
  sources: string[];
  paths: PathEntry[];
  anchors: AnchorEntry[];
}

const contract: Contract = JSON.parse(readFileSync(JSON_PATH, 'utf-8'));

/** The page file for a docs path, or null when none exists. '' is the site root. */
function resolvePageFile(path: string): string | null {
  const candidates = path === '' ? [join(DOCS_DIR, 'index.mdx')] : [join(DOCS_DIR, `${path}.mdx`), join(DOCS_DIR, path, 'index.mdx')];
  return candidates.find((file) => existsSync(file)) ?? null;
}

/** Replace fenced code blocks with blank lines (positions and line count survive). */
export function blankFencedCode(source: string): string {
  const lines = source.split('\n');
  let fence: { char: string; length: number } | null = null;
  return lines
    .map((line) => {
      const open = /^ {0,3}(`{3,}|~{3,})/.exec(line);
      if (fence === null) {
        if (open) {
          fence = { char: open[1][0], length: open[1].length };
          return '';
        }
        return line;
      }
      const close = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line);
      if (close && close[1][0] === fence.char && close[1].length >= fence.length) fence = null;
      return '';
    })
    .join('\n');
}

/** Drop a leading `---` frontmatter block, keeping the line count. */
function blankFrontmatter(source: string): string {
  if (!source.startsWith('---\n')) return source;
  const end = source.indexOf('\n---', 4);
  if (end === -1) return source;
  const stop = source.indexOf('\n', end + 1);
  const cut = stop === -1 ? source.length : stop;
  return source.slice(0, cut).replace(/[^\n]/g, '') + source.slice(cut);
}

/** Reduce inline markdown to its text, the way the heading's text content reads. */
export function inlineText(markdown: string): string {
  // Code spans are literal text: lift them out so tags, escapes and emphasis
  // markers inside them survive, then put them back.
  const spans: string[] = [];
  const lifted = markdown.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, (_m, _ticks, code: string) => {
    spans.push(code.trim());
    return `\u0000${spans.length - 1}\u0000`;
  });
  return lifted
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\\([\\`*_{}[\]()#+\-.!<>|~])/g, '$1')
    .replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '$2')
    .replace(/(^|[^\w*])\*(?=\S)([^*]+?)(?<=\S)\*(?![\w*])/g, '$1$2')
    .replace(/(^|[^\w])_(?=\S)([^_]+?)(?<=\S)_(?![\w])/g, '$1$2')
    .replace(/~~(?=\S)(.+?)(?<=\S)~~/g, '$1')
    .replace(/\u0000(\d+)\u0000/g, (_m, i: string) => spans[Number(i)])
    .trim();
}

interface ParsedHeading {
  /** An explicit id from a JSX/HTML heading's `id` attribute. */
  id: string | null;
  text: string;
}

/**
 * Headings in a source file, in document order: ATX headings and JSX/HTML
 * `<h1>` to `<h6>` elements, both outside fenced code. Throws on a heading
 * line carrying `{#...}`, which the build does not support.
 */
export function parseHeadings(source: string, label: string): ParsedHeading[] {
  const body = blankFencedCode(blankFrontmatter(source));
  const found: Array<{ index: number; heading: ParsedHeading }> = [];

  for (const match of body.matchAll(/^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*$/gm)) {
    const raw = match[2].replace(/[ \t]+#+[ \t]*$/, '');
    if (/\{#[^}]*\}\s*$/.test(raw.replace(/`[^`]*`/g, ''))) {
      throw new Error(
        `${label}: heading "${raw}" carries {#id}, which the build does not support. Use <h2 id="...">...</h2> for an explicit id.`,
      );
    }
    found.push({ index: match.index ?? 0, heading: { id: null, text: inlineText(raw) } });
  }

  for (const match of body.matchAll(/<h([1-6])((?:\s[^>]*)?)>([\s\S]*?)<\/h\1>/g)) {
    const idAttr = /\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(match[2]);
    found.push({
      index: match.index ?? 0,
      heading: { id: idAttr ? (idAttr[1] ?? idAttr[2]) : null, text: match[3].replace(/<[^>]+>/g, '').trim() },
    });
  }

  return found.sort((a, b) => a.index - b.index).map((f) => f.heading);
}

/** Heading ids for ONE compiled file: a fresh slugger, document order. */
export function headingIds(source: string, label: string): string[] {
  const slugger = new GithubSlugger();
  return parseHeadings(source, label).map((h) => h.id ?? slugger.slug(h.text));
}

/** The `.mdx` files a source imports (relative paths only), outside code fences. */
export function importedMdxPaths(source: string): string[] {
  const body = blankFencedCode(blankFrontmatter(source));
  return [...body.matchAll(/^import\s+[\w{}\s,*]+\s+from\s+['"](\.[^'"]+\.mdx)['"]/gm)].map((m) => m[1]);
}

/** A page's id set: its body (own slugger) plus each imported fragment (own slugger). */
function pageIdSet(pageFile: string): Set<string> {
  const source = readFileSync(pageFile, 'utf-8');
  const ids = new Set(headingIds(source, relative(DOCS_DIR, pageFile)));
  for (const rel of importedMdxPaths(source)) {
    const fragment = resolve(dirname(pageFile), rel);
    if (!existsSync(fragment)) throw new Error(`${relative(DOCS_DIR, pageFile)} imports ${rel}, which does not exist`);
    for (const id of headingIds(readFileSync(fragment, 'utf-8'), rel)) ids.add(id);
  }
  return ids;
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const next = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = next;
    }
  }
  return row[b.length];
}

function nearestIds(id: string, ids: Set<string>): string[] {
  return [...ids]
    .map((candidate) => ({ candidate, distance: editDistance(id, candidate) }))
    .sort((a, b) => a.distance - b.distance || (a.candidate < b.candidate ? -1 : 1))
    .slice(0, 3)
    .map((entry) => entry.candidate);
}

const pageLabel = (path: string) => (path === '' ? '(site root)' : path);

describe('docs-links.json provenance', () => {
  it('names the monorepo script that generates it, so a hand edit is visible in review', () => {
    expect(contract.generatedBy).toContain('scripts/export-docs-links.mjs');
    expect(contract.generatedBy).toContain('do not edit');
    expect(contract.generatedBy).toContain('npm run generate:docs-links');
  });

  it('lists pages and anchors, and every anchor page is also a listed page', () => {
    expect(contract.paths.length).toBeGreaterThan(0);
    expect(contract.anchors.length).toBeGreaterThan(0);
    const listed = new Set(contract.paths.map((p) => p.path));
    for (const anchor of contract.anchors) expect(listed.has(anchor.path), `${anchor.path}#${anchor.id}`).toBe(true);
  });
});

describe('pages the plugin links to exist', () => {
  it.each(contract.paths.map((p) => [pageLabel(p.path), p] as const))('%s', (_label, entry) => {
    const file = resolvePageFile(entry.path);
    expect(
      file,
      `Docs page "${entry.path}" no longer exists under src/content/docs (linked from: ${entry.from.join('; ')}). ` +
        'A shipped plugin links to it: restore it or add a redirect, then regenerate the contract if the plugin changed.',
    ).not.toBeNull();
  });
});

describe('heading ids the plugin links to exist', () => {
  it.each(contract.anchors.map((a) => [`${pageLabel(a.path)}#${a.id}`, a] as const))('%s', (_label, entry) => {
    const file = resolvePageFile(entry.path);
    expect(file, `Docs page "${entry.path}" (anchor #${entry.id}) does not exist`).not.toBeNull();
    const ids = pageIdSet(file as string);
    expect(
      ids.has(entry.id),
      `Page "${entry.path}" has no heading id "${entry.id}" (linked from: ${entry.from.join('; ')}). ` +
        `Nearest ids: ${nearestIds(entry.id, ids).join(', ') || '(none)'}. ` +
        'A shipped plugin links to this anchor: keep the id (an <h2 id="..."> keeps it across a rename).',
    ).toBe(true);
  });
});

describe('the build does not support {#id} heading attributes', () => {
  it('finds no heading line carrying {#...} in any docs page', () => {
    const files = readdirSync(DOCS_DIR, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.mdx'))
      .map((e) => join(e.parentPath, e.name));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(() => parseHeadings(readFileSync(file, 'utf-8'), relative(DOCS_DIR, file))).not.toThrow();
    }
  });

  it('fails with a message naming the file when a heading carries {#id}', () => {
    expect(() => parseHeadings('## Setup {#custom}\n', 'guide/setup.mdx')).toThrow(/guide\/setup\.mdx/);
  });
});

describe('slug self-checks (the same github-slugger the build uses)', () => {
  it('slugs the anchors the plugin ships', () => {
    expect(headingIds('## Plugin-only path\n', 'x')).toEqual(['plugin-only-path']);
    expect(headingIds('## Classic PHP vs Blade\n', 'x')).toEqual(['classic-php-vs-blade']);
    expect(headingIds('### `map`\n', 'x')).toEqual(['map']);
  });

  it('suffixes two identical headings in one file', () => {
    expect(headingIds('## X\n\n## X\n', 'x')).toEqual(['x', 'x-1']);
  });

  it('keeps the bare id for the same heading in a page and in one of its fragments', () => {
    const page = headingIds('## X\n', 'page.mdx');
    const fragment = headingIds('## X\n', 'fragment.mdx');
    expect(page).toEqual(['x']);
    expect(fragment).toEqual(['x']);
  });

  it('honours an id attribute on a JSX heading and does not feed it to the slugger', () => {
    expect(headingIds('<h2 id="kept">Renamed title</h2>\n\n## Renamed title\n', 'x')).toEqual(['kept', 'renamed-title']);
  });

  it('reduces links, emphasis and inline code to text', () => {
    expect(headingIds('## The [render pipeline](/a/) and *more* `code`\n', 'x')).toEqual(['the-render-pipeline-and-more-code']);
  });

  it('keeps angle brackets inside inline code', () => {
    expect(headingIds('## `sek add-section <handle>`\n', 'x')).toEqual(['sek-add-section-handle']);
  });

  it('does not read headings inside fenced code blocks', () => {
    const source = ['## Real', '', '```php', '<h2>Not a heading</h2>', '# also not', '```', '', '## Second'].join('\n');
    expect(headingIds(source, 'x')).toEqual(['real', 'second']);
  });
});
