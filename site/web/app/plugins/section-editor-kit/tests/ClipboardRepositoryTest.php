<?php

namespace SEKEditor\Tests;

use SEKEditor\ClipboardRepository;
use SEKEditor\ClipboardTable;

class ClipboardRepositoryTest extends \WP_UnitTestCase
{
    private ClipboardRepository $repository;
    private int $user_id;

    public function setUp(): void
    {
        parent::setUp();

        // The clipboard table is created on plugin activation.  In the unit-test
        // environment plugin activation does not run, so create it explicitly here.
        ClipboardTable::install();

        $this->repository = new ClipboardRepository();
        $this->user_id    = self::factory()->user->create(['role' => 'administrator']);
        wp_set_current_user($this->user_id);
    }

    public function tearDown(): void
    {
        parent::tearDown();
        global $wpdb;
        // ClipboardRepository::add_for_user uses explicit START TRANSACTION /
        // COMMIT which bypasses WP_UnitTestCase's savepoint-based rollback.
        // The DELETE must run AFTER parent::tearDown() so it executes outside
        // the savepoint — otherwise parent::tearDown() rolls back the savepoint
        // and the DELETE is undone, leaving committed rows in subsequent tests.
        $wpdb->query("DELETE FROM {$wpdb->prefix}sekeditor_clipboard"); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
    }

    // -------------------------------------------------------------------------
    // Required test 1: Round-trip section_data (array in → array out)
    // -------------------------------------------------------------------------

    public function test_add_then_list_round_trips_section_data(): void
    {
        $section_data = [
            'heading' => 'Hello, World!',
            'body'    => 'Some body text with unicode: café, 日本語',
            'nested'  => [
                'key'   => 'value',
                'items' => [1, 2, 3],
            ],
        ];

        $id = $this->repository->add_for_user(
            $this->user_id,
            'hero',
            $section_data
        );

        $this->assertGreaterThan(0, $id);

        $rows = $this->repository->list_for_user($this->user_id);

        $this->assertCount(1, $rows);
        $this->assertSame($id, $rows[0]['id']);
        $this->assertSame($this->user_id, $rows[0]['user_id']);
        $this->assertSame('hero', $rows[0]['section_handle']);
        $this->assertSame($section_data, $rows[0]['section_data']);
        $this->assertNotEmpty($rows[0]['created_at']);
    }

    // -------------------------------------------------------------------------
    // Required test 2: list_for_user returns newest-first
    // -------------------------------------------------------------------------

    public function test_list_returns_newest_first(): void
    {
        global $wpdb;
        $table = $wpdb->prefix . 'sekeditor_clipboard';

        // Insert three rows with explicit created_at timestamps to guarantee order.
        $wpdb->insert(
            $table,
            [
                'user_id'        => $this->user_id,
                'section_handle' => 'alpha',
                'section_data'   => wp_slash(wp_json_encode(['order' => 1])),
                'created_at'     => '2024-01-01 10:00:00',
            ],
            ['%d', '%s', '%s', '%s']
        );
        $id_oldest = (int) $wpdb->insert_id;

        $wpdb->insert(
            $table,
            [
                'user_id'        => $this->user_id,
                'section_handle' => 'beta',
                'section_data'   => wp_slash(wp_json_encode(['order' => 2])),
                'created_at'     => '2024-01-02 10:00:00',
            ],
            ['%d', '%s', '%s', '%s']
        );
        $id_middle = (int) $wpdb->insert_id;

        $wpdb->insert(
            $table,
            [
                'user_id'        => $this->user_id,
                'section_handle' => 'gamma',
                'section_data'   => wp_slash(wp_json_encode(['order' => 3])),
                'created_at'     => '2024-01-03 10:00:00',
            ],
            ['%d', '%s', '%s', '%s']
        );
        $id_newest = (int) $wpdb->insert_id;

        $rows = $this->repository->list_for_user($this->user_id);

        $this->assertCount(3, $rows);
        // Newest first.
        $this->assertSame($id_newest, $rows[0]['id']);
        $this->assertSame('gamma', $rows[0]['section_handle']);
        $this->assertSame($id_middle, $rows[1]['id']);
        $this->assertSame('beta', $rows[1]['section_handle']);
        $this->assertSame($id_oldest, $rows[2]['id']);
        $this->assertSame('alpha', $rows[2]['section_handle']);
    }

    // -------------------------------------------------------------------------
    // Required test 3: FIFO eviction at the 49→50→51 boundary
    // -------------------------------------------------------------------------

    public function test_fifo_eviction_at_50_boundary(): void
    {
        global $wpdb;
        $table = $wpdb->prefix . 'sekeditor_clipboard';

        // Insert 50 rows. Track the id of the very first (oldest) insert.
        $first_id = null;
        for ($i = 1; $i <= 50; $i++) {
            $id = $this->repository->add_for_user(
                $this->user_id,
                'section-type',
                ['index' => $i]
            );
            if ($i === 1) {
                $first_id = $id;
            }
        }

        // Count must be exactly 50 after 50 inserts — no premature eviction.
        $count = (int) $wpdb->get_var(
            $wpdb->prepare(
                "SELECT COUNT(*) FROM {$table} WHERE user_id = %d",
                $this->user_id
            )
        );
        $this->assertSame(50, $count, 'Should have exactly 50 rows after 50 inserts');

        // The first row must still exist at this point.
        $still_there = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT id FROM {$table} WHERE id = %d AND user_id = %d",
                $first_id,
                $this->user_id
            )
        );
        $this->assertNotNull(
            $still_there,
            'First row should still exist before the 51st insert triggers eviction'
        );

        // 51st insert triggers FIFO eviction.
        $this->repository->add_for_user(
            $this->user_id,
            'section-type',
            ['index' => 51]
        );

        // Count must still be 50 — eviction occurred.
        $count_after = (int) $wpdb->get_var(
            $wpdb->prepare(
                "SELECT COUNT(*) FROM {$table} WHERE user_id = %d",
                $this->user_id
            )
        );
        $this->assertSame(50, $count_after, 'Count must remain 50 after eviction');

        // The OLDEST row (first_id) must have been evicted, not just "some" row.
        $evicted = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT id FROM {$table} WHERE id = %d AND user_id = %d",
                $first_id,
                $this->user_id
            )
        );
        $this->assertNull(
            $evicted,
            'The oldest row must be the one evicted (FIFO), not a random row'
        );
    }

    // -------------------------------------------------------------------------
    // Required test 4: delete own row succeeds
    // -------------------------------------------------------------------------

    public function test_delete_own_row_succeeds(): void
    {
        global $wpdb;
        $table = $wpdb->prefix . 'sekeditor_clipboard';

        $id = $this->repository->add_for_user(
            $this->user_id,
            'card',
            ['title' => 'Delete me']
        );

        $result = $this->repository->delete($id, $this->user_id);

        $this->assertTrue($result, 'delete() should return true when the row is owned by the user');

        // Confirm the row is gone from the database.
        $found = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT id FROM {$table} WHERE id = %d",
                $id
            )
        );
        $this->assertNull($found, 'Row must be absent from the database after deletion');
    }

    // -------------------------------------------------------------------------
    // Required test 5: delete another user's row returns false
    // -------------------------------------------------------------------------

    public function test_delete_other_users_row_returns_false(): void
    {
        global $wpdb;
        $table = $wpdb->prefix . 'sekeditor_clipboard';

        // Create a second user and insert a row owned by them.
        $other_user_id = self::factory()->user->create(['role' => 'editor']);

        $id = $this->repository->add_for_user(
            $other_user_id,
            'banner',
            ['text' => 'Other user row']
        );

        // Current user tries to delete the other user's row.
        $result = $this->repository->delete($id, $this->user_id);

        $this->assertFalse($result, 'delete() must return false when row belongs to a different user');

        // Row must still be present in the database.
        $found = $wpdb->get_var(
            $wpdb->prepare(
                "SELECT id FROM {$table} WHERE id = %d AND user_id = %d",
                $id,
                $other_user_id
            )
        );
        $this->assertNotNull($found, 'Row must remain in the database when delete is refused');
    }

    // -------------------------------------------------------------------------
    // Required test 6: delete non-existent row returns false
    // -------------------------------------------------------------------------

    public function test_delete_nonexistent_row_returns_false(): void
    {
        // Use an id that cannot exist — PHP_INT_MAX is safely out of range
        // for any real auto-increment value in these tests.
        $result = $this->repository->delete(PHP_INT_MAX, $this->user_id);

        $this->assertFalse(
            $result,
            'delete() must return false (not throw) when the row does not exist'
        );
    }

    // -------------------------------------------------------------------------
    // Additional test: list_for_user returns empty array when no rows exist
    // -------------------------------------------------------------------------

    public function test_list_returns_empty_array_for_new_user(): void
    {
        $new_user_id = self::factory()->user->create(['role' => 'subscriber']);

        $rows = $this->repository->list_for_user($new_user_id);

        $this->assertIsArray($rows);
        $this->assertEmpty($rows);
    }

    // -------------------------------------------------------------------------
    // Additional test: per-user isolation — user A's rows not visible to user B
    // -------------------------------------------------------------------------

    public function test_list_scopes_to_requesting_user(): void
    {
        $other_user_id = self::factory()->user->create(['role' => 'editor']);

        $this->repository->add_for_user(
            $this->user_id,
            'hero',
            ['owner' => 'user_a']
        );

        $this->repository->add_for_user(
            $other_user_id,
            'footer',
            ['owner' => 'user_b']
        );

        $rows_a = $this->repository->list_for_user($this->user_id);
        $rows_b = $this->repository->list_for_user($other_user_id);

        $this->assertCount(1, $rows_a);
        $this->assertSame('hero', $rows_a[0]['section_handle']);

        $this->assertCount(1, $rows_b);
        $this->assertSame('footer', $rows_b[0]['section_handle']);
    }

    // -------------------------------------------------------------------------
    // Additional test: add_for_user returns distinct ids on successive calls
    // -------------------------------------------------------------------------

    public function test_successive_inserts_produce_distinct_ids(): void
    {
        $id1 = $this->repository->add_for_user($this->user_id, 'type-a', ['n' => 1]);
        $id2 = $this->repository->add_for_user($this->user_id, 'type-b', ['n' => 2]);
        $id3 = $this->repository->add_for_user($this->user_id, 'type-c', ['n' => 3]);

        $this->assertGreaterThan(0, $id1);
        $this->assertGreaterThan(0, $id2);
        $this->assertGreaterThan(0, $id3);
        $this->assertNotSame($id1, $id2);
        $this->assertNotSame($id2, $id3);
        $this->assertNotSame($id1, $id3);
    }

    // -------------------------------------------------------------------------
    // Bound test (rsh-3-1): list_for_user() is capped at
    // ClipboardRepository::LIST_LIMIT (100) rows, honouring the newest-first
    // ORDER BY. add_for_user()'s own FIFO eviction already keeps a well-behaved
    // caller at <= MAX_ENTRIES_PER_USER (50) rows, so rows are seeded directly
    // via $wpdb (bypassing add_for_user's FIFO eviction) to exercise the LIMIT
    // as a defense-in-depth bound independent of the eviction invariant.
    // -------------------------------------------------------------------------

    public function test_list_for_user_is_bounded_by_list_limit(): void
    {
        global $wpdb;
        $table = $wpdb->prefix . 'sekeditor_clipboard';

        // Seed 101 rows (> LIST_LIMIT of 100) with distinct, increasing
        // created_at timestamps so newest-first ordering is unambiguous.
        $seedCount = 101;
        $newestId  = null;
        for ($i = 0; $i < $seedCount; $i++) {
            $wpdb->insert(
                $table,
                [
                    'user_id'        => $this->user_id,
                    'section_handle' => 'bound-seed',
                    'section_data'   => wp_slash(wp_json_encode(['index' => $i])),
                    'created_at'     => sprintf('2024-01-01 00:%02d:%02d', intdiv($i, 60), $i % 60),
                ],
                ['%d', '%s', '%s', '%s']
            );
            $newestId = (int) $wpdb->insert_id;
        }

        $rows = $this->repository->list_for_user($this->user_id);

        $this->assertCount(100, $rows, 'list_for_user() must be bounded to LIST_LIMIT (100) rows even when more rows exist');
        $this->assertSame($newestId, $rows[0]['id'], 'The bounded result must still return the newest rows first (ORDER BY honoured)');
    }
}
