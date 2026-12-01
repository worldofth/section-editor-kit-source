// Release gate for the free plugin artifact of one channel: inspects
// build/<channel>/section-editor-kit/ (produced by
// "npm run package:free -- --channel=<channel>") and judges it as that
// channel's artifact. Read-only apart from the freshness rule, which rebuilds
// the gitignored FREE/dist to compare against.
// Mirrors scripts/check-tokens-freshness.js's exit-code contract:
//   exit 0 — every rule passes
//   exit 1 — at least one rule fails (the last line names the failing rules)
//   exit 2 — the check could not run (a missing, unknown or repeated
//            --channel, a missing artifact dir, an installed.json
//            that exists but does not parse, a failed "npm run build:free", a
//            failed "git ls-files", an unclassified tracked plugin entry, or
//            VITE_* variables in the environment: the env-guard result names
//            the keys, never the values, and the freshness rebuild is skipped,
//            because a polluted rebuild would "match" a polluted artifact);
//            exit 2 wins over exit 1, and every computed rule is still printed
// Usage: node scripts/check-package.mjs --channel=<github|wporg> [artifactDir] [--allow-placeholder-urls]
//   --channel=<github|wporg>  REQUIRED, even with a positional artifactDir (a
//                             scratch copy is judged as a named channel). The
//                             channel's rules come from channelRules() in
//                             package-free.mjs, the packager's own source of
//                             every channel difference. A missing, unknown or
//                             repeated --channel is exit 2 with a named
//                             message (splitChannelArg, shared with the
//                             packager), never a silent default.
//   artifactDir               default build/<channel>/section-editor-kit
//                             (channelOutputs(channel).tree).
//   --allow-placeholder-urls  placeholder-urls still runs and prints, but is
//                             reported BYPASSED and cannot fail the run. An
//                             emergency bypass for local diagnosis only: a
//                             bypassed run is never releasable. Since the
//                             go-live spec swapped the production URLs,
//                             releases run "npm run release:free", which never
//                             passes this flag.
//
// Rules. inspectPackage() runs the nine pure artifact rules (RULE_NAMES). The
// CLI adds three comparison rules (CLI_RULE_NAMES). Together they cover every
// component package:free assembles (scope rule (b)). Every entry names a rule
// that runs in THIS gate: the packager's own install-time checks (assertVendor,
// checkClassmap, the php -l lint) never run against the positional copy this
// checker judges, so they cover nothing here.
//   regenerated dist/                      freshness
//   copied PHP, admin JS, assets, configs,
//     schemas, languages, demo content,
//     starter, readme, main file           source-parity (the tracked kept set)
//   the same PHP files when git does not
//     track them                           inclusion (the on-disk domain)
//   generated root composer.json           source-parity
//   vendored first-party sek-core src      source-parity (byte parity with
//                                          packages/sek-core/src) and vendor-tree
//                                          (its classes are in the classmap)
//   vendor/ file set (autoload.php,
//     composer/, bin/, one directory per
//     installed package, nothing else)     vendor-tree
//   Composer's loader: vendor/autoload.php
//     and vendor/composer/* (generated,
//     different under --classmap-
//     authoritative, so NOT compared byte
//     for byte)                            vendor-tree (file set, what the loader
//                                          loads, map paths, classmaps, suffix)
//                                          and vendor-no-dev (installed.json)
//   vendor/bin/ (Composer's proxies)       vendor-tree (file set, what each loads)
//   third-party package contents           none, by design: Composer's --no-dev
//                                          install from the lock. vendor-no-dev
//                                          and no-symlinks judge it; wporg's
//                                          updater rule scans its PHP for the
//                                          Plugin Check updater patterns
//   absence of Pro, source maps, dev files premium-denylist, no-source-maps,
//     placeholder URLs                     no-dev-cruft, placeholder-urls
//
// The comparison rules, as the CLI runs them:
//   source-parity — the artifact's files outside dist/ and vendor/ are exactly
//     the packager's kept tracked set (classifyTrackedPaths from
//     package-free.mjs over `git ls-files`, so the keep/strip lists live in one
//     place) with the channel's excludedRelPrefixes removed
//     (filterKeptForChannel, the packager's own filter), byte for byte against
//     the working tree. So the wporg artifact must lack includes/Updater/ and
//     the github artifact must carry it whenever the source does. The main file
//     is byte-equal to insertChannelHeader(<source main file>, rules), the
//     packager's own transform: the source bytes for wporg, the source with
//     exactly the github header line after "Requires at least:" for github.
//     Plus the GENERATED root
//     composer.json, which must exist and be byte-equal to
//     productionComposerJsonText(<plugin>/composer.json) (the packager's own
//     projection: no repositories, require-dev, autoload-dev, scripts or
//     minimum-stability); and
//     vendor/section-editor-kit/sek-core/src is byte-equal to packages/sek-core/src.
//   inclusion — psl-3-2 (go-live follow-up W-4, lesson
//     git-listed-packagers-ship-only-tracked-files). source-parity derives its
//     expected set from `git ls-files`, so a file git does not track is invisible
//     to it in BOTH directions. inclusion walks the plugin source ON DISK instead:
//     every `*.php` file under each KEEP_TOP_LEVEL directory (includes, assets,
//     configs, schemas, languages, demo-content, starter) plus the root main
//     file, whether git tracks it, ignores it or neither, minus the channel's
//     excludedRelPrefixes and minus isHardExcluded paths, must exist in the
//     artifact (inclusionDomain / compareInclusion, pure: filesystem reads only;
//     the CLI passes the tracked set from the git ls-files it already runs, which
//     only decides whether a hit says "tracked by git" or "NOT tracked by git").
//     The domain follows the rule's purpose, "no PHP file that belongs to a
//     shipped directory is silently left out": every KEEP_TOP_LEVEL directory is
//     in it (none is narrowed away; assets, configs, schemas, languages and
//     demo-content hold no PHP today, and one planted there is caught). Member
//     counts at psl-3-2 (the live tree, 32 files): includes/ 28, starter/ 3, the
//     main file 1, every other directory 0. Unread classes, each probed in
//     check-package.test.ts: non-PHP files (an untracked starter/new.yml absent
//     from the artifact passes: W-4 is a PHP rule, and a tracked non-PHP file is
//     source-parity's); PHP-like extensions other than `php` (.inc); PHP under
//     the strip-listed tests/, bin/, cli/ and docs/ (never shipped by design); PHP
//     outside every KEEP_TOP_LEVEL directory (the packager would not ship it);
//     vendor/ and dist/ (generated by Composer and Vite, judged by vendor-tree,
//     freshness and vendor-no-dev); a symlink standing in for a file counts as
//     present (no-symlinks and source-parity name it).
//   freshness — dist/ equals a fresh "npm run build:free" by file set and
//     content (maps and mapping comments normalised away); a dist file the
//     packager strips (vite.svg, sprites/test-icons.svg) that reappears in the
//     artifact fails.
// Third-party vendor/ is Composer's --no-dev install from the lock; its file SET
// is judged by vendor-tree, its dev packages by vendor-no-dev, its links by
// no-symlinks (and, in the wporg channel, its PHP by the updater rule's pattern
// scan), not by byte parity.
//
// vendor-tree — psl-3-2 (go-live follow-up W-4; go-live gl-2-review M1 fixed the
//   same gap in the Pro gate). Everything under vendor/ outside the installed
//   packages' own trees, in the gate itself (see ruleVendorTree for the full
//   contract). Its scan domain: the entries of vendor/, of each vendor namespace
//   directory, of vendor/composer/ and of vendor/bin/; installed.json (package
//   names, install-path, autoload.files); the root composer.json's
//   autoload.files; every require/include in vendor/autoload.php,
//   vendor/composer/*.php and the vendor/bin/ proxies (comments and string
//   contents masked); every path expression in the five autoload map files;
//   both classmaps; the class declarations under includes/ and under
//   vendor/section-editor-kit/sek-core/src/. The authority is the plugin's
//   composer.lock, read by the CLI and passed as options.productionPackages
//   ([{ name, bin, autoloadFiles }], absent: the rule reports `error`):
//   the installed package set must equal the lock's production packages;
//   vendor/bin/ exists exactly when a production package of the lock has a `bin`
//   entry (Composer then writes one proxy per entry, named for the entry's
//   basename: symfony/yaml's Resources/bin/yaml-lint gives vendor/bin/yaml-lint,
//   and Composer writes no bin/ at all otherwise).
//   Per channel: the wporg artifact lacks includes/Updater/, and with
//   --classmap-authoritative its classmap is built from the staged wporg tree,
//   so it names no Updater class; a map entry that did name one would point at a
//   file that is not shipped, which the "every path the maps name exists" check
//   already fails (probed in the test).
//   Content check is choice (i) of the Pro gate's gl-2-review M1: a pure read of
//   what the loader LOADS, not a rebuild-and-compare of Composer's output in a
//   container (choice (ii)). ACCEPTED GAP: PHP inside Composer's own files that
//   loads nothing (an eval() planted in autoload_real.php) passes every rule,
//   because Composer writes those files, no packaging step edits them, and a byte
//   comparison needs the container rebuild this gate does not do. Probe: an eval()
//   planted in autoload_real.php, expected outcome "none: accepted gap".
//   Unread classes (each probed in check-package.test.ts, expected outcome
//   "none: justified"): the contents of an installed package's directory (PHP or
//   any other file planted inside vendor/symfony/yaml/: not judged, because
//   Composer's --no-dev install from the lock is the only producer and byte
//   parity needs the container; a planted symlink is no-symlinks', and in wporg a
//   planted updater pattern is the updater rule's); the non-loading PHP of the
//   bin proxies beyond their include statements; and Composer's own copied files
//   (ClassLoader.php, InstalledVersions.php) beyond what they load.
//
// Co-firing (documented here so an evaluator can tell it from an over-firing
// rule):
//   - a dev package, or any package the lock does not ship, listed in
//     installed.json fails vendor-no-dev (dev) and vendor-tree (package set); a
//     missing installed.json fails both; a missing or symlinked sek-core/src
//     fails vendor-no-dev and vendor-tree (the classmaps name files that are
//     not there), plus no-symlinks when it is a link;
//   - adding or removing a class file under includes/ fails vendor-tree (the
//     authoritative classmap no longer matches), plus source-parity when git
//     tracks the change and inclusion when the file is missing from the artifact
//     while on disk;
//   - an untracked includes/Foo.php (or an ignored dev file) that is absent from
//     the artifact fails inclusion ALONE: it is not in the kept set, so
//     source-parity passes; a tracked file deleted from the artifact fails
//     inclusion AND source-parity (and vendor-tree when it declares a class);
//     a file added to the artifact only fails source-parity alone;
//   - an unmapped class under sek-core/src fails vendor-tree and source-parity.
//
// The channel-dependent checks (psl-3-1, spec D8). inspectPackage takes
// options.channel. When it is absent or unknown, main-file and updater report
// `error` (exit 2: fail closed), never a guessed channel; the six other rules
// still run.
//   main-file — github: exactly one `Update URI:` header line (WordPress's
//     get_file_data() form, first 8 KB, case-insensitive; updateUriHeaderLines
//     from package-free.mjs), equal to channelRules('github').headerLine.
//     wporg: no `Update URI:` header line at all, whatever its value (the only
//     value Plugin Check accepts, wordpress.org/plugins/section-editor-kit, is
//     not one this project writes); a hit names the line. The required header
//     fields and the readme.txt check apply to both.
//   updater — every channelRules(channel).requiredPaths entry exists as a
//     regular file (github: includes/Updater/GitHubUpdater.php; wporg: none). wporg only: no entry under any
//     excludedRelPrefixes path (includes/Updater/), and over EVERY PHP file of
//     the artifact, vendor/ included, no match of the installed Plugin Check
//     updater patterns (UPDATER_PATTERNS: the eight look_for_plugin_updaters
//     ERROR patterns and the three look_for_updater_routines WARNING patterns
//     of Plugin_Updater_Check.php, Plugin Check PLUGIN_CHECK_VERSION, each with
//     its case flag) and no PHP file whose path ends plugin-update-checker.php
//     (look_for_updater_file). The scope is the whole artifact because the
//     rule's purpose is "a wp.org reviewer's updater scan finds nothing"
//     (scope rule (a)). github: no pattern scan (the github build is never
//     judged by Plugin Check, which always reports plugin_updater_detected on
//     it, for the Update URI header alone).
//   Unread file classes of the updater rule's pattern scan, each justified and
//   probed in check-package.test.ts:
//     - every non-PHP file (dist/ JS and CSS, readme.txt, YAML, JSON, .pot/.po,
//       fonts, images, vendor/ non-PHP): not read, because Plugin Check's
//       Plugin_Updater_Check reads only filter_files_by_extension($files,
//       'php'), so a pattern there is invisible to the reviewer scan this rule
//       stands in for. Probe: a pattern planted in a dist/ .js file passes
//       every rule (none fires: justified by that scope). Under includes/ the
//       same plant would co-fire source-parity, and under dist/ freshness, in
//       the CLI; under third-party vendor/ nothing fires (accepted: Plugin
//       Check never reads it, and Composer's --no-dev install from the lock
//       produces it).
//     - PHP-like files whose extension is not exactly "php" (.inc, .phtml,
//       .PHP): not read, for the same reason (pathinfo() extension equality is
//       case-sensitive). Probe: a pattern in includes/x.inc passes
//       inspectPackage (none fires; source-parity catches it in the CLI as an
//       extra file).
//     - the main file's header beyond the first 8 KB: not read by main-file,
//       because WordPress reads only 8 KB of header (get_file_data).
//
// Co-firing of the CLI comparison rules (inspectPackage's own results never
// include them): any added, removed or changed file outside dist/ and
// third-party vendor/ also fails source-parity, so a Tier B token or placeholder URL put into includes/,
// a root dev file, a hidden file or a symlink there co-fires with its own rule;
// a symlinked or missing sek-core/src co-fires vendor-no-dev and vendor-tree; a Tier A name in a
// new dist/ chunk co-fires freshness. Channel co-firing: a wporg Update URI
// line, a github header line that is missing, doubled or has another value
// each fail main-file AND source-parity (the main file differs from the
// transform); a github header line moved to another position fails
// source-parity only; a wporg includes/Updater/ file fails updater AND
// source-parity; an updater pattern planted in includes/ or in sek-core/src, or
// a plugin-update-checker.php file there, fails updater AND source-parity, while
// one planted in third-party vendor/ fails updater alone; a missing github
// requiredPaths entry fails updater (and source-parity when the source has it).
//
// Subprocess discipline (non-negotiable, subprocess-injection-via-args-array):
//   1. execFile only — never exec, never execSync, never spawn({shell:true}).
//   2. Args are always an explicit array, never a concatenated command string.
//   3. No shell — "shell: true" never appears in this file.
//   4. No Sync variants — both subprocesses ("git ls-files" for source-parity,
//      "npm run build:free" for freshness) go through the promisified
//      execFileAsync with maxBuffer bumped to 32 MB.
// Applied uniformly to every call site (there are exactly two, both in main();
// psl-3-1 and psl-3-2 added none: the channel checks, vendor-tree and
// compareInclusion read the filesystem only, and inclusion's tracked set comes
// from the git ls-files call that already existed).
//
// Shared with the Pro checker. scripts/check-package-pro.mjs imports this file's
// generic pieces instead of copying them (go-live plan decision P3; its import
// block is authoritative): collectFiles, compareDist, compareFileSets,
// createReader, exitCodeFor, formatReport, GENERATED_COMPOSER_JSON,
// lstatOrNull, REQUIRED_HEADER_FIELDS, result, ruleNoDevCruft,
// ruleNoSourceMaps, ruleNoSymlinks, rulePlaceholderUrls, ruleVendorNoDev and
// walk. ruleVendorNoDev has one OPTIONAL option (`sekCore`, default true) whose
// default reproduces the free behaviour exactly. The Pro source-parity rule
// composes collectFiles and compareFileSets itself, so no sek-core branch is
// threaded through the free comparison. scripts/check-free-source.mjs imports
// TIER_A_IDENTIFIERS. psl-3-1 changed none of these. It made inspectPackage
// channel-aware (Pro does not call it) and gave compareSource an OPTIONAL fifth
// parameter, `rules` (default null: today's channel-free comparison, which the
// existing tests pin); the CLI always passes channelRules(channel).
import { execFile } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, posix, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import {
  channelOutputs,
  channelRules,
  classifyTrackedPaths,
  declaredSymbols,
  filterKeptForChannel,
  insertChannelHeader,
  isHardExcluded,
  isStrippedDistPath,
  KEEP_TOP_LEVEL,
  PackageFreeError,
  PLUGIN_MAIN_FILE,
  PRODUCTION_COMPOSER_KEYS,
  productionComposerJsonText,
  splitChannelArg,
  updateUriHeaderLines,
  viteEnvKeys,
} from './package-free.mjs'

const execFileAsync = promisify(execFile)
const MAX_BUFFER = 32 * 1024 * 1024

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(SCRIPT_DIR, '..')
const FREE_PLUGIN_REL = 'site/web/app/plugins/section-editor-kit'
const FREE_PLUGIN_DIR = join(REPO_ROOT, FREE_PLUGIN_REL)
const SEK_CORE_SRC_DIR = join(REPO_ROOT, 'packages/sek-core/src')
// The default artifact dir is per channel: channelOutputs(channel).tree.
// Where package:free's Composer step materialises packages/sek-core/src.
export const SEK_CORE_ARTIFACT_SRC = 'vendor/section-editor-kit/sek-core/src'

export const RULE_NAMES = [
  'main-file',
  'no-source-maps',
  'no-dev-cruft',
  'no-symlinks',
  'vendor-no-dev',
  'vendor-tree',
  'premium-denylist',
  'placeholder-urls',
  'updater',
]

// Comparison rules the CLI runs after inspectPackage (they need git / a build).
export const CLI_RULE_NAMES = ['source-parity', 'inclusion', 'freshness']

// ---------------------------------------------------------------------------
// Denylists and allowlists (the defaults are the real ones; tests override)
// ---------------------------------------------------------------------------

// Tier A: Pro-only bundle identifiers (pro bundle minus free bundle, recorded
// by pds-1-2). Generic words live here too (orphaned, edit_url), so they are
// matched only inside dist/**/*.{js,css}, as whole identifiers.
export const TIER_A_IDENTIFIERS = [
  'MassMigrationPage',
  'MassMigrationPendingChangeList',
  'MassMigrationPreviewDialog',
  'PendingChangeRow',
  'ScopeHandleSelect',
  'SectionUsageList',
  'SectionsListUsageButton',
  'UsageListPopup',
  'DeleteWithUsageDialogue',
  'RowActions',
  'massMigrationAdmin',
  'globalSectionsList',
  'sectionUsageList',
  'sectionsListUsageButton',
  'massMigrationStrings',
  'globalSectionsListStrings',
  'sectionUsageListStrings',
  'sectionsListStrings',
  'useGlobalSectionOrphanReconciliation',
  'mountIsland',
  'mountIslands',
  'collectFromSections',
  'collectFromValues',
  'deriveInitialEditValue',
  'formatFailureReason',
  'getEditAffordance',
  'renderInlineEditor',
  'CATALOGUE_ENDPOINT',
  'popupEndpoint',
  'pending_changes',
  'affected_pages',
  'usage_count',
  'section_path',
  'edit_url',
  'is_global',
  'value_override',
  'content_types',
  'sekeditorpMassMigration',
  'sekGlobalSectionsRow',
  'sekSectionsListRow',
  'dialog__delete',
  'migration__apply',
  'migration__accept',
  'list__loading',
  'scopeHandle',
  'scopeType',
  'scopeKind',
  'proposedShape',
  'proposedValues',
  'orphaned',
  'rulesCouldNotBeEvaluated',
  'preflightError',
  'previewChange',
  'previewMigrationsLabel',
  'rebuildIndexLabel',
  'deleteAnywayLabel',
  'applyAllLabel',
  // Added at the free 1.0.1 release (psl-3-6, release-free.md Block D): Pro's
  // global-sections modules, localised globals and payload fields, and BEM fragments.
  'GLOBAL_SECTION_WRAPPER_CONFIG',
  'GLOBAL_WRAPPER_SECTION_LIST',
  'GlobalSectionField',
  'GlobalSectionOrphanReconciliation',
  'GlobalSectionsTab',
  '__globalWrapper',
  '__global_wrapper__',
  'readGlobalSectionsExtension',
  'affectedPages',
  'globalSections',
  'globalSectionsStrings',
  'globalSectionsTabLabel',
  'lastIndexed',
  'lastIndexedLabel',
  'maxUpdatedAt',
  'scopeHandleAriaLabel',
  'scopeHandleEmptyMessage',
  'scopeHandleErrorInputPlaceholder',
  'scopeHandleErrorMessage',
  'scopeHandleFieldLabel',
  'scopeHandleLoadingPlaceholder',
  'scopeHandlePlaceholder',
  'sekeditorp',
  'dialog__error',
  'dialog__fetch',
  'dialog__iframe',
  'dialog__loading',
  'migration__action',
  'migration__applied',
  'migration__content',
  'migration__delete',
  'migration__deleted',
  'migration__edit',
  'migration__edited',
  'migration__inline',
  'migration__last',
  'migration__preview',
  'migration__section',
]

// Tier B: tokens that must not appear in any text file of the artifact
// (vendor/ excluded except vendor/section-editor-kit/sek-core/).
export const TIER_B_TOKENS = [
  'GreyedOutTab',
  'Install Section Editor Kit Pro',
  'section-editor-kit-pro',
  'upsellStrings',
  'installProCta',
  'globalSectionConfig',
  'MassMigrationPage',
  'MassMigrationPreviewDialog',
  'MassMigrationPendingChangeList',
]

// Each entry excuses one exact line: path, token and the FULL trimmed line must
// match, and the file must carry exactly `count` such lines. A different line,
// or a later copy-paste of an excused line, fails.
export const TIER_B_ALLOWLIST = [
  {
    path: 'assets/admin-chrome.css',
    token: 'section-editor-kit-pro',
    line: '* Paired file: section-editor-kit-pro/assets/admin-chrome.css. Kept',
    count: 1,
    reason: 'Developer comment naming the paired stylesheet in the Pro plugin; not user-facing.',
  },
]

// Each entry excuses lines containing `shape` in files matching the glob, only
// when the total number of such lines across the matched files equals `count`.
export const PLACEHOLDER_ALLOWLIST = [
  {
    path: 'dist/assets/*.js',
    shape: 'linkUrlPlaceholder: "https://example.com"',
    count: 1,
    reason: 'LinkField URL input placeholder text (src/strings/fields.ts); not a followable link.',
  },
  {
    path: 'dist/assets/*.js',
    shape: 'new URL(url, "http://example.com")',
    count: 1,
    reason: '@wordpress/api-fetch getQueryString() parse base for relative URLs; library code, never requested.',
  },
]

// ---------------------------------------------------------------------------
// Plugin Check's updater detection (the wporg channel's updater rule)
// ---------------------------------------------------------------------------

// The installed Plugin Check, pinned exactly in site/composer.json require-dev
// (`wpackagist-plugin/plugin-check`); check-package.test.ts asserts the pin.
export const PLUGIN_CHECK_VERSION = '2.1.0'
const PCP_SOURCE = 'site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/Plugin_Updater_Check.php'

// Every code pattern Plugin_Updater_Check.php runs over a plugin's PHP files,
// transcribed from the INSTALLED file (never from the plan or the research):
// `php` is the PHP source literal exactly as it stands at `line`, `re` its
// JavaScript equivalent, `caseInsensitive` its flag (`#…#i` versus `#…#`).
// Plugin Check runs each over whole file contents (file_preg_match, no m or s
// flag), so the rule does too. check-package.test.ts re-reads the installed
// file (when present) and asserts each `php` literal is on its `line`.
export const UPDATER_PATTERNS = Object.freeze(
  [
    // look_for_plugin_updaters (lines 187-221): ERROR plugin_updater_detected, severity 9.
    { line: 190, php: "'#\\'plugin-update-checker\\'#'", re: /'plugin-update-checker'/ },
    { line: 191, php: "'#WP_GitHub_Updater#'", re: /WP_GitHub_Updater/ },
    { line: 192, php: "'#WPGitHubUpdater#'", re: /WPGitHubUpdater/ },
    { line: 193, php: "'#class [A-Z_]+_Plugin_Updater#i'", re: /class [A-Z_]+_Plugin_Updater/i },
    { line: 194, php: "'#updater\\.\\w+\\.\\w{2,5}#i'", re: /updater\.\w+\.\w{2,5}/i },
    { line: 195, php: "'#site_transient_update_plugins#'", re: /site_transient_update_plugins/ },
    { line: 196, php: "'#YahnisElsts\\\\\\\\PluginUpdateChecker#'", re: /YahnisElsts\\PluginUpdateChecker/ },
    { line: 197, php: "'#PucFactory::buildUpdateChecker#'", re: /PucFactory::buildUpdateChecker/ },
  ]
    .map((p) => ({ ...p, method: 'look_for_plugin_updaters', type: 'ERROR', code: 'plugin_updater_detected' }))
    .concat(
      [
        // look_for_updater_routines (lines 230-260): WARNING update_modification_detected, severity 9.
        { line: 233, php: "'#auto_update_plugin#'", re: /auto_update_plugin/ },
        { line: 234, php: "'#pre_set_site_transient_update_\\w+#i'", re: /pre_set_site_transient_update_\w+/i },
        { line: 235, php: "'#_site_transient_update_\\w+#i'", re: /_site_transient_update_\w+/i },
      ].map((p) => ({ ...p, method: 'look_for_updater_routines', type: 'WARNING', code: 'update_modification_detected' })),
    )
    .map((p) => Object.freeze({ ...p, source: PCP_SOURCE, pluginCheckVersion: PLUGIN_CHECK_VERSION, caseInsensitive: p.re.flags.includes('i') })),
)

// look_for_updater_file (line 157): `filter_files_by_regex( $php_files,
// '/plugin-update-checker\.php$/' )`, ERROR plugin_updater_detected, severity 9.
export const UPDATER_FILE_PATTERN = Object.freeze({
  line: 157,
  php: "'/plugin-update-checker\\.php$/'",
  re: /plugin-update-checker\.php$/,
  method: 'look_for_updater_file',
  type: 'ERROR',
  code: 'plugin_updater_detected',
  source: PCP_SOURCE,
  pluginCheckVersion: PLUGIN_CHECK_VERSION,
  caseInsensitive: false,
})

// ---------------------------------------------------------------------------
// Filesystem helpers (lstat only, never follow links)
// ---------------------------------------------------------------------------

export function walk(root) {
  const entries = []
  const visit = (absDir, relDir) => {
    const names = readdirSync(absDir).sort()
    for (const name of names) {
      const abs = join(absDir, name)
      const rel = relDir ? `${relDir}/${name}` : name
      const st = lstatSync(abs)
      if (st.isSymbolicLink()) {
        entries.push({ rel, abs, type: 'symlink' })
      } else if (st.isDirectory()) {
        entries.push({ rel, abs, type: 'dir' })
        visit(abs, rel)
      } else {
        entries.push({ rel, abs, type: 'file' })
      }
    }
  }
  visit(root, '')
  return entries
}

export function lstatOrNull(path) {
  try {
    return lstatSync(path)
  } catch {
    return null
  }
}

// Mirrors Plugin Check's look_for_hidden_files regex (File_Type_Check.php).
const HIDDEN_FILE_RE = /^((?!\/vendor\/|\/node_modules\/|\/vendor_prefixed\/|\/vendor-prefixed\/).)*\/\.[\w.\-_]+$/

export function createReader() {
  const cache = new Map()
  return (entry) => {
    if (!cache.has(entry.abs)) {
      const buf = readFileSync(entry.abs)
      const probe = buf.subarray(0, 8192)
      const isText = !probe.includes(0)
      cache.set(entry.abs, isText ? buf.toString('utf8').split(/\r?\n/) : null)
    }
    return cache.get(entry.abs)
  }
}

function excerpt(line, index = 0, width = 160) {
  const trimmed = line.trim()
  if (trimmed.length <= width) return trimmed
  const start = Math.max(0, Math.min(index - 40, trimmed.length - width))
  return `${start > 0 ? '…' : ''}${trimmed.slice(start, start + width)}…`
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function globToRegExp(glob) {
  let out = ''
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]
    if (c === '*' && glob[i + 1] === '*') {
      out += '.*'
      i++
    } else if (c === '*') {
      out += '[^/]*'
    } else {
      out += escapeRe(c)
    }
  }
  return new RegExp(`^${out}$`)
}

// Tier B / placeholder scope: third-party vendor/ is out, sek-core is in.
function inThirdPartyVendor(rel) {
  return rel.startsWith('vendor/') && !rel.startsWith('vendor/section-editor-kit/sek-core/')
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

export const REQUIRED_HEADER_FIELDS = ['Plugin Name', 'Version', 'Requires at least', 'Requires PHP', 'License', 'Text Domain']

/**
 * The required header fields, the Text Domain, readme.txt, and the channel's
 * `Update URI:` contract: github exactly one line equal to rules.headerLine,
 * wporg none. `rules` null (no or unknown channel) makes the result an error
 * with `channelError` as its message; the channel-free checks still list hits.
 */
function ruleMainFile(root, rules, channelError) {
  const hits = []
  const mainPath = join(root, PLUGIN_MAIN_FILE)
  const mainStat = lstatOrNull(mainPath)
  if (!mainStat || !mainStat.isFile()) {
    hits.push(`${PLUGIN_MAIN_FILE}: missing at the artifact root`)
  } else {
    const text = readFileSync(mainPath, 'utf8')
    const head = text.slice(0, 8192)
    const fields = {}
    for (const m of head.matchAll(/^[ \t/*#@]*([A-Za-z][A-Za-z ]*?):[ \t]*(.+?)[ \t]*$/gm)) {
      if (!(m[1] in fields)) fields[m[1]] = m[2]
    }
    for (const field of REQUIRED_HEADER_FIELDS) {
      if (!fields[field]) hits.push(`${PLUGIN_MAIN_FILE}: plugin header is missing "${field}"`)
    }
    if (fields['Text Domain'] && fields['Text Domain'] !== 'section-editor-kit') {
      hits.push(`${PLUGIN_MAIN_FILE}: Text Domain is "${fields['Text Domain']}", expected "section-editor-kit"`)
    }
    if (rules) {
      const lines = updateUriHeaderLines(text)
      if (rules.headerLine === null) {
        for (const line of lines) {
          hits.push(
            `${PLUGIN_MAIN_FILE}: Update URI header line in the ${rules.channel} build (must carry none; ` +
              `Plugin Check reports plugin_updater_detected): ${JSON.stringify(line.trim())}`,
          )
        }
      } else if (lines.length !== 1) {
        hits.push(
          `${PLUGIN_MAIN_FILE}: ${lines.length} Update URI header lines in the ${rules.channel} build, expected exactly one ` +
            `(${JSON.stringify(rules.headerLine.trim())})${lines.length ? `: ${lines.map((l) => JSON.stringify(l.trim())).join(', ')}` : ''}`,
        )
      } else if (lines[0] !== rules.headerLine) {
        hits.push(
          `${PLUGIN_MAIN_FILE}: Update URI header line is ${JSON.stringify(lines[0])}, expected ${JSON.stringify(rules.headerLine)} ` +
            `for the ${rules.channel} build`,
        )
      }
    }
  }
  const readmeStat = lstatOrNull(join(root, 'readme.txt'))
  if (!readmeStat || !readmeStat.isFile()) hits.push('readme.txt: missing at the artifact root')
  return result('main-file', hits, { error: rules ? null : channelError })
}

/**
 * The channel's updater contract (see the header): requiredPaths exist as
 * regular files; with rules.forbidUpdaterPatterns (wporg), nothing under an
 * excludedRelPrefixes path, no Plugin Check updater pattern in any PHP file
 * (vendor/ included) and no plugin-update-checker.php file. Pure. `rules` null
 * makes it an error result.
 */
export function ruleUpdater(root, entries, rules, channelError, { patterns = UPDATER_PATTERNS, filePattern = UPDATER_FILE_PATTERN } = {}) {
  if (!rules) return result('updater', [], { error: channelError })
  const hits = []
  for (const rel of rules.requiredPaths) {
    const st = lstatOrNull(join(root, rel))
    if (!st) hits.push(`${rel}: required in the ${rules.channel} build, missing`)
    else if (!st.isFile()) hits.push(`${rel}: required in the ${rules.channel} build as a regular file, found a ${st.isSymbolicLink() ? 'symlink' : 'directory or special file'}`)
  }
  if (rules.forbidUpdaterPatterns) {
    for (const e of entries) {
      const prefix = rules.excludedRelPrefixes.find((p) => `${e.rel}/`.startsWith(p) || e.rel.startsWith(p))
      if (prefix) hits.push(`${e.rel}: under ${prefix}, which the ${rules.channel} build excludes`)
    }
    for (const e of entries) {
      // Plugin Check: pathinfo( $file, PATHINFO_EXTENSION ) === 'php' (case-sensitive).
      if (e.type !== 'file' || !e.rel.endsWith('.php')) continue
      if (filePattern.re.test(e.rel)) {
        hits.push(`${e.rel}: [${filePattern.code} ${filePattern.php}] updater file name (${filePattern.method})`)
      }
      const text = readFileSync(e.abs, 'utf8')
      for (const p of patterns) {
        const m = text.match(p.re) // no g flag: the first match, with its index
        if (!m) continue
        const lineNo = text.slice(0, m.index).split('\n').length
        const lineText = text.split('\n')[lineNo - 1] ?? ''
        const col = m.index - (text.lastIndexOf('\n', m.index - 1) + 1)
        hits.push(`${e.rel}:${lineNo}: [${p.type} ${p.code} ${p.php}] ${excerpt(lineText, col)}`)
      }
    }
  }
  return result('updater', hits)
}

export function ruleNoSourceMaps(entries, readLines) {
  const hits = []
  for (const e of entries) {
    if (e.type !== 'file') continue
    if (e.rel.endsWith('.map')) hits.push(`${e.rel}: source map file`)
    const lines = readLines(e)
    if (!lines) continue
    lines.forEach((line, i) => {
      const at = line.indexOf('sourceMappingURL')
      if (at !== -1) hits.push(`${e.rel}:${i + 1}: ${excerpt(line, at)}`)
    })
  }
  return result('no-source-maps', hits)
}

// The root composer.json is NOT cruft: package:free generates a production-only
// one (Plugin Check's missing_composer_json_file), and source-parity judges its
// exact content. composer.lock still never ships.
const ROOT_ONLY_CRUFT = new Set([
  'tests',
  'bin',
  'cli',
  'docs',
  'phpunit.xml.dist',
  '.phpunit.result.cache',
  '.gitignore',
  'composer.lock',
])

function isAnywhereCruft(name) {
  return (
    name.startsWith('.git') ||
    name === '.claude' ||
    name === '.context' ||
    name === '.frameworks' ||
    name === 'CLAUDE.md' ||
    name === 'node_modules' ||
    name === '.env' ||
    name.startsWith('.env.') ||
    name.endsWith('.log')
  )
}

export function ruleNoDevCruft(entries) {
  const hits = []
  for (const e of entries) {
    const parts = e.rel.split('/')
    if (parts.length === 1 && ROOT_ONLY_CRUFT.has(parts[0])) {
      hits.push(`${e.rel}: development file at the artifact root`)
    }
    if (!e.rel.startsWith('vendor/')) {
      const bad = parts.find(isAnywhereCruft)
      if (bad) hits.push(`${e.rel}: development artefact "${bad}"`)
    }
    if (e.type === 'file' && HIDDEN_FILE_RE.test(`/${e.rel}`)) {
      hits.push(`${e.rel}: hidden file (Plugin Check hidden_files)`)
    }
  }
  return result('no-dev-cruft', hits)
}

export function ruleNoSymlinks(entries) {
  const hits = entries.filter((e) => e.type === 'symlink').map((e) => `${e.rel}: symlink`)
  return result('no-symlinks', hits)
}

// options.sekCore (default true): check-package-pro.mjs passes false because Pro
// vendors no sek-core; only the sek-core block below is skipped.
export function ruleVendorNoDev(root, options) {
  const hits = []
  let error = null
  const installedPath = join(root, 'vendor/composer/installed.json')
  if (!lstatOrNull(installedPath)) {
    hits.push('vendor/composer/installed.json: missing')
  } else {
    let installed = null
    try {
      installed = JSON.parse(readFileSync(installedPath, 'utf8'))
    } catch (err) {
      error = `vendor/composer/installed.json exists but could not be parsed: ${err.message}`
    }
    if (installed) {
      const list = Array.isArray(installed) ? installed : (installed.packages ?? [])
      const dev = new Set(options.devPackageNames ?? [])
      for (const pkg of list) {
        if (dev.has(pkg.name)) hits.push(`vendor/composer/installed.json: dev package "${pkg.name}" is installed`)
      }
      if (!Array.isArray(installed)) {
        if ('dev-package-names' in installed && (installed['dev-package-names'] ?? []).length > 0) {
          hits.push('vendor/composer/installed.json: "dev-package-names" is not empty')
        }
        if ('dev' in installed && installed.dev !== false) {
          hits.push('vendor/composer/installed.json: "dev" is not false')
        }
      }
    }
  }
  if (options.sekCore !== false) {
    // lstat each component separately: lstat of .../src follows a symlinked parent.
    const core = join(root, 'vendor/section-editor-kit/sek-core')
    const coreStat = lstatOrNull(core)
    if (!coreStat) {
      hits.push('vendor/section-editor-kit/sek-core: missing')
    } else if (coreStat.isSymbolicLink()) {
      hits.push('vendor/section-editor-kit/sek-core: is a symlink, expected a real directory')
    } else if (!coreStat.isDirectory()) {
      hits.push('vendor/section-editor-kit/sek-core: not a directory')
    } else {
      const src = lstatOrNull(join(core, 'src'))
      if (!src) hits.push('vendor/section-editor-kit/sek-core/src: missing')
      else if (src.isSymbolicLink()) hits.push('vendor/section-editor-kit/sek-core/src: is a symlink, expected a real directory')
      else if (!src.isDirectory()) hits.push('vendor/section-editor-kit/sek-core/src: not a directory')
    }
  }
  return result('vendor-no-dev', hits, { error })
}

// ---------------------------------------------------------------------------
// Vendor tree (file set plus content check (i): what Composer's loader loads)
// ---------------------------------------------------------------------------

// Composer's output files in vendor/composer/ for a --no-dev
// --classmap-authoritative install (Composer 2). ClassLoader.php,
// InstalledVersions.php and LICENSE are copied from Composer itself; the rest
// are generated per install. A free-owned list: this gate does not import the
// Pro checker's copy (Pro is excluded from the public source export).
export const COMPOSER_VENDOR_FILES = Object.freeze([
  'ClassLoader.php',
  'InstalledVersions.php',
  'LICENSE',
  'autoload_classmap.php',
  'autoload_files.php',
  'autoload_namespaces.php',
  'autoload_psr4.php',
  'autoload_real.php',
  'autoload_static.php',
  'installed.json',
  'installed.php',
  'platform_check.php',
])

// The map files whose path expressions vendor-tree resolves.
const COMPOSER_MAP_FILES = Object.freeze([
  'autoload_classmap.php',
  'autoload_files.php',
  'autoload_namespaces.php',
  'autoload_psr4.php',
  'autoload_static.php',
])

/**
 * The PHP source with comments blanked and the inside of every quoted string
 * replaced by `x`, at the same offsets and with newlines kept, so a keyword
 * search over it finds code only ("include path" in a comment and "require a
 * PHP version" in a string are not statements).
 */
function phpCodeMask(src) {
  let out = ''
  let i = 0
  const n = src.length
  const blank = (ch) => (ch === '\n' ? '\n' : ' ')
  while (i < n) {
    const c = src[i]
    const next = src[i + 1]
    if ((c === '/' && next === '/') || (c === '#' && next !== '[')) {
      while (i < n && src[i] !== '\n') {
        out += ' '
        i++
      }
    } else if (c === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2)
      const stop = end === -1 ? n : end + 2
      for (; i < stop; i++) out += blank(src[i])
    } else if (c === "'" || c === '"') {
      out += c
      i++
      while (i < n && src[i] !== c) {
        if (src[i] === '\\' && i + 1 < n) {
          out += 'x' + (src[i + 1] === '\n' ? '\n' : 'x')
          i += 2
          continue
        }
        out += src[i] === '\n' ? '\n' : 'x'
        i++
      }
      if (i < n) {
        out += c
        i++
      }
    } else {
      out += c
      i++
    }
  }
  return out
}

/** Every require/include statement in `src`: { line, target } (target with whitespace removed). */
function phpIncludeStatements(src) {
  const mask = phpCodeMask(src)
  const statements = []
  for (const m of mask.matchAll(/(^|[^$\w>:])((?:require|include)(?:_once)?)\b/g)) {
    const start = m.index + m[1].length
    const after = start + m[2].length
    const semi = mask.indexOf(';', after)
    let target = src.slice(after, semi === -1 ? undefined : semi).replace(/\s+/g, '')
    if (target.startsWith('(') && target.endsWith(')')) target = target.slice(1, -1)
    statements.push({ line: src.slice(0, start).split('\n').length, target })
  }
  return statements
}

// Path expressions in Composer's map files, resolved to artifact-relative paths.
const MAP_PATH_EXPR_RE = /(\$vendorDir|\$baseDir)\s*\.\s*'([^']*)'|__DIR__\s*\.\s*'(\/\.\.(?:\/\.\.)?)'\s*\.\s*'([^']*)'/g
const MAP_DEFINITION_LINE_RE = /^\s*\$(?:vendorDir\s*=\s*dirname\(__DIR__\)|baseDir\s*=\s*dirname\(\$vendorDir\))\s*;\s*$/

function resolveMapPath(m) {
  const base = m[1] === '$vendorDir' || m[3] === '/..' ? 'vendor' : '.'
  return posix.normalize(`${base}${m[1] ? m[2] : m[4]}`)
}

/** `'<key>' => <path expression>` entries of a map, as [key, resolved path] pairs. */
function phpMapEntries(text) {
  const entries = []
  for (const line of text.split('\n')) {
    const key = line.match(/^\s*'((?:[^'\\]|\\.)*)'\s*=>/)
    if (!key) continue
    const expr = [...line.matchAll(MAP_PATH_EXPR_RE)]
    if (expr.length !== 1) continue
    entries.push([key[1].replace(/\\(['\\])/g, '$1'), resolveMapPath(expr[0])])
  }
  return entries
}

/** The body of `public static $<name> = array (` … `);` in autoload_static.php, or null. */
function staticArrayBlock(text, name) {
  const m = text.match(new RegExp(`public static \\$${name} = array \\(\\n([\\s\\S]*?)\\n    \\);`))
  return m ? m[1] : null
}

function readJsonOrNull(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return null
  }
}

function describeSetDiff(hits, label, actual, expected) {
  for (const name of [...expected].filter((x) => !actual.has(x)).sort()) hits.push(`${label}${name}: missing`)
  for (const name of [...actual].filter((x) => !expected.has(x)).sort()) hits.push(`${label}${name}: unexpected`)
}

/** The class-declaring directories the authoritative classmap must cover: first-party includes/ and the vendored sek-core. */
const CLASSMAP_COVERED_DIRS = Object.freeze(['includes', SEK_CORE_ARTIFACT_SRC])

/**
 * vendor-tree: everything under vendor/ outside the vendored packages' own
 * trees, which no other rule reads. `options.productionPackages` (REQUIRED, from
 * the plugin composer.lock's `packages`: [{ name, bin?: string[], autoloadFiles?:
 * string[] }]) is the authority; absent, the result is an `error` (fail closed).
 *   File set: vendor/ holds exactly autoload.php, composer/, bin/ (only when a
 *   production package of the lock has a `bin` entry, because Composer then
 *   writes one proxy per entry named for the entry's basename, and writes no
 *   bin/ at all otherwise) and one directory per vendor namespace of the
 *   installed packages; each namespace directory holds exactly its package
 *   directories; vendor/composer/ holds exactly COMPOSER_VENDOR_FILES, all
 *   regular files; vendor/bin/ holds exactly the lock's proxies, all regular
 *   files, each loading only its package's bin file.
 *   Package set: the installed.json package set equals the lock's production
 *   packages, every install path exists, and each installed package's
 *   autoload.files equals the lock's.
 *   Content, choice (i), pure: every require/include in vendor/autoload.php and
 *   in each vendor/composer/*.php loads a Composer file in vendor/composer/ or
 *   is the `$file` variable that Composer feeds from the files map and the
 *   classmap; both files maps (autoload_files.php, autoload_static.php $files)
 *   equal the installed packages' `autoload.files` entries (and the root
 *   composer.json's); every path the maps name exists under includes/,
 *   vendor/composer/ or an installed package; the two classmaps are equal and
 *   cover every class declared under includes/ and under the vendored sek-core
 *   src/; and the loader suffix is the same in autoload.php, autoload_real.php
 *   and autoload_static.php.
 */
export function ruleVendorTree(root, { productionPackages } = {}) {
  if (!Array.isArray(productionPackages)) {
    return result('vendor-tree', [], {
      error:
        'could not run: no productionPackages option (the production packages of the plugin composer.lock); ' +
        'the vendor file set and package set cannot be judged without them',
    })
  }
  const hits = []
  const vendorStat = lstatOrNull(join(root, 'vendor'))
  if (!vendorStat || vendorStat.isSymbolicLink() || !vendorStat.isDirectory()) {
    return result('vendor-tree', ['vendor/: missing or not a real directory'])
  }
  const lockByName = new Map(productionPackages.map((pkg) => [pkg.name, pkg]))
  const binNames = new Set(productionPackages.flatMap((pkg) => (pkg.bin ?? []).map((b) => posix.basename(b))))
  const installed = readJsonOrNull(join(root, 'vendor/composer/installed.json'))
  const packages = installed ? (Array.isArray(installed) ? installed : (installed.packages ?? [])) : null
  const packageDirs = []
  const packageDirByName = new Map()
  const expectedFiles = new Set()
  if (!packages) {
    hits.push('vendor/composer/installed.json: missing or unreadable, so the package set cannot be judged')
  } else {
    describeSetDiff(
      hits,
      'vendor/composer/installed.json: package ',
      new Set(packages.map((pkg) => pkg.name)),
      new Set(lockByName.keys()),
    )
    for (const pkg of packages) {
      const dir = posix.normalize(posix.join('vendor/composer', String(pkg['install-path'] ?? '')))
      if (!/^vendor\/[^/]+\/[^/]+$/.test(dir) || dir.startsWith('vendor/composer/')) {
        hits.push(`vendor/composer/installed.json: ${pkg.name} has install-path ${JSON.stringify(pkg['install-path'] ?? null)}, not vendor/<vendor>/<package>`)
        continue
      }
      if (!isRealDirChain(root, dir)) hits.push(`${dir}: install path of ${pkg.name} is missing or not a real directory`)
      packageDirs.push(dir)
      packageDirByName.set(pkg.name, dir)
      const files = pkg.autoload?.files ?? []
      const lockFiles = lockByName.get(pkg.name)?.autoloadFiles
      if (lockFiles && JSON.stringify([...files].sort()) !== JSON.stringify([...lockFiles].sort())) {
        hits.push(
          `vendor/composer/installed.json: ${pkg.name} autoload.files is ${JSON.stringify(files)}, the lock has ${JSON.stringify(lockFiles)}`,
        )
      }
      for (const file of files) expectedFiles.add(posix.normalize(posix.join(dir, file)))
    }
  }
  const rootComposer = readJsonOrNull(join(root, GENERATED_COMPOSER_JSON))
  for (const file of rootComposer?.autoload?.files ?? []) expectedFiles.add(posix.normalize(file))

  // File set: vendor/, each namespace directory, vendor/composer/, vendor/bin/.
  const namespaces = new Map()
  for (const dir of packageDirs) {
    const [, ns, name] = dir.split('/')
    if (!namespaces.has(ns)) namespaces.set(ns, new Set())
    namespaces.get(ns).add(name)
  }
  const listDir = (rel) => new Set(readdirSync(join(root, rel)))
  describeSetDiff(
    hits,
    'vendor/',
    listDir('vendor'),
    new Set(['autoload.php', 'composer', ...(binNames.size > 0 ? ['bin'] : []), ...namespaces.keys()]),
  )
  for (const [ns, names] of namespaces) {
    if (isRealDirChain(root, `vendor/${ns}`)) describeSetDiff(hits, `vendor/${ns}/`, listDir(`vendor/${ns}`), names)
  }
  if (!lstatOrNull(join(root, 'vendor/autoload.php'))?.isFile()) hits.push('vendor/autoload.php: missing or not a regular file')
  if (binNames.size > 0) {
    if (isRealDirChain(root, 'vendor/bin')) {
      describeSetDiff(hits, 'vendor/bin/', listDir('vendor/bin'), binNames)
      for (const name of binNames) {
        const st = lstatOrNull(join(root, 'vendor/bin', name))
        if (st && !st.isFile()) hits.push(`vendor/bin/${name}: not a regular file`)
      }
    } else {
      hits.push('vendor/bin/: missing or not a real directory (the lock has production packages with a bin entry)')
    }
  }
  const composerDirOk = isRealDirChain(root, 'vendor/composer')
  if (composerDirOk) {
    describeSetDiff(hits, 'vendor/composer/', listDir('vendor/composer'), new Set(COMPOSER_VENDOR_FILES))
    for (const name of COMPOSER_VENDOR_FILES) {
      const st = lstatOrNull(join(root, 'vendor/composer', name))
      if (st && !st.isFile()) hits.push(`vendor/composer/${name}: not a regular file`)
    }
  } else {
    hits.push('vendor/composer/: missing or not a real directory')
  }
  if (!composerDirOk) return result('vendor-tree', hits)

  const read = (rel) => (lstatOrNull(join(root, rel))?.isFile() ? readFileSync(join(root, rel), 'utf8') : null)

  // Content: each bin proxy loads only its own package's bin file.
  for (const pkg of productionPackages) {
    const dir = packageDirByName.get(pkg.name)
    for (const bin of pkg.bin ?? []) {
      const rel = `vendor/bin/${posix.basename(bin)}`
      const src = read(rel)
      if (src === null || !dir) continue
      const wanted = `'/..'.'/${posix.relative('vendor', dir)}/${bin}'`
      for (const { line, target } of phpIncludeStatements(src)) {
        if (target !== `__DIR__.${wanted}` && target !== `"phpvfscomposer://".__DIR__.${wanted}`) {
          hits.push(`${rel}:${line}: loads ${target} (a bin proxy may load only ${dir}/${bin})`)
        }
      }
    }
  }

  // Content: require/include targets.
  const loaderFiles = ['vendor/autoload.php', ...COMPOSER_VENDOR_FILES.filter((f) => f.endsWith('.php')).map((f) => `vendor/composer/${f}`)]
  for (const rel of loaderFiles) {
    const src = read(rel)
    if (src === null) continue
    for (const { line, target } of phpIncludeStatements(src)) {
      if (target === '$file') continue
      const m = target.match(/^__DIR__\.'([^']*)'$/) ?? target.match(/^\$vendorDir\.'([^']*)'$/)
      const base = target.startsWith('$vendorDir') ? 'vendor' : posix.dirname(rel)
      const resolved = m ? posix.normalize(`${base}${m[1]}`) : null
      const ok =
        resolved !== null &&
        posix.dirname(resolved) === 'vendor/composer' &&
        COMPOSER_VENDOR_FILES.includes(posix.basename(resolved)) &&
        resolved.endsWith('.php')
      if (!ok) {
        hits.push(
          `${rel}:${line}: loads ${target} (Composer's loader may load only its own vendor/composer/ files, ` +
            'the files-map entries and classmap targets)',
        )
      }
    }
  }

  // Content: loader suffix.
  const suffixes = new Map([
    ['vendor/autoload.php', read('vendor/autoload.php')?.match(/ComposerAutoloaderInit(\w+)::getLoader\(\)/)?.[1]],
    ['vendor/composer/autoload_real.php (class)', read('vendor/composer/autoload_real.php')?.match(/class ComposerAutoloaderInit(\w+)/)?.[1]],
    ['vendor/composer/autoload_real.php (static initializer)', read('vendor/composer/autoload_real.php')?.match(/ComposerStaticInit(\w+)::getInitializer/)?.[1]],
    ['vendor/composer/autoload_static.php', read('vendor/composer/autoload_static.php')?.match(/class ComposerStaticInit(\w+)/)?.[1]],
  ])
  if (new Set(suffixes.values()).size !== 1 || [...suffixes.values()].includes(undefined)) {
    hits.push(
      `vendor/composer: the loader suffix differs or is missing (${[...suffixes].map(([k, v]) => `${k}: ${v ?? 'none'}`).join('; ')})`,
    )
  }

  // Content: every path the maps name, inside an allowed root and present. In
  // the wporg channel a map entry for a file under includes/Updater/ (not
  // shipped) fails here: its path is not in the artifact.
  const allowedRoots = ['includes', 'vendor/composer', ...packageDirs]
  const inAllowedRoot = (p) => allowedRoots.some((r) => p === r || p.startsWith(`${r}/`))
  for (const name of COMPOSER_MAP_FILES) {
    const rel = `vendor/composer/${name}`
    const src = read(rel)
    if (src === null) continue
    src.split('\n').forEach((line, i) => {
      if (MAP_DEFINITION_LINE_RE.test(line)) return
      for (const m of line.matchAll(MAP_PATH_EXPR_RE)) {
        const p = resolveMapPath(m)
        if (!inAllowedRoot(p)) hits.push(`${rel}:${i + 1}: names ${p}, outside includes/, vendor/composer/ and the installed packages`)
        else if (!lstatOrNull(join(root, p))) hits.push(`${rel}:${i + 1}: names ${p}, which is not in the artifact`)
      }
      if (/\$vendorDir|\$baseDir|__DIR__/.test(line.replace(MAP_PATH_EXPR_RE, ''))) {
        hits.push(`${rel}:${i + 1}: a path expression vendor-tree does not recognise`)
      }
    })
  }

  // Content: the files maps load exactly the installed packages' autoload files.
  const staticText = read('vendor/composer/autoload_static.php') ?? ''
  const filesMaps = [
    ['vendor/composer/autoload_files.php', read('vendor/composer/autoload_files.php') ?? ''],
    ['vendor/composer/autoload_static.php $files', staticArrayBlock(staticText, 'files') ?? ''],
  ]
  for (const [label, text] of filesMaps) {
    describeSetDiff(hits, `${label}: entry `, new Set(phpMapEntries(text).map(([, p]) => p)), expectedFiles)
  }

  // Content: the two classmaps agree and cover every class declared under
  // includes/ and the vendored sek-core src/.
  const classmap = new Map(phpMapEntries(read('vendor/composer/autoload_classmap.php') ?? ''))
  const staticClassmap = new Map(phpMapEntries(staticArrayBlock(staticText, 'classMap') ?? ''))
  for (const [fqcn, path] of classmap) {
    if (staticClassmap.get(fqcn) !== path) hits.push(`vendor/composer/autoload_static.php $classMap: ${fqcn} does not match autoload_classmap.php`)
  }
  for (const fqcn of staticClassmap.keys()) {
    if (!classmap.has(fqcn)) hits.push(`vendor/composer/autoload_classmap.php: ${fqcn} is missing (it is in autoload_static.php)`)
  }
  for (const dirRel of CLASSMAP_COVERED_DIRS) {
    if (!isRealDirChain(root, dirRel)) continue
    for (const { fqcn, fileRel } of declaredSymbols(root, dirRel)) {
      if (classmap.get(fqcn) !== fileRel) {
        hits.push(`vendor/composer/autoload_classmap.php: ${fqcn} (${fileRel}) is not mapped to its file (the classmap is authoritative)`)
      }
    }
  }
  return result('vendor-tree', hits)
}

function rulePremiumDenylist(entries, readLines, options) {
  const tierA = options.tierAIdentifiers ?? TIER_A_IDENTIFIERS
  const tierB = options.tierBTokens ?? TIER_B_TOKENS
  const allowlist = options.tierBAllowlist ?? TIER_B_ALLOWLIST
  const tierARe = tierA.length
    ? new RegExp(`(?<![A-Za-z0-9_$])(${tierA.map(escapeRe).join('|')})(?![A-Za-z0-9_$])`, 'g')
    : null

  const hits = []
  const candidates = [] // Tier B hits, before the allowlist
  for (const e of entries) {
    if (e.type !== 'file') continue
    const lines = readLines(e)
    if (!lines) continue
    if (tierARe && e.rel.startsWith('dist/') && /\.(js|css)$/.test(e.rel)) {
      lines.forEach((line, i) => {
        tierARe.lastIndex = 0
        const seen = new Set()
        for (const m of line.matchAll(tierARe)) {
          if (seen.has(m[1])) continue
          seen.add(m[1])
          hits.push(`${e.rel}:${i + 1}: [tier A ${m[1]}] ${excerpt(line, m.index)}`)
        }
      })
    }
    if (inThirdPartyVendor(e.rel)) continue
    lines.forEach((line, i) => {
      for (const token of tierB) {
        const at = line.indexOf(token)
        if (at === -1) continue
        candidates.push({ path: e.rel, token, trimmed: line.trim(), lineNo: i + 1, text: excerpt(line, at) })
      }
    })
  }

  const allowlisted = []
  const groups = new Map()
  for (const c of candidates) {
    const key = JSON.stringify([c.path, c.token, c.trimmed])
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(c)
  }
  for (const group of groups.values()) {
    const first = group[0]
    const entry = allowlist.find((a) => a.path === first.path && a.token === first.token && a.line === first.trimmed)
    if (entry && entry.count === group.length) {
      for (const c of group) allowlisted.push(`${c.path}:${c.lineNo}: [${c.token}] ${c.text} -- ${entry.reason}`)
    } else {
      for (const c of group) {
        const why = entry ? ` (allowlist expects ${entry.count} such line(s), found ${group.length})` : ''
        hits.push(`${c.path}:${c.lineNo}: [tier B ${c.token}] ${c.text}${why}`)
      }
    }
  }
  return result('premium-denylist', hits, { allowlisted })
}

const URL_RE = new RegExp(
  '[a-z][a-z0-9+.-]*://(?:localhost|(?:[a-z0-9-]+\\.)*example\\.invalid|(?:[a-z0-9-]+\\.)*example\\.com)(?::\\d+)?(?![A-Za-z0-9_-]|\\.[A-Za-z0-9])',
  'gi',
)

// Scope: every text file outside third-party vendor/ (the Tier B scope), so a
// placeholder URL can never ship in any shipped file class: PHP, readme.txt,
// dist/, and also the starter YAML copied into themes, the demo fixtures
// imported as posts, configs/, schemas/, languages/ and assets/. Binary files
// (a NUL in the first 8 KB) are skipped by the reader.
export function rulePlaceholderUrls(entries, readLines, options) {
  const allowlist = options.placeholderAllowlist ?? PLACEHOLDER_ALLOWLIST
  const scanned = []
  for (const e of entries) {
    if (e.type !== 'file' || inThirdPartyVendor(e.rel)) continue
    const lines = readLines(e)
    if (lines) scanned.push({ rel: e.rel, lines })
  }

  const excused = new Set() // "path:lineNo"
  const allowlisted = []
  for (const entry of allowlist) {
    const re = globToRegExp(entry.path)
    const matches = []
    for (const f of scanned) {
      if (!re.test(f.rel)) continue
      f.lines.forEach((line, i) => {
        if (line.includes(entry.shape)) matches.push({ rel: f.rel, lineNo: i + 1, line })
      })
    }
    if (matches.length === entry.count) {
      for (const m of matches) {
        excused.add(`${m.rel}:${m.lineNo}`)
        allowlisted.push(`${m.rel}:${m.lineNo}: ${excerpt(m.line, m.line.indexOf(entry.shape))} -- ${entry.reason}`)
      }
    }
  }

  const hits = []
  for (const f of scanned) {
    f.lines.forEach((line, i) => {
      if (excused.has(`${f.rel}:${i + 1}`)) return
      const first = line.matchAll(URL_RE).next()
      if (!first.done) hits.push(`${f.rel}:${i + 1}: ${excerpt(line, first.value.index)}`)
    })
  }
  return result('placeholder-urls', hits, { allowlisted })
}

export function result(name, hits, extra = {}) {
  const { error = null, allowlisted = [] } = extra
  const status = error ? 'error' : hits.length > 0 ? 'fail' : 'pass'
  return { name, status, hits, allowlisted, ...(error ? { message: error } : {}) }
}

/**
 * The channel rules inspectPackage judges by, or the could-not-run message.
 * `options.channelRulesOverride` (a channelRules()-shaped object) is a
 * test-only seam, used to prove the requiredPaths mechanism with a list the
 * real channel rules do not hold; the CLI never passes it.
 */
function resolveInspectRules(options) {
  if (options.channelRulesOverride) return { rules: options.channelRulesOverride, channelError: null }
  if (options.channel === undefined || options.channel === null) {
    return {
      rules: null,
      channelError:
        'could not run: no channel given (inspectPackage needs options.channel, github or wporg); ' +
        'the channel-dependent checks fail closed instead of guessing a channel',
    }
  }
  try {
    return { rules: channelRules(options.channel), channelError: null }
  } catch (err) {
    return { rules: null, channelError: `could not run: ${err.message}` }
  }
}

/**
 * Pure inspection of an artifact directory: no subprocess, no network.
 * Returns one result per rule (RULE_NAMES order): { name, status:
 * 'pass'|'fail'|'error', hits, allowlisted, message? }. `options`: channel
 * (REQUIRED: 'github' or 'wporg'; absent or unknown, main-file and updater
 * report `error`), devPackageNames, productionPackages (the lock's production
 * packages, REQUIRED: absent, vendor-tree reports `error`), tierAIdentifiers, tierBTokens,
 * tierBAllowlist, placeholderAllowlist (defaults are the real ones), and the
 * test-only channelRulesOverride.
 */
export function inspectPackage(dir, options = {}) {
  const root = resolve(dir)
  const rootStat = lstatOrNull(root)
  if (!rootStat || !rootStat.isDirectory()) {
    throw new Error(`artifact directory not found: ${root}`)
  }
  const entries = walk(root)
  const readLines = createReader()
  const { rules, channelError } = resolveInspectRules(options)
  return [
    ruleMainFile(root, rules, channelError),
    ruleNoSourceMaps(entries, readLines),
    ruleNoDevCruft(entries),
    ruleNoSymlinks(entries),
    ruleVendorNoDev(root, options),
    ruleVendorTree(root, options),
    rulePremiumDenylist(entries, readLines, options),
    rulePlaceholderUrls(entries, readLines, options),
    ruleUpdater(root, entries, rules, channelError),
  ]
}

// ---------------------------------------------------------------------------
// Source parity (compares the copied, non-dist/ content against its sources;
// enumerating the kept tracked set needs git, so that part is CLI-only)
// ---------------------------------------------------------------------------

/** Files (and symlinks) under `dir`, rel → walk entry; empty if `dir` is not a real directory. */
export function collectFiles(dir, skip = () => false) {
  const files = new Map()
  if (!lstatOrNull(dir)?.isDirectory()) return files
  for (const e of walk(dir)) {
    if (e.type === 'dir' || skip(e.rel)) continue
    files.set(e.rel, e)
  }
  return files
}

function isRealDirChain(root, rel) {
  let current = root
  for (const part of rel.split('/')) {
    current = join(current, part)
    const st = lstatOrNull(current)
    if (!st || st.isSymbolicLink() || !st.isDirectory()) return false
  }
  return true
}

/**
 * Compares artifact files (rel → walk entry) with source files (rel → abs
 * path) by set and bytes. Hits are prefixed with `prefix` (the artifact-side
 * location) and name `label` (the source).
 */
export function compareFileSets(hits, artifactFiles, sourceFiles, prefix, label) {
  for (const rel of [...sourceFiles.keys()].sort()) {
    if (!artifactFiles.has(rel)) hits.push(`${prefix}${rel}: missing from the artifact (present in ${label})`)
  }
  for (const rel of [...artifactFiles.keys()].sort()) {
    const entry = artifactFiles.get(rel)
    if (!sourceFiles.has(rel)) {
      hits.push(`${prefix}${rel}: extra in the artifact (not in ${label})`)
      continue
    }
    if (entry.type === 'symlink') {
      hits.push(`${prefix}${rel}: is a symlink in the artifact, expected a copy of ${label}`)
      continue
    }
    const sourcePath = sourceFiles.get(rel)
    if (!lstatOrNull(sourcePath)?.isFile()) {
      hits.push(`${prefix}${rel}: ${label} has no regular file at this path to compare with`)
    } else if (!readFileSync(entry.abs).equals(readFileSync(sourcePath))) {
      hits.push(`${prefix}${rel}: content differs from ${label}`)
    }
  }
}

// The one plugin-root file package:free generates rather than copies.
export const GENERATED_COMPOSER_JSON = 'composer.json'

/**
 * The generated root composer.json must exist as a regular file and be
 * byte-equal to `expectedText` (the packager's production projection of the
 * plugin's committed composer.json). A mismatch names any non-production keys
 * it carries (repositories, require-dev, …).
 */
function compareComposerManifest(hits, root, expectedText) {
  const rel = GENERATED_COMPOSER_JSON
  const st = lstatOrNull(join(root, rel))
  if (!st) {
    hits.push(
      `${rel}: missing from the artifact (package:free generates a production-only manifest; ` +
        'without it Plugin Check reports missing_composer_json_file)',
    )
    return
  }
  if (st.isSymbolicLink() || !st.isFile()) {
    hits.push(`${rel}: is not a regular file in the artifact, expected the generated production manifest`)
    return
  }
  const actual = readFileSync(join(root, rel), 'utf8')
  if (actual === expectedText) return
  let detail = 'content differs from the production projection of the plugin composer.json'
  try {
    const parsed = JSON.parse(actual)
    const extra = Object.keys(parsed ?? {}).filter((key) => !PRODUCTION_COMPOSER_KEYS.includes(key))
    if (extra.length > 0) detail += ` (carries non-production keys: ${extra.join(', ')})`
  } catch {
    detail += ' (not valid JSON)'
  }
  hits.push(`${rel}: ${detail}`)
}

/**
 * Pure source-parity comparison (no subprocess):
 *   - the artifact's files outside dist/ and vendor/, other than the generated
 *     root composer.json, must be exactly `keptRelPaths` (the packager's kept
 *     tracked set, relative to the plugin root), each byte-equal to
 *     `pluginDir/<rel>`;
 *   - the root composer.json must be byte-equal to
 *     productionComposerJsonText(`pluginDir/composer.json`);
 *   - SEK_CORE_ARTIFACT_SRC must hold exactly the files of `sekCoreSrcDir`,
 *     byte-equal.
 * Returns an `error` result when either source directory is missing, or the
 * plugin's composer.json is missing or cannot be projected.
 *
 * `rules` (OPTIONAL, default null: the channel-free comparison above, exactly
 * as before psl-3-1) is a channelRules() object; the CLI always passes one.
 * With it, the kept set is filtered by filterKeptForChannel (an artifact file
 * under an excluded prefix fails, named as excluded), and when the channel has
 * a headerLine the main file must equal insertChannelHeader(<source main
 * file>, rules): the packager's own transform, never a second implementation.
 * A source main file the transform refuses is an `error` result.
 */
export function compareSource(artifactDir, pluginDir, keptRelPaths, sekCoreSrcDir, rules = null) {
  for (const [what, dir] of [
    ['plugin source directory', pluginDir],
    ['sek-core source directory', sekCoreSrcDir],
  ]) {
    if (!lstatOrNull(dir)?.isDirectory()) {
      return result('source-parity', [], { error: `could not run: ${what} not found: ${dir}` })
    }
  }
  let channelKept = keptRelPaths
  let expectedMain = null
  if (rules) {
    channelKept = filterKeptForChannel(keptRelPaths, rules).kept
    if (rules.headerLine !== null && channelKept.includes(PLUGIN_MAIN_FILE)) {
      const sourceMain = join(pluginDir, PLUGIN_MAIN_FILE)
      try {
        expectedMain = Buffer.from(insertChannelHeader(readFileSync(sourceMain, 'utf8'), rules), 'utf8')
      } catch (err) {
        return result('source-parity', [], {
          error: `could not run: cannot apply the ${rules.channel} main-file transform to ${sourceMain}: ${err.message}`,
        })
      }
    }
  }
  let expectedComposerText
  try {
    expectedComposerText = productionComposerJsonText(readFileSync(join(pluginDir, GENERATED_COMPOSER_JSON), 'utf8'))
  } catch (err) {
    return result('source-parity', [], {
      error: `could not run: cannot project ${join(pluginDir, GENERATED_COMPOSER_JSON)}: ${err.message}`,
    })
  }
  const root = resolve(artifactDir)
  const hits = []

  const artifactCopied = collectFiles(
    root,
    (rel) => rel.startsWith('dist/') || rel.startsWith('vendor/') || rel === GENERATED_COMPOSER_JSON,
  )
  const kept = new Map(channelKept.map((rel) => [rel, join(pluginDir, rel)]))
  if (rules) {
    for (const rel of [...artifactCopied.keys()].sort()) {
      const prefix = rules.excludedRelPrefixes.find((p) => rel.startsWith(p))
      if (!prefix) continue
      hits.push(`${rel}: in the artifact, but the ${rules.channel} channel excludes ${prefix}`)
      artifactCopied.delete(rel)
    }
  }
  if (expectedMain) {
    const entry = artifactCopied.get(PLUGIN_MAIN_FILE)
    artifactCopied.delete(PLUGIN_MAIN_FILE)
    kept.delete(PLUGIN_MAIN_FILE)
    const transformed = `the tracked plugin source with the ${rules.channel} header line inserted after "${rules.headerAfter}"`
    if (!entry) hits.push(`${PLUGIN_MAIN_FILE}: missing from the artifact (present in the tracked plugin source)`)
    else if (entry.type === 'symlink') hits.push(`${PLUGIN_MAIN_FILE}: is a symlink in the artifact, expected ${transformed}`)
    else if (!readFileSync(entry.abs).equals(expectedMain)) hits.push(`${PLUGIN_MAIN_FILE}: content differs from ${transformed}`)
  }
  compareFileSets(hits, artifactCopied, kept, '', 'the tracked plugin source')
  compareComposerManifest(hits, root, expectedComposerText)

  // A symlinked sek-core (or src) is not walked: its files all report missing,
  // co-firing with vendor-no-dev, which names the symlink.
  const artifactCore = isRealDirChain(root, SEK_CORE_ARTIFACT_SRC)
    ? collectFiles(join(root, SEK_CORE_ARTIFACT_SRC))
    : new Map()
  const sourceCore = new Map([...collectFiles(sekCoreSrcDir).values()].map((e) => [e.rel, e.abs]))
  compareFileSets(hits, artifactCore, sourceCore, `${SEK_CORE_ARTIFACT_SRC}/`, 'packages/sek-core/src')

  return result('source-parity', hits)
}

// ---------------------------------------------------------------------------
// Inclusion (every PHP file on disk that would ship if git tracked it)
// ---------------------------------------------------------------------------

/**
 * The inclusion domain, sorted plugin-relative paths: every `*.php` file under
 * each KEEP_TOP_LEVEL directory plus the KEEP_TOP_LEVEL root `*.php` file(s),
 * walked ON DISK (a file counts whether git tracks it, ignores it or neither;
 * a symlink named *.php counts), minus the channel's excludedRelPrefixes and
 * minus isHardExcluded paths. Pure: filesystem reads only, no subprocess.
 * Empty when `pluginDir` is not a directory.
 */
export function inclusionDomain(pluginDir, rules) {
  const rels = []
  for (const top of KEEP_TOP_LEVEL) {
    const st = lstatOrNull(join(pluginDir, top))
    if (!st) continue
    if (st.isDirectory()) {
      for (const e of walk(join(pluginDir, top))) {
        if (e.type !== 'dir' && e.rel.endsWith('.php')) rels.push(`${top}/${e.rel}`)
      }
    } else if (top.endsWith('.php')) {
      rels.push(top)
    }
  }
  return rels
    .filter((rel) => !rules.excludedRelPrefixes.some((prefix) => rel.startsWith(prefix)) && !isHardExcluded(rel))
    .sort()
}

/**
 * Pure inclusion comparison (no subprocess): every file of
 * inclusionDomain(pluginDir, channelRules(channel)) must exist in the artifact
 * (present in any form: a symlink is no-symlinks' and source-parity's to
 * name). `options.tracked` (optional: the plugin-relative tracked paths, from
 * the CLI's `git ls-files`) only decides the wording of each hit, naming
 * whether git tracks the file. An unknown channel or a missing plugin
 * directory is an `error` result.
 */
export function compareInclusion(artifactDir, pluginDir, channel, { tracked = null } = {}) {
  let rules
  try {
    rules = channelRules(channel)
  } catch (err) {
    return result('inclusion', [], { error: `could not run: ${err.message}` })
  }
  if (!lstatOrNull(pluginDir)?.isDirectory()) {
    return result('inclusion', [], { error: `could not run: plugin source directory not found: ${pluginDir}` })
  }
  const root = resolve(artifactDir)
  const trackedSet = tracked === null ? null : new Set(tracked)
  const hits = []
  for (const rel of inclusionDomain(pluginDir, rules)) {
    if (lstatOrNull(join(root, rel))) continue
    const git = trackedSet === null ? 'tracking unknown' : trackedSet.has(rel) ? 'tracked by git' : 'NOT tracked by git (untracked or ignored)'
    hits.push(`${rel}: PHP file in the plugin source (${git}) that the ${rules.channel} build would ship, absent from the artifact`)
  }
  return result('inclusion', hits)
}

// ---------------------------------------------------------------------------
// Freshness (compares dist/ against a fresh build; the build itself is CLI-only)
// ---------------------------------------------------------------------------

const MAPPING_COMMENT_LINE_RE = /^[ \t]*(?:\/\/# sourceMappingURL=.*|\/\*# sourceMappingURL=.*?\*\/)[ \t]*\r?\n?$/gm

function distContent(entry) {
  if (entry.type === 'symlink') return Buffer.from(`symlink:${entry.abs}`)
  const buf = readFileSync(entry.abs)
  if (/\.(js|css)$/.test(entry.rel)) return Buffer.from(buf.toString('utf8').replace(MAPPING_COMMENT_LINE_RE, ''))
  return buf
}

/**
 * Compares two dist trees by file SET and CONTENT (never remembered names),
 * with sourceMappingURL comment lines normalised away. The fresh-build side
 * ignores every file package:free strips (isStrippedDistPath: *.map, vite.svg,
 * sprites/test-icons.svg). The artifact side ignores only *.map (no-source-maps
 * owns those), so a stripped file that reappears in the artifact fails.
 */
export function compareDist(artifactDist, buildDist) {
  const a = collectFiles(artifactDist, (rel) => rel.endsWith('.map'))
  const b = collectFiles(buildDist, isStrippedDistPath)
  const hits = []
  for (const rel of [...b.keys()].sort()) {
    if (!a.has(rel)) hits.push(`${rel}: missing from the artifact (present in a fresh build)`)
  }
  for (const rel of [...a.keys()].sort()) {
    if (!b.has(rel)) {
      hits.push(
        isStrippedDistPath(rel)
          ? `${rel}: extra in the artifact (stripped by package:free)`
          : `${rel}: extra in the artifact (absent from a fresh build)`,
      )
    } else if (!distContent(a.get(rel)).equals(distContent(b.get(rel)))) {
      hits.push(`${rel}: content differs from a fresh build`)
    }
  }
  return result('freshness', hits)
}

// ---------------------------------------------------------------------------
// Exit code and report (pure)
// ---------------------------------------------------------------------------

/** 2 if any rule could not run, else 1 if any (non-bypassed) rule failed, else 0. */
export function exitCodeFor(results, { allowPlaceholderUrls = false } = {}) {
  if (results.some((r) => r.status === 'error')) return 2
  const failing = results.filter((r) => r.status === 'fail' && !(allowPlaceholderUrls && r.name === 'placeholder-urls'))
  return failing.length > 0 ? 1 : 0
}

export function formatReport(results, { allowPlaceholderUrls = false } = {}) {
  const lines = []
  const allowlisted = []
  for (const r of results) {
    const bypassed = allowPlaceholderUrls && r.name === 'placeholder-urls'
    const label = r.status === 'error' ? 'ERROR' : bypassed ? 'BYPASSED' : r.status === 'fail' ? 'FAIL' : 'PASS'
    lines.push(`${label} ${r.name}`)
    if (r.message) lines.push(`  ${r.message}`)
    for (const h of r.hits) lines.push(`  ${h}`)
    if (bypassed) {
      lines.push(
        '  ================================================================',
        '  WARNING: placeholder-URL rule bypassed (--allow-placeholder-urls) — this run is not releasable',
        '  The hits above are real. This artifact must not be submitted.',
        '  ================================================================',
      )
    }
    for (const a of r.allowlisted ?? []) allowlisted.push(`  [${r.name}] ${a}`)
  }
  if (allowlisted.length > 0) {
    lines.push('', 'Allowlisted (excused, with reasons):', ...allowlisted)
  }
  const code = exitCodeFor(results, { allowPlaceholderUrls })
  const failing = results
    .filter((r) => r.status === 'fail' && !(allowPlaceholderUrls && r.name === 'placeholder-urls'))
    .map((r) => r.name)
  const errored = results.filter((r) => r.status === 'error').map((r) => r.name)
  lines.push('')
  if (code === 2) {
    lines.push(`COULD NOT RUN: ${errored.join(', ')}${failing.length ? `; also failing: ${failing.join(', ')}` : ''}`)
  } else if (code === 1) {
    lines.push(`FAILED rules: ${failing.join(', ')}`)
  } else {
    lines.push(allowPlaceholderUrls ? 'OK (placeholder-urls BYPASSED, not releasable)' : 'OK: every rule passed')
  }
  return { text: lines.join('\n'), code }
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function errorResult(name, message) {
  return { name, status: 'error', hits: [], allowlisted: [], message }
}

/**
 * The CLI's argument contract, pure: exactly one --channel=<github|wporg>
 * (splitChannelArg, shared with the packager: a missing, valueless, unknown or
 * repeated --channel throws a PackageFreeError), then an optional positional
 * artifactDir (default channelOutputs(channel).tree) and the optional
 * --allow-placeholder-urls flag.
 *
 * @param {string[]} argv
 */
export function parseCheckArgs(argv) {
  const { channel, rest } = splitChannelArg(argv)
  const allowPlaceholderUrls = rest.includes('--allow-placeholder-urls')
  const positional = rest.filter((a) => !a.startsWith('--'))
  return { channel, artifactDir: resolve(positional[0] ?? channelOutputs(channel).tree), allowPlaceholderUrls }
}

async function main(argv) {
  let parsed
  try {
    parsed = parseCheckArgs(argv)
  } catch (err) {
    if (!(err instanceof PackageFreeError)) throw err
    console.error(`check-package: could not run: ${err.message}`)
    console.error('Usage: node scripts/check-package.mjs --channel=<github|wporg> [artifactDir] [--allow-placeholder-urls]')
    return 2
  }
  const { channel, artifactDir, allowPlaceholderUrls } = parsed
  const rules = channelRules(channel)

  if (!lstatOrNull(artifactDir)?.isDirectory()) {
    console.error(`check-package: artifact directory not found: ${artifactDir}`)
    console.error(`Run "npm run package:free -- --channel=${channel}" first to produce ${channelOutputs(channel).tree}/.`)
    return 2
  }
  console.log(`check-package: judging ${artifactDir} as the ${channel} channel's artifact`)

  const results = []
  let devPackageNames = []
  let productionPackages
  try {
    const lock = JSON.parse(readFileSync(join(FREE_PLUGIN_DIR, 'composer.lock'), 'utf8'))
    devPackageNames = (lock['packages-dev'] ?? []).map((p) => p.name)
    productionPackages = (lock.packages ?? []).map((p) => ({
      name: p.name,
      bin: p.bin ?? [],
      autoloadFiles: p.autoload?.files ?? [],
    }))
  } catch (err) {
    results.push(errorResult('dev-package-names', `could not read the packages from composer.lock: ${err.message}`))
  }
  try {
    results.push(...inspectPackage(artifactDir, { devPackageNames, productionPackages, channel }))
  } catch (err) {
    results.push(errorResult('inspect', err.message))
  }

  try {
    const { stdout } = await execFileAsync('git', ['-C', REPO_ROOT, 'ls-files', '-z', '--', FREE_PLUGIN_REL], {
      maxBuffer: MAX_BUFFER,
    })
    const tracked = stdout
      .split('\0')
      .filter(Boolean)
      .map((repoRel) => posix.relative(FREE_PLUGIN_REL, repoRel))
    const { kept } = classifyTrackedPaths(tracked)
    results.push(compareSource(artifactDir, FREE_PLUGIN_DIR, kept, SEK_CORE_SRC_DIR, rules))
    results.push(compareInclusion(artifactDir, FREE_PLUGIN_DIR, channel, { tracked }))
  } catch (err) {
    const message = `could not run: ${String(err.stderr || err.message).trim().slice(0, 500)}`
    results.push(errorResult('source-parity', message), errorResult('inclusion', message))
  }

  const viteKeys = viteEnvKeys(process.env)
  if (viteKeys.length > 0) {
    results.push(
      errorResult(
        'env-guard',
        `could not run the freshness rebuild: VITE_* variables are set in the environment (${viteKeys.join(', ')}); ` +
          'Vite would copy them into the rebuilt bundle. Unset them and re-run.',
      ),
    )
  } else {
    try {
      await execFileAsync('npm', ['run', 'build:free'], { cwd: REPO_ROOT, maxBuffer: MAX_BUFFER })
      const buildDist = join(FREE_PLUGIN_DIR, 'dist')
      if (!existsSync(buildDist)) throw new Error(`build:free produced no ${buildDist}`)
      results.push(compareDist(join(artifactDir, 'dist'), buildDist))
    } catch (err) {
      const tail = `${err.stdout ?? ''}${err.stderr ?? ''}`.trim().split('\n').slice(-8).join('\n    ')
      const detail = tail || String(err.message).slice(0, 500)
      results.push(errorResult('freshness', `could not run: "npm run build:free" failed:\n    ${detail}`))
    }
  }

  const report = formatReport(results, { allowPlaceholderUrls })
  console.log(report.text)
  if (report.code === 2) console.error(`Run "npm run package:free -- --channel=${channel}" if the artifact is missing or stale.`)
  return report.code
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code
    },
    (err) => {
      console.error(`check-package: ${err.stack ?? err}`)
      process.exitCode = 2
    },
  )
}
