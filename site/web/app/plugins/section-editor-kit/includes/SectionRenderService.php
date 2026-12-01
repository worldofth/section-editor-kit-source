<?php

declare(strict_types=1);

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Service for rendering section instances to concatenated section-body HTML.
 *
 * This service is the single source of truth for the section render primitive.
 * It exposes three entry points:
 *
 *   1. renderSection(string $templatePath, array $values, string $sekAttr = ''): string
 *      — the per-section unit primitive that calls
 *      view($templatePath, ['data' => $values, 'sekAttr' => $sekAttr])->render().
 *      Used by PreviewController via renderFragmentView(), which supplies the
 *      populated $sekAttr marker (fragments are inherently preview context). The
 *      path-allowance gate is at the controller layer for the fragments mode; for
 *      the render() walker it is applied internally via renderSectionInstance(),
 *      which always threads $sekAttr = '' (must stay id-free for its REST/Yoast
 *      consumer).
 *
 *   2. render(int $postId, array $valuesRecord): string — the higher-level entry
 *      point that walks the post's resolved config tree via recursive descent,
 *      driven by field-type discriminators, and returns concatenated section-body
 *      HTML (no theme wrap, no <html> envelope). Used by the POST
 *      /sekeditor/v1/render-content/{postId} REST route (wpi-2-2) and any other
 *      non-preview consumer.
 *
 *   3. renderPage(int $postId): string — the theme-facing page render behind
 *      the sekeditor_render_sections() template tag: the post's top-level section
 *      instances inside a `data-sek-sections` wrapper, each instance rendered
 *      once (no nested re-render), carrying `data-section-id` in preview.
 *
 * Architectural anchor: lesson refactors-replace (weight 4) — the old inline
 * view($templatePath, ...) call inside PreviewController::renderFragmentView() is
 * replaced by renderSection(); the old code is gone, not kept alongside.
 *
 * Architectural anchor: lesson section-callsites-must-mirror-reconciliations-recursive-descent
 * (weight 5) — the descent walker inside render() is config-driven, reading the
 * field type discriminator at every level. It does NOT enumerate hardcoded paths
 * such as "page_tabs.content_tab.content[]". The walker mirrors the shape of
 * SEKEditorPro\Migrations\SectionDescent::collectSectionInstances but is an independent
 * implementation in the SEKEditor\ namespace (no cross-plugin import).
 */
class SectionRenderService
{
    public function __construct(
        private ConfigLoader $configLoader,
        private SectionRenderer $sectionRenderer
    ) {
    }

    // =========================================================================
    // Public surface
    // =========================================================================

    /**
     * Per-section render primitive.
     *
     * Calls view($templatePath, ['data' => $values, 'sekAttr' => $sekAttr])->render()
     * and returns the HTML. Any exception from the view() call propagates to the
     * caller — error handling (wrapping in a sek-preview-error div) is the caller's
     * responsibility when using this method directly (e.g.,
     * PreviewController::renderFragmentView()).
     *
     * $sekAttr threading (spec FR2 / Data Models): either '' or the
     * ` data-section-id="{escaped-id}"` marker string (leading space included).
     * The fragments caller (the only production caller today) supplies the
     * populated value; the default keeps any other caller id-free.
     *
     * @param string $templatePath Blade template path (e.g. "blocks.hero").
     * @param array  $values       Section field values.
     * @param string $sekAttr      The `data-section-id` marker string, or ''.
     * @return string Raw inner HTML for the section.
     */
    public function renderSection(string $templatePath, array $values, string $sekAttr = ''): string
    {
        return $this->callView($templatePath, ['data' => $values, 'sekAttr' => $sekAttr]);
    }

    /**
     * Render all section instances in the post's values record into concatenated
     * section-body HTML (no theme wrap, no <html> envelope).
     *
     * Walks the resolved post-type config tree via recursive descent, driven by
     * each field's `type` discriminator. At every section instance encountered,
     * resolves the section's templatePath and values from the values record,
     * gates on SectionRenderer::isAllowedPath(), and calls renderSectionInstance()
     * for the inner HTML.
     *
     * Disallowed paths and render exceptions surface as inline sek-preview-error
     * divs in the concatenated output.
     *
     * Error decoration shape used by this method:
     *   <div class="sek-preview-error" style="...">reason text</div>
     * (no data-section-id wrapper — render() is for consumers that want raw
     * sections-body HTML; the section-id keying is a PreviewController concern).
     *
     * If ConfigLoader::getConfigForPostType returns null (post type has no config),
     * render() returns an empty string — this is a legitimate state.
     *
     * If a section instance's handle does not resolve to a known section config
     * (orphan), it is silently skipped (mirrors SectionDescent's orphan-skip).
     *
     * If $valuesRecord is empty, the method falls back to SectionRenderer::getData()
     * to read the post's stored _sekeditor_data from post meta. If the stored data is
     * also empty, the method returns an empty string.
     *
     * @param int   $postId       The post whose config drives the descent.
     * @param array $valuesRecord The post's values tree (typically the React
     *                            editor's current state OR the stored _sekeditor_data
     *                            from the database). Pass [] to trigger fallback
     *                            to the stored _sekeditor_data.
     * @return string Concatenated section-body HTML.
     */
    public function render(int $postId, array $valuesRecord): string
    {
        // If no values record provided, fall back to stored post meta.
        if (empty($valuesRecord)) {
            $valuesRecord = $this->sectionRenderer->getData($postId);
        }

        // If still empty after fallback, there is nothing to render.
        if (empty($valuesRecord)) {
            return '';
        }

        $post = get_post($postId);
        if (!$post) {
            return '';
        }

        $config = $this->configLoader->getConfigForPostType($post->post_type);
        if ($config === null) {
            return '';
        }

        $configFields = $config['fields'] ?? [];
        if (empty($configFields)) {
            return '';
        }

        $accumulator = '';
        $this->descendFields($configFields, $valuesRecord, $accumulator);

        return $accumulator;
    }

    /**
     * Render a post's sections the way a theme page does: every top-level
     * section instance, inside one `<div data-sek-sections>` wrapper. This is
     * the primitive behind the sekeditor_render_sections() template tag.
     *
     * Reference contract: the two theme loops that render a page today —
     * starterkit-classic's inc/render.php (starterkit_render_sections() /
     * starterkit_render_section()) and Sage's partials/sek-sections.blade.php +
     * partials/sek-section.blade.php. This method reproduces their output,
     * with the three stated deltas listed after these points:
     *
     *   - values come from SectionRenderer::getData(), so a preview request
     *     renders the editor's override and a live request renders stored
     *     `_sekeditor_data`;
     *   - each top-level instance's root is a direct child of the wrapper and,
     *     in preview context (SectionRenderer::isPreviewContext()), carries
     *     ` data-section-id="{id}"` through `$sekAttr` — the hook the editor's
     *     live preview uses to swap sections in place; outside preview
     *     `$sekAttr` is '';
     *   - an instance is rendered once, by its own template; nested
     *     `sections`/`children` inside it are that template's to render, so the
     *     walk does not descend into them (unlike render(), see
     *     descendPageFields());
     *   - a `__global_wrapper__` instance fires
     *     do_action_ref_array('sekeditor/render_global_section', [&$resolved, $uniqueId])
     *     and renders each resolved child with `$sekAttr` forced to '';
     *   - a disallowed template path or a render exception becomes a
     *     `sek-preview-error` div that still carries `$sekAttr`.
     *
     * Stated deltas from the theme loops. Each follows the config-is-truth
     * rule that render() (the REST/Yoast content walk, via descendFields())
     * already applies, so both server-side walks agree on what a page holds:
     *
     *   - orphan instances: an instance whose handle is no longer in the field
     *     config is skipped silently, where both theme loops still render it
     *     from its stored `templatePath`;
     *   - `templatePath` precedence: the config-derived `templatePath` for the
     *     instance's handle wins, and the instance's stored `templatePath` is
     *     only the fallback, where the theme loops use only the stored one;
     *   - missing-file error text: a disallowed or empty path gives the loops'
     *     `Template "X" not found or disallowed` text, but an allowed path whose
     *     file does not exist gives `Template render failed: ...` (the
     *     exception callView() throws), where the loops print the not-found
     *     text. The div's tag, class, style and `$sekAttr` are the same.
     *
     * Rendering goes through callView(), so classic and Sage themes both work.
     *
     * Empty results: '' when the post is missing or its post type has no
     * config. When there is nothing to render, '' outside preview (so a theme
     * can fall back to the_content()) and the empty wrapper
     * `<div data-sek-sections></div>` in preview (so the preview client has a
     * container to insert a first section into).
     *
     * @param int $postId The post whose sections to render.
     * @return string The wrapped sections HTML, or '' (see above).
     */
    public function renderPage(int $postId): string
    {
        $post = get_post($postId);
        if (!$post) {
            return '';
        }

        $config = $this->configLoader->getConfigForPostType($post->post_type);
        if ($config === null) {
            return '';
        }

        $inPreview = SectionRenderer::isPreviewContext();
        $values = $this->sectionRenderer->getData($postId);
        $configFields = $config['fields'] ?? [];

        $html = '';
        $instanceCount = 0;
        if (!empty($values) && is_array($configFields)) {
            $this->descendPageFields($configFields, $values, $inPreview, $html, $instanceCount);
        }

        if ($instanceCount === 0 && !$inPreview) {
            return '';
        }

        return '<div data-sek-sections>' . $html . '</div>';
    }

    // =========================================================================
    // Protected hooks (overridable in tests)
    // =========================================================================

    /**
     * Render a single section instance, gating on the allowed-path check.
     *
     * Returns the section's inner HTML on success, or an inline sek-preview-error
     * div on disallowed path or render exception.
     *
     * Protected so that test subclasses can override this method to return stub
     * HTML without requiring a real Blade/Sage view environment.
     *
     * @param string $templatePath Blade template path (e.g. "blocks.hero").
     * @param array  $values       Section field values.
     * @return string Section inner HTML or error div.
     */
    protected function renderSectionInstance(string $templatePath, array $values): string
    {
        if (empty($templatePath)) {
            return '';
        }

        if (!SectionRenderer::isAllowedPath($templatePath)) {
            return '<div class="sek-preview-error"'
                . ' style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">'
                . 'Disallowed template path "' . htmlspecialchars($templatePath) . '"'
                . '</div>';
        }

        try {
            // Point B (REST render-content / Yoast consumer): $sekAttr is ALWAYS ''
            // — this walker must stay id-free regardless of preview state. There is
            // no legitimate caller that would populate it, so no parameter is added.
            return $this->callView($templatePath, ['data' => $values, 'sekAttr' => '']);
        } catch (\Throwable $e) {
            // esc_html() (not htmlspecialchars()): messages such as the classic
            // resolver's are already esc_html()'d at the throw (Plugin Check
            // ExceptionNotEscaped), and esc_html() does not re-encode entities.
            return '<div class="sek-preview-error"'
                . ' style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">'
                . 'Template render failed: ' . esc_html($e->getMessage())
                . '</div>';
        }
    }

    /**
     * Render-mode discriminator seam. Delegates to SectionRenderer::renderMode()
     * (the shared static primitive shipped by skt-3-1), which defaults to
     * 'classic' and returns 'sage' only when a Sage/Acorn theme opts in through
     * the `sekeditor/render_mode` filter. Protected so test subclasses can override it
     * to force a mode without registering that WordPress filter — mirrors the
     * overridable-seam pattern PreviewController::createAssetLoader() already uses.
     *
     * @return string 'sage' or 'classic'.
     */
    protected function renderMode(): string
    {
        return SectionRenderer::renderMode();
    }

    /**
     * Thin seam around the global Blade `view()` call — and, in classic mode,
     * around the raw-PHP `include` branch.
     *
     * Both renderSection() (point A) and renderSectionInstance() (point B) funnel
     * through this single method so there is exactly one place that dispatches
     * to either render strategy. Protected so test subclasses can override it to
     * capture the exact view-data array (including $sekAttr) without requiring a
     * real Blade/Acorn environment — the plugin's PHPUnit suite runs without the
     * Sage theme active, so `view()` is undefined there (mirrors the existing
     * renderSectionInstance()-override testing pattern documented above).
     *
     * The Sage branch is byte-identical to the pre-classic-mode implementation.
     * The classic branch is delegated to includeClassicTemplate() (see below),
     * which resolves $templatePath to a `.php` file via
     * SectionRenderer::resolveTemplateFile() and includes it inside an output
     * buffer with $data/$sekAttr in scope — the same two keys the Blade view
     * reads, so both branches are observationally equivalent to their callers
     * (cross-source-schema-parity).
     *
     * @param array $viewData The full view-data array, e.g. ['data' => ..., 'sekAttr' => ...].
     */
    protected function callView(string $templatePath, array $viewData): string
    {
        if ($this->renderMode() === 'classic') {
            return $this->includeClassicTemplate($templatePath, $viewData);
        }

        return view($templatePath, $viewData)->render();
    }

    /**
     * Classic (non-Blade) render branch: resolve $templatePath to an absolute
     * `.php` file under the active theme and `include` it inside an output
     * buffer, with $data and $sekAttr exposed in the included file's scope.
     *
     * Isolation: the include runs inside a static closure that receives only
     * $data and $sekAttr as named parameters — never an extract() of the whole
     * $viewData array — so the included template cannot see $this, $templatePath,
     * or any other SectionRenderService internals. This mirrors the Blade view's
     * own scope: the Blade template only ever reads $data and $sekAttr.
     *
     * A null resolution (disallowed prefix, traversal attempt, non-existent file,
     * non-file, or non-.php target — see SectionRenderer::resolveTemplateFile())
     * throws, so the caller-side try/catch (renderSectionInstance()'s own
     * try/catch, and PreviewController::renderFragments()'s try/catch around
     * renderFragmentView()) decorates it as the SAME "sek-preview-error" /
     * "Template render failed" shape the Sage path already produces on a bad
     * path — no second error shape is introduced.
     *
     * @param array $viewData ['data' => array, 'sekAttr' => string].
     * @throws \RuntimeException When $templatePath does not resolve to an
     *                           includable .php file.
     */
    protected function includeClassicTemplate(string $templatePath, array $viewData): string
    {
        $file = SectionRenderer::resolveTemplateFile($templatePath);
        if ($file === null) {
            throw new \RuntimeException('Unresolvable classic template path "' . esc_html($templatePath) . '"');
        }

        // Expose $data and $sekAttr to the included template, mirroring the
        // Blade view-data contract exactly (same keys the Sage template reads).
        $data = $viewData['data'] ?? [];
        $sekAttr = $viewData['sekAttr'] ?? '';

        ob_start();
        (static function (string $__file, array $data, string $sekAttr): void {
            include $__file;
        })($file, is_array($data) ? $data : [], (string) $sekAttr);
        return (string) ob_get_clean();
    }

    // =========================================================================
    // Private recursive descent helpers
    // =========================================================================

    /**
     * Recurse the config field list against the data values at this level.
     *
     * Driven by the field-type discriminator at every level — never by hardcoded
     * paths. Mirrors the shape of SEKEditorPro\Migrations\SectionDescent::descendFields
     * (independent implementation; symmetric visited-set behaviour).
     *
     * Handles:
     *   - type === 'sections'  — iterates section instances, renders each via
     *                            renderSectionInstance(), recurses into each
     *                            instance's own fields for nested wrappers.
     *   - type === 'children'  — same iteration + recursion logic as 'sections'.
     *   - type === 'tabs'      — iterates tab configs, resolves each tab's data
     *                            sub-tree, recurses into the tab's inner fields.
     *   - all other types      — leaves; no recursion.
     *
     * @param array  $fields       Config fields at this level.
     * @param array  $data         Data values at this level.
     * @param string &$accumulator Concatenated HTML accumulator (modified in place).
     */
    private function descendFields(array $fields, array $data, string &$accumulator): void
    {
        foreach ($fields as $field) {
            if (!is_array($field)) {
                continue;
            }

            $type   = $field['type'] ?? null;
            $handle = $field['handle'] ?? null;

            if (!is_string($type) || !is_string($handle)) {
                continue;
            }

            if ($type === 'sections' || $type === 'children') {
                $instancesData = $data[$handle] ?? null;
                if (!is_array($instancesData)) {
                    continue;
                }

                $sectionConfigs = $field['sections'] ?? [];
                if (!is_array($sectionConfigs)) {
                    $sectionConfigs = [];
                }

                foreach ($instancesData as $instanceEntry) {
                    if (!is_array($instanceEntry)) {
                        continue;
                    }

                    $instanceHandle = (string) ($instanceEntry['handle'] ?? '');

                    // Find the matching section config by handle.
                    // Orphan instances (no matching config) are silently skipped —
                    // mirrors SectionDescent::descendFields orphan-skip behaviour.
                    $sectionConfig = null;
                    foreach ($sectionConfigs as $sc) {
                        if (is_array($sc) && ($sc['handle'] ?? '') === $instanceHandle) {
                            $sectionConfig = $sc;
                            break;
                        }
                    }

                    if ($sectionConfig === null) {
                        continue;
                    }

                    // Prefer templatePath from the resolved section config (config-derived,
                    // always present after ConfigLoader::resolveHandles expands string handles).
                    // Fall back to instanceEntry['templatePath'] for backwards-compat with
                    // callers that pass a pre-resolved values record (e.g., PHPUnit tests).
                    // The React editor stores {id, handle, values} in _sekeditor_data without a
                    // templatePath key, so the config-derived value is the primary source.
                    $templatePath = (string) ($sectionConfig['templatePath'] ?? $instanceEntry['templatePath'] ?? '');
                    $instanceValues = is_array($instanceEntry['values'] ?? null)
                        ? $instanceEntry['values']
                        : [];

                    // Render this section instance and append to accumulator.
                    $accumulator .= $this->renderSectionInstance($templatePath, $instanceValues);

                    // Always recurse into the section instance's own fields (for
                    // nested sections / children / tabs inside it), using the
                    // instance's values as the new data context.
                    $nestedFields = $sectionConfig['fields'] ?? [];
                    if (is_array($nestedFields) && !empty($nestedFields)) {
                        $this->descendFields($nestedFields, $instanceValues, $accumulator);
                    }
                }
            } elseif ($type === 'tabs') {
                // Tabs field: value is an associative array with one key per tab.
                $tabsValue = $data[$handle] ?? null;
                if (!is_array($tabsValue)) {
                    continue;
                }

                // Recurse into each tab defined in the config.
                $tabFields = $field['fields'] ?? [];
                if (!is_array($tabFields)) {
                    continue;
                }

                foreach ($tabFields as $tabConfig) {
                    if (!is_array($tabConfig)) {
                        continue;
                    }

                    $tabHandle = $tabConfig['handle'] ?? null;
                    if (!is_string($tabHandle)) {
                        continue;
                    }

                    $tabType = $tabConfig['type'] ?? null;
                    if ($tabType !== 'tab') {
                        continue;
                    }

                    $tabData = $tabsValue[$tabHandle] ?? null;
                    if (!is_array($tabData)) {
                        continue;
                    }

                    $innerFields = $tabConfig['fields'] ?? [];
                    if (!is_array($innerFields) || empty($innerFields)) {
                        continue;
                    }

                    $this->descendFields($innerFields, $tabData, $accumulator);
                }
            }
            // Primitive field types (text, textarea, image, select, etc.) are leaves — no recursion.
        }
    }

    /**
     * Page-render walk behind renderPage(): find the page-level section
     * instances in the config tree and render each one.
     *
     * Driven by the field-type discriminator at every level, like
     * descendFields() (lesson section-callsites-must-mirror-reconciliations-
     * recursive-descent): `tabs` recurses into each `tab` with that tab's data;
     * `sections`/`children` yield instances; every other type is a leaf.
     * Orphan-skip by handle and the config-derived templatePath precedence are
     * the same as descendFields(). Unlike descendFields(), it stops at each
     * instance; the comment at the instance render below says why.
     *
     * @param array  $fields         Config fields at this level.
     * @param array  $data           Data values at this level.
     * @param bool   $inPreview      SectionRenderer::isPreviewContext(), read once by renderPage().
     * @param string &$accumulator   Concatenated HTML accumulator (modified in place).
     * @param int    &$instanceCount Number of section instances visited (modified in place).
     */
    private function descendPageFields(array $fields, array $data, bool $inPreview, string &$accumulator, int &$instanceCount): void
    {
        foreach ($fields as $field) {
            if (!is_array($field)) {
                continue;
            }

            $type   = $field['type'] ?? null;
            $handle = $field['handle'] ?? null;

            if (!is_string($type) || !is_string($handle)) {
                continue;
            }

            if ($type === 'sections' || $type === 'children') {
                $instancesData = $data[$handle] ?? null;
                if (!is_array($instancesData)) {
                    continue;
                }

                $sectionConfigs = $field['sections'] ?? [];
                if (!is_array($sectionConfigs)) {
                    $sectionConfigs = [];
                }

                foreach ($instancesData as $instanceEntry) {
                    if (!is_array($instanceEntry)) {
                        continue;
                    }

                    $instanceHandle = (string) ($instanceEntry['handle'] ?? '');

                    // The global-section wrapper is a synthetic handle that no
                    // field config lists, so it is matched before orphan-skip.
                    if ($instanceHandle === '__global_wrapper__') {
                        $instanceCount++;
                        $accumulator .= $this->renderPageInstance($instanceEntry, '', $this->pageSekAttr($instanceEntry, $inPreview));
                        continue;
                    }

                    $sectionConfig = null;
                    foreach ($sectionConfigs as $sc) {
                        if (is_array($sc) && ($sc['handle'] ?? '') === $instanceHandle) {
                            $sectionConfig = $sc;
                            break;
                        }
                    }

                    if ($sectionConfig === null) {
                        continue;
                    }

                    $templatePath = (string) ($sectionConfig['templatePath'] ?? $instanceEntry['templatePath'] ?? '');

                    $instanceCount++;
                    $accumulator .= $this->renderPageInstance($instanceEntry, $templatePath, $this->pageSekAttr($instanceEntry, $inPreview));

                    // Visited-set difference from render()/descendFields(): this
                    // walk does NOT descend into the instance's own fields. The
                    // content-extraction walker visits nested sections/children
                    // instances too, because REST render-content and Yoast need
                    // every section's text. A page render must not: the
                    // instance's template already renders its nested sections,
                    // so descending here would render each nested section a
                    // second time, outside its parent and outside the preview
                    // client's `:scope > [data-section-id]` swap set. The theme
                    // loops (starterkit-classic inc/render.php, Sage
                    // sek-section.blade.php) stop at the instance for the same
                    // reason.
                }
            } elseif ($type === 'tabs') {
                $tabsValue = $data[$handle] ?? null;
                if (!is_array($tabsValue)) {
                    continue;
                }

                $tabFields = $field['fields'] ?? [];
                if (!is_array($tabFields)) {
                    continue;
                }

                foreach ($tabFields as $tabConfig) {
                    if (!is_array($tabConfig)) {
                        continue;
                    }

                    $tabHandle = $tabConfig['handle'] ?? null;
                    if (!is_string($tabHandle) || ($tabConfig['type'] ?? null) !== 'tab') {
                        continue;
                    }

                    $tabData = $tabsValue[$tabHandle] ?? null;
                    $innerFields = $tabConfig['fields'] ?? [];
                    if (!is_array($tabData) || !is_array($innerFields) || empty($innerFields)) {
                        continue;
                    }

                    $this->descendPageFields($innerFields, $tabData, $inPreview, $accumulator, $instanceCount);
                }
            }
        }
    }

    /**
     * The `$sekAttr` marker for one page-level instance: ` data-section-id="{id}"`
     * in preview context, '' otherwise (the theme loops' computed default).
     */
    private function pageSekAttr(array $instance, bool $inPreview): string
    {
        if (!$inPreview) {
            return '';
        }

        $id = $instance['id'] ?? '';

        return ' data-section-id="' . esc_attr(is_scalar($id) ? (string) $id : '') . '"';
    }

    /**
     * Render one page-level instance with an explicit `$sekAttr`, mirroring
     * starterkit_render_section(): a `__global_wrapper__` resolves through the
     * `sekeditor/render_global_section` action and renders each resolved child with
     * `$sekAttr` forced to ''; anything else renders its template through
     * callView(), or a `sek-preview-error` div carrying `$sekAttr`.
     *
     * @param array  $instance     The section-instance array.
     * @param string $templatePath The resolved template path ('' for a global wrapper).
     * @param string $sekAttr      '' or ' data-section-id="{escaped-id}"'.
     */
    private function renderPageInstance(array $instance, string $templatePath, string $sekAttr): string
    {
        if (($instance['handle'] ?? '') === '__global_wrapper__') {
            $uniqueId = $instance['values']['reference']['unique_id'] ?? null;
            $resolvedSections = [];

            if (!empty($uniqueId) && is_scalar($uniqueId)) {
                do_action_ref_array('sekeditor/render_global_section', [&$resolvedSections, (string) $uniqueId]);
            }

            $html = '';
            foreach ($resolvedSections as $resolvedSection) {
                if (!is_array($resolvedSection)) {
                    continue;
                }
                $html .= $this->renderPageInstance($resolvedSection, (string) ($resolvedSection['templatePath'] ?? ''), '');
            }

            return $html;
        }

        if ($templatePath === '' || !SectionRenderer::isAllowedPath($templatePath)) {
            return $this->pageErrorDiv($sekAttr, 'Template "' . ($templatePath !== '' ? $templatePath : 'missing') . '" not found or disallowed');
        }

        $values = is_array($instance['values'] ?? null) ? $instance['values'] : [];

        try {
            return $this->callView($templatePath, ['data' => $values, 'sekAttr' => $sekAttr]);
        } catch (\Throwable $e) {
            return $this->pageErrorDiv($sekAttr, 'Template render failed: ' . $e->getMessage());
        }
    }

    /**
     * The theme loops' `sek-preview-error` div, carrying `$sekAttr` so the
     * preview client can still key the failed section. The message is
     * esc_html()'d here; esc_html() does not re-encode entities already
     * encoded at a throw site.
     */
    private function pageErrorDiv(string $sekAttr, string $message): string
    {
        return '<div' . $sekAttr . ' class="sek-preview-error"'
            . ' style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">'
            . esc_html($message)
            . '</div>';
    }
}
