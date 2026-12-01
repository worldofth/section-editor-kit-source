<?php

namespace SEKEditor\Tests;

use SEKEditor\ClipboardTable;

class ClipboardTableTest extends \WP_UnitTestCase
{
    public function setUp(): void
    {
        parent::setUp();
    }

    public function tearDown(): void
    {
        parent::tearDown();
    }

    public function test_install_creates_clipboard_table(): void
    {
        global $wpdb;

        $table = $wpdb->prefix . 'sekeditor_clipboard';

        ClipboardTable::install();

        // WP_UnitTestCase rewrites CREATE TABLE to CREATE TEMPORARY TABLE for
        // transaction isolation. SHOW TABLES LIKE only lists permanent tables and
        // returns null for temporary tables. DESCRIBE works on both permanent and
        // temporary tables and is a reliable existence check in this environment.
        $columns = $wpdb->get_col("DESCRIBE {$table}");
        $this->assertNotEmpty($columns, "Table {$table} should exist after install()");

        // Verify idempotency: calling install() a second time must not produce a
        // wpdb error (e.g. duplicate-index error from a botched re-run).
        ClipboardTable::install();
        $this->assertEmpty($wpdb->last_error, "Second install() call must not produce a wpdb error");
    }

    public function test_install_creates_table_with_composite_index(): void
    {
        global $wpdb;

        $table = $wpdb->prefix . 'sekeditor_clipboard';

        ClipboardTable::install();

        $indexes = $wpdb->get_results("SHOW INDEX FROM {$table}", ARRAY_A);
        $indexNames = array_column($indexes, 'Key_name');

        $this->assertContains('user_id_created_at', $indexNames);
    }
}
