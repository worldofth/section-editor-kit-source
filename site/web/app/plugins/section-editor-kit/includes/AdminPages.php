<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

class AdminPages
{
    private ConfigFileManager $configFileManager;
    private ConfigTransformer $transformer;
    private ?ConfigLoader $configLoader;
    private ?DemoImporter $demoImporter;
    private ?StarterInstaller $starterInstaller;

    /** Slug of the hidden demo-sections install/remove confirmation screen. */
    private const STARTER_SCREEN_SLUG = 'sekeditor-starter-install';

    /**
     * Context passed to wp_is_file_mod_allowed() (filterable via `file_mod_allowed`)
     * before the manual setup form writes .sek.yml into the theme. Its own
     * context, separate from StarterInstaller::FILE_MOD_CONTEXT.
     */
    public const CREATE_CONFIG_FILE_MOD_CONTEXT = 'sekeditor_create_config';

    /**
     * Per-request cache of parsed field-type YAMLs, keyed by directory path.
     * Field-type YAMLs only change on plugin deploys, so repeated admin
     * renders within a single request parse the files once.
     */
    private array $fieldTypesCache = [];

    /**
     * Accumulated load errors from the most recent loadFieldTypes() sweep.
     * Each entry is one of three typed envelopes (discriminated by 'type'):
     *   parse:     ['file' => string, 'type' => 'parse',     'error' => string]
     *   schema:    ['file' => string, 'type' => 'schema',    'error' => string, 'path' => string]
     *   collision: ['file' => string, 'type' => 'collision', 'handle' => string, 'otherFile' => string]
     */
    private array $fieldTypeLoadErrors = [];

    public function __construct(
        ConfigFileManager $configFileManager,
        ?ConfigTransformer $transformer = null,
        ?ConfigLoader $configLoader = null,
        ?DemoImporter $demoImporter = null,
        ?StarterInstaller $starterInstaller = null
    ) {
        $this->configFileManager = $configFileManager;
        $this->transformer       = $transformer ?? new ConfigTransformer();
        $this->configLoader      = $configLoader;
        $this->demoImporter      = $demoImporter;
        $this->starterInstaller  = $starterInstaller;
    }

    public function registerMenu(): void
    {
        add_menu_page(
            Strings::get('pageTitle'),
            Strings::get('menuTitle'),
            'manage_options',
            'sekeditor-config',
            [$this, 'renderSectionsPage'],
            'dashicons-editor-code'
        );

        add_submenu_page(
            'sekeditor-config',
            Strings::get('sectionsLabel'),
            Strings::get('sectionsLabel'),
            'manage_options',
            'sekeditor-config',
            [$this, 'renderSectionsPage']
        );

        add_submenu_page(
            'sekeditor-config',
            Strings::get('postTypesLabel'),
            Strings::get('postTypesLabel'),
            'manage_options',
            'sekeditor-config-content-types',
            [$this, 'renderContentTypesPage']
        );

        add_submenu_page(
            'sekeditor-config',
            Strings::get('helpResourcesLabel'),
            Strings::get('helpResourcesLabel'),
            'manage_options',
            'sekeditor-help-resources',
            [$this, 'renderHelpResourcesPage']
        );

        // Hidden edit page — registered under core's options.php, which has no
        // top-level menu entry, so it never appears in the menu but stays
        // reachable via direct URL. Not null: core runs the parent through
        // plugin_basename(), and null raises PHP 8.1+ "Passing null" deprecations
        // on every admin request. Not '' either: with an empty parent
        // get_admin_page_title() finds no title and admin-header.php raises a
        // strip_tags(null) deprecation on this page. The hook name is unchanged
        // (admin_page_sekeditor-config-edit), because options.php has no admin_page_hooks entry.
        add_submenu_page(
            'options.php',
            Strings::get('editConfigFileTitle'),
            Strings::get('editConfigFileTitle'),
            'manage_options',
            'sekeditor-config-edit',
            [$this, 'renderEditPage']
        );

        // Hidden demo-sections install/remove confirmation screen, registered
        // exactly like sekeditor-config-edit above (options.php parent, for the same
        // reasons). Hook name: admin_page_sekeditor-starter-install.
        if ($this->starterInstaller !== null) {
            add_submenu_page(
                'options.php',
                Strings::get('starterInstallHeading'),
                Strings::get('starterInstallHeading'),
                'manage_options',
                self::STARTER_SCREEN_SLUG,
                [$this, 'renderStarterInstallPage']
            );
        }

        // Highlight the correct sidebar parent when on the hidden edit page.
        // WordPress uses parent_file to determine which top-level menu item is active.
        add_filter('parent_file', [$this, 'filterParentFile']);

        // Highlight the correct submenu item when on the hidden edit page.
        add_filter('submenu_file', [$this, 'filterSubmenuFile']);

        // One page title is registered for both modes of the demo-sections
        // screen; remove mode retitles the browser tab.
        add_filter('admin_title', [$this, 'filterAdminTitle'], 10, 2);
    }

    /**
     * WordPress `admin_title` filter callback.
     *
     * The hidden sekeditor-starter-install screen is registered once, titled
     * "Install demo sections", and serves both modes. In remove mode
     * (`mode=remove`) the registered title at the start of the tag is swapped
     * for the remove-mode heading, so the tab names what the screen does. Every
     * other screen, and install mode, is returned unchanged.
     *
     * @param string $adminTitle The full `<title>` text.
     * @param string $title      The registered page title it was built from.
     * @return string The (possibly retitled) `<title>` text.
     */
    public function filterAdminTitle(string $adminTitle, string $title): string
    {
        $screen = get_current_screen();
        if (!$screen || $screen->id !== 'admin_page_' . self::STARTER_SCREEN_SLUG || $title === '') {
            return $adminTitle;
        }
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only routing param, sanitized, no state change
        $mode = isset($_GET['mode']) ? sanitize_key(wp_unslash($_GET['mode'])) : 'install';
        $at = strpos($adminTitle, $title);
        if ($mode !== 'remove' || $at === false) {
            return $adminTitle;
        }
        return substr_replace($adminTitle, Strings::get('starterRemoveLinkLabel'), $at, strlen($title));
    }

    /**
     * WordPress `parent_file` filter callback.
     *
     * When on a hidden page (sekeditor-config-edit or sekeditor-starter-install), always
     * return `sekeditor-config` so the top-level "Config Editor" menu item remains
     * open/highlighted. For all other pages the original value is returned unchanged.
     *
     * @param string $parentFile The current parent file slug.
     * @return string The (possibly overridden) parent file slug.
     */
    public function filterParentFile(string $parentFile): string
    {
        $screen = get_current_screen();
        if ($screen && in_array($screen->id, ['admin_page_sekeditor-config-edit', 'admin_page_' . self::STARTER_SCREEN_SLUG], true)) {
            return 'sekeditor-config';
        }
        return $parentFile;
    }

    /**
     * WordPress `submenu_file` filter callback.
     *
     * When on the hidden edit page (sekeditor-config-edit), returns the slug of the
     * correct submenu item to highlight based on the `type` query parameter:
     * - `type=content-type` → `sekeditor-config-content-types`
     * - anything else       → `sekeditor-config` (the Sections submenu)
     *
     * On the hidden demo-sections screen (sekeditor-starter-install) the Sections
     * submenu is highlighted. For all other pages the original value is
     * returned unchanged.
     *
     * @param string|null $submenuFile The current submenu file slug.
     * @return string|null The (possibly overridden) submenu file slug.
     */
    public function filterSubmenuFile(?string $submenuFile): ?string
    {
        $screen = get_current_screen();
        if ($screen && $screen->id === 'admin_page_' . self::STARTER_SCREEN_SLUG) {
            return 'sekeditor-config';
        }
        if ($screen && $screen->id === 'admin_page_sekeditor-config-edit') {
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only menu-highlight routing param, sanitized, no state change
            $type = isset($_GET['type']) ? sanitize_text_field(wp_unslash($_GET['type'])) : 'section';
            if ($type === 'content-type') {
                return 'sekeditor-config-content-types';
            }
            return 'sekeditor-config';
        }
        return $submenuFile;
    }

    public function renderSectionsPage(): void
    {
        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDeniedForPageAccess')));
        }

        $this->handleAction('sections');

        if (!$this->configFileManager->isConfigured()) {
            $this->renderEmptyState();
            return;
        }

        $sections = $this->configFileManager->listSections();
        $addNewUrl = admin_url('admin.php?page=sekeditor-config-edit&type=section&action=create');

        echo '<div class="wrap">';
        echo '<h1 class="wp-heading-inline">' . esc_html(Strings::get('sectionsLabel')) . '</h1>';
        echo ' <a href="' . esc_url($addNewUrl) . '" class="page-title-action">' . esc_html(Strings::get('addNewLabel')) . '</a>';
        echo '<hr class="wp-header-end">';

        $this->renderAdminNotices();
        $this->renderStarterInstalledPanel();
        $this->renderDemoContentPanel();

        if (empty($sections)) {
            echo '<p>' . esc_html(Strings::get('noSectionConfigsFound')) . '</p>';
        } else {
            echo '<table class="wp-list-table widefat striped fixed">';
            echo '<thead><tr>';
            echo '<th>' . esc_html(Strings::get('handleColumnHeader')) . '</th>';
            echo '<th>' . esc_html(Strings::get('labelColumnHeader')) . '</th>';
            echo '<th>' . esc_html(Strings::get('categoryColumnHeader')) . '</th>';
            echo '<th>' . esc_html(Strings::get('filePathColumnHeader')) . '</th>';
            echo '<th>' . esc_html(Strings::get('actionsColumnHeader')) . '</th>';
            echo '</tr></thead>';
            echo '<tbody>';

            foreach ($sections as $section) {
                $encodedPath = urlencode($section['path']);
                $nonce = wp_create_nonce('sekeditor_config_action');

                $editUrl = admin_url('admin.php?page=sekeditor-config-edit&type=section&path=' . $encodedPath);
                $duplicateUrl = admin_url('admin.php?page=sekeditor-config&action=duplicate&file=' . $encodedPath . '&_wpnonce=' . $nonce);
                $deleteUrl = admin_url('admin.php?page=sekeditor-config&action=delete&file=' . $encodedPath . '&_wpnonce=' . $nonce);

                $rowHandle = $section['handle'] ?? '';
                $rowLabel = $section['label'] ?? '';

                echo '<tr>';
                echo '<td>' . esc_html($rowHandle) . '</td>';
                echo '<td>' . esc_html($rowLabel) . '</td>';
                echo '<td>' . esc_html($section['category'] ?? '') . '</td>';
                echo '<td>' . esc_html($section['path']) . '</td>';
                // Actions cell carries the section handle as a data attribute so
                // the premium-only sectionsListUsageButton React island can locate
                // each row and append a Usage button after Edit. The free plugin
                // emits the data attribute unconditionally — when no premium bundle
                // is enqueued the attribute is just inert metadata.
                echo '<td'
                    . ' data-sek-sections-list-row="' . esc_attr($rowHandle) . '"'
                    . ' data-row-label="' . esc_attr($rowLabel) . '"'
                    . '>';
                echo '<a href="' . esc_url($editUrl) . '">' . esc_html(Strings::get('editLabel')) . '</a> | ';
                echo '<a href="' . esc_url($duplicateUrl) . '">' . esc_html(Strings::get('duplicateLabel')) . '</a> | ';
                echo '<a href="' . esc_url($deleteUrl) . '" onclick="return confirm(\'' . esc_js(Strings::get('confirmDeleteConfig')) . '\')">' . esc_html(Strings::get('deleteLabel')) . '</a>';
                echo '</td>';
                echo '</tr>';
            }

            echo '</tbody></table>';
        }

        echo '</div>';
    }

    public function renderContentTypesPage(): void
    {
        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDeniedForPageAccess')));
        }

        $this->handleAction('postTypes');

        if (!$this->configFileManager->isConfigured()) {
            $this->renderEmptyState();
            return;
        }

        $postTypes = $this->configFileManager->listPostTypes();
        $addNewUrl = admin_url('admin.php?page=sekeditor-config-edit&type=content-type&action=create');

        echo '<div class="wrap">';
        echo '<h1 class="wp-heading-inline">' . esc_html(Strings::get('postTypesLabel')) . '</h1>';
        echo ' <a href="' . esc_url($addNewUrl) . '" class="page-title-action">' . esc_html(Strings::get('addNewLabel')) . '</a>';
        echo '<hr class="wp-header-end">';

        $this->renderAdminNotices();

        if (empty($postTypes)) {
            echo '<p>' . esc_html(Strings::get('noPostTypeConfigsFound')) . '</p>';
        } else {
            echo '<table class="wp-list-table widefat striped fixed">';
            echo '<thead><tr>';
            echo '<th>' . esc_html(Strings::get('filenameColumnHeader')) . '</th>';
            echo '<th>' . esc_html(Strings::get('filePathColumnHeader')) . '</th>';
            echo '<th>' . esc_html(Strings::get('actionsColumnHeader')) . '</th>';
            echo '</tr></thead>';
            echo '<tbody>';

            foreach ($postTypes as $postType) {
                $encodedPath = urlencode($postType['path']);
                $nonce = wp_create_nonce('sekeditor_config_action');

                $editUrl = admin_url('admin.php?page=sekeditor-config-edit&type=content-type&path=' . $encodedPath);
                $duplicateUrl = admin_url('admin.php?page=sekeditor-config-content-types&action=duplicate&file=' . $encodedPath . '&_wpnonce=' . $nonce);
                $deleteUrl = admin_url('admin.php?page=sekeditor-config-content-types&action=delete&file=' . $encodedPath . '&_wpnonce=' . $nonce);

                echo '<tr>';
                echo '<td>' . esc_html(basename($postType['path'])) . '</td>';
                echo '<td>' . esc_html($postType['path']) . '</td>';
                echo '<td>';
                echo '<a href="' . esc_url($editUrl) . '">' . esc_html(Strings::get('editLabel')) . '</a> | ';
                echo '<a href="' . esc_url($duplicateUrl) . '">' . esc_html(Strings::get('duplicateLabel')) . '</a> | ';
                echo '<a href="' . esc_url($deleteUrl) . '" onclick="return confirm(\'' . esc_js(Strings::get('confirmDeleteConfig')) . '\')">' . esc_html(Strings::get('deleteLabel')) . '</a>';
                echo '</td>';
                echo '</tr>';
            }

            echo '</tbody></table>';
        }

        echo '</div>';
    }

    /**
     * Renders the "Help & Resources" hub: a front-door landing page under the
     * Config Editor menu with grouped "Full guide" link-outs into the
     * docs-site plus the same curated editor-tips list DocsHelpTabs puts in
     * the MetaBox Help tab (DocsHelpTabs::editorTips() — the shared source,
     * see its docblock). Pure link-outs: no handleAction(), no isConfigured()
     * gate, no list-table. This page IS the help surface for its own screen,
     * so it gets no load-{suffix} Help-tab registration of its own.
     */
    public function renderHelpResourcesPage(): void
    {
        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDeniedForPageAccess')));
        }

        echo '<div class="wrap">';
        echo '<h1>' . esc_html(Strings::get('helpResourcesLabel')) . '</h1>';
        echo '<p>' . esc_html(Strings::get('helpResourcesIntro')) . '</p>';

        echo '<h2>' . esc_html(Strings::get('helpResourcesDefiningSectionsHeading')) . '</h2>';
        $this->renderDocsLinkParagraph(DocsLinks::get('sekYml'), Strings::get('docsHubSekYmlLinkLabel'));
        $this->renderDocsLinkParagraph(DocsLinks::get('configEditor'), Strings::get('docsHubConfigEditorLinkLabel'));
        $this->renderDocsLinkParagraph(DocsLinks::get('configAndYaml'), Strings::get('docsHubConfigAndYamlLinkLabel'));
        $this->renderDocsLinkParagraph(DocsLinks::get('fieldTypes'), Strings::get('docsHubFieldTypesLinkLabel'));

        echo '<h2>' . esc_html(Strings::get('helpResourcesReferenceHeading')) . '</h2>';
        $this->renderDocsLinkParagraph(DocsLinks::get('fieldTypesCatalogue'), Strings::get('docsHubFieldTypesCatalogueLinkLabel'));
        $this->renderDocsLinkParagraph(DocsLinks::get('configuration'), Strings::get('docsHubConfigurationLinkLabel'));

        echo '<h2>' . esc_html(Strings::get('helpResourcesEditingHeading')) . '</h2>';
        $this->renderDocsLinkParagraph(DocsLinks::get('editingValues'), Strings::get('docsHubEditingValuesLinkLabel'));
        $this->renderDocsLinkParagraph(DocsLinks::get('historyAndClipboard'), Strings::get('docsHubHistoryAndClipboardLinkLabel'));
        $this->renderDocsLinkParagraph(DocsLinks::get('livePreview'), Strings::get('docsHubLivePreviewLinkLabel'));
        $this->renderDocsLinkParagraph(DocsLinks::get('lostValues'), Strings::get('docsHubLostValuesLinkLabel'));
        $this->renderDocsLinkParagraph(DocsLinks::get('composingPages'), Strings::get('docsHubComposingPagesLinkLabel'));

        echo '<h2>' . esc_html(Strings::get('helpResourcesEditorTipsHeading')) . '</h2>';
        foreach (DocsHelpTabs::editorTips() as [$tip, $docsPath]) {
            echo wp_kses_post(DocsHelpTabs::renderTipParagraph($tip, $docsPath));
        }

        echo '</div>';
    }

    /**
     * Renders one "Full guide" link-out paragraph. Shared by every group link
     * on the Help & Resources hub (11 call sites) so the anchor markup and
     * escaping shape stay in exactly one place.
     */
    private function renderDocsLinkParagraph(string $docsPath, string $label): void
    {
        echo '<p><a href="' . esc_url(sekeditor_docs_url($docsPath)) . '" target="_blank" rel="noopener">'
            . esc_html($label) . '</a></p>';
    }

    public function renderEditPage(): void
    {
        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDeniedForPageAccess')));
        }

        // Read-only routing params that choose which config the editor screen loads. The save
        // itself is a POST to admin-post.php that ConfigFormHandler nonce-checks.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only routing param, sanitized, no state change
        $type   = isset($_GET['type']) ? sanitize_text_field(wp_unslash($_GET['type'])) : 'section';
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only routing param, sanitized, no state change
        $path   = isset($_GET['path']) ? sanitize_text_field(wp_unslash($_GET['path'])) : '';
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only routing param, sanitized, no state change
        $action = isset($_GET['action']) ? sanitize_text_field(wp_unslash($_GET['action'])) : 'edit';

        $isCreate = ($action === 'create' || $path === '');

        $this->renderEditorPage($type, $path, $isCreate);
    }

    private function renderEditorPage(string $type, string $path, bool $isCreate): void
    {
        // Load existing data for edit; empty object for create.
        $initialValues = '{}';
        if (!$isCreate && $path !== '') {
            try {
                $cfmType      = ($type === 'content-type') ? 'postTypes' : 'sections';
                $existingData = $this->configFileManager->readFile($path, $cfmType);
                // Transform YAML config structure to editor JSON
                $editorData = $this->transformer->configToEditor($existingData, $type);
                // Inject the current file path so the editor can show it and sync renames.
                $editorData['_filePath'] = $path;
                $initialValues = wp_json_encode($editorData, JSON_HEX_TAG | JSON_HEX_AMP) ?: '{}';
            } catch (\Exception $e) {
                // If the file can't be read, fall back to empty initial values.
                $initialValues = '{}';
            }
        }

        if ($type === 'content-type') {
            $pageTitle = $isCreate ? Strings::get('createNewPostType') : Strings::get('editPostType');
        } else {
            $pageTitle = $isCreate ? Strings::get('createNewSection') : Strings::get('editSection');
        }

        echo '<div class="wrap">';
        echo '<h1>' . esc_html($pageTitle) . '</h1>';

        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';

        wp_nonce_field('sekeditor_config_nonce', 'sekeditor_config_nonce_field');

        echo '<input type="hidden" name="action" value="sekeditor_save_config">';
        echo '<input type="hidden" name="sekeditor_config_action" value="' . esc_attr($isCreate ? 'create' : 'update') . '">';
        echo '<input type="hidden" name="sekeditor_config_type" value="' . esc_attr($type) . '">';
        echo '<input type="hidden" id="sekeditor_config_path" name="sekeditor_config_path" value="' . esc_attr($path) . '">';
        echo '<input type="hidden" name="sekeditor_config_original_path" value="' . esc_attr($path) . '">';

        echo '<div class="sek-editor">';

        $fieldTypeConfigs = $this->loadFieldTypes();

        if ($type === 'content-type') {
            // Content-type editor: use the same data-config / App pipeline as sections.
            // preview and previewDebounce are top-level scalar fields in the inline config.
            $editorConfigData = [
                'fields' => [
                    ['label' => 'Enable Preview',        'handle' => 'preview',          'type' => 'switch'],
                    ['label' => 'Preview Debounce (ms)', 'handle' => 'previewDebounce',  'type' => 'number'],
                    [
                        'label'       => 'File Path',
                        'handle'      => '_filePath',
                        'type'        => 'text',
                        'description' => 'Path relative to the post-types directory (e.g. page.yaml)',
                    ],
                    [
                        'label'    => 'Fields',
                        'handle'   => 'content',
                        'type'     => 'sections',
                        'sections' => 'fieldTypes',
                    ],
                    [
                        'label'       => 'Migrations',
                        'handle'      => 'migrations',
                        'type'        => 'repeater',
                        'description' => 'Declarative migration rules. Each rule renames or deletes orphaned field values at reconciliation time.',
                        'fields'      => [
                            ['label' => 'From',   'handle' => 'from',   'type' => 'text'],
                            ['label' => 'Delete', 'handle' => 'delete', 'type' => 'switch'],
                            [
                                'label'    => 'To',
                                'handle'   => 'to',
                                'type'     => 'migration-path',
                                'showWhen' => ['field' => 'delete', 'value' => false],
                            ],
                        ],
                    ],
                ],
            ];
            echo '<script type="application/json" data-config>' . wp_json_encode($editorConfigData, JSON_HEX_TAG | JSON_HEX_AMP) . '</script>';
        } else {
            // Section editor: pass inline field-type config for the form-driven editor.
            $editorConfigData = [
                'fields' => [
                    ['label' => 'Label',         'handle' => 'label',        'type' => 'text'],
                    ['label' => 'Handle',         'handle' => 'handle',       'type' => 'text'],
                    ['label' => 'Template Path',  'handle' => 'templatePath', 'type' => 'text'],
                    ['label' => 'Category',       'handle' => 'category',     'type' => 'text'],
                    ['label' => 'Icon',           'handle' => 'icon',         'type' => 'text'],
                    [
                        // A section config's top-level `image:` (schema SectionConfig.image) is the thumbnail the
                        // section picker shows. Without this field the editor listed a valid key under Inactive
                        // Fields; the save keeps a key with no field either way (pds-4.5-1).
                        'label'       => 'Image',
                        'handle'      => 'image',
                        'type'        => 'text',
                        'description' => "Thumbnail image URL shown for the section in the section picker.",
                    ],
                    [
                        // A section config's top-level `description:` (schema SectionConfig.description) is shown
                        // under the section's name in the section picker. Without this field the editor treated a
                        // valid key as an orphaned value (an Inactive Fields entry) (pds-4-review M2d).
                        'label'       => 'Description',
                        'handle'      => 'description',
                        'type'        => 'textarea',
                        'description' => "Shown under the section's name in the section picker's list view.",
                    ],
                    [
                        'label'       => 'File Path',
                        'handle'      => '_filePath',
                        'type'        => 'text',
                        'description' => 'Path relative to the sections directory (e.g. content-22.yaml)',
                    ],
                    [
                        'label'    => 'Fields',
                        'handle'   => 'content',
                        'type'     => 'sections',
                        'sections' => 'fieldTypes',
                    ],
                    [
                        'label'       => 'Migrations',
                        'handle'      => 'migrations',
                        'type'        => 'repeater',
                        'description' => 'Declarative migration rules. Each rule renames or deletes orphaned field values at reconciliation time.',
                        'fields'      => [
                            ['label' => 'From',   'handle' => 'from',   'type' => 'text'],
                            ['label' => 'Delete', 'handle' => 'delete', 'type' => 'switch'],
                            [
                                'label'    => 'To',
                                'handle'   => 'to',
                                'type'     => 'migration-path',
                                'showWhen' => ['field' => 'delete', 'value' => false],
                            ],
                        ],
                    ],
                ],
            ];
            echo '<script type="application/json" data-config>' . wp_json_encode($editorConfigData, JSON_HEX_TAG | JSON_HEX_AMP) . '</script>';
        }

        $themeSections = $this->configFileManager->listSections();
        echo '<script type="application/json" data-field-types>' . wp_json_encode(['fieldTypes' => $fieldTypeConfigs, 'sections' => $themeSections], JSON_HEX_TAG | JSON_HEX_AMP) . '</script>';

        // Emit data-cms so the React mount code can read runtime context.
        // postId: 0 — no post is associated with a YAML config edit. `postId` carries
        // no extension meaning; the config editor identifies itself to extensions
        // through the filter context (`screen: config-editor`), and an extension
        // that must hide a tab here answers through its own `extensions` entry.
        // An empty answer serialises as `{}`; a non-array answer degrades to `{}`.
        $extensions = apply_filters('sekeditor/editor_extensions', [], ['screen' => 'config-editor', 'post_id' => 0]);

        // Google Maps key + Map ID: emitted regardless of whether the option
        // is set (empty string when unset) — the React side degrades to a
        // placeholder on an empty key, so the contract is "present, possibly
        // empty," never "absent."
        $googleMapsConfig = Settings::getGoogleMapsConfig();

        $cmsData = [
            'postId' => 0,
            'restUrl' => rest_url(),
            'adminUrl' => admin_url(),
            'nonce' => wp_create_nonce('wp_rest'),
            'capabilities' => [
                'upload_files' => current_user_can('upload_files'),
                'edit_theme_options' => current_user_can('edit_theme_options'),
                'list_users' => current_user_can('list_users'),
                'edit_posts' => current_user_can('edit_posts'),
            ],
            'extensions' => (object) (is_array($extensions) ? $extensions : []),
            'googleMapsKey' => $googleMapsConfig['apiKey'],
            'googleMapsMapId' => $googleMapsConfig['mapId'],
        ];
        echo '<script type="application/json" data-cms>' . wp_json_encode($cmsData, JSON_HEX_TAG | JSON_HEX_AMP) . '</script>';

        echo '<input name="sekeditor_config_data" type="hidden" value="' . esc_attr($initialValues) . '">';
        echo '<div class="sek-editor__root"></div>';
        echo '</div>';

        echo '<p class="submit">';
        echo '<input type="submit" class="button button-primary" value="' . esc_attr(Strings::get('saveButton')) . '">';
        echo '</p>';

        echo '</form>';
        echo '</div>';
    }

    /**
     * Discovers and parses all field-type YAML files from the plugin's
     * bundled `configs/field-types/` directory, merged with the field-type
     * YAMLs of every extension directory registered on the extension registry.
     *
     * The directories are flat (non-recursive) — all field-type YAMLs live
     * directly inside them with no subdirectories. Files that fail to parse,
     * return non-array results, or fail JSON-schema validation are recorded
     * in $this->fieldTypeLoadErrors and excluded from the returned array.
     *
     * Extension field types override free field types on `handle` collision
     * (a defensive guard; not expected in practice at v1), with a debug
     * warning and a `collision` error envelope. A later extension directory
     * overriding an earlier extension directory's handle is silent (last
     * registered wins, like the registry's own handle maps). The cache key
     * encodes the free directory and the joined extension directory list so
     * the cache invalidates correctly if the registered directories change
     * mid-request.
     *
     * @return array An array of parsed field-type config arrays.
     */
    private function loadFieldTypes(): array
    {
        $freeDir = $this->getFieldTypesDirectory();
        $extensionDirs = $this->getExtensionFieldTypesDirectories();

        $cacheKey = $freeDir . '|' . implode('|', $extensionDirs);

        if (array_key_exists($cacheKey, $this->fieldTypesCache)) {
            return $this->fieldTypesCache[$cacheKey];
        }

        // Reset errors for this sweep so repeated calls (e.g. from renderFieldTypeLoadErrors)
        // don't double-accumulate.
        $this->fieldTypeLoadErrors = [];

        // Build the validator once for the whole sweep (amortises schema resolution cost).
        $validator = $this->buildSchemaValidator();

        $freeScan = $this->scanFieldTypesDirectory($freeDir, $validator);
        $freeResults = $freeScan['results'];
        foreach ($freeScan['errors'] as $err) {
            $this->fieldTypeLoadErrors[] = $err;
        }

        // Merge: index free results by handle, then overlay each extension
        // directory's results in registration order.
        $byHandle = $freeResults;

        foreach ($extensionDirs as $extensionDir) {
            $extensionScan = $this->scanFieldTypesDirectory($extensionDir, $validator);
            foreach ($extensionScan['errors'] as $err) {
                $this->fieldTypeLoadErrors[] = $err;
            }

            foreach ($extensionScan['results'] as $handle => $entry) {
                if (is_string($handle) && isset($freeResults[$handle])) {
                    // Preserve the existing collision-warning emission (cross-plugin contract).
                    $this->emitCollisionWarning($handle);
                    // Additionally surface the collision via the error-envelope channel.
                    // 'file' carries the extension file; the free plugin doesn't track per-file
                    // paths in freeResults, so we derive it from the handle for identification.
                    $this->fieldTypeLoadErrors[] = [
                        'file'      => $extensionDir . $handle . '.yaml',
                        'type'      => 'collision',
                        'handle'    => $handle,
                        'otherFile' => $freeDir . $handle . '.yaml',
                    ];
                }
                $byHandle[$handle] = $entry;
            }
        }

        $merged = array_values($byHandle);

        $this->fieldTypesCache[$cacheKey] = $merged;

        return $merged;
    }

    /**
     * Scans a single directory for field-type YAML files and returns a
     * ['results' => array<string, array>, 'errors' => array<int, array>] tuple.
     *
     * Each file is YAML-parsed, type-checked (must be array), and then validated
     * against the bundled field-type.schema.json. Files that fail any check are
     * recorded in 'errors'; only clean files end up in 'results', keyed by handle.
     *
     * The JSON schema is loaded once per sweep (the caller passes a shared $validator
     * that caches the resolved schema across multiple files). When the validator is
     * null (schema file missing or unparseable), schema validation is skipped and
     * only the parse + array-type checks run.
     *
     * No caching at this level — caching is handled by loadFieldTypes().
     *
     * @param string $dir The directory path (with trailing slash).
     * @param \Opis\JsonSchema\Validator|null $validator Shared validator for this sweep, or null to skip schema validation.
     * @return array{results: array<string, array>, errors: array<int, array>}
     */
    private function scanFieldTypesDirectory(string $dir, ?\Opis\JsonSchema\Validator $validator): array
    {
        if (!is_dir($dir)) {
            return ['results' => [], 'errors' => []];
        }

        $results = [];
        $errors  = [];

        $files = glob($dir . '*.yaml') ?: [];
        $ymlFiles = glob($dir . '*.yml') ?: [];
        $allFiles = array_merge($files, $ymlFiles);

        foreach ($allFiles as $filePath) {
            // Step 1: YAML parse.
            try {
                $parsed = \Symfony\Component\Yaml\Yaml::parseFile($filePath);
            } catch (\Symfony\Component\Yaml\Exception\ParseException $e) {
                $errors[] = ['file' => $filePath, 'type' => 'parse', 'error' => $e->getMessage()];
                continue;
            }

            // Step 2: Top-level type check.
            if (!is_array($parsed)) {
                $errors[] = ['file' => $filePath, 'type' => 'parse', 'error' => 'YAML must parse to an array'];
                continue;
            }

            // Step 3: JSON-schema validation.
            if ($validator !== null) {
                // Opis validates against an object graph, not associative arrays.
                $dataObject = json_decode(json_encode($parsed), false);
                $result = $validator->validate($dataObject, 'https://schemas.sek/field-type.schema.json');

                if (!$result->isValid()) {
                    $errorObj = $result->error();
                    $formatter = new \Opis\JsonSchema\Errors\ErrorFormatter();

                    // formatKeyed returns ['/json/pointer' => ['message', ...]] for leaf errors.
                    $keyed = $formatter->formatKeyed($errorObj);

                    if (!empty($keyed)) {
                        // Surface the first (deepest-leaf) error + its JSON Pointer path.
                        $pointer = (string) array_key_first($keyed);
                        $messages = $keyed[$pointer];
                        $message  = is_array($messages) ? (string) reset($messages) : (string) $messages;
                    } else {
                        $pointer = '/';
                        $message = $formatter->formatErrorMessage($errorObj);
                    }

                    $errors[] = [
                        'file'  => $filePath,
                        'type'  => 'schema',
                        'error' => $message,
                        'path'  => $pointer,
                    ];
                    continue;
                }
            }

            // All checks passed — index by handle (or append if no handle).
            $handle = $parsed['handle'] ?? null;
            if ($handle !== null) {
                $results[(string) $handle] = $parsed;
            } else {
                $results[] = $parsed;
            }
        }

        return ['results' => $results, 'errors' => $errors];
    }

    /**
     * Builds an Opis JSON-schema validator pre-loaded with the bundled
     * field-type.schema.json. Returns null when the schema file is missing
     * (defensive — the file is always bundled, but avoids a fatal on corrupt installs).
     *
     * The schema's $id is a relative URI ("./field-type.schema.json") which Opis
     * rejects — override it to the absolute canonical URI used for resolution.
     *
     * @return \Opis\JsonSchema\Validator|null
     */
    private function buildSchemaValidator(): ?\Opis\JsonSchema\Validator
    {
        $schemaPath = dirname(__DIR__) . '/schemas/field-type.schema.json';

        if (!is_file($schemaPath)) {
            return null;
        }

        $schemaData = file_get_contents($schemaPath);
        if ($schemaData === false) {
            return null;
        }

        $schemaObject = json_decode($schemaData, false);
        if (!is_object($schemaObject)) {
            return null;
        }

        // Override the relative $id with the absolute URI we use for resolution.
        // Opis\JsonSchema requires an absolute URI as the schema id; the generated
        // schema emits a relative path ("./field-type.schema.json") which Opis rejects.
        $schemaObject->{'$id'} = 'https://schemas.sek/field-type.schema.json';

        $resolver = new \Opis\JsonSchema\Resolvers\SchemaResolver();
        $resolver->registerRaw($schemaObject, 'https://schemas.sek/field-type.schema.json');

        $loader = new \Opis\JsonSchema\SchemaLoader(null, $resolver, false);

        return new \Opis\JsonSchema\Validator($loader);
    }

    /**
     * Returns the field-type directories that extension plugins registered on
     * the extension registry, in registration order (each with a trailing slash).
     *
     * This is the one seam through which AdminPages reaches the registry, so
     * tests can override it to inject directories. The registry is published at
     * plugins_loaded priority 5; a request before that point has no registry,
     * and the loader then scans the free directory only.
     *
     * @return list<string> Extension field-type directories.
     */
    protected function getExtensionFieldTypesDirectories(): array
    {
        if (!isset($GLOBALS['sekeditor_extension_registry'])) {
            return [];
        }

        return sekeditor_extension_registry()->get_field_types_directories();
    }

    /**
     * Emits a warning when an extension field-type YAML's handle collides with
     * a free plugin field-type YAML's handle (the extension overrides free).
     *
     * Raised through wp_trigger_error(), so it only surfaces when WP_DEBUG is
     * on. Extracted to a protected method so tests can override it via a
     * subclass to spy on collision warnings without triggering a PHP notice.
     *
     * @param string $handle The colliding field-type handle.
     * @return void
     */
    protected function emitCollisionWarning(string $handle): void
    {
        wp_trigger_error(__METHOD__, '[SEK] Extension field-type "' . $handle . '" overrides free plugin field-type with same handle');
    }

    /**
     * Returns the path to the field-types directory.
     *
     * Extracted to a protected method so tests can override it via a subclass
     * to point at a temporary directory for edge-case testing.
     *
     * @return string The directory path (with trailing slash).
     */
    protected function getFieldTypesDirectory(): string
    {
        return dirname(__DIR__) . '/configs/field-types/';
    }

    /**
     * Hooked to admin_notices.
     * Renders one error notice per field-type load failure on the three config-editor pages.
     * Gating follows ConfigFormHandler::renderAdminNotice() exactly: check $_GET['page']
     * against the whitelist and return early for any other admin page.
     */
    public function renderFieldTypeLoadErrors(): void
    {
        // Screen-gate: only fire on the three config-editor admin pages.
        $configPages = ['sekeditor-config', 'sekeditor-config-content-types', 'sekeditor-config-edit'];
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only screen gate compared against a fixed whitelist, no state change
        $page = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';
        if (!in_array($page, $configPages, true)) {
            return;
        }

        // Trigger the load (which populates $this->fieldTypeLoadErrors as a side effect).
        // The existing $fieldTypesCache prevents re-work within the same request.
        $this->loadFieldTypes();

        if (empty($this->fieldTypeLoadErrors)) {
            return;
        }

        foreach ($this->fieldTypeLoadErrors as $error) {
            $type = $error['type'] ?? '';

            // The composed message (translated text plus file/error/path args) is
            // escaped once, at the echo below.
            if ($type === 'parse') {
                $message = Strings::get(
                    'fieldTypeParseError',
                    wp_basename($error['file'] ?? ''),
                    $error['error'] ?? ''
                );
            } elseif ($type === 'schema') {
                $message = Strings::get(
                    'fieldTypeSchemaError',
                    wp_basename($error['file'] ?? ''),
                    $error['error'] ?? '',
                    $error['path'] ?? '/'
                );
            } elseif ($type === 'collision') {
                // 'file' is the extension file (the shadowing definition, from a
                // directory registered through the extension registry);
                // 'otherFile' is the free file (the shadowed definition).
                // An extension overrides free, so the free definition is ignored.
                // Render full paths (without wp_basename) so users can distinguish
                // extension vs free by directory — both files share the {handle}.yaml basename.
                $message = Strings::get(
                    'fieldTypeHandleCollision',
                    $error['handle'] ?? '',
                    $error['otherFile'] ?? '',
                    $error['file'] ?? ''
                );
            } else {
                continue;
            }

            echo '<div class="notice notice-error is-dismissible"><p>' . esc_html($message) . '</p></div>';
        }
    }

    private function renderEmptyState(): void
    {
        echo '<div class="wrap">';
        echo '<h1>' . esc_html(Strings::get('configSetupHeading')) . '</h1>';

        $this->renderStarterInstallCard();

        // When file changes are off, the form's blocked notice carries the docs
        // link instead, so the "fill in the directories below" copy is not shown.
        if ($this->isCreateConfigFileModAllowed()) {
            echo '<p>' . esc_html(Strings::get('configSetupDescription')) . ' ';
            $this->renderConfigSetupDocsLink();
            echo '</p>';
        }

        $this->renderCreateConfigForm();

        echo '</div>';
    }

    /**
     * The "Learn more" link into the .sek.yml docs page. Shared by the empty
     * state and the starter screen's read-only degradation.
     */
    private function renderConfigSetupDocsLink(): void
    {
        echo '<a href="' . esc_url(sekeditor_docs_url(DocsLinks::get('sekYml'))) . '" target="_blank" rel="noopener">'
            . esc_html(Strings::get('learnMoreConfigSetupLabel')) . '</a>';
    }

    /**
     * The .sek.yml creation form (posts to admin_post_sekeditor_create_config).
     * Shared by the empty state and the starter screen's read-only degradation,
     * so the markup lives in one place.
     *
     * When file changes are turned off (DISALLOW_FILE_MODS, or a
     * `file_mod_allowed` filter returning false for this context) it renders a
     * notice in place of the form, so neither caller offers a submit that
     * handleCreateConfig() would refuse.
     */
    private function renderCreateConfigForm(): void
    {
        if (!$this->isCreateConfigFileModAllowed()) {
            echo '<div class="notice notice-warning inline sek-create-config-blocked"><p>'
                . esc_html(Strings::get('createConfigFileModsDisallowed')) . ' ';
            $this->renderConfigSetupDocsLink();
            echo '</p></div>';
            return;
        }

        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
        wp_nonce_field('sekeditor_create_config_nonce', 'sekeditor_create_config_nonce_field');
        echo '<input type="hidden" name="action" value="sekeditor_create_config">';

        echo '<table class="form-table" role="presentation">';
        echo '<tbody>';

        echo '<tr>';
        echo '<th scope="row"><label for="sekeditor_sections_dir">' . esc_html(Strings::get('sectionsDirectoryLabel')) . '</label></th>';
        echo '<td><input type="text" id="sekeditor_sections_dir" name="sekeditor_sections_dir" value="' . esc_attr('resources/views/blocks') . '" class="regular-text">';
        echo '<p class="description">' . esc_html(Strings::get('sectionsDirectoryDescription')) . '</p>';
        echo '</td>';
        echo '</tr>';

        echo '<tr>';
        echo '<th scope="row"><label for="sekeditor_post_types_dir">' . esc_html(Strings::get('postTypesDirectoryLabel')) . '</label></th>';
        echo '<td><input type="text" id="sekeditor_post_types_dir" name="sekeditor_post_types_dir" value="' . esc_attr('config/post-types') . '" class="regular-text">';
        echo '<p class="description">' . esc_html(Strings::get('postTypesDirectoryDescription')) . '</p>';
        echo '</td>';
        echo '</tr>';

        echo '</tbody>';
        echo '</table>';

        echo '<p class="submit">';
        echo '<input type="submit" class="button button-primary" value="' . esc_attr(Strings::get('createConfigButton')) . '">';
        echo '</p>';

        echo '</form>';
    }

    /**
     * Whether the manual setup form may write .sek.yml into the theme. Mirrors
     * StarterInstaller's wp_is_file_mod_allowed() blocker, with its own context.
     */
    private function isCreateConfigFileModAllowed(): bool
    {
        return wp_is_file_mod_allowed(self::CREATE_CONFIG_FILE_MOD_CONTEXT);
    }

    /**
     * Hooked to admin_post_sekeditor_create_config.
     * Handles the initial .sek.yml creation form submission.
     */
    public function handleCreateConfig(): void
    {
        // Step 1: Nonce verification
        if (
            !isset($_POST['sekeditor_create_config_nonce_field'])
            || !wp_verify_nonce(
                sanitize_text_field(wp_unslash($_POST['sekeditor_create_config_nonce_field'])),
                'sekeditor_create_config_nonce'
            )
        ) {
            wp_die(esc_html(Strings::get('securityCheckFailed')));
        }

        // Step 2: Capability check
        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDenied')));
        }

        // Step 2b: File changes must be allowed before anything is written into
        // the theme (the form is not rendered then, but a direct POST still lands here).
        if (!$this->isCreateConfigFileModAllowed()) {
            $msg = Strings::get('createConfigFileModsDisallowed');
            wp_safe_redirect(admin_url('admin.php?page=sekeditor-config&notice=error&message=' . urlencode($msg)));
            $this->terminate();
            return;
        }

        // Step 3: Read and sanitize inputs
        $sectionsDir  = sanitize_text_field(wp_unslash($_POST['sekeditor_sections_dir'] ?? ''));
        $postTypesDir = sanitize_text_field(wp_unslash($_POST['sekeditor_post_types_dir'] ?? ''));

        // Step 4: Validate paths
        $validationError = $this->validateDirectoryPath($sectionsDir, Strings::get('sectionsDirectoryLabel'));
        if ($validationError !== null) {
            wp_safe_redirect(admin_url('admin.php?page=sekeditor-config&notice=error&message=' . urlencode($validationError)));
            $this->terminate();
            return;
        }

        $validationError = $this->validateDirectoryPath($postTypesDir, Strings::get('postTypesDirectoryLabel'));
        if ($validationError !== null) {
            wp_safe_redirect(admin_url('admin.php?page=sekeditor-config&notice=error&message=' . urlencode($validationError)));
            $this->terminate();
            return;
        }

        // Step 5: Build the .sek.yml content
        $config = ['sections' => $sectionsDir, 'postTypes' => $postTypesDir];
        $yaml   = \Symfony\Component\Yaml\Yaml::dump($config);

        // Step 6: Write the file
        $configPath = apply_filters('sekeditor/theme_directory', get_template_directory()) . '/.sek.yml';

        if (file_exists($configPath)) {
            $msg = Strings::get('sekYmlAlreadyExists');
            wp_safe_redirect(admin_url('admin.php?page=sekeditor-config&notice=error&message=' . urlencode($msg)));
            $this->terminate();
            return;
        }

        // Suppress the PHP warning — we check the return value to detect failure.
        $result     = @file_put_contents($configPath, $yaml);

        if ($result === false) {
            $msg = Strings::get('couldNotWriteSekYml');
            wp_safe_redirect(admin_url('admin.php?page=sekeditor-config&notice=error&message=' . urlencode($msg)));
            $this->terminate();
            return;
        }

        // No explicit chmod: the file keeps the host's default file mode, the same
        // as every config YAML ConfigFileManager writes into the theme.

        // Step 7: Create directories (non-fatal). wp_mkdir_p() is recursive and
        // applies the parent directory's permissions.
        $themeDir = apply_filters('sekeditor/theme_directory', get_template_directory());
        $sectionsPath  = $themeDir . '/' . $sectionsDir;
        $postTypesPath = $themeDir . '/' . $postTypesDir;

        if (!is_dir($sectionsPath)) {
            wp_mkdir_p($sectionsPath);
        }

        if (!is_dir($postTypesPath)) {
            wp_mkdir_p($postTypesPath);
        }

        // Step 8: Redirect with success notice
        wp_safe_redirect(admin_url('admin.php?page=sekeditor-config&notice=config_created'));
        $this->terminate();
    }

    /**
     * Validates a directory path submitted via the create-config form.
     * Returns an error message string on failure, or null on success.
     */
    private function validateDirectoryPath(string $path, string $fieldLabel): ?string
    {
        if ($path === '') {
            return Strings::get('directoryPathEmpty', $fieldLabel);
        }

        if (str_starts_with($path, '/')) {
            return Strings::get('directoryPathNotRelative', $fieldLabel);
        }

        if ($path === '.' || $path === '~' || str_starts_with($path, '~/')) {
            return Strings::get('directoryPathNotValid', $fieldLabel);
        }

        // Reject control characters
        if (preg_match('/[\x00-\x1f\x7f]/', $path)) {
            return Strings::get('directoryPathInvalidChars', $fieldLabel);
        }

        // Reject .. segments
        $parts = explode('/', str_replace('\\', '/', $path));
        foreach ($parts as $part) {
            if ($part === '..') {
                return Strings::get('directoryPathTraversal', $fieldLabel);
            }
        }

        return null;
    }

    /**
     * Renders the "Import demo content" panel on the sections list page — the
     * one-click operator surface for `DemoImporter` (skt-7-1). Theme-agnostic:
     * it operates on whichever theme is active via the shared `$configLoader`
     * instance `DemoImporter` was constructed with, so it works identically
     * with either starter-kit theme.
     *
     * Silently renders nothing when no `DemoImporter` was injected (e.g. an
     * older call site, or a test double) — this panel is additive, not a hard
     * dependency of the sections page.
     */
    private function renderDemoContentPanel(): void
    {
        if ($this->demoImporter === null) {
            return;
        }

        $isImported = $this->demoImporter->isImported();
        $postAction = admin_url('admin-post.php');

        echo '<div class="sek-demo-content-panel" style="margin:16px 0;padding:12px 16px;background:#fff;border:1px solid #c3c4c7;">';
        echo '<h2>' . esc_html(Strings::get('demoContentSectionHeading')) . '</h2>';
        echo '<p>' . esc_html(Strings::get('demoContentSectionDescription')) . '</p>';

        if ($this->starterInstaller !== null && $this->starterInstaller->isInstalled()) {
            // While a demo-sections install exists the theme runs the two-section
            // starter config, which the showcase fixture cannot import against, so
            // Import is not offered. Remove (below) stays for an imported showcase.
            echo '<p>' . esc_html(Strings::get('demoImportUnavailableWhileStarterInstalled')) . '</p>';
        } else {
            // Import / Re-import: always posted, regardless of state — DemoImporter::import()
            // is itself idempotent (skt-7-1), so a "Re-import" click while already seeded is a
            // safe no-op that reports "already imported" rather than double-seeding.
            echo '<form method="post" action="' . esc_url($postAction) . '" style="display:inline-block;margin-right:8px;">';
            wp_nonce_field('sekeditor_import_demo', 'sekeditor_import_demo_nonce');
            echo '<input type="hidden" name="action" value="sekeditor_import_demo">';
            $importLabel = $isImported ? Strings::get('demoReimportButtonLabel') : Strings::get('demoImportButtonLabel');
            $importClass = $isImported ? 'button' : 'button button-primary';
            echo '<input type="submit" class="' . esc_attr($importClass) . '" value="' . esc_attr($importLabel) . '">';
            echo '</form>';
        }

        // Remove is only ever reachable via this explicit, opt-in button — it never
        // fires automatically (research pitfall: no theme-switch/deactivation hook).
        if ($isImported) {
            echo '<form method="post" action="' . esc_url($postAction) . '" style="display:inline-block;">';
            wp_nonce_field('sekeditor_remove_demo', 'sekeditor_remove_demo_nonce');
            echo '<input type="hidden" name="action" value="sekeditor_remove_demo">';
            echo '<input type="submit" class="button" value="' . esc_attr(Strings::get('demoRemoveButtonLabel')) . '"'
                . ' onclick="return confirm(\'' . esc_js(Strings::get('demoRemoveConfirm')) . '\')">';
            echo '</form>';
        }

        echo '</div>';
    }

    // -------------------------------------------------------------------
    // First-run demo sections install: the empty-state card, the
    // installed panel, and the hidden sekeditor-starter-install screen. Every
    // path no-ops when no StarterInstaller was injected. The screen only
    // displays StarterInstaller's own data (plan(), manifest(),
    // manifestMatchesTheme()); the writes happen in DemoContentHandler.
    // -------------------------------------------------------------------

    /**
     * Hooked as the callback of the hidden sekeditor-starter-install page. Install
     * mode (the default) itemises plan() behind a Confirm form, or degrades to
     * the blockers plus the create-config form; remove mode itemises the
     * install manifest behind a Confirm form.
     */
    public function renderStarterInstallPage(): void
    {
        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDeniedForPageAccess')));
        }

        if ($this->starterInstaller === null) {
            return;
        }

        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only routing param, sanitized, no state change
        $mode = isset($_GET['mode']) ? sanitize_key(wp_unslash($_GET['mode'])) : 'install';

        echo '<div class="wrap">';
        if ($mode === 'remove') {
            echo '<h1>' . esc_html(Strings::get('starterRemoveLinkLabel')) . '</h1>';
            $this->renderStarterRemoveScreen($this->starterInstaller);
        } else {
            echo '<h1>' . esc_html(Strings::get('starterInstallHeading')) . '</h1>';
            $this->renderStarterInstallScreen($this->starterInstaller);
        }
        echo '</div>';
    }

    private function renderStarterInstallScreen(StarterInstaller $installer): void
    {
        try {
            $plan = $installer->plan();
        } catch (\RuntimeException $e) {
            echo '<div class="notice notice-error inline"><p>' . esc_html(Strings::get('starterPlanFailed', $e->getMessage())) . '</p></div>';
            $this->renderStarterManualSetup();
            return;
        }

        if ($plan['blockers'] !== []) {
            // Read-only / unsafe environment: list the reasons, offer no Confirm,
            // and fall back to the existing manual setup instructions. The intro
            // and the itemised changes are not shown: nothing will be changed.
            echo '<div class="notice notice-warning inline sek-starter-blockers"><p>' . esc_html(Strings::get('starterBlockersIntro')) . '</p>';
            echo '<ul style="list-style:disc;padding-left:2em;">';
            foreach ($this->alreadyInstalledFirst($plan['blockers']) as $blocker) {
                echo '<li>';
                $this->renderStarterBlocker($installer, $blocker);
                echo '</li>';
            }
            echo '</ul></div>';
            $this->renderStarterManualSetup();
            return;
        }

        echo '<p>' . esc_html(Strings::get('starterInstallIntro', $installer->targetThemeName())) . '</p>';

        echo '<ul class="sek-starter-plan" style="list-style:disc;padding-left:2em;">';
        foreach ($plan['items'] as $item) {
            echo '<li>' . esc_html($this->starterItemLabel((string) ($item['type'] ?? '')));
            if (isset($item['path']) && $item['path'] !== '') {
                echo ' <code>' . esc_html((string) $item['path']) . '</code>';
            }
            echo '</li>';
        }
        echo '</ul>';

        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
        wp_nonce_field('sekeditor_install_starter', 'sekeditor_install_starter_nonce');
        echo '<input type="hidden" name="action" value="sekeditor_install_starter">';

        if (!empty($plan['pagePhpEditOffered'])) {
            // Opt-in only: rendered unchecked, and only when plan() detected exactly
            // one bare the_content() call in the theme's page.php.
            echo '<p><label><input type="checkbox" name="sekeditor_starter_edit_page_php" value="1"> '
                . esc_html(Strings::get('starterPagePhpEditLabel')) . '</label></p>';
            echo '<p class="description">' . esc_html(Strings::get('starterPagePhpEditDescription')) . '</p>';
        }

        echo '<p class="submit">';
        echo '<input type="submit" class="button button-primary" value="' . esc_attr(Strings::get('starterConfirmInstallButton')) . '"> ';
        echo '<a class="button" href="' . esc_url(admin_url('admin.php?page=sekeditor-config')) . '">' . esc_html(Strings::get('starterCancelLabel')) . '</a>';
        echo '</p>';
        echo '</form>';
    }

    private function renderStarterRemoveScreen(StarterInstaller $installer): void
    {
        $sectionsUrl = admin_url('admin.php?page=sekeditor-config');
        $manifest = $installer->manifest();

        if ($manifest === null) {
            echo '<p>' . esc_html(Strings::get('starterNothingInstalled')) . '</p>';
            echo '<p><a href="' . esc_url($sectionsUrl) . '">' . esc_html(Strings::get('starterBackToSectionsLabel')) . '</a></p>';
            return;
        }

        $themeName = $installer->installedThemeName();

        if (!$installer->manifestMatchesTheme()) {
            // The manifest records another theme: removal would refuse with
            // theme-mismatch, so offer no Confirm and say where to go instead.
            echo '<div class="notice notice-warning inline"><p>' . esc_html(Strings::get('starterRemoveOtherTheme', $themeName)) . '</p></div>';
            echo '<p><a href="' . esc_url($sectionsUrl) . '">' . esc_html(Strings::get('starterBackToSectionsLabel')) . '</a></p>';
            return;
        }

        echo '<p>' . esc_html(Strings::get('starterRemoveIntro', $themeName)) . '</p>';

        echo '<ul class="sek-starter-removal" style="list-style:disc;padding-left:2em;">';
        $files = is_array($manifest['files'] ?? null) ? array_keys($manifest['files']) : [];
        foreach ($files as $path) {
            echo '<li>' . esc_html(Strings::get('starterRemoveItemFile')) . ' <code>' . esc_html((string) $path) . '</code></li>';
        }
        $dirs = is_array($manifest['createdDirs'] ?? null) ? $manifest['createdDirs'] : [];
        foreach ($dirs as $dir) {
            echo '<li>' . esc_html(Strings::get('starterRemoveItemDir')) . ' <code>' . esc_html((string) $dir) . '</code></li>';
        }
        if (is_array($manifest['pagePhp'] ?? null)) {
            echo '<li>' . esc_html(Strings::get('starterRemoveItemPagePhp')) . '</li>';
        }
        $pageId = $this->starterDemoPageId();
        if ($pageId > 0 && get_post($pageId)) {
            echo '<li>' . esc_html(Strings::get('starterRemoveItemDemoPage', get_the_title($pageId))) . '</li>';
        }
        echo '</ul>';
        echo '<p class="description">' . esc_html(Strings::get('starterRemoveKeptNote')) . '</p>';

        echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '">';
        wp_nonce_field('sekeditor_remove_starter', 'sekeditor_remove_starter_nonce');
        echo '<input type="hidden" name="action" value="sekeditor_remove_starter">';
        echo '<p class="submit">';
        echo '<input type="submit" class="button button-primary" value="' . esc_attr(Strings::get('starterConfirmRemoveButton')) . '"> ';
        echo '<a class="button" href="' . esc_url($sectionsUrl) . '">' . esc_html(Strings::get('starterCancelLabel')) . '</a>';
        echo '</p>';
        echo '</form>';
    }

    /**
     * The "Install demo sections" card on the empty state. In the kept-files
     * state (an earlier removal kept edited files and deleted the untouched
     * .sek.yml, so the theme is unconfigured while the install record for
     * this theme remains) it links to the remove-mode screen instead.
     */
    private function renderStarterInstallCard(): void
    {
        if ($this->starterInstaller === null) {
            return;
        }

        echo '<div class="sek-starter-install-card" style="margin:16px 0;padding:12px 16px;background:#fff;border:1px solid #c3c4c7;">';

        if ($this->starterInstaller->isInstalled() && $this->starterInstaller->manifestMatchesTheme()) {
            $description = $this->starterDemoPageId() > 0
                ? Strings::get('starterBlockerAlreadyInstalled')
                : Strings::get('starterKeptFilesCardDescription');
            echo '<h2>' . esc_html(Strings::get('starterInstalledPanelHeading')) . '</h2>';
            echo '<p>' . esc_html($description) . '</p>';
            echo '<p><a class="button" href="' . esc_url($this->starterScreenUrl('remove')) . '">' . esc_html(Strings::get('starterRemoveLinkLabel')) . '</a></p>';
        } else {
            echo '<h2>' . esc_html(Strings::get('starterInstallHeading')) . '</h2>';
            echo '<p>' . esc_html(Strings::get('starterInstallCardDescription')) . '</p>';
            echo '<p><a class="button button-primary" href="' . esc_url($this->starterScreenUrl()) . '">' . esc_html(Strings::get('starterInstallCardLink')) . '</a></p>';
        }

        echo '</div>';
    }

    /**
     * The "Demo sections" panel on the configured Sections page, shown while
     * an install record exists: View demo page (only while the importer still
     * records the page) and Remove demo install.
     */
    private function renderStarterInstalledPanel(): void
    {
        if ($this->starterInstaller === null || !$this->starterInstaller->isInstalled()) {
            return;
        }

        echo '<div class="sek-starter-installed-panel" style="margin:16px 0;padding:12px 16px;background:#fff;border:1px solid #c3c4c7;">';
        echo '<h2>' . esc_html(Strings::get('starterInstalledPanelHeading')) . '</h2>';
        echo '<p>' . esc_html(Strings::get('starterInstalledPanelDescription')) . '</p>';
        echo '<p>';
        $pageId = $this->starterDemoPageId();
        $permalink = $pageId > 0 ? get_permalink($pageId) : false;
        if ($permalink) {
            echo '<a class="button" href="' . esc_url($permalink) . '">' . esc_html(Strings::get('starterViewDemoPageLabel')) . '</a> ';
        }
        echo '<a class="button" href="' . esc_url($this->starterScreenUrl('remove')) . '">' . esc_html(Strings::get('starterRemoveLinkLabel')) . '</a>';
        echo '</p>';
        echo '</div>';
    }

    /**
     * One blocker's reason. `already-installed` names the recorded theme when
     * the manifest records another one (manifestMatchesTheme() decides, never a
     * comparison here), and otherwise links to the remove-mode screen.
     *
     * @param array{code?: string, path?: ?string} $blocker
     */
    private function renderStarterBlocker(StarterInstaller $installer, array $blocker): void
    {
        $code = (string) ($blocker['code'] ?? '');
        $path = is_string($blocker['path'] ?? null) ? $blocker['path'] : '';

        if ($code === 'already-installed') {
            if (!$installer->manifestMatchesTheme()) {
                echo esc_html(Strings::get('starterBlockerAlreadyInstalledOtherTheme', $installer->installedThemeName()));
                return;
            }
            // A manifest whose demo page is no longer recorded is one that only
            // lists files an earlier removal kept because they were edited.
            $message = $this->starterDemoPageId() > 0
                ? Strings::get('starterBlockerAlreadyInstalled')
                : Strings::get('starterBlockerAlreadyInstalledKeptFiles');
            echo esc_html($message) . ' <a href="' . esc_url($this->starterScreenUrl('remove')) . '">'
                . esc_html(Strings::get('starterRemoveLinkLabel')) . '</a>';
            return;
        }

        $message = match ($code) {
            'no-theme-dir' => Strings::get('starterBlockerNoThemeDir'),
            'block-theme' => Strings::get('starterBlockerSiteEditorTheme', $path),
            'filesystem-method' => Strings::get('starterBlockerFilesystemMethod'),
            'file-mods-disallowed' => Strings::get('starterBlockerFileModsDisallowed'),
            'target-exists' => Strings::get('starterBlockerTargetExists', $path),
            'config-dir-occupied' => Strings::get('starterBlockerConfigDirOccupied', $path),
            default => Strings::get('starterBlockerUnknown', $path !== '' ? $code . ': ' . $path : $code),
        };
        echo esc_html($message);
    }

    /**
     * The read-only degradation: the existing manual setup instructions (docs
     * link plus the create-config form) in place of a Confirm button.
     */
    private function renderStarterManualSetup(): void
    {
        // With file changes off, the "create the config file below" intro would
        // be untrue: the form's blocked notice (with the docs link) replaces it.
        if ($this->isCreateConfigFileModAllowed()) {
            echo '<p>' . esc_html(Strings::get('starterManualSetupIntro')) . ' ';
            $this->renderConfigSetupDocsLink();
            echo '</p>';
        }
        $this->renderCreateConfigForm();
    }

    private function starterItemLabel(string $type): string
    {
        return match ($type) {
            'config' => Strings::get('starterItemConfig'),
            'section' => Strings::get('starterItemSection'),
            'post-type' => Strings::get('starterItemPostType'),
            'page-template' => Strings::get('starterItemPageTemplate'),
            'page-php-edit' => Strings::get('starterItemPagePhpEdit'),
            'demo-content' => Strings::get('starterItemDemoContent'),
            default => $type,
        };
    }

    /**
     * Blockers with `already-installed` moved to the front (it explains the
     * target-exists entries that follow it), otherwise in plan() order.
     *
     * @param list<array{code: string, path: ?string}> $blockers
     * @return list<array{code: string, path: ?string}>
     */
    private function alreadyInstalledFirst(array $blockers): array
    {
        $first = [];
        $rest = [];
        foreach ($blockers as $blocker) {
            if (($blocker['code'] ?? '') === 'already-installed') {
                $first[] = $blocker;
            } else {
                $rest[] = $blocker;
            }
        }
        return array_merge($first, $rest);
    }

    private function starterScreenUrl(string $mode = 'install'): string
    {
        $url = admin_url('admin.php?page=' . self::STARTER_SCREEN_SLUG);
        return $mode === 'remove' ? add_query_arg('mode', 'remove', $url) : $url;
    }

    /**
     * The starter demo page id from the importer's record (the authoritative
     * one), or 0 when none is recorded or no importer was injected.
     */
    private function starterDemoPageId(): int
    {
        return $this->demoImporter !== null ? $this->demoImporter->pageId(DemoDescriptor::starter()) : 0;
    }

    private function renderAdminNotices(): void
    {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only notice selector compared against fixed values, no state change
        $notice = isset($_GET['notice']) ? sanitize_text_field(wp_unslash($_GET['notice'])) : '';

        if ($notice === 'deleted') {
            echo '<div class="notice notice-success is-dismissible"><p>' . esc_html(Strings::get('configFileDeletedSuccessfully')) . '</p></div>';
        } elseif ($notice === 'duplicated') {
            echo '<div class="notice notice-success is-dismissible"><p>' . esc_html(Strings::get('configFileDuplicatedSuccessfully')) . '</p></div>';
        } elseif ($notice === 'config_created') {
            echo '<div class="notice notice-success is-dismissible"><p>' . esc_html(Strings::get('sekYmlCreatedSuccessfully')) . '</p></div>';
        } elseif ($notice === 'error') {
            // The redirects that set ?message= encode it once (urlencode()/rawurlencode()) and PHP
            // decodes $_GET once, so no further urldecode() is applied.
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only notice text, sanitized and escaped, no state change
            $message = isset($_GET['message']) ? sanitize_text_field(wp_unslash($_GET['message'])) : Strings::get('anErrorOccurred');
            echo '<div class="notice notice-error is-dismissible"><p>' . esc_html($message) . '</p></div>';
        }
    }

    private function handleAction(string $type): void
    {
        // The action is a fixed slug ('delete' / 'duplicate'), so sanitize_key() fits its shape.
        $action = isset($_GET['action']) ? sanitize_key(wp_unslash($_GET['action'])) : '';

        if ($action !== 'delete' && $action !== 'duplicate') {
            return;
        }

        if (
            !isset($_GET['_wpnonce'])
            || !wp_verify_nonce(sanitize_text_field(wp_unslash($_GET['_wpnonce'])), 'sekeditor_config_action')
        ) {
            wp_die(esc_html(Strings::get('securityCheckFailed')));
        }

        if (!current_user_can('manage_options')) {
            wp_die(esc_html(Strings::get('permissionDeniedForAction')));
        }

        // The list-table link builders urlencode() the path once and PHP decodes $_GET once,
        // so the value is already decoded here; a second urldecode() would turn '+' into a space.
        $file = isset($_GET['file']) ? sanitize_text_field(wp_unslash($_GET['file'])) : '';

        if (empty($file)) {
            wp_die(esc_html(Strings::get('noFileSpecified')));
        }

        $redirectPage = $type === 'sections' ? 'sekeditor-config' : 'sekeditor-config-content-types';
        $redirectUrl = admin_url('admin.php?page=' . $redirectPage);

        if ($action === 'delete') {
            try {
                $this->configFileManager->deleteFile($file, $type);
                $redirectUrl = add_query_arg('notice', 'deleted', $redirectUrl);
            } catch (\Exception $e) {
                $redirectUrl = add_query_arg(['notice' => 'error', 'message' => rawurlencode($e->getMessage())], $redirectUrl);
            }
            wp_safe_redirect($redirectUrl);
            $this->terminate();
        }

        if ($action === 'duplicate') {
            try {
                $baseName = pathinfo($file, PATHINFO_FILENAME);
                $newHandle = $baseName . '-copy';
                $this->configFileManager->duplicateFile($file, $newHandle, $type);
                $redirectUrl = add_query_arg('notice', 'duplicated', $redirectUrl);
            } catch (\Exception $e) {
                $redirectUrl = add_query_arg(['notice' => 'error', 'message' => rawurlencode($e->getMessage())], $redirectUrl);
            }
            wp_safe_redirect($redirectUrl);
            $this->terminate();
        }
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
