<?php

namespace SEKEditor\Tests;

use SEKEditor\ClipboardRepository;
use SEKEditor\ClipboardTable;
use SEKEditor\RestController;

/**
 * Tests for SEKEditor\RestController — exercises all three clipboard REST endpoints
 * (GET /sekeditor/v1/clipboard, POST /sekeditor/v1/clipboard, DELETE /sekeditor/v1/clipboard/{id})
 * via rest_get_server()->dispatch(), which exercises the full WordPress REST
 * pipeline including permission_callback evaluation and args validation.
 */
class RestControllerTest extends \WP_UnitTestCase
{
    private ClipboardRepository $repository;
    private RestController $controller;
    private int $userId;

    public function setUp(): void
    {
        parent::setUp();

        // The clipboard table is created on plugin activation.  In the unit-test
        // environment plugin activation does not run, so create it explicitly here.
        ClipboardTable::install();

        $this->repository = new ClipboardRepository();
        $this->controller = new RestController($this->repository);

        // Register routes via the rest_api_init hook to satisfy WordPress 5.1+
        // which issues _doing_it_wrong for any register_rest_route call made
        // outside that action. WP_UnitTestCase treats unexpected _doing_it_wrong
        // notices as test failures.
        add_action('rest_api_init', [$this->controller, 'register']);
        do_action('rest_api_init');

        // Create an administrator user and set them as the current user.
        $this->userId = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($this->userId);
    }

    public function tearDown(): void
    {
        parent::tearDown();
        wp_set_current_user(0);
        global $wpdb;
        // ClipboardRepository::add_for_user uses explicit START TRANSACTION /
        // COMMIT, which commits outside WP_UnitTestCase's savepoint-based
        // per-test rollback. The DELETE must run AFTER parent::tearDown() so it
        // executes outside the savepoint — otherwise parent::tearDown() rolls
        // back the savepoint and the DELETE itself is undone, leaving committed
        // rows in subsequent tests. Do NOT modify the repository — this
        // cleanup lives only in the test class.
        $wpdb->query("DELETE FROM {$wpdb->prefix}sekeditor_clipboard"); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
    }

    // -------------------------------------------------------------------------
    // Required test 1: GET returns empty array for a new user
    // -------------------------------------------------------------------------

    public function test_get_returns_empty_array_for_new_user(): void
    {
        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/clipboard');
        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(200, $response->get_status());
        $body = $response->get_data();
        $this->assertIsArray($body);
        $this->assertEmpty($body);
    }

    // -------------------------------------------------------------------------
    // Required test 2: GET returns entries ordered newest-first
    // -------------------------------------------------------------------------

    public function test_get_returns_users_entries_newest_first(): void
    {
        $this->repository->add_for_user($this->userId, 'hero', ['title' => 'First']);
        $this->repository->add_for_user($this->userId, 'cta', ['button' => 'Click']);

        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/clipboard');
        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(200, $response->get_status());
        $body = $response->get_data();
        $this->assertCount(2, $body);
        // Newest insert is 'cta'; it must appear first.
        $this->assertEquals('cta', $body[0]['section_handle']);
        $this->assertEquals('hero', $body[1]['section_handle']);
    }

    // -------------------------------------------------------------------------
    // Required test 3: GET does not return another user's entries
    // -------------------------------------------------------------------------

    public function test_get_does_not_return_other_users_entries(): void
    {
        $otherUserId = self::factory()->user->create(['role' => 'editor']);
        $this->repository->add_for_user($otherUserId, 'footer', ['text' => 'Other user row']);
        $this->repository->add_for_user($this->userId, 'banner', ['text' => 'My row']);

        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/clipboard');
        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(200, $response->get_status());
        $body = $response->get_data();
        $this->assertCount(1, $body);
        $this->assertEquals('banner', $body[0]['section_handle']);
    }

    // -------------------------------------------------------------------------
    // Required test 4: GET anonymous returns 401 or 403
    // -------------------------------------------------------------------------

    public function test_get_anonymous_returns_401_or_403(): void
    {
        wp_set_current_user(0);

        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/clipboard');
        $response = rest_get_server()->dispatch($request);

        $status = $response->get_status();
        $this->assertContains($status, [401, 403], 'Anonymous GET must be rejected with 401 or 403');
    }

    // -------------------------------------------------------------------------
    // Required test 5: POST inserts and returns the new row
    // -------------------------------------------------------------------------

    public function test_post_inserts_and_returns_new_row(): void
    {
        $request = new \WP_REST_Request('POST', '/sekeditor/v1/clipboard');
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode([
            'section_handle' => 'card',
            'section_data'   => ['title' => 'Hello', 'body' => 'World'],
        ]));

        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(201, $response->get_status());
        $body = $response->get_data();
        $this->assertIsArray($body);
        $this->assertArrayHasKey('id', $body);
        $this->assertGreaterThan(0, $body['id']);
        $this->assertArrayHasKey('section_handle', $body);
        $this->assertEquals('card', $body['section_handle']);
        $this->assertArrayHasKey('section_data', $body);
        $this->assertEquals(['title' => 'Hello', 'body' => 'World'], $body['section_data']);
        $this->assertArrayHasKey('user_id', $body);
        $this->assertEquals($this->userId, $body['user_id']);
        $this->assertArrayHasKey('created_at', $body);
    }

    // -------------------------------------------------------------------------
    // Required test 6: POST missing section_handle returns 400
    // -------------------------------------------------------------------------

    public function test_post_missing_section_handle_returns_400(): void
    {
        $request = new \WP_REST_Request('POST', '/sekeditor/v1/clipboard');
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode([
            'section_data' => ['title' => 'No handle'],
        ]));

        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(400, $response->get_status());
    }

    // -------------------------------------------------------------------------
    // pds-4-review L2: section_handle's maxLength 64 (ClipboardTable VARCHAR(64))
    // is enforced at the route, so 65 characters is a 400 and 64 is accepted.
    // -------------------------------------------------------------------------

    public function test_post_section_handle_over_64_characters_returns_400_invalid_param(): void
    {
        $request = new \WP_REST_Request('POST', '/sekeditor/v1/clipboard');
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode([
            'section_handle' => str_repeat('a', 65),
            'section_data'   => ['title' => 'Too long'],
        ]));

        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(400, $response->get_status());
        $this->assertSame('rest_invalid_param', $response->get_data()['code']);
        $this->assertArrayHasKey('section_handle', $response->get_data()['data']['params']);
    }

    public function test_post_section_handle_of_64_characters_is_accepted(): void
    {
        $handle  = str_repeat('a', 64);
        $request = new \WP_REST_Request('POST', '/sekeditor/v1/clipboard');
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode([
            'section_handle' => $handle,
            'section_data'   => ['title' => 'Exactly 64'],
        ]));

        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(201, $response->get_status());
        $this->assertSame($handle, $response->get_data()['section_handle']);
    }

    // -------------------------------------------------------------------------
    // Required test 7: POST with section_data as a string returns 400
    // -------------------------------------------------------------------------

    public function test_post_invalid_section_data_returns_400(): void
    {
        $request = new \WP_REST_Request('POST', '/sekeditor/v1/clipboard');
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode([
            'section_handle' => 'hero',
            'section_data'   => 'not-an-object',
        ]));

        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(400, $response->get_status());
    }

    // -------------------------------------------------------------------------
    // Required test 8: POST from subscriber (no edit_posts cap) returns 403
    // -------------------------------------------------------------------------

    public function test_post_subscriber_returns_403(): void
    {
        $subscriberId = self::factory()->user->create(['role' => 'subscriber']);
        wp_set_current_user($subscriberId);

        $request = new \WP_REST_Request('POST', '/sekeditor/v1/clipboard');
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode([
            'section_handle' => 'hero',
            'section_data'   => ['title' => 'Hello'],
        ]));

        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(403, $response->get_status());
    }

    // -------------------------------------------------------------------------
    // Required test 9: POST at 50 evicts oldest silently, count remains 50
    // -------------------------------------------------------------------------

    public function test_post_at_50_evicts_oldest_silently(): void
    {
        // Insert 50 rows directly via repository; track the first row's id.
        $firstId = null;
        for ($i = 1; $i <= 50; $i++) {
            $id = $this->repository->add_for_user($this->userId, 'type', ['index' => $i]);
            if ($i === 1) {
                $firstId = $id;
            }
        }

        // 51st row via REST endpoint.
        $request = new \WP_REST_Request('POST', '/sekeditor/v1/clipboard');
        $request->set_header('Content-Type', 'application/json');
        $request->set_body(wp_json_encode([
            'section_handle' => 'type',
            'section_data'   => ['index' => 51],
        ]));

        $response = rest_get_server()->dispatch($request);
        $this->assertEquals(201, $response->get_status());

        // GET should return exactly 50 rows.
        $getRequest  = new \WP_REST_Request('GET', '/sekeditor/v1/clipboard');
        $getResponse = rest_get_server()->dispatch($getRequest);
        $rows        = $getResponse->get_data();
        $this->assertCount(50, $rows, 'Count must remain 50 after eviction');

        // The oldest row (first id) must have been evicted.
        $ids = array_column($rows, 'id');
        $this->assertNotContains($firstId, $ids, 'Oldest row must have been evicted (FIFO)');
    }

    // -------------------------------------------------------------------------
    // Required test 10: DELETE own row returns 204, GET shows no row
    // -------------------------------------------------------------------------

    public function test_delete_own_row_returns_204_or_200(): void
    {
        $id = $this->repository->add_for_user($this->userId, 'card', ['title' => 'Delete me']);

        $request  = new \WP_REST_Request('DELETE', '/sekeditor/v1/clipboard/' . $id);
        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(204, $response->get_status());

        // Confirm the row is gone via GET.
        $getRequest  = new \WP_REST_Request('GET', '/sekeditor/v1/clipboard');
        $getResponse = rest_get_server()->dispatch($getRequest);
        $rows        = $getResponse->get_data();
        $ids         = array_column($rows, 'id');
        $this->assertNotContains($id, $ids, 'Deleted row must not appear in GET response');
    }

    // -------------------------------------------------------------------------
    // Required test 11: DELETE another user's row returns 404; row remains
    // -------------------------------------------------------------------------

    public function test_delete_other_users_row_returns_404(): void
    {
        $otherUserId = self::factory()->user->create(['role' => 'editor']);
        $otherId     = $this->repository->add_for_user($otherUserId, 'banner', ['text' => 'Other row']);

        $request  = new \WP_REST_Request('DELETE', '/sekeditor/v1/clipboard/' . $otherId);
        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(404, $response->get_status());

        // Confirm the other user's row still exists.
        $rows = $this->repository->list_for_user($otherUserId);
        $ids  = array_column($rows, 'id');
        $this->assertContains($otherId, $ids, 'Other user\'s row must remain after a rejected DELETE');
    }

    // -------------------------------------------------------------------------
    // Required test 12: DELETE non-existent id returns 404, no exception
    // -------------------------------------------------------------------------

    public function test_delete_nonexistent_returns_404(): void
    {
        $request  = new \WP_REST_Request('DELETE', '/sekeditor/v1/clipboard/99999');
        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(404, $response->get_status());
    }

    // -------------------------------------------------------------------------
    // Additional test: DELETE returns correct WP_Error code
    // -------------------------------------------------------------------------

    public function test_delete_nonexistent_returns_correct_error_code(): void
    {
        $request  = new \WP_REST_Request('DELETE', '/sekeditor/v1/clipboard/99999');
        $response = rest_get_server()->dispatch($request);

        $this->assertEquals(404, $response->get_status());
        $body = $response->get_data();
        $this->assertArrayHasKey('code', $body);
        $this->assertEquals('rest_clipboard_not_found', $body['code']);
    }

    // -------------------------------------------------------------------------
    // Additional test: GET returns rows with section_data as array (not string)
    // -------------------------------------------------------------------------

    public function test_get_returns_section_data_as_array(): void
    {
        $data = ['heading' => 'Test', 'items' => [1, 2, 3]];
        $this->repository->add_for_user($this->userId, 'hero', $data);

        $request  = new \WP_REST_Request('GET', '/sekeditor/v1/clipboard');
        $response = rest_get_server()->dispatch($request);

        $body = $response->get_data();
        $this->assertCount(1, $body);
        $this->assertIsArray($body[0]['section_data']);
        $this->assertEquals($data, $body[0]['section_data']);
    }
}
