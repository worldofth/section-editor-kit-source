<?php

namespace SEKEditor;

use Symfony\Component\Yaml\Yaml;
use Symfony\Component\Yaml\Exception\ParseException;

if (! defined('ABSPATH')) {
    exit;
}

class ConfigFileManager
{
    /**
     * Inline-depth sentinel for Yaml::dump().
     *
     * Symfony's dumper `$inline` argument is the nesting level at which it
     * switches from block to flow style. Using PHP_INT_MAX expresses the
     * intent "no inline depth — always emit block style at every nesting
     * level", which is the convention for all hand-written YAML in this
     * project.
     */
    private const NO_INLINE = PHP_INT_MAX;

    private string $themeDir;
    private ?string $sectionsDir = null;
    private ?string $postTypesDir = null;
    private bool $configured = false;

    public function __construct(string $themeDir)
    {
        $this->themeDir = rtrim($themeDir, '/');
        $sekYmlPath = $this->themeDir . '/.sek.yml';

        if (!file_exists($sekYmlPath)) {
            return;
        }

        try {
            $config = Yaml::parseFile($sekYmlPath);
        } catch (ParseException $e) {
            $this->addAdminNotice(
                Strings::get('failedToParseSekYml', basename($sekYmlPath), $e->getMessage())
            );
            return;
        }

        if (!is_array($config)) {
            return;
        }

        $sectionsDir = null;
        $postTypesDir = null;

        if (isset($config['sections']) && is_string($config['sections'])) {
            $resolved = $this->themeDir . '/' . trim($config['sections'], '/');
            if (is_dir($resolved)) {
                $sectionsDir = $resolved;
            }
        }

        if (isset($config['postTypes']) && is_string($config['postTypes'])) {
            $resolved = $this->themeDir . '/' . trim($config['postTypes'], '/');
            if (is_dir($resolved)) {
                $postTypesDir = $resolved;
            }
        }

        if ($sectionsDir !== null || $postTypesDir !== null) {
            $this->sectionsDir = $sectionsDir;
            $this->postTypesDir = $postTypesDir;
            $this->configured = true;
        }
    }

    /**
     * Returns whether .sek.yml exists and at least one declared directory is valid.
     */
    public function isConfigured(): bool
    {
        return $this->configured;
    }

    /**
     * Recursively discovers .yaml/.yml files in the sections directory.
     * Returns an array of associative arrays with file path (relative to sections dir)
     * and key properties: handle, label, category.
     */
    public function listSections(): array
    {
        if ($this->sectionsDir === null) {
            return [];
        }

        $results = [];

        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(
                $this->sectionsDir,
                \RecursiveDirectoryIterator::SKIP_DOTS
            )
        );

        foreach ($iterator as $file) {
            $ext = strtolower($file->getExtension());

            if ($ext !== 'yaml' && $ext !== 'yml') {
                continue;
            }

            $absolutePath = $file->getPathname();
            $relativePath = $this->makeRelative($absolutePath, $this->sectionsDir);

            try {
                $parsed = Yaml::parseFile($absolutePath);
            } catch (ParseException $e) {
                $this->addAdminNotice(
                    Strings::get('failedToParseSectionConfig', basename($absolutePath), $e->getMessage())
                );
                continue;
            }

            if (!is_array($parsed)) {
                continue;
            }

            $results[] = [
                'path'        => $relativePath,
                'handle'      => $parsed['handle'] ?? null,
                'label'       => $parsed['label'] ?? null,
                'category'    => $parsed['category'] ?? null,
                'icon'        => $parsed['icon'] ?? null,
                'image'       => $parsed['image'] ?? null,
                'description' => $parsed['description'] ?? null,
            ];
        }

        return $results;
    }

    /**
     * Flat (non-recursive) discovery of .yaml/.yml files in the post-types directory.
     * Matches the ConfigLoader::loadPostTypes() discovery pattern.
     * Returns an array of associative arrays with file path and key properties.
     */
    public function listPostTypes(): array
    {
        if ($this->postTypesDir === null) {
            return [];
        }

        $files = array_merge(
            glob($this->postTypesDir . '/*.yaml') ?: [],
            glob($this->postTypesDir . '/*.yml') ?: []
        );

        $results = [];

        foreach ($files as $absolutePath) {
            $relativePath = $this->makeRelative($absolutePath, $this->postTypesDir);

            try {
                $parsed = Yaml::parseFile($absolutePath);
            } catch (ParseException $e) {
                $this->addAdminNotice(
                    Strings::get('failedToParsePostTypeConfig', basename($absolutePath), $e->getMessage())
                );
                continue;
            }

            if (!is_array($parsed)) {
                continue;
            }

            $results[] = [
                'path'     => $relativePath,
                'handle'   => $parsed['handle'] ?? null,
                'label'    => $parsed['label'] ?? null,
                'category' => $parsed['category'] ?? null,
            ];
        }

        return $results;
    }

    /**
     * Reads a YAML file and returns the parsed PHP array.
     * $path is relative to the appropriate scoped directory.
     * Pass $type as 'sections' or 'postTypes' to select scope.
     */
    public function readFile(string $path, string $type = 'sections'): array
    {
        $scopeDir = $this->resolveScopeDir($type);
        $absolutePath = $this->validatePath($path, $scopeDir);

        try {
            $parsed = Yaml::parseFile($absolutePath);
        } catch (ParseException $e) {
            // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- the message text is esc_html()'d; the flagged $e is the chained previous exception (third argument), which is not output
            throw new \RuntimeException('Failed to parse YAML file: ' . esc_html($e->getMessage()), 0, $e);
        }

        if (!is_array($parsed)) {
            return [];
        }

        return $parsed;
    }

    /**
     * Writes a PHP array as YAML to disk.
     * $path is relative to the scoped directory.
     * Creates parent directories if they don't exist.
     */
    public function writeFile(string $path, array $data, string $type = 'sections'): void
    {
        $scopeDir = $this->resolveScopeDir($type);
        $absolutePath = $this->validatePath($path, $scopeDir);

        $dir = dirname($absolutePath);
        if (!is_dir($dir)) {
            wp_mkdir_p($dir);
        }

        $yaml = Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING | Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE);
        file_put_contents($absolutePath, $yaml);
    }

    /**
     * Deletes the file at the given path (relative to scoped directory).
     */
    public function deleteFile(string $path, string $type = 'sections'): void
    {
        $scopeDir = $this->resolveScopeDir($type);
        $absolutePath = $this->validatePath($path, $scopeDir);

        if (!file_exists($absolutePath)) {
            throw new \RuntimeException('File does not exist: ' . esc_html($path));
        }

        wp_delete_file($absolutePath);
    }

    /**
     * Copies a config file with a modified handle.
     * Returns the new file path (relative to scoped directory).
     */
    public function duplicateFile(string $sourcePath, string $newHandle, string $type = 'sections'): string
    {
        $scopeDir = $this->resolveScopeDir($type);

        // Validate source path
        $absoluteSource = $this->validatePath($sourcePath, $scopeDir);

        if (!file_exists($absoluteSource)) {
            throw new \RuntimeException('Source file does not exist: ' . esc_html($sourcePath));
        }

        // Build new path: same directory as source, filename based on new handle + same extension
        $sourceDir = dirname($sourcePath);
        $ext = pathinfo($sourcePath, PATHINFO_EXTENSION);
        $newRelativePath = ($sourceDir !== '.' ? $sourceDir . '/' : '') . $newHandle . '.' . $ext;

        // Validate new path
        $absoluteNew = $this->validatePath($newRelativePath, $scopeDir);

        // Read, modify handle, write
        try {
            $data = Yaml::parseFile($absoluteSource);
        } catch (ParseException $e) {
            // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- the message text is esc_html()'d; the flagged $e is the chained previous exception (third argument), which is not output
            throw new \RuntimeException('Failed to parse source YAML file: ' . esc_html($e->getMessage()), 0, $e);
        }

        if (!is_array($data)) {
            $data = [];
        }

        $data['handle'] = $newHandle;

        $dir = dirname($absoluteNew);
        if (!is_dir($dir)) {
            wp_mkdir_p($dir);
        }

        file_put_contents($absoluteNew, Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING | Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE));

        return $newRelativePath;
    }

    /**
     * Moves a file within the scoped directory.
     * Both old and new paths are relative to the scoped directory.
     */
    public function renameFile(string $oldPath, string $newPath, string $type = 'sections'): void
    {
        $scopeDir = $this->resolveScopeDir($type);
        $absoluteOld = $this->validatePath($oldPath, $scopeDir);
        $absoluteNew = $this->validatePath($newPath, $scopeDir);

        if (!file_exists($absoluteOld)) {
            throw new \RuntimeException('File does not exist: ' . esc_html($oldPath));
        }

        $dir = dirname($absoluteNew);
        if (!is_dir($dir)) {
            wp_mkdir_p($dir);
        }

        // phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename -- both paths passed validatePath(), so the move stays inside the theme's config directory; rename() is a single move (WP_Filesystem_Direct::move() calls rename() too), where copy-then-delete could leave both or neither file on failure
        rename($absoluteOld, $absoluteNew);
    }

    /**
     * Security boundary for path validation.
     * Rejects paths with .. segments, absolute paths, and paths escaping the scope dir.
     * Returns the validated absolute path on success.
     *
     * @throws \InvalidArgumentException on any security violation
     */
    private function validatePath(string $path, string $scopeDir): string
    {
        // Reject null bytes explicitly, for parity with the sibling path
        // validator SectionRenderer::containsDangerousToken(). A '\0' can
        // truncate the path at the filesystem boundary, so it is rejected
        // up front before any pathinfo/realpath processing. Defense-in-depth:
        // upstream sanitize_text_field strips control octets, but the two
        // sibling validators must stay consistent.
        if (str_contains($path, "\0")) {
            throw new \InvalidArgumentException('Null bytes are not allowed in paths: ' . esc_html($path));
        }

        // Extension whitelist: every caller (readFile, writeFile, deleteFile,
        // duplicateFile, renameFile) only ever handles .yaml/.yml config
        // files, so a path with any other extension (or none) is rejected
        // here, before any filesystem touch. Case-insensitive, mirroring the
        // string-path idiom in SectionRenderer::resolveTemplateFile()
        // (strtolower(pathinfo(...))) rather than listSections()'s
        // SplFileInfo::getExtension() form, since $path here is a string,
        // not an SplFileInfo.
        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        if ($ext !== 'yaml' && $ext !== 'yml') {
            throw new \InvalidArgumentException('Only .yaml/.yml files are allowed: ' . esc_html($path));
        }

        // Reject absolute paths
        if (str_starts_with($path, '/')) {
            throw new \InvalidArgumentException('Absolute paths are not allowed: ' . esc_html($path));
        }

        // Reject paths containing .. segments
        $parts = explode('/', str_replace('\\', '/', $path));
        foreach ($parts as $part) {
            if ($part === '..') {
                throw new \InvalidArgumentException('Path traversal via ".." is not allowed: ' . esc_html($path));
            }
        }

        // Build candidate absolute path
        $candidatePath = $scopeDir . '/' . $path;

        // Resolve scope dir to its real path for comparison
        // If scope dir doesn't exist yet (new install), use the candidate without realpath
        $realScopeDir = realpath($scopeDir);

        if ($realScopeDir === false) {
            // Scope dir does not exist — normalise the candidate manually
            // This shouldn't happen in normal operation but handle gracefully
            throw new \InvalidArgumentException('Scope directory does not exist: ' . esc_html($scopeDir));
        }

        // Resolve the candidate path if possible (file may not exist yet for writes)
        // Check as much of the path as exists
        $resolvedPath = $this->resolvePathAgainstRealDir($candidatePath, $realScopeDir);

        if (!str_starts_with($resolvedPath, $realScopeDir . '/') && $resolvedPath !== $realScopeDir) {
            throw new \InvalidArgumentException('Path escapes the scoped directory: ' . esc_html($path));
        }

        return $resolvedPath;
    }

    /**
     * Resolves a candidate path, verifying it stays within the given real scope directory.
     * Handles files that don't exist yet (for write operations) by resolving as much as possible.
     */
    private function resolvePathAgainstRealDir(string $candidatePath, string $realScopeDir): string
    {
        // Try to resolve the full path
        $real = realpath($candidatePath);
        if ($real !== false) {
            return $real;
        }

        // File doesn't exist yet — resolve the parent directory and reconstruct
        $dir = dirname($candidatePath);
        $filename = basename($candidatePath);

        $realDir = realpath($dir);

        if ($realDir !== false) {
            return $realDir . '/' . $filename;
        }

        // Parent dir doesn't exist either — normalise manually without symlink resolution
        // Strip the scope dir prefix and normalise the remaining path
        $normalised = $this->normalisePath($candidatePath);

        return $normalised;
    }

    /**
     * Normalises a path by resolving . and non-symlink .. segments without filesystem access.
     */
    private function normalisePath(string $path): string
    {
        $parts = explode('/', $path);
        $resolved = [];

        foreach ($parts as $part) {
            if ($part === '' || $part === '.') {
                continue;
            }
            if ($part === '..') {
                throw new \LogicException('Unexpected ".." segment after validation');
            } else {
                $resolved[] = $part;
            }
        }

        return '/' . implode('/', $resolved);
    }

    /**
     * Returns the scoped directory for the given type.
     */
    private function resolveScopeDir(string $type): string
    {
        if ($type === 'sections') {
            if ($this->sectionsDir === null) {
                throw new \RuntimeException('Sections directory is not configured.');
            }
            return $this->sectionsDir;
        }

        if ($type === 'postTypes') {
            if ($this->postTypesDir === null) {
                throw new \RuntimeException('Post-types directory is not configured.');
            }
            return $this->postTypesDir;
        }

        throw new \InvalidArgumentException('Unknown type: ' . esc_html($type) . '. Use "sections" or "postTypes".');
    }

    /**
     * Registers a WordPress admin notice (notice-error) with the given message.
     * Mirrors ConfigLoader::addAdminNotice() — basename-scoped, esc_html'd.
     */
    private function addAdminNotice(string $message): void
    {
        add_action('admin_notices', function () use ($message) {
            echo '<div class="notice notice-error"><p>' . esc_html($message) . '</p></div>';
        });
    }

    /**
     * Makes a path relative to a base directory.
     */
    private function makeRelative(string $absolutePath, string $baseDir): string
    {
        $baseDir = rtrim($baseDir, '/') . '/';
        if (str_starts_with($absolutePath, $baseDir)) {
            return substr($absolutePath, strlen($baseDir));
        }
        return $absolutePath;
    }
}
