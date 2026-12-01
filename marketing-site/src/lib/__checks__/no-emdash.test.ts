// Mechanical voice gate: fails the suite if a banned em dash or a banned
// brand term reappears anywhere in marketing-site's authored content. This
// is the durable, inventory-independent regression net that runs in CI from
// Phase 1 onward (spec `marketing-site`, task ms-1-5): unlike a one-off
// editorial pass, this gate re-checks the LIVE tree on every `npm test` run,
// so a future copy regression is caught mechanically rather than relying on
// someone noticing at a final audit.
//
// This file is ported from docs-site's
// `docs-site/src/lib/__checks__/no-emdash.test.ts` and WIDENS the
// banned-term gate from that file's scoped 4-term subset to the full
// 19-term brand banned list (see BANNED_TERM_PATTERNS below for the
// reconcile of every term).
//
// Self-trip guard: this file is itself scanned by vitest, but NOT by the
// gate below (the gate walks src/pages, src/content, src/components, and
// src/layouts, not src/lib/__checks__). Even so, every em-dash reference in
// this module is
// written via its JavaScript Unicode escape (backslash, u, 2014), never the
// literal glyph: a literal glyph pasted into a regex here would still pass
// this file's own assertions but would silently reintroduce a real em dash
// into the tree the next content-tree sweep scans (the dvr-2-1 /
// docs-site precedent this mirrors).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// marketing-site/src/lib/__checks__/no-emdash.test.ts -> marketing-site/src.
const SRC_DIR = resolve(import.meta.dirname, '..', '..');

// The authored-content roots, resolved relative to this test file's own
// location (the same import.meta.dirname idiom docs-site's generate.mjs and
// no-emdash.test.ts use), never a hardcoded absolute path.
//
// `src/pages` is Astro's page-routing root: every route marketing-site
// serves is authored here, and in Phase 1 this holds the sole placeholder
// page. `src/content` is where a future content collection (Phase 3+
// marketing copy, e.g. a blog or case-study collection) would land.
// `src/components` and `src/layouts` are where Phase 2-3 lifts the ~15
// sections + 5 elements and the shared page shell: that is exactly the tree
// carrying the literal brand prose (headings, lede copy, CTA text) rendered
// to visitors, so a banned em dash or brand term authored there must trip
// this gate rather than silently escaping it (review finding M1). Rooting at
// all four, rather than just `src/pages`, means neither a future sibling
// content collection nor a lifted component/layout can escape the gate the
// way a hardcoded single-directory root would let it.
const PAGES_DIR = resolve(SRC_DIR, 'pages');
const CONTENT_DIR = resolve(SRC_DIR, 'content');
const COMPONENTS_DIR = resolve(SRC_DIR, 'components');
const LAYOUTS_DIR = resolve(SRC_DIR, 'layouts');

// Extensions that can carry authored prose in this project: Astro pages,
// layouts, and components (`.astro`), plus Markdown/MDX (`.md` / `.mdx`) for
// whatever content collection Phase 3+ introduces. `.astro` files under
// src/components and src/layouts are IN scope because they carry the
// brand-facing prose rendered to visitors; pure config and style files
// (`astro.config.mjs`, `global.css`) stay out of scope as code surface, not
// brand prose. Note the gate reads whole files, so an em dash or banned term
// in an `.astro` code COMMENT counts too: keep comments in the scanned trees
// clean (the brand voice discipline covers the whole authored tree, not only
// the rendered strings).
const CONTENT_EXTENSIONS = ['.astro', '.md', '.mdx'];

/**
 * Recursively collect every file matching CONTENT_EXTENSIONS under `dir`,
 * returning absolute paths. Returns an empty array (rather than throwing) if
 * `dir` does not exist yet: `src/content` has no content collection in
 * Phase 1, and the walk must degrade gracefully rather than crash the suite
 * until one is added.
 */
function collectContentFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && CONTENT_EXTENSIONS.some((ext) => entry.name.endsWith(ext)))
    .map((entry) => join(entry.parentPath, entry.name));
}

/** Path label for failure messages, relative to marketing-site/src for readability. */
function relLabel(absPath: string): string {
  return relative(SRC_DIR, absPath);
}

const pagesFiles = collectContentFiles(PAGES_DIR);
const contentCollectionFiles = collectContentFiles(CONTENT_DIR);
const componentFiles = collectContentFiles(COMPONENTS_DIR);
const layoutFiles = collectContentFiles(LAYOUTS_DIR);
const allFiles = [
  ...pagesFiles,
  ...contentCollectionFiles,
  ...componentFiles,
  ...layoutFiles,
];

// Read every discovered file from disk exactly once at module load and
// share the text across BOTH gates below (the em-dash gate and every
// per-term pass of the banned-term gate), mirroring docs-site's shared-Map
// pattern: a single readFileSync per file instead of one per assertion.
const fileContents = new Map<string, string>(
  allFiles.map((file) => [file, readFileSync(file, 'utf-8')]),
);

describe('marketing-site voice gate: file discovery sanity', () => {
  // A walk that silently returns zero files would make every assertion
  // below vacuously true. `src/pages` genuinely holds content today (at
  // least the placeholder page), so pin a non-zero count there to fail
  // loudly on a broken walk (wrong path, wrong extension filter).
  //
  // Deliberately NOT asserting contentCollectionFiles / componentFiles counts:
  // src/content and src/components do not exist until a later phase introduces
  // them, so asserting a count there would only hold once that content lands
  // (the guard's purpose is "a broken walk fails loudly", not "there are N
  // pages"). Each of the four roots degrades gracefully via
  // collectContentFiles' existsSync guard when its directory is absent. Phase 1
  // has near-empty content and this assertion is scoped to that reality.
  it('finds authored page files under src/pages', () => {
    expect(pagesFiles.length).toBeGreaterThan(0);
  });

  it('finds a non-empty combined content tree (src/pages + src/content + src/components + src/layouts)', () => {
    expect(allFiles.length).toBeGreaterThan(0);
  });
});

describe('marketing-site voice gate: no em dash (U+2014)', () => {
  for (const [file, text] of fileContents) {
    it(`carries no em dash: ${relLabel(file)}`, () => {
      const lines = text.split('\n');
      const offendingLines: number[] = [];
      lines.forEach((line, index) => {
        // Match U+2014 SPECIFICALLY by codepoint via the JS Unicode escape:
        // never the ASCII hyphen-minus (`-`), never en dash U+2013, never
        // minus sign U+2212. Widening this would false-positive on `--free`
        // CLI flags, `block-padding`-style handles, hyphenated prose words,
        // and legitimate numeric ranges / math.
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
// WIDENED from docs-site's scoped 4-term subset to the full 19-term brand
// banned list, enumerated directly from the live
// `.context/brand/subjects/wp-component-editor/system/voice.yaml`
// `terminology-bank.banned` array (independently corroborated by
// `voice-rulebook.md`'s "Banned terms (19)" paragraph, which lists the same
// 19 terms verbatim). Every distinct term in that array has exactly one
// disposition below; see the generator handoff for the full
// term | included-as-pattern | reason reconcile table.
//
// Two terms carry documented extra care per the task brief's named
// collision risks:
//   - `block` collides with Gutenberg's own "block editor" and with
//     hyphenated identifiers (`block-padding`, `blocks/<handle>.yaml`).
//   - `custom` collides with "custom fields" (ACF's frame: the actual
//     banned usage) but also with CSS "custom properties" and WordPress's
//     own "Custom Post Type" terminology.
// Both are included as patterns (never silently dropped) with a
// hyphen-boundary guard so compound identifiers structurally never match;
// remaining genuine collisions (a legitimate Gutenberg/CSS/WP mention) are
// handled via content-anchored BANNED_TERM_ALLOWLIST entries below as they
// arise in Phase 3+ content.
const BANNED_TERM_PATTERNS: Record<string, RegExp> = {
  // `\b` boundary, singular only: mirrors docs-site's precedent so
  // "resolution" / "image resolution" are structural non-matches.
  solution: /\bsolution\b/i,
  // Space-separated phrase match.
  'page builder': /page builder/i,
  // `\b` boundary, singular only: this is what makes every plural import
  // path (`../components/BaseLayout.astro`-style references, `components/`
  // directories) a structural non-match: the boundary after `component`
  // fails on the trailing `s`, so those never reach the allowlist at all.
  component: /\bcomponent\b/i,
  // Hyphen-boundary-guarded: `(?<!-)` and `(?!-)` keep hyphenated compound
  // identifiers (`block-padding`, `content-block`) as structural
  // non-matches, since \b alone treats the hyphen as a word-boundary
  // transition and would otherwise match inside them. Plural `blocks`
  // already fails the boundary check (no boundary between `k` and `s`).
  // A legitimate "Gutenberg block editor" mention still matches and needs
  // an explicit content-anchored allowlist entry when it occurs.
  block: /(?<!-)\bblock\b(?!-)/i,
  // Hyphen-boundary-guarded like `block` above, plus an explicit exclusion
  // for the "custom propert(y|ies)" phrase (the CSS custom-properties
  // collision named in the task brief). "Custom fields" / "custom post
  // type" still match and are the intended catch (ACF's frame is exactly
  // what this term bans); a genuine WordPress "Custom Post Type" proper-noun
  // mention needs an explicit content-anchored allowlist entry when it occurs.
  custom: /(?<!-)\bcustom\b(?!-)(?!\s+propert)/i,
  // Space-separated phrase match; "post type" (the preferred term) does not
  // collide since it lacks the word "content".
  'content type': /content type/i,
  seamless: /\bseamless\b/i,
  frictionless: /\bfrictionless\b/i,
  effortless: /\beffortless\b/i,
  // Banned "as a claim" per voice.yaml's inline comment; matched as the
  // bare word since the claim-vs-non-claim distinction is a per-line
  // editorial judgment, not something a regex can resolve: genuine
  // non-claim technical usage gets a content-anchored allowlist entry.
  easy: /\beasy\b/i,
  simple: /\bsimple\b/i,
  powerful: /\bpowerful\b/i,
  robust: /\brobust\b/i,
  // Literal term only (the bare verb `disrupt`), matching voice.yaml's
  // exact token rather than stemming to `disruptive` / `disruption`: kept
  // consistent with the file's no-stemming discipline for every other term.
  disrupt: /\bdisrupt\b/i,
  revolutionary: /\brevolutionary\b/i,
  // The term itself is already a hyphenated compound; `\b` at each end is
  // sufficient (no internal-hyphen ambiguity the way `block`/`custom` have).
  'game-changing': /\bgame-changing\b/i,
  innovative: /\binnovative\b/i,
  smart: /\bsmart\b/i,
  clever: /\bclever\b/i,
};

/**
 * Explicit (file, content-anchor, term) exemptions for genuine code-surface
 * or brand-legitimate references that a bare term match cannot distinguish
 * from banned brand-surface prose (e.g. a code-identifier `component`
 * mention, a "Custom Post Type" WordPress proper noun, a CSS "custom
 * properties" mention that slips past the phrase guard, a "Gutenberg block
 * editor" reference).
 *
 * Keyed by a stable CONTENT ANCHOR (`context`: a distinctive substring of
 * the matched line) rather than a line ordinal. The exemption travels with
 * the line's content, not its position, so an edit ABOVE an entry (a new
 * frontmatter import, a reworded comment) can no longer silently invalidate
 * it. This replaces the earlier per-line-number keying, whose brittleness
 * bit ms-3-1 (a self-inflicted line-shift between two edits) and forced
 * manual maintenance in ms-3-3 (two frontmatter imports shifted the home-
 * hero entries 60->62 and 70->72). Choose each anchor distinctive enough to
 * identify the one intended line within its file; prefer an anchor that
 * structurally captures WHAT makes the occurrence legitimate (here, the
 * Tailwind `block` utility class string), so even if an anchor recurred on
 * another line that line would itself be a legitimate exemption of the same
 * kind. Matching is per file, so an anchor only needs to be unique within
 * its own `file`.
 *   - the same term on any OTHER line of an allowlisted file that does NOT
 *     contain the anchor substring is still caught by the gate;
 *   - multiple occurrences needing exemption each get their own entry (a
 *     distinct anchor or term) rather than one exemption silently swallowing
 *     a sibling.
 * `file` is relative to marketing-site/src, matching relLabel()'s output.
 *
 * The mechanism is correctly shaped so Phase 3+ authored marketing copy and
 * the Phase 4 editorial pass can add entries here as genuine collisions are
 * identified, without changing the gate's structure.
 */
const BANNED_TERM_ALLOWLIST: Array<{ file: string; context: string; term: string; reason: string }> = [
  // Four genuine collisions (ms-2-5): the literal Tailwind `block` display
  // utility (CSS `display: block`, not hyphenated like `inline-block`) as a
  // bare word on a lightbox trigger <button>/<Image> class string. This is
  // the exact "legitimate collision" scenario BANNED_TERM_PATTERNS.block's
  // inline comment anticipates (a genuine mention that still matches the
  // hyphen-boundary-guarded pattern because the word itself is not
  // hyphenated) — not the banned "content block" marketing term.
  {
    file: 'components/sections/ProductShowcase.astro',
    context: 'class="block cursor-zoom-in',
    term: 'block',
    reason: 'Tailwind `block` display utility on the lightbox trigger <button>, mirrors the playground source label\'s `class="block ..."`.',
  },
  {
    file: 'components/sections/ProductShowcase.astro',
    context: 'class="block h-auto w-full"',
    term: 'block',
    reason: 'Tailwind `block` display utility on the <Image>, mirrors the playground source <img>\'s `class="block h-auto w-full"`.',
  },
  {
    file: 'components/sections/LivePreview.astro',
    context: 'class="relative block cursor-zoom-in',
    term: 'block',
    reason: 'Tailwind `block` display utility on the lightbox trigger <button>, mirrors the playground source figure div\'s block-level sizing.',
  },
  {
    file: 'components/sections/LivePreview.astro',
    context: 'class="block h-auto w-full"',
    term: 'block',
    reason: 'Tailwind `block` display utility on the <Image>, mirrors the playground source <img>\'s `class="block h-auto w-full"`.',
  },
  {
    file: 'pages/index.astro',
    context: 'sek-in-slow sek-d3 block cursor-zoom-in',
    term: 'block',
    reason: 'Tailwind `block` display utility on the home hero\'s lightbox trigger <button>, mirrors the design-c source label\'s `class="... block cursor-zoom-in ..."`.',
  },
  {
    file: 'pages/index.astro',
    context: 'class="block h-auto w-full"',
    term: 'block',
    reason: 'Tailwind `block` display utility on the home hero\'s <Image>, mirrors the design-c source <img>\'s `class="block h-auto w-full"`.',
  },
];

function isAllowlisted(file: string, lineText: string, term: string): boolean {
  return BANNED_TERM_ALLOWLIST.some(
    (entry) => entry.file === file && lineText.includes(entry.context) && entry.term === term,
  );
}

describe('marketing-site voice gate: banned terms', () => {
  for (const [term, pattern] of Object.entries(BANNED_TERM_PATTERNS)) {
    it(`does not use the banned term "${term}" outside the allowlist`, () => {
      const hits: string[] = [];
      for (const [file, text] of fileContents) {
        const label = relLabel(file);
        const lines = text.split('\n');
        lines.forEach((line, index) => {
          const lineNumber = index + 1;
          if (pattern.test(line) && !isAllowlisted(label, line, term)) {
            hits.push(`${label}:${lineNumber}: ${line.trim()}`);
          }
        });
      }

      expect(hits, `banned term "${term}" found outside the allowlist:\n${hits.join('\n')}`).toEqual([]);
    });
  }
});
