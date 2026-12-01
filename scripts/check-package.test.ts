// @vitest-environment node
//
// Tests for scripts/check-package.mjs. Every case builds a synthetic artifact
// tree in a mkdtemp dir (removed afterEach); nothing here points at build/ or
// the real plugin. The denylisted tokens, the `Update URI` field name and the
// Plugin Check updater patterns are imported from the module or built at
// runtime, so this file never carries the strings it bans. The only real files
// read are site/composer.json and the installed Plugin Check source (both
// read-only, to pin the transcription), and the CLI cases run the script
// against a scratch dir with an args array, where it refuses before any build.
import { execFile } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';
import * as checker from './check-package.mjs';
import * as packager from './package-free.mjs';

interface RuleResult {
  name: string;
  status: 'pass' | 'fail' | 'error';
  hits: string[];
  allowlisted: string[];
  message?: string;
}

const {
  inspectPackage,
  compareDist,
  compareSource,
  exitCodeFor,
  formatReport,
  RULE_NAMES,
  CLI_RULE_NAMES,
  SEK_CORE_ARTIFACT_SRC,
  TIER_A_IDENTIFIERS,
  TIER_B_TOKENS,
  TIER_B_ALLOWLIST,
  PLACEHOLDER_ALLOWLIST,
  UPDATER_PATTERNS,
  UPDATER_FILE_PATTERN,
  PLUGIN_CHECK_VERSION,
  parseCheckArgs,
  COMPOSER_VENDOR_FILES,
  compareInclusion,
  inclusionDomain,
} = checker as {
  inspectPackage: (dir: string, options?: Record<string, unknown>) => RuleResult[];
  compareDist: (a: string, b: string) => RuleResult;
  compareSource: (
    artifactDir: string,
    pluginDir: string,
    keptRelPaths: string[],
    sekCoreSrcDir: string,
    rules?: ChannelRules | null,
  ) => RuleResult;
  exitCodeFor: (results: Array<Pick<RuleResult, 'name' | 'status'>>, o?: { allowPlaceholderUrls?: boolean }) => number;
  formatReport: (results: RuleResult[], o?: { allowPlaceholderUrls?: boolean }) => { text: string; code: number };
  RULE_NAMES: string[];
  CLI_RULE_NAMES: string[];
  SEK_CORE_ARTIFACT_SRC: string;
  TIER_A_IDENTIFIERS: string[];
  TIER_B_TOKENS: string[];
  TIER_B_ALLOWLIST: Array<{ path: string; token: string; line: string; count: number; reason: string }>;
  PLACEHOLDER_ALLOWLIST: Array<{ path: string; shape: string; count: number; reason: string }>;
  UPDATER_PATTERNS: readonly UpdaterPattern[];
  UPDATER_FILE_PATTERN: UpdaterPattern;
  PLUGIN_CHECK_VERSION: string;
  parseCheckArgs: (argv: string[]) => { channel: string; artifactDir: string; allowPlaceholderUrls: boolean };
  COMPOSER_VENDOR_FILES: readonly string[];
  compareInclusion: (artifactDir: string, pluginDir: string, channel: string, o?: { tracked?: string[] | null }) => RuleResult;
  inclusionDomain: (pluginDir: string, rules: ChannelRules) => string[];
};

interface ChannelRules {
  channel: string;
  excludedRelPrefixes: readonly string[];
  headerLine: string | null;
  headerAfter: string | null;
  requiredPaths: readonly string[];
  forbidUpdaterPatterns: boolean;
}

interface UpdaterPattern {
  line: number;
  php: string;
  re: RegExp;
  method: string;
  type: 'ERROR' | 'WARNING';
  code: string;
  source: string;
  pluginCheckVersion: string;
  caseInsensitive: boolean;
}

const {
  classifyTrackedPaths,
  productionComposerJson,
  productionComposerJsonText,
  PRODUCTION_COMPOSER_KEYS,
  channelRules,
  insertChannelHeader,
  isHardExcluded,
} = packager as {
  classifyTrackedPaths: (relPaths: string[]) => { kept: string[]; stripped: string[]; hardExcluded: string[] };
  productionComposerJson: (source: Record<string, unknown>) => Record<string, unknown>;
  productionComposerJsonText: (sourceText: string) => string;
  PRODUCTION_COMPOSER_KEYS: readonly string[];
  channelRules: (channel: string) => ChannelRules;
  insertChannelHeader: (text: string, rules: Pick<ChannelRules, 'headerLine' | 'headerAfter'>) => string;
  isHardExcluded: (relPath: string) => boolean;
};

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const execFileAsync = promisify(execFile);
// Built at runtime: the field name and the github URL never appear whole here.
const cat = (...parts: string[]): string => parts.join('');
const URI_FIELD = cat('Update', ' URI:');
const GITHUB_RULES = (): ChannelRules => channelRules('github');

// Shaped like the committed plugin composer.json: a monorepo path repository
// and development-only keys that must never reach the shipped manifest.
const DEV_COMPOSER_JSON = `${JSON.stringify(
  {
    name: 'section-editor-kit/section-editor-kit',
    description: 'A section-based content editor for WordPress',
    type: 'wordpress-plugin',
    license: 'GPL-2.0-or-later',
    'minimum-stability': 'dev',
    'prefer-stable': true,
    repositories: [{ type: 'path', url: '../../../../../packages/sek-core', options: { symlink: true } }],
    require: { php: '>=8.2', 'symfony/yaml': '^7.3', 'section-editor-kit/sek-core': '*' },
    'require-dev': { 'phpunit/phpunit': '^9.6' },
    autoload: { 'psr-4': { 'SEKEditor\\': 'includes/' } },
    'autoload-dev': { 'psr-4': { 'SEKEditor\\Tests\\': 'tests/' } },
    scripts: { 'make-pot': 'wp i18n make-pot .' },
  },
  null,
  4,
)}\n`;

const DEV_PACKAGES = ['phpunit/phpunit', 'yoast/phpunit-polyfills'];
// Built at runtime so the sweep over this file stays empty.
const TIER_A_ONLY = 'scope' + 'Handle';
const BOTH_TIERS = 'Greyed' + 'OutTab';

const MAIN_HEADER = `<?php
/**
 * Plugin Name: Section Editor Kit
 * Version:     1.0.0
 * License:     GPL-2.0-or-later
 * Text Domain: section-editor-kit
 * Requires PHP:      8.2
 * Requires at least: 6.7
 */
`;

const tmpDirs: string[] = [];

function scratch(): string {
  const dir = mkdtempSync(join(tmpdir(), 'check-package-test-'));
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

// The production packages of the (synthetic) plugin lock the clean tree is
// built from. `bin` and `autoloadFiles` mirror the real lock's shapes: symfony/yaml
// has a bin entry (Composer writes vendor/bin/yaml-lint), deprecation-contracts a
// files autoload, sek-core is the vendored first-party package.
interface LockPackage {
  name: string;
  bin: string[];
  autoloadFiles: string[];
}
const PROD_PACKAGES: LockPackage[] = [
  { name: 'opis/json-schema', bin: [], autoloadFiles: [] },
  { name: 'opis/string', bin: [], autoloadFiles: [] },
  { name: 'section-editor-kit/sek-core', bin: [], autoloadFiles: [] },
  { name: 'symfony/deprecation-contracts', bin: [], autoloadFiles: ['function.php'] },
  { name: 'symfony/yaml', bin: ['Resources/bin/yaml-lint'], autoloadFiles: [] },
];
const SUFFIX = '0cbed791426a40d362b8e2c8cb7e0f16';
const FILES_ID = '6e3fae29631ef280660b3cdad06f25a8';
// Classes the clean tree declares: includes/Thing.php and sek-core's src/Core.php.
const FIRST_PARTY_CLASSES = [
  { fqcn: 'Thing', rel: 'includes/Thing.php', root: 'base' },
  { fqcn: 'SEKEditor\\Core\\Core', rel: 'vendor/section-editor-kit/sek-core/src/Core.php', root: 'vendor' },
];

/** `'<key>' => <expr>,` rows of a Composer map, for the classmap in either file's form. */
function classmapRows(form: 'classmap' | 'static'): string {
  const pathOf = (c: (typeof FIRST_PARTY_CLASSES)[number]): string =>
    form === 'classmap'
      ? c.root === 'base'
        ? `$baseDir . '/${c.rel}'`
        : `$vendorDir . '/${c.rel.replace(/^vendor/, '')}'`
      : c.root === 'base'
        ? `__DIR__ . '/../..' . '/${c.rel}'`
        : `__DIR__ . '/..' . '/${c.rel.replace(/^vendor\//, '')}'`;
  const rows = FIRST_PARTY_CLASSES.map((c) => `'${c.fqcn.replace(/\\/g, '\\\\')}' => ${pathOf(c)},`);
  rows.push(
    form === 'classmap'
      ? `'Composer\\\\InstalledVersions' => $vendorDir . '/composer/InstalledVersions.php',`
      : `'Composer\\\\InstalledVersions' => __DIR__ . '/..' . '/composer/InstalledVersions.php',`,
  );
  return rows.sort().join(form === 'classmap' ? '\n    ' : '\n        ');
}

/** The twelve Composer output files, shaped like a --no-dev --classmap-authoritative install. */
function composerFiles(): Record<string, string> {
  return {
    'ClassLoader.php': '<?php\nnamespace Composer\\Autoload;\nclass ClassLoader {}\n',
    'InstalledVersions.php': '<?php\nnamespace Composer;\nclass InstalledVersions {}\n',
    LICENSE: 'Composer license text\n',
    'autoload_classmap.php': `<?php

// autoload_classmap.php @generated by Composer

$vendorDir = dirname(__DIR__);
$baseDir = dirname($vendorDir);

return array(
    ${classmapRows('classmap')}
);
`,
    'autoload_files.php': `<?php

// autoload_files.php @generated by Composer

$vendorDir = dirname(__DIR__);
$baseDir = dirname($vendorDir);

return array(
    '${FILES_ID}' => $vendorDir . '/symfony/deprecation-contracts/function.php',
);
`,
    'autoload_namespaces.php': `<?php

// autoload_namespaces.php @generated by Composer

$vendorDir = dirname(__DIR__);
$baseDir = dirname($vendorDir);

return array(
);
`,
    'autoload_psr4.php': `<?php

// autoload_psr4.php @generated by Composer

$vendorDir = dirname(__DIR__);
$baseDir = dirname($vendorDir);

return array(
    'SEKEditor\\\\Core\\\\' => array($vendorDir . '/section-editor-kit/sek-core/src'),
    'SEKEditor\\\\' => array($baseDir . '/includes'),
);
`,
    'autoload_real.php': `<?php

// autoload_real.php @generated by Composer

class ComposerAutoloaderInit${SUFFIX}
{
    private static $loader;

    public static function loadClassLoader($class)
    {
        if ('Composer\\Autoload\\ClassLoader' === $class) {
            require __DIR__ . '/ClassLoader.php';
        }
    }

    public static function getLoader()
    {
        require __DIR__ . '/platform_check.php';

        spl_autoload_register(array('ComposerAutoloaderInit${SUFFIX}', 'loadClassLoader'), true, true);
        self::$loader = $loader = new \\Composer\\Autoload\\ClassLoader(\\dirname(__DIR__));

        require __DIR__ . '/autoload_static.php';
        call_user_func(\\Composer\\Autoload\\ComposerStaticInit${SUFFIX}::getInitializer($loader));

        $loader->setClassMapAuthoritative(true);
        $loader->register(true);

        $filesToLoad = \\Composer\\Autoload\\ComposerStaticInit${SUFFIX}::$files;
        $requireFile = \\Closure::bind(static function ($fileIdentifier, $file) {
            if (empty($GLOBALS['__composer_autoload_files'][$fileIdentifier])) {
                $GLOBALS['__composer_autoload_files'][$fileIdentifier] = true;

                require $file;
            }
        }, null, null);
        foreach ($filesToLoad as $fileIdentifier => $file) {
            $requireFile($fileIdentifier, $file);
        }

        return $loader;
    }
}
`,
    'autoload_static.php': `<?php

// autoload_static.php @generated by Composer

namespace Composer\\Autoload;

class ComposerStaticInit${SUFFIX}
{
    public static $files = array (
        '${FILES_ID}' => __DIR__ . '/..' . '/symfony/deprecation-contracts/function.php',
    );

    public static $prefixDirsPsr4 = array (
        'SEKEditor\\\\' =>
        array (
            0 => __DIR__ . '/../..' . '/includes',
        ),
    );

    public static $classMap = array (
        ${classmapRows('static')}
    );

    public static function getInitializer(ClassLoader $loader)
    {
        return \\Closure::bind(function () use ($loader) {
            $loader->classMap = ComposerStaticInit${SUFFIX}::$classMap;
        }, null, ClassLoader::class);
    }
}
`,
    'installed.json': JSON.stringify({
      packages: PROD_PACKAGES.map((p) => ({
        name: p.name,
        'install-path': `../${p.name}`,
        ...(p.bin.length ? { bin: p.bin } : {}),
        autoload: p.autoloadFiles.length ? { files: p.autoloadFiles } : {},
      })),
      dev: false,
      'dev-package-names': [],
    }),
    'installed.php': "<?php return array('root' => array(), 'versions' => array());\n",
    'platform_check.php': "<?php\nif (!(PHP_VERSION_ID >= 80200)) {\n    $issues[] = 'Your Composer dependencies require a PHP version \">= 8.2.0\".';\n}\n",
  };
}

const AUTOLOAD_PHP = `<?php

// autoload.php @generated by Composer

require_once __DIR__ . '/composer/autoload_real.php';

return ComposerAutoloaderInit${SUFFIX}::getLoader();
`;

// Composer's proxy for symfony/yaml's bin entry (the two include forms of the real file).
const YAML_LINT_PROXY = `#!/usr/bin/env php
<?php

/**
 * Proxy PHP file generated by Composer
 *
 * This file includes the referenced bin path (../symfony/yaml/Resources/bin/yaml-lint)
 */

namespace Composer;

$GLOBALS['_composer_bin_dir'] = __DIR__;

if (PHP_VERSION_ID < 80000) {
    if (function_exists('stream_wrapper_register') && stream_wrapper_register('phpvfscomposer', 'Composer\\BinProxyWrapper')) {
        return include("phpvfscomposer://" . __DIR__ . '/..'.'/symfony/yaml/Resources/bin/yaml-lint');
    }
}

return include __DIR__ . '/..'.'/symfony/yaml/Resources/bin/yaml-lint';
`;

/** The realistic vendor tree of the clean artifact: Composer's loader, one directory per production package, the bin proxy. */
function plantVendor(root: string): void {
  put(root, 'vendor/autoload.php', AUTOLOAD_PHP);
  for (const [name, text] of Object.entries(composerFiles())) put(root, `vendor/composer/${name}`, text);
  put(root, 'vendor/bin/yaml-lint', YAML_LINT_PROXY);
  for (const p of PROD_PACKAGES) put(root, `vendor/${p.name}/composer.json`, '{}\n');
  put(root, 'vendor/section-editor-kit/sek-core/src/Core.php', '<?php\nnamespace SEKEditor\\Core;\nclass Core {}\n');
  put(root, 'vendor/symfony/deprecation-contracts/function.php', '<?php\n');
  put(root, 'vendor/opis/string/.editorconfig', 'root = true\n');
}

/** A minimal artifact that passes every rule. */
function cleanTree(): string {
  const root = join(scratch(), 'section-editor-kit');
  mkdirSync(root, { recursive: true });
  put(root, 'section-editor-kit.php', MAIN_HEADER);
  put(root, 'readme.txt', '=== Section Editor Kit ===\n');
  put(root, 'includes/Thing.php', "<?php\nclass Thing {}\n");
  put(root, 'dist/assets/main-abc123.js', 'const a = 1;\nexport { a };\n');
  put(root, 'dist/assets/main-abc123.css', '.a { color: red; }\n');
  put(root, 'dist/.vite/manifest.json', '{}\n');
  plantVendor(root);
  return root;
}

/** Replaces `from` with `to` in a file of the tree; throws when `from` is absent, so a mutant can never be a silent no-op. */
function mutate(root: string, rel: string, from: string, to: string): void {
  const text = readFileSync(join(root, rel), 'utf8');
  if (!text.includes(from)) throw new Error(`mutate: ${rel} does not contain ${JSON.stringify(from)}`);
  writeFileSync(join(root, rel), text.replace(from, to));
}

/** Rewrites vendor/composer/installed.json through `fn` (the parsed JSON object). */
function editInstalled(root: string, fn: (installed: { packages: Array<Record<string, unknown>>; [key: string]: unknown }) => void): void {
  const rel = 'vendor/composer/installed.json';
  const installed = JSON.parse(readFileSync(join(root, rel), 'utf8'));
  fn(installed);
  writeFileSync(join(root, rel), JSON.stringify(installed));
}

const MAP_ANCHOR = {
  classmap: "'Composer\\\\InstalledVersions' => $vendorDir",
  static: "'Composer\\\\InstalledVersions' => __DIR__",
};

/**
 * Adds a first-party class file under includes/ and maps it in BOTH classmaps,
 * the way Composer would: a realistic new class, so only the rule under test fires.
 */
function addMappedClass(root: string, rel: string, fqcn: string): void {
  const [ns, name] = [fqcn.slice(0, fqcn.lastIndexOf('\\')), fqcn.slice(fqcn.lastIndexOf('\\') + 1)];
  put(root, rel, `<?php\nnamespace ${ns};\nclass ${name} {}\n`);
  const key = fqcn.replace(/\\/g, '\\\\');
  mutate(root, 'vendor/composer/autoload_classmap.php', MAP_ANCHOR.classmap, `'${key}' => $baseDir . '/${rel}',\n    ${MAP_ANCHOR.classmap}`);
  mutate(root, 'vendor/composer/autoload_static.php', MAP_ANCHOR.static, `'${key}' => __DIR__ . '/../..' . '/${rel}',\n        ${MAP_ANCHOR.static}`);
}

/** Judges a tree as the wporg channel unless `extra.channel` says otherwise (always explicit). */
function inspect(root: string, extra: Record<string, unknown> = {}): RuleResult[] {
  return inspectPackage(root, {
    devPackageNames: DEV_PACKAGES,
    productionPackages: PROD_PACKAGES,
    channel: 'wporg',
    ...extra,
  });
}

/**
 * cleanTree() with the github header line inserted by the packager's own transform
 * and no updater class: the github build as it was before psl-3-4 required one.
 */
function githubTreeWithoutUpdater(): string {
  const root = cleanTree();
  put(root, 'section-editor-kit.php', insertChannelHeader(MAIN_HEADER, GITHUB_RULES()));
  return root;
}

const ADD_UPDATER = (root: string): void =>
  addMappedClass(root, 'includes/Updater/GitHubUpdater.php', 'SEKEditor\\Updater\\GitHubUpdater');

/**
 * A realistic github build: the header line plus the updater class the github
 * channel requires (channelRules('github').requiredPaths), mapped in both classmaps.
 */
function githubTree(): string {
  const root = githubTreeWithoutUpdater();
  ADD_UPDATER(root);
  return root;
}

function inspectGithub(root: string, extra: Record<string, unknown> = {}): RuleResult[] {
  return inspect(root, { channel: 'github', ...extra });
}

function hitsOf(results: RuleResult[], name: string): string[] {
  return results.find((r) => r.name === name)?.hits ?? [];
}

/** MAIN_HEADER with `line` inserted directly after the line that contains `after`. */
function headerWith(line: string, after = 'Requires at least:'): string {
  return MAIN_HEADER.split('\n')
    .flatMap((l) => (l.includes(after) ? [l, line] : [l]))
    .join('\n');
}

function failing(results: RuleResult[]): string[] {
  return results.filter((r) => r.status !== 'pass').map((r) => r.name);
}

function expectOnlyFailing(results: RuleResult[], names: string[]): void {
  expect(failing(results).sort()).toEqual([...names].sort());
  expect(results.filter((r) => r.status === 'error')).toEqual([]);
}

describe('clean tree', () => {
  it('passes every rule (positive control with dist/.vite and a vendor dotfile)', () => {
    const results = inspect(cleanTree());
    expect(results.map((r) => r.name)).toEqual(RULE_NAMES);
    expectOnlyFailing(results, []);
  });

  it('is deterministic: two calls on one tree are deep-equal', () => {
    const root = cleanTree();
    put(root, 'includes/Bad.php', "<?php\n$u = 'http://localhost:1/';\n");
    expect(inspect(root)).toEqual(inspect(root));
  });
});

describe('main-file', () => {
  it('fails when the main file is missing', () => {
    const root = cleanTree();
    rmSync(join(root, 'section-editor-kit.php'));
    expectOnlyFailing(inspect(root), ['main-file']);
  });

  it.each(['Plugin Name', 'Version', 'Requires at least', 'Requires PHP', 'License', 'Text Domain'])(
    'fails when the header lacks %s',
    (field) => {
      const root = cleanTree();
      const without = MAIN_HEADER.split('\n').filter((l) => !l.includes(`${field}:`)).join('\n');
      put(root, 'section-editor-kit.php', without);
      const results = inspect(root);
      expectOnlyFailing(results, ['main-file']);
      expect(results[0].hits.join('\n')).toContain(field);
    },
  );

  it('fails on a wrong Text Domain', () => {
    const root = cleanTree();
    put(root, 'section-editor-kit.php', MAIN_HEADER.replace('Text Domain: section-editor-kit', 'Text Domain: other'));
    expectOnlyFailing(inspect(root), ['main-file']);
  });

  it('fails when readme.txt is missing', () => {
    const root = cleanTree();
    rmSync(join(root, 'readme.txt'));
    expectOnlyFailing(inspect(root), ['main-file']);
  });
});

describe('no-source-maps', () => {
  it('fails on a .map file', () => {
    const root = cleanTree();
    put(root, 'dist/assets/main-abc123.js.map', '{}');
    expectOnlyFailing(inspect(root), ['no-source-maps']);
  });

  it('fails on a sourceMappingURL line in a .js file', () => {
    const root = cleanTree();
    put(root, 'dist/assets/x.js', 'const a = 1;\n//# sourceMappingURL=x.js.map\n');
    expectOnlyFailing(inspect(root), ['no-source-maps']);
  });

  it('fails on a sourceMappingURL comment in a .css file', () => {
    const root = cleanTree();
    put(root, 'dist/assets/x.css', '.a{}\n/*# sourceMappingURL=x.css.map */\n');
    expectOnlyFailing(inspect(root), ['no-source-maps']);
  });
});

describe('no-dev-cruft', () => {
  it.each([
    ['tests/', 'tests/FooTest.php'],
    ['bin/', 'bin/tool.sh'],
    ['cli/', 'cli/index.js'],
    ['docs/', 'docs/guide.md'],
    ['phpunit.xml.dist', 'phpunit.xml.dist'],
    ['.phpunit.result.cache', '.phpunit.result.cache'],
    ['.gitignore', '.gitignore'],
    ['composer.lock', 'composer.lock'],
  ])('fails on root %s', (_label, rel) => {
    const root = cleanTree();
    put(root, rel, 'x');
    expectOnlyFailing(inspect(root), ['no-dev-cruft']);
  });

  it('does not treat the root composer.json as cruft (package:free generates it; source-parity judges its content)', () => {
    const root = cleanTree();
    put(root, 'composer.json', productionComposerJsonText(DEV_COMPOSER_JSON));
    expectOnlyFailing(inspect(root), []);
  });

  it.each([
    'includes/CLAUDE.md',
    'includes/debug.log',
    '.env',
    'includes/.git/config',
    '.claude/settings.json',
    '.context/notes.md',
    '.frameworks/README.md',
    'assets/node_modules/x/index.js',
    'includes/.gitattributes',
  ])('fails on %s outside vendor/', (rel) => {
    const root = cleanTree();
    put(root, rel, 'x');
    expectOnlyFailing(inspect(root), ['no-dev-cruft']);
  });

  it('fails on a hidden file outside vendor/', () => {
    const root = cleanTree();
    put(root, 'includes/.DS_Store', 'x');
    const results = inspect(root);
    expectOnlyFailing(results, ['no-dev-cruft']);
    expect(results.find((r) => r.name === 'no-dev-cruft')?.hits.join('\n')).toContain('hidden file');
  });

  it('does not over-fire on vendor/bin/yaml-lint, vendor package composer.json, a vendor dotfile or dist/.vite', () => {
    const root = cleanTree();
    expect(existsSync(join(root, 'vendor/bin/yaml-lint'))).toBe(true);
    expect(existsSync(join(root, 'vendor/opis/json-schema/composer.json'))).toBe(true);
    expect(existsSync(join(root, 'vendor/opis/string/.editorconfig'))).toBe(true);
    expect(existsSync(join(root, 'dist/.vite/manifest.json'))).toBe(true);
    expectOnlyFailing(inspect(root), []);
  });

  it('allows a nested tests/ or composer.json that is not at the root', () => {
    const root = cleanTree();
    put(root, 'starter/tests/readme.php', '<?php\n');
    put(root, 'starter/composer.json', '{}');
    expectOnlyFailing(inspect(root), []);
  });
});

describe('no-symlinks', () => {
  it('fails on a symlink', () => {
    const root = cleanTree();
    symlinkSync(join(root, 'readme.txt'), join(root, 'includes/link.txt'));
    expectOnlyFailing(inspect(root), ['no-symlinks']);
  });
});

describe('vendor-no-dev', () => {
  it('fails when a dev package is listed in installed.json', () => {
    const root = cleanTree();
    editInstalled(root, (installed) => installed.packages.push({ name: DEV_PACKAGES[0], 'install-path': '../phpunit/phpunit' }));
    // vendor-tree co-fires: the package is not one of the lock's production packages.
    expectOnlyFailing(inspect(root), ['vendor-no-dev', 'vendor-tree']);
  });

  it('fails when dev is true or dev-package-names is non-empty', () => {
    const a = cleanTree();
    editInstalled(a, (installed) => {
      installed.dev = true;
    });
    expectOnlyFailing(inspect(a), ['vendor-no-dev']);
    const b = cleanTree();
    editInstalled(b, (installed) => {
      installed['dev-package-names'] = ['x/y'];
    });
    expectOnlyFailing(inspect(b), ['vendor-no-dev']);
  });

  it('fails (not errors) when installed.json is missing', () => {
    const root = cleanTree();
    rmSync(join(root, 'vendor/composer/installed.json'));
    const results = inspect(root);
    // vendor-tree co-fires: without installed.json the package set cannot be judged.
    expectOnlyFailing(results, ['vendor-no-dev', 'vendor-tree']);
    expect(exitCodeFor(results)).toBe(1);
  });

  it('fails when sek-core/src is missing', () => {
    const root = cleanTree();
    rmSync(join(root, 'vendor/section-editor-kit/sek-core/src'), { recursive: true });
    // vendor-tree co-fires: both classmaps still name sek-core/src/Core.php.
    expectOnlyFailing(inspect(root), ['vendor-no-dev', 'vendor-tree']);
  });

  it('co-fires with no-symlinks when sek-core is a symlink', () => {
    const root = cleanTree();
    const real = join(scratch(), 'real-core');
    mkdirSync(join(real, 'src'), { recursive: true });
    rmSync(join(root, 'vendor/section-editor-kit/sek-core'), { recursive: true });
    symlinkSync(real, join(root, 'vendor/section-editor-kit/sek-core'));
    expectOnlyFailing(inspect(root), ['vendor-no-dev', 'no-symlinks', 'vendor-tree']);
  });

  it('co-fires with no-symlinks when only sek-core/src is a symlink', () => {
    const root = cleanTree();
    const real = join(scratch(), 'real-src');
    mkdirSync(real, { recursive: true });
    rmSync(join(root, 'vendor/section-editor-kit/sek-core/src'), { recursive: true });
    symlinkSync(real, join(root, 'vendor/section-editor-kit/sek-core/src'));
    expectOnlyFailing(inspect(root), ['vendor-no-dev', 'no-symlinks', 'vendor-tree']);
  });

  it('reports an unparsable installed.json as could-not-run, and exit 2 wins over exit 1', () => {
    const root = cleanTree();
    put(root, 'vendor/composer/installed.json', '{ not json');
    put(root, 'dist/assets/main-abc123.js.map', '{}');
    const results = inspect(root);
    expect(results.find((r) => r.name === 'vendor-no-dev')?.status).toBe('error');
    expect(results.find((r) => r.name === 'no-source-maps')?.status).toBe('fail');
    expect(exitCodeFor(results)).toBe(2);
  });
});

describe('vendor-tree: the vendor/ file set, the package set and what the loader loads', () => {
  const onlyVendorTree = (root: string, extra: Record<string, unknown> = {}): string[] => {
    const results = inspect(root, extra);
    expectOnlyFailing(results, ['vendor-tree']);
    return hitsOf(results, 'vendor-tree');
  };

  it('passes the realistic clean tree for both channels, and is a pure rule (RULE_NAMES, not CLI_RULE_NAMES)', () => {
    expect(RULE_NAMES).toContain('vendor-tree');
    expect(CLI_RULE_NAMES).not.toContain('vendor-tree');
    expectOnlyFailing(inspect(cleanTree()), []);
    expectOnlyFailing(inspectGithub(githubTree()), []);
    expect(hitsOf(inspect(cleanTree()), 'vendor-tree')).toEqual([]);
  });

  it('keeps Composer\'s twelve output file names in a free-owned constant', () => {
    expect([...COMPOSER_VENDOR_FILES].sort()).toEqual(Object.keys(composerFiles()).sort());
    expect(COMPOSER_VENDOR_FILES).toHaveLength(12);
  });

  it('reports could-not-run (exit 2, fail closed) when the lock packages are not passed', () => {
    const results = inspectPackage(cleanTree(), { devPackageNames: DEV_PACKAGES, channel: 'wporg' });
    expect(results.filter((r) => r.status === 'error').map((r) => r.name)).toEqual(['vendor-tree']);
    expect(results.find((r) => r.name === 'vendor-tree')?.message).toContain('no productionPackages option');
    expect(exitCodeFor(results)).toBe(2);
  });

  // File set. One mutant per asserted attribute.
  it('fails on an extra directory under vendor/ (vendor/acme/evil/)', () => {
    const root = cleanTree();
    put(root, 'vendor/acme/evil/Evil.php', '<?php\n');
    expect(onlyVendorTree(root)).toEqual(['vendor/acme: unexpected']);
  });

  it('fails on an extra file at the vendor/ root (vendor/evil.php)', () => {
    const root = cleanTree();
    put(root, 'vendor/evil.php', '<?php\n');
    expect(onlyVendorTree(root)).toEqual(['vendor/evil.php: unexpected']);
  });

  it('fails on an extra package directory inside a vendor namespace (vendor/opis/evil/)', () => {
    const root = cleanTree();
    put(root, 'vendor/opis/evil/Evil.php', '<?php\n');
    expect(onlyVendorTree(root)).toEqual(['vendor/opis/evil: unexpected']);
  });

  it('fails on a missing package directory (vendor/opis/string/ removed)', () => {
    const root = cleanTree();
    rmSync(join(root, 'vendor/opis/string'), { recursive: true });
    expect(onlyVendorTree(root)).toEqual([
      'vendor/opis/string: install path of opis/string is missing or not a real directory',
      'vendor/opis/string: missing',
    ]);
  });

  it('fails on an extra file in vendor/composer/ (vendor/composer/evil.php)', () => {
    const root = cleanTree();
    put(root, 'vendor/composer/evil.php', '<?php\n');
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/evil.php: unexpected']);
  });

  it('fails on a missing Composer file (vendor/composer/platform_check.php removed)', () => {
    const root = cleanTree();
    rmSync(join(root, 'vendor/composer/platform_check.php'));
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/platform_check.php: missing']);
  });

  it('fails when a Composer file is not a regular file (vendor/composer/LICENSE is a directory)', () => {
    const root = cleanTree();
    rmSync(join(root, 'vendor/composer/LICENSE'));
    mkdirSync(join(root, 'vendor/composer/LICENSE'));
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/LICENSE: not a regular file']);
  });

  it('fails when vendor/autoload.php is missing', () => {
    const root = cleanTree();
    rmSync(join(root, 'vendor/autoload.php'));
    const hits = onlyVendorTree(root);
    expect(hits).toContain('vendor/autoload.php: missing or not a regular file');
    expect(hits).toContain('vendor/autoload.php: missing');
  });

  // vendor/bin/: derived from the lock's bin entries.
  it('fails on a missing bin proxy (vendor/bin/yaml-lint removed, the lock has symfony/yaml bin)', () => {
    const root = cleanTree();
    rmSync(join(root, 'vendor/bin/yaml-lint'));
    expect(onlyVendorTree(root)).toEqual(['vendor/bin/yaml-lint: missing']);
  });

  it('fails on an extra bin proxy (vendor/bin/evil)', () => {
    const root = cleanTree();
    put(root, 'vendor/bin/evil', '#!/usr/bin/env php\n<?php\n');
    expect(onlyVendorTree(root)).toEqual(['vendor/bin/evil: unexpected']);
  });

  it('fails when a bin proxy loads another file than its package\'s bin file', () => {
    const root = cleanTree();
    mutate(root, 'vendor/bin/yaml-lint', "return include __DIR__ . '/..'.'/symfony/yaml/Resources/bin/yaml-lint';", "return include __DIR__ . '/..'.'/opis/string/.editorconfig';");
    const hits = onlyVendorTree(root);
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatch(/^vendor\/bin\/yaml-lint:\d+: loads __DIR__\.'\/\.\.'\.'\/opis\/string\/\.editorconfig' \(a bin proxy may load only vendor\/symfony\/yaml\/Resources\/bin\/yaml-lint\)$/);
  });

  it('fails on vendor/bin/ when the lock has no production package with a bin entry (Composer would write none)', () => {
    const root = cleanTree();
    const noBin = PROD_PACKAGES.map((p) => ({ ...p, bin: [] }));
    expect(onlyVendorTree(root, { productionPackages: noBin })).toEqual(['vendor/bin: unexpected']);
  });

  // Package set.
  it('fails on an installed.json package that is not in the lock (acme/extra, with its directory)', () => {
    const root = cleanTree();
    put(root, 'vendor/acme/extra/composer.json', '{}\n');
    editInstalled(root, (installed) => installed.packages.push({ name: 'acme/extra', 'install-path': '../acme/extra' }));
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/installed.json: package acme/extra: unexpected']);
  });

  it('fails on a lock package missing from installed.json (opis/string dropped)', () => {
    const root = cleanTree();
    editInstalled(root, (installed) => {
      installed.packages = installed.packages.filter((p) => p.name !== 'opis/string');
    });
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/installed.json: package opis/string: missing', 'vendor/opis/string: unexpected']);
  });

  it('fails on an install path that is not vendor/<vendor>/<package>', () => {
    const root = cleanTree();
    editInstalled(root, (installed) => {
      installed.packages[0]['install-path'] = '../../includes';
    });
    expect(onlyVendorTree(root).join('\n')).toContain('has install-path "../../includes", not vendor/<vendor>/<package>');
  });

  it('fails when an installed package\'s autoload.files differs from the lock\'s', () => {
    const root = cleanTree();
    editInstalled(root, (installed) => {
      const pkg = installed.packages.find((p) => p.name === 'symfony/deprecation-contracts');
      pkg!.autoload = { files: ['function.php', 'evil.php'] };
    });
    const hits = onlyVendorTree(root);
    expect(hits[0]).toBe(
      'vendor/composer/installed.json: symfony/deprecation-contracts autoload.files is ["function.php","evil.php"], the lock has ["function.php"]',
    );
  });

  // Content: what the loader loads.
  it('fails on a require of a non-Composer file planted in vendor/autoload.php', () => {
    const root = cleanTree();
    mutate(root, 'vendor/autoload.php', "require_once __DIR__ . '/composer/autoload_real.php';", "require_once __DIR__ . '/composer/autoload_real.php';\nrequire_once __DIR__ . '/evil.php';");
    const hits = onlyVendorTree(root);
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatch(/^vendor\/autoload\.php:\d+: loads __DIR__\.'\/evil\.php' \(Composer's loader may load only its own vendor\/composer\/ files/);
  });

  it('fails on an include of a non-Composer file planted in a vendor/composer/ PHP file', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_real.php', "require __DIR__ . '/platform_check.php';", "require __DIR__ . '/platform_check.php';\n        include __DIR__ . '/../../includes/Thing.php';");
    expect(onlyVendorTree(root)[0]).toMatch(/^vendor\/composer\/autoload_real\.php:\d+: loads __DIR__\.'\/\.\.\/\.\.\/includes\/Thing\.php'/);
  });

  it('fails on a files-map entry that is not a package\'s autoload.files (autoload_files.php)', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_files.php', '\n);\n', "\n    'abc' => $vendorDir . '/opis/string/.editorconfig',\n);\n");
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/autoload_files.php: entry vendor/opis/string/.editorconfig: unexpected']);
  });

  it('fails on a files-map entry that is not a package\'s autoload.files (autoload_static.php $files)', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_static.php', "function.php',\n    );", "function.php',\n        'abc' => __DIR__ . '/..' . '/opis/string/.editorconfig',\n    );");
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/autoload_static.php $files: entry vendor/opis/string/.editorconfig: unexpected']);
  });

  it('fails when a package autoload.files entry is missing from both files maps', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_files.php', "    '6e3fae29631ef280660b3cdad06f25a8' => $vendorDir . '/symfony/deprecation-contracts/function.php',\n", '');
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/autoload_files.php: entry vendor/symfony/deprecation-contracts/function.php: missing']);
  });

  it('fails when the root composer.json autoload.files names a file the maps do not load', () => {
    const root = cleanTree();
    put(root, 'composer.json', JSON.stringify({ autoload: { files: ['includes/boot.php'] } }));
    const hits = onlyVendorTree(root);
    expect(hits).toEqual([
      'vendor/composer/autoload_files.php: entry includes/boot.php: missing',
      'vendor/composer/autoload_static.php $files: entry includes/boot.php: missing',
    ]);
  });

  it('fails on a classmap entry for a missing file (both classmaps agree on includes/Ghost.php)', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_classmap.php', MAP_ANCHOR.classmap, `'Ghost' => $baseDir . '/includes/Ghost.php',\n    ${MAP_ANCHOR.classmap}`);
    mutate(root, 'vendor/composer/autoload_static.php', MAP_ANCHOR.static, `'Ghost' => __DIR__ . '/../..' . '/includes/Ghost.php',\n        ${MAP_ANCHOR.static}`);
    const hits = onlyVendorTree(root);
    expect(hits).toHaveLength(2);
    expect(hits[0]).toMatch(/^vendor\/composer\/autoload_classmap\.php:\d+: names includes\/Ghost\.php, which is not in the artifact$/);
    expect(hits[1]).toMatch(/^vendor\/composer\/autoload_static\.php:\d+: names includes\/Ghost\.php, which is not in the artifact$/);
  });

  it('fails on a map path outside includes/, vendor/composer/ and the installed packages', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_classmap.php', MAP_ANCHOR.classmap, `'Stray' => $baseDir . '/readme.txt',\n    ${MAP_ANCHOR.classmap}`);
    mutate(root, 'vendor/composer/autoload_static.php', MAP_ANCHOR.static, `'Stray' => __DIR__ . '/../..' . '/readme.txt',\n        ${MAP_ANCHOR.static}`);
    const hits = onlyVendorTree(root);
    expect(hits).toHaveLength(2);
    expect(hits.every((h) => h.includes('names readme.txt, outside includes/, vendor/composer/ and the installed packages'))).toBe(true);
  });

  it('fails when the two classmaps disagree (autoload_static.php maps Thing to another file)', () => {
    const root = cleanTree();
    addMappedClass(root, 'includes/Other.php', 'SEKEditor\\Other');
    mutate(root, 'vendor/composer/autoload_static.php', "'Thing' => __DIR__ . '/../..' . '/includes/Thing.php'", "'Thing' => __DIR__ . '/../..' . '/includes/Other.php'");
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/autoload_static.php $classMap: Thing does not match autoload_classmap.php']);
  });

  it('fails when one classmap has an entry the other lacks', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_classmap.php', MAP_ANCHOR.classmap, `'Thing2' => $baseDir . '/includes/Thing.php',\n    ${MAP_ANCHOR.classmap}`);
    expect(onlyVendorTree(root)).toEqual(['vendor/composer/autoload_static.php $classMap: Thing2 does not match autoload_classmap.php']);
  });

  it('fails on a class declared under includes/ and missing from the classmaps', () => {
    const root = cleanTree();
    put(root, 'includes/Extra.php', '<?php\nnamespace SEKEditor;\nclass Extra {}\n');
    expect(onlyVendorTree(root)).toEqual([
      'vendor/composer/autoload_classmap.php: SEKEditor\\Extra (includes/Extra.php) is not mapped to its file (the classmap is authoritative)',
    ]);
  });

  it('fails on a class declared under sek-core/src/ and missing from the classmaps', () => {
    const root = cleanTree();
    put(root, `${SEK_CORE_ARTIFACT_SRC}/More.php`, '<?php\nnamespace SEKEditor\\Core;\nclass More {}\n');
    expect(onlyVendorTree(root)).toEqual([
      `vendor/composer/autoload_classmap.php: SEKEditor\\Core\\More (${SEK_CORE_ARTIFACT_SRC}/More.php) is not mapped to its file (the classmap is authoritative)`,
    ]);
  });

  it('fails when a class is mapped to a file other than the one that declares it', () => {
    const root = cleanTree();
    addMappedClass(root, 'includes/Other.php', 'SEKEditor\\Other');
    for (const [rel, from, to] of [
      ['vendor/composer/autoload_classmap.php', "'Thing' => $baseDir . '/includes/Thing.php'", "'Thing' => $baseDir . '/includes/Other.php'"],
      ['vendor/composer/autoload_static.php', "'Thing' => __DIR__ . '/../..' . '/includes/Thing.php'", "'Thing' => __DIR__ . '/../..' . '/includes/Other.php'"],
    ] as const) {
      mutate(root, rel, from, to);
    }
    expect(onlyVendorTree(root)).toEqual([
      'vendor/composer/autoload_classmap.php: Thing (includes/Thing.php) is not mapped to its file (the classmap is authoritative)',
    ]);
  });

  it('fails on a mismatched loader suffix (autoload.php names another ComposerAutoloaderInit)', () => {
    const root = cleanTree();
    mutate(root, 'vendor/autoload.php', `ComposerAutoloaderInit${SUFFIX}::getLoader()`, 'ComposerAutoloaderInitffffffffffffffffffffffffffffffff::getLoader()');
    const hits = onlyVendorTree(root);
    expect(hits).toHaveLength(1);
    expect(hits[0]).toContain('vendor/composer: the loader suffix differs or is missing (vendor/autoload.php: ffffffffffffffffffffffffffffffff;');
  });

  it('fails on a path expression it does not recognise in a map file', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_psr4.php', "array($baseDir . '/includes')", "array($baseDir . getenv('EVIL'))");
    const hits = onlyVendorTree(root);
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatch(/^vendor\/composer\/autoload_psr4\.php:\d+: a path expression vendor-tree does not recognise$/);
  });

  // Per channel.
  it('wporg: a classmap entry for the unshipped includes/Updater/ file fails vendor-tree (its path is not in the artifact)', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_classmap.php', MAP_ANCHOR.classmap, `'SEKEditor\\\\Updater\\\\GitHubUpdater' => $baseDir . '/includes/Updater/GitHubUpdater.php',\n    ${MAP_ANCHOR.classmap}`);
    mutate(root, 'vendor/composer/autoload_static.php', MAP_ANCHOR.static, `'SEKEditor\\\\Updater\\\\GitHubUpdater' => __DIR__ . '/../..' . '/includes/Updater/GitHubUpdater.php',\n        ${MAP_ANCHOR.static}`);
    const hits = onlyVendorTree(root);
    expect(hits).toHaveLength(2);
    expect(hits.every((h) => h.endsWith('names includes/Updater/GitHubUpdater.php, which is not in the artifact'))).toBe(true);
  });

  it('github: the same classmap entry passes when the Updater file ships (githubTree maps it)', () => {
    expectOnlyFailing(inspectGithub(githubTree()), []);
  });

  // Unread classes and the accepted gap, each with its expected outcome.
  it('accepted gap: an eval() planted in autoload_real.php loads nothing and passes every rule', () => {
    const root = cleanTree();
    mutate(root, 'vendor/composer/autoload_real.php', '        return $loader;', "        eval('$x = 1;');\n        return $loader;");
    expectOnlyFailing(inspect(root), []);
  });

  it('unread class: PHP planted inside an installed package directory passes (package contents are not read)', () => {
    const root = cleanTree();
    put(root, 'vendor/symfony/yaml/Evil.php', "<?php\nsystem('true');\n");
    expectOnlyFailing(inspect(root), []);
  });

  it('unread class: a non-PHP file planted in an installed package directory passes', () => {
    const root = cleanTree();
    put(root, 'vendor/opis/json-schema/payload.bin', 'x');
    expectOnlyFailing(inspect(root), []);
  });

  it('unread class: a symlink inside a package directory is no-symlinks\' to name, not vendor-tree\'s', () => {
    const root = cleanTree();
    symlinkSync(join(root, 'readme.txt'), join(root, 'vendor/opis/string/link.txt'));
    expectOnlyFailing(inspect(root), ['no-symlinks']);
  });
});

describe('premium-denylist', () => {
  it('loads every Tier A name and a disjoint-enough Tier B set', () => {
    expect(TIER_A_IDENTIFIERS).toHaveLength(95);
    expect(new Set(TIER_A_IDENTIFIERS).size).toBe(95);
    expect(TIER_A_IDENTIFIERS).toContain(TIER_A_ONLY);
    expect(TIER_B_TOKENS).not.toContain(TIER_A_ONLY);
    expect(TIER_B_TOKENS).toContain(BOTH_TIERS);
  });

  it('fails on a Tier A identifier in a dist .js file, as a whole identifier only', () => {
    const root = cleanTree();
    put(root, 'dist/assets/x.js', `const ${TIER_A_ONLY} = 1;\n`);
    expectOnlyFailing(inspect(root), ['premium-denylist']);
  });

  it('fails on a Tier A identifier in a dist .css file', () => {
    const root = cleanTree();
    put(root, 'dist/assets/x.css', `.${TIER_A_ONLY} { color: red; }\n`);
    expectOnlyFailing(inspect(root), ['premium-denylist']);
  });

  it('does not match a Tier A name that is part of a longer identifier', () => {
    const root = cleanTree();
    put(root, 'dist/assets/x.js', `const my${TIER_A_ONLY}Extra = 1; const ${TIER_A_ONLY}2 = 2; const $${TIER_A_ONLY} = 3;\n`);
    expectOnlyFailing(inspect(root), []);
  });

  it('is case-sensitive for Tier A', () => {
    const root = cleanTree();
    put(root, 'dist/assets/x.js', `const ${TIER_A_ONLY.toUpperCase()} = 1;\n`);
    expectOnlyFailing(inspect(root), []);
  });

  it('scope proof: the same Tier-A-only name in a PHP file passes', () => {
    const root = cleanTree();
    put(root, 'includes/Thing.php', `<?php\n$${TIER_A_ONLY} = 1;\n`);
    expectOnlyFailing(inspect(root), []);
  });

  it.each(TIER_B_TOKENS)('fails on Tier B token %s in a PHP file', (token) => {
    const root = cleanTree();
    put(root, 'includes/Thing.php', `<?php\n// ${token}\n`);
    expectOnlyFailing(inspect(root), ['premium-denylist']);
  });

  it('fails on a Tier B token in readme.txt, a .pot and a YAML file', () => {
    for (const rel of ['readme.txt', 'languages/x.pot', 'configs/a.yml']) {
      const root = cleanTree();
      put(root, rel, `${BOTH_TIERS}\n`);
      expectOnlyFailing(inspect(root), ['premium-denylist']);
    }
  });

  it('does not scan third-party vendor/ for Tier B, but does scan sek-core', () => {
    const third = cleanTree();
    put(third, 'vendor/opis/string/src/X.php', `<?php // ${BOTH_TIERS}\n`);
    expectOnlyFailing(inspect(third), []);
    const core = cleanTree();
    put(core, 'vendor/section-editor-kit/sek-core/src/X.php', `<?php // ${BOTH_TIERS}\n`);
    expectOnlyFailing(inspect(core), ['premium-denylist']);
  });

  // pds-3-2 exempted these because the free bundle held them; psl-1-5 moved them
  // to pro/src, and the free 1.0.1 release (psl-3-6 Block D) added them to Tier A.
  it('denylists the global-section tab/field names (Pro-only since psl-1-5)', () => {
    const root = cleanTree();
    put(root, 'dist/assets/x.js', '// GlobalSectionsTab GlobalSectionField\n');
    expectOnlyFailing(inspect(root), ['premium-denylist']);
  });

  describe('allowlist', () => {
    const [first] = TIER_B_ALLOWLIST;

    it('has one entry per distinct legitimate line, each count 1 with a reason', () => {
      expect(TIER_B_ALLOWLIST).toHaveLength(1);
      for (const entry of TIER_B_ALLOWLIST) {
        expect(entry.count).toBe(1);
        expect(entry.reason.length).toBeGreaterThan(10);
      }
    });

    function treeWithAllowlistedFiles(): string {
      const root = cleanTree();
      const byPath = new Map<string, string[]>();
      for (const e of TIER_B_ALLOWLIST) byPath.set(e.path, [...(byPath.get(e.path) ?? []), e.line]);
      for (const [path, lines] of byPath) put(root, path, `<?php\n${lines.map((l) => `    ${l}`).join('\n')}\n`);
      return root;
    }

    it('passes with every allowlisted line present once, and lists them as allowlisted', () => {
      const results = inspect(treeWithAllowlistedFiles());
      expectOnlyFailing(results, []);
      expect(results.find((r) => r.name === 'premium-denylist')?.allowlisted).toHaveLength(1);
    });

    it('fails the same token on a different line of an allowlisted file', () => {
      const root = treeWithAllowlistedFiles();
      put(root, first.path, `<?php\n    ${first.line}\n    $other = '${first.token}/x';\n`);
      expectOnlyFailing(inspect(root), ['premium-denylist']);
    });

    it('fails a second copy of an excused (count 1) line in the same file', () => {
      const root = treeWithAllowlistedFiles();
      put(root, first.path, `<?php\n    ${first.line}\n    ${first.line}\n`);
      const results = inspect(root);
      expectOnlyFailing(results, ['premium-denylist']);
      expect(results.find((r) => r.name === 'premium-denylist')?.hits.join('\n')).toContain('expects 1');
    });

    it('count arithmetic: a count-2 entry passes with exactly two copies and fails with three', () => {
      const entry = { path: 'includes/Thing.php', token: BOTH_TIERS, line: `// ${BOTH_TIERS} excused`, count: 2, reason: 'synthetic' };
      const two = cleanTree();
      put(two, 'includes/Thing.php', `<?php\n${entry.line}\n${entry.line}\n`);
      expectOnlyFailing(inspect(two, { tierBAllowlist: [entry] }), []);
      const three = cleanTree();
      put(three, 'includes/Thing.php', `<?php\n${entry.line}\n${entry.line}\n${entry.line}\n`);
      expectOnlyFailing(inspect(three, { tierBAllowlist: [entry] }), ['premium-denylist']);
    });

    it('compares the full trimmed line, not a substring', () => {
      const root = treeWithAllowlistedFiles();
      put(root, first.path, `<?php\n    ${first.line} // trailing\n`);
      expectOnlyFailing(inspect(root), ['premium-denylist']);
    });
  });
});

describe('placeholder-urls', () => {
  it('fails on a localhost URL in a PHP file, and only that rule', () => {
    const root = cleanTree();
    put(root, 'section-editor-kit.php', `${MAIN_HEADER}define('X', 'http://localhost:4321/');\n`);
    const results = inspect(root);
    expectOnlyFailing(results, ['placeholder-urls']);
    expect(results.find((r) => r.name === 'placeholder-urls')?.hits[0]).toContain('section-editor-kit.php:');
  });

  it.each([
    'https://example.com/x',
    'http://sub.example.com',
    'https://docs.example.invalid/',
    'https://example.invalid:8080/p',
    'ftp://localhost',
  ])('fails on %s', (url) => {
    const root = cleanTree();
    put(root, 'includes/Thing.php', `<?php\n$u = '${url}';\n`);
    expectOnlyFailing(inspect(root), ['placeholder-urls']);
  });

  it('fails on a placeholder URL in readme.txt and in a dist file', () => {
    const a = cleanTree();
    put(a, 'readme.txt', 'See http://localhost/docs\n');
    expectOnlyFailing(inspect(a), ['placeholder-urls']);
    const b = cleanTree();
    put(b, 'dist/assets/x.js', 'const u = "https://example.com/a";\n');
    expectOnlyFailing(inspect(b), ['placeholder-urls']);
  });

  it('does not match a bare email address (not URL-shaped)', () => {
    const root = cleanTree();
    put(root, 'includes/Thing.php', '<?php\n$p = \'you@example.com\';\n');
    expectOnlyFailing(inspect(root), []);
  });

  it('does not match look-alike hosts', () => {
    const root = cleanTree();
    put(root, 'includes/Thing.php', "<?php\n$a = 'https://example.company.org'; $b = 'https://localhost.localdomain.net';\n");
    expectOnlyFailing(inspect(root), []);
  });

  it('does not scan third-party vendor/', () => {
    const root = cleanTree();
    put(root, 'vendor/opis/string/src/X.php', "<?php // http://localhost\n");
    expectOnlyFailing(inspect(root), []);
  });

  it('fails on a placeholder URL in the starter YAML copied into themes', () => {
    const root = cleanTree();
    put(root, 'starter/sek.yml', 'docs: https://docs.example.invalid/start\n');
    const results = inspect(root);
    expectOnlyFailing(results, ['placeholder-urls']);
    expect(results.find((r) => r.name === 'placeholder-urls')?.hits[0]).toContain('starter/sek.yml:1:');
  });

  it('fails on a placeholder URL in a demo-content fixture imported as a post', () => {
    const root = cleanTree();
    put(root, 'demo-content/fixtures/home.json', '{\n  "link": "http://localhost:8080/x"\n}\n');
    const results = inspect(root);
    expectOnlyFailing(results, ['placeholder-urls']);
    expect(results.find((r) => r.name === 'placeholder-urls')?.hits[0]).toContain('demo-content/fixtures/home.json:2:');
  });

  it('scans every other shipped text class too (configs, schemas, languages, assets) and sek-core', () => {
    for (const rel of [
      'configs/field-types/link.yaml',
      'schemas/sek.schema.json',
      'languages/section-editor-kit.pot',
      'assets/admin-chrome.css',
      'vendor/section-editor-kit/sek-core/src/README.txt',
    ]) {
      const root = cleanTree();
      put(root, rel, 'see https://example.com/x\n');
      expectOnlyFailing(inspect(root), ['placeholder-urls']);
    }
  });

  it('skips binary files (a NUL byte in the first 8 KB)', () => {
    const root = cleanTree();
    put(root, 'assets/fonts/x.woff2', 'wOF2\0\0 http://localhost/\n');
    expectOnlyFailing(inspect(root), []);
  });

  describe('allowlist', () => {
    it('passes each of the two allowlisted dist shapes, and lists them', () => {
      expect(PLACEHOLDER_ALLOWLIST).toHaveLength(2);
      for (const entry of PLACEHOLDER_ALLOWLIST) {
        const root = cleanTree();
        put(root, 'dist/assets/main-h4sh.js', `const x = {\n  ${entry.shape},\n};\n`);
        const results = inspect(root);
        expectOnlyFailing(results, []);
        expect(results.find((r) => r.name === 'placeholder-urls')?.allowlisted).toHaveLength(1);
      }
    });

    it('fails when an allowlisted shape occurs a second time in another chunk', () => {
      const [entry] = PLACEHOLDER_ALLOWLIST;
      const root = cleanTree();
      put(root, 'dist/assets/main-a.js', `${entry.shape}\n`);
      put(root, 'dist/assets/other-b.js', `${entry.shape}\n`);
      expectOnlyFailing(inspect(root), ['placeholder-urls']);
    });

    it('fails when the allowlisted shape appears outside the allowlisted path', () => {
      const [entry] = PLACEHOLDER_ALLOWLIST;
      const root = cleanTree();
      put(root, 'includes/Thing.php', `<?php\n${entry.shape}\n`);
      expectOnlyFailing(inspect(root), ['placeholder-urls']);
    });
  });
});

describe('channel option (inspectPackage fails closed without one)', () => {
  it('reports main-file and updater as could-not-run when no channel is given, and the other rules still run', () => {
    const results = inspectPackage(cleanTree(), { devPackageNames: DEV_PACKAGES, productionPackages: PROD_PACKAGES });
    expect(results.map((r) => r.name)).toEqual(RULE_NAMES);
    expect(results.filter((r) => r.status === 'error').map((r) => r.name)).toEqual(['main-file', 'updater']);
    expect(results.find((r) => r.name === 'updater')?.message).toContain('no channel given');
    expect(results.filter((r) => r.status === 'fail')).toEqual([]);
    expect(exitCodeFor(results)).toBe(2);
  });

  it('reports main-file and updater as could-not-run for an unknown channel, naming the accepted values', () => {
    const results = inspect(cleanTree(), { channel: 'svn' });
    expect(results.filter((r) => r.status === 'error').map((r) => r.name)).toEqual(['main-file', 'updater']);
    expect(results.find((r) => r.name === 'main-file')?.message).toContain('expected one of github, wporg');
    expect(exitCodeFor(results)).toBe(2);
  });
});

describe('main-file: wporg carries no Update URI line', () => {
  it('passes the clean tree (no header line) as wporg', () => {
    expectOnlyFailing(inspect(cleanTree()), []);
  });

  it('fails on an Update URI line with a foreign value, naming the line', () => {
    const root = cleanTree();
    const line = ` * ${URI_FIELD}        ${cat('https://', 'github.com/worldofth/section-editor-kit')}`;
    put(root, 'section-editor-kit.php', headerWith(line));
    const results = inspect(root);
    expectOnlyFailing(results, ['main-file']);
    expect(hitsOf(results, 'main-file')).toEqual([
      `section-editor-kit.php: Update URI header line in the wporg build (must carry none; Plugin Check reports plugin_updater_detected): ${JSON.stringify(line.trim())}`,
    ]);
  });

  it('fails even on the wp.org form Plugin Check would accept (this project writes none)', () => {
    const root = cleanTree();
    put(root, 'section-editor-kit.php', headerWith(` * ${URI_FIELD} ${cat('https://', 'wordpress.org/plugins/section-editor-kit/')}`));
    const results = inspect(root);
    expectOnlyFailing(results, ['main-file']);
    expect(hitsOf(results, 'main-file')[0]).toContain('wordpress.org/plugins/section-editor-kit/');
  });

  it('fails on a lower-case field name too (WordPress reads headers case-insensitively)', () => {
    const root = cleanTree();
    put(root, 'section-editor-kit.php', headerWith(` * ${URI_FIELD.toLowerCase()} x`));
    expectOnlyFailing(inspect(root), ['main-file']);
  });

  it('unread-class probe: a line past the first 8 KB is not a header line (WordPress reads 8 KB), so main-file passes', () => {
    const root = cleanTree();
    put(root, 'section-editor-kit.php', `${MAIN_HEADER}// ${'x'.repeat(9000)}\n// ${URI_FIELD} x\n`);
    expectOnlyFailing(inspect(root), []);
  });
});

describe('main-file: github carries exactly the one header line', () => {
  it('passes the github clean tree (line inserted by insertChannelHeader)', () => {
    const results = inspectGithub(githubTree());
    expect(results.map((r) => r.name)).toEqual(RULE_NAMES);
    expectOnlyFailing(results, []);
  });

  it('fails when the header line is missing', () => {
    const root = cleanTree();
    ADD_UPDATER(root);
    const results = inspectGithub(root);
    expectOnlyFailing(results, ['main-file']);
    expect(hitsOf(results, 'main-file')[0]).toContain('0 Update URI header lines in the github build, expected exactly one');
  });

  it('fails when the header line has a different value', () => {
    const root = cleanTree();
    ADD_UPDATER(root);
    put(root, 'section-editor-kit.php', headerWith(GITHUB_RULES().headerLine!.replace('worldofth', 'someone-else')));
    const results = inspectGithub(root);
    expectOnlyFailing(results, ['main-file']);
    expect(hitsOf(results, 'main-file')[0]).toContain('someone-else');
    expect(hitsOf(results, 'main-file')[0]).toContain('expected');
  });

  it('fails when the header line appears twice', () => {
    const root = cleanTree();
    ADD_UPDATER(root);
    const once = insertChannelHeader(MAIN_HEADER, GITHUB_RULES());
    put(root, 'section-editor-kit.php', once.replace(GITHUB_RULES().headerLine!, `${GITHUB_RULES().headerLine}\n${GITHUB_RULES().headerLine}`));
    const results = inspectGithub(root);
    expectOnlyFailing(results, ['main-file']);
    expect(hitsOf(results, 'main-file')[0]).toContain('2 Update URI header lines');
  });

  it('fails when the line differs only in padding (the exact line is the contract)', () => {
    const root = cleanTree();
    ADD_UPDATER(root);
    put(root, 'section-editor-kit.php', headerWith(GITHUB_RULES().headerLine!.replace(/:\s+/, ': ')));
    expectOnlyFailing(inspectGithub(root), ['main-file']);
  });
});

// One plant per Plugin Check updater pattern, in UPDATER_PATTERNS order, each
// built at run time. `fires` lists the pattern indexes the plant matches: the
// pre_set_… routine pattern always contains the _site_transient_update_…
// pattern's text, so its plant co-fires that one (as it would in Plugin Check).
const PATTERN_PLANTS: Array<{ plant: string; fires: number[]; variant?: string; declaresClass?: boolean }> = [
  { plant: `$slug = '${cat('plugin-update', '-checker')}';`, fires: [0] },
  { plant: `$u = new ${cat('WP_Git', 'Hub_Updater')}();`, fires: [1] },
  { plant: `$u = new ${cat('WPGit', 'HubUpdater')}();`, fires: [2] },
  // Pattern 3's plant declares a class, which no classmap maps: vendor-tree co-fires (declaresClass).
  { plant: `class ${cat('ACME_Plugin', '_Updater')} {}`, fires: [3], variant: `class ${cat('acme_plugin', '_updater')} {}`, declaresClass: true },
  { plant: `$host = '${cat('updater', '.acme.net')}';`, fires: [4], variant: `$host = '${cat('UPDATER', '.ACME.NET')}';` },
  { plant: `add_filter('${cat('site_transient', '_update_plugins')}', 'f');`, fires: [5] },
  { plant: `use ${cat('YahnisElsts', '\\', 'PluginUpdateChecker')}\\v5\\Factory;`, fires: [6] },
  { plant: `$c = ${cat('PucFactory::', 'buildUpdateChecker')}('x');`, fires: [7] },
  { plant: `add_filter('${cat('auto_update', '_plugin')}', '__return_true');`, fires: [8] },
  {
    plant: `add_filter('${cat('pre_set_site_transient', '_update_themes')}', 'f');`,
    fires: [9, 10],
    variant: `add_filter('${cat('PRE_SET_SITE_TRANSIENT', '_UPDATE_THEMES')}', 'f');`,
  },
  { plant: `add_filter('${cat('_site_transient', '_update_core')}', 'f');`, fires: [10], variant: `add_filter('${cat('_SITE_TRANSIENT', '_UPDATE_CORE')}', 'f');` },
];

function plantedTree(rel: string, plant: string, base: () => string = cleanTree): string {
  const root = base();
  put(root, rel, `<?php\n${plant}\n`);
  return root;
}

function expectUpdaterHits(results: RuleResult[], fires: number[], declaresClass = false): void {
  expectOnlyFailing(results, declaresClass ? ['updater', 'vendor-tree'] : ['updater']);
  const hits = hitsOf(results, 'updater');
  expect(hits).toHaveLength(fires.length);
  fires.forEach((i, n) => expect(hits[n]).toContain(UPDATER_PATTERNS[i].php));
}

describe('updater: the wporg build carries no updater', () => {
  it('has one plant per installed Plugin Check pattern (8 updater ERRORs + 3 routine WARNINGs)', () => {
    expect(UPDATER_PATTERNS).toHaveLength(11);
    expect(PATTERN_PLANTS).toHaveLength(UPDATER_PATTERNS.length);
    expect(UPDATER_PATTERNS.filter((p) => p.method === 'look_for_plugin_updaters' && p.type === 'ERROR')).toHaveLength(8);
    expect(UPDATER_PATTERNS.filter((p) => p.method === 'look_for_updater_routines' && p.type === 'WARNING')).toHaveLength(3);
    for (const p of UPDATER_PATTERNS) expect(p.caseInsensitive).toBe(/#i'$/.test(p.php));
  });

  it.each(PATTERN_PLANTS.map((p, i) => [i, p.plant, p.fires, !!p.declaresClass] as const))(
    'fails on pattern %i planted alone in an includes/ PHP file: %s',
    (_i, plant, fires, declaresClass) => {
      expectUpdaterHits(inspect(plantedTree('includes/Thing.php', plant)), [...fires], declaresClass);
    },
  );

  it.each(PATTERN_PLANTS.flatMap((p, i) => (p.variant ? [[i, p.variant, p.fires, !!p.declaresClass] as const] : [])))(
    'fails on a case variant of case-insensitive pattern %i: %s',
    (i, variant, fires, declaresClass) => {
      expect(UPDATER_PATTERNS[i].caseInsensitive).toBe(true);
      expectUpdaterHits(inspect(plantedTree('includes/Thing.php', variant)), [...fires], declaresClass);
    },
  );

  it.each(
    PATTERN_PLANTS.flatMap((p, i) => {
      if (UPDATER_PATTERNS[i].caseInsensitive) return [];
      const swapped = [...p.plant].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');
      return [[i, swapped] as const];
    }),
  )('honours the case flag: a swapped-case form of case-sensitive pattern %i passes (as in Plugin Check): %s', (_i, swapped) => {
    expectOnlyFailing(inspect(plantedTree('includes/Thing.php', swapped)), []);
  });

  it('fails on a plugin-update-checker.php file (look_for_updater_file), even an empty one', () => {
    const root = cleanTree();
    put(root, `includes/lib/${cat('plugin-update', '-checker')}.php`, '<?php\n');
    const results = inspect(root);
    expectOnlyFailing(results, ['updater']);
    expect(hitsOf(results, 'updater')).toHaveLength(1);
    expect(hitsOf(results, 'updater')[0]).toContain(UPDATER_FILE_PATTERN.php);
  });

  it('fails on a file under includes/Updater/ (the excluded prefix), naming the prefix', () => {
    const root = cleanTree();
    addMappedClass(root, 'includes/Updater/GitHubUpdater.php', 'SEKEditor\\Updater\\GitHubUpdater');
    const results = inspect(root);
    expectOnlyFailing(results, ['updater']);
    expect(hitsOf(results, 'updater')).toEqual([
      'includes/Updater: under includes/Updater/, which the wporg build excludes',
      'includes/Updater/GitHubUpdater.php: under includes/Updater/, which the wporg build excludes',
    ]);
  });

  it('scans third-party vendor/ too (the whole artifact is the scope)', () => {
    expectUpdaterHits(inspect(plantedTree('vendor/opis/string/src/Up.php', PATTERN_PLANTS[1].plant)), [1]);
  });

  it('scans the vendored sek-core too', () => {
    expectUpdaterHits(inspect(plantedTree('vendor/section-editor-kit/sek-core/src/Up.php', PATTERN_PLANTS[7].plant)), [7]);
  });

  it('names the file and line of the match', () => {
    const results = inspect(plantedTree('includes/Thing.php', PATTERN_PLANTS[8].plant));
    expect(hitsOf(results, 'updater')[0]).toMatch(/^includes\/Thing\.php:2: \[WARNING update_modification_detected /);
  });

  it('unread-class probe: a pattern in a non-PHP file passes every rule (Plugin Check reads PHP only)', () => {
    const root = cleanTree();
    put(root, 'dist/assets/x.js', `const s = "${cat('WP_Git', 'Hub_Updater')}";\n`);
    put(root, 'readme.txt', `=== Section Editor Kit ===\n${cat('auto_update', '_plugin')}\n`);
    expectOnlyFailing(inspect(root), []);
  });

  it('unread-class probe: a pattern in a .inc file passes inspectPackage (Plugin Check reads only the php extension)', () => {
    expectOnlyFailing(inspect(plantedTree('includes/legacy.inc', PATTERN_PLANTS[1].plant)), []);
  });
});

describe('updater: the github build keeps its updater and is not pattern-scanned', () => {
  it('passes a planted updater pattern (no scan for github)', () => {
    expectOnlyFailing(inspectGithub(plantedTree('includes/Thing.php', PATTERN_PLANTS[1].plant, githubTree)), []);
  });

  it('passes a file under includes/Updater/ (github keeps it; githubTree carries the class)', () => {
    expectOnlyFailing(inspectGithub(githubTree()), []);
  });

  it('requires exactly the GitHubUpdater class in the github build', () => {
    expect(GITHUB_RULES().requiredPaths).toEqual(['includes/Updater/GitHubUpdater.php']);
  });

  it('fails when the github build lacks the required updater class (the real rules)', () => {
    const results = inspectGithub(githubTreeWithoutUpdater());
    expectOnlyFailing(results, ['updater']);
    expect(hitsOf(results, 'updater')).toEqual(['includes/Updater/GitHubUpdater.php: required in the github build, missing']);
  });

  it('passes when the required class is a regular file (githubTree)', () => {
    expectOnlyFailing(inspectGithub(githubTree()), []);
  });

  it('fails when the required path is a directory, not a regular file', () => {
    const root = githubTreeWithoutUpdater();
    put(root, 'includes/Updater/GitHubUpdater.php/inner.php', '<?php\n');
    expectOnlyFailing(inspectGithub(root), ['updater']);
  });

  it('keeps the channelRulesOverride seam working (a path the real list does not name)', () => {
    const override: ChannelRules = { ...GITHUB_RULES(), requiredPaths: ['includes/Other.php'] };
    const results = inspectGithub(githubTree(), { channelRulesOverride: override });
    expectOnlyFailing(results, ['updater']);
    expect(hitsOf(results, 'updater')).toEqual(['includes/Other.php: required in the github build, missing']);
  });
});

describe('Plugin Check transcription (installed source is the ground truth)', () => {
  it('pins PLUGIN_CHECK_VERSION to the site/composer.json require-dev pin', () => {
    const composer = JSON.parse(readFileSync(join(REPO_ROOT, 'site/composer.json'), 'utf8'));
    expect(composer['require-dev']['wpackagist-plugin/plugin-check']).toBe(PLUGIN_CHECK_VERSION);
    for (const p of [...UPDATER_PATTERNS, UPDATER_FILE_PATTERN]) expect(p.pluginCheckVersion).toBe(PLUGIN_CHECK_VERSION);
  });

  const pcpPath = join(REPO_ROOT, UPDATER_FILE_PATTERN.source);
  const pcpPresent = existsSync(pcpPath);
  if (!pcpPresent) {
    console.log(`[check-package.test] ${UPDATER_FILE_PATTERN.source} not installed: skipping the line-by-line transcription check`);
  }

  it.skipIf(!pcpPresent)('finds each pattern literal on its recorded line of the installed Plugin_Updater_Check.php', () => {
    const lines = readFileSync(pcpPath, 'utf8').split('\n');
    for (const p of [...UPDATER_PATTERNS, UPDATER_FILE_PATTERN]) {
      expect(lines[p.line - 1], `${p.method} line ${p.line}`).toContain(p.php);
    }
  });

  it('keeps each JavaScript regex equivalent to its PHP literal (source and case flag)', () => {
    for (const p of [...UPDATER_PATTERNS, UPDATER_FILE_PATTERN]) {
      // Undo PHP single-quoted escaping (\\ -> \, \' -> '), then strip the delimiters and flags.
      const phpString = p.php.slice(1, -1).replace(/\\([\\'])/g, '$1');
      const delimiter = phpString[0];
      const body = phpString.slice(1, phpString.lastIndexOf(delimiter));
      const flags = phpString.slice(phpString.lastIndexOf(delimiter) + 1);
      expect(p.re.source, p.php).toBe(body);
      expect(p.re.flags, p.php).toBe(flags);
    }
  });
});

describe('exitCodeFor', () => {
  const pass = (name: string) => ({ name, status: 'pass' as const });
  const fail = (name: string) => ({ name, status: 'fail' as const });
  const error = (name: string) => ({ name, status: 'error' as const });

  it('returns 0 when everything passes', () => {
    expect(exitCodeFor([pass('a'), pass('placeholder-urls')])).toBe(0);
  });

  it('returns 1 with only placeholder-urls failing, and 0 for the same results under the flag', () => {
    const results = [pass('a'), fail('placeholder-urls')];
    expect(exitCodeFor(results)).toBe(1);
    expect(exitCodeFor(results, { allowPlaceholderUrls: true })).toBe(0);
  });

  it('returns 1 under the flag when another rule also fails', () => {
    expect(exitCodeFor([fail('no-source-maps'), fail('placeholder-urls')], { allowPlaceholderUrls: true })).toBe(1);
  });

  it('returns 2 when any rule could not run, even if others failed or the flag is set', () => {
    expect(exitCodeFor([error('freshness'), fail('no-source-maps')])).toBe(2);
    expect(exitCodeFor([error('vendor-no-dev'), fail('placeholder-urls')], { allowPlaceholderUrls: true })).toBe(2);
  });
});

describe('formatReport', () => {
  const base: RuleResult[] = [
    { name: 'main-file', status: 'pass', hits: [], allowlisted: [] },
    { name: 'placeholder-urls', status: 'fail', hits: ['section-editor-kit.php:31: define(...)'], allowlisted: [] },
  ];

  it('prints FAIL lines and a last line naming the failing rules', () => {
    const { text, code } = formatReport(base);
    expect(code).toBe(1);
    expect(text).toContain('PASS main-file');
    expect(text).toContain('FAIL placeholder-urls');
    expect(text.split('\n').at(-1)).toBe('FAILED rules: placeholder-urls');
  });

  it('prints BYPASSED plus the banner under the flag, never FAIL, and exits 0', () => {
    const { text, code } = formatReport(base, { allowPlaceholderUrls: true });
    expect(code).toBe(0);
    expect(text).toContain('BYPASSED placeholder-urls');
    expect(text).not.toContain('FAIL placeholder-urls');
    expect(text).toContain('WARNING: placeholder-URL rule bypassed (--allow-placeholder-urls)');
    expect(text).toContain('section-editor-kit.php:31');
  });

  it('prints allowlisted hits in a separate block with reasons', () => {
    const results: RuleResult[] = [
      { name: 'premium-denylist', status: 'pass', hits: [], allowlisted: ['a.php:1: x -- because'] },
    ];
    expect(formatReport(results).text).toContain('Allowlisted (excused, with reasons):');
    expect(formatReport(results).text).toContain('because');
  });
});

describe('compareDist', () => {
  function distPair(): [string, string] {
    const base = scratch();
    const a = join(base, 'artifact-dist');
    const b = join(base, 'build-dist');
    for (const d of [a, b]) {
      put(d, 'assets/main-1.js', 'const a = 1;\n');
      put(d, 'assets/main-1.css', '.a{}\n');
      put(d, '.vite/manifest.json', '{}\n');
    }
    return [a, b];
  }

  it('passes on identical dirs', () => {
    const [a, b] = distPair();
    expect(compareDist(a, b).status).toBe('pass');
  });

  it('passes when the fresh build alone has map files, vite.svg, test-icons.svg or a mapping comment', () => {
    const [a, b] = distPair();
    put(b, 'assets/main-1.js.map', '{}');
    put(b, 'vite.svg', '<svg/>');
    put(b, 'sprites/test-icons.svg', '<svg/>');
    put(b, 'assets/main-1.js', 'const a = 1;\n//# sourceMappingURL=main-1.js.map\n');
    put(b, 'assets/main-1.css', '.a{}\n/*# sourceMappingURL=main-1.css.map */\n');
    expect(compareDist(a, b).status).toBe('pass');
  });

  it.each(['vite.svg', 'sprites/test-icons.svg'])(
    'fails when %s, which package:free strips, reappears in the artifact',
    (rel) => {
      const [a, b] = distPair();
      put(b, rel, '<svg/>');
      put(a, rel, '<svg/>');
      const res = compareDist(a, b);
      expect(res.status).toBe('fail');
      expect(res.hits).toEqual([`${rel}: extra in the artifact (stripped by package:free)`]);
    },
  );

  it('uses the packager\'s own strip predicate on the fresh-build side', () => {
    expect(packager.isStrippedDistPath('vite.svg')).toBe(true);
    expect(packager.isStrippedDistPath('sprites/test-icons.svg')).toBe(true);
    expect(packager.isStrippedDistPath('assets/main-1.js.map')).toBe(true);
    expect(packager.isStrippedDistPath('.vite/manifest.json')).toBe(false);
  });

  it('leaves an artifact-side .map to no-source-maps (no freshness co-fire)', () => {
    const [a, b] = distPair();
    put(a, 'assets/main-1.js.map', '{}');
    expect(compareDist(a, b).status).toBe('pass');
  });

  it('fails on a changed byte', () => {
    const [a, b] = distPair();
    put(a, 'assets/main-1.js', 'const a = 2;\n');
    const res = compareDist(a, b);
    expect(res.status).toBe('fail');
    expect(res.hits.join('\n')).toContain('content differs');
  });

  it('fails on a missing file', () => {
    const [a, b] = distPair();
    rmSync(join(a, 'assets/main-1.css'));
    const res = compareDist(a, b);
    expect(res.status).toBe('fail');
    expect(res.hits.join('\n')).toContain('missing from the artifact');
  });

  it('fails on an extra file', () => {
    const [a, b] = distPair();
    put(a, 'assets/extra.js', 'x');
    const res = compareDist(a, b);
    expect(res.status).toBe('fail');
    expect(res.hits.join('\n')).toContain('extra in the artifact');
  });

  it('compares content, not names: a renamed hashed chunk with the same bytes still fails as missing+extra', () => {
    const [a, b] = distPair();
    rmSync(join(a, 'assets/main-1.js'));
    put(a, 'assets/main-2.js', 'const a = 1;\n');
    expect(compareDist(a, b).hits).toHaveLength(2);
  });

  it('a real dist content change fails freshness while inspectPackage still passes (CLI-only co-fire)', () => {
    const root = cleanTree();
    const buildDist = scratch();
    put(buildDist, 'assets/main-abc123.js', 'const a = 1;\nexport { a };\n');
    put(buildDist, 'assets/main-abc123.css', '.a { color: red; }\n');
    put(buildDist, '.vite/manifest.json', '{}\n');
    expect(compareDist(join(root, 'dist'), buildDist).status).toBe('pass');
    put(root, 'dist/assets/main-abc123.js', 'const a = 2;\nexport { a };\n');
    expectOnlyFailing(inspect(root), []);
    expect(compareDist(join(root, 'dist'), buildDist).status).toBe('fail');
  });
});

describe('source-parity (compareSource)', () => {
  const PLUGIN_FILES: Record<string, string> = {
    'section-editor-kit.php': MAIN_HEADER,
    'readme.txt': '=== Section Editor Kit ===\n',
    'includes/AdminPages.php': '<?php\nclass AdminPages {}\n',
    'starter/sek.yml': 'sections: []\n',
    'languages/section-editor-kit.pot': 'msgid ""\n',
  };
  const CORE_FILES: Record<string, string> = {
    'Core.php': '<?php\nclass Core {}\n',
    'Sub/Thing.php': '<?php\nclass Thing {}\n',
  };

  /** A plugin source dir, a sek-core src dir, and an artifact copied from both. */
  function sourceFixture(): { artifact: string; plugin: string; core: string; kept: string[] } {
    const base = scratch();
    const plugin = join(base, 'plugin');
    const core = join(base, 'sek-core-src');
    const artifact = join(base, 'artifact');
    for (const [rel, content] of Object.entries(PLUGIN_FILES)) {
      put(plugin, rel, content);
      put(artifact, rel, content);
    }
    for (const [rel, content] of Object.entries(CORE_FILES)) {
      put(core, rel, content);
      put(artifact, `${SEK_CORE_ARTIFACT_SRC}/${rel}`, content);
    }
    // The committed (dev-shaped) composer.json is stripped, not kept; the
    // artifact carries the packager's generated production projection of it.
    put(plugin, 'composer.json', DEV_COMPOSER_JSON);
    put(artifact, 'composer.json', productionComposerJsonText(DEV_COMPOSER_JSON));
    // Out of scope for source-parity: dist/ (freshness), third-party vendor/,
    // and sek-core files outside src/.
    put(artifact, 'dist/assets/main-abc123.js', 'const a = 1;\n');
    put(artifact, 'vendor/opis/string/src/X.php', '<?php\n');
    put(artifact, 'vendor/section-editor-kit/sek-core/composer.json', '{}\n');
    put(artifact, 'vendor/autoload.php', '<?php\n');
    return { artifact, plugin, core, kept: Object.keys(PLUGIN_FILES) };
  }

  function parity(f: ReturnType<typeof sourceFixture>): RuleResult {
    return compareSource(f.artifact, f.plugin, f.kept, f.core);
  }

  it('is a CLI rule, separate from the pure inspectPackage rules', () => {
    expect(CLI_RULE_NAMES).toEqual(['source-parity', 'inclusion', 'freshness']);
    expect(RULE_NAMES).not.toContain('inclusion');
    expect(RULE_NAMES).not.toContain('source-parity');
  });

  it('passes on a faithful copy, ignoring dist/, third-party vendor/ and sek-core outside src/', () => {
    const res = parity(sourceFixture());
    expect(res.name).toBe('source-parity');
    expect(res.status).toBe('pass');
    expect(res.hits).toEqual([]);
  });

  it('fails on a kept file missing from the artifact', () => {
    const f = sourceFixture();
    rmSync(join(f.artifact, 'includes/AdminPages.php'));
    expect(parity(f).hits).toEqual(['includes/AdminPages.php: missing from the artifact (present in the tracked plugin source)']);
  });

  it('fails on whole deleted directories (the reviewer\'s gutted artifact)', () => {
    const f = sourceFixture();
    rmSync(join(f.artifact, 'starter'), { recursive: true });
    rmSync(join(f.artifact, 'languages'), { recursive: true });
    const res = parity(f);
    expect(res.status).toBe('fail');
    expect(res.hits).toHaveLength(2);
  });

  it('fails on an extra file outside dist/ and vendor/', () => {
    const f = sourceFixture();
    put(f.artifact, 'includes/Extra.php', '<?php\n');
    expect(parity(f).hits).toEqual(['includes/Extra.php: extra in the artifact (not in the tracked plugin source)']);
  });

  it('fails on a changed byte in a kept file', () => {
    const f = sourceFixture();
    put(f.artifact, 'includes/AdminPages.php', '<?php\nclass AdminPages {}\n// drift\n');
    expect(parity(f).hits).toEqual(['includes/AdminPages.php: content differs from the tracked plugin source']);
  });

  it('fails when the source moved on after packaging (a stale artifact)', () => {
    const f = sourceFixture();
    put(f.plugin, 'starter/sek.yml', 'sections: [hero]\n');
    expect(parity(f).hits).toEqual(['starter/sek.yml: content differs from the tracked plugin source']);
  });

  it('fails on a symlink standing in for a kept file', () => {
    const f = sourceFixture();
    rmSync(join(f.artifact, 'readme.txt'));
    symlinkSync(join(f.plugin, 'readme.txt'), join(f.artifact, 'readme.txt'));
    expect(parity(f).hits.join('\n')).toContain('readme.txt: is a symlink in the artifact');
  });

  it('fails on sek-core drift: a changed byte, an extra file and a missing file', () => {
    const changed = sourceFixture();
    put(changed.artifact, `${SEK_CORE_ARTIFACT_SRC}/Sub/Thing.php`, '<?php\nclass Thing { }\n');
    expect(parity(changed).hits).toEqual([`${SEK_CORE_ARTIFACT_SRC}/Sub/Thing.php: content differs from packages/sek-core/src`]);

    const extra = sourceFixture();
    put(extra.artifact, `${SEK_CORE_ARTIFACT_SRC}/New.php`, '<?php\n');
    expect(parity(extra).hits).toEqual([`${SEK_CORE_ARTIFACT_SRC}/New.php: extra in the artifact (not in packages/sek-core/src)`]);

    const missing = sourceFixture();
    rmSync(join(missing.artifact, `${SEK_CORE_ARTIFACT_SRC}/Core.php`));
    expect(parity(missing).hits).toEqual([
      `${SEK_CORE_ARTIFACT_SRC}/Core.php: missing from the artifact (present in packages/sek-core/src)`,
    ]);
  });

  it('does not follow a symlinked sek-core/src: every source file reports missing (co-fires vendor-no-dev)', () => {
    const f = sourceFixture();
    const linked = join(scratch(), 'linked-src');
    cpSync(join(f.artifact, SEK_CORE_ARTIFACT_SRC), linked, { recursive: true });
    rmSync(join(f.artifact, SEK_CORE_ARTIFACT_SRC), { recursive: true });
    symlinkSync(linked, join(f.artifact, SEK_CORE_ARTIFACT_SRC));
    expect(parity(f).hits).toHaveLength(Object.keys(CORE_FILES).length);
  });

  it('derives the kept set from the packager\'s classifier: a stripped tracked file in the artifact is extra', () => {
    const f = sourceFixture();
    put(f.plugin, 'phpunit.xml.dist', '<phpunit/>\n');
    put(f.plugin, 'tests/FooTest.php', '<?php\n');
    const { kept } = classifyTrackedPaths([...f.kept, 'phpunit.xml.dist', 'tests/FooTest.php']);
    expect(compareSource(f.artifact, f.plugin, kept, f.core).status).toBe('pass');
    put(f.artifact, 'phpunit.xml.dist', '<phpunit/>\n');
    expect(compareSource(f.artifact, f.plugin, kept, f.core).hits).toEqual([
      'phpunit.xml.dist: extra in the artifact (not in the tracked plugin source)',
    ]);
  });

  it('reports could-not-run when a source directory is missing', () => {
    const f = sourceFixture();
    const res = compareSource(f.artifact, join(f.plugin, 'nope'), f.kept, f.core);
    expect(res.status).toBe('error');
    expect(exitCodeFor([res])).toBe(2);
    expect(compareSource(f.artifact, f.plugin, f.kept, join(f.core, 'nope')).status).toBe('error');
  });

  describe('generated root composer.json (Plugin Check missing_composer_json_file)', () => {
    it('passes with the generated production manifest beside vendor/autoload.php', () => {
      const f = sourceFixture();
      expect(existsSync(join(f.artifact, 'vendor/autoload.php'))).toBe(true);
      expect(parity(f)).toMatchObject({ status: 'pass', hits: [] });
    });

    it('fails when vendor/autoload.php ships without a root composer.json', () => {
      const f = sourceFixture();
      rmSync(join(f.artifact, 'composer.json'));
      const res = parity(f);
      expect(res.status).toBe('fail');
      expect(res.hits).toHaveLength(1);
      expect(res.hits[0]).toContain('composer.json: missing from the artifact');
      expect(res.hits[0]).toContain('missing_composer_json_file');
    });

    it('fails when the committed (dev-shaped) composer.json ships as is, naming the non-production keys', () => {
      const f = sourceFixture();
      put(f.artifact, 'composer.json', DEV_COMPOSER_JSON);
      const res = parity(f);
      expect(res.status).toBe('fail');
      expect(res.hits).toHaveLength(1);
      for (const key of ['repositories', 'require-dev', 'autoload-dev', 'scripts', 'minimum-stability']) {
        expect(res.hits[0]).toContain(key);
      }
    });

    it.each([
      ['repositories', { repositories: [{ type: 'path', url: '/var/www/packages/sek-core' }] }],
      ['require-dev', { 'require-dev': { 'phpunit/phpunit': '^9.6' } }],
    ])('fails when the manifest also carries %s', (key, extra) => {
      const f = sourceFixture();
      const generated = JSON.parse(productionComposerJsonText(DEV_COMPOSER_JSON));
      put(f.artifact, 'composer.json', `${JSON.stringify({ ...generated, ...extra }, null, 4)}\n`);
      const res = parity(f);
      expect(res.status).toBe('fail');
      expect(res.hits[0]).toContain(`carries non-production keys: ${key}`);
    });

    it('fails when the manifest differs from the projection (a dropped shipped dependency)', () => {
      const f = sourceFixture();
      const generated = JSON.parse(productionComposerJsonText(DEV_COMPOSER_JSON));
      delete generated.require['section-editor-kit/sek-core'];
      put(f.artifact, 'composer.json', `${JSON.stringify(generated, null, 4)}\n`);
      expect(parity(f).hits).toEqual([
        'composer.json: content differs from the production projection of the plugin composer.json',
      ]);
    });

    it('fails on a manifest that is not JSON, and on a symlinked one', () => {
      const bad = sourceFixture();
      put(bad.artifact, 'composer.json', '{ not json');
      expect(parity(bad).hits[0]).toContain('(not valid JSON)');

      const linked = sourceFixture();
      const target = join(scratch(), 'composer.json');
      writeFileSync(target, productionComposerJsonText(DEV_COMPOSER_JSON));
      rmSync(join(linked.artifact, 'composer.json'));
      symlinkSync(target, join(linked.artifact, 'composer.json'));
      expect(parity(linked).hits[0]).toContain('composer.json: is not a regular file');
    });

    it('reports could-not-run when the plugin has no composer.json to project', () => {
      const f = sourceFixture();
      rmSync(join(f.plugin, 'composer.json'));
      const res = parity(f);
      expect(res.status).toBe('error');
      expect(exitCodeFor([res])).toBe(2);
    });
  });

  describe('per channel (rules from channelRules, the packager\'s filter and transform)', () => {
    const UPDATER_FILE = 'includes/Updater/GitHubUpdater.php';
    const UPDATER_SRC = '<?php\nclass GitHubUpdater {}\n';

    function parityFor(f: ReturnType<typeof sourceFixture>, channel: string): RuleResult {
      return compareSource(f.artifact, f.plugin, f.kept, f.core, channelRules(channel));
    }

    /** sourceFixture() shaped as the github artifact: main file transformed. */
    function githubFixture(): ReturnType<typeof sourceFixture> {
      const f = sourceFixture();
      put(f.artifact, 'section-editor-kit.php', insertChannelHeader(MAIN_HEADER, GITHUB_RULES()));
      return f;
    }

    /** Adds the updater file to the source (tracked, kept) and, optionally, to the artifact. */
    function withUpdaterSource(f: ReturnType<typeof sourceFixture>, inArtifact: boolean): ReturnType<typeof sourceFixture> {
      put(f.plugin, UPDATER_FILE, UPDATER_SRC);
      if (inArtifact) put(f.artifact, UPDATER_FILE, UPDATER_SRC);
      return { ...f, kept: [...f.kept, UPDATER_FILE] };
    }

    it('passes the faithful wporg copy (main file byte-equal to the source)', () => {
      expect(parityFor(sourceFixture(), 'wporg')).toMatchObject({ status: 'pass', hits: [] });
    });

    it('passes the github copy whose main file is the source plus exactly the header line', () => {
      expect(parityFor(githubFixture(), 'github')).toMatchObject({ status: 'pass', hits: [] });
    });

    it('passes a wporg artifact that lacks includes/Updater/ although the source has it', () => {
      expect(parityFor(withUpdaterSource(sourceFixture(), false), 'wporg')).toMatchObject({ status: 'pass', hits: [] });
    });

    it('fails a wporg artifact that carries includes/Updater/ from a source that has it', () => {
      expect(parityFor(withUpdaterSource(sourceFixture(), true), 'wporg').hits).toEqual([
        `${UPDATER_FILE}: in the artifact, but the wporg channel excludes includes/Updater/`,
      ]);
    });

    it('passes a github artifact that carries includes/Updater/ when the source has it', () => {
      expect(parityFor(withUpdaterSource(githubFixture(), true), 'github')).toMatchObject({ status: 'pass', hits: [] });
    });

    it('fails a github artifact missing includes/Updater/ when the source has it', () => {
      expect(parityFor(withUpdaterSource(githubFixture(), false), 'github').hits).toEqual([
        `${UPDATER_FILE}: missing from the artifact (present in the tracked plugin source)`,
      ]);
    });

    it('fails a github main file with the header line inserted at a different position', () => {
      const f = sourceFixture();
      put(f.artifact, 'section-editor-kit.php', headerWith(GITHUB_RULES().headerLine!, 'Version:'));
      expect(parityFor(f, 'github').hits).toEqual([
        'section-editor-kit.php: content differs from the tracked plugin source with the github header line inserted after "Requires at least:"',
      ]);
    });

    it('fails a github main file without the header line (the untransformed source)', () => {
      expect(parityFor(sourceFixture(), 'github').hits).toEqual([
        'section-editor-kit.php: content differs from the tracked plugin source with the github header line inserted after "Requires at least:"',
      ]);
    });

    it('fails a wporg main file carrying the github header line', () => {
      expect(parityFor(githubFixture(), 'wporg').hits).toEqual([
        'section-editor-kit.php: content differs from the tracked plugin source',
      ]);
    });

    it('fails a github main file missing from the artifact, and a symlinked one', () => {
      const missing = githubFixture();
      rmSync(join(missing.artifact, 'section-editor-kit.php'));
      expect(parityFor(missing, 'github').hits).toEqual([
        'section-editor-kit.php: missing from the artifact (present in the tracked plugin source)',
      ]);
      const linked = githubFixture();
      rmSync(join(linked.artifact, 'section-editor-kit.php'));
      symlinkSync(join(linked.plugin, 'section-editor-kit.php'), join(linked.artifact, 'section-editor-kit.php'));
      expect(parityFor(linked, 'github').hits[0]).toContain('section-editor-kit.php: is a symlink in the artifact');
    });

    it('reports could-not-run when the source main file is one the transform refuses (two Requires at least lines)', () => {
      const f = githubFixture();
      put(f.plugin, 'section-editor-kit.php', MAIN_HEADER.replace(' */', ' * Requires at least: 6.8\n */'));
      const res = parityFor(f, 'github');
      expect(res.status).toBe('error');
      expect(res.message).toContain('expected exactly one "Requires at least:" line');
    });

    it('keeps the channel-free comparison when no rules are passed (the pre-channel contract)', () => {
      const f = withUpdaterSource(sourceFixture(), true);
      expect(compareSource(f.artifact, f.plugin, f.kept, f.core)).toMatchObject({ status: 'pass', hits: [] });
    });
  });
});

describe('inclusion (compareInclusion): every PHP file on disk that would ship is in the artifact', () => {
  // A plugin source dir (what is on disk, tracked or not), a sek-core src dir, and
  // an artifact copied from them the way the packager would: PHP in every
  // KEEP_TOP_LEVEL directory the walk covers, plus files the domain must ignore.
  const SOURCE_FILES: Record<string, string> = {
    'section-editor-kit.php': MAIN_HEADER,
    'readme.txt': '=== Section Editor Kit ===\n',
    'includes/AdminPages.php': '<?php\nclass AdminPages {}\n',
    'includes/Sub/Deep.php': '<?php\nclass Deep {}\n',
    'starter/templates/page.php': '<?php\n',
    'starter/sek.yml': 'sections: []\n',
    'languages/section-editor-kit.pot': 'msgid ""\n',
  };
  // On disk but never shipped: the packager's strip list (tests/, bin/, cli/, docs/).
  const NEVER_SHIPPED: Record<string, string> = {
    'tests/Unit/ThingTest.php': '<?php\n',
    'bin/install.php': '<?php\n',
    'cli/run.php': '<?php\n',
    'docs/example.php': '<?php\n',
  };

  interface Fixture {
    artifact: string;
    plugin: string;
    core: string;
    /** The plugin-relative paths git tracks: everything but what a test makes untracked. */
    tracked: string[];
  }

  function inclusionFixture(): Fixture {
    const base = scratch();
    const plugin = join(base, 'plugin');
    const core = join(base, 'sek-core-src');
    const artifact = join(base, 'artifact');
    for (const [rel, content] of Object.entries(SOURCE_FILES)) {
      put(plugin, rel, content);
      put(artifact, rel, content);
    }
    for (const [rel, content] of Object.entries(NEVER_SHIPPED)) put(plugin, rel, content);
    put(plugin, 'composer.json', DEV_COMPOSER_JSON);
    put(artifact, 'composer.json', productionComposerJsonText(DEV_COMPOSER_JSON));
    put(core, 'Core.php', '<?php\nclass Core {}\n');
    put(artifact, `${SEK_CORE_ARTIFACT_SRC}/Core.php`, '<?php\nclass Core {}\n');
    put(artifact, 'dist/assets/main-abc123.js', 'const a = 1;\n');
    return { artifact, plugin, core, tracked: [...Object.keys(SOURCE_FILES), ...Object.keys(NEVER_SHIPPED), 'composer.json'] };
  }

  /** What the CLI composes: source-parity over the tracked kept set, inclusion over the disk walk. */
  function both(f: Fixture, channel = 'wporg'): { parity: RuleResult; inclusion: RuleResult } {
    const { kept } = classifyTrackedPaths(f.tracked);
    return {
      parity: compareSource(f.artifact, f.plugin, kept, f.core, channelRules(channel)),
      inclusion: compareInclusion(f.artifact, f.plugin, channel, { tracked: f.tracked }),
    };
  }

  it('is a CLI rule, named inclusion, and passes on a faithful artifact (both rules pass, both channels)', () => {
    const f = inclusionFixture();
    const { parity, inclusion } = both(f);
    expect(inclusion.name).toBe('inclusion');
    expect(parity.status).toBe('pass');
    expect(inclusion).toMatchObject({ status: 'pass', hits: [] });
    expect(compareInclusion(f.artifact, f.plugin, 'github', { tracked: f.tracked }).status).toBe('pass');
  });

  it('has a domain of every *.php under each KEEP_TOP_LEVEL directory plus the main file, and nothing else', () => {
    const f = inclusionFixture();
    for (const dir of ['assets', 'configs', 'schemas', 'languages', 'demo-content']) put(f.plugin, `${dir}/Probe.php`, '<?php\n');
    put(f.plugin, 'vendor/acme/lib/V.php', '<?php\n');
    put(f.plugin, 'dist/entry.php', '<?php\n');
    put(f.plugin, 'includes/data.json', '{}\n');
    expect(inclusionDomain(f.plugin, channelRules('wporg'))).toEqual([
      'assets/Probe.php',
      'configs/Probe.php',
      'demo-content/Probe.php',
      'includes/AdminPages.php',
      'includes/Sub/Deep.php',
      'languages/Probe.php',
      'schemas/Probe.php',
      'section-editor-kit.php',
      'starter/templates/page.php',
    ]);
  });

  // The mutants. Each file is on disk and absent from the artifact.
  it('fails on an UNTRACKED includes/Foo.php absent from the artifact, naming it as untracked: inclusion alone', () => {
    const f = inclusionFixture();
    put(f.plugin, 'includes/Foo.php', '<?php\nclass Foo {}\n');
    const { parity, inclusion } = both(f);
    expect(parity.status).toBe('pass'); // not in the kept set, so source-parity cannot see it
    expect(inclusion.status).toBe('fail');
    expect(inclusion.hits).toEqual([
      'includes/Foo.php: PHP file in the plugin source (NOT tracked by git (untracked or ignored)) that the wporg build would ship, absent from the artifact',
    ]);
  });

  it('fails on a TRACKED file deleted from the artifact, naming it as tracked: co-fires with source-parity', () => {
    const f = inclusionFixture();
    rmSync(join(f.artifact, 'includes/AdminPages.php'));
    const { parity, inclusion } = both(f);
    expect(inclusion.hits).toEqual([
      'includes/AdminPages.php: PHP file in the plugin source (tracked by git) that the wporg build would ship, absent from the artifact',
    ]);
    expect(parity.hits).toEqual(['includes/AdminPages.php: missing from the artifact (present in the tracked plugin source)']);
  });

  it('fails on a missing nested includes/ file (includes/Sub/Deep.php)', () => {
    const f = inclusionFixture();
    rmSync(join(f.artifact, 'includes/Sub/Deep.php'));
    expect(both(f).inclusion.hits).toEqual([
      'includes/Sub/Deep.php: PHP file in the plugin source (tracked by git) that the wporg build would ship, absent from the artifact',
    ]);
  });

  it('fails on a missing starter/ PHP file (starter/templates/page.php)', () => {
    const f = inclusionFixture();
    rmSync(join(f.artifact, 'starter/templates/page.php'));
    expect(both(f).inclusion.hits).toEqual([
      'starter/templates/page.php: PHP file in the plugin source (tracked by git) that the wporg build would ship, absent from the artifact',
    ]);
  });

  it('fails on a missing main file', () => {
    const f = inclusionFixture();
    rmSync(join(f.artifact, 'section-editor-kit.php'));
    expect(both(f).inclusion.hits.join('\n')).toContain('section-editor-kit.php: PHP file in the plugin source (tracked by git)');
  });

  it.each(['assets', 'configs', 'schemas', 'languages', 'demo-content'])(
    'fails on an untracked %s/Probe.php absent from the artifact (every KEEP_TOP_LEVEL directory is in the domain)',
    (dir) => {
      const f = inclusionFixture();
      put(f.plugin, `${dir}/Probe.php`, '<?php\n');
      expect(both(f).inclusion.hits).toEqual([
        `${dir}/Probe.php: PHP file in the plugin source (NOT tracked by git (untracked or ignored)) that the wporg build would ship, absent from the artifact`,
      ]);
    },
  );

  it('fails on an IGNORED dev file the maker forgot (includes/Scratch.php, not in the tracked set): intended behaviour', () => {
    const f = inclusionFixture();
    put(f.plugin, 'includes/Scratch.php', '<?php\n// scratch\n');
    const { parity, inclusion } = both(f);
    expect(parity.status).toBe('pass');
    expect(inclusion.hits[0]).toContain('includes/Scratch.php: PHP file in the plugin source (NOT tracked by git');
  });

  it('only words the hit differently without a tracked set (the pure function never shells out)', () => {
    const f = inclusionFixture();
    put(f.plugin, 'includes/Foo.php', '<?php\n');
    expect(compareInclusion(f.artifact, f.plugin, 'wporg').hits).toEqual([
      'includes/Foo.php: PHP file in the plugin source (tracking unknown) that the wporg build would ship, absent from the artifact',
    ]);
  });

  // Per channel: the excluded prefix comes from channelRules.
  it('wporg: a source includes/Updater/GitHubUpdater.php absent from the artifact passes (excluded by channelRules)', () => {
    const f = inclusionFixture();
    put(f.plugin, 'includes/Updater/GitHubUpdater.php', '<?php\nclass GitHubUpdater {}\n');
    f.tracked.push('includes/Updater/GitHubUpdater.php');
    const { parity, inclusion } = both(f, 'wporg');
    expect(inclusion).toMatchObject({ status: 'pass', hits: [] });
    expect(parity.status).toBe('pass');
  });

  it('github: the same absent includes/Updater/GitHubUpdater.php fails', () => {
    const f = inclusionFixture();
    put(f.plugin, 'includes/Updater/GitHubUpdater.php', '<?php\nclass GitHubUpdater {}\n');
    f.tracked.push('includes/Updater/GitHubUpdater.php');
    expect(compareInclusion(f.artifact, f.plugin, 'github', { tracked: f.tracked }).hits).toEqual([
      'includes/Updater/GitHubUpdater.php: PHP file in the plugin source (tracked by git) that the github build would ship, absent from the artifact',
    ]);
  });

  it('passes when the github artifact carries the Updater file', () => {
    const f = inclusionFixture();
    for (const root of [f.plugin, f.artifact]) put(root, 'includes/Updater/GitHubUpdater.php', '<?php\nclass GitHubUpdater {}\n');
    expect(compareInclusion(f.artifact, f.plugin, 'github').status).toBe('pass');
  });

  // Hard-excluded paths are never in the domain.
  it.each(['includes/node_modules/dep/index.php', 'includes/.gitscratch.php'])(
    'passes for an includes/ file that isHardExcluded matches (%s), absent from the artifact',
    (rel) => {
      const f = inclusionFixture();
      put(f.plugin, rel, '<?php\n');
      expect(isHardExcluded(rel)).toBe(true);
      expect(both(f).inclusion).toMatchObject({ status: 'pass', hits: [] });
    },
  );

  // Co-firing: a file added to the artifact only.
  it('a file added to the artifact only fails source-parity, not inclusion', () => {
    const f = inclusionFixture();
    put(f.artifact, 'includes/Extra.php', '<?php\n');
    const { parity, inclusion } = both(f);
    expect(parity.hits).toEqual(['includes/Extra.php: extra in the artifact (not in the tracked plugin source)']);
    expect(inclusion.status).toBe('pass');
  });

  // Unread classes, each with its expected outcome (none: justified in the header).
  it.each(Object.keys(NEVER_SHIPPED))('unread class: %s is on disk, strip-listed and absent from the artifact: passes (not shipped by design)', (rel) => {
    const f = inclusionFixture();
    expect(existsSync(join(f.plugin, rel))).toBe(true);
    expect(existsSync(join(f.artifact, rel))).toBe(false);
    expect(both(f).inclusion.status).toBe('pass');
  });

  it('unread class: an untracked non-PHP file (starter/new.yml) absent from the artifact passes (the rule is PHP-only)', () => {
    const f = inclusionFixture();
    put(f.plugin, 'starter/new.yml', 'sections: []\n');
    put(f.plugin, 'includes/legacy.inc', '<?php\n');
    expect(both(f).inclusion).toMatchObject({ status: 'pass', hits: [] });
  });

  it('unread class: an untracked PHP file outside every KEEP_TOP_LEVEL directory (extras/Foo.php) passes (the packager would never ship it)', () => {
    const f = inclusionFixture();
    put(f.plugin, 'extras/Foo.php', '<?php\n');
    expect(both(f).inclusion).toMatchObject({ status: 'pass', hits: [] });
  });

  it('counts a symlink in the artifact as present (no-symlinks and source-parity name it)', () => {
    const f = inclusionFixture();
    rmSync(join(f.artifact, 'includes/AdminPages.php'));
    symlinkSync(join(f.plugin, 'includes/AdminPages.php'), join(f.artifact, 'includes/AdminPages.php'));
    const { parity, inclusion } = both(f);
    expect(inclusion.status).toBe('pass');
    expect(parity.hits.join('\n')).toContain('includes/AdminPages.php: is a symlink in the artifact');
  });

  // Could not run.
  it('reports could-not-run for an unknown channel and for a missing plugin directory', () => {
    const f = inclusionFixture();
    const unknown = compareInclusion(f.artifact, f.plugin, 'svn');
    expect(unknown.status).toBe('error');
    expect(unknown.message).toContain('expected one of github, wporg');
    const missing = compareInclusion(f.artifact, join(f.plugin, 'nope'), 'wporg');
    expect(missing.status).toBe('error');
    expect(missing.message).toContain('plugin source directory not found');
    expect(exitCodeFor([unknown])).toBe(2);
  });
});

describe('CLI channel contract (execFile, args array, scratch dir; refuses before any build)', () => {
  const script = join(REPO_ROOT, 'scripts/check-package.mjs');

  async function run(args: string[]): Promise<{ code: number; stderr: string }> {
    try {
      const { stderr } = await execFileAsync(process.execPath, [script, ...args], { cwd: REPO_ROOT });
      return { code: 0, stderr };
    } catch (err) {
      const e = err as { code: number; stderr: string };
      return { code: e.code, stderr: e.stderr };
    }
  }

  it('exits 2 with a named message when --channel is missing', async () => {
    const { code, stderr } = await run([cleanTree()]);
    expect(code).toBe(2);
    expect(stderr).toContain('check-package: could not run: no channel given: pass --channel=<github|wporg>');
  });

  it('exits 2 with a named message for an unknown channel', async () => {
    const { code, stderr } = await run(['--channel=svn', cleanTree()]);
    expect(code).toBe(2);
    expect(stderr).toContain('unknown channel "svn": expected one of github, wporg');
  });

  it('exits 2 with a named message for a repeated --channel', async () => {
    const { code, stderr } = await run(['--channel=wporg', '--channel=github', cleanTree()]);
    expect(code).toBe(2);
    expect(stderr).toContain('--channel given 2 times (wporg, github)');
  });

  it('parses the channel, the positional dir and the bypass flag, and defaults the dir per channel', () => {
    const dir = cleanTree();
    expect(parseCheckArgs(['--channel=github', dir, '--allow-placeholder-urls'])).toEqual({
      channel: 'github',
      artifactDir: dir,
      allowPlaceholderUrls: true,
    });
    expect(parseCheckArgs(['--channel=wporg']).artifactDir).toBe(join(REPO_ROOT, 'build/wporg/section-editor-kit'));
    expect(parseCheckArgs(['--channel=github']).artifactDir).toBe(join(REPO_ROOT, 'build/github/section-editor-kit'));
  });
});

describe('productionComposerJson (package-free.mjs, shared with source-parity)', () => {
  it('keeps only name, description, type, license, require and autoload, in that order', () => {
    expect(PRODUCTION_COMPOSER_KEYS).toEqual(['name', 'description', 'type', 'license', 'require', 'autoload']);
    const projected = productionComposerJson(JSON.parse(DEV_COMPOSER_JSON));
    expect(Object.keys(projected)).toEqual([...PRODUCTION_COMPOSER_KEYS]);
  });

  it('keeps section-editor-kit/sek-core in require and the SEKEditor\\ PSR-4 autoload', () => {
    const projected = productionComposerJson(JSON.parse(DEV_COMPOSER_JSON)) as {
      require: Record<string, string>;
      autoload: { 'psr-4': Record<string, string> };
    };
    expect(projected.require['section-editor-kit/sek-core']).toBe('*');
    expect(projected.autoload['psr-4']['SEKEditor\\']).toBe('includes/');
  });

  it('leaks no monorepo path or development-only content into the text', () => {
    const text = productionComposerJsonText(DEV_COMPOSER_JSON);
    for (const needle of ['packages/sek-core', 'symlink', 'phpunit', 'tests/', 'make-pot', 'minimum-stability', 'repositories']) {
      expect(text).not.toContain(needle);
    }
    expect(text.endsWith('}\n')).toBe(true);
    expect(productionComposerJsonText(DEV_COMPOSER_JSON)).toBe(text);
  });

  it('throws when require or autoload is missing', () => {
    const source = JSON.parse(DEV_COMPOSER_JSON);
    expect(() => productionComposerJson({ ...source, require: undefined })).toThrow('"require"');
    expect(() => productionComposerJson({ ...source, autoload: undefined })).toThrow('"autoload"');
  });
});
