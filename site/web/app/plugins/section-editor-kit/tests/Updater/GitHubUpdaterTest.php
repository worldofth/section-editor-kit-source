<?php

namespace SEKEditor\Tests\Updater;

use SEKEditor\Updater\GitHubUpdater;

/**
 * GitHubUpdater with its two environment seams opened up: the force-check flag
 * (filter_input() cannot be driven from PHPUnit) and the header check (so a test needs
 * no plugin file with a header on disk).
 */
class TestableGitHubUpdater extends GitHubUpdater
{
    public bool $forceCheck = false;
    public bool $headerOn = true;

    protected function isForceCheck(): bool
    {
        return $this->forceCheck;
    }

    protected function declaresGithubUpdateUri(): bool
    {
        return $this->headerOn;
    }
}

class GitHubUpdaterTest extends \WP_UnitTestCase
{
    private const TAG_ZIP = 'https://github.com/worldofth/section-editor-kit/releases/download/1.0.1/section-editor-kit.zip';

    /** @var list<array{url: string, args: array<string, mixed>}> Manifest requests seen by the HTTP stub. */
    private array $requests = [];

    /** @var list<string> Temp plugin files made by writePluginFile(), removed in tearDown(). */
    private array $tempFiles = [];

    private ?\Closure $httpStub = null;

    public function setUp(): void
    {
        parent::setUp();
        delete_site_transient(GitHubUpdater::CACHE_KEY);
        delete_site_transient('update_plugins');
        $this->requests = [];
    }

    public function tearDown(): void
    {
        if ($this->httpStub !== null) {
            remove_filter('pre_http_request', $this->httpStub, 10);
            $this->httpStub = null;
        }
        foreach ($this->tempFiles as $file) {
            @unlink($file);
        }
        $this->tempFiles = [];
        delete_site_transient(GitHubUpdater::CACHE_KEY);
        parent::tearDown();
    }

    // ---- helpers -----------------------------------------------------------------

    /** @return array<string, mixed> */
    private function manifest(array $overrides = []): array
    {
        return array_replace([
            'version' => '1.0.1',
            'package' => self::TAG_ZIP,
            'url' => 'https://github.com/worldofth/section-editor-kit/releases/tag/1.0.1',
            'tested' => '7.2',
            'requires' => '6.7',
            'requires_php' => '8.2',
            'last_updated' => '2026-11-26',
            'sections' => [
                'description' => '<p>Section Editor Kit.</p>',
                'changelog' => '<ul><li>First updater release.</li></ul>',
            ],
            'sha256' => str_repeat('a', 64),
        ], $overrides);
    }

    /** @return array<string, mixed> */
    private static function httpOk(string $body): array
    {
        return ['headers' => [], 'body' => $body, 'response' => ['code' => 200, 'message' => 'OK'], 'cookies' => [], 'filename' => null];
    }

    /**
     * Answer the manifest URL (and only that URL) with $response, counting each request.
     *
     * @param array<string, mixed>|\WP_Error $response
     */
    private function stubManifest(array|\WP_Error $response): void
    {
        $this->httpStub = function ($pre, $args, $url) use ($response) {
            if ($url !== GitHubUpdater::MANIFEST_URL) {
                return $pre;
            }
            $this->requests[] = ['url' => $url, 'args' => $args];
            return $response;
        };
        add_filter('pre_http_request', $this->httpStub, 10, 3);
    }

    private function stubManifestJson(array $manifest): void
    {
        $this->stubManifest(self::httpOk((string) wp_json_encode($manifest)));
    }

    private function updater(): TestableGitHubUpdater
    {
        return new TestableGitHubUpdater(SEKEDITOR_PLUGIN_FILE);
    }

    private function basename(): string
    {
        return plugin_basename(SEKEDITOR_PLUGIN_FILE);
    }

    private function writePluginFile(string $headerBlock): string
    {
        $file = tempnam(sys_get_temp_dir(), 'sekupd');
        file_put_contents($file, "<?php\n/**\n * Plugin Name: Section Editor Kit\n * Version:     1.0.1\n{$headerBlock} */\n");
        $this->tempFiles[] = $file;
        return $file;
    }

    /**
     * Hook name => number of callbacks on it that belong to a GitHubUpdater.
     * Reads $GLOBALS['wp_filter'] directly (never has_filter's count).
     *
     * @return array<string, int>
     */
    private function updaterCallbacksByHook(): array
    {
        $found = [];
        foreach ($GLOBALS['wp_filter'] as $hook => $filter) {
            foreach ($filter->callbacks as $callbacks) {
                foreach ($callbacks as $callback) {
                    $fn = $callback['function'];
                    if (is_array($fn) && $fn[0] instanceof GitHubUpdater) {
                        $found[$hook] = ($found[$hook] ?? 0) + 1;
                    }
                }
            }
        }
        ksort($found);
        return $found;
    }

    private function timeoutOf(): int
    {
        return (int) get_option('_site_transient_timeout_' . GitHubUpdater::CACHE_KEY);
    }

    /** @return array<string, array{0: mixed, 1: string}> */
    public static function fixtureCases(): array
    {
        $path = dirname(__DIR__) . '/fixtures/update-json/cases.json';
        $cases = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        $yield = [];
        foreach ($cases as $case) {
            $yield[$case['name']] = [$case['manifest'], $case['expect']];
        }
        return $yield;
    }

    // ---- validation (one mutant per rule: the fixture's cases) -------------------

    /**
     * @dataProvider fixtureCases
     */
    public function test_validate_matches_the_shared_fixture($manifest, string $expect): void
    {
        $this->assertSame($expect, GitHubUpdater::validate($manifest) ?? 'valid');
    }

    public function test_fixture_exercises_every_documented_reason_code_and_the_valid_case(): void
    {
        $expects = array_unique(array_map(static fn (array $c): string => $c[1], self::fixtureCases()));
        sort($expects);
        $this->assertSame([
            'bad-package-host',
            'bad-package-path',
            'bad-package-scheme',
            'bad-requires',
            'bad-requires-php',
            'bad-tested',
            'bad-version',
            'missing-package',
            'missing-version',
            'not-object',
            'package-tag-mismatch',
            'valid',
        ], $expects);
    }

    public function test_fixture_case_names_are_unique(): void
    {
        $cases = json_decode((string) file_get_contents(dirname(__DIR__) . '/fixtures/update-json/cases.json'), true);
        $names = array_column($cases, 'name');
        $this->assertSame(count($names), count(array_unique($names)));
    }

    // ---- basename guard ----------------------------------------------------------

    public function test_a_foreign_plugin_file_gets_false_back_without_a_request(): void
    {
        $this->stubManifestJson($this->manifest());

        $result = $this->updater()->filterUpdate(false, [], 'other-plugin/other-plugin.php', []);

        $this->assertFalse($result);
        $this->assertCount(0, $this->requests);
    }

    public function test_a_foreign_plugin_file_gets_another_plugins_answer_back_unchanged(): void
    {
        $this->stubManifestJson($this->manifest());
        $foreign = ['slug' => 'other-plugin', 'version' => '9.9.9', 'package' => 'https://github.com/other/other-plugin/releases/download/9.9.9/x.zip'];

        $result = $this->updater()->filterUpdate($foreign, [], 'other-plugin/other-plugin.php', []);

        $this->assertSame($foreign, $result);
        $this->assertCount(0, $this->requests);
    }

    // ---- update response ---------------------------------------------------------

    public function test_a_valid_manifest_returns_the_update_array_with_the_exact_keys(): void
    {
        $this->stubManifestJson($this->manifest());

        $result = $this->updater()->filterUpdate(false, [], $this->basename(), []);

        $this->assertSame([
            'slug' => 'section-editor-kit',
            'version' => '1.0.1',
            'url' => 'https://github.com/worldofth/section-editor-kit/releases/tag/1.0.1',
            'package' => self::TAG_ZIP,
            'tested' => '7.2',
            'requires_php' => '8.2',
            'requires' => '6.7',
        ], $result);
    }

    public function test_absent_optional_fields_come_back_as_empty_strings_and_url_falls_back_to_the_homepage(): void
    {
        $this->stubManifestJson(['version' => '1.0.1', 'package' => self::TAG_ZIP]);

        $result = $this->updater()->filterUpdate(false, [], $this->basename(), []);

        $this->assertSame('', $result['tested']);
        $this->assertSame('', $result['requires_php']);
        $this->assertSame('', $result['requires']);
        $this->assertSame(GitHubUpdater::HOMEPAGE, $result['url']);
    }

    public function test_a_non_https_url_field_falls_back_to_the_homepage(): void
    {
        $this->stubManifestJson($this->manifest(['url' => 'javascript:alert(1)']));

        $result = $this->updater()->filterUpdate(false, [], $this->basename(), []);

        $this->assertSame(GitHubUpdater::HOMEPAGE, $result['url']);
    }

    public function test_the_manifest_is_fetched_from_github_com_never_the_api_host_with_a_short_timeout(): void
    {
        $this->stubManifestJson($this->manifest());

        $this->updater()->filterUpdate(false, [], $this->basename(), []);

        $this->assertCount(1, $this->requests);
        $this->assertSame('https://github.com/worldofth/section-editor-kit/releases/latest/download/update.json', $this->requests[0]['url']);
        $this->assertStringNotContainsString('api.github.com', $this->requests[0]['url']);
        $this->assertSame(5, $this->requests[0]['args']['timeout']);
    }

    public function test_the_fetch_allows_the_redirect_chain_and_rejects_unsafe_urls(): void
    {
        $this->stubManifestJson($this->manifest());

        $this->updater()->filterUpdate(false, [], $this->basename(), []);

        // 302, 302, 200 at the 1.0.0 release: at least two redirects must be allowed.
        $this->assertGreaterThanOrEqual(2, $this->requests[0]['args']['redirection']);
        $this->assertTrue($this->requests[0]['args']['reject_unsafe_urls']);
    }

    public function test_it_writes_no_update_transient(): void
    {
        $this->stubManifestJson($this->manifest());

        $this->updater()->filterUpdate(false, [], $this->basename(), []);

        $this->assertFalse(get_site_transient('update_plugins'));
    }

    // ---- cache -------------------------------------------------------------------

    public function test_a_cache_hit_makes_no_request(): void
    {
        $this->stubManifestJson($this->manifest());
        $updater = $this->updater();

        $first = $updater->filterUpdate(false, [], $this->basename(), []);
        $second = $updater->filterUpdate(false, [], $this->basename(), []);

        $this->assertCount(1, $this->requests);
        $this->assertSame($first, $second);
    }

    public function test_force_check_bypasses_the_cache(): void
    {
        $this->stubManifestJson($this->manifest());
        $updater = $this->updater();
        $updater->filterUpdate(false, [], $this->basename(), []);

        $updater->forceCheck = true;
        $updater->filterUpdate(false, [], $this->basename(), []);

        $this->assertCount(2, $this->requests);
    }

    public function test_force_check_refetches_over_a_cached_failure_and_recovers(): void
    {
        $this->stubManifest(new \WP_Error('http_request_failed', 'timeout'));
        $updater = $this->updater();
        $this->assertFalse($updater->filterUpdate(false, [], $this->basename(), []));
        remove_filter('pre_http_request', $this->httpStub, 10);
        $this->stubManifestJson($this->manifest());

        $updater->forceCheck = true;
        $result = $updater->filterUpdate(false, [], $this->basename(), []);

        $this->assertSame('1.0.1', $result['version']);
        $this->assertCount(2, $this->requests);
    }

    public function test_the_success_cache_lasts_twelve_hours(): void
    {
        $this->stubManifestJson($this->manifest());

        $this->updater()->filterUpdate(false, [], $this->basename(), []);

        $this->assertSame(43200, GitHubUpdater::SUCCESS_TTL);
        $this->assertEqualsWithDelta(time() + 43200, $this->timeoutOf(), 5);
    }

    public function test_the_failure_cache_lasts_one_hour(): void
    {
        $this->stubManifest(new \WP_Error('http_request_failed', 'timeout'));

        $this->updater()->filterUpdate(false, [], $this->basename(), []);

        $this->assertSame(3600, GitHubUpdater::FAILURE_TTL);
        $this->assertEqualsWithDelta(time() + 3600, $this->timeoutOf(), 5);
    }

    // ---- fail-soft ---------------------------------------------------------------

    /** @return array<string, array{0: array<string, mixed>|\WP_Error}> */
    public static function failureResponses(): array
    {
        return [
            'a 404' => [['headers' => [], 'body' => 'Not Found', 'response' => ['code' => 404, 'message' => 'Not Found'], 'cookies' => [], 'filename' => null]],
            'a 500' => [['headers' => [], 'body' => '{"version":"1.0.1"}', 'response' => ['code' => 500, 'message' => 'Error'], 'cookies' => [], 'filename' => null]],
            'a non-JSON body' => [self::httpOk('<html>not json</html>')],
            'a JSON scalar' => [self::httpOk('5')],
            'a JSON list' => [self::httpOk('["1.0.1"]')],
            'a manifest that fails validation' => [self::httpOk('{"version":"1.0.1","package":"https://evil.example/x.zip"}')],
            'a timeout' => [new \WP_Error('http_request_failed', 'cURL error 28: Operation timed out')],
        ];
    }

    /**
     * @dataProvider failureResponses
     * @param array<string, mixed>|\WP_Error $response
     */
    public function test_a_failure_returns_false_and_is_cached_for_the_next_call(array|\WP_Error $response): void
    {
        $this->stubManifest($response);
        $updater = $this->updater();

        $first = $updater->filterUpdate(false, [], $this->basename(), []);
        $second = $updater->filterUpdate(false, [], $this->basename(), []);

        $this->assertFalse($first);
        $this->assertFalse($second);
        $this->assertCount(1, $this->requests, 'the failure is cached, so the second call makes no request');
    }

    public function test_a_failure_leaves_another_plugins_answer_alone_and_a_failed_own_answer_is_false(): void
    {
        $this->stubManifest(new \WP_Error('http_request_failed', 'timeout'));
        $foreign = ['slug' => 'other', 'version' => '2.0.0'];

        $this->assertSame($foreign, $this->updater()->filterUpdate($foreign, [], 'other/other.php', []));
        $this->assertFalse($this->updater()->filterUpdate($foreign, [], $this->basename(), []));
    }

    // ---- plugins_api -------------------------------------------------------------

    public function test_plugins_api_returns_the_plugin_information_object_with_every_field(): void
    {
        $this->stubManifestJson($this->manifest());

        $result = $this->updater()->filterPluginsApi(false, 'plugin_information', (object) ['slug' => 'section-editor-kit']);

        $this->assertIsObject($result);
        $this->assertSame([
            'name', 'slug', 'version', 'author', 'homepage', 'requires', 'tested',
            'requires_php', 'last_updated', 'external', 'sections', 'download_link',
        ], array_keys(get_object_vars($result)));
        $this->assertSame('Section Editor Kit', $result->name);
        $this->assertSame('section-editor-kit', $result->slug);
        $this->assertSame('1.0.1', $result->version);
        $this->assertStringContainsString('Tom Hopkins', $result->author);
        $this->assertSame('https://github.com/worldofth/section-editor-kit/releases/tag/1.0.1', $result->homepage);
        $this->assertSame('6.7', $result->requires);
        $this->assertSame('7.2', $result->tested);
        $this->assertSame('8.2', $result->requires_php);
        $this->assertSame('2026-11-26', $result->last_updated);
        $this->assertTrue($result->external);
        $this->assertSame(['description', 'changelog'], array_keys($result->sections));
        $this->assertSame('<p>Section Editor Kit.</p>', $result->sections['description']);
        $this->assertSame('<ul><li>First updater release.</li></ul>', $result->sections['changelog']);
        $this->assertSame(self::TAG_ZIP, $result->download_link);
    }

    public function test_plugins_api_strips_a_script_from_the_changelog_and_keeps_a_list(): void
    {
        $this->stubManifestJson($this->manifest(['sections' => [
            'description' => '<p>ok</p>',
            'changelog' => '<ul><li>Fixed a thing.</li></ul><script>alert(1)</script>',
        ]]));

        $result = $this->updater()->filterPluginsApi(false, 'plugin_information', (object) ['slug' => 'section-editor-kit']);

        $this->assertStringNotContainsString('<script', $result->sections['changelog']);
        $this->assertStringContainsString('<ul><li>Fixed a thing.</li></ul>', $result->sections['changelog']);
    }

    public function test_plugins_api_strips_an_event_handler_from_the_description(): void
    {
        $this->stubManifestJson($this->manifest(['sections' => [
            'description' => '<p onclick="steal()">Hello <strong>there</strong></p>',
            'changelog' => '<p>ok</p>',
        ]]));

        $result = $this->updater()->filterPluginsApi(false, 'plugin_information', (object) ['slug' => 'section-editor-kit']);

        $this->assertStringNotContainsString('onclick', $result->sections['description']);
        $this->assertStringContainsString('<strong>there</strong>', $result->sections['description']);
    }

    public function test_plugins_api_for_another_slug_passes_the_first_argument_through(): void
    {
        $this->stubManifestJson($this->manifest());
        $first = (object) ['slug' => 'someone-elses'];

        $result = $this->updater()->filterPluginsApi($first, 'plugin_information', (object) ['slug' => 'someone-elses']);

        $this->assertSame($first, $result);
        $this->assertCount(0, $this->requests);
    }

    public function test_plugins_api_for_another_action_passes_the_first_argument_through(): void
    {
        $this->stubManifestJson($this->manifest());

        $result = $this->updater()->filterPluginsApi(false, 'query_plugins', (object) ['slug' => 'section-editor-kit']);

        $this->assertFalse($result);
        $this->assertCount(0, $this->requests);
    }

    public function test_plugins_api_with_array_arguments_passes_the_first_argument_through(): void
    {
        $this->stubManifestJson($this->manifest());

        $result = $this->updater()->filterPluginsApi(false, 'plugin_information', ['slug' => 'section-editor-kit']);

        $this->assertFalse($result);
        $this->assertCount(0, $this->requests);
    }

    public function test_plugins_api_on_a_fetch_failure_returns_the_first_argument_unchanged(): void
    {
        $this->stubManifest(new \WP_Error('http_request_failed', 'timeout'));

        $this->assertFalse($this->updater()->filterPluginsApi(false, 'plugin_information', (object) ['slug' => 'section-editor-kit']));
        $earlier = (object) ['name' => 'an earlier answer'];
        $this->assertSame($earlier, $this->updater()->filterPluginsApi($earlier, 'plugin_information', (object) ['slug' => 'section-editor-kit']));
    }

    public function test_plugins_api_and_the_update_filter_share_one_cached_fetch(): void
    {
        $this->stubManifestJson($this->manifest());
        $updater = $this->updater();

        $updater->filterUpdate(false, [], $this->basename(), []);
        $updater->filterPluginsApi(false, 'plugin_information', (object) ['slug' => 'section-editor-kit']);

        $this->assertCount(1, $this->requests);
    }

    // ---- registration and the header check ---------------------------------------

    public function test_a_file_with_the_github_update_uri_header_registers_exactly_two_filters(): void
    {
        $file = $this->writePluginFile(" * Update URI:        https://github.com/worldofth/section-editor-kit\n");

        GitHubUpdater::register($file);

        $this->assertSame(['plugins_api' => 1, 'update_plugins_github.com' => 1], $this->updaterCallbacksByHook());
    }

    public function test_a_file_without_the_header_registers_no_filter(): void
    {
        GitHubUpdater::register($this->writePluginFile(''));

        $this->assertSame([], $this->updaterCallbacksByHook());
    }

    public function test_a_file_with_a_different_update_uri_registers_no_filter(): void
    {
        GitHubUpdater::register($this->writePluginFile(" * Update URI:        https://example.com/section-editor-kit\n"));

        $this->assertSame([], $this->updaterCallbacksByHook());
    }

    public function test_a_file_with_a_look_alike_update_uri_registers_no_filter(): void
    {
        GitHubUpdater::register($this->writePluginFile(" * Update URI:        https://github.com/worldofth/section-editor-kit-evil\n"));

        $this->assertSame([], $this->updaterCallbacksByHook());
    }

    public function test_the_dev_plugin_file_has_no_header_so_the_loader_registered_no_filter(): void
    {
        $this->assertSame([], $this->updaterCallbacksByHook());
        $this->assertFalse(isset($GLOBALS['wp_filter']['update_plugins_github.com']));
    }

    public function test_the_main_file_defines_the_plugin_file_constant(): void
    {
        $this->assertSame(realpath(dirname(__DIR__, 2) . '/section-editor-kit.php'), realpath(SEKEDITOR_PLUGIN_FILE));
    }

    public function test_add_hooks_with_the_header_seam_on_registers_the_two_filters_that_core_calls(): void
    {
        $this->updater()->addHooks();

        $this->assertSame(['plugins_api' => 1, 'update_plugins_github.com' => 1], $this->updaterCallbacksByHook());
    }

    public function test_add_hooks_with_the_header_seam_off_registers_nothing(): void
    {
        $updater = $this->updater();
        $updater->headerOn = false;

        $updater->addHooks();

        $this->assertSame([], $this->updaterCallbacksByHook());
    }

    public function test_core_filter_dispatch_applies_the_basename_guard_end_to_end(): void
    {
        $this->stubManifestJson($this->manifest());
        $this->updater()->addHooks();

        $own = apply_filters('update_plugins_github.com', false, [], $this->basename(), []);
        $foreign = apply_filters('update_plugins_github.com', ['slug' => 'x'], [], 'x/x.php', []);

        $this->assertSame('1.0.1', $own['version']);
        $this->assertSame(['slug' => 'x'], $foreign);
    }
}
