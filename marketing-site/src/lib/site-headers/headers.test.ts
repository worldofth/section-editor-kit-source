// DRIFT GUARD: this file exists byte-identical at
// marketing-site/src/lib/site-headers/headers.test.ts and at
// docs-site/src/lib/site-headers/headers.test.ts. Edit one, `cp` it over the other,
// prove the pair with `cmp`, and commit in both repos. Nothing in it may be
// site-specific.
//
// Tests for the pure noindex helper, plus one read of the site's real
// public/_headers (resolved from this file, so it works in both sites).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NOINDEX_HEADER_LINE, withNoindex } from './headers.mjs';

const BASE = ['/*', '  X-Frame-Options: DENY', '', '/_astro/*', '  Cache-Control: public, max-age=31536000, immutable', ''].join('\n');

describe('withNoindex', () => {
  it('returns the same string when disabled', () => {
    expect(withNoindex(BASE, false)).toBe(BASE);
  });

  it('puts the noindex line directly after /* when enabled and leaves /_astro/* untouched', () => {
    const out = withNoindex(BASE, true);
    const lines = out.split('\n');
    expect(lines[0]).toBe('/*');
    expect(lines[1]).toBe(NOINDEX_HEADER_LINE);
    expect(lines[2]).toBe('  X-Frame-Options: DENY');
    expect(out.slice(out.indexOf('/_astro/*'))).toBe(BASE.slice(BASE.indexOf('/_astro/*')));
    expect(out.length).toBe(BASE.length + NOINDEX_HEADER_LINE.length + 1);
  });

  it('inserts into the /* block when it is not the first block', () => {
    const text = ['/_astro/*', '  Cache-Control: immutable', '', '/*', '  X-Frame-Options: DENY', ''].join('\n');
    const lines = withNoindex(text, true).split('\n');
    expect(lines.indexOf(NOINDEX_HEADER_LINE)).toBe(lines.indexOf('/*') + 1);
    expect(lines[1]).toBe('  Cache-Control: immutable');
  });

  it('keeps CRLF line endings', () => {
    const crlf = BASE.replace(/\n/g, '\r\n');
    const out = withNoindex(crlf, true);
    expect(out).toBe(crlf.replace('/*\r\n', `/*\r\n${NOINDEX_HEADER_LINE}\r\n`));
    expect(out.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });

  it('handles a /* line with no trailing newline', () => {
    expect(withNoindex('/*', true)).toBe(`/*\n${NOINDEX_HEADER_LINE}`);
  });

  it.each([true, false])('throws when there is no /* block (enabled=%s)', (enabled) => {
    expect(() => withNoindex('/_astro/*\n  Cache-Control: immutable\n', enabled)).toThrow(/no `\/\*` path line/);
  });

  it.each([true, false])('throws on a pre-existing robots header line (enabled=%s)', (enabled) => {
    const text = BASE.replace('/*\n', '/*\n  X-Robots-Tag: noindex\n');
    expect(() => withNoindex(text, enabled)).toThrow(/launch flip/);
  });

  it('ignores a robots mention in a comment line', () => {
    const text = `# the X-Robots-Tag: noindex header is added at build time\n${BASE}`;
    expect(withNoindex(text, false)).toBe(text);
    expect(withNoindex(text, true)).toContain(NOINDEX_HEADER_LINE);
  });

  it.each([['true'], [1], [undefined], [null]])('throws a TypeError naming "enabled" for %j', (enabled) => {
    expect(() => withNoindex(BASE, enabled as unknown as boolean)).toThrow(TypeError);
    expect(() => withNoindex(BASE, enabled as unknown as boolean)).toThrow(/"enabled"/);
  });
});

describe('the real public/_headers', () => {
  const real = readFileSync(resolve(import.meta.dirname, '..', '..', '..', 'public', '_headers'), 'utf8');

  it('gains exactly one line, the noindex line, when enabled', () => {
    const out = withNoindex(real, true).split('\n');
    const before = real.split('\n');
    expect(out.length).toBe(before.length + 1);
    expect(out.filter((line) => line === NOINDEX_HEADER_LINE)).toHaveLength(1);
    expect(out.filter((line) => !before.includes(line))).toEqual([NOINDEX_HEADER_LINE]);
  });

  it('is unchanged when disabled', () => {
    expect(withNoindex(real, false)).toBe(real);
  });
});
