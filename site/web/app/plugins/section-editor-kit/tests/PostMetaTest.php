<?php

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\PostMeta;

class PostMetaTest extends \WP_UnitTestCase
{
    private PostMeta $postMeta;
    private int $postId;
    private int $adminUserId;

    public function setUp(): void
    {
        parent::setUp();

        $this->postMeta = new PostMeta();
        $this->postMeta->register();

        $this->adminUserId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($this->adminUserId);

        $this->postId = self::factory()->post->create();
    }

    public function tearDown(): void
    {
        unset($_POST['sekeditor_data_nonce'], $_POST['sekeditor_data']);
        wp_set_current_user(0);
        parent::tearDown();
    }

    public function test_meta_field_is_registered(): void
    {
        $this->assertTrue(registered_meta_key_exists('post', '_sekeditor_data'));
    }

    public function test_save_and_load_valid_json(): void
    {
        $data = '{"heading":{"value":"Hello"},"body":{"value":"World"}}';

        $_POST['sekeditor_data_nonce'] = wp_create_nonce('sekeditor_save_data');
        $_POST['sekeditor_data'] = $data;

        $this->postMeta->save($this->postId);

        $loaded = $this->postMeta->load($this->postId);
        $this->assertSame($data, $loaded);
    }

    public function test_save_invalid_json_is_rejected(): void
    {
        $_POST['sekeditor_data_nonce'] = wp_create_nonce('sekeditor_save_data');
        $_POST['sekeditor_data'] = '{not valid json';

        $this->postMeta->save($this->postId);

        $loaded = $this->postMeta->load($this->postId);
        $this->assertSame('{}', $loaded);
    }

    public function test_save_with_incorrect_nonce_is_rejected(): void
    {
        $_POST['sekeditor_data_nonce'] = 'invalid_nonce_value';
        $_POST['sekeditor_data'] = '{}';

        $this->postMeta->save($this->postId);

        $loaded = $this->postMeta->load($this->postId);
        $this->assertSame('{}', $loaded);
    }

    public function test_load_returns_default_when_no_meta_exists(): void
    {
        $loaded = $this->postMeta->load($this->postId);
        $this->assertSame('{}', $loaded);
    }

    // =========================================================================
    // Save-time sanitization (rsh-2-2)
    //
    // PostMeta::save is the ONE raw-string writer and the ONLY write callsite a
    // non-`unfiltered_html` user (Author/Contributor via a front-end/membership
    // plugin) can reach live — the active XSS-defense surface. These tests exercise
    // BOTH branches of the `unfiltered_html` gate against a real save() call.
    // =========================================================================

    /**
     * Post-type config with a top-level `title` (text) + `body` (wysiwyg) field and
     * a top-level `sections` field carrying a `hero` section whose own `body` is a
     * wysiwyg — so we can assert neutralization at top level AND nested depth.
     *
     * @var array<string, mixed>
     */
    private const HERO_SECTION_CONFIG = [
        'handle' => 'hero',
        'label'  => 'Hero',
        'fields' => [
            ['handle' => 'title', 'type' => 'text', 'label' => 'Title'],
            ['handle' => 'body', 'type' => 'wysiwyg', 'label' => 'Body'],
        ],
    ];

    /**
     * Build a test-only ConfigLoader that returns a fixed post-type config for any
     * post type without reading from disk (mirrors the pro suite's stub pattern —
     * no host-vs-container theme-dir path required).
     */
    private function makeStubLoader(): ConfigLoader
    {
        $postTypeConfig = [
            'fields' => [
                ['handle' => 'title', 'type' => 'text', 'label' => 'Title'],
                ['handle' => 'body', 'type' => 'wysiwyg', 'label' => 'Body'],
                [
                    'handle'   => 'sections',
                    'type'     => 'sections',
                    'label'    => 'Sections',
                    'sections' => [self::HERO_SECTION_CONFIG],
                ],
            ],
        ];

        return new class ('/tmp', $postTypeConfig) extends ConfigLoader {
            /** @var array<string, mixed> */
            private array $stubConfig;

            /** @param array<string, mixed> $config */
            public function __construct(string $themeDir, array $config)
            {
                parent::__construct($themeDir);
                $this->stubConfig = $config;
            }

            public function getConfigForPostType(string $postType): ?array
            {
                return $this->stubConfig;
            }
        };
    }

    /**
     * Create a non-admin (author) user who lacks `unfiltered_html`, plus a post they
     * own so `current_user_can('edit_post', …)` passes, and make them the current user.
     *
     * @return array{userId:int, postId:int}
     */
    private function seedNonAdminAuthorAndPost(): array
    {
        $userId = self::factory()->user->create(['role' => 'author']);
        wp_set_current_user($userId);

        // Author must lack unfiltered_html on single-site — assert so the test is
        // exercising the sanitize branch, not the bypass branch.
        $this->assertFalse(
            current_user_can('unfiltered_html'),
            'Author role must not have unfiltered_html on single-site — otherwise the gate would bypass.'
        );

        $postId = self::factory()->post->create([
            'post_author' => $userId,
            'post_status' => 'draft',
        ]);

        return ['userId' => $userId, 'postId' => $postId];
    }

    /**
     * @param array<string,mixed> $decoded
     *
     * WordPress slashes `$_POST` superglobals; PostMeta::save() reverses that with
     * wp_unslash(). Mirror the real request by slashing the serialized JSON so
     * embedded quotes (e.g. `href="…"`) survive save()'s wp_unslash() intact.
     */
    private function saveDecoded(PostMeta $postMeta, int $postId, array $decoded): void
    {
        $_POST['sekeditor_data_nonce'] = wp_create_nonce('sekeditor_save_data');
        $_POST['sekeditor_data']       = wp_slash(wp_json_encode($decoded));
        $postMeta->save($postId);
    }

    public function test_non_admin_script_neutralized_at_top_level(): void
    {
        $postMeta = new PostMeta($this->makeStubLoader());
        ['postId' => $postId] = $this->seedNonAdminAuthorAndPost();

        $this->saveDecoded($postMeta, $postId, [
            'title' => '<script>alert(1)</script>PlainTitle',
            'body'  => '<script>alert(2)</script><p>Legit paragraph</p>',
        ]);

        $stored = json_decode($postMeta->load($postId), true);

        $this->assertStringNotContainsString('<script', $stored['title'], 'text field must strip <script>');
        $this->assertStringContainsString('PlainTitle', $stored['title']);

        $this->assertStringNotContainsString('<script', $stored['body'], 'wysiwyg field must strip <script>');
        $this->assertStringContainsString('<p>Legit paragraph</p>', $stored['body'], 'wysiwyg must keep safe HTML');
    }

    public function test_non_admin_script_neutralized_at_nested_depth(): void
    {
        $postMeta = new PostMeta($this->makeStubLoader());
        ['postId' => $postId] = $this->seedNonAdminAuthorAndPost();

        $this->saveDecoded($postMeta, $postId, [
            'sections' => [
                [
                    'id'     => 'inst-1',
                    'handle' => 'hero',
                    'values' => [
                        'title' => '<script>alert(3)</script>Nested Title',
                        'body'  => '<script>alert(4)</script><strong>Keep me</strong>',
                    ],
                ],
            ],
        ]);

        $stored = json_decode($postMeta->load($postId), true);
        $nested = $stored['sections'][0]['values'];

        $this->assertStringNotContainsString('<script', $nested['title'], 'nested text must strip <script>');
        $this->assertStringContainsString('Nested Title', $nested['title']);

        $this->assertStringNotContainsString('<script', $nested['body'], 'nested wysiwyg must strip <script>');
        $this->assertStringContainsString('<strong>Keep me</strong>', $nested['body']);
    }

    public function test_non_admin_legitimate_rich_content_survives(): void
    {
        // Validates A2's allowlist permissiveness: wp_kses_post preserves legitimate
        // rich HTML for a non-admin (the admin path bypasses kses and does NOT test it).
        $postMeta = new PostMeta($this->makeStubLoader());
        ['postId' => $postId] = $this->seedNonAdminAuthorAndPost();

        $rich = '<h2>Heading</h2><p>Para with <a href="https://example.com">link</a> and <em>emphasis</em>.</p><ul><li>Item</li></ul>';

        $this->saveDecoded($postMeta, $postId, ['body' => $rich]);

        $stored = json_decode($postMeta->load($postId), true);

        $this->assertStringContainsString('<h2>Heading</h2>', $stored['body']);
        $this->assertStringContainsString('<a href="https://example.com">link</a>', $stored['body']);
        $this->assertStringContainsString('<em>emphasis</em>', $stored['body']);
        $this->assertStringContainsString('<li>Item</li>', $stored['body']);
    }

    public function test_non_admin_scalar_json_body_is_rejected_and_existing_value_kept(): void
    {
        // pds-1-review L1: a JSON scalar has no field structure for the sanitizer
        // to descend. For a user without unfiltered_html it must be rejected, not
        // stored verbatim past the sanitizer.
        $postMeta = new PostMeta($this->makeStubLoader());
        ['postId' => $postId] = $this->seedNonAdminAuthorAndPost();

        $this->saveDecoded($postMeta, $postId, ['title' => 'Existing']);
        $before = $postMeta->load($postId);

        $_POST['sekeditor_data_nonce'] = wp_create_nonce('sekeditor_save_data');
        $_POST['sekeditor_data']       = wp_slash(wp_json_encode('<img src=x onerror=alert(7)>'));
        $postMeta->save($postId);

        $this->assertSame($before, $postMeta->load($postId), 'scalar body must not overwrite the stored value');
        $this->assertStringNotContainsString('onerror', $postMeta->load($postId));
    }

    public function test_admin_scalar_json_body_is_still_stored_verbatim(): void
    {
        // The unfiltered_html path is unchanged: a trusted user's body round-trips
        // byte-for-byte whatever its JSON shape (the_content parity).
        $postMeta = new PostMeta($this->makeStubLoader());
        wp_set_current_user($this->adminUserId);

        $scalar = wp_json_encode('<em>admin scalar</em>');
        $_POST['sekeditor_data_nonce'] = wp_create_nonce('sekeditor_save_data');
        $_POST['sekeditor_data']       = wp_slash($scalar);
        $postMeta->save($this->postId);

        $this->assertSame($scalar, $postMeta->load($this->postId));
    }

    public function test_admin_rich_html_round_trips_intact(): void
    {
        // Administrator has unfiltered_html — the gate bypasses sanitization so raw
        // HTML (including a <script>) round-trips byte-for-byte (the_content parity).
        $postMeta = new PostMeta($this->makeStubLoader());
        wp_set_current_user($this->adminUserId);
        $this->assertTrue(current_user_can('unfiltered_html'));

        $raw = ['body' => '<script>console.log("admin")</script><p>Admin HTML</p>'];

        $_POST['sekeditor_data_nonce'] = wp_create_nonce('sekeditor_save_data');
        $_POST['sekeditor_data']       = wp_slash(wp_json_encode($raw)); // WP slashes $_POST; save() wp_unslash()es
        $postMeta->save($this->postId);

        $loaded = $postMeta->load($this->postId);

        // Stored verbatim: the exact serialized string round-trips unchanged.
        $this->assertSame(wp_json_encode($raw), $loaded);
        // And the decoded body is byte-identical to the raw admin HTML (script intact).
        $decoded = json_decode($loaded, true);
        $this->assertSame($raw['body'], $decoded['body']);
    }

    public function test_a1_fallback_neutralizes_when_config_unresolvable(): void
    {
        // A1 exception: no ConfigLoader injected → no field config to drive the
        // field-type-aware descent → the conservative all-leaf fallback must still
        // neutralize scripts (never skip sanitization).
        $postMeta = new PostMeta(); // no loader
        ['postId' => $postId] = $this->seedNonAdminAuthorAndPost();

        $this->saveDecoded($postMeta, $postId, [
            'body' => '<script>alert(5)</script><p>Kept</p>',
            'link' => 'javascript:alert(6)',
        ]);

        $stored = json_decode($postMeta->load($postId), true);

        $this->assertStringNotContainsString('<script', $stored['body'], 'fallback must strip <script>');
        $this->assertStringContainsString('<p>Kept</p>', $stored['body']);
        $this->assertStringNotContainsString('javascript:', $stored['link'], 'fallback must esc_url_raw url-shaped keys');
    }
}
