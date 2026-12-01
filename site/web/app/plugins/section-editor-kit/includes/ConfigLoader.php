<?php

namespace SEKEditor;

use Symfony\Component\Yaml\Yaml;
use Symfony\Component\Yaml\Exception\ParseException;

if (! defined('ABSPATH')) {
    exit;
}

class ConfigLoader
{
    private array $postTypes = [];
    private array $sections = [];

    /**
     * Base URI a relative `svgPath` resolves against: a string (used as given),
     * `false` (resolution disabled) or `null` (look up sekeditor_theme_uri() at the
     * time of each read).
     */
    private string|false|null $baseUri;

    /**
     * @param string $themeDir   Directory holding the config-root file and the
     *                           sections / post-types sub-directories it names.
     * @param string $configFile Config-root filename inside $themeDir. Defaults to
     *                           `.sek.yml`. The parameter exists because the plugin's
     *                           bundled starter tree ships `sek.yml` (wp.org forbids
     *                           hidden files in plugins) and is read through a second
     *                           instance pointed at the plugin directory. It must be
     *                           a bare filename (no `/`, no `..`); anything else is
     *                           treated as an absent file.
     * @param string|false|null $baseUri URL that a relative `options.svgPath` is
     *                           resolved against in everything the getters return
     *                           (the read path that feeds the editor; the YAML on
     *                           disk keeps the relative value). `null` (default)
     *                           uses sekeditor_theme_uri() (the `sekeditor/theme_uri` filter,
     *                           default get_template_directory_uri()), looked up
     *                           when a getter runs, so a filter added by a theme's
     *                           functions.php still applies. A string is used as
     *                           given. `false` disables resolution: the getters
     *                           return the raw values (for a loader pointed at a
     *                           config directory that is not the active theme's,
     *                           such as a demo descriptor's own config dir).
     *                           See SvgPathResolver for the rule.
     */
    public function __construct(string $themeDir, string $configFile = '.sek.yml', string|false|null $baseUri = null)
    {
        $this->baseUri = $baseUri;
        $themeDir = rtrim($themeDir, '/');

        if ($configFile === '' || str_contains($configFile, '/') || str_contains($configFile, '..')) {
            return;
        }

        $sekYmlPath = $themeDir . '/' . $configFile;

        if (!file_exists($sekYmlPath)) {
            return;
        }

        try {
            $config = Yaml::parseFile($sekYmlPath);
        } catch (ParseException $e) {
            return;
        }

        if (!is_array($config)) {
            return;
        }

        if (isset($config['sections']) && is_string($config['sections'])) {
            $resolved = $themeDir . '/' . trim($config['sections'], '/');

            if (is_dir($resolved)) {
                $this->loadSections($resolved);
            }
        }

        if (isset($config['postTypes']) && is_string($config['postTypes'])) {
            $resolved = $themeDir . '/' . trim($config['postTypes'], '/');

            if (is_dir($resolved)) {
                $this->loadPostTypes($resolved);
            }
        }
    }

    /**
     * The section config for a handle, with each relative `options.svgPath`
     * resolved against the theme URL (see the constructor's $baseUri).
     */
    public function getSection(string $handle): ?array
    {
        $section = $this->rawSection($handle);

        return $section === null ? null : $this->resolveSvgPaths($section);
    }

    /**
     * The section config exactly as parsed from YAML. Internal: the assembly
     * below resolves svgPath once, on the finished tree.
     */
    private function rawSection(string $handle): ?array
    {
        return $this->sections[$handle] ?? null;
    }

    private function resolveSvgPaths(array $config): array
    {
        $baseUri = $this->baseUri ?? sekeditor_theme_uri();

        if ($baseUri === false || $baseUri === '') {
            return $config;
        }

        return SvgPathResolver::resolve($config, $baseUri);
    }

    /**
     * The post-type config exactly as parsed from YAML: handles unresolved and
     * `svgPath` raw. The editor-facing getters (getConfigForPostType,
     * getSection) resolve; this one does not.
     */
    public function getPostTypeConfig(string $postType): ?array
    {
        return $this->postTypes[$postType] ?? null;
    }

    /**
     * Returns the list of all registered post-type handles (filename stems from
     * the post-types directory). Excludes the reserved 'global' handle: a
     * `global.yaml` stem names a virtual content type (read by an extension
     * through getPostTypeConfig()), not a standard WP post type.
     *
     * Used by the mass-migration content-type dropdown (ifm-7.7-1) to populate
     * the /sekeditorp/v1/usage/content-types-ranked endpoint without a database query —
     * the catalogue lives entirely in the ConfigLoader registry.
     *
     * @return string[]  Sorted list of post-type handles (alphabetical).
     */
    public function getPostTypeHandles(): array
    {
        $handles = array_keys($this->postTypes);
        // Exclude 'global' — a virtual content type, not a real WordPress post
        // type that operators migrate content against.
        $handles = array_filter($handles, static fn(string $h): bool => $h !== 'global');
        sort($handles);
        return array_values($handles);
    }

    public function getConfigForPostType(string $postType): ?array
    {
        $config = $this->getPostTypeConfig($postType);

        if ($config === null && $postType !== 'main') {
            $config = $this->getPostTypeConfig('main');
        }

        if ($config === null) {
            return null;
        }

        return $this->assemblePostType($config);
    }

    private function assemblePostType(array $postTypeConfig): array
    {
        $fields = [];

        foreach ($postTypeConfig['fields'] ?? [] as $field) {
            $fields[] = $this->resolveField($field);
        }

        $this->validateNoSectionsInsideChildren($fields);

        $result = ['fields' => $fields];

        if (isset($postTypeConfig['preview'])) {
            $result['preview'] = $postTypeConfig['preview'];
        }

        if (isset($postTypeConfig['previewDebounce'])) {
            $result['previewDebounce'] = $postTypeConfig['previewDebounce'];
        }

        if (isset($postTypeConfig['migrations']) && is_array($postTypeConfig['migrations'])) {
            $result['migrations'] = $postTypeConfig['migrations'];
        }

        return $this->resolveSvgPaths($result);
    }

    /**
     * Resolve section handles within a field definition.
     *
     * For 'sections'- and 'children'-type fields, each entry in the 'sections'
     * array is normalised: string handles are swapped for their full section
     * config, inline objects pass through. The fields of every resolved
     * section are then walked recursively so nested 'sections'/'children'/'tabs'
     * fields are resolved too. Without this recursion, a section (e.g.
     * kitchen-sink) that itself contains a 'sections: [cta-1]' field would
     * reach the browser with an unresolved string handle and crash JS
     * consumers that expect SectionConfig objects.
     */
    private function resolveField(array $field): array
    {
        $type = $field['type'] ?? null;

        if (($type === 'sections' || $type === 'children') && isset($field['sections']) && is_array($field['sections'])) {
            $field['sections'] = $this->resolveHandles($field['sections']);
        }

        // Recurse into tabs fields
        if ($type === 'tabs' && isset($field['fields']) && is_array($field['fields'])) {
            foreach ($field['fields'] as $i => $tab) {
                if (isset($tab['fields']) && is_array($tab['fields'])) {
                    foreach ($tab['fields'] as $j => $tabField) {
                        $field['fields'][$i]['fields'][$j] = $this->resolveField($tabField);
                    }
                }
            }
        }

        return $field;
    }

    private function resolveHandles(array $items): array
    {
        $resolved = [];
        foreach ($items as $handle) {
            if (is_string($handle)) {
                $section = $this->rawSection($handle);
                if ($section !== null) {
                    $resolved[] = $this->resolveSectionFields($section);
                }
            } elseif (is_array($handle)) {
                $resolved[] = $this->resolveSectionFields($handle);
            }
        }
        return $resolved;
    }

    /**
     * Walk a resolved section's own fields so nested 'sections'/'children'/'tabs'
     * references are expanded too. Called for both handle-resolved sections and
     * inline section objects. Guards against infinite recursion in the (invalid)
     * case of a section that transitively references itself.
     */
    private function resolveSectionFields(array $section, array $visited = []): array
    {
        $handle = $section['handle'] ?? null;
        if (is_string($handle) && $handle !== '') {
            if (isset($visited[$handle])) {
                return $section;
            }
            $visited[$handle] = true;
        }

        if (isset($section['fields']) && is_array($section['fields'])) {
            $section['fields'] = array_map(
                fn($f) => is_array($f) ? $this->resolveFieldWithVisited($f, $visited) : $f,
                $section['fields']
            );
        }

        return $section;
    }

    private function resolveFieldWithVisited(array $field, array $visited): array
    {
        $type = $field['type'] ?? null;

        if (($type === 'sections' || $type === 'children') && isset($field['sections']) && is_array($field['sections'])) {
            $resolved = [];
            foreach ($field['sections'] as $entry) {
                if (is_string($entry)) {
                    $section = $this->rawSection($entry);
                    if ($section !== null) {
                        $resolved[] = $this->resolveSectionFields($section, $visited);
                    }
                } elseif (is_array($entry)) {
                    $resolved[] = $this->resolveSectionFields($entry, $visited);
                }
            }
            $field['sections'] = $resolved;
        }

        if ($type === 'tabs' && isset($field['fields']) && is_array($field['fields'])) {
            foreach ($field['fields'] as $i => $tab) {
                if (isset($tab['fields']) && is_array($tab['fields'])) {
                    foreach ($tab['fields'] as $j => $tabField) {
                        if (is_array($tabField)) {
                            $field['fields'][$i]['fields'][$j] = $this->resolveFieldWithVisited($tabField, $visited);
                        }
                    }
                }
            }
        }

        return $field;
    }

    /**
     * Validates that no 'sections'-type fields are nested inside 'children' fields.
     * Mirrors the JS-side validation from validateConfig.ts.
     */
    private function validateNoSectionsInsideChildren(array $fields, bool $insideChildren = false): void
    {
        foreach ($fields as $field) {
            $type = $field['type'] ?? null;

            if ($type === 'sections') {
                if ($insideChildren) {
                    $handle = $field['handle'] ?? '(unknown)';
                    throw new \RuntimeException(
                        "Field 'sections' type cannot be nested inside a 'children' field. Found '" . esc_html($handle) . "' at invalid nesting level."
                    );
                }
                // Recurse into each resolved section's fields
                foreach ($field['sections'] ?? [] as $section) {
                    if (isset($section['fields']) && is_array($section['fields'])) {
                        $this->validateNoSectionsInsideChildren($section['fields'], false);
                    }
                }
            } elseif ($type === 'children' && isset($field['sections']) && is_array($field['sections'])) {
                foreach ($field['sections'] as $section) {
                    if (isset($section['fields']) && is_array($section['fields'])) {
                        $this->validateNoSectionsInsideChildren($section['fields'], true);
                    }
                }
            } elseif ($type === 'tabs' && isset($field['fields']) && is_array($field['fields'])) {
                foreach ($field['fields'] as $tab) {
                    if (($tab['type'] ?? null) === 'tab' && isset($tab['fields']) && is_array($tab['fields'])) {
                        $this->validateNoSectionsInsideChildren($tab['fields'], $insideChildren);
                    }
                }
            }
        }
    }

    private function loadSections(string $dir): void
    {
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(
                $dir,
                \RecursiveDirectoryIterator::SKIP_DOTS
            )
        );

        foreach ($iterator as $file) {
            $ext = strtolower($file->getExtension());

            if ($ext !== 'yaml' && $ext !== 'yml') {
                continue;
            }

            try {
                $parsed = Yaml::parseFile($file->getPathname());
            } catch (ParseException $e) {
                $this->addAdminNotice(
                    Strings::get('failedToParseSectionConfig', basename($file->getPathname()), $e->getMessage())
                );
                continue;
            }

            if (is_array($parsed) && isset($parsed['handle']) && is_string($parsed['handle'])) {
                $handle = $parsed['handle'];

                if (isset($this->sections[$handle])) {
                    $this->addAdminNotice(
                        Strings::get('duplicateSectionHandle', $handle, basename($file->getPathname()))
                    );
                }

                $this->validateMigrationsConflicts($parsed, $handle);

                $this->sections[$handle] = $parsed;
            }
        }
    }

    private function loadPostTypes(string $dir): void
    {
        $files = array_merge(glob($dir . '/*.yaml'), glob($dir . '/*.yml'));
        foreach ($files as $file) {
            $name = pathinfo($file, PATHINFO_FILENAME);

            try {
                $parsed = Yaml::parseFile($file);
            } catch (ParseException $e) {
                $this->addAdminNotice(
                    Strings::get('failedToParsePostTypeConfig', basename($file), $e->getMessage())
                );
                continue;
            }

            if (is_array($parsed)) {
                $this->validateMigrationsConflicts($parsed, $name);

                $this->postTypes[$name] = $parsed;
            }
        }
    }

    /**
     * Validates that the `migrations` array in a config has no `to`-path conflicts.
     *
     * A conflict is two rules in the same config where both have a non-empty `to`
     * and the `to` paths are identical — this would mean two distinct source fields
     * are both being moved to the same destination, which is ambiguous and
     * data-destructive.
     *
     * Two `delete: true` rules with the same `from` are NOT a conflict (idempotent
     * deletions). Only `to` collisions are conflicts.
     *
     * @param array  $config       The parsed YAML config array.
     * @param string $configHandle The config's handle or filename for error messages.
     * @throws \RuntimeException   When two or more migration rules target the same `to` path.
     */
    private function validateMigrationsConflicts(array $config, string $configHandle): void
    {
        $migrations = $config['migrations'] ?? null;

        if (!is_array($migrations) || empty($migrations)) {
            return;
        }

        $seenTo = [];
        foreach ($migrations as $rule) {
            if (!is_array($rule)) {
                continue;
            }
            $to = $rule['to'] ?? null;
            if ($to === null || $to === '') {
                continue;
            }
            if (isset($seenTo[$to])) {
                throw new \RuntimeException(
                    esc_html(Strings::get('migrationConflict', $configHandle, $to))
                );
            }
            $seenTo[$to] = true;
        }
    }

    private function addAdminNotice(string $message): void
    {
        add_action('admin_notices', function () use ($message) {
            echo '<div class="notice notice-error"><p>' . esc_html($message) . '</p></div>';
        });
    }
}
