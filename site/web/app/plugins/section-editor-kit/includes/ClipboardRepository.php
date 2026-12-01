<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Data-access repository for the wp_sekeditor_clipboard table.
 *
 * This is the only $wpdb-direct repository in the free plugin. Every
 * dynamic-value query uses $wpdb->prepare with %d / %s placeholders, and the
 * table name goes through the %i identifier placeholder (WordPress 6.2+).
 * The FIFO eviction sequence (COUNT → optional DELETE → INSERT) runs
 * inside a transaction to prevent concurrent inserts from bypassing
 * the per-user cap of MAX_ENTRIES_PER_USER.
 *
 * No hooks are registered here. The repository is pure data access:
 * instantiate and call. The REST controller (pa-4-3) owns capability
 * checks and HTTP response shaping.
 */
class ClipboardRepository
{
    /**
     * Maximum clipboard entries stored per user. When a new entry would
     * exceed this cap, the oldest entry for that user is evicted (FIFO).
     */
    private const MAX_ENTRIES_PER_USER = 50;

    /**
     * Hard cap on the number of rows list_for_user() returns in a single query
     * (rsh-3-1, Phase 3 "Input bounding & resource limits"). add_for_user()'s
     * FIFO eviction already keeps a well-behaved user at <= MAX_ENTRIES_PER_USER
     * (50) rows, but the LIMIT here is defense-in-depth against that invariant
     * being bypassed (a race between concurrent inserts, direct DB manipulation,
     * or a future change to the eviction logic) rather than a bound expected to
     * bind under normal operation — 100 is 2x MAX_ENTRIES_PER_USER, generous
     * slack above the FIFO cap while still bounding a runaway result set.
     */
    private const LIST_LIMIT = 100;

    /**
     * Returns all clipboard entries for the given user, ordered newest-first.
     *
     * The section_data column is decoded from JSON back to a PHP array.
     * Rows whose section_data cannot be decoded are included with
     * section_data set to null so the UI can mark them as broken rather
     * than silently omitting them.
     *
     * Bounded to LIST_LIMIT rows (rsh-3-1) — see the constant's docblock.
     *
     * @param int $user_id  WordPress user ID whose entries to retrieve.
     * @return array<int, array{
     *     id: int,
     *     user_id: int,
     *     section_handle: string,
     *     section_data: array|null,
     *     created_at: string
     * }>  Ordered newest-first by created_at, oldest entries last, capped at LIST_LIMIT rows.
     */
    public function list_for_user(int $user_id): array
    {
        global $wpdb;

        $table = $wpdb->prefix . 'sekeditor_clipboard';

        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- plugin-owned custom table with no core API; per-user clipboard rows change on every copy/paste, so reads are not cached
        $rows = $wpdb->get_results(
            $wpdb->prepare(
                "SELECT id, user_id, section_handle, section_data, created_at
                 FROM %i
                 WHERE user_id = %d
                 ORDER BY created_at DESC, id DESC
                 LIMIT %d",
                $table,
                $user_id,
                self::LIST_LIMIT
            ),
            ARRAY_A
        );

        if (!is_array($rows)) {
            return [];
        }

        foreach ($rows as &$row) {
            $row['id']      = (int) $row['id'];
            $row['user_id'] = (int) $row['user_id'];

            $decoded = json_decode(wp_unslash($row['section_data']), true);
            if (!is_array($decoded)) {
                // Corrupt row: include with null so the UI can flag it.
                $row['section_data'] = null;
            } else {
                $row['section_data'] = $decoded;
            }
        }
        unset($row);

        return $rows;
    }

    /**
     * Inserts a new clipboard entry for the given user.
     *
     * If the user already has MAX_ENTRIES_PER_USER entries, the oldest
     * entry is deleted before the new row is inserted (FIFO eviction).
     * The entire COUNT → optional DELETE → INSERT sequence runs inside
     * a START TRANSACTION / COMMIT block. ROLLBACK is issued on any
     * error path; errors are surfaced as RuntimeException rather than
     * swallowed.
     *
     * @param int    $user_id       WordPress user ID who owns this entry.
     * @param string $section_handle  YAML handle identifying the section type.
     * @param array  $section_data  Decoded section value (PHP array, not JSON
     *                              string). The repository handles json_encode
     *                              and wp_slash before persisting.
     * @return int  The auto-incremented id of the newly inserted row.
     * @throws \RuntimeException  If JSON encoding fails or the INSERT fails.
     */
    public function add_for_user(int $user_id, string $section_handle, array $section_data): int
    {
        global $wpdb;

        $table = $wpdb->prefix . 'sekeditor_clipboard';

        $encoded = wp_json_encode($section_data);
        if ($encoded === false) {
            throw new \RuntimeException('Failed to encode section_data as JSON');
        }
        $slashed = wp_slash($encoded);

        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- static transaction-control statement around the FIFO COUNT/DELETE/INSERT; takes no input and returns no data
        $wpdb->query('START TRANSACTION');

        // Step 1: Count current entries for this user.
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- plugin-owned custom table with no core API; per-user clipboard rows change on every copy/paste, so reads are not cached
        $count = (int) $wpdb->get_var(
            $wpdb->prepare(
                "SELECT COUNT(*) FROM %i WHERE user_id = %d",
                $table,
                $user_id
            )
        );

        // Step 2: FIFO eviction — remove the oldest row if at cap.
        if ($count >= self::MAX_ENTRIES_PER_USER) {
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- plugin-owned custom table with no core API; per-user clipboard rows change on every copy/paste, so reads are not cached
            $oldest_id = (int) $wpdb->get_var(
                $wpdb->prepare(
                    "SELECT id FROM %i WHERE user_id = %d ORDER BY created_at ASC, id ASC LIMIT 1",
                    $table,
                    $user_id
                )
            );

            if ($oldest_id > 0) {
                // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- plugin-owned custom table with no core API; a prepared write, and nothing caches these rows
                $deleted = $wpdb->query(
                    $wpdb->prepare(
                        "DELETE FROM %i WHERE id = %d AND user_id = %d",
                        $table,
                        $oldest_id,
                        $user_id
                    )
                );

                if ($deleted === false) {
                    // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- static transaction-control statement around the FIFO COUNT/DELETE/INSERT; takes no input and returns no data
                    $wpdb->query('ROLLBACK');
                    throw new \RuntimeException(
                        'FIFO eviction DELETE failed: ' . esc_html($wpdb->last_error)
                    );
                }
            }
        }

        // Step 3: Insert the new row.
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery -- plugin-owned custom table with no core API; $wpdb->insert() escapes every value via the format array
        $inserted = $wpdb->insert(
            $table,
            [
                'user_id'        => $user_id,
                'section_handle' => $section_handle,
                'section_data'   => $slashed,
                'created_at'     => current_time('mysql', true),
            ],
            ['%d', '%s', '%s', '%s']
        );

        if ($inserted === false) {
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- static transaction-control statement around the FIFO COUNT/DELETE/INSERT; takes no input and returns no data
            $wpdb->query('ROLLBACK');
            throw new \RuntimeException(
                'Clipboard INSERT failed: ' . esc_html($wpdb->last_error)
            );
        }

        $new_id = (int) $wpdb->insert_id;

        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- static transaction-control statement around the FIFO COUNT/DELETE/INSERT; takes no input and returns no data
        $wpdb->query('COMMIT');

        return $new_id;
    }

    /**
     * Deletes a clipboard entry only if it is owned by the given user.
     *
     * Per-user scoping is enforced at the SQL WHERE clause level:
     * WHERE id = %d AND user_id = %d. If the row exists but belongs to a
     * different user, the clause matches zero rows and false is returned —
     * there is no separate authorization layer. false is also returned when
     * the row simply does not exist.
     *
     * @param int $id       Row id to delete.
     * @param int $user_id  WordPress user ID asserting ownership.
     * @return bool  true if the row was deleted, false otherwise.
     * @throws \RuntimeException  If the DELETE query fails with a SQL error.
     */
    public function delete(int $id, int $user_id): bool
    {
        global $wpdb;

        $table = $wpdb->prefix . 'sekeditor_clipboard';

        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- plugin-owned custom table with no core API; a prepared write, and nothing caches these rows
        $rows_affected = $wpdb->query(
            $wpdb->prepare(
                "DELETE FROM %i WHERE id = %d AND user_id = %d",
                $table,
                $id,
                $user_id
            )
        );

        if ($rows_affected === false) {
            throw new \RuntimeException(
                'Clipboard DELETE failed: ' . esc_html($wpdb->last_error)
            );
        }

        return $rows_affected === 1;
    }
}
