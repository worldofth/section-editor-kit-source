// DRIFT GUARD: this file exists byte-identical at
// marketing-site/src/lib/site-headers/headers.mjs and at
// docs-site/src/lib/site-headers/headers.mjs. Edit one, `cp` it over the other,
// prove the pair with `cmp`, and commit in both repos. Nothing in it may be
// site-specific.
//
// Pure helper for the quiet-launch switch (spec D3). Netlify's own noindex
// covers Deploy Previews only, so production relies on a header written into
// dist/_headers at build time when SITE_NOINDEX=true (see integration.mjs).
//
// Netlify `_headers` format: a path line at column 0 (`/*`, `/_astro/*`), the
// header lines for that path indented beneath it, and blocks separated by the
// next column-0 path line. `#` comment lines are ignored by this module.

/** The header line the switch inserts (two-space indent, `_headers` format). */
export const NOINDEX_HEADER_LINE = '  X-Robots-Tag: noindex';

/** Matches the catch-all path line (`/*`), tolerating trailing blanks and CR. */
export const CATCH_ALL_PATH_RE = /^\/\*[ \t]*\r?$/;

/** Matches an indented robots header line of any value (comments never match). */
export const ROBOTS_HEADER_LINE_RE = /^[ \t]+X-Robots-Tag:/i;

/**
 * Returns `headersText` with the noindex header added as the first header line
 * of the `/*` block when `enabled` is true, and the same string when false.
 * Every other byte, line endings included, is left unchanged.
 *
 * It fails closed, so a quiet-launch build can never ship without the header
 * and the launch flip can never be blocked by a stale static one:
 * - throws a TypeError when `enabled` is not a boolean;
 * - throws when the text has no `/*` path line (whatever `enabled` is);
 * - throws when ANY robots header line is already present, whatever `enabled`
 *   is. A static noindex in public/_headers would survive the launch flip
 *   (SITE_NOINDEX unset) and keep the site out of search engines.
 *
 * @param {string} headersText contents of a Netlify `_headers` file
 * @param {boolean} enabled whether to add the noindex header
 * @returns {string}
 */
export function withNoindex(headersText, enabled) {
  if (typeof enabled !== 'boolean') {
    throw new TypeError(`withNoindex: parameter "enabled" must be a boolean, got ${typeof enabled}`);
  }
  const lines = headersText.split('\n');
  if (lines.some((line) => ROBOTS_HEADER_LINE_RE.test(line))) {
    throw new Error(
      'withNoindex: _headers already carries a robots header line. A static one would survive ' +
        'the launch flip (SITE_NOINDEX unset) and keep the site out of search engines; ' +
        'remove it, because the build hook is the only writer.',
    );
  }
  const at = lines.findIndex((line) => CATCH_ALL_PATH_RE.test(line));
  if (at === -1) {
    throw new Error(
      'withNoindex: _headers has no `/*` path line, so the noindex header cannot be placed. ' +
        'Failing the build rather than shipping a quiet-launch site without it.',
    );
  }
  if (!enabled) return headersText;
  const lineEnding = lines[at].endsWith('\r') ? '\r' : '';
  lines.splice(at + 1, 0, NOINDEX_HEADER_LINE + lineEnding);
  return lines.join('\n');
}
