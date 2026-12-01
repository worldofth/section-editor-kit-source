<?php

declare(strict_types=1);

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Turns an unconfigured classic theme into a working SEK theme, and back.
 *
 * The plugin bundles a mini-theme source tree (`starter/`). On an explicit
 * user action this service writes that tree into the active theme through the
 * WP_Filesystem API (the ACF Local JSON precedent), optionally edits the
 * theme's `page.php` behind strict token-level detection, records everything
 * it wrote in the `sekeditor_starter_install` option, and reverses it from that
 * record. A read-only or unsafe environment surfaces as plan blockers, so the
 * admin screen can degrade to instructions instead of writing.
 *
 * The directories are injected so tests can point the service at throwaway
 * copies. The bootstrap passes `apply_filters('sekeditor/theme_directory',
 * get_template_directory())` (the write target: the parent theme under a
 * child theme, matching the bootstrap ConfigLoader), `SEKEDITOR_PLUGIN_DIR .
 * 'starter'`, and `get_stylesheet_directory()` (the active theme's own dir,
 * which differs from the target only under a child theme).
 *
 * Path safety: every write and delete target is composed from the theme dir
 * and a map-produced (or manifest-recorded) relative path, then checked the
 * ConfigFileManager way: no null byte, no absolute path, no `..`, the nearest
 * existing ancestor resolves under `realpath()` of the theme dir, and no
 * existing component of the path (intermediate directory or the target
 * itself) is a symlink. A failed check throws before anything is written or
 * deleted.
 *
 * This service never creates, edits or deletes posts. The demo page and its
 * media belong to the demo importer, which tracks and removes them through its
 * own record; `recordPageId()` stores the page id here for display only.
 */
class StarterInstaller
{
    public const OPTION = 'sekeditor_starter_install';

    public const MANIFEST_VERSION = 1;

    /** Context passed to wp_is_file_mod_allowed() (filterable via `file_mod_allowed`). */
    public const FILE_MOD_CONTEXT = 'sekeditor_starter_install';

    public const PAGE_PHP = 'page.php';

    public const PAGE_PHP_BACKUP = 'page.php.sek-backup';

    /** The statement that replaces the single bare `the_content();` call in an edited page.php. */
    public const PAGE_PHP_REPLACEMENT = "if (function_exists('sekeditor_render_sections') && (\$sekeditor_out = sekeditor_render_sections()) !== '') { echo \$sekeditor_out; } else { the_content(); }";

    /** Starter (and theme) config directories, in the order their files are written. */
    private const CONFIG_DIRS = ['sections' => 'section', 'post-types' => 'post-type'];

    private string $themeDir;

    private string $starterDir;

    private string $activeThemeDir;

    private ?\WP_Filesystem_Base $filesystem = null;

    /**
     * @param string $themeDir       The theme dir the starter tree is written into.
     * @param string $starterDir     The bundled starter source tree.
     * @param string $activeThemeDir The active theme's own dir (get_stylesheet_directory()).
     *                               When it is not the target dir (a child theme) and has
     *                               its own page.php, WordPress renders pages from that
     *                               file, so the target's page.php edit is not offered.
     *                               Empty means "same as the target".
     */
    public function __construct(string $themeDir, string $starterDir, string $activeThemeDir = '')
    {
        $this->themeDir = rtrim($themeDir, '/');
        $this->starterDir = rtrim($starterDir, '/');
        $this->activeThemeDir = rtrim($activeThemeDir, '/');
    }

    /**
     * Describe what install() would change, as data only (no prose).
     *
     * Shape:
     *
     *     [
     *         'items' => [
     *             ['type' => 'config', 'path' => '.sek.yml'],
     *             ['type' => 'section', 'path' => 'sections/<file>'],      // one per starter section file
     *             ['type' => 'post-type', 'path' => 'post-types/<file>'],  // one per starter post-type file
     *             ['type' => 'page-template', 'path' => 'sek-starter-template.php'],
     *             ['type' => 'page-php-edit', 'path' => 'page.php'],       // only when pagePhpEditOffered
     *             ['type' => 'demo-content'],                              // demo page + media (importer-owned)
     *         ],
     *         'pagePhpEditOffered' => bool,
     *         'blockers' => [
     *             ['code' => 'no-theme-dir'|'block-theme'|'filesystem-method'|'file-mods-disallowed'
     *                        |'target-exists'|'config-dir-occupied'|'already-installed',
     *              'path' => <theme-relative path>|null],
     *         ],
     *     ]
     *
     * Every `path` is theme-relative. install() refuses while `blockers` is
     * non-empty.
     *
     * @return array{items: list<array{type: string, path?: string}>, pagePhpEditOffered: bool, blockers: list<array{code: string, path: ?string}>}
     */
    public function plan(): array
    {
        $items = [];
        foreach ($this->fileMap() as $entry) {
            $items[] = ['type' => $entry['type'], 'path' => $entry['target']];
        }

        $offered = $this->editedPagePhp() !== null;
        if ($offered) {
            $items[] = ['type' => 'page-php-edit', 'path' => self::PAGE_PHP];
        }
        $items[] = ['type' => 'demo-content'];

        return [
            'items' => $items,
            'pagePhpEditOffered' => $offered,
            'blockers' => $this->blockers(),
        ];
    }

    /**
     * Write the starter tree (and, when asked and offered, edit page.php) into the theme.
     *
     * Recomputes plan() first and refuses while it reports blockers, or when
     * the page.php edit is requested but not offered, which closes the window
     * between the confirmation screen and the POST. Any failed write rolls
     * back everything this call wrote: written files are deleted, created
     * directories are removed when empty, and page.php is restored from the
     * original bytes when its edit was attempted.
     *
     * Returns `['ok' => true, 'written' => list<theme-relative path>, 'pagePhpEdited' => bool]`
     * or `['ok' => false, 'errors' => list<code>]`. A refusal on blockers also
     * carries `'blockers'` (the plan's list); a write failure also carries
     * `'failed'` (the theme-relative paths that failed). Error codes:
     * the blocker codes, `page-php-edit-not-offered`, `filesystem-init-failed`,
     * `source-read-failed`, `mkdir-failed`, `write-failed`,
     * `backup-verify-failed`, `page-php-edit-failed`, `manifest-write-failed`
     * and `rollback-incomplete`.
     *
     * @throws \RuntimeException When a target path fails the containment or symlink check.
     */
    public function install(bool $editPagePhp = false): array
    {
        $plan = $this->plan();
        if ($plan['blockers'] !== []) {
            return [
                'ok' => false,
                'errors' => array_values(array_unique(array_column($plan['blockers'], 'code'))),
                'blockers' => $plan['blockers'],
            ];
        }
        if ($editPagePhp && ! $plan['pagePhpEditOffered']) {
            return ['ok' => false, 'errors' => ['page-php-edit-not-offered']];
        }

        // Check every target before anything is written.
        $writes = [];
        foreach ($this->fileMap() as $entry) {
            $writes[] = $entry + ['abs' => $this->targetPath($entry['target'])];
            foreach ($this->parentDirs($entry['target']) as $dir) {
                $this->targetPath($dir);
            }
        }
        $pageAbs = $editPagePhp ? $this->targetPath(self::PAGE_PHP) : '';
        $backupAbs = $editPagePhp ? $this->targetPath(self::PAGE_PHP_BACKUP) : '';
        $realThemeDir = $this->realThemeDir();

        $fs = $this->initFilesystem();
        if ($fs === null) {
            return ['ok' => false, 'errors' => ['filesystem-init-failed']];
        }

        $written = [];
        $hashes = [];
        $createdDirs = [];
        $failed = [];
        $error = null;
        $pageOriginal = null;
        $editedSha1 = null;
        $originalSha1 = null;

        try {
            foreach ($writes as $write) {
                $contents = $fs->get_contents($this->starterDir . '/' . $write['source']);
                if (! is_string($contents)) {
                    $error = 'source-read-failed';
                    $failed[] = $write['target'];
                    break;
                }
                $dirFailure = $this->createParentDirs($write['target'], $createdDirs);
                if ($dirFailure !== null) {
                    $error = 'mkdir-failed';
                    $failed[] = $dirFailure;
                    break;
                }
                if (! $this->writeFile($write['abs'], $contents)) {
                    $error = 'write-failed';
                    $failed[] = $write['target'];
                    break;
                }
                $written[] = $write['target'];
                $hashes[$write['target']] = sha1($contents);
            }

            if ($error === null && $editPagePhp) {
                $original = $fs->get_contents($pageAbs);
                $edited = is_string($original) ? self::editPagePhpSource($original) : null;
                if ($edited === null) {
                    $error = 'page-php-edit-failed';
                    $failed[] = self::PAGE_PHP;
                } elseif (! $this->writeFile($backupAbs, $original)) {
                    $error = 'write-failed';
                    $failed[] = self::PAGE_PHP_BACKUP;
                } else {
                    $written[] = self::PAGE_PHP_BACKUP;
                    if ($fs->get_contents($backupAbs) !== $original) {
                        $error = 'backup-verify-failed';
                        $failed[] = self::PAGE_PHP_BACKUP;
                    } else {
                        // From here on a rollback restores page.php from these bytes.
                        $pageOriginal = $original;
                        if (! $this->writeFile($pageAbs, $edited)) {
                            $error = 'write-failed';
                            $failed[] = self::PAGE_PHP;
                        } else {
                            $written[] = self::PAGE_PHP;
                            $editedSha1 = sha1($edited);
                            $originalSha1 = sha1($original);
                        }
                    }
                }
            }
        } catch (\Throwable $e) {
            $this->rollback($written, $createdDirs, $pageOriginal);
            throw $e;
        }

        if ($error === null) {
            $manifest = [
                'version' => self::MANIFEST_VERSION,
                'themeDir' => $realThemeDir,
                'themeName' => $this->targetThemeName(),
                'files' => $hashes,
                'createdDirs' => $createdDirs,
                'pagePhp' => $editedSha1 === null ? null : [
                    'backup' => self::PAGE_PHP_BACKUP,
                    'originalSha1' => $originalSha1,
                    'editedSha1' => $editedSha1,
                ],
                'pageId' => null,
                'installedAt' => time(),
            ];
            if (! add_option(self::OPTION, $manifest, '', false)) {
                $error = 'manifest-write-failed';
            }
        }

        if ($error !== null) {
            $errors = [$error];
            $leftovers = $this->rollback($written, $createdDirs, $pageOriginal);
            if ($leftovers !== []) {
                $errors[] = 'rollback-incomplete';
                $failed = array_merge($failed, $leftovers);
            }
            return ['ok' => false, 'errors' => $errors, 'failed' => $failed];
        }

        return ['ok' => true, 'written' => $written, 'pagePhpEdited' => $editedSha1 !== null];
    }

    /**
     * Reverse an install from its manifest.
     *
     * - A recorded file is deleted only while its sha1 still matches the
     *   record; an edited file is kept and reported under `kept`; a file that
     *   is already gone is reported under `missing` (not an error).
     * - page.php is restored from the backup only while page.php still
     *   matches the post-edit sha1 AND the backup still matches the original's
     *   sha1 recorded at install, then the backup is deleted. If page.php
     *   changed (or was deleted) since the edit, or the backup was edited,
     *   truncated or deleted, page.php and the backup are both left alone and
     *   reported; a user's later edits are never overwritten and a damaged
     *   backup is never restored.
     * - Each created directory is removed only when it is empty, deepest first.
     * - The option is deleted only when nothing was kept. Otherwise it is
     *   rewritten to list only what remains: `files` narrows to the kept
     *   files, `createdDirs` to the directories still present, `pagePhp` to
     *   null unless page.php/its backup were kept, and `pageId` resets to null
     *   (the demo page is the importer's to remove). `version`, `themeDir`,
     *   `themeName` and `installedAt` stay unchanged, so
     *   manifestMatchesTheme() stays true and a later uninstall can finish.
     *
     * Returns `['ok' => true, 'deleted' => list<path>, 'kept' => list<path>,
     * 'missing' => list<path>, 'pagePhpRestored' => bool]` (`deleted` includes
     * removed directories and the deleted backup), or `['ok' => false,
     * 'errors' => ['not-installed']]`, or `['ok' => false, 'errors' =>
     * ['theme-mismatch'], 'themeName' => installedThemeName()]` when the
     * manifest records a different theme dir (nothing is touched), or
     * `['ok' => false, 'errors' => ['filesystem-init-failed']]`.
     *
     * @throws \RuntimeException When a recorded path fails the containment or symlink check.
     */
    public function uninstall(): array
    {
        $manifest = $this->manifest();
        if ($manifest === null) {
            return ['ok' => false, 'errors' => ['not-installed']];
        }
        if (! $this->manifestMatchesTheme()) {
            return [
                'ok' => false,
                'errors' => ['theme-mismatch'],
                'themeName' => $this->installedThemeName(),
            ];
        }

        $files = is_array($manifest['files'] ?? null) ? $manifest['files'] : [];
        $dirs = is_array($manifest['createdDirs'] ?? null) ? array_map('strval', $manifest['createdDirs']) : [];
        $pagePhp = is_array($manifest['pagePhp'] ?? null) ? $manifest['pagePhp'] : null;

        // Check every recorded path before anything is deleted.
        $fileTargets = [];
        foreach ($files as $relative => $sha1) {
            $fileTargets[(string) $relative] = $this->targetPath((string) $relative);
        }
        $dirTargets = [];
        foreach ($dirs as $relative) {
            $dirTargets[$relative] = $this->targetPath($relative);
        }
        $pageAbs = $pagePhp !== null ? $this->targetPath(self::PAGE_PHP) : '';
        $backupAbs = $pagePhp !== null ? $this->targetPath(self::PAGE_PHP_BACKUP) : '';

        $fs = $this->initFilesystem();
        if ($fs === null) {
            return ['ok' => false, 'errors' => ['filesystem-init-failed']];
        }

        $deleted = [];
        $kept = [];
        $missing = [];
        $keptFiles = [];

        foreach ($fileTargets as $relative => $abs) {
            if (! is_file($abs)) {
                $missing[] = $relative;
                continue;
            }
            $current = $fs->get_contents($abs);
            if (is_string($current) && sha1($current) === $files[$relative] && $fs->delete($abs, false, 'f')) {
                $deleted[] = $relative;
                continue;
            }
            $kept[] = $relative;
            $keptFiles[$relative] = $files[$relative];
        }

        $pagePhpRestored = false;
        $keepPagePhpRecord = false;
        if ($pagePhp !== null) {
            $currentPage = is_file($pageAbs) ? $fs->get_contents($pageAbs) : false;
            $backup = is_file($backupAbs) ? $fs->get_contents($backupAbs) : false;
            $pageUnchanged = is_string($currentPage) && sha1($currentPage) === ($pagePhp['editedSha1'] ?? null);
            $backupIntact = is_string($backup) && sha1($backup) === ($pagePhp['originalSha1'] ?? null);

            if ($pageUnchanged && $backupIntact
                && $this->writeFile($pageAbs, $backup)
                && $fs->get_contents($pageAbs) === $backup
            ) {
                $pagePhpRestored = true;
                if ($fs->delete($backupAbs, false, 'f')) {
                    $deleted[] = self::PAGE_PHP_BACKUP;
                } else {
                    $kept[] = self::PAGE_PHP_BACKUP;
                    $keepPagePhpRecord = true;
                }
            } else {
                // page.php changed or was deleted, the backup is not the recorded
                // original, or the restore failed: leave both files.
                foreach ([self::PAGE_PHP => $pageAbs, self::PAGE_PHP_BACKUP => $backupAbs] as $relative => $abs) {
                    if (file_exists($abs)) {
                        $kept[] = $relative;
                        $keepPagePhpRecord = true;
                    } else {
                        $missing[] = $relative;
                    }
                }
            }
        }

        $remainingDirs = [];
        foreach ($this->deepestFirst(array_keys($dirTargets)) as $relative) {
            $abs = $dirTargets[$relative];
            if (! is_dir($abs)) {
                continue;
            }
            if ($this->isEmptyDir($abs) && $fs->rmdir($abs)) {
                $deleted[] = $relative;
                continue;
            }
            $remainingDirs[] = $relative;
        }

        if ($keptFiles === [] && ! $keepPagePhpRecord) {
            delete_option(self::OPTION);
        } else {
            $manifest['files'] = $keptFiles;
            $manifest['createdDirs'] = $remainingDirs;
            $manifest['pagePhp'] = $keepPagePhpRecord ? $pagePhp : null;
            $manifest['pageId'] = null;
            update_option(self::OPTION, $manifest, false);
        }

        return [
            'ok' => true,
            'deleted' => $deleted,
            'kept' => $kept,
            'missing' => $missing,
            'pagePhpRestored' => $pagePhpRestored,
        ];
    }

    public function isInstalled(): bool
    {
        return $this->manifest() !== null;
    }

    /**
     * The stored install manifest, or null when there is none.
     */
    public function manifest(): ?array
    {
        $manifest = get_option(self::OPTION, null);
        return is_array($manifest) ? $manifest : null;
    }

    /**
     * True only when a manifest exists and records this instance's theme dir
     * (compared by realpath). The one place that comparison lives.
     */
    public function manifestMatchesTheme(): bool
    {
        $manifest = $this->manifest();
        if ($manifest === null || ! is_string($manifest['themeDir'] ?? null)) {
            return false;
        }
        $real = $this->themeDir === '' ? false : realpath($this->themeDir);
        return $real !== false && $manifest['themeDir'] === $real;
    }

    /**
     * Display name of the theme this instance writes into: the `Theme Name`
     * header of the target dir's style.css, falling back to the dir's name
     * (e.g. a `sekeditor/theme_directory` target that is not a theme). Empty when
     * there is no target dir. Derived from the target dir, never from
     * get_template()/get_stylesheet(), so under a child theme it names the
     * parent that actually receives the files. install() records it in the
     * manifest as `themeName`.
     */
    public function targetThemeName(): string
    {
        $real = $this->themeDir === '' ? false : realpath($this->themeDir);
        if ($real === false || ! is_dir($real)) {
            return '';
        }
        $theme = wp_get_theme(basename($real), dirname($real));
        $name = $theme->exists() ? trim((string) $theme->get('Name')) : '';
        return $name !== '' ? $name : basename($real);
    }

    /**
     * The theme name recorded in the manifest at install (targetThemeName()
     * at that time), or '' when nothing is installed. The one source for every
     * screen and notice that names the installed theme.
     */
    public function installedThemeName(): string
    {
        $manifest = $this->manifest();
        return is_string($manifest['themeName'] ?? null) ? $manifest['themeName'] : '';
    }

    /**
     * Record the demo page id in the manifest, for display only (the "View
     * demo page" link and the remove screen). The importer owns the page.
     */
    public function recordPageId(int $pageId): void
    {
        $manifest = $this->manifest();
        if ($manifest === null) {
            return;
        }
        $manifest['pageId'] = $pageId;
        update_option(self::OPTION, $manifest, false);
    }

    /**
     * Write one file through WP_Filesystem. A protected seam so tests can
     * simulate a mid-install write failure.
     */
    protected function writeFile(string $path, string $contents): bool
    {
        return $this->filesystem !== null && $this->filesystem->put_contents($path, $contents, FS_CHMOD_FILE);
    }

    /**
     * The starter source -> theme target map: the one place the mapping lives.
     *
     * `sek.yml` -> `.sek.yml`; every file under `sections/` and `post-types/`
     * keeps its relative path; the page template goes to the theme root. The
     * starter tree is enumerated at runtime.
     *
     * @return list<array{source: string, target: string, type: string}>
     */
    private function fileMap(): array
    {
        $map = [['source' => 'sek.yml', 'target' => '.sek.yml', 'type' => 'config']];
        foreach (self::CONFIG_DIRS as $dir => $type) {
            foreach ($this->listFiles($this->starterDir . '/' . $dir) as $relative) {
                $map[] = ['source' => $dir . '/' . $relative, 'target' => $dir . '/' . $relative, 'type' => $type];
            }
        }
        $map[] = [
            'source' => 'page-templates/sek-starter-template.php',
            'target' => 'sek-starter-template.php',
            'type' => 'page-template',
        ];
        return $map;
    }

    /**
     * @return list<array{code: string, path: ?string}>
     */
    private function blockers(): array
    {
        $blockers = [];
        $hasThemeDir = $this->themeDir !== '' && is_dir($this->themeDir);

        if (! $hasThemeDir) {
            $blockers[] = ['code' => 'no-theme-dir', 'path' => null];
        } else {
            // The same probe WP_Theme::is_block_theme() makes, run on the injected dir.
            foreach (['templates/index.html', 'block-templates/index.html'] as $relative) {
                if (is_file($this->themeDir . '/' . $relative)) {
                    $blockers[] = ['code' => 'block-theme', 'path' => $relative];
                    break;
                }
            }

            require_once ABSPATH . 'wp-admin/includes/file.php';
            if (get_filesystem_method([], $this->themeDir, true) !== 'direct') {
                $blockers[] = ['code' => 'filesystem-method', 'path' => null];
            }
        }

        if (! wp_is_file_mod_allowed(self::FILE_MOD_CONTEXT)) {
            $blockers[] = ['code' => 'file-mods-disallowed', 'path' => null];
        }

        if ($hasThemeDir) {
            foreach ($this->fileMap() as $entry) {
                $abs = $this->themeDir . '/' . $entry['target'];
                if (file_exists($abs) || is_link($abs)) {
                    $blockers[] = ['code' => 'target-exists', 'path' => $entry['target']];
                }
            }
            foreach (array_keys(self::CONFIG_DIRS) as $dir) {
                if ($this->containsYaml($this->themeDir . '/' . $dir)) {
                    $blockers[] = ['code' => 'config-dir-occupied', 'path' => $dir];
                }
            }
        }

        if (get_option(self::OPTION, null) !== null) {
            $blockers[] = ['code' => 'already-installed', 'path' => null];
        }

        return $blockers;
    }

    /**
     * The edited page.php source when the edit is offered, otherwise null.
     *
     * Not offered when the theme has no regular page.php, when page.php or
     * its backup path is a symlink, when the backup path already exists, or
     * when the active theme is a child of the target that has its own
     * page.php (WordPress renders pages from the child's file, so editing the
     * target's page.php would have no effect).
     */
    private function editedPagePhp(): ?string
    {
        if ($this->themeDir === '' || ! is_dir($this->themeDir) || $this->activeThemeOverridesPagePhp()) {
            return null;
        }
        $page = $this->themeDir . '/' . self::PAGE_PHP;
        $backup = $this->themeDir . '/' . self::PAGE_PHP_BACKUP;
        if (! is_file($page) || is_link($page) || file_exists($backup) || is_link($backup)) {
            return null;
        }
        $source = file_get_contents($page);
        return is_string($source) ? self::editPagePhpSource($source) : null;
    }

    /**
     * True when the active theme dir is a different dir from the target (a
     * child theme) and holds its own page.php (a file or a symlink).
     */
    private function activeThemeOverridesPagePhp(): bool
    {
        if ($this->activeThemeDir === '') {
            return false;
        }
        $active = realpath($this->activeThemeDir);
        if ($active === false || $active === realpath($this->themeDir)) {
            return false;
        }
        $page = $active . '/' . self::PAGE_PHP;
        return file_exists($page) || is_link($page);
    }

    /**
     * Replace the single bare `the_content();` statement, using the token stream.
     *
     * Returns the edited source, or null when the edit is not offered. It is
     * offered only when all of these hold:
     *
     * - the source tokenises with TOKEN_PARSE;
     * - `the_content` occurs exactly once in code, counting (case-insensitively)
     *   T_STRING tokens, T_NAME_FULLY_QUALIFIED / T_NAME_QUALIFIED /
     *   T_NAME_RELATIVE tokens ending in `\the_content` (so `\the_content()`
     *   counts and disqualifies), and T_CONSTANT_ENCAPSED_STRING literals whose
     *   unquoted value is `the_content` (a callback or hook name). Comments
     *   and inline HTML do not count;
     * - that one occurrence is the T_STRING `the_content` (exact case);
     * - the previous meaningful token (whitespace and comments skipped) starts
     *   a statement: `;`, `{`, `}`, `:` or the open tag. That excludes `->`,
     *   `?->`, `::`, `function`, `new`, `echo`, assignments and the like;
     * - the next meaningful tokens are `(`, `)`, `;` (no arguments).
     *
     * The tokens from `the_content` through `;` are replaced by
     * PAGE_PHP_REPLACEMENT; every other token is emitted unchanged, so every
     * other byte is preserved. The result must tokenise with TOKEN_PARSE, or
     * the edit is not offered.
     */
    private static function editPagePhpSource(string $source): ?string
    {
        try {
            $tokens = token_get_all($source, TOKEN_PARSE);
        } catch (\ParseError $e) {
            return null;
        }

        $hits = [];
        foreach ($tokens as $index => $token) {
            if (! is_array($token)) {
                continue;
            }
            [$id, $text] = $token;
            $isHit = match ($id) {
                T_STRING => strcasecmp($text, 'the_content') === 0,
                T_NAME_FULLY_QUALIFIED, T_NAME_QUALIFIED, T_NAME_RELATIVE => strcasecmp(substr((string) strrchr($text, '\\'), 1), 'the_content') === 0,
                T_CONSTANT_ENCAPSED_STRING => strcasecmp(ltrim(substr($text, 1, -1), '\\'), 'the_content') === 0,
                default => false,
            };
            if ($isHit) {
                $hits[] = $index;
            }
        }
        if (count($hits) !== 1) {
            return null;
        }

        $at = $hits[0];
        if ($tokens[$at][0] !== T_STRING || $tokens[$at][1] !== 'the_content') {
            return null;
        }

        $prev = self::meaningfulToken($tokens, $at, -1);
        $prevIsStatementStart = $prev !== null && (
            in_array($tokens[$prev], [';', '{', '}', ':'], true)
            || (is_array($tokens[$prev]) && $tokens[$prev][0] === T_OPEN_TAG)
        );
        if (! $prevIsStatementStart) {
            return null;
        }

        $open = self::meaningfulToken($tokens, $at, 1);
        $close = $open !== null && $tokens[$open] === '(' ? self::meaningfulToken($tokens, $open, 1) : null;
        $end = $close !== null && $tokens[$close] === ')' ? self::meaningfulToken($tokens, $close, 1) : null;
        if ($end === null || $tokens[$end] !== ';') {
            return null;
        }

        $edited = '';
        foreach ($tokens as $index => $token) {
            if ($index === $at) {
                $edited .= self::PAGE_PHP_REPLACEMENT;
            } elseif ($index < $at || $index > $end) {
                $edited .= is_array($token) ? $token[1] : $token;
            }
        }

        try {
            token_get_all($edited, TOKEN_PARSE);
        } catch (\ParseError $e) {
            return null;
        }

        return $edited;
    }

    /**
     * Index of the nearest token in $direction (1 or -1) that is not
     * whitespace or a comment, or null.
     */
    private static function meaningfulToken(array $tokens, int $from, int $direction): ?int
    {
        for ($i = $from + $direction; isset($tokens[$i]); $i += $direction) {
            $token = $tokens[$i];
            if (is_array($token) && in_array($token[0], [T_WHITESPACE, T_COMMENT, T_DOC_COMMENT], true)) {
                continue;
            }
            return $i;
        }
        return null;
    }

    /**
     * Absolute path for a theme-relative target, after the containment checks.
     *
     * Mirrors ConfigFileManager::validatePath(): rejects null bytes, absolute
     * paths, backslashes and `.`/`..`/empty segments; refuses any existing
     * path component that is a symlink (an intermediate directory or the
     * target itself); resolves the nearest existing ancestor and asserts it is
     * the real theme dir or under it.
     *
     * @throws \RuntimeException
     */
    private function targetPath(string $relative): string
    {
        if ($relative === '' || str_contains($relative, "\0") || str_starts_with($relative, '/') || str_contains($relative, '\\')) {
            throw new \RuntimeException('Unsafe starter install path: ' . esc_html($relative));
        }
        $segments = explode('/', $relative);
        foreach ($segments as $segment) {
            if ($segment === '' || $segment === '.' || $segment === '..') {
                throw new \RuntimeException('Unsafe starter install path: ' . esc_html($relative));
            }
        }

        $realThemeDir = $this->realThemeDir();
        $path = $realThemeDir;
        $nearestExisting = $realThemeDir;
        foreach ($segments as $segment) {
            $path .= '/' . $segment;
            if (is_link($path)) {
                throw new \RuntimeException('Starter install path goes through a symlink: ' . esc_html($relative));
            }
            if (! file_exists($path)) {
                break;
            }
            $nearestExisting = $path;
        }

        $resolved = realpath($nearestExisting);
        if ($resolved === false || ($resolved !== $realThemeDir && ! str_starts_with($resolved, $realThemeDir . '/'))) {
            throw new \RuntimeException('Starter install path escapes the theme directory: ' . esc_html($relative));
        }

        $target = $realThemeDir . '/' . $relative;
        if (! str_starts_with($target, $realThemeDir . '/')) {
            throw new \RuntimeException('Starter install path escapes the theme directory: ' . esc_html($relative));
        }
        return $target;
    }

    /**
     * @throws \RuntimeException
     */
    private function realThemeDir(): string
    {
        $real = $this->themeDir === '' ? false : realpath($this->themeDir);
        if ($real === false || ! is_dir($real)) {
            throw new \RuntimeException('Theme directory does not exist: ' . esc_html($this->themeDir));
        }
        return $real;
    }

    /**
     * Theme-relative parent directories of a target, shallowest first.
     *
     * @return list<string>
     */
    private function parentDirs(string $relative): array
    {
        $segments = explode('/', $relative);
        array_pop($segments);
        $dirs = [];
        $prefix = '';
        foreach ($segments as $segment) {
            $prefix = $prefix === '' ? $segment : $prefix . '/' . $segment;
            $dirs[] = $prefix;
        }
        return $dirs;
    }

    /**
     * Create the target's missing parent directories, recording each one.
     *
     * @param list<string> $createdDirs
     * @return string|null The theme-relative directory that failed, or null.
     */
    private function createParentDirs(string $relative, array &$createdDirs): ?string
    {
        foreach ($this->parentDirs($relative) as $dir) {
            $abs = $this->targetPath($dir);
            if (is_dir($abs)) {
                continue;
            }
            if (file_exists($abs) || ! $this->filesystem->mkdir($abs, FS_CHMOD_DIR)) {
                return $dir;
            }
            $createdDirs[] = $dir;
        }
        return null;
    }

    /**
     * Undo a partial install: restore page.php, delete written files, remove
     * created directories that are empty.
     *
     * @param list<string> $written
     * @param list<string> $createdDirs
     * @return list<string> Theme-relative paths that could not be undone.
     */
    private function rollback(array $written, array $createdDirs, ?string $pageOriginal): array
    {
        $leftovers = [];
        $pageRestored = true;
        if ($pageOriginal !== null) {
            $pageRestored = $this->writeFile($this->targetPath(self::PAGE_PHP), $pageOriginal);
            if (! $pageRestored) {
                $leftovers[] = self::PAGE_PHP;
            }
        }

        foreach (array_reverse($written) as $relative) {
            if ($relative === self::PAGE_PHP) {
                continue;
            }
            // Keep the backup when page.php could not be restored from memory.
            if ($relative === self::PAGE_PHP_BACKUP && ! $pageRestored) {
                $leftovers[] = $relative;
                continue;
            }
            if (! $this->filesystem->delete($this->targetPath($relative), false, 'f')) {
                $leftovers[] = $relative;
            }
        }

        foreach ($this->deepestFirst($createdDirs) as $relative) {
            $abs = $this->targetPath($relative);
            if (! is_dir($abs) || ! $this->isEmptyDir($abs) || ! $this->filesystem->rmdir($abs)) {
                $leftovers[] = $relative;
            }
        }

        return $leftovers;
    }

    private function initFilesystem(): ?\WP_Filesystem_Base
    {
        require_once ABSPATH . 'wp-admin/includes/file.php';
        if (! WP_Filesystem(false, $this->themeDir, true)) {
            return null;
        }
        global $wp_filesystem;
        $this->filesystem = $wp_filesystem instanceof \WP_Filesystem_Base ? $wp_filesystem : null;
        return $this->filesystem;
    }

    /**
     * Files under $dir, relative to it, sorted.
     *
     * @return list<string>
     */
    private function listFiles(string $dir): array
    {
        if (! is_dir($dir)) {
            return [];
        }
        $files = [];
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \FilesystemIterator::SKIP_DOTS)
        );
        foreach ($iterator as $file) {
            if ($file->isFile()) {
                $files[] = substr($file->getPathname(), strlen($dir) + 1);
            }
        }
        sort($files);
        return $files;
    }

    private function containsYaml(string $dir): bool
    {
        foreach ($this->listFiles($dir) as $relative) {
            $ext = strtolower(pathinfo($relative, PATHINFO_EXTENSION));
            if ($ext === 'yaml' || $ext === 'yml') {
                return true;
            }
        }
        return false;
    }

    private function isEmptyDir(string $dir): bool
    {
        $entries = scandir($dir);
        return is_array($entries) && array_diff($entries, ['.', '..']) === [];
    }

    /**
     * @param list<string> $dirs
     * @return list<string>
     */
    private function deepestFirst(array $dirs): array
    {
        usort($dirs, static fn(string $a, string $b): int => substr_count($b, '/') <=> substr_count($a, '/') ?: strcmp($b, $a));
        return $dirs;
    }
}
