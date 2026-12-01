<?php

declare(strict_types=1);

namespace SEKEditor\Updater;

/**
 * Update check and "View details" for a copy installed from the GitHub release ZIP.
 *
 * Only the `github` build of the plugin ships this file: the packager drops
 * `includes/Updater/` from the `wporg` build, and the main file loads the class under a
 * `file_exists()` guard, so the wp.org build has a clean absence of it. The `github`
 * build also carries the header `Update URI: https://github.com/worldofth/section-editor-kit`
 * (written into the staged main file by the packager; the source file never has it).
 *
 * Mechanism (spec D9): core's own per-host filter, no third-party library, no
 * api.github.com request.
 *
 *  - `update_plugins_github.com` (core's `wp_update_plugins()`, the `Update URI` block).
 *    Core fires it for EVERY installed plugin whose `Update URI` host is `github.com`,
 *    and the first argument is `false` or another plugin's answer. The basename guard
 *    therefore returns that argument unchanged for any plugin file but this one.
 *  - `plugins_api` answers `plugin_information` for the plugin's slug, so "View details"
 *    renders a real screen.
 *
 * The manifest is `releases/latest/download/update.json` on the mirror. It is cached in a
 * site transient (12 hours on success, 1 hour on failure, the failure stored as its own
 * value so a cache hit on a failure makes no request either). The cache is bypassed when
 * the request is WordPress's "Check again" (`update-core.php?force-check=1`). Every failure
 * (transport error, non-200, a body that is not a JSON object, a validation failure) is
 * fail-soft: the update filter returns `false`, `plugins_api` hands back its first
 * argument, and nothing is shown to the user.
 *
 * Validation lives in one pure method, {@see self::validate()}, which returns a reason
 * code or null. The reason codes are a shared contract: tests/fixtures/update-json/cases.json
 * is read by this class's PHPUnit test and by the Vitest of the release tooling that
 * generates update.json, and both must agree on the codes:
 *
 *   not-object            the manifest is not a JSON object (a scalar or a list)
 *   missing-version       no `version` key
 *   bad-version           `version` is not a semver string (MAJOR.MINOR.PATCH, optional
 *                         pre-release and build parts, no leading "v": release tags carry none)
 *   missing-package       no `package` key
 *   bad-package-scheme    `package` is not a string, does not parse, or its scheme is not https
 *   bad-package-host      the host is not exactly github.com (a look-alike host, user-info
 *                         or an explicit port all fail here)
 *   bad-package-path      the path does not start with
 *                         /worldofth/section-editor-kit/releases/download/
 *   package-tag-mismatch  the tag segment after that prefix is not equal to `version`
 *   bad-package-path      (again) the whole path is not exactly
 *                         /worldofth/section-editor-kit/releases/download/{version}/section-editor-kit.zip,
 *                         the only form the release tooling writes. Anything after the tag
 *                         other than the asset name fails: a dot-segment (`..`, `.`) raw or
 *                         percent-encoded (`%2e`), an empty segment, a sub-path or another
 *                         file name. WordPress's HTTP layer removes dot-segments before the
 *                         request (Requests' Iri::remove_dot_segments), so a prefix check
 *                         alone let `{version}/../../..` fetch from outside the repository
 *                         (psl-3-review M1).
 *   bad-tested            `tested` is present (not null) but not a version-shaped string
 *   bad-requires          `requires` is present but not a version-shaped string
 *   bad-requires-php      `requires_php` is present but not a version-shaped string
 *
 * The checks run in that order and the first failure wins. Any failure rejects the whole
 * manifest. The path is checked in two places: the prefix before the tag, the exact path
 * after it, so a wrong tag still answers package-tag-mismatch.
 *
 * Registers exactly two filters and nothing else: no write to any update transient, no
 * auto-update filter, no admin notice, no option.
 */
class GitHubUpdater
{
    public const SLUG = 'section-editor-kit';
    public const UPDATE_URI = 'https://github.com/worldofth/section-editor-kit';
    public const MANIFEST_URL = 'https://github.com/worldofth/section-editor-kit/releases/latest/download/update.json';
    public const HOMEPAGE = 'https://www.sectioneditorkit.com';

    public const PACKAGE_HOST = 'github.com';
    public const PACKAGE_PATH_PREFIX = '/worldofth/section-editor-kit/releases/download/';
    /** The release asset's file name: the package path is PACKAGE_PATH_PREFIX . {version} . '/' . PACKAGE_ASSET. */
    public const PACKAGE_ASSET = 'section-editor-kit.zip';

    /** Site transient holding the parsed manifest, or the cached failure. */
    public const CACHE_KEY = 'sekeditor_github_release';
    public const SUCCESS_TTL = 43200; // 12 hours
    public const FAILURE_TTL = 3600; // 1 hour

    private const HTTP_TIMEOUT = 5;
    // The URL redirects twice before the asset (302, 302, 200); the default of 5 covers it.
    private const HTTP_REDIRECTIONS = 5;
    private const HTTP_MAX_BYTES = 262144;

    private const SEMVER = '/\A(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)'
        . '(?:-(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*)?'
        . '(?:\+[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*)?\z/';
    private const VERSION_SHAPED = '/\A\d+\.\d+(?:\.\d+)?\z/';

    protected string $pluginFile;
    protected string $basename;

    public function __construct(string $pluginFile)
    {
        $this->pluginFile = $pluginFile;
        $this->basename = plugin_basename($pluginFile);
    }

    /**
     * Hook the updater for the plugin whose main file is $pluginFile.
     *
     * Inert (adds no filter) unless that file's own header carries the GitHub `Update URI`,
     * so a dev site, which never has the header, makes no GitHub request.
     */
    public static function register(string $pluginFile): void
    {
        (new static($pluginFile))->addHooks();
    }

    public function addHooks(): void
    {
        if (! $this->declaresGithubUpdateUri()) {
            return;
        }

        add_filter('update_plugins_github.com', [$this, 'filterUpdate'], 10, 4);
        add_filter('plugins_api', [$this, 'filterPluginsApi'], 10, 3);
    }

    /**
     * `update_plugins_github.com` callback.
     *
     * @param array<string, mixed>|false $update     `false`, or another plugin's answer.
     * @param array<string, mixed>       $pluginData Plugin headers.
     * @param string                     $pluginFile Plugin basename, e.g. section-editor-kit/section-editor-kit.php.
     * @param string[]                   $locales    Installed locales.
     * @return array<string, mixed>|false
     */
    public function filterUpdate($update, $pluginData, $pluginFile, $locales = [])
    {
        if ($pluginFile !== $this->basename) {
            return $update;
        }

        $manifest = $this->getManifest();
        if ($manifest === null) {
            return false;
        }

        return [
            'slug' => self::SLUG,
            'version' => $manifest['version'],
            'url' => $this->detailsUrl($manifest),
            'package' => $manifest['package'],
            'tested' => $this->optionalString($manifest, 'tested'),
            'requires_php' => $this->optionalString($manifest, 'requires_php'),
            'requires' => $this->optionalString($manifest, 'requires'),
        ];
    }

    /**
     * `plugins_api` callback: answers `plugin_information` for this plugin's slug.
     *
     * @param false|object|array<string, mixed> $result The result so far.
     * @param string                            $action The API action.
     * @param object|array<string, mixed>       $args   The request arguments.
     * @return false|object|array<string, mixed>
     */
    public function filterPluginsApi($result, $action, $args)
    {
        if ($action !== 'plugin_information' || ! is_object($args) || ($args->slug ?? null) !== self::SLUG) {
            return $result;
        }

        $manifest = $this->getManifest();
        if ($manifest === null) {
            return $result;
        }

        $sections = isset($manifest['sections']) && is_array($manifest['sections']) ? $manifest['sections'] : [];

        return (object) [
            'name' => 'Section Editor Kit',
            'slug' => self::SLUG,
            'version' => $manifest['version'],
            'author' => '<a href="https://tom-hopkins.codes">Tom Hopkins</a>',
            'homepage' => $this->detailsUrl($manifest),
            'requires' => $this->optionalString($manifest, 'requires'),
            'tested' => $this->optionalString($manifest, 'tested'),
            'requires_php' => $this->optionalString($manifest, 'requires_php'),
            'last_updated' => sanitize_text_field($this->optionalString($manifest, 'last_updated')),
            // Not on wordpress.org: stops the screen linking to a wordpress.org page for the slug.
            'external' => true,
            'sections' => [
                'description' => wp_kses_post($this->optionalString($sections, 'description')),
                'changelog' => wp_kses_post($this->optionalString($sections, 'changelog')),
            ],
            'download_link' => $manifest['package'],
        ];
    }

    /**
     * The single place the manifest rules live.
     *
     * @param mixed $manifest The decoded update.json (`json_decode($body, true)`).
     * @return string|null `null` when valid, otherwise one of the reason codes in the class docblock.
     */
    public static function validate(mixed $manifest): ?string
    {
        if (! is_array($manifest) || ($manifest !== [] && array_is_list($manifest))) {
            return 'not-object';
        }

        if (! array_key_exists('version', $manifest)) {
            return 'missing-version';
        }
        $version = $manifest['version'];
        if (! is_string($version) || preg_match(self::SEMVER, $version) !== 1) {
            return 'bad-version';
        }

        if (! array_key_exists('package', $manifest)) {
            return 'missing-package';
        }
        $package = $manifest['package'];
        $parts = is_string($package) ? wp_parse_url($package) : false;
        if (! is_array($parts) || ($parts['scheme'] ?? null) !== 'https') {
            return 'bad-package-scheme';
        }
        if (($parts['host'] ?? null) !== self::PACKAGE_HOST || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])) {
            return 'bad-package-host';
        }
        $path = $parts['path'] ?? '';
        if (! str_starts_with($path, self::PACKAGE_PATH_PREFIX)) {
            return 'bad-package-path';
        }
        $tag = explode('/', substr($path, strlen(self::PACKAGE_PATH_PREFIX)), 2)[0];
        if ($tag !== $version) {
            return 'package-tag-mismatch';
        }
        if ($path !== self::PACKAGE_PATH_PREFIX . $version . '/' . self::PACKAGE_ASSET) {
            return 'bad-package-path';
        }

        foreach (['tested' => 'bad-tested', 'requires' => 'bad-requires', 'requires_php' => 'bad-requires-php'] as $key => $reason) {
            if (isset($manifest[$key]) && (! is_string($manifest[$key]) || preg_match(self::VERSION_SHAPED, $manifest[$key]) !== 1)) {
                return $reason;
            }
        }

        return null;
    }

    /**
     * Whether this request is WordPress's "Check again" (`update-core.php?force-check=1`).
     *
     * Protected so tests can override it: `filter_input(INPUT_GET, ...)` reads the original
     * request and cannot be driven from PHPUnit. It is read through `filter_input()` rather
     * than `$_GET` because a raw `$_GET` read needs sanitising and has no nonce to check.
     * The flag is read-only here (it only bypasses a cache, as it does in core's own
     * `update-core.php`) and only counts for a user who may update plugins.
     */
    protected function isForceCheck(): bool
    {
        if (! current_user_can('update_plugins')) {
            return false;
        }

        return ! empty(filter_input(INPUT_GET, 'force-check', FILTER_UNSAFE_RAW));
    }

    /**
     * Whether the plugin's own header carries the GitHub `Update URI`, which only the
     * `github` build has. Protected so tests can turn it on without a header on disk.
     */
    protected function declaresGithubUpdateUri(): bool
    {
        $headers = get_file_data($this->pluginFile, ['UpdateURI' => 'Update URI']);

        return ($headers['UpdateURI'] ?? '') === self::UPDATE_URI;
    }

    /**
     * The validated manifest, from the cache or the network; null on any failure.
     *
     * @return array<string, mixed>|null
     */
    private function getManifest(): ?array
    {
        if (! $this->isForceCheck()) {
            $cached = get_site_transient(self::CACHE_KEY);
            if (is_array($cached)) {
                return ($cached['ok'] ?? false) === true && is_array($cached['manifest'] ?? null) ? $cached['manifest'] : null;
            }
        }

        $manifest = $this->fetchManifest();

        if ($manifest === null) {
            set_site_transient(self::CACHE_KEY, ['ok' => false], self::FAILURE_TTL);
        } else {
            set_site_transient(self::CACHE_KEY, ['ok' => true, 'manifest' => $manifest], self::SUCCESS_TTL);
        }

        return $manifest;
    }

    /**
     * @return array<string, mixed>|null
     */
    private function fetchManifest(): ?array
    {
        $response = wp_safe_remote_get(self::MANIFEST_URL, [
            'timeout' => self::HTTP_TIMEOUT,
            'redirection' => self::HTTP_REDIRECTIONS,
            'limit_response_size' => self::HTTP_MAX_BYTES,
        ]);

        if (is_wp_error($response) || wp_remote_retrieve_response_code($response) !== 200) {
            return null;
        }

        $manifest = json_decode(wp_remote_retrieve_body($response), true, 16);

        return self::validate($manifest) === null ? $manifest : null;
    }

    /**
     * @param array<string, mixed> $manifest
     */
    private function detailsUrl(array $manifest): string
    {
        $url = isset($manifest['url']) && is_string($manifest['url']) ? esc_url_raw($manifest['url'], ['https']) : '';

        return $url !== '' ? $url : self::HOMEPAGE;
    }

    /**
     * @param array<string, mixed> $values
     */
    private function optionalString(array $values, string $key): string
    {
        return isset($values[$key]) && is_string($values[$key]) ? $values[$key] : '';
    }
}
