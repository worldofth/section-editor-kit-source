// @vitest-environment node
//
// Locks scripts/build-update-json.mjs (public-source-launch psl-3-4): the
// update.json manifest the GitHub updater reads. Never touches the real
// build/: every artifact is a mkdtempSync fixture, and no case runs git or
// Docker. The validation port is driven over the SAME fixture the PHPUnit test
// of GitHubUpdater::validate() reads (tests/fixtures/update-json/cases.json),
// asserted against the PHP side's strictest comparator shape: `expect` is the
// reason code string, or 'valid' (lesson cross-source-schema-parity).
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import * as generator from './build-update-json.mjs';
import { channelRules } from './package-free.mjs';

interface Manifest {
  version: string;
  package: string;
  url: string;
  tested: string;
  requires: string;
  requires_php: string;
  last_updated: string;
  sections: { description: string; changelog: string };
  sha256: string;
}

const {
  REASON_CODES,
  MAX_MANIFEST_BYTES,
  UpdateJsonError,
  validateManifest,
  headerField,
  parseReadme,
  changelogVersions,
  inlineToHtml,
  readmeToHtml,
  buildManifest,
  serializeManifest,
  normalizeCommitDate,
  buildFromArtifact,
} = generator as unknown as {
  REASON_CODES: readonly string[];
  MAX_MANIFEST_BYTES: number;
  UpdateJsonError: new (message: string) => Error;
  validateManifest: (manifest: unknown) => string | null;
  headerField: (text: string, field: string) => string | null;
  parseReadme: (text: string) => { fields: Record<string, string>; sections: Record<string, string> };
  changelogVersions: (changelog: string) => string[];
  inlineToHtml: (text: string) => string;
  readmeToHtml: (markup: string) => string;
  buildManifest: (input: { mainText: string; readmeText: string; zipSha256: string; lastUpdated: string }) => Manifest;
  serializeManifest: (manifest: unknown) => string;
  normalizeCommitDate: (iso: string) => string;
  buildFromArtifact: (
    outputs: { tree: string; zip: string },
    options: { lastUpdated: string },
  ) => { manifest: Manifest; text: string; sha256: string };
};

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, '..');
const PLUGIN_DIR = join(REPO_ROOT, 'site/web/app/plugins/section-editor-kit');
const GITHUB_LINE = channelRules('github').headerLine as string;

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const MAIN = (extra = '', version = '1.2.3'): string =>
  `<?php
/**
 * Plugin Name: Section Editor Kit
 * Version:     ${version}
 * Requires PHP:      8.2
 * Requires at least: 6.7
${extra} */
`;

const GITHUB_MAIN = (version = '1.2.3'): string => MAIN(`${GITHUB_LINE}\n`, version);

const README = (stable = '1.2.3', changelog = '= 1.2.3 =\n\n* Fixed a thing.\n\n= 1.2.2 =\n\nThe older release.'): string =>
  `=== Section Editor Kit ===
Contributors: tomhopkins
Requires at least: 6.7
Tested up to: 7.1
Requires PHP: 8.2
Stable tag: ${stable}
License: GPL-2.0-or-later

Short description.

== Description ==

First paragraph with **bold** and \`code\`.

* One item
* A [link](https://example.com/a?b=1&c=2)

= A heading =

Second paragraph.

== Installation ==

1. Not used by the manifest.

== Changelog ==

${changelog}

== External services ==

Not used either.
`;

const ZIP_BYTES = Buffer.from('not a real zip, only its digest matters');
const ZIP_SHA = createHash('sha256').update(ZIP_BYTES).digest('hex');
const LAST_UPDATED = '2026-11-26T10:15:30Z';

const scratch: string[] = [];
afterEach(() => {
  while (scratch.length > 0) rmSync(scratch.pop() as string, { recursive: true, force: true });
});

interface ArtifactOptions {
  main?: string | null;
  readme?: string | null;
  zip?: boolean;
  tree?: boolean;
}

/** A synthetic github artifact: build/github/section-editor-kit/{main,readme} and the ZIP beside it. */
function artifact({ main = GITHUB_MAIN(), readme = README(), zip = true, tree = true }: ArtifactOptions = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'build-update-json-test-'));
  scratch.push(dir);
  const treeDir = join(dir, 'section-editor-kit');
  if (tree) {
    mkdirSync(treeDir, { recursive: true });
    if (main !== null) writeFileSync(join(treeDir, 'section-editor-kit.php'), main);
    if (readme !== null) writeFileSync(join(treeDir, 'readme.txt'), readme);
  }
  const zipPath = join(dir, 'section-editor-kit.zip');
  if (zip) writeFileSync(zipPath, ZIP_BYTES);
  return { tree: treeDir, zip: zipPath };
}

const build = (options: ArtifactOptions = {}) => buildFromArtifact(artifact(options), { lastUpdated: LAST_UPDATED });
const failureOf = (options: ArtifactOptions): string => {
  try {
    build(options);
  } catch (err) {
    expect(err).toBeInstanceOf(UpdateJsonError);
    return (err as Error).message;
  }
  throw new Error('expected the build to fail');
};

// ---------------------------------------------------------------------------
// Parity with the updater's validator (one fixture, two runners)
// ---------------------------------------------------------------------------

interface FixtureCase {
  name: string;
  manifest: unknown;
  expect: string;
}

const CASES: FixtureCase[] = JSON.parse(readFileSync(join(PLUGIN_DIR, 'tests/fixtures/update-json/cases.json'), 'utf8'));

describe('validateManifest: the shared fixture (PHPUnit asserts the same expect with assertSame)', () => {
  it('reads the fixture the PHP test reads', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(26);
  });

  it.each(CASES.map((c) => [c.name, c] as const))('%s', (_name, c) => {
    expect(validateManifest(c.manifest) ?? 'valid').toBe(c.expect);
  });

  it('the fixture covers every reason code, and every expect is a known code or valid', () => {
    const expects = new Set(CASES.map((c) => c.expect));
    for (const code of REASON_CODES) expect(expects.has(code)).toBe(true);
    for (const e of expects) expect(['valid', ...REASON_CODES]).toContain(e);
  });

  it('follows PHP where JSON decodes differently: {} and [] both reach missing-version', () => {
    expect(validateManifest({})).toBe('missing-version');
    expect(validateManifest([])).toBe('missing-version');
  });

  // Recorded from GitHubUpdater::validate() itself (php-cli, wp eval-file, 2026-11-26): the
  // edge manifests the fixture does not hold, so a drift in the port's URL splitting shows here.
  const PKG = 'https://github.com/worldofth/section-editor-kit/releases/download/1.0.1/section-editor-kit.zip';
  const EDGES: Array<[string, unknown, string]> = [
    ['empty JSON list', [], 'missing-version'],
    ['empty JSON object', {}, 'missing-version'],
    ['explicit port 443', { version: '1.0.1', package: PKG.replace('github.com', 'github.com:443') }, 'bad-package-host'],
    ['empty port (github.com:)', { version: '1.0.1', package: PKG.replace('github.com', 'github.com:') }, 'valid'],
    ['upper-case scheme', { version: '1.0.1', package: PKG.replace('https', 'HTTPS') }, 'bad-package-scheme'],
    ['upper-case host', { version: '1.0.1', package: PKG.replace('github.com', 'GitHub.com') }, 'bad-package-host'],
    ['query string', { version: '1.0.1', package: `${PKG}?x=1` }, 'valid'],
    ['fragment', { version: '1.0.1', package: `${PKG}#frag` }, 'valid'],
    ['null tested', { version: '1.0.1', package: PKG, tested: null }, 'valid'],
    ['tested with a trailing newline', { version: '1.0.1', package: PKG, tested: '7.1\n' }, 'bad-tested'],
    ['version with a trailing newline', { version: '1.0.1\n', package: PKG }, 'bad-version'],
    ['null version', { version: null, package: PKG }, 'bad-version'],
    // Re-recorded at psl-3-review M1 (2026-11-27): the path must now be exactly the asset path, so a sub-path fails.
    ['tag followed by a sub-path', { version: '1.0.1', package: PKG.replace('1.0.1/', '1.0.1/x/') }, 'bad-package-path'],
    ['no path', { version: '1.0.1', package: 'https://github.com' }, 'bad-package-path'],
    ['user-info with a valid host', { version: '1.0.1', package: PKG.replace('//github.com', '//u:p@github.com') }, 'bad-package-host'],
    ['port 0', { version: '1.0.1', package: PKG.replace('github.com', 'github.com:0') }, 'bad-package-host'],
    ['signed port +80 (PHP parses it as a port)', { version: '1.0.1', package: PKG.replace('github.com', 'github.com:+80') }, 'bad-package-host'],
    ['negative port -1', { version: '1.0.1', package: PKG.replace('github.com', 'github.com:-1') }, 'bad-package-scheme'],
    ['an unknown extra key', { version: '1.0.1', package: PKG, surprise: 1 }, 'valid'],
    // wp_parse_url() returns false for these authorities, so PHP stops at the scheme check (recorded in php-cli, iteration 2).
    ['unparseable authority https:///github.com/worldofth/section-editor-kit/releases/download/1.0.1/x.zip', { version: '1.0.1', package: 'https:///github.com/worldofth/section-editor-kit/releases/download/1.0.1/x.zip' }, 'bad-package-scheme'],
    ['unparseable authority https://', { version: '1.0.1', package: 'https://' }, 'bad-package-scheme'],
    ['unparseable authority https:///', { version: '1.0.1', package: 'https:///' }, 'bad-package-scheme'],
    ['unparseable authority https:///worldofth/section-editor-kit/releases/download/1.0.1/x.zip', { version: '1.0.1', package: 'https:///worldofth/section-editor-kit/releases/download/1.0.1/x.zip' }, 'bad-package-scheme'],
    ['unparseable authority https://:443/worldofth/section-editor-kit/releases/download/1.0.1/x.zip', { version: '1.0.1', package: 'https://:443/worldofth/section-editor-kit/releases/download/1.0.1/x.zip' }, 'bad-package-scheme'],
    ['unparseable authority https://@/worldofth/section-editor-kit/releases/download/1.0.1/x.zip', { version: '1.0.1', package: 'https://@/worldofth/section-editor-kit/releases/download/1.0.1/x.zip' }, 'bad-package-scheme'],
    ['unparseable authority https://?x', { version: '1.0.1', package: 'https://?x' }, 'bad-package-scheme'],
    ['unparseable authority https://#x', { version: '1.0.1', package: 'https://#x' }, 'bad-package-scheme'],
    ['unparseable authority https:////github.com/worldofth/section-editor-kit/releases/download/1.0.1/x.zip', { version: '1.0.1', package: 'https:////github.com/worldofth/section-editor-kit/releases/download/1.0.1/x.zip' }, 'bad-package-scheme'],
    ['unparseable authority https://github.com:abc/worldofth/section-editor-kit/releases/download/1.0.1/x.zip', { version: '1.0.1', package: 'https://github.com:abc/worldofth/section-editor-kit/releases/download/1.0.1/x.zip' }, 'bad-package-scheme'],
    ['unparseable authority https://github.com:99999/worldofth/section-editor-kit/releases/download/1.0.1/x.zip', { version: '1.0.1', package: 'https://github.com:99999/worldofth/section-editor-kit/releases/download/1.0.1/x.zip' }, 'bad-package-scheme'],
  ];

  it.each(EDGES)('PHP edge: %s', (_name, manifest, expected) => {
    expect(validateManifest(manifest) ?? 'valid').toBe(expected);
  });

  // Generated differential: every package URL below was run through GitHubUpdater::validate() in php-cli
  // (wp eval-file, 2026-11-26) and the answer recorded. It is the cross product of 52 authority shapes (ports, user-info,
  // IPv6 brackets, case, empty forms) and four suffix forms (bare, release path, query, fragment) plus whole-URL shapes
  // (scheme with no authority, one to four slashes, scheme-less). wp_parse_url() reads a port by its leading integer
  // (`1 2` is port 1, `0x10` is port 0), so enumerating by hand kept leaving gaps; regenerate the table, do not extend it by hand.
  // Regenerated at psl-3-review M1 (php-cli, wp eval-file, 2026-11-27): the release-path suffix is now the exact asset
  // path (`.../1.0.0/section-editor-kit.zip`, was `.../1.0.0/x.zip`), because validate() now requires the exact path; with
  // it every one of the 267 recorded answers is unchanged (2 valid, 6 path, 160 host, 99 scheme), so the two valid
  // authority controls stay valid.
  const SCHEME = "bad-package-scheme";
  const HOST = "bad-package-host";
  const PATH = "bad-package-path";
  const OK = "valid";
  const GENERATED: Array<[string, string]> = [
    ["https://github.com", PATH],
    ["https://github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", OK],
    ["https://github.com?q=1", PATH],
    ["https://github.com#f", PATH],
    ["https://github.com:", PATH],
    ["https://github.com:/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", OK],
    ["https://github.com:?q=1", PATH],
    ["https://github.com:#f", PATH],
    ["https://github.com:443", HOST],
    ["https://github.com:443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:443?q=1", HOST],
    ["https://github.com:443#f", HOST],
    ["https://github.com:0", HOST],
    ["https://github.com:0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:0?q=1", HOST],
    ["https://github.com:0#f", HOST],
    ["https://github.com:65535", HOST],
    ["https://github.com:65535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:65535?q=1", HOST],
    ["https://github.com:65535#f", HOST],
    ["https://github.com:65536", SCHEME],
    ["https://github.com:65536/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:65536?q=1", SCHEME],
    ["https://github.com:65536#f", SCHEME],
    ["https://github.com:abc", SCHEME],
    ["https://github.com:abc/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:abc?q=1", SCHEME],
    ["https://github.com:abc#f", SCHEME],
    ["https://github.com:99999", SCHEME],
    ["https://github.com:99999/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:99999?q=1", SCHEME],
    ["https://github.com:99999#f", SCHEME],
    ["https://github.com:-1", SCHEME],
    ["https://github.com:-1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:-1?q=1", SCHEME],
    ["https://github.com:-1#f", SCHEME],
    ["https://github.com:+80", HOST],
    ["https://github.com:+80/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:+80?q=1", HOST],
    ["https://github.com:+80#f", HOST],
    ["https://github.com:00443", HOST],
    ["https://github.com:00443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:00443?q=1", HOST],
    ["https://github.com:00443#f", HOST],
    ["https://github.com: ", SCHEME],
    ["https://github.com: /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com: ?q=1", SCHEME],
    ["https://github.com: #f", SCHEME],
    ["https://github.com:1 2", HOST],
    ["https://github.com:1 2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1 2?q=1", HOST],
    ["https://github.com:1 2#f", HOST],
    ["https://github.com:0x10", HOST],
    ["https://github.com:0x10/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:0x10?q=1", HOST],
    ["https://github.com:0x10#f", HOST],
    ["https://github.com:+", SCHEME],
    ["https://github.com:+/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:+?q=1", SCHEME],
    ["https://github.com:+#f", SCHEME],
    ["https://github.com:+0", HOST],
    ["https://github.com:+0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:+0?q=1", HOST],
    ["https://github.com:+0#f", HOST],
    ["https://github.com:80:90", HOST],
    ["https://github.com:80:90/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:80:90?q=1", HOST],
    ["https://github.com:80:90#f", HOST],
    ["https://github.com:1a", HOST],
    ["https://github.com:1a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1a?q=1", HOST],
    ["https://github.com:1a#f", HOST],
    ["https://github.com:12abc", HOST],
    ["https://github.com:12abc/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:12abc?q=1", HOST],
    ["https://github.com:12abc#f", HOST],
    ["https://github.com:1.5", HOST],
    ["https://github.com:1.5/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1.5?q=1", HOST],
    ["https://github.com:1.5#f", HOST],
    ["https://github.com:1e3", HOST],
    ["https://github.com:1e3/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1e3?q=1", HOST],
    ["https://github.com:1e3#f", HOST],
    ["https://github.com:070000", SCHEME],
    ["https://github.com:070000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:070000?q=1", SCHEME],
    ["https://github.com:070000#f", SCHEME],
    ["https://github.com:65536x", SCHEME],
    ["https://github.com:65536x/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:65536x?q=1", SCHEME],
    ["https://github.com:65536x#f", SCHEME],
    ["https://github.com:  5", HOST],
    ["https://github.com:  5/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:  5?q=1", HOST],
    ["https://github.com:  5#f", HOST],
    ["https://github.com:\t5", HOST],
    ["https://github.com:\t5/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:\t5?q=1", HOST],
    ["https://github.com:\t5#f", HOST],
    ["https://github.com:5 ", HOST],
    ["https://github.com:5 /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:5 ?q=1", HOST],
    ["https://github.com:5 #f", HOST],
    ["https://github.com:-0", HOST],
    ["https://github.com:-0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:-0?q=1", HOST],
    ["https://github.com:-0#f", HOST],
    ["https://github.com:++1", SCHEME],
    ["https://github.com:++1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:++1?q=1", SCHEME],
    ["https://github.com:++1#f", SCHEME],
    ["https://github.com:+-1", SCHEME],
    ["https://github.com:+-1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:+-1?q=1", SCHEME],
    ["https://github.com:+-1#f", SCHEME],
    ["https://github.com:١", SCHEME],
    ["https://github.com:١/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:١?q=1", SCHEME],
    ["https://github.com:١#f", SCHEME],
    ["https://u:p@github.com", HOST],
    ["https://u:p@github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com?q=1", HOST],
    ["https://u:p@github.com#f", HOST],
    ["https://u@github.com", HOST],
    ["https://u@github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u@github.com?q=1", HOST],
    ["https://u@github.com#f", HOST],
    ["https://@github.com", HOST],
    ["https://@github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://@github.com?q=1", HOST],
    ["https://@github.com#f", HOST],
    ["https://a@b@github.com", HOST],
    ["https://a@b@github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://a@b@github.com?q=1", HOST],
    ["https://a@b@github.com#f", HOST],
    ["https://github.com:80@x", HOST],
    ["https://github.com:80@x/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:80@x?q=1", HOST],
    ["https://github.com:80@x#f", HOST],
    ["https://[::1]", HOST],
    ["https://[::1]/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]?q=1", HOST],
    ["https://[::1]#f", HOST],
    ["https://[::1]:80", HOST],
    ["https://[::1]:80/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:80?q=1", HOST],
    ["https://[::1]:80#f", HOST],
    ["https://[::1]:", HOST],
    ["https://[::1]:/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:?q=1", HOST],
    ["https://[::1]:#f", HOST],
    ["https://[::1]:abc", SCHEME],
    ["https://[::1]:abc/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:abc?q=1", SCHEME],
    ["https://[::1]:abc#f", SCHEME],
    ["https://[::1", HOST],
    ["https://[::1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1?q=1", HOST],
    ["https://[::1#f", HOST],
    ["https://GitHub.com", HOST],
    ["https://GitHub.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://GitHub.com?q=1", HOST],
    ["https://GitHub.com#f", HOST],
    ["https://github.com.", HOST],
    ["https://github.com./worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com.?q=1", HOST],
    ["https://github.com.#f", HOST],
    ["https://", SCHEME],
    ["https:///worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://?q=1", SCHEME],
    ["https://#f", SCHEME],
    ["https://@", SCHEME],
    ["https://@/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://@?q=1", SCHEME],
    ["https://@#f", SCHEME],
    ["https://:", SCHEME],
    ["https://:/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://:?q=1", SCHEME],
    ["https://:#f", SCHEME],
    ["https://:@", SCHEME],
    ["https://:@/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://:@?q=1", SCHEME],
    ["https://:@#f", SCHEME],
    ["https://:80", SCHEME],
    ["https://:80/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://:80?q=1", SCHEME],
    ["https://:80#f", SCHEME],
    ["https://:abc", SCHEME],
    ["https://:abc/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://:abc?q=1", SCHEME],
    ["https://:abc#f", SCHEME],
    ["https://x.com", HOST],
    ["https://x.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x.com?q=1", HOST],
    ["https://x.com#f", HOST],
    ["https://github.com:1 2@a", HOST],
    ["https://github.com:1 2@a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1 2@a?q=1", HOST],
    ["https://github.com:1 2@a#f", HOST],
    ["https://u:p@github.com:1 2", HOST],
    ["https://u:p@github.com:1 2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1 2?q=1", HOST],
    ["https://u:p@github.com:1 2#f", HOST],
    ["https://u:p@:1", SCHEME],
    ["https://u:p@:1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@:1?q=1", SCHEME],
    ["https://u:p@:1#f", SCHEME],
    ["https:", HOST],
    ["https:/", HOST],
    ["https:/github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https:github.com", HOST],
    ["https:foo", HOST],
    ["https:80", SCHEME],
    ["https:abc/x", HOST],
    ["https:1 2", HOST],
    ["https:?q", HOST],
    ["https:#f", HOST],
    ["https:/x", HOST],
    ["https:\\\\github.com/x", HOST],
    ["http:", SCHEME],
    ["http:/x", SCHEME],
    ["HTTPS:", SCHEME],
    ["HTTPS:/x", SCHEME],
    ["https:///", SCHEME],
    ["https:////github.com/x", SCHEME],
    ["//github.com/x", SCHEME],
    ["github.com/x", SCHEME],
    ["https", SCHEME],
    ["ftp:", SCHEME],
    ["a:b", SCHEME],
    ["https:-1", HOST],
    ["https:0", SCHEME],
    ["https:65536", SCHEME],
    ["https:99999/x", SCHEME],
    ["https:+80", HOST],
    ["https: 5", HOST],
    ["https:5:5", HOST],
    ["https:github.com:5", HOST],
    ["https://git hub.com/x", HOST],
    ["https://github.com:\n5/x", HOST],
    ["https://github.com:5\n/x", HOST],
    ["https://:/x", SCHEME],
    ["https://:0/x", SCHEME],
    ["https://github.com:5:6/x", HOST],
    ["https://[::1]:5/x", HOST],
    ["https://[::1]:99999/x", SCHEME],
    ["https://[]/x", HOST],
    ["https://github.com]:5/x", HOST],
    ["https://[github.com]/x", HOST],
    ["https:99999", SCHEME],
    ["https:100000/x", HOST],
    ["https:8:8/x", HOST],
    ["https:80x", HOST],
    ["https:80 /x", HOST],
    ["https:8/x", SCHEME],
    ["https:80?q", HOST],
    ["https:80#f", HOST],
    ["https:80:90", HOST],
    ["https:8 0", HOST],
    ["https:00", SCHEME],
    ["https:123456789/x", HOST],
    ["https:80/", SCHEME],
    ["https:/80", HOST],
    ["https:80\\x", HOST],
    ["HTTPS:80", SCHEME],
    ["https:\n80", HOST],
  ];

  it.each(GENERATED)("PHP differential: %j", (pkg, expected) => {
    expect(validateManifest({ version: "1.0.0", package: pkg, sha256: "a".repeat(64) }) ?? "valid").toBe(expected);
  });

  // Port-length axis (2026-11-26 retry): parse_url() returns NULL for a port text longer than 5 bytes whatever its value
  // (`000065`, `1 2345`), so wp_parse_url() is false and the updater stops at the scheme rule. Recorded from
  // GitHubUpdater::validate() in php-cli over port texts of 0 to 20 characters (zero-led, signed, whitespace-led, hex,
  // exponent, non-ASCII, a second colon) x host (github.com, x, IPv6) x user-info (none, `u:p@`); regenerate, do not extend by hand.
  const PORT_LENGTH: Array<[string, string]> = [
    ["https://github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", OK],
    ["https://github.com:1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:0443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:00443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:0000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:65535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:065535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:65536/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:99999/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:1234567/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:12345678/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com: 1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com: 12/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com: 123/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com: 1234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com: 12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com: 123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:1 /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1 2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1 234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1 2345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:1 23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:\t\t\t\t\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:\n65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:+1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:+12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:+123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:-0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:-00/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:-0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:-00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:-000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:+0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:+00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:+000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:1a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:12345a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:123456a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:abcde/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:abcdef/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:abcdefg/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:0x10/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:0x1000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:0x10000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:0x100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:1e3/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1e30000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com: /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:      /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:       /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:١٢٣/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:١٢٣٤٥/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:éé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:ééé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:1é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:12é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:123é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1234é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:12345é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com:00000000000000000065/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://github.com::/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1:2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com:1:23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://github.com::1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:0443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:00443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:0000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:65535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:065535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:65536/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:99999/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:1234567/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:12345678/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x: 1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x: 12/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x: 123/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x: 1234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x: 12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x: 123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:1 /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:1 2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:1 234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:1 2345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:1 23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:\t\t\t\t\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:\n65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:+1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:+12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:+123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:-0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:-00/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:-0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:-00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:-000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:+0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:+00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:+000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:1a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:12345a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:123456a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:abcde/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:abcdef/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:abcdefg/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:0x10/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:0x1000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:0x10000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:0x100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:1e3/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:1e30000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x: /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:      /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:       /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:١٢٣/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:١٢٣٤٥/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:éé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:ééé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:1é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:12é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:123é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:1234é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:12345é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x:00000000000000000065/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://x::/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:1:2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x:1:23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://x::1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:0443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:00443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:0000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:65535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:065535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:65536/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:99999/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:1234567/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:12345678/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]: 1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]: 12/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]: 123/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]: 1234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]: 12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]: 123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:1 /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:1 2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:1 234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:1 2345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:1 23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:\t\t\t\t\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:\n65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:+1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:+12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:+123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:-0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:-00/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:-0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:-00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:-000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:+0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:+00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:+000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:1a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:12345a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:123456a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:abcde/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:abcdef/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:abcdefg/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:0x10/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:0x1000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:0x10000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:0x100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:1e3/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:1e30000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]: /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:      /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:       /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:١٢٣/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:١٢٣٤٥/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:éé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:ééé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:1é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:12é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:123é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:1234é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:12345é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]:00000000000000000065/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://[::1]::/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:1:2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]:1:23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://[::1]::1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:0443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:00443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:0000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:65535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:065535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:65536/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:99999/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:1234567/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:12345678/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com: 1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com: 12/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com: 123/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com: 1234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com: 12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com: 123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:1 /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1 2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1 234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1 2345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:1 23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:\t\t\t\t\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:\n65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:+1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:+12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:+123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:-0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:-00/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:-0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:-00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:-000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:+0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:+00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:+000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:1a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:12345a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:123456a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:abcde/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:abcdef/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:abcdefg/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:0x10/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:0x1000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:0x10000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:0x100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:1e3/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1e30000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com: /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:      /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:       /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:١٢٣/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:١٢٣٤٥/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:éé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:ééé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:1é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:12é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:123é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1234é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:12345é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com:00000000000000000065/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@github.com::/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1:2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com:1:23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@github.com::1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:0443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:00443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:0000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:65535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:065535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:65536/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:99999/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:1234567/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:12345678/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x: 1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x: 12/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x: 123/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x: 1234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x: 12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x: 123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:1 /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:1 2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:1 234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:1 2345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:1 23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:\t\t\t\t\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:\n65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:+1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:+12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:+123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:-0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:-00/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:-0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:-00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:-000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:+0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:+00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:+000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:1a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:12345a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:123456a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:abcde/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:abcdef/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:abcdefg/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:0x10/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:0x1000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:0x10000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:0x100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:1e3/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:1e30000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x: /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:      /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:       /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:١٢٣/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:١٢٣٤٥/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:éé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:ééé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:1é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:12é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:123é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:1234é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:12345é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x:00000000000000000065/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@x::/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:1:2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x:1:23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@x::1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:0443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:00443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:0000443/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:65535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:065535/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:65536/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:99999/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:1234567/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:12345678/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]: 1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]: 12/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]: 123/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]: 1234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]: 12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]: 123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:1 /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:1 2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:1 234/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:1 2345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:1 23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:\t\t\t\t\t65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:\n65/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:+1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:+12345/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:+123456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:-0/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:-00/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:-0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:-00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:-000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:+0000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:+00000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:+000000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:1a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:12345a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:123456a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:a/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:abcde/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:abcdef/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:abcdefg/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:0x10/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:0x1000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:0x10000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:0x100000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:1e3/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:1e30000/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]: /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:      /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:       /worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:١٢٣/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:١٢٣٤٥/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:éé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:ééé/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:1é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:12é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:123é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:1234é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:12345é/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]:00000000000000000065/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", SCHEME],
    ["https://u:p@[::1]::/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:1:2/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]:1:23456/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
    ["https://u:p@[::1]::1/worldofth/section-editor-kit/releases/download/1.0.0/section-editor-kit.zip", HOST],
  ];

  it.each(PORT_LENGTH)("PHP port-length differential: %j", (pkg, expected) => {
    expect(validateManifest({ version: "1.0.0", package: pkg, sha256: "a".repeat(64) }) ?? "valid").toBe(expected);
  });

  it('first failure wins, in the class docblock order (bad version before a bad package)', () => {
    expect(validateManifest({ version: 'v1', package: 'http://x' })).toBe('bad-version');
    expect(validateManifest({ version: '1.0.1', package: 'http://x', tested: 'x' })).toBe('bad-package-scheme');
  });
});

// ---------------------------------------------------------------------------
// The generated manifest
// ---------------------------------------------------------------------------

describe('buildFromArtifact: the happy path', () => {
  it('builds a manifest that passes the updater validation, in the Data Models key order', () => {
    const { manifest } = build();
    expect(validateManifest(manifest)).toBeNull();
    expect(Object.keys(manifest)).toEqual([
      'version',
      'package',
      'url',
      'tested',
      'requires',
      'requires_php',
      'last_updated',
      'sections',
      'sha256',
    ]);
    expect(Object.keys(manifest.sections)).toEqual(['description', 'changelog']);
  });

  it('derives each field from its source', () => {
    const { manifest } = build();
    expect(manifest.version).toBe('1.2.3');
    expect(manifest.package).toBe('https://github.com/worldofth/section-editor-kit/releases/download/1.2.3/section-editor-kit.zip');
    expect(manifest.url).toBe('https://github.com/worldofth/section-editor-kit/releases/tag/1.2.3');
    expect(manifest.tested).toBe('7.1');
    expect(manifest.requires).toBe('6.7');
    expect(manifest.requires_php).toBe('8.2');
    expect(manifest.last_updated).toBe(LAST_UPDATED);
    expect(manifest.sha256).toBe(ZIP_SHA);
  });

  it('carries the description and every changelog entry, newest first, as HTML', () => {
    const { manifest } = build();
    expect(manifest.sections.description).toContain('<p>First paragraph with <strong>bold</strong> and <code>code</code>.</p>');
    expect(manifest.sections.description).not.toContain('Not used by the manifest');
    expect(manifest.sections.changelog).toBe(
      '<h4>1.2.3</h4>\n<ul><li>Fixed a thing.</li></ul>\n<h4>1.2.2</h4>\n<p>The older release.</p>',
    );
  });

  it('serialises as two-space JSON with one trailing newline, and reports the file sha256', () => {
    const { manifest, text, sha256 } = build();
    expect(text).toBe(`${JSON.stringify(manifest, null, 2)}\n`);
    expect(text.endsWith('}\n')).toBe(true);
    expect(text.endsWith('\n\n')).toBe(false);
    expect(sha256).toBe(createHash('sha256').update(text).digest('hex'));
    expect(serializeManifest({ a: 1 })).toBe('{\n  "a": 1\n}\n');
  });
});

describe('buildFromArtifact: fail-closed refusals (each names its cause)', () => {
  it('refuses a missing tree', () => {
    expect(failureOf({ tree: false })).toMatch(/section-editor-kit is missing; run `npm run package:free -- --channel=github`/);
  });

  it('refuses a missing ZIP', () => {
    expect(failureOf({ zip: false })).toMatch(/section-editor-kit\.zip is missing; run `npm run package:free -- --channel=github`/);
  });

  it('refuses a missing main file and a missing readme', () => {
    expect(failureOf({ main: null })).toMatch(/section-editor-kit\.php is missing from the github tree/);
    expect(failureOf({ readme: null })).toMatch(/readme\.txt is missing from the github tree/);
  });

  it('refuses a tree without the github Update URI line (it is not the github build)', () => {
    expect(failureOf({ main: MAIN() })).toMatch(/is not the github build: Update URI header lines \[\]/);
  });

  it('refuses a tree with another Update URI line', () => {
    const other = MAIN(' * Update URI:        https://example.com/x\n');
    expect(failureOf({ main: other })).toMatch(/is not the github build/);
  });

  it('refuses a main file without Version: or Requires PHP:', () => {
    const noVersion = GITHUB_MAIN().replace(/^ \* Version:.*\n/m, '');
    expect(failureOf({ main: noVersion })).toMatch(/has no Version: header/);
    const noPhp = GITHUB_MAIN().replace(/^ \* Requires PHP:.*\n/m, '');
    expect(failureOf({ main: noPhp })).toMatch(/has no Requires PHP: header/);
  });

  it('refuses a readme missing a field, the description or the changelog', () => {
    expect(failureOf({ readme: README().replace(/^Tested up to:.*\n/m, '') })).toMatch(/no Tested up to: field/);
    expect(failureOf({ readme: README().replace(/^Requires at least:.*\n/m, '') })).toMatch(/no Requires at least: field/);
    expect(failureOf({ readme: README().replace(/^Stable tag:.*\n/m, '') })).toMatch(/no Stable tag: field/);
    expect(failureOf({ readme: README().replace('== Description ==', '== Summary ==') })).toMatch(/no non-empty == Description == section/);
    expect(failureOf({ readme: README().replace('== Changelog ==', '== History ==') })).toMatch(/no non-empty == Changelog == section/);
  });

  it('refuses a changelog with no entry heading', () => {
    expect(failureOf({ readme: README('1.2.3', 'Only prose.') })).toMatch(/has no `= X\.Y\.Z =` entry/);
  });

  it('refuses a Stable tag that differs from the header version', () => {
    expect(failureOf({ readme: README('1.2.2') })).toMatch(
      /version mismatch: section-editor-kit\.php Version: 1\.2\.3, readme Stable tag 1\.2\.2, newest changelog entry 1\.2\.3/,
    );
  });

  it('refuses a newest changelog entry that differs from the header version', () => {
    expect(failureOf({ readme: README('1.2.3', '= 1.2.2 =\n\nStale.') })).toMatch(/newest changelog entry 1\.2\.2/);
  });

  it('refuses a header version that differs from both readme values', () => {
    expect(failureOf({ main: GITHUB_MAIN('1.2.4') })).toMatch(/Version: 1\.2\.4, readme Stable tag 1\.2\.3/);
  });

  it('refuses a manifest the updater would reject (a non-semver version, through the validation port)', () => {
    const main = GITHUB_MAIN('1.2');
    const readme = README('1.2', '= 1.2 =\n\nShort version.');
    expect(failureOf({ main, readme })).toMatch(/fails the updater's validation: bad-version/);
  });

  it('refuses a tested value that is not version-shaped', () => {
    expect(failureOf({ readme: README().replace('Tested up to: 7.1', 'Tested up to: latest') })).toMatch(/validation: bad-tested/);
  });

  it('refuses a file over the updater\'s size cap', () => {
    const big = `${'word '.repeat(MAX_MANIFEST_BYTES / 4)}`;
    const readme = README().replace('Second paragraph.', big);
    expect(failureOf({ readme })).toMatch(/over the updater's 262144-byte limit/);
  });
});

describe('determinism', () => {
  it('two builds of the same artifact are byte-identical', () => {
    const options = artifact();
    const a = buildFromArtifact(options, { lastUpdated: LAST_UPDATED });
    const b = buildFromArtifact(options, { lastUpdated: LAST_UPDATED });
    expect(b.text).toBe(a.text);
    expect(b.sha256).toBe(a.sha256);
  });

  it('last_updated is the injected value, never the clock', () => {
    const options = artifact();
    expect(buildFromArtifact(options, { lastUpdated: '2001-02-03T04:05:06Z' }).manifest.last_updated).toBe('2001-02-03T04:05:06Z');
    expect(buildFromArtifact(options, { lastUpdated: LAST_UPDATED }).manifest.last_updated).toBe(LAST_UPDATED);
  });

  it('the script reads no clock (no Date.now and no argument-less new Date)', () => {
    const source = readFileSync(join(SCRIPT_DIR, 'build-update-json.mjs'), 'utf8');
    expect(source).not.toMatch(/Date\.now\(|new Date\(\)/);
  });

  it('normalizeCommitDate converts any committer offset to the same UTC string', () => {
    expect(normalizeCommitDate('2026-11-26T12:41:22+02:00')).toBe('2026-11-26T10:41:22Z');
    expect(normalizeCommitDate('2026-11-26T10:41:22Z')).toBe('2026-11-26T10:41:22Z');
    expect(normalizeCommitDate('2026-11-25T23:41:22-11:00')).toBe('2026-11-26T10:41:22Z');
    expect(() => normalizeCommitDate('yesterday-ish')).toThrow(UpdateJsonError);
  });
});

describe('the real plugin source (read-only; never build/)', () => {
  it('builds a valid manifest from the committed main file and readme', () => {
    const manifest = buildManifest({
      mainText: readFileSync(join(PLUGIN_DIR, 'section-editor-kit.php'), 'utf8'),
      readmeText: readFileSync(join(PLUGIN_DIR, 'readme.txt'), 'utf8'),
      zipSha256: ZIP_SHA,
      lastUpdated: LAST_UPDATED,
    });
    expect(validateManifest(manifest)).toBeNull();
    expect(manifest.sections.description).toContain('<h4>Classic themes only</h4>');
    expect(manifest.sections.changelog).toMatch(/^<h4>\d+\.\d+\.\d+<\/h4>/);
  });
});

// ---------------------------------------------------------------------------
// Parsers and the markup converter
// ---------------------------------------------------------------------------

describe('headerField', () => {
  it('reads a header field as get_file_data does, trimmed', () => {
    expect(headerField(MAIN(), 'Version')).toBe('1.2.3');
    expect(headerField(MAIN(), 'Requires PHP')).toBe('8.2');
    expect(headerField(MAIN(), 'Requires at least')).toBe('6.7');
  });

  it('is case-insensitive, takes the first match and returns null for absent or empty', () => {
    expect(headerField('/**\n * version: 9.9.9\n * Version: 1.0.0\n */', 'Version')).toBe('9.9.9');
    expect(headerField('/**\n * Version:\n */', 'Version')).toBeNull();
    expect(headerField('/**\n * Plugin Name: X\n */', 'Version')).toBeNull();
  });

  it('does not read past the first 8 KB', () => {
    expect(headerField(`${'x'.repeat(9000)}\n * Version: 1.0.0`, 'Version')).toBeNull();
  });

  it('does not take a longer field name for a shorter one', () => {
    expect(headerField('/**\n * Plugin Version Note: 3\n */', 'Version')).toBeNull();
  });
});

describe('parseReadme and changelogVersions', () => {
  it('splits the header fields from the sections, section names case-insensitively', () => {
    const { fields, sections } = parseReadme(README());
    expect(fields['stable tag']).toBe('1.2.3');
    expect(fields['tested up to']).toBe('7.1');
    expect(Object.keys(sections)).toEqual(['description', 'installation', 'changelog', 'external services']);
    expect(sections.changelog).toMatch(/^= 1\.2\.3 =/);
    expect(sections.changelog).not.toContain('External');
  });

  it('copes with CRLF line endings', () => {
    const { fields, sections } = parseReadme(README().replace(/\n/g, '\r\n'));
    expect(fields['stable tag']).toBe('1.2.3');
    expect(sections.description.startsWith('First paragraph')).toBe(true);
  });

  it('lists entry headings in written order and ignores == section == lines', () => {
    expect(changelogVersions('= 2.0.0 =\n\nx\n\n= 1.0.0 =\n\ny')).toEqual(['2.0.0', '1.0.0']);
    expect(changelogVersions('== Not an entry ==\nprose')).toEqual([]);
  });
});

describe('readmeToHtml (the converter)', () => {
  it('turns a paragraph run into one <p>, its lines joined by a space', () => {
    expect(readmeToHtml('one\ntwo\n\nthree')).toBe('<p>one two</p>\n<p>three</p>');
  });

  it('turns `= heading =` into <h4>', () => {
    expect(readmeToHtml('= Classic themes only =\n\nText.')).toBe('<h4>Classic themes only</h4>\n<p>Text.</p>');
  });

  it('turns a run of `* ` lines into one <ul>, and ends it at a blank line or other text', () => {
    expect(readmeToHtml('* a\n* b\n\n* c')).toBe('<ul><li>a</li><li>b</li></ul>\n<ul><li>c</li></ul>');
    expect(readmeToHtml('* a\nnot an item')).toBe('<ul><li>a</li></ul>\n<p>not an item</p>');
  });

  it('does not start a list on a bare asterisk or a hyphen', () => {
    expect(readmeToHtml('*not a list\n- nor this')).toBe('<p>*not a list - nor this</p>');
  });

  it('converts **bold**, `code` and [text](url) inline', () => {
    expect(inlineToHtml('a **b** `c` [d](https://e.example/f)')).toBe('a <strong>b</strong> <code>c</code> <a href="https://e.example/f">d</a>');
  });

  it('keeps markup inside backticks literal', () => {
    expect(inlineToHtml('`**not bold** [x](https://y)`')).toBe('<code>**not bold** [x](https://y)</code>');
  });

  it('escapes HTML, including inside link URLs, and never emits a raw angle bracket from the source', () => {
    expect(inlineToHtml('<script>alert("x")</script> & more')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; more');
    expect(inlineToHtml('[a](https://x.example/?p=1&q=2)')).toBe('<a href="https://x.example/?p=1&amp;q=2">a</a>');
  });

  it('links only http(s) URLs: a javascript: URL stays text', () => {
    expect(inlineToHtml('[x](javascript:alert(1))')).toBe('[x](javascript:alert(1))');
  });

  it('is deterministic and total: odd input becomes a paragraph, never an error', () => {
    const odd = '==\n= =\n`unclosed\n**half';
    expect(readmeToHtml(odd)).toBe(readmeToHtml(odd));
    expect(() => readmeToHtml('')).not.toThrow();
    expect(readmeToHtml('')).toBe('');
  });
});
