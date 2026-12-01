<?php

declare(strict_types=1);

namespace SEKEditor\Core\Contracts;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Describes a custom database table registered with the ExtensionRegistry.
 *
 * Registration is descriptive — it records the table's existence in the
 * registry. The consumer plugin remains responsible for creating the table
 * via dbDelta on its own activation hook; the registry does not perform
 * schema migrations.
 */
interface Table
{
    /**
     * The fully-qualified table name including the WordPress prefix.
     *
     * Implementations should resolve the prefix at construction time from
     * $wpdb->prefix rather than hardcoding 'wp_'.
     *
     * Example: 'wp_sekeditorp_section_usage', 'wp_sekeditorp_global_sections'.
     */
    public function get_name(): string;

    /**
     * The handle the consumer plugin identifies the table by, independent of
     * the WordPress prefix.
     *
     * Example: 'section_usage', 'global_sections', 'clipboard'.
     */
    public function get_handle(): string;
}
