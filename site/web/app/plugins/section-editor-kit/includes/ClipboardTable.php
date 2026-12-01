<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Manages the wp_sekeditor_clipboard database table.
 *
 * The table is created (or updated additively) via dbDelta on plugin activation.
 *
 * IMPORTANT — dbDelta column-removal limitation:
 * dbDelta is additive-only. It will add new columns or indexes to an existing
 * table, but it will NOT drop columns or indexes that have been removed from the
 * SQL definition. If a future schema change removes a column or index, you must
 * write an explicit `ALTER TABLE ... DROP COLUMN` migration in addition to
 * updating the SQL here. Relying solely on dbDelta for removals will silently
 * leave orphaned columns in production tables.
 */
class ClipboardTable
{
    /**
     * Creates or updates the wp_sekeditor_clipboard table using dbDelta.
     *
     * Safe to call repeatedly: dbDelta is idempotent on additive schema runs.
     * See the class-level docblock for the column-removal caveat.
     */
    public static function install(): void
    {
        global $wpdb;

        $table = $wpdb->prefix . 'sekeditor_clipboard';
        $charset_collate = $wpdb->get_charset_collate();

        $sql = "CREATE TABLE {$table} (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  section_handle VARCHAR(64) NOT NULL,
  section_data LONGTEXT NOT NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY  (id),
  KEY user_id_created_at (user_id, created_at)
) {$charset_collate};";

        require_once ABSPATH . 'wp-admin/includes/upgrade.php';

        dbDelta($sql);
    }
}
