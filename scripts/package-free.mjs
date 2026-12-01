// package:free — free plugin release packager, one source tree, two channels.
//
// Usage: node scripts/package-free.mjs --channel=<github|wporg>
//        npm run package:free -- --channel=<github|wporg>
// The channel is REQUIRED. A missing value, an unknown value, a repeated
// --channel or any other argument is one named `[package-free] FAILED: …` line
// and exit 1, before anything is built (parseChannelArgs).
//
// Produces, from the monorepo (public-source-launch plan decision P4):
//   build/<channel>/section-editor-kit/      the plugin tree for that channel
//   build/<channel>/section-editor-kit.zip   the same tree, zipped with one
//                                            top-level folder `section-editor-kit/`,
//                                            byte-deterministic
// Both outputs are GENERATED (schema-generation-invariant): only this script
// produces them, they are gitignored (`/build/` in the root .gitignore), and
// they are never hand-edited. `check:package -- --channel=<channel>` inspects
// this layout, `make plugin-check` reads build/wporg/section-editor-kit by
// default and `mirror:free` reads build/github/, so the layout is a contract.
// `npm run release:free` builds and checks both channels, github first.
// See .context/praxis/specs/plugin-directory-submission (spec.md § Distribution,
// tasks/pds-3-1) for the packaging contract and
// .context/praxis/specs/public-source-launch (spec.md D8, project-plan.md P4,
// tasks/psl-3-1) for the channels.
//
// The channels (spec D8). Every difference between them is data returned by
// one exported pure function, channelRules(channel), which this packager, the
// checker (scripts/check-package.mjs), psl-3-2's updater inclusion rule and
// psl-4-2's reproducibility gate all read; nothing else branches on a channel
// name. Today:
//   github — inserts CHANNEL_HEADER_LINE (` * Update URI:        https://github.com/
//            worldofth/section-editor-kit`, padded to the value column of the
//            `Requires PHP:` / `Requires at least:` lines it joins) into the
//            STAGED main file's docblock, directly after `Requires at least:`
//            (insertChannelHeader; fail closed unless the first docblock has
//            exactly one `Requires at least:` line and the first 8 KB has no
//            `Update URI:` line). The source main file never carries the line,
//            so the dev sites stay inert to the updater. Keeps includes/Updater/
//            and requires includes/Updater/GitHubUpdater.php (requiredPaths,
//            psl-3-4): a github build without the updater class fails
//            check:package's updater rule.
//   wporg  — no header line, and drops every kept path under includes/Updater/
//            (excludedRelPrefixes) BEFORE staging, so the Composer classmap is
//            built without it. Its main file is byte-equal to the source.
//            Plugin Check judges this build: a foreign `Update URI` is a
//            severity-9 plugin_updater_detected ERROR that blocks a wp.org upload.
// The kept set is filtered after classifyTrackedPaths (which stays
// channel-independent; the checker imports it) and before copyRelFiles
// (filterKeptForChannel). So the wporg ZIP never holds includes/Updater/, and
// the github ZIP differs from it only by that tree, the header and the classmap.
//
// What ships (and why). The artifact is what Plugin Check and the wp.org
// reviewers see, so it holds the plugin's runtime files and nothing else:
//   - Tracked files: `git ls-files -- site/web/app/plugins/section-editor-kit`
//     is the baseline. Every tracked TOP-LEVEL entry (depth 1 under the plugin
//     root) must be named in exactly one of KEEP_TOP_LEVEL / STRIP_TOP_LEVEL.
//     The list check FAILS CLOSED: a top-level entry in neither list throws,
//     naming it, so a new dev directory added to the plugin later stops the
//     release instead of shipping silently (`classifyTrackedPaths`).
//   - Strip names are plugin-ROOT names, not names anywhere: vendor/ legitimately
//     contains `bin/` (vendor/bin/yaml-lint, a Composer proxy FILE for the
//     production symfony/yaml dependency) and a composer.json per package.
//     `.phpunit.result.cache` (pcp-baseline B004), `phpunit.xml.dist` (B005)
//     and `.gitignore` (B044) are Plugin Check findings dispositioned
//     strip:pds-3-1.
//   - Hard-exclude belt (anywhere outside vendor/): `.claude/`, `.context/`,
//     `.frameworks/`, `CLAUDE.md`, `.git*`, `node_modules/`, `.env`, `*.log`,
//     `.phpunit.result.cache`. `git ls-files` should never list these; the belt
//     catches a force-add, and their absence is asserted on the final tree.
//   - dist/: copied from FREE/dist after `npm run build:free` (an additive
//     injection on top of the tracked set — dist/ is gitignored build output,
//     so building it in place is correct). Every `*.map` is stripped (their
//     `sourcesContent` embeds premium source), as are `dist/vite.svg` and
//     `dist/sprites/test-icons.svg` (Vite's copy of public/; nothing reads either
//     at runtime). The trailing `//# sourceMappingURL=…` / `/*# sourceMappingURL=… */`
//     comment line is removed from every staged .js/.css; no other byte changes.
//     `dist/.vite/manifest.json` (AssetLoader) is KEPT: there is deliberately
//     no blanket dot-directory exclusion, because Plugin Check's `hidden_files`
//     regex only matches a path whose FINAL component starts with a dot. (The
//     build no longer emits a `dist/feature-flags.json`: nothing read it at
//     runtime after psl-1-3, and psl-1-5 removed the emit.)
//   - vendor/: a `--no-dev --optimize-autoloader --classmap-authoritative`
//     Composer install run in the free php-cli container (the host has no
//     project Composer) against the staging dir bind-mounted at /package.
//
// The lock-file decision. `composer install` installs from composer.lock, and
// the lock's `section-editor-kit/sek-core` entry carries a relative
// `dist.url` plus `transport-options.symlink: true` — so rewriting only
// composer.json would still symlink sek-core, and a symlink in the ZIP is a
// fatal on activation. In the STAGED copies only (the committed files are never
// touched) this script rewrites composer.json's path repository
// (`url` → /var/www/packages/sek-core, `options.symlink` → false) AND the lock
// entry (`dist.url` → /var/www/packages/sek-core, `transport-options.symlink`
// → false), and passes COMPOSER_MIRROR_PATH_REPOS=1 as a second guard. It
// never runs `composer update`: the locked versions are the contract. The
// "lock file is not up to date" warning (the `repositories` key is part of the
// content hash) is expected and harmless. After the install the staged lock is
// deleted (it names container paths) and the staged composer.json is replaced
// by a GENERATED production-only manifest (see below).
//
// The shipped composer.json (pds-5-2, decision-1: Option 2). Plugin Check's
// `missing_composer_json_file` WARNING fires when vendor/autoload.php ships
// without a root composer.json, so the artifact carries one. It is never the
// committed file (that names a monorepo path repository, require-dev,
// autoload-dev, scripts and minimum-stability: dev). `productionComposerJson`
// projects the committed file onto PRODUCTION_COMPOSER_KEYS (name, description,
// type, license, require, autoload), so reviewers see the real dependency set
// and nothing that only makes sense inside this monorepo. `require` keeps
// `section-editor-kit/sek-core` (it ships as vendor/section-editor-kit/sek-core/;
// vendor/composer/installed.json is the exact installed record). check:package's
// source-parity rule requires the shipped file to be byte-equal to
// `productionComposerJsonText` of the committed file, so the packager and the
// checker share one projection.
//
// Container path (host-vs-container-path-discipline). The staging dir is
// bind-mounted explicitly at /package and a preflight `ls -la /package` must
// list composer.json before the install is trusted. The primary path is
// `docker compose -f docker/free-site/docker-compose.yml run --rm --no-deps -T`
// (the php-cli service already mounts ../../packages at /var/www/packages);
// if the compose `run` itself fails, the pre-sanctioned fallback is
// `docker run --rm --user 1000:1000` with the built free php-cli image (resolved
// at runtime via `docker image ls`) and the same two mounts.
//
// Byte determinism. The same inputs must produce the same ZIP bytes, so
// `writeZip` normalises the metadata of the tree it ZIPS (build/<channel>/
// section-editor-kit/, after the copy — a copy does not preserve staging
// timestamps) to a fixed timestamp with 0755 dirs/executables and 0644 files,
// root directory entry included; passes an explicit byte-sorted entry list (no
// `zip -r`); drops extra attributes (`zip -X`); pins TZ=UTC (DOS timestamps are
// local time); and runs with cwd=build/<channel>/ so every entry starts with
// `section-editor-kit/`. `build:free` is deterministic; vendor/ is too, because
// Composer derives the `ComposerAutoloaderInit<suffix>` class name from the
// lock's content-hash (verified across two runs; if it ever drifts, pin
// `config.autoloader-suffix` in the staged composer.json).
//
// Isolation (fixture-isolation-for-round-trip-tests). Composer runs in a
// `mkdtempSync` staging copy, never in the committed plugin tree; the staging
// dir is removed in a `finally`. A `git status --porcelain` snapshot of every
// tracked release input is taken at start and end. It covers two lists, and
// each list's doc comment says why each entry is an input:
//   - SOURCE_STATUS_PATHS: the plugin, packages/, the packager itself, and
//     everything `npm run build:free` reads: src/, public/, build-profiles/,
//     vite-plugins/, vite.config.ts, the three tsconfig*.json files,
//     package.json, package-lock.json, and the root .gitignore and .ignore,
//     which filter Tailwind's `@source` walk;
//   - DISCOVERABLE_CONFIG_PATHSPECS: the globs vite.config.*, postcss.config.*
//     and .postcssrc*, for root config files the build would discover if one
//     appeared (a pathspec need not exist).
// Any difference between the two snapshots throws with both, and a non-empty
// START snapshot prints a loud warning that the package was built from
// uncommitted source (an uncommitted src/ edit yields a dist/ that matches no
// commit, and check:package's freshness rule cannot see it, because it
// rebuilds from the same dirty tree). The snapshot only sees what the build
// reads, so the build's reads are pinned: Tailwind scans only the explicit
// `@source` list in src/index.css (automatic detection is off, pds-998-1), and
// Vite reads no `.env*` file in a build (`envDir: false` in vite.config.ts).
// `VITE_*` variables in the process environment still reach a build, and no
// git snapshot can see them, so packageFree() refuses to run while any is set
// (viteEnvKeys), before it builds anything.
//
// Errors. Every deliberate failure is a PackageFreeError, whose message names
// the problem and the remedy; the entry point prints just that message. Any
// other error (a bug) is printed whole, stack included.
//
// Shared with the Pro scripts (go-live plan decision P3; read from their import
// blocks at psl-3-1, which are authoritative):
//   scripts/package-pro.mjs imports assertVendor, checkClassmap, copyRelFiles,
//     countByTopLevel, DISCOVERABLE_CONFIG_PATHSPECS, git, isHardExcluded,
//     isStrippedDistPath, lintPhp, listFilesSorted, MAX_BUFFER,
//     PackageFreeError, productionComposerJsonText, readAutoloaderSuffix,
//     resolveContainerRunner, SOURCE_MAP_COMMENT_LINE, viteEnvKeys and writeZip;
//   scripts/pro-test-build.mjs imports writeZip;
//   scripts/check-package-pro.mjs imports declaredSymbols,
//     PRODUCTION_COMPOSER_KEYS, productionComposerJsonText and viteEnvKeys.
// assertVendor and checkClassmap carry OPTIONAL trailing parameters whose
// defaults reproduce the free behaviour. psl-3-1's channel work left every one
// of these exports with its signature and with its behaviour for every argument
// set a Pro script passes (writeZip's defaults are the one change, below);
// Pro is proven unchanged
// by its byte-identical `npm run release:pro` ZIP sha256 before and after
// (P0 == P1). writeZip's Pro callers pass all three arguments; the free call
// site now passes its channel paths explicitly too, and parentDir and outZip
// have NO default (a call without them throws a named PackageFreeError),
// because any default would be a silent channel choice and the pre-channel
// default pointed at the removed build/section-editor-kit.zip.

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, posix, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import os from 'node:os'

// Subprocess discipline (non-negotiable, subprocess-injection-via-args-array):
//   1. execFile only — never exec, never execSync, never spawn({shell:true}).
//   2. Args are always an explicit array — every path (repo root, staging dir,
//      bind-mount spec, zip entry) is a separate array element, never
//      concatenated into a command string, so there is no quoting/injection
//      surface.
//   3. No shell — `shell: true` never appears in this file; even the
//      in-container `find … -exec php -l {} ;` lint pass is an args array.
//   4. No Sync variants — every call is the promisified execFileAsync, with
//      maxBuffer bumped to 32 MB (`git ls-files`, the Vite build and Composer
//      are chatty).
// Applied uniformly to every call site (git, npm, docker, find, zip) — never
// partially. No zip npm dependency exists in this project, so the archive step
// shells out to the system `zip` binary through the same discipline.
const execFileAsync = promisify(execFile)
export const MAX_BUFFER = 32 * 1024 * 1024

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, '..')
const PLUGIN_SLUG = 'section-editor-kit'
const PLUGIN_REL = `site/web/app/plugins/${PLUGIN_SLUG}`
const PLUGIN_DIR = join(REPO_ROOT, PLUGIN_REL)
const PLUGIN_DIST = join(PLUGIN_DIR, 'dist')
const PACKAGES_DIR = join(REPO_ROOT, 'packages')
const COMPOSE_FILE = join(REPO_ROOT, 'docker/free-site/docker-compose.yml')
const BUILD_DIR = join(REPO_ROOT, 'build')

const CONTAINER_PACKAGE_DIR = '/package'
const CONTAINER_SEK_CORE = '/var/www/packages/sek-core'
const SEK_CORE_PACKAGE = 'section-editor-kit/sek-core'
// The compose php-cli service runs as 1000:1000; the docker-run fallback mirrors it.
const FALLBACK_CONTAINER_USER = '1000:1000'
const FALLBACK_IMAGE_REFERENCE = 'sek-free-php-cli'

const LOG = '[package-free]'

/**
 * A deliberate, named packaging failure. The entry point prints only its
 * message (prefixed with `[package-free] FAILED:`), never a stack trace.
 */
export class PackageFreeError extends Error {
  constructor(message) {
    super(message)
    this.name = 'PackageFreeError'
  }
}

// ---------------------------------------------------------------------------
// Channels (public-source-launch spec D8, plan decision P4)
// ---------------------------------------------------------------------------

/** The accepted channel names, in release order (release:free builds github first). */
export const CHANNELS = Object.freeze(['github', 'wporg'])

/** The plugin's main file, relative to the plugin root (the file the header line goes into). */
export const PLUGIN_MAIN_FILE = `${PLUGIN_SLUG}.php`

/**
 * The exact line the github channel inserts into the main file's docblock.
 * One leading space and `* ` match the docblock; the value starts at the same
 * column as the `Requires PHP:      8.2` and `Requires at least: 6.7` lines it
 * sits beside (" * " + 19 characters of field and padding).
 */
export const CHANNEL_HEADER_LINE = ' * Update URI:        https://github.com/worldofth/section-editor-kit'

/** The header field the github line follows. */
const CHANNEL_HEADER_AFTER = 'Requires at least:'

/** Plugin-root-relative prefix of the GitHub updater directory (psl-3-3 creates it). */
const UPDATER_DIR_PREFIX = 'includes/Updater/'

/**
 * The single source of every difference between the two channels, as data.
 * Pure; returns a frozen object; throws a PackageFreeError naming the accepted
 * values for anything else.
 *   excludedRelPrefixes   plugin-root-relative prefixes dropped from the kept
 *                         set before staging (and forbidden in the artifact)
 *   headerLine            the exact line inserted into the main file, or null
 *   headerAfter           the header field that line follows, or null
 *   requiredPaths         artifact-relative paths that must exist as regular files
 *   forbidUpdaterPatterns whether check:package's updater rule scans every PHP
 *                         file for Plugin Check's updater patterns
 *
 * @param {string} channel
 */
export function channelRules(channel) {
  if (channel === 'github') {
    return Object.freeze({
      channel: 'github',
      excludedRelPrefixes: Object.freeze([]),
      headerLine: CHANNEL_HEADER_LINE,
      headerAfter: CHANNEL_HEADER_AFTER,
      // The github build exists to carry the updater (psl-3-3 created the
      // class, psl-3-4 made it required): a missing required path fails
      // check:package's updater rule (and assertFinalTree), so a github build
      // without the class can never pass the release gate.
      requiredPaths: Object.freeze(['includes/Updater/GitHubUpdater.php']),
      forbidUpdaterPatterns: false,
    })
  }
  if (channel === 'wporg') {
    return Object.freeze({
      channel: 'wporg',
      excludedRelPrefixes: Object.freeze([UPDATER_DIR_PREFIX]),
      headerLine: null,
      headerAfter: null,
      requiredPaths: Object.freeze([]),
      forbidUpdaterPatterns: true,
    })
  }
  throw new PackageFreeError(
    `unknown channel ${JSON.stringify(channel)}: expected one of ${CHANNELS.join(', ')} (--channel=<${CHANNELS.join('|')}>)`,
  )
}

/**
 * Pulls the one `--channel=<value>` argument out of an argv list. Throws a
 * PackageFreeError when it is missing, has no value, names an unknown channel
 * or is repeated. Returns the channel and the remaining arguments, in order.
 * Shared with check-package.mjs, so both scripts refuse the same inputs.
 *
 * @param {string[]} argv
 * @returns {{ channel: string, rest: string[] }}
 */
export function splitChannelArg(argv) {
  const usage = `--channel=<${CHANNELS.join('|')}>`
  const values = []
  const rest = []
  for (const arg of argv) {
    if (arg === '--channel') {
      throw new PackageFreeError(`--channel needs a value: pass ${usage} (one argument, with "=")`)
    }
    if (arg.startsWith('--channel=')) values.push(arg.slice('--channel='.length))
    else rest.push(arg)
  }
  if (values.length === 0) throw new PackageFreeError(`no channel given: pass ${usage}`)
  if (values.length > 1) {
    throw new PackageFreeError(`--channel given ${values.length} times (${values.join(', ')}): pass exactly one ${usage}`)
  }
  channelRules(values[0]) // throws, naming the accepted values, for an unknown channel
  return { channel: values[0], rest }
}

/**
 * package-free.mjs's whole argument contract: exactly one `--channel=<value>`
 * and nothing else. Pure; throws a PackageFreeError for every refusal.
 *
 * @param {string[]} argv
 */
export function parseChannelArgs(argv) {
  const { channel, rest } = splitChannelArg(argv)
  if (rest.length > 0) {
    throw new PackageFreeError(
      `unexpected argument${rest.length === 1 ? '' : 's'}: ${rest.join(' ')} (the only argument is --channel=<${CHANNELS.join('|')}>)`,
    )
  }
  return channel
}

/**
 * The channel's output layout (plan decision P4): the directory writeZip runs
 * in, the plugin tree inside it and the ZIP beside the tree.
 *
 * @param {string} channel
 */
export function channelOutputs(channel) {
  channelRules(channel)
  const dir = join(BUILD_DIR, channel)
  return Object.freeze({ dir, tree: join(dir, PLUGIN_SLUG), zip: join(dir, `${PLUGIN_SLUG}.zip`) })
}

/**
 * Splits the channel-independent kept set into what the channel stages and
 * what it drops (any path under one of rules.excludedRelPrefixes). Pure.
 *
 * @param {string[]} keptRelPaths
 * @param {{ excludedRelPrefixes: readonly string[] }} rules
 */
export function filterKeptForChannel(keptRelPaths, rules) {
  const kept = []
  const excluded = []
  for (const rel of keptRelPaths) {
    if (rules.excludedRelPrefixes.some((prefix) => rel.startsWith(prefix))) excluded.push(rel)
    else kept.push(rel)
  }
  return { kept, excluded }
}

// WordPress's get_file_data() header regex for the `Update URI` field
// (wp-includes/functions.php: `^(?:[ \t]*<\?(?:php)?)?[ \t\/*#@]*<field>:(.*)$`,
// flags mi), applied to the first 8 KB with "\r" folded to "\n", as WordPress
// reads it. Plugin Check reads the header through get_plugin_data(), so this is
// the line it would see.
const UPDATE_URI_LINE_RE = /^(?:[ \t]*<\?(?:php)?)?[ \t/*#@]*Update URI:(.*)$/gim
const HEADER_READ_BYTES = 8192

/**
 * Every `Update URI:` header line WordPress would read in a main file's text
 * (the first 8 KB, case-insensitive), as the full lines. Pure.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function updateUriHeaderLines(text) {
  const head = Buffer.from(text, 'utf8').subarray(0, HEADER_READ_BYTES).toString('utf8').replace(/\r/g, '\n')
  return [...head.matchAll(UPDATE_URI_LINE_RE)].map((m) => m[0])
}

/**
 * The channel's main-file transform, shared by the packager (which applies it
 * to the staged copy) and check:package's source-parity rule (which computes
 * the expected bytes with it). With rules.headerLine null the text is returned
 * unchanged. Otherwise rules.headerLine is inserted on its own line directly
 * after the one `headerAfter` line of the first docblock, with that line's own
 * line ending; no other byte changes. Fails closed (PackageFreeError) unless
 * the first docblock holds exactly one `headerAfter` line and the text has no
 * `Update URI:` header line yet.
 *
 * @param {string} text
 * @param {{ headerLine: string | null, headerAfter: string | null }} rules
 */
export function insertChannelHeader(text, rules) {
  if (rules.headerLine === null) return text
  const open = text.indexOf('/**')
  const close = open === -1 ? -1 : text.indexOf('*/', open + 3)
  if (open === -1 || close === -1) {
    throw new PackageFreeError(`${PLUGIN_MAIN_FILE}: no /** … */ header docblock to insert the channel header line into`)
  }
  const existing = updateUriHeaderLines(text)
  if (existing.length > 0) {
    throw new PackageFreeError(
      `${PLUGIN_MAIN_FILE} already carries an Update URI header line (${existing.map((l) => JSON.stringify(l.trim())).join(', ')}); ` +
        'the source main file must not carry one: only the github build inserts it',
    )
  }
  const afterRe = new RegExp(`^[ \\t/*#@]*${rules.headerAfter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*$`, 'gim')
  const docblock = text.slice(open, close)
  const anchors = [...docblock.matchAll(afterRe)]
  if (anchors.length !== 1) {
    throw new PackageFreeError(
      `${PLUGIN_MAIN_FILE}: expected exactly one "${rules.headerAfter}" line in the header docblock, found ${anchors.length}`,
    )
  }
  // "$" (flag m) stops before "\n" or "\r", so the anchor line's own ending
  // starts at lineEnd: "\r\n" or "\n". The new line reuses it.
  const lineEnd = open + anchors[0].index + anchors[0][0].length
  const eol = text.startsWith('\r\n', lineEnd) ? '\r\n' : text[lineEnd] === '\n' ? '\n' : null
  if (eol === null) {
    throw new PackageFreeError(`${PLUGIN_MAIN_FILE}: the "${rules.headerAfter}" line has no "\\n" or "\\r\\n" line ending`)
  }
  const insertAt = lineEnd + eol.length
  return `${text.slice(0, insertAt)}${rules.headerLine}${eol}${text.slice(insertAt)}`
}

/**
 * Repo-relative paths whose uncommitted state the start/end status snapshot
 * covers: every TRACKED input of the ZIP (pds-998-1 enumerated them from what
 * the toolchain actually reads; lesson build-input-set-is-what-the-toolchain-reads).
 *   - PLUGIN_REL: the copied plugin files, and composer.json/composer.lock,
 *     which drive the vendor/ install.
 *   - packages: sek-core, mirrored into vendor/section-editor-kit/sek-core.
 *   - scripts/package-free.mjs: this packager decides what ships and how the
 *     ZIP is normalised.
 *   - src: the bundle's entries and module graph (rollupOptions.input) and
 *     Tailwind's only class source (`@source "../src"` in src/index.css).
 *   - public: Vite's publicDir, copied into dist/.
 *   - build-profiles: free.yaml, the one profile, is read by the feature-flags
 *     plugin (its default; SEK_BUILD_PROFILE overrides it).
 *   - vite-plugins: the feature-flags plugin and the shared Vite settings
 *     (shared-config.ts), imported by vite.config.ts.
 *   - vite.config.ts: the build configuration.
 *   - tsconfig.json, tsconfig.app.json: Vite's esbuild transform reads them
 *     through tsconfck (the root solution file resolves to tsconfig.app.json
 *     for src/; target, jsx, useDefineForClassFields and verbatimModuleSyntax
 *     change the emitted JS), and `tsc -b` reads them on every build.
 *   - tsconfig.node.json: `tsc -b` reads it on every build; its noEmit is what
 *     keeps tsc from writing a vite.config.js, which Vite would load before
 *     vite.config.ts.
 *   - package.json: the build:free/build scripts and the dependency ranges.
 *   - package-lock.json: stands in for node_modules (tailwindcss,
 *     tw-animate-css, shadcn's tailwind.css, Vite, React and the rest).
 *   - .gitignore, .ignore (the repo-root files): Tailwind's scanner applies
 *     them to the `@source "../src"` walk, so a file under src/ that either
 *     one ignores is not a class source (pds-998-review M1, a three-build
 *     probe). An uncommitted edit to either one can change the shipped CSS.
 * Every entry here exists, and the test locks that, so a renamed input cannot
 * leave a stale path behind. Config files the toolchain would DISCOVER if they
 * appeared are watched separately, by DISCOVERABLE_CONFIG_PATHSPECS.
 * Gitignored inputs cannot be watched by git status: `.env*` files are kept
 * out of builds by `envDir: false` (vite.config.ts), and `VITE_*` process
 * environment variables are refused by viteEnvKeys() before the build. The
 * one accepted residual is a gitignored file under a watched path that tracked
 * code imports (none exists; pds-998-review).
 */
export const SOURCE_STATUS_PATHS = Object.freeze([
  PLUGIN_REL,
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
])

/**
 * Git pathspec globs, added to the same status snapshot, for root config files
 * the build would DISCOVER and read if one appeared. A pathspec need not match
 * an existing file, and `git status` reports a new untracked file that matches
 * one, so a stray config is seen before it is committed (pds-998-review L1).
 *   - vite.config.*: Vite 7 loads the first of vite.config.js, .mjs, .ts, .cjs,
 *     .mts and .cts (DEFAULT_CONFIG_FILES), so a new vite.config.js would
 *     replace vite.config.ts as the build configuration. The glob also matches
 *     vite.config.ts, which SOURCE_STATUS_PATHS names as the existing file.
 *   - postcss.config.*, .postcssrc*: Vite's css plugin searches the root for a
 *     PostCSS config (postcss-load-config: .postcssrc, .postcssrc.json/.yaml/
 *     .yml/.js/.cjs/.mjs/.ts/.cts/.mts and postcss.config.js/.cjs/.mjs/.ts/
 *     .cts/.mts; package.json's postcss key is covered by package.json).
 */
export const DISCOVERABLE_CONFIG_PATHSPECS = Object.freeze(['vite.config.*', 'postcss.config.*', '.postcssrc*'])

/**
 * The `VITE_`-prefixed keys of an environment object, sorted (never the
 * values). Vite's loadEnv copies every `VITE_*` process environment variable
 * into import.meta.env whatever envDir is, so a value set in the shell would
 * ship in the bundle (src/contexts/HistoryContext.tsx reads VITE_HISTORY_LIMIT
 * and VITE_COALESCE_WINDOW_MS at build time) while no git snapshot can see it.
 * packageFree() refuses to build while this is non-empty, and check:package
 * reports could-not-run (exit 2) instead of rebuilding for its freshness rule.
 */
export function viteEnvKeys(env) {
  return Object.keys(env)
    .filter((key) => key.startsWith('VITE_'))
    .sort()
}

/** Tracked top-level entries that ship. */
export const KEEP_TOP_LEVEL = Object.freeze([
  'section-editor-kit.php',
  'readme.txt',
  'LICENSE', // GPL-2.0 text; GitHub's licence detection reads it from the repo root
  'includes',
  'assets', // incl. assets/fonts/, read at runtime by both plugins
  'configs',
  'schemas',
  'languages',
  'demo-content', // fixtures + images read by DemoImporter / DemoDescriptor
  'starter', // copied into themes at runtime by StarterInstaller
])

/**
 * Plugin-root entries that are never copied from the tracked tree.
 * composer.json / composer.lock are staged separately for the Composer step;
 * the lock is deleted after it, and composer.json is replaced by the generated
 * production manifest (GENERATED_TOP_LEVEL), never the committed file.
 */
export const STRIP_TOP_LEVEL = Object.freeze([
  'tests',
  'bin',
  'cli',
  'docs',
  'phpunit.xml.dist', // pcp-baseline B005 (application_detected)
  '.gitignore', // pcp-baseline B044 (hidden_files)
  '.phpunit.result.cache', // pcp-baseline B004 (hidden_files; untracked, belt only)
  'composer.json',
  'composer.lock',
])

/**
 * Plugin-root files the packager GENERATES into the artifact (exempt from the
 * strip-list leak check, which instead asserts their exact content).
 */
export const GENERATED_TOP_LEVEL = Object.freeze(['composer.json'])

/**
 * Top-level keys of the committed composer.json that the shipped manifest
 * keeps, in this order. Everything else (repositories, require-dev,
 * autoload-dev, scripts, minimum-stability, prefer-stable, config, …) is
 * monorepo- or development-only and is dropped.
 */
export const PRODUCTION_COMPOSER_KEYS = Object.freeze(['name', 'description', 'type', 'license', 'require', 'autoload'])

/**
 * Pure projection of a parsed composer.json onto PRODUCTION_COMPOSER_KEYS,
 * in that key order. Throws when `require` or `autoload` is missing, because a
 * manifest without them would misdescribe the shipped vendor/ and autoloader.
 *
 * @param {Record<string, unknown>} source
 * @returns {Record<string, unknown>}
 */
export function productionComposerJson(source) {
  for (const key of ['require', 'autoload']) {
    if (!source || typeof source[key] !== 'object' || source[key] === null) {
      throw new PackageFreeError(`composer.json has no "${key}" object to project into the shipped manifest`)
    }
  }
  /** @type {Record<string, unknown>} */
  const out = {}
  for (const key of PRODUCTION_COMPOSER_KEYS) {
    if (key in source) out[key] = source[key]
  }
  return out
}

/**
 * The exact bytes of the shipped composer.json for the committed file's text:
 * the production projection, 4-space indented, trailing newline.
 *
 * @param {string} sourceText
 */
export function productionComposerJsonText(sourceText) {
  return `${JSON.stringify(productionComposerJson(JSON.parse(sourceText)), null, 4)}\n`
}

// Hard-exclude belt, applied to every path component outside vendor/.
const HARD_EXCLUDE_DIR_NAMES = new Set(['.claude', '.context', '.frameworks', 'node_modules'])
const HARD_EXCLUDE_NAME_PATTERNS = [
  /^\.git/, // .git, .gitignore, .gitattributes, .github, .gitkeep …
  /^CLAUDE\.md$/,
  /^\.env$/,
  /\.log$/,
  /^\.phpunit\.result\.cache$/,
]

/**
 * dist/ entries (relative to dist/) that never ship. Exported so check:package
 * reuses this one list (its freshness rule fails when one reappears in the
 * artifact) instead of keeping a copy.
 */
export function isStrippedDistPath(rel) {
  return rel.endsWith('.map') || rel === 'vite.svg' || rel === 'sprites/test-icons.svg'
}

// Removes one whole trailing source-map comment line (and its own newline);
// every other byte of the file is left alone.
export const SOURCE_MAP_COMMENT_LINE =
  /^(?:\/\/# sourceMappingURL=[^\n]*|\/\*# sourceMappingURL=[^\n]*?\*\/)[ \t]*(?:\r?\n|$)/gm

export function isHardExcluded(relPath) {
  return relPath
    .split('/')
    .some((part) => HARD_EXCLUDE_DIR_NAMES.has(part) || HARD_EXCLUDE_NAME_PATTERNS.some((re) => re.test(part)))
}

export function countByTopLevel(relPaths) {
  const counts = {}
  for (const rel of relPaths) {
    const top = rel.split('/')[0]
    counts[top] = (counts[top] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
}

/**
 * Splits the tracked plugin paths (relative to the plugin root) into kept,
 * stripped and hard-excluded sets. FAILS CLOSED: throws, naming every entry,
 * when a tracked top-level entry is in neither KEEP_TOP_LEVEL nor
 * STRIP_TOP_LEVEL.
 *
 * @param {string[]} relPaths
 */
export function classifyTrackedPaths(relPaths) {
  const keep = new Set(KEEP_TOP_LEVEL)
  const strip = new Set(STRIP_TOP_LEVEL)
  const kept = []
  const stripped = []
  const hardExcluded = []
  const unknown = new Set()
  for (const rel of relPaths) {
    const top = rel.split('/')[0]
    if (strip.has(top)) stripped.push(rel)
    else if (isHardExcluded(rel)) hardExcluded.push(rel)
    else if (keep.has(top)) kept.push(rel)
    else unknown.add(top)
  }
  if (unknown.size > 0) {
    throw new PackageFreeError(
      `tracked top-level plugin entr${unknown.size === 1 ? 'y' : 'ies'} in neither the keep nor the strip list: ` +
        `${[...unknown].sort().join(', ')}. Add each to KEEP_TOP_LEVEL or STRIP_TOP_LEVEL in scripts/package-free.mjs ` +
        'deliberately; the package is not built until every tracked entry is classified.',
    )
  }
  return { kept, stripped, hardExcluded }
}

export async function git(args) {
  const { stdout } = await execFileAsync('git', ['-C', REPO_ROOT, ...args], { maxBuffer: MAX_BUFFER })
  return stdout
}

async function sourceStatusSnapshot() {
  return git(['status', '--porcelain', '--', ...SOURCE_STATUS_PATHS, ...DISCOVERABLE_CONFIG_PATHSPECS])
}

async function trackedPluginPaths() {
  const stdout = await git(['ls-files', '--', PLUGIN_REL])
  return stdout
    .split('\n')
    .filter(Boolean)
    .map((repoRel) => posix.relative(PLUGIN_REL, repoRel))
}

/** Every file under `dir`, relative to it (posix separators), byte-sorted. */
export function listFilesSorted(dir) {
  const out = []
  const walk = (absDir, relDir) => {
    for (const entry of readdirSync(absDir, { withFileTypes: true })) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name
      if (entry.isDirectory()) walk(join(absDir, entry.name), rel)
      else out.push(rel)
    }
  }
  walk(dir, '')
  return out.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
}

export function copyRelFiles(fromDir, toDir, relPaths) {
  for (const rel of relPaths) {
    const dest = join(toDir, rel)
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(join(fromDir, rel), dest)
  }
}

/** Staged composer.json + composer.lock, rewritten to copy sek-core as real files. */
function stageComposerFiles(stagePlugin) {
  const composerJson = JSON.parse(readFileSync(join(PLUGIN_DIR, 'composer.json'), 'utf8'))
  const pathRepos = (composerJson.repositories ?? []).filter((repo) => repo.type === 'path')
  if (pathRepos.length !== 1) {
    throw new PackageFreeError(`expected exactly one path repository in composer.json, found ${pathRepos.length}`)
  }
  pathRepos[0].url = CONTAINER_SEK_CORE
  pathRepos[0].options = { ...(pathRepos[0].options ?? {}), symlink: false }
  writeFileSync(join(stagePlugin, 'composer.json'), `${JSON.stringify(composerJson, null, 4)}\n`)

  const lock = JSON.parse(readFileSync(join(PLUGIN_DIR, 'composer.lock'), 'utf8'))
  const sekCore = (lock.packages ?? []).find((pkg) => pkg.name === SEK_CORE_PACKAGE)
  if (!sekCore || !sekCore.dist) {
    throw new PackageFreeError(`composer.lock has no ${SEK_CORE_PACKAGE} entry with a dist block`)
  }
  sekCore.dist.url = CONTAINER_SEK_CORE
  sekCore['transport-options'] = { ...(sekCore['transport-options'] ?? {}), symlink: false }
  writeFileSync(join(stagePlugin, 'composer.lock'), `${JSON.stringify(lock, null, 4)}\n`)

  return {
    prodPackageNames: (lock.packages ?? []).map((pkg) => pkg.name),
    devPackageNames: (lock['packages-dev'] ?? []).map((pkg) => pkg.name),
  }
}

/**
 * Container runner for the staging dir. Tries `docker compose run` first; if
 * the compose run itself fails, falls back to `docker run` with the built free
 * php-cli image (pre-approved). Either way a preflight `ls -la /package` must
 * list composer.json, proving the bind mount resolves inside the container.
 */
export async function resolveContainerRunner(stagePlugin) {
  const mount = `${stagePlugin}:${CONTAINER_PACKAGE_DIR}`
  const envFlags = (env) => Object.entries(env).flatMap(([key, value]) => ['-e', `${key}=${value}`])

  const compose = {
    mode: 'docker compose run',
    run: (args, env = {}) =>
      execFileAsync(
        'docker',
        ['compose', '-f', COMPOSE_FILE, 'run', '--rm', '--no-deps', '-T', ...envFlags(env), '-v', mount, 'php-cli', ...args],
        { cwd: REPO_ROOT, maxBuffer: MAX_BUFFER },
      ),
  }

  const preflight = async (runner) => {
    const { stdout } = await runner.run(['ls', '-la', CONTAINER_PACKAGE_DIR])
    if (!/\scomposer\.json$/m.test(stdout)) {
      throw new PackageFreeError(
        `bind mount ${mount} is not visible inside the container (${runner.mode}): ` +
          `\`ls -la ${CONTAINER_PACKAGE_DIR}\` did not list composer.json. Output:\n${stdout}`,
      )
    }
    return stdout
  }

  let composeError
  try {
    const listing = await preflight(compose)
    return { runner: compose, listing }
  } catch (err) {
    if (err instanceof PackageFreeError) throw err
    composeError = err
  }

  console.warn(
    `${LOG} docker compose run failed; using the pre-approved docker run fallback.\n` +
      `  compose error: ${String(composeError.stderr || composeError.message).trim()}`,
  )
  // If the daemon is down, compose run AND this listing both fail: name that
  // instead of surfacing execFile's raw error object.
  const images = await execFileAsync(
    'docker',
    ['image', 'ls', '--filter', `reference=${FALLBACK_IMAGE_REFERENCE}`, '--format', '{{.Repository}}:{{.Tag}}'],
    { maxBuffer: MAX_BUFFER },
  ).then(
    ({ stdout }) => stdout,
    (err) => {
      throw new PackageFreeError(
        'Docker is not reachable (docker compose run and docker image ls both failed): ' +
          `${String(err.stderr || err.message).trim()}. Start Docker, then run \`make up SITE=free\`.`,
      )
    },
  )
  const image = images.split('\n').filter(Boolean)[0]
  if (!image) {
    throw new PackageFreeError(
      `docker compose run failed and no ${FALLBACK_IMAGE_REFERENCE} image exists for the docker run fallback ` +
        `(build it with \`make up SITE=free\`). Compose error: ${composeError.message}`,
    )
  }
  const fallback = {
    mode: `docker run (${image})`,
    run: (args, env = {}) =>
      execFileAsync(
        'docker',
        [
          'run',
          '--rm',
          '--user',
          FALLBACK_CONTAINER_USER,
          ...envFlags(env),
          '-v',
          mount,
          '-v',
          `${PACKAGES_DIR}:/var/www/packages`,
          image,
          ...args,
        ],
        { cwd: REPO_ROOT, maxBuffer: MAX_BUFFER },
      ),
  }
  const listing = await preflight(fallback)
  return { runner: fallback, listing }
}

export function readAutoloaderSuffix(stagePlugin) {
  const real = readFileSync(join(stagePlugin, 'vendor/composer/autoload_real.php'), 'utf8')
  const match = real.match(/class ComposerAutoloaderInit(\w+)/)
  if (!match) throw new PackageFreeError(`could not read the ComposerAutoloaderInit suffix from autoload_real.php`)
  const staticFile = readFileSync(join(stagePlugin, 'vendor/composer/autoload_static.php'), 'utf8')
  if (!staticFile.includes(`ComposerStaticInit${match[1]}`)) {
    throw new PackageFreeError(`autoload_static.php does not carry the autoload_real.php suffix ${match[1]}`)
  }
  return match[1]
}

export async function assertVendor(
  stagePlugin,
  stagingRoot,
  { prodPackageNames, devPackageNames },
  // package-pro.mjs passes { sekCoreSrcRel: null }: Pro vendors no sek-core, so that one check is skipped.
  { sekCoreSrcRel = 'vendor/section-editor-kit/sek-core/src' } = {},
) {
  const { stdout: links } = await execFileAsync('find', [stagingRoot, '-type', 'l'], { maxBuffer: MAX_BUFFER })
  if (links.trim() !== '') throw new PackageFreeError(`symlinks in the staged package:\n${links}`)

  if (sekCoreSrcRel !== null) {
    const sekCoreSrc = join(stagePlugin, sekCoreSrcRel)
    if (!existsSync(sekCoreSrc) || lstatSync(sekCoreSrc).isSymbolicLink() || !lstatSync(sekCoreSrc).isDirectory()) {
      throw new PackageFreeError(`${sekCoreSrcRel} is not a real directory`)
    }
  }

  const installed = JSON.parse(readFileSync(join(stagePlugin, 'vendor/composer/installed.json'), 'utf8'))
  const installedNames = (installed.packages ?? []).map((pkg) => pkg.name)
  const devLeaks = installedNames.filter((name) => devPackageNames.includes(name))
  if (devLeaks.length > 0 || installed.dev !== false) {
    throw new PackageFreeError(
      `vendor/composer/installed.json carries dev packages (dev=${installed.dev}): ${devLeaks.join(', ')}`,
    )
  }
  const missing = prodPackageNames.filter((name) => !installedNames.includes(name))
  if (missing.length > 0) throw new PackageFreeError(`locked production packages missing from vendor/: ${missing.join(', ')}`)
  return { installedNames }
}

/** Declared classes/interfaces/traits/enums under `dirRel` (relative to stagePlugin). */
export function declaredSymbols(stagePlugin, dirRel) {
  const symbols = []
  for (const rel of listFilesSorted(join(stagePlugin, dirRel)).filter((f) => f.endsWith('.php'))) {
    const fileRel = `${dirRel}/${rel}`
    const source = readFileSync(join(stagePlugin, fileRel), 'utf8')
    const ns = source.match(/^\s*namespace\s+([\w\\]+)\s*;/m)?.[1] ?? ''
    const decl = /^\s*(?:(?:final|abstract|readonly)\s+)*(?:class|interface|trait|enum)\s+(\w+)/gm
    for (const match of source.matchAll(decl)) {
      symbols.push({ fqcn: ns ? `${ns}\\${match[1]}` : match[1], fileRel })
    }
  }
  return symbols
}

/**
 * Non-loading classmap smoke check (every includes/ file exits without ABSPATH,
 * so class_exists() outside WordPress is not a valid test): every class
 * declared under includes/ and vendor/section-editor-kit/sek-core/src/ must be
 * an autoload_classmap.php key whose path is that declaring file in the staged
 * tree. The map is printed as JSON by `php -r` in the container — requiring
 * autoload_classmap.php returns the array without loading any class file.
 */
export async function checkClassmap(
  runner,
  stagePlugin,
  // package-pro.mjs passes ['includes']: Pro's Freemius SDK loads through its Composer `files` autoload, not the classmap.
  symbolDirs = ['includes', 'vendor/section-editor-kit/sek-core/src'],
) {
  const { stdout } = await runner.run([
    'php',
    '-r',
    `echo json_encode(require '${CONTAINER_PACKAGE_DIR}/vendor/composer/autoload_classmap.php', JSON_UNESCAPED_SLASHES);`,
  ])
  const classmap = JSON.parse(stdout.slice(stdout.indexOf('{')))
  const symbols = symbolDirs.flatMap((dir) => declaredSymbols(stagePlugin, dir))
  const failures = []
  for (const { fqcn, fileRel } of symbols) {
    const containerPath = classmap[fqcn]
    if (!containerPath) {
      failures.push(`${fqcn} (${fileRel}): not in classmap`)
      continue
    }
    const normalised = posix.normalize(containerPath)
    const stagedRel = posix.relative(CONTAINER_PACKAGE_DIR, normalised)
    if (stagedRel.startsWith('..') || stagedRel !== fileRel || !existsSync(join(stagePlugin, stagedRel))) {
      failures.push(`${fqcn}: classmap path ${containerPath} is not the staged ${fileRel}`)
    }
  }
  if (failures.length > 0) throw new PackageFreeError(`classmap smoke check failed:\n  ${failures.join('\n  ')}`)
  return { symbolCount: symbols.length, classmapSize: Object.keys(classmap).length }
}

/**
 * `php -l` over every staged .php file outside vendor/, in ONE container run.
 * find's exit code does not reflect php -l failures (the `;` form exits 0 even
 * when a lint fails), so stdout is parsed: the clean-file count must equal the
 * enumerated file count, and any parse-error line throws.
 */
export async function lintPhp(runner, stagePlugin) {
  const expected = listFilesSorted(stagePlugin).filter((f) => f.endsWith('.php') && !f.startsWith('vendor/')).length
  const { stdout, stderr } = await runner.run([
    'find',
    CONTAINER_PACKAGE_DIR,
    '-path',
    `${CONTAINER_PACKAGE_DIR}/vendor`,
    '-prune',
    '-o',
    '-name',
    '*.php',
    '-exec',
    'php',
    '-l',
    '{}',
    ';',
  ])
  const output = `${stdout}\n${stderr}`
  const clean = (stdout.match(/^No syntax errors detected in /gm) ?? []).length
  if (/Errors parsing|Parse error/.test(output) || clean !== expected) {
    throw new PackageFreeError(`php -l failed: ${clean} clean of ${expected} files.\n${output}`)
  }
  return { expected, clean }
}

// Fixed timestamp stamped on every zipped entry (any instant at or after the
// 1980 DOS epoch with an even second works; the value itself is arbitrary).
export const ZIP_ENTRY_TIME = new Date('2026-01-01T00:00:00Z')

/**
 * Every entry under `rootName` inside `parentDir` — the root directory itself
 * first, then every descendant — as paths relative to `parentDir`, byte-sorted.
 */
export function listZipEntriesSorted(parentDir, rootName) {
  const out = [{ rel: rootName, isDir: true }]
  const walk = (absDir, relDir) => {
    for (const entry of readdirSync(absDir, { withFileTypes: true })) {
      const rel = `${relDir}/${entry.name}`
      out.push({ rel, isDir: entry.isDirectory() })
      if (entry.isDirectory()) walk(join(absDir, entry.name), rel)
    }
  }
  walk(join(parentDir, rootName), rootName)
  return out.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0))
}

/**
 * Zips `<parentDir>/<rootName>/` into `outZip` byte-deterministically:
 * normalise the metadata of the tree being zipped (root entry included), pass
 * a byte-sorted explicit entry list, `zip -X -q`, TZ=UTC, cwd=parentDir.
 * execFile + args array (every entry and the output path are separate
 * elements), no shell. parentDir and outZip have no default (psl-3-1): every
 * caller names them (the free packager passes channelOutputs(channel)), and a
 * call without them is a named PackageFreeError, never a silent channel choice.
 */
export async function writeZip(
  // package-pro.mjs passes the Pro tree and ZIP; gl-2-4 reuses it for a test build.
  { parentDir, rootName = PLUGIN_SLUG, outZip } = {},
) {
  if (!parentDir || !outZip) {
    throw new PackageFreeError(
      'writeZip needs parentDir and outZip (the free packager passes channelOutputs(channel).dir and .zip); there is no default output',
    )
  }
  const entries = listZipEntriesSorted(parentDir, rootName)
  for (const { rel, isDir } of entries) {
    const abs = join(parentDir, rel)
    chmodSync(abs, isDir ? 0o755 : statSync(abs).mode & 0o111 ? 0o755 : 0o644)
    // A child's utimes does not touch its parent's mtime, so one pass suffices.
    utimesSync(abs, ZIP_ENTRY_TIME, ZIP_ENTRY_TIME)
  }
  await execFileAsync('zip', ['-X', '-q', outZip, ...entries.map((e) => e.rel)], {
    cwd: parentDir,
    env: { ...process.env, TZ: 'UTC' },
    maxBuffer: MAX_BUFFER,
  })
  return entries.length
}

/**
 * Absence/presence assertions on the final tree (a packager-side belt; the
 * release gate is check:package, which judges a positional copy).
 *
 * @param {string} tree the channel's output tree
 * @param {ReturnType<typeof channelRules>} rules
 */
function assertFinalTree(tree, rules) {
  const files = listFilesSorted(tree)
  const outsideVendor = files.filter((f) => !f.startsWith('vendor/'))
  const leaks = [
    ...readdirSync(tree).filter((name) => STRIP_TOP_LEVEL.includes(name) && !GENERATED_TOP_LEVEL.includes(name)),
    ...outsideVendor.filter((f) => isHardExcluded(f)),
    ...files.filter((f) => f.endsWith('.map')),
    ...files.filter((f) => rules.excludedRelPrefixes.some((prefix) => f.startsWith(prefix))),
  ]
  if (leaks.length > 0) throw new PackageFreeError(`stripped/excluded paths present in ${tree}: ${leaks.join(', ')}`)
  const headerLines = updateUriHeaderLines(readFileSync(join(tree, PLUGIN_MAIN_FILE), 'utf8'))
  const expectedHeader = rules.headerLine === null ? [] : [rules.headerLine]
  if (JSON.stringify(headerLines) !== JSON.stringify(expectedHeader)) {
    throw new PackageFreeError(
      `${tree}/${PLUGIN_MAIN_FILE}: Update URI header lines ${JSON.stringify(headerLines)}, expected ${JSON.stringify(expectedHeader)} for the ${rules.channel} channel`,
    )
  }
  const required = [
    'section-editor-kit.php',
    'readme.txt',
    'LICENSE',
    'dist/.vite/manifest.json',
    'assets/fonts/fonts.css',
    'starter/sek.yml',
    'vendor/autoload.php',
    'composer.json',
    ...rules.requiredPaths,
  ]
  const missing = required.filter((rel) => !existsSync(join(tree, rel)))
  if (missing.length > 0) throw new PackageFreeError(`required paths missing from ${tree}: ${missing.join(', ')}`)
  if (readFileSync(join(tree, 'composer.json'), 'utf8') !== expectedComposerJsonText()) {
    throw new PackageFreeError(`${tree}/composer.json is not the generated production manifest`)
  }
  return files.length
}

/** The shipped composer.json's bytes, generated from the committed file. */
function expectedComposerJsonText() {
  return productionComposerJsonText(readFileSync(join(PLUGIN_DIR, 'composer.json'), 'utf8'))
}

/**
 * Builds one channel's artifact (build/<channel>/section-editor-kit/ and its
 * ZIP). The channel is validated first, before any build or status snapshot.
 *
 * @param {string} channel
 */
export async function packageFree(channel) {
  const rules = channelRules(channel)
  const out = channelOutputs(channel)
  const viteKeys = viteEnvKeys(process.env)
  if (viteKeys.length > 0) {
    throw new PackageFreeError(
      `VITE_* variables are set in the environment (${viteKeys.join(', ')}). Vite copies them into the bundle ` +
        'and no git snapshot can see them, so a release build refuses to run. Unset them and re-run.',
    )
  }

  const startStatus = await sourceStatusSnapshot()
  if (startStatus.trim() !== '') {
    console.warn(
      `${LOG} WARNING: building from UNCOMMITTED release-input source (${[...SOURCE_STATUS_PATHS, ...DISCOVERABLE_CONFIG_PATHSPECS].join(', ')}) — this artifact does not match any commit:\n` +
        startStatus,
    )
  }

  const tracked = await trackedPluginPaths()
  const { kept: keptAll, stripped, hardExcluded } = classifyTrackedPaths(tracked)
  // The channel filter runs on the kept set BEFORE staging, so the Composer
  // classmap (--classmap-authoritative) is built from the channel's own tree.
  const { kept, excluded: channelExcluded } = filterKeptForChannel(keptAll, rules)

  console.log(`${LOG} npm run build:free …`)
  await execFileAsync('npm', ['run', 'build:free'], { cwd: REPO_ROOT, maxBuffer: MAX_BUFFER })
  if (!existsSync(join(PLUGIN_DIST, '.vite/manifest.json'))) {
    throw new PackageFreeError(`build:free did not produce ${PLUGIN_DIST}/.vite/manifest.json`)
  }
  const distFiles = listFilesSorted(PLUGIN_DIST)
  const distKept = distFiles.filter((rel) => !isStrippedDistPath(rel) && !isHardExcluded(rel))
  const distStripped = distFiles.filter((rel) => !distKept.includes(rel))

  const stagingRoot = mkdtempSync(join(os.tmpdir(), 'sek-package-free-'))
  const stagePlugin = join(stagingRoot, PLUGIN_SLUG)
  // Everything reported off the staging dir is computed inside the try, before
  // the finally removes it.
  let report
  try {
    copyRelFiles(PLUGIN_DIR, stagePlugin, kept)
    // The github channel's header line goes into the STAGED main file only.
    const stagedMain = join(stagePlugin, PLUGIN_MAIN_FILE)
    const mainText = readFileSync(stagedMain, 'utf8')
    const channelMainText = insertChannelHeader(mainText, rules)
    const headerInserted = channelMainText !== mainText
    if (headerInserted) writeFileSync(stagedMain, channelMainText)
    copyRelFiles(PLUGIN_DIST, join(stagePlugin, 'dist'), distKept)

    let mapCommentsStripped = 0
    for (const rel of distKept.filter((f) => f.endsWith('.js') || f.endsWith('.css'))) {
      const abs = join(stagePlugin, 'dist', rel)
      const source = readFileSync(abs, 'utf8')
      const cleaned = source.replace(SOURCE_MAP_COMMENT_LINE, () => {
        mapCommentsStripped += 1
        return ''
      })
      if (cleaned !== source) writeFileSync(abs, cleaned)
      if (cleaned.includes('sourceMappingURL')) {
        throw new PackageFreeError(`dist/${rel} still mentions sourceMappingURL after the comment strip`)
      }
    }

    const lockNames = stageComposerFiles(stagePlugin)
    const { runner, listing } = await resolveContainerRunner(stagePlugin)
    console.log(`${LOG} container path: ${runner.mode}; preflight ls -la ${CONTAINER_PACKAGE_DIR}:\n${listing}`)

    console.log(`${LOG} composer install --no-dev (in container) …`)
    const install = await runner.run(
      [
        'composer',
        'install',
        '--no-dev',
        '--optimize-autoloader',
        '--classmap-authoritative',
        '--no-interaction',
        '--no-progress',
        `--working-dir=${CONTAINER_PACKAGE_DIR}`,
      ],
      { COMPOSER_MIRROR_PATH_REPOS: '1' },
    )
    const composerOutput = `${install.stdout}\n${install.stderr}`
    const lockWarning = /lock file is not up to date/i.test(composerOutput)

    // The staged lock names container paths: never ship it. The staged
    // composer.json (rewritten path repository) is overwritten by the
    // production-only manifest generated from the COMMITTED file.
    rmSync(join(stagePlugin, 'composer.lock'))
    writeFileSync(join(stagePlugin, 'composer.json'), expectedComposerJsonText())

    const { installedNames } = await assertVendor(stagePlugin, stagingRoot, lockNames)
    const autoloaderSuffix = readAutoloaderSuffix(stagePlugin)
    const classmap = await checkClassmap(runner, stagePlugin)
    const lint = await lintPhp(runner, stagePlugin)

    rmSync(out.tree, { recursive: true, force: true })
    rmSync(out.zip, { force: true })
    mkdirSync(out.dir, { recursive: true })
    cpSync(stagePlugin, out.tree, { recursive: true })

    report = {
      headerInserted,
      containerMode: runner.mode,
      lockWarning,
      mapCommentsStripped,
      vendorPackageCount: installedNames.length,
      vendorPackages: installedNames,
      autoloaderSuffix,
      classmap,
      lint,
    }
  } finally {
    rmSync(stagingRoot, { recursive: true, force: true })
  }

  const fileCount = assertFinalTree(out.tree, rules)
  const zipEntryCount = await writeZip({ parentDir: out.dir, rootName: PLUGIN_SLUG, outZip: out.zip })

  const endStatus = await sourceStatusSnapshot()
  if (endStatus !== startStatus) {
    throw new PackageFreeError(
      `release-input source changed during packaging.\n--- start:\n${startStatus}\n--- end:\n${endStatus}`,
    )
  }

  const zipBytes = readFileSync(out.zip)
  const sha256 = createHash('sha256').update(zipBytes).digest('hex')
  const summary = {
    ...report,
    channel,
    tree: out.tree,
    zip: out.zip,
    channelExcludedCount: channelExcluded.length,
    channelExcluded,
    trackedCount: tracked.length,
    keptCount: kept.length,
    strippedCount: stripped.length,
    hardExcludedCount: hardExcluded.length,
    keptByTopLevel: countByTopLevel(kept),
    strippedByTopLevel: countByTopLevel(stripped),
    distKeptCount: distKept.length,
    distStrippedCount: distStripped.length,
    distStripped,
    fileCount,
    zipEntryCount,
    zipBytes: zipBytes.length,
    sha256,
  }

  console.log(
    `${LOG} emitted ${relative(REPO_ROOT, out.tree)}/ and ${relative(REPO_ROOT, out.zip)}\n` +
      `  channel:          ${channel} (excluded ${summary.channelExcludedCount} kept file(s) under ${JSON.stringify(rules.excludedRelPrefixes)}` +
      `${summary.channelExcludedCount ? `: ${channelExcluded.join(', ')}` : ''}; ` +
      `header line ${summary.headerInserted ? `inserted after "${rules.headerAfter}": ${rules.headerLine.trim()}` : 'not inserted'})\n` +
      `  tracked:          ${summary.trackedCount} (kept ${summary.keptCount}, stripped ${summary.strippedCount}, hard-excluded ${summary.hardExcludedCount})\n` +
      `  kept by entry:    ${JSON.stringify(summary.keptByTopLevel)}\n` +
      `  stripped by entry:${JSON.stringify(summary.strippedByTopLevel)}\n` +
      `  dist:             ${summary.distKeptCount} kept, ${summary.distStrippedCount} stripped, ${summary.mapCommentsStripped} sourceMappingURL comments removed\n` +
      `  vendor:           ${summary.vendorPackageCount} packages (${summary.vendorPackages.join(', ')}) via ${summary.containerMode}` +
      `${summary.lockWarning ? '; "lock file is not up to date" warning seen (expected)' : ''}\n` +
      `  autoloader:       ComposerAutoloaderInit${summary.autoloaderSuffix}\n` +
      `  classmap check:   ${summary.classmap.symbolCount} declared symbols resolved (classmap size ${summary.classmap.classmapSize})\n` +
      `  php -l:           ${summary.lint.clean}/${summary.lint.expected} files clean\n` +
      `  tree:             ${summary.fileCount} files, ${summary.zipEntryCount} zip entries\n` +
      `  zip:              ${(summary.zipBytes / 1024).toFixed(1)} KB, sha256 ${summary.sha256}\n` +
      '  release-input git status unchanged by packaging',
  )
  return summary
}

// Entry point: compare this module's URL with argv[1] converted by node:url's
// pathToFileURL (the portable form; a hand-built `file://` string breaks on
// spaces, symlinks and Windows paths). The `process.argv[1] &&` guard keeps an
// import from `node -e` (argv[1] undefined) from throwing.
// The channel argument is parsed before anything else runs, so a refused
// argument list is one FAILED line and exit 1 with no build.
const isMainModule = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMainModule) {
  Promise.resolve()
    .then(() => packageFree(parseChannelArgs(process.argv.slice(2))))
    .catch((err) => {
      if (err instanceof PackageFreeError) console.error(`${LOG} FAILED: ${err.message}`)
      else console.error(`${LOG} FAILED (unexpected error):`, err)
      process.exitCode = 1
    })
}
