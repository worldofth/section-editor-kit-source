<?php
/**
 * Classic (plain-PHP) twin of views/blocks/_test-data-dump.blade.php.
 *
 * Emits the `<div class="test-data-dump" data-test-data="{json}">` element the
 * kitchen-sink Layer-3 assertions parse via getAttribute('data-test-data').
 * The escaping mirrors Blade's `{{ }}` (Illuminate's e(): htmlspecialchars
 * with ENT_QUOTES | ENT_SUBSTITUTE, UTF-8, double-encode on), so the attribute
 * is byte-identical to the Blade render and the specs' &quot;/&amp; decode
 * works for both render modes.
 *
 * Included by the classic kitchen-sink twins with `$data` in scope.
 */

if (! defined('ABSPATH')) {
    exit;
}
?>
<div class="test-data-dump" data-test-data="<?= htmlspecialchars((string) json_encode($data), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?>"></div>
