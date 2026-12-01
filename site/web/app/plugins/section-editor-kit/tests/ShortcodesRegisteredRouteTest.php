<?php

namespace SEKEditor\Tests;

use SEKEditor\ClipboardRepository;
use SEKEditor\RestController;

/**
 * Tests for GET /sekeditor/v1/shortcodes/registered (skt-1-3).
 *
 * Exercises the full WordPress REST pipeline — permission_callback evaluation,
 * handler execution, and response shape — via a stub RestController registered
 * in isolation. The route reads only from $GLOBALS['shortcode_tags']; no
 * ClipboardRepository methods are invoked, so the clipboard table does not
 * need to be installed for these tests.
 *
 * Ported alongside the route itself from the premium plugin's
 * ShortcodesRegisteredRouteTest.php (originally wpi-6-2) as part of skt-1-3;
 * the pro copy of both the route and this test class was removed in the same
 * task to avoid a duplicate `register_rest_route` registration on premium
 * installs (both plugins active).
 *
 * Test methods:
 *   - test_rejects_unauthenticated                    — 401 for anonymous requests
 *   - test_rejects_subscriber_role                     — 403 for users lacking edit_posts
 *   - test_returns_registered_shortcodes_for_administrator — 200 + correct body for admins
 *   - test_returns_sorted_shortcodes                   — response tags are sorted ASC
 */
final class ShortcodesRegisteredRouteTest extends \WP_UnitTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Reset WordPress's REST server singleton so this test class can register
        // a stub controller in isolation. The Bootstrap class registers the real
        // controller at plugins_loaded; without this reset, the real controller's
        // responses would shadow the stub's.
        remove_all_actions('rest_api_init');
        $GLOBALS['wp_rest_server'] = null;

        // Register the stub controller with the same constructor signature as
        // production. The shortcodes route reads only from
        // $GLOBALS['shortcode_tags'], so the repository is never invoked.
        $repository      = new ClipboardRepository();
        $stubController  = new RestController($repository);
        add_action('rest_api_init', [$stubController, 'register']);

        do_action('rest_api_init');

        // Register a known test shortcode for happy-path assertions.
        add_shortcode('skt_test_sc', '__return_empty_string');
    }

    protected function tearDown(): void
    {
        // Remove the test shortcode to prevent leak into sibling test classes.
        remove_shortcode('skt_test_sc');

        wp_set_current_user(0);

        parent::tearDown();
    }

    // =========================================================================
    // Auth rejection — unauthenticated (401)
    // =========================================================================

    public function test_rejects_unauthenticated(): void
    {
        wp_set_current_user(0);

        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/shortcodes/registered');
        $response = rest_do_request($request);

        $this->assertSame(401, $response->get_status());
    }

    // =========================================================================
    // Auth rejection — subscriber lacks edit_posts (403)
    // =========================================================================

    public function test_rejects_subscriber_role(): void
    {
        // Subscriber does not have the edit_posts capability — use as the
        // canonical "insufficient role" probe for edit_posts-gated endpoints.
        // An editor is NOT a valid probe here — editors HAVE edit_posts and
        // would pass this gate.
        $subscriberId = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($subscriberId);

        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/shortcodes/registered');
        $response = rest_do_request($request);

        $this->assertSame(403, $response->get_status());
    }

    // =========================================================================
    // Happy path — administrator receives the registered shortcode list (200)
    // =========================================================================

    public function test_returns_registered_shortcodes_for_administrator(): void
    {
        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/shortcodes/registered');
        $response = rest_do_request($request);

        $this->assertSame(200, $response->get_status());

        $body = $response->get_data();
        $this->assertArrayHasKey('shortcodes', $body);
        $this->assertIsArray($body['shortcodes']);

        // The test shortcode registered in setUp must appear in the response.
        $tags = array_column($body['shortcodes'], 'tag');
        $this->assertContains('skt_test_sc', $tags);

        // Every entry must have the canonical shape: { "tag": string }
        foreach ($body['shortcodes'] as $entry) {
            $this->assertArrayHasKey('tag', $entry);
            $this->assertIsString($entry['tag']);
        }
    }

    // =========================================================================
    // Sort discipline — tags in response must be sorted ASC
    // =========================================================================

    public function test_returns_sorted_shortcodes(): void
    {
        // Register two test shortcodes in alphabetically-reversed order to verify
        // that the handler sorts before returning (not relying on insertion order).
        add_shortcode('skt_zzz_last', '__return_empty_string');
        add_shortcode('skt_aaa_first', '__return_empty_string');

        $adminId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($adminId);

        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/shortcodes/registered');
        $response = rest_do_request($request);

        $this->assertSame(200, $response->get_status());

        $tags = array_column($response->get_data()['shortcodes'], 'tag');

        // Verify ascending sort: skt_aaa_first must come before skt_zzz_last.
        $posFirst = array_search('skt_aaa_first', $tags, true);
        $posLast  = array_search('skt_zzz_last', $tags, true);

        $this->assertNotFalse($posFirst, 'skt_aaa_first not found in response');
        $this->assertNotFalse($posLast, 'skt_zzz_last not found in response');
        $this->assertLessThan($posLast, $posFirst, 'Tags must be sorted ASC: skt_aaa_first must appear before skt_zzz_last');

        // The full tags array must equal its own sorted copy.
        $sortedCopy = $tags;
        sort($sortedCopy);
        $this->assertSame($sortedCopy, $tags, 'Response shortcodes must be sorted in ascending alphabetical order');

        // Cleanup extra test shortcodes.
        remove_shortcode('skt_zzz_last');
        remove_shortcode('skt_aaa_first');
    }
}
