<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

class SectionRenderer
{
    public const ALLOWED_PREFIXES = ['blocks.', 'sections.'];

    private array $loadedRecords = [];

    private static array $overrides = [];

    public static function setOverride(int $postId, array $valuesRecord): void
    {
        self::$overrides[$postId] = $valuesRecord;
    }

    public static function clearOverride(?int $postId = null): void
    {
        if ($postId === null) {
            self::$overrides = [];
        } else {
            unset(self::$overrides[$postId]);
        }
    }

    /**
     * True exactly when a preview override is active — i.e., during full-page
     * (PreviewController::renderFullPage) and popup (renderPopupPage) preview
     * renders, both of which call setOverride() before renderTemplate() and
     * clearOverride() in a finally block. False for fragments (which never call
     * setOverride() — they thread $sekAttr explicitly instead) and for live pages.
     *
     * Pure static predicate so the Blade partial can call it directly
     * (\SEKEditor\SectionRenderer::isPreviewContext()), the same way it already calls
     * isAllowedPath().
     */
    public static function isPreviewContext(): bool
    {
        return !empty(self::$overrides);
    }

    public static function isAllowedPath(string $templatePath): bool
    {
        // Sage-branch traversal parity for the classic branch's
        // resolveTemplateFile() discipline: a prefix match alone is not
        // sufficient — "blocks.../../../wp-config" starts with the allowed
        // "blocks." prefix but must still be rejected before it ever reaches
        // the Sage view() call in SectionRenderService::callView().
        if (self::containsDangerousToken($templatePath)) {
            return false;
        }

        foreach (self::ALLOWED_PREFIXES as $prefix) {
            if (str_starts_with($templatePath, $prefix)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Render-mode discriminator: "is the active theme classic (raw PHP includes)
     * or Sage (Blade view())?"
     *
     * Selected by an explicit theme-registered filter — mirrors the
     * `sekeditor/theme_directory` precedent in the bootstrap (section-editor-kit.php).
     * Deliberately NOT `function_exists('view')` sniffing: that signal is
     * ambiguous when Acorn (and therefore the global `view()` helper) is loaded
     * under a classic theme.
     *
     * Defaults to 'classic': plain PHP includes are what a stock WordPress theme
     * can execute, so a theme that registers no filter renders on the branch it
     * can actually run. Sage/Acorn themes opt in to Blade by returning 'sage'
     * from the filter. Only the literal string 'sage' selects Blade; any other
     * filter return (garbage, empty string, null, 'classic') collapses to
     * 'classic', so a stray filter return can never select the Blade branch on
     * a theme without Blade.
     *
     * Pure static predicate, callable directly as
     * `\SEKEditor\SectionRenderer::renderMode()` from any consumer (SectionRenderService,
     * PreviewController) without dependency injection — the same style as
     * isAllowedPath()/isPreviewContext().
     *
     * @return string 'sage' or 'classic'.
     */
    public static function renderMode(): string
    {
        $mode = apply_filters('sekeditor/render_mode', 'classic');
        return $mode === 'sage' ? 'sage' : 'classic';
    }

    /**
     * Resolve a dotted templatePath (e.g. "blocks.hero") to an absolute `.php`
     * file under the active theme, for the classic (non-Blade) render branch.
     *
     * The classic branch `include`s the resolved file directly — a raw
     * `include` loses Blade's view-finder sandbox, so this resolver re-adds
     * path safety itself. Every one of the five checks below is load-bearing;
     * do not drop or merge any of them. Returns null (never a partial path,
     * never an exception) on ANY rejection, so callers get one unambiguous
     * "not resolvable" signal.
     *
     * Pure and side-effect-free: resolves and validates a path; does not read,
     * include, or render anything.
     *
     * @param string $templatePath Dotted template path (e.g. "blocks.hero").
     * @return string|null Absolute .php file path on success, or null.
     */
    public static function resolveTemplateFile(string $templatePath): ?string
    {
        // 1. Allow-prefix gate. Reuse isAllowedPath() — do not duplicate the
        //    prefix list.
        if (!self::isAllowedPath($templatePath)) {
            return null;
        }

        // 2. Reject dangerous tokens on the raw dotted input, before any
        //    filesystem touch.
        if (self::containsDangerousToken($templatePath)) {
            return null;
        }

        // Dotted-to-slash conversion: replace '.' with '/' and append '.php'.
        // The section templatePath values are single-level (blocks.hero,
        // sections.faq) — no nested-dot handling beyond this is needed.
        $relativePath = str_replace('.', '/', $templatePath) . '.php';

        // Re-check dangerous tokens on the derived relative file path.
        if (self::containsDangerousToken($relativePath)) {
            return null;
        }

        $themeDir = rtrim(apply_filters('sekeditor/theme_directory', get_template_directory()), '/');
        $candidate = $themeDir . '/' . $relativePath;

        // 3. realpath()-under-theme-base assertion. realpath() resolves
        //    symlinks and returns false for a non-existent path — both the
        //    candidate and the base must resolve, and the resolved candidate
        //    must sit strictly inside the resolved base (base + a directory
        //    separator, so "/theme-evil" cannot pass a "/theme" base check).
        $resolvedBase = realpath($themeDir);
        $resolvedCandidate = realpath($candidate);

        if ($resolvedBase === false || $resolvedCandidate === false) {
            return null;
        }

        if (!str_starts_with($resolvedCandidate, $resolvedBase . DIRECTORY_SEPARATOR)) {
            return null;
        }

        // 4. Is-regular-file check (not a directory; realpath() above already
        //    resolved any symlink, so an escaping symlink was caught by step 3).
        if (!is_file($resolvedCandidate)) {
            return null;
        }

        // 5. .php-only extension whitelist (case-insensitive).
        if (strtolower(pathinfo($resolvedCandidate, PATHINFO_EXTENSION)) !== 'php') {
            return null;
        }

        return $resolvedCandidate;
    }

    /**
     * True when $path contains a parent-directory traversal token ('..'), a
     * leading absolute-path slash ('/' or '\'), or a null byte ('\0'). Checked
     * against both the raw dotted templatePath and the derived relative file
     * path in resolveTemplateFile().
     */
    private static function containsDangerousToken(string $path): bool
    {
        return str_contains($path, '..')
            || str_starts_with($path, '/')
            || str_starts_with($path, '\\')
            || str_contains($path, "\0");
    }

    public function getData(int $postId): array
    {
        if (array_key_exists($postId, self::$overrides)) {
            return self::$overrides[$postId];
        }

        return $this->loadValuesRecord($postId);
    }

    private function loadValuesRecord(int $postId): array
    {
        if (array_key_exists($postId, $this->loadedRecords)) {
            return $this->loadedRecords[$postId];
        }

        $meta = get_post_meta($postId, '_sekeditor_data', true);

        if (empty($meta)) {
            return $this->loadedRecords[$postId] = [];
        }

        $decoded = json_decode($meta, true);

        if (!is_array($decoded)) {
            return $this->loadedRecords[$postId] = [];
        }

        return $this->loadedRecords[$postId] = $decoded;
    }

    public function imageTag(string|int|null $attachmentId, string $size = 'full', array $attr = []): string
    {
        if (empty($attachmentId)) {
            return '';
        }

        return wp_get_attachment_image((int) $attachmentId, $size, false, $attr) ?: '';
    }

    public function imageUrl(string|int|null $attachmentId, string $size = 'full'): string
    {
        if (empty($attachmentId)) {
            return '';
        }

        return wp_get_attachment_image_url((int) $attachmentId, $size) ?: '';
    }
}
