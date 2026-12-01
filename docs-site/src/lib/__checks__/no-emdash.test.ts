// Mechanical voice gate: fails the suite if a banned em dash or a scoped
// banned term reappears anywhere in the authored docs content or the
// generated field-reference fragments. This is the durable,
// inventory-independent guarantee behind docs-voice-remediation (Phase 4):
// unlike the page-by-page remediation in Phases 2-3, this gate re-checks the
// LIVE tree on every `npm test` run, so a future regression is caught
// mechanically rather than relying on someone noticing.
//
// Self-trip guard: this file is itself scanned by vitest, but NOT by the
// gate below (the gate walks src/content/docs and the generated fragments
// tree, not src/lib/__checks__). Even so, every em-dash reference in this
// module is written via its JavaScript Unicode escape (backslash, u, 2014),
// never the literal glyph, mirroring generate.test.ts's regression-lock
// matcher: a literal glyph pasted into a regex here would still pass this
// file's own assertions but would silently reintroduce a real em dash into
// the tree the next content-tree sweep scans (the dvr-2-1 deviation this
// mirrors).
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OUT_DIR } from '../field-reference/generate.mjs';

// docs-site/src/lib/__checks__/no-emdash.test.ts -> docs-site/src.
const SRC_DIR = resolve(import.meta.dirname, '..', '..');

// The authored content tree, resolved relative to this test file's own
// location (the same import.meta.dirname idiom generate.mjs uses to resolve
// OUT_DIR), never hardcoded as an absolute path. Rooted at `src/content` (the
// whole content root), NOT the narrower `src/content/docs`: R1/R8 state the
// requirement as `src/content/**`, so a future second content collection
// (e.g. `src/content/blog/*.mdx`) must not silently escape the gate. Widening
// the root is strictly safer with no false-positive cost, because the
// `.endsWith('.mdx')` filter in collectMdxFiles already excludes the sole
// non-docs content entry, `src/content/i18n/en.json`.
const CONTENT_DIR = resolve(SRC_DIR, 'content');

/**
 * Recursively collect every `.mdx` file under `dir`, returning absolute
 * paths. The content root is NESTED (content/docs/getting-started,
 * content/docs/core-concepts, etc., and any future sibling collection under
 * content/) so a flat readdirSync would miss subdirectories; Node's recursive
 * `readdirSync` (Node 20+) walks the whole tree in one call regardless of
 * depth. `_generated` is flat, so the same walk degrades to a flat read
 * there with no special-casing needed.
 */
function collectMdxFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.mdx'))
    .map((entry) => join(entry.parentPath, entry.name));
}

/** Path label for failure messages, relative to docs-site/src for readability. */
function relLabel(absPath: string): string {
  return relative(SRC_DIR, absPath);
}

const contentFiles = collectMdxFiles(CONTENT_DIR);
const generatedFiles = collectMdxFiles(OUT_DIR);
const allFiles = [...contentFiles, ...generatedFiles];

// Read every discovered file from disk exactly once at module load and share
// the text across BOTH gates below (the em-dash gate and every per-term pass
// of the banned-term gate). Previously each file was readFileSync'd ~5x per
// run (once for em dash, once per banned term); a single shared
// Map<absPath, text> collapses that to one read per file with identical
// semantics, since the tree does not change mid-run.
const fileContents = new Map<string, string>(
  allFiles.map((file) => [file, readFileSync(file, 'utf-8')]),
);

describe('docs voice gate: file discovery sanity', () => {
  // A walk that silently returns zero files would make every assertion
  // below vacuously true. Pin non-zero counts in both trees so a broken
  // walk (wrong path, wrong extension filter) fails loudly here instead of
  // producing a false-green gate.
  it('finds authored content files under content', () => {
    expect(contentFiles.length).toBeGreaterThan(0);
  });

  it('finds generated fragment files under field-reference/_generated', () => {
    expect(generatedFiles.length).toBeGreaterThan(0);
  });
});

describe('docs voice gate: no em dash (U+2014)', () => {
  for (const [file, text] of fileContents) {
    it(`carries no em dash: ${relLabel(file)}`, () => {
      const lines = text.split('\n');
      const offendingLines: number[] = [];
      lines.forEach((line, index) => {
        // Match U+2014 SPECIFICALLY by codepoint via the JS Unicode escape:
        // never the ASCII hyphen-minus (`-`), never en dash U+2013, never
        // minus sign U+2212. Widening this would false-positive on `--free`
        // CLI flags, `block-padding` handles, hyphenated prose words, and
        // legitimate numeric ranges / math.
        if (/\u2014/.test(line)) offendingLines.push(index + 1);
      });

      expect(
        offendingLines,
        `${relLabel(file)} contains U+2014 (em dash) on line(s): ${offendingLines.join(', ')}`,
      ).toEqual([]);
    });
  }
});

// --- Banned-term gate -------------------------------------------------
//
// Scoped to exactly four terms from the rulebook's 19-term banned list
// (.context/brand/subjects/wp-component-editor/system/voice-rulebook.md,
// "Terminology bank"): `component`, `solution`, `page builder`, `content
// type`. Deliberately NOT widened to `block` (legitimately names
// WordPress's Gutenberg block editor and appears in code/config identifiers
// like `block-padding`, `blocks/<handle>.yaml`) or the hype adjectives
// (`easy`, `simple`, `powerful`, `robust`, `smart`, `clever`, etc. -- high
// false-positive risk in technical prose). This is a deliberate design
// decision recorded in the spec (R8); if the scope should change, that is a
// call for the orchestrator, not something to widen silently here.
const BANNED_TERM_PATTERNS: Record<string, RegExp> = {
  // `\b` boundary: a bare substring match hits `resolution` / "image
  // resolution" (verified two false-positive hits pre-boundary in
  // reference/sek-yml.mdx and core-concepts/handles-and-blade.mdx).
  solution: /\bsolution\b/i,
  // `\b` boundary, singular only: this is what makes every plural import
  // path (`@astrojs/starlight/components`, `../components/Premium.astro`)
  // a structural non-match -- the boundary after `component` fails on the
  // trailing `s`, so those never reach the allowlist at all.
  component: /\bcomponent\b/i,
  // Space-separated phrase match, currently zero hits in the tree.
  'page builder': /page builder/i,
  // Space-separated phrase match, currently zero hits in the tree.
  'content type': /content type/i,
};

/**
 * Explicit (file, line, term) exemptions for genuine code-surface
 * references that a bare term match cannot distinguish from brand-surface
 * prose (spec assumption A2 / A5). Keyed per LINE (not per whole file, not
 * per context substring), so:
 *   - a `component` added on any OTHER line of these two files is still
 *     caught by the gate;
 *   - both occurrences on the same line (config-and-yaml.mdx L140) are
 *     covered by one entry, rather than one exemption silently swallowing
 *     the sibling occurrence on that line.
 * `file` is relative to docs-site/src, matching relLabel()'s output.
 */
const BANNED_TERM_ALLOWLIST: Array<{ file: string; line: number; term: string; reason: string }> = [
  {
    file: 'content/docs/editing/composing-pages.mdx',
    line: 74,
    term: 'component',
    // "...is the same component the root page uses." -- genuine
    // FieldRenderer code-surface reference (A5), not the retired brand
    // term.
    reason: 'genuine FieldRenderer code-surface reference (A5)',
  },
  {
    file: 'content/docs/defining-sections/config-and-yaml.mdx',
    line: 140,
    term: 'component',
    // "...to the matching field component (`FieldRenderer`'s component
    // registry)..." -- two occurrences on this one line, both the same A5
    // code-surface reference to the actual FieldRenderer React component.
    reason: 'genuine FieldRenderer code-surface reference (A5), two occurrences on this line',
  },
];

function isAllowlisted(file: string, line: number, term: string): boolean {
  return BANNED_TERM_ALLOWLIST.some(
    (entry) => entry.file === file && entry.line === line && entry.term === term,
  );
}

describe('docs voice gate: banned terms', () => {
  for (const [term, pattern] of Object.entries(BANNED_TERM_PATTERNS)) {
    it(`does not use the banned term "${term}" outside the allowlist`, () => {
      const hits: string[] = [];
      for (const [file, text] of fileContents) {
        const label = relLabel(file);
        const lines = text.split('\n');
        lines.forEach((line, index) => {
          const lineNumber = index + 1;
          if (pattern.test(line) && !isAllowlisted(label, lineNumber, term)) {
            hits.push(`${label}:${lineNumber}: ${line.trim()}`);
          }
        });
      }

      expect(hits, `banned term "${term}" found outside the allowlist:\n${hits.join('\n')}`).toEqual([]);
    });
  }
});
