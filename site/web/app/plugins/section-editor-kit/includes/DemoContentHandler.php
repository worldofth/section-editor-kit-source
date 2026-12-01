<?php

declare(strict_types=1);

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * The operator surface for `DemoImporter` (skt-7-1): registers the
 * `admin_post_sekeditor_import_demo` / `admin_post_sekeditor_remove_demo` handlers and
 * the `admin_notices` callback that reports the outcome.
 *
 * Mirrors `ConfigFormHandler`'s shape exactly: nonce verification, then a
 * capability check, then delegation to the service (never inline
 * seed/remove logic — that stays in `DemoImporter`), then a redirect back
 * to the admin page carrying a `notice=` status. Unlike `ConfigFormHandler`
 * (which encodes its whole error message in the redirect URL), the payload
 * here can include a `created`/`removed` array, so it is handed off via a
 * short-lived per-user transient rather than a query string.
 *
 * It also owns the first-run demo-sections handlers
 * (`admin_post_sekeditor_install_starter` / `admin_post_sekeditor_remove_starter`), which
 * drive `StarterInstaller` and the importer's starter descriptor with the same
 * nonce, capability, service, redirect shape. Both no-op to an error notice
 * when no `StarterInstaller` was injected.
 */
class DemoContentHandler
{
    private const NOTICE_TRANSIENT_PREFIX = 'sekeditor_demo_notice_';
    private const NOTICE_TRANSIENT_TTL = 60; // seconds — long enough to survive the redirect round-trip.

    private const REDIRECT_PAGE = 'sekeditor-config';

    public function __construct(
        private DemoImporter $demoImporter,
        private ?StarterInstaller $starterInstaller = null
    ) {
    }

    /**
     * Hooked to admin_post_sekeditor_import_demo.
     */
    public function handleImport(): void
    {
        if (
            !isset($_POST['sekeditor_import_demo_nonce'])
            || !wp_verify_nonce(
                sanitize_text_field(wp_unslash($_POST['sekeditor_import_demo_nonce'])),
                'sekeditor_import_demo'
            )
        ) {
            wp_die(esc_html(Strings::get('securityCheckFailed')));
        }

        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDenied')));
        }

        try {
            $result = $this->demoImporter->import();
        } catch (\Throwable $e) {
            $this->redirectWithNotice('demo_import_error', ['message' => $e->getMessage()]);
            return;
        }

        $this->redirectWithNotice('demo_imported', [
            'page_id' => $result['page_id'],
            'created_count' => count($result['created']),
            'already_imported' => $result['already_imported'],
        ]);
    }

    /**
     * Hooked to admin_post_sekeditor_remove_demo.
     *
     * This is the ONLY code path that calls DemoImporter::remove() — it never
     * runs automatically on theme switch, deactivation, or any other hook.
     */
    public function handleRemove(): void
    {
        if (
            !isset($_POST['sekeditor_remove_demo_nonce'])
            || !wp_verify_nonce(
                sanitize_text_field(wp_unslash($_POST['sekeditor_remove_demo_nonce'])),
                'sekeditor_remove_demo'
            )
        ) {
            wp_die(esc_html(Strings::get('securityCheckFailed')));
        }

        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDenied')));
        }

        try {
            $removed = $this->demoImporter->remove();
        } catch (\Throwable $e) {
            $this->redirectWithNotice('demo_remove_error', ['message' => $e->getMessage()]);
            return;
        }

        $removedCount = 0;
        foreach ($removed as $ids) {
            $removedCount += is_array($ids) ? count($ids) : 0;
        }

        $this->redirectWithNotice('demo_removed', ['removed_count' => $removedCount]);
    }

    /**
     * Hooked to admin_post_sekeditor_install_starter (the Confirm button on the
     * sekeditor-starter-install screen).
     *
     * Writes the starter tree into the theme (StarterInstaller), then seeds the
     * starter demo page (DemoImporter with the starter descriptor), then records
     * the page id in the install manifest for display. If the import fails after
     * the theme writes succeeded, both halves are rolled back: the importer
     * removes every starter-marked page/attachment the partial import created,
     * then the installer removes the files, so the theme is never left
     * configured without its demo. Every outcome ends in a redirect: the
     * bootstrap ConfigLoader cannot see the files written in this request.
     */
    public function handleInstallStarter(): void
    {
        if (
            !isset($_POST['sekeditor_install_starter_nonce'])
            || !wp_verify_nonce(
                sanitize_text_field(wp_unslash($_POST['sekeditor_install_starter_nonce'])),
                'sekeditor_install_starter'
            )
        ) {
            wp_die(esc_html(Strings::get('securityCheckFailed')));
        }

        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDenied')));
        }

        if ($this->starterInstaller === null) {
            $this->redirectWithNotice('starter_install_error', ['errors' => ['installer-unavailable']]);
            return;
        }

        $editPagePhp = isset($_POST['sekeditor_starter_edit_page_php'])
            && sanitize_text_field(wp_unslash($_POST['sekeditor_starter_edit_page_php'])) === '1';

        try {
            $result = $this->starterInstaller->install($editPagePhp);
        } catch (\Throwable $e) {
            // An unsafe target path throws before anything is written; any other
            // throwable was already rolled back by install() before it rethrew.
            $this->redirectWithNotice('starter_install_error', ['message' => $e->getMessage()]);
            return;
        }

        if (empty($result['ok'])) {
            $this->redirectWithNotice('starter_install_error', [
                'errors' => array_values(array_map('strval', (array) ($result['errors'] ?? []))),
                'failed' => array_values(array_map('strval', (array) ($result['failed'] ?? []))),
            ]);
            return;
        }

        $starter = DemoDescriptor::starter();
        try {
            $this->demoImporter->import($starter);
            $pageId = $this->demoImporter->pageId($starter);
            if ($pageId <= 0 || !get_post($pageId)) {
                throw new \RuntimeException('no demo page was recorded');
            }
        } catch (\Throwable $e) {
            $this->redirectWithNotice('starter_install_error', [
                'import_failed' => true,
                'message' => $e->getMessage(),
                'failed' => $this->rollBackStarterInstall($starter),
            ]);
            return;
        }

        $this->starterInstaller->recordPageId($pageId);

        $this->redirectWithNotice('starter_installed', [
            'page_id' => $pageId,
            'page_php_edited' => !empty($result['pagePhpEdited']),
        ]);
    }

    /**
     * Hooked to admin_post_sekeditor_remove_starter (the Confirm button on the
     * sekeditor-starter-install screen in remove mode).
     *
     * Reverses the theme writes first (StarterInstaller::uninstall()); on a
     * theme mismatch nothing is removed. The demo page and its image are then
     * removed through the importer (which owns them), even when uninstall()
     * kept edited files. The notice lists any kept files and the page.php
     * restore outcome. With no install record (`not-installed`, reachable only
     * by a hand-crafted POST) the importer still removes any orphaned
     * starter-marked page and image; when that removes nothing either, the
     * notice says nothing was installed instead of reporting a removal.
     */
    public function handleRemoveStarter(): void
    {
        if (
            !isset($_POST['sekeditor_remove_starter_nonce'])
            || !wp_verify_nonce(
                sanitize_text_field(wp_unslash($_POST['sekeditor_remove_starter_nonce'])),
                'sekeditor_remove_starter'
            )
        ) {
            wp_die(esc_html(Strings::get('securityCheckFailed')));
        }

        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDenied')));
        }

        if ($this->starterInstaller === null) {
            $this->redirectWithNotice('starter_remove_error', ['message' => 'installer-unavailable']);
            return;
        }

        $manifest = $this->starterInstaller->manifest();
        $pagePhpRecorded = is_array($manifest['pagePhp'] ?? null);

        try {
            $result = $this->starterInstaller->uninstall();
        } catch (\Throwable $e) {
            $this->redirectWithNotice('starter_remove_error', ['message' => $e->getMessage()]);
            return;
        }

        $errors = (array) ($result['errors'] ?? []);
        if (empty($result['ok']) && in_array('theme-mismatch', $errors, true)) {
            $this->redirectWithNotice('starter_remove_mismatch', ['theme_name' => (string) ($result['themeName'] ?? '')]);
            return;
        }
        if (empty($result['ok']) && in_array('filesystem-init-failed', $errors, true)) {
            // Nothing was deleted from the theme; leave the demo page too, so the
            // install stays whole and a later removal can complete it.
            $this->redirectWithNotice('starter_remove_error', ['message' => 'filesystem-init-failed']);
            return;
        }

        try {
            $removed = $this->demoImporter->remove(DemoDescriptor::starter());
        } catch (\Throwable $e) {
            $this->redirectWithNotice('starter_remove_error', ['message' => $e->getMessage()]);
            return;
        }

        if (empty($result['ok']) && in_array('not-installed', $errors, true) && !$this->removedAnything($removed)) {
            $this->redirectWithNotice('starter_remove_nothing', []);
            return;
        }

        $this->redirectWithNotice('starter_removed', [
            'kept' => array_values(array_map('strval', (array) ($result['kept'] ?? []))),
            'page_php_recorded' => $pagePhpRecorded,
            'page_php_restored' => !empty($result['pagePhpRestored']),
        ]);
    }

    /**
     * True when an importer remove() result lists at least one deleted entity.
     *
     * @param array<string, mixed> $removed
     */
    private function removedAnything(array $removed): bool
    {
        foreach ($removed as $ids) {
            if (is_array($ids) && $ids !== []) {
                return true;
            }
        }
        return false;
    }

    /**
     * Undo a starter install whose demo import failed: the importer's remove()
     * deletes every starter-marked page and attachment the partial import made
     * (scoped by marker value, so the showcase and user content are untouched),
     * then uninstall() removes the theme files. Returns the theme-relative paths
     * still in place when the undo did not finish (empty when it did).
     *
     * @return list<string>
     */
    private function rollBackStarterInstall(DemoDescriptor $starter): array
    {
        $leftovers = [];

        try {
            $this->demoImporter->remove($starter);
        } catch (\Throwable $e) {
            // Keep going: the theme files must still be removed.
            $leftovers[] = $e->getMessage();
        }

        try {
            $undo = $this->starterInstaller?->uninstall() ?? [];
        } catch (\Throwable $e) {
            $leftovers[] = $e->getMessage();
            return $leftovers;
        }

        $remaining = empty($undo['ok']) ? ($undo['errors'] ?? []) : ($undo['kept'] ?? []);
        return array_merge($leftovers, array_values(array_map('strval', (array) $remaining)));
    }

    /**
     * Hooked to admin_notices.
     * Screen-gated to the sections list page (the only page the demo-content
     * panel renders on — see AdminPages::renderDemoContentPanel()), mirroring
     * ConfigFormHandler::renderAdminNotice()'s gating shape.
     */
    public function renderAdminNotice(): void
    {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only screen gate compared against a fixed slug, no state change
        $page = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';
        if ($page !== self::REDIRECT_PAGE) {
            return;
        }

        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only notice selector checked against a fixed whitelist; the payload comes from a per-user transient, not the request
        $notice = isset($_GET['notice']) ? sanitize_text_field(wp_unslash($_GET['notice'])) : '';
        $knownNotices = [
            'demo_imported',
            'demo_removed',
            'demo_import_error',
            'demo_remove_error',
            'starter_installed',
            'starter_install_error',
            'starter_removed',
            'starter_remove_mismatch',
            'starter_remove_nothing',
            'starter_remove_error',
        ];
        if (!in_array($notice, $knownNotices, true)) {
            return;
        }

        $transientKey = self::NOTICE_TRANSIENT_PREFIX . get_current_user_id();
        $payload = get_transient($transientKey);
        delete_transient($transientKey);
        $payload = is_array($payload) ? $payload : [];

        if (str_starts_with($notice, 'starter_')) {
            $this->renderStarterNotice($notice, $payload);
            return;
        }

        if ($notice === 'demo_imported') {
            $this->renderImportedNotice($payload);
        } elseif ($notice === 'demo_removed') {
            $removedCount = (int) ($payload['removed_count'] ?? 0);
            echo '<div class="notice notice-success is-dismissible"><p>'
                . esc_html(Strings::get('demoContentRemoved', $removedCount))
                . '</p></div>';
        } else {
            $message = (string) ($payload['message'] ?? '');
            echo '<div class="notice notice-error is-dismissible"><p>'
                . esc_html(Strings::get('demoContentActionFailed', $message))
                . '</p></div>';
        }
    }

    /**
     * @param array<string,mixed> $payload
     */
    private function renderImportedNotice(array $payload): void
    {
        $alreadyImported = (bool) ($payload['already_imported'] ?? false);
        $pageId = (int) ($payload['page_id'] ?? 0);

        $message = $alreadyImported
            ? Strings::get('demoContentAlreadyImported')
            : Strings::get('demoContentImported', (int) ($payload['created_count'] ?? 0));

        $permalink = false;
        if ($pageId > 0 && get_post($pageId)) {
            $permalink = get_permalink($pageId);
        }

        echo '<div class="notice notice-success is-dismissible"><p>' . esc_html($message);
        if ($permalink !== false) {
            echo ' <a href="' . esc_url($permalink) . '">' . esc_html(Strings::get('demoContentViewPageLabel')) . '</a>';
        }
        echo '</p></div>';
    }

    /**
     * Renders the outcome of the demo-sections install/remove handlers. Every
     * dynamic part (page title, paths, codes, theme name, error text) is
     * composed into the translated sentence and escaped once at the echo.
     *
     * @param array<string,mixed> $payload
     */
    private function renderStarterNotice(string $notice, array $payload): void
    {
        $class = 'notice-error';
        $sentences = [];
        $link = false;

        if ($notice === 'starter_installed') {
            $class = 'notice-success';
            $pageId = (int) ($payload['page_id'] ?? 0);
            $page = $pageId > 0 ? get_post($pageId) : null;
            $sentences[] = Strings::get('starterInstalledNotice', $page ? get_the_title($page) : '');
            if (!empty($payload['page_php_edited'])) {
                $sentences[] = Strings::get('starterPagePhpEditedNotice');
            }
            $link = $page ? get_permalink($page) : false;
        } elseif ($notice === 'starter_install_error') {
            $errors = $this->stringList($payload['errors'] ?? []);
            $failed = $this->stringList($payload['failed'] ?? []);
            $undoIncomplete = in_array('rollback-incomplete', $errors, true)
                || (!empty($payload['import_failed']) && $failed !== []);

            if (!empty($payload['import_failed']) && !$undoIncomplete) {
                $sentences[] = Strings::get('starterImportFailedNotice', (string) ($payload['message'] ?? ''));
            } elseif (isset($payload['message'])) {
                $sentences[] = Strings::get('starterInstallErrorNotice', (string) $payload['message']);
            } elseif ($undoIncomplete) {
                $sentences[] = Strings::get('starterInstallErrorNotice', implode(', ', $errors));
            } else {
                $sentences[] = Strings::get('starterInstallFailedNotice', implode(', ', $errors));
            }
            if ($undoIncomplete) {
                $sentences[] = Strings::get('starterUndoIncompleteNotice', implode(', ', $failed));
            }
        } elseif ($notice === 'starter_removed') {
            $class = 'notice-success';
            $pagePhpRecorded = !empty($payload['page_php_recorded']);
            $pagePhpRestored = !empty($payload['page_php_restored']);
            $kept = $this->stringList($payload['kept'] ?? []);
            if ($pagePhpRecorded && !$pagePhpRestored) {
                // The page.php sentence below accounts for the untouched backup.
                $kept = array_values(array_diff($kept, [StarterInstaller::PAGE_PHP_BACKUP]));
            }

            if ($kept === []) {
                $sentences[] = Strings::get('starterRemovedNotice');
            } else {
                $class = 'notice-warning';
                $sentences[] = Strings::get('starterRemovedPartlyNotice');
                $sentences[] = Strings::get('starterKeptFilesNotice', implode(', ', $kept));
            }
            if ($pagePhpRecorded) {
                $sentences[] = $pagePhpRestored
                    ? Strings::get('starterPagePhpRestoredNotice')
                    : Strings::get('starterPagePhpNotRestoredNotice');
            }
        } elseif ($notice === 'starter_remove_mismatch') {
            $class = 'notice-warning';
            $sentences[] = Strings::get('starterRemoveMismatchNotice', (string) ($payload['theme_name'] ?? ''));
        } elseif ($notice === 'starter_remove_nothing') {
            $class = 'notice-info';
            $sentences[] = Strings::get('starterNothingInstalled');
        } else {
            $sentences[] = Strings::get('starterRemoveFailedNotice', (string) ($payload['message'] ?? ''));
        }

        echo '<div class="notice ' . esc_attr($class) . ' is-dismissible"><p>' . esc_html(implode(' ', $sentences));
        if ($link) {
            echo ' <a href="' . esc_url($link) . '">' . esc_html(Strings::get('starterViewDemoPageLabel')) . '</a>';
        }
        echo '</p></div>';
    }

    /**
     * @return list<string>
     */
    private function stringList(mixed $value): array
    {
        return array_values(array_map('strval', array_filter((array) $value, 'is_scalar')));
    }

    /**
     * @param array<string,mixed> $data
     */
    private function redirectWithNotice(string $status, array $data): void
    {
        set_transient(self::NOTICE_TRANSIENT_PREFIX . get_current_user_id(), $data, self::NOTICE_TRANSIENT_TTL);
        wp_safe_redirect(admin_url('admin.php?page=' . self::REDIRECT_PAGE . '&notice=' . $status));
        $this->terminate();
    }

    /**
     * Terminates the request after a redirect.
     * Extracted to a protected method so tests can override it.
     */
    protected function terminate(): void
    {
        exit;
    }
}
