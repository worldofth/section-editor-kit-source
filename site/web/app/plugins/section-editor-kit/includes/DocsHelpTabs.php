<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Registers WordPress Help tabs (the "?" dropdown top-right of the admin
 * screen): one on each of the four free-plugin admin screens, plus a fifth
 * editor-facing "Editing tips" tab on post-edit screens that have a SEK
 * config. Each admin tab is a single orienting paragraph plus a "Full guide"
 * link into the docs-site, routed through sekeditor_docs_url() + DocsLinks (see
 * ipd-1-1) so the domain literal lives only at SEKEDITOR_DOCS_BASE_URL. The
 * editor-tips tab carries several short curated tips, each with its own
 * "Full guide" link (see buildEditorTipsContent()).
 *
 * Attach strategy: hook `admin_menu` to register this class's own callbacks.
 * The four admin tabs hook `load-{screen-suffix}` for each of the four
 * known, grounded screen-id literals (see the admin_enqueue_scripts closure
 * in section-editor-kit.php, AdminPages::filterParentFile()/filterSubmenuFile(),
 * and Settings::SETTINGS_PAGE for where each literal is confirmed stable).
 * `load-{suffix}` fires once the target screen is known to exist, which is
 * the precondition get_current_screen()->add_help_tab() needs. Post-edit
 * screens have no such fixed `load-{suffix}` hook (their screen id is the
 * post-type slug, unknown ahead of time), so the editor-tips tab instead
 * hooks `current_screen`, which fires on every admin request including
 * post-edit screens, after `admin_menu` (where register() itself runs) has
 * already wired the listener.
 *
 * Content escaping: paragraph/tip text is esc_html()'d and every link href
 * is esc_url()'d; the surrounding markup (the <p> and <a> tags themselves)
 * is NOT escaped, so the whole 'content' string is never wrapped in a single
 * esc_html() call (that would print the anchor tag as visible text).
 *
 * The five curated editor tips are also consumed outside this class: the
 * public static editorTips() method (see below) is the shared source for
 * both buildEditorTipsContent() here and AdminPages::renderHelpResourcesPage()
 * (the Help & Resources hub's "Editor tips" section, ipd-5-1).
 */
class DocsHelpTabs
{
    private MetaBox $metaBox;

    public function __construct(MetaBox $metaBox)
    {
        $this->metaBox = $metaBox;
    }

    /**
     * Hooked to admin_menu. Registers a load-{suffix} callback per admin
     * screen (each adds exactly one Help tab to that screen only), plus the
     * current_screen listener for the editor-tips tab.
     */
    public function register(): void
    {
        add_action('load-toplevel_page_sekeditor-config', [$this, 'addSectionsListTab']);
        add_action('load-config-editor_page_sekeditor-config-content-types', [$this, 'addPostTypesListTab']);
        add_action('load-admin_page_sekeditor-config-edit', [$this, 'addConfigEditTab']);
        add_action('load-config-editor_page_sekeditor-config-settings', [$this, 'addGoogleMapsSettingsTab']);
        add_action('current_screen', [$this, 'addEditorTipsTab']);
    }

    public function addSectionsListTab(): void
    {
        $this->addTab('sekeditor-docs-sections-list', Strings::get('docsSectionsListTabContent'), DocsLinks::get('configAndYaml'));
    }

    public function addPostTypesListTab(): void
    {
        $this->addTab('sekeditor-docs-post-types-list', Strings::get('docsPostTypesListTabContent'), DocsLinks::get('configuration'));
    }

    public function addConfigEditTab(): void
    {
        $this->addTab('sekeditor-docs-config-edit', Strings::get('docsConfigEditTabContent'), DocsLinks::get('configEditor'));
    }

    public function addGoogleMapsSettingsTab(): void
    {
        $this->addTab('sekeditor-docs-google-maps-settings', Strings::get('docsGoogleMapsSettingsTabContent'), DocsLinks::get('fieldTypeAnchor', 'map'));
    }

    /**
     * Hooked to current_screen (see class docblock for why post-edit screens
     * need this hook instead of a load-{suffix} hook). Adds the editor-tips
     * Help tab ONLY on a post-edit screen ($screen->base === 'post') whose
     * post type has a SEK config (MetaBox::hasConfig()) — the same single
     * config-presence gate the block-editor takeover and asset-enqueue
     * closure already use. Absent on every other screen, including a
     * post-edit screen for an unconfigured post type.
     */
    public function addEditorTipsTab(\WP_Screen $screen): void
    {
        if ($screen->base !== 'post' || !$this->metaBox->hasConfig($screen->post_type)) {
            return;
        }

        $screen->add_help_tab([
            'id' => 'sekeditor-docs-editor-tips',
            'title' => Strings::get('docsEditorTipsTabTitle'),
            'content' => $this->buildEditorTipsContent(),
        ]);
    }

    /**
     * Shared add_help_tab() call. $docsPath is a DocsLinks path string (no
     * domain) — the absolute URL is built via sekeditor_docs_url() at render time.
     */
    private function addTab(string $id, string $paragraph, string $docsPath): void
    {
        $screen = get_current_screen();
        if (!$screen) {
            return;
        }

        $content = '<p>' . esc_html($paragraph) . '</p>'
            . '<p><a href="' . esc_url(sekeditor_docs_url($docsPath)) . '" target="_blank" rel="noopener">'
            . esc_html(Strings::get('docsFullGuideLabel'))
            . '</a></p>';

        $screen->add_help_tab([
            'id' => $id,
            'title' => Strings::get('docsHelpTabTitle'),
            'content' => $content,
        ]);
    }

    /**
     * The five curated editor tips, each paired with its DocsLinks target.
     * Shared by two callsites (ipd-5-1): buildEditorTipsContent() below (the
     * MetaBox editor-tips Help tab) and AdminPages::renderHelpResourcesPage()
     * (the "Editor tips" section of the Help & Resources hub). Factored once
     * here — rather than inlined at both callsites — so the two surfaces
     * cannot silently drift out of sync when a tip is added, reworded, or
     * repointed. If a third callsite ever needs this list, read from here
     * rather than inlining a third copy.
     *
     * Mapping, by subject: saving half-finished -> editing-values; Inactive
     * Fields recovery -> lost-values; undo/redo, source view, and the
     * section clipboard all live on the same editing/history-and-clipboard
     * page (confirmed against docs-site/astro.config.mjs), so all three tips
     * point there.
     *
     * @return list<array{0: string, 1: string}> Each pair is [tip text, DocsLinks path].
     */
    public static function editorTips(): array
    {
        return [
            [Strings::get('docsEditorTipSavingHalfFinished'), DocsLinks::get('editingValues')],
            [Strings::get('docsEditorTipInactiveFields'), DocsLinks::get('lostValues')],
            [Strings::get('docsEditorTipUndoRedo'), DocsLinks::get('historyAndClipboard')],
            [Strings::get('docsEditorTipSourceView'), DocsLinks::get('historyAndClipboard')],
            [Strings::get('docsEditorTipSectionClipboard'), DocsLinks::get('historyAndClipboard')],
        ];
    }

    /**
     * Renders one editor-tip paragraph: the tip text followed by its own
     * "Full guide" link into the docs-site. This is the shared per-tip markup
     * for the two surfaces that render the editorTips() list (ipd-5-1):
     * buildEditorTipsContent() below (the MetaBox editor-tips Help tab, which
     * concatenates the returned strings into the tab 'content') and
     * AdminPages::renderHelpResourcesPage() (the "Editor tips" section of the
     * Help & Resources hub, which echoes them). Factored here — rather than
     * copy-pasted at both callsites — so the <p>/<a> markup and its escaping
     * (esc_html() on the tip, esc_url(sekeditor_docs_url()) on the href) live in
     * exactly one place and the two surfaces render byte-identical output.
     *
     * @param string $tip      The tip text (esc_html()'d here).
     * @param string $docsPath A DocsLinks path string (no domain); the
     *                         absolute URL is built via sekeditor_docs_url() at
     *                         render time.
     */
    public static function renderTipParagraph(string $tip, string $docsPath): string
    {
        return '<p>' . esc_html($tip) . ' '
            . '<a href="' . esc_url(sekeditor_docs_url($docsPath)) . '" target="_blank" rel="noopener">'
            . esc_html(Strings::get('docsFullGuideLabel'))
            . '</a></p>';
    }

    /**
     * Assembles the editor-tips tab content: a short curated set of tips,
     * each its own paragraph with its own "Full guide" link (unlike addTab(),
     * whose single paragraph shares one link) — see class docblock. Iterates
     * self::editorTips() (the shared source, see its docblock) and renders
     * each pair through self::renderTipParagraph() (the shared per-tip markup).
     */
    private function buildEditorTipsContent(): string
    {
        $content = '';
        foreach (self::editorTips() as [$tip, $docsPath]) {
            $content .= self::renderTipParagraph($tip, $docsPath);
        }

        return $content;
    }
}
