<?php

namespace SEKEditor;

use SEKEditor\Core\Support\ArrayRegistry;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * User-facing strings for the Section Editor Kit (free) plugin — AdminPages,
 * ConfigLoader, ConfigFileManager, ConfigFormHandler, AssetLoader, MetaBox.
 *
 * Resolved through the shared ArrayRegistry strict getter: `Strings::get('key')`
 * for a constant entry, or `Strings::get('key', ...$args)` for a parameterized
 * or plural entry backed by a closure. Entries are grouped into per-domain array
 * methods — mirroring the banner grouping below by consuming class/surface —
 * merged together by `entries()`. The reshape (srf-4-1/4-2/4-3,
 * string-registry-and-php-floor) is complete: every entry across all 17 group
 * methods is a keyed array/closure behind ArrayRegistry's strict getter — no
 * `public static function` registry method remains on this class. See each
 * slice's generator handoff for the migration record.
 *
 * `__()` is a runtime call — the gettext call lives INSIDE each array value (or
 * closure body, for parameterised/plural entries) with the literal and the
 * plugin's text domain inline, so `.pot` extraction tooling (which parses
 * literals, not variables) still sees a real gettext call site. Interpolated
 * messages use `sprintf()` and plural messages use `_n()`, both with the
 * placeholder(s) inside the literal — the gettext-canonical shape for
 * parameterised/plural strings, stored as closures so that shape survives the
 * reshape unchanged.
 *
 * Escaping stays at each output call site (esc_html(), esc_attr(), esc_js()
 * as the context demands) — this class returns unescaped translated strings.
 *
 * See the sba-3-3 generator handoff for the extraction/disposition record.
 *
 * Every gettext call passes the text domain as the literal 'section-editor-kit'
 * (not a constant): the WordPress i18n sniffs and string-extraction tooling
 * only accept a single string literal as the domain argument.
 *
 * LOCALISED-INSTALL NOTE (Phase 3 review L1): consolidating every free-plugin
 * string onto the plugin's own text domain removed the incidental WP-core `'default'`-domain
 * fallback that previously-domainless calls borrowed for common admin strings
 * (`Add New`, `Edit`, `Delete`, `Category`, `Actions`, `Handle`, `Label`, …).
 * This is byte-identical in English (the phase contract) but means those strings
 * render in English on a non-English admin until this plugin ships its own
 * translations. Whoever authors the eventual `.pot` must include entries for
 * these common strings — they no longer inherit core translations.
 */
class Strings
{
    use ArrayRegistry;

    /**
     * The merged registry of every group's entries across the 18 group
     * methods below: the 17 from the reshape (srf-4-1's 8 + srf-4-2's 4 +
     * srf-4-3's 5) plus starterInstallMessages(). Keys must be unique across
     * every group: array_merge() silently keeps only the last duplicate.
     *
     * Built fresh on every call (never memoized) — see ArrayRegistry's
     * entries() contract: a cached array would freeze translated bytes and
     * break switch_to_locale().
     *
     * @return array<string, string|\Closure>
     */
    protected static function entries(): array
    {
        return array_merge(
            self::menuPageTitles(),
            self::capabilitySecurityMessages(),
            self::sectionsAndPostTypesListTable(),
            self::editorPageTitlesAndSave(),
            self::emptyStateConfigForm(),
            self::createConfigNotices(),
            self::adminNoticeMessages(),
            self::fieldTypeLoadErrorMessages(),
            self::errorPrefixMessages(),
            self::configFormHandlerMessages(),
            self::assetLoaderMessages(),
            self::metaBoxMessages(),
            self::googleMapsSettingsMessages(),
            self::demoContentMessages(),
            self::docsHelpTabsMessages(),
            self::learnMoreLabels(),
            self::helpResourcesHubMessages(),
            self::starterInstallMessages()
        );
    }

    // -------------------------------------------------------------------
    // AdminPages.php — menu/page titles
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function menuPageTitles(): array
    {
        return [
            'pageTitle' => __('SEK Config Editor', 'section-editor-kit'),
            'menuTitle' => __('Config Editor', 'section-editor-kit'),
            /** Shared by the Sections submenu title and the Sections list h1. */
            'sectionsLabel' => __('Sections', 'section-editor-kit'),
            /** Shared by the Post Types submenu title and the Post Types list h1. */
            'postTypesLabel' => __('Post Types', 'section-editor-kit'),
            'editConfigFileTitle' => __('Edit Configuration File', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php — capability / security messages
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function capabilitySecurityMessages(): array
    {
        return [
            'permissionDeniedForPageAccess' => __('You do not have sufficient permissions to access this page.', 'section-editor-kit'),
            'permissionDeniedForAction' => __('You do not have sufficient permissions to perform this action.', 'section-editor-kit'),
            /** Bare variant used by AdminPages::handleCreateConfig(), ConfigFormHandler::handleSubmission(), and DemoContentHandler's import/remove handlers; distinct wording from permissionDeniedForPageAccess. */
            'permissionDenied' => __('Insufficient permissions.', 'section-editor-kit'),
            /** Shared by AdminPages::handleAction()'s nonce check, AdminPages::handleCreateConfig()'s nonce check, ConfigFormHandler::handleSubmission(), and DemoContentHandler's import/remove nonce checks. */
            'securityCheckFailed' => __('Security check failed.', 'section-editor-kit'),
            'noFileSpecified' => __('No file specified.', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php — Sections / Post Types list tables
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function sectionsAndPostTypesListTable(): array
    {
        return [
            'addNewLabel' => __('Add New', 'section-editor-kit'),
            'noSectionConfigsFound' => __('No section configs found.', 'section-editor-kit'),
            'noPostTypeConfigsFound' => __('No post type configs found.', 'section-editor-kit'),
            'handleColumnHeader' => __('Handle', 'section-editor-kit'),
            'labelColumnHeader' => __('Label', 'section-editor-kit'),
            /** Shared by the Sections and Post Types list tables. */
            'categoryColumnHeader' => __('Category', 'section-editor-kit'),
            'filePathColumnHeader' => __('File Path', 'section-editor-kit'),
            'filenameColumnHeader' => __('Filename', 'section-editor-kit'),
            /** Shared by the Sections and Post Types list tables. */
            'actionsColumnHeader' => __('Actions', 'section-editor-kit'),
            /** Shared by the Sections and Post Types list tables. */
            'editLabel' => __('Edit', 'section-editor-kit'),
            /** Shared by the Sections and Post Types list tables. */
            'duplicateLabel' => __('Duplicate', 'section-editor-kit'),
            /** Shared by the Sections and Post Types list tables. */
            'deleteLabel' => __('Delete', 'section-editor-kit'),
            /** esc_js()'d confirm() dialog text; shared by both list tables' delete links. */
            'confirmDeleteConfig' => __('Are you sure you want to delete this config?', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php — renderEditorPage() titles and the Save button
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function editorPageTitlesAndSave(): array
    {
        return [
            'createNewPostType' => __('Create New Post Type', 'section-editor-kit'),
            'editPostType' => __('Edit Post Type', 'section-editor-kit'),
            'createNewSection' => __('Create New Section', 'section-editor-kit'),
            'editSection' => __('Edit Section', 'section-editor-kit'),
            'saveButton' => __('Save Config', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php — renderEmptyState() (.sek.yml creation form)
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function emptyStateConfigForm(): array
    {
        return [
            'configSetupHeading' => __('SEK Config Editor Setup', 'section-editor-kit'),
            'configSetupDescription' => __(
                'No .sek.yml configuration file was found in your active theme. Fill in the directories below to create one and get started.',
                'section-editor-kit'
            ),
            'sectionsDirectoryLabel' => __('Sections Directory', 'section-editor-kit'),
            'sectionsDirectoryDescription' => __('Relative path within the theme where section YAML files are stored.', 'section-editor-kit'),
            'postTypesDirectoryLabel' => __('Post Types Directory', 'section-editor-kit'),
            'postTypesDirectoryDescription' => __('Relative path within the theme where post-type YAML files are stored.', 'section-editor-kit'),
            'createConfigButton' => __('Create Configuration', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php — handleCreateConfig() notices (createConfigFileModsDisallowed
    // is also the blocked notice renderCreateConfigForm() shows in the form's place)
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function createConfigNotices(): array
    {
        return [
            'sekYmlAlreadyExists' => __(
                'A .sek.yml file already exists. Please delete it first if you want to recreate it.',
                'section-editor-kit'
            ),
            'couldNotWriteSekYml' => __('Could not write .sek.yml: please check file system permissions.', 'section-editor-kit'),
            'createConfigFileModsDisallowed' => __(
                'File changes are turned off on this site (DISALLOW_FILE_MODS), so SEK cannot create the .sek.yml config file here. Add it to the theme by hand instead.',
                'section-editor-kit'
            ),
            /* translators: %s: directory field label, e.g. "Sections Directory". */
            'directoryPathEmpty' => fn (string $fieldLabel): string => sprintf(__('%s must not be empty.', 'section-editor-kit'), $fieldLabel),
            /* translators: %s: directory field label, e.g. "Sections Directory". */
            'directoryPathNotRelative' => fn (string $fieldLabel): string => sprintf(__('%s must be a relative path (no leading slash).', 'section-editor-kit'), $fieldLabel),
            /* translators: %s: directory field label, e.g. "Sections Directory". */
            'directoryPathNotValid' => fn (string $fieldLabel): string => sprintf(__('%s is not a valid directory path.', 'section-editor-kit'), $fieldLabel),
            /* translators: %s: directory field label, e.g. "Sections Directory". */
            'directoryPathInvalidChars' => fn (string $fieldLabel): string => sprintf(__('%s contains invalid characters.', 'section-editor-kit'), $fieldLabel),
            /* translators: %s: directory field label, e.g. "Sections Directory". */
            'directoryPathTraversal' => fn (string $fieldLabel): string => sprintf(__('%s must not contain ".." path traversal segments.', 'section-editor-kit'), $fieldLabel),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php — renderAdminNotices() (?notice= query param)
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function adminNoticeMessages(): array
    {
        return [
            'configFileDeletedSuccessfully' => __('Config file deleted successfully.', 'section-editor-kit'),
            'configFileDuplicatedSuccessfully' => __('Config file duplicated successfully.', 'section-editor-kit'),
            'sekYmlCreatedSuccessfully' => __('.sek.yml created successfully. Your configuration directories are ready.', 'section-editor-kit'),
            /** Shared by AdminPages::renderAdminNotices() and ConfigFormHandler::renderAdminNotice() (identical fallback text). */
            'anErrorOccurred' => __('An error occurred.', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php — renderFieldTypeLoadErrors()
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function fieldTypeLoadErrorMessages(): array
    {
        return [
            /* translators: 1: field-type YAML file name, 2: parser error message. */
            'fieldTypeParseError' => fn (string $file, string $error): string => sprintf(__('Field-type YAML failed to parse: %1$s: %2$s', 'section-editor-kit'), $file, $error),
            /* translators: 1: field-type YAML file name, 2: schema validation message, 3: JSON Pointer path of the failing value. */
            'fieldTypeSchemaError' => fn (string $file, string $error, string $path): string => sprintf(__('Field-type YAML does not match schema: %1$s: %2$s at %3$s', 'section-editor-kit'), $file, $error, $path),
            'fieldTypeHandleCollision' => fn (string $handle, string $otherFile, string $file): string => sprintf(
                /* translators: 1: field-type handle, 2: free plugin field-type file path, 3: extension field-type file path. */
                __('Field-type handle collision: %1$s defined in %2$s is shadowed by %3$s (free definition ignored)', 'section-editor-kit'),
                $handle,
                $otherFile,
                $file
            ),
        ];
    }

    // -------------------------------------------------------------------
    // ConfigLoader.php / ConfigFileManager.php — 'Section Editor Kit: '
    // error-prefix family. failedToParseSectionConfig and
    // failedToParsePostTypeConfig are shared verbatim between the two
    // classes; the exact composed strings are pinned by
    // ConfigFileManagerTest.php's esc_html(...) regression assertions.
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function errorPrefixMessages(): array
    {
        return [
            /* translators: 1: config file name, 2: YAML parser error message. */
            'failedToParseSekYml' => fn (string $file, string $error): string => sprintf(__('Section Editor Kit: Failed to parse "%1$s": %2$s', 'section-editor-kit'), $file, $error),
            /** Shared verbatim by ConfigLoader::loadSections() and ConfigFileManager::listSections(); pinned by ConfigFileManagerTest. */
            /* translators: 1: section config file name, 2: YAML parser error message. */
            'failedToParseSectionConfig' => fn (string $file, string $error): string => sprintf(__('Section Editor Kit: Failed to parse section config "%1$s": %2$s', 'section-editor-kit'), $file, $error),
            /** Shared verbatim by ConfigLoader::loadPostTypes() and ConfigFileManager::listPostTypes(); pinned by ConfigFileManagerTest. */
            /* translators: 1: post-type config file name, 2: YAML parser error message. */
            'failedToParsePostTypeConfig' => fn (string $file, string $error): string => sprintf(__('Section Editor Kit: Failed to parse post-type config "%1$s": %2$s', 'section-editor-kit'), $file, $error),
            'duplicateSectionHandle' => fn (string $handle, string $file): string => sprintf(
                /* translators: 1: section handle, 2: section config file name. */
                __('Section Editor Kit: Duplicate section handle "%1$s" in theme: "%2$s" overwrites a previous definition.', 'section-editor-kit'),
                $handle,
                $file
            ),
            'migrationConflict' => fn (string $configHandle, string $to): string => sprintf(
                /* translators: 1: config handle, 2: migration destination path. */
                __(
                    'Section Editor Kit: Migration conflict in config "%1$s": two migration rules both target the destination path "%2$s". Each migration destination must be unique within a config.',
                    'section-editor-kit'
                ),
                $configHandle,
                $to
            ),
        ];
    }

    // -------------------------------------------------------------------
    // ConfigFormHandler.php
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function configFormHandlerMessages(): array
    {
        return [
            'configSavedSuccessfully' => __('Config saved successfully.', 'section-editor-kit'),
            'missingConfigData' => __('Missing config data.', 'section-editor-kit'),
            /* translators: %s: JSON decoder error message. */
            'invalidJsonData' => fn (string $error): string => sprintf(__('Invalid JSON data: %s', 'section-editor-kit'), $error),
            'configFileAlreadyExists' => __('A config file already exists at the specified path.', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AssetLoader.php
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function assetLoaderMessages(): array
    {
        return [
            'yoastVersionNotice' => __(
                'Section Editor Kit: Yoast SEO 24.6 or later is required for full Yoast integration. Please upgrade Yoast SEO.',
                'section-editor-kit'
            ),
        ];
    }

    // -------------------------------------------------------------------
    // MetaBox.php
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function metaBoxMessages(): array
    {
        return [
            'noConfigFoundForPostType' => __(
                "No section editor configuration found for this post type. Please create a config YAML file in the plugin's configs directory.",
                'section-editor-kit'
            ),
        ];
    }

    // -------------------------------------------------------------------
    // Settings.php — Google Maps settings page
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function googleMapsSettingsMessages(): array
    {
        return [
            /** Used as both the add_submenu_page() page title and the settings-page <h1>. */
            'googleMapsSettingsPageTitle' => __('Google Maps Settings', 'section-editor-kit'),
            /** Shorter variant used as the submenu label. */
            'googleMapsSettingsMenuLabel' => __('Google Maps', 'section-editor-kit'),
            'googleMapsSettingsSectionTitle' => __('Google Maps API Configuration', 'section-editor-kit'),
            'googleMapsSettingsSectionDescription' => __(
                'Enter your Google Maps API key and Map ID to enable map fields in the editor. These values are never shipped in plugin code — they are read from this setting at runtime.',
                'section-editor-kit'
            ),
            'googleMapsApiKeyLabel' => __('API Key', 'section-editor-kit'),
            'googleMapsMapIdLabel' => __('Map ID', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // DemoContentHandler.php / AdminPages.php — demo-content import panel
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function demoContentMessages(): array
    {
        return [
            'demoContentSectionHeading' => __('Demo content', 'section-editor-kit'),
            'demoContentSectionDescription' => __(
                'Seed a real, screenshot-ready "Fieldwork" showcase page demonstrating every section, or remove the demo content this created.',
                'section-editor-kit'
            ),
            'demoImportButtonLabel' => __('Import demo content', 'section-editor-kit'),
            /** Shown once already imported — import() is idempotent, so this re-runs the safe no-op path. */
            'demoReimportButtonLabel' => __('Re-import demo content', 'section-editor-kit'),
            'demoRemoveButtonLabel' => __('Remove demo content', 'section-editor-kit'),
            'demoRemoveConfirm' => __(
                'This will delete the demo content (media, posts, terms, menu, and demo user) created by the importer. The Fieldwork page itself is kept but cleared. Continue?',
                'section-editor-kit'
            ),
            'demoContentImported' => fn (int $createdCount): string => sprintf(
                /* translators: %d: number of entities (media, posts, terms, users, menus) created by the import */
                _n(
                    'Demo content imported: %d item created.',
                    'Demo content imported: %d items created.',
                    $createdCount,
                    'section-editor-kit'
                ),
                $createdCount
            ),
            'demoContentAlreadyImported' => __('Demo content is already imported — no changes were made.', 'section-editor-kit'),
            /** Appended (already escaped) after demoContentImported/demoContentAlreadyImported when the showcase page link is available. */
            'demoContentViewPageLabel' => __('View the Fieldwork page', 'section-editor-kit'),
            'demoContentRemoved' => fn (int $removedCount): string => sprintf(
                /* translators: %d: number of demo entities removed */
                _n(
                    'Demo content removed: %d item deleted.',
                    'Demo content removed: %d items deleted.',
                    $removedCount,
                    'section-editor-kit'
                ),
                $removedCount
            ),
            'demoContentActionFailed' => fn (string $error): string => sprintf(
                /* translators: %s: error message from the demo importer. */
                __('Demo content action failed: %s', 'section-editor-kit'),
                $error
            ),
        ];
    }

    // -------------------------------------------------------------------
    // DocsHelpTabs.php — Help tab titles, orienting copy, and the
    // editor-facing "Editing tips" Help tab (ipd-3-1)
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function docsHelpTabsMessages(): array
    {
        return [
            /** Shared tab title across all four Help tabs registered by DocsHelpTabs. */
            'docsHelpTabTitle' => __('Documentation', 'section-editor-kit'),
            /** Shared "Full guide" link label across all four Help tabs. */
            'docsFullGuideLabel' => __('Full guide →', 'section-editor-kit'),
            /** Orienting copy for the Help tab on the Sections list screen. */
            'docsSectionsListTabContent' => __(
                'This screen lists the section types your theme\'s config defines: one row per section, with edit, duplicate, and delete actions.',
                'section-editor-kit'
            ),
            /** Orienting copy for the Help tab on the Post Types list screen. */
            'docsPostTypesListTabContent' => __(
                'This screen lists the post type configs your theme defines: one row per file, each declaring which sections that post type allows and its preview settings.',
                'section-editor-kit'
            ),
            /** Orienting copy for the Help tab on the hidden Config Edit screen (sections and post types both land here). */
            'docsConfigEditTabContent' => __(
                'This is the form-driven editor for one section or post type config: the same editor used to compose page content, pointed at a YAML file instead of a post.',
                'section-editor-kit'
            ),
            /** Orienting copy for the Help tab on the Google Maps settings screen. */
            'docsGoogleMapsSettingsTabContent' => __(
                'Set the Google Maps API key and Map ID used by the map field type wherever it appears in your sections.',
                'section-editor-kit'
            ),
            /** Tab title for the editor-facing tips Help tab; distinct from docsHelpTabTitle (the developer-facing tab title). */
            'docsEditorTipsTabTitle' => __('Editing tips', 'section-editor-kit'),
            /** Tip: saving a section half-finished is safe; links to editing/editing-values. */
            'docsEditorTipSavingHalfFinished' => __(
                "You can save a section half-finished. Required fields are flagged so you know what's left, but nothing blocks a draft: come back to it whenever you're ready.",
                'section-editor-kit'
            ),
            /** Tip: a removed field's value recovers via Inactive Fields; links to editing/lost-values. */
            'docsEditorTipInactiveFields' => __(
                "If a field goes missing from a section's config, its value isn't deleted: it moves to Inactive Fields, where you can find it and bring it back if the field returns.",
                'section-editor-kit'
            ),
            /** Tip: undo/redo; links to editing/history-and-clipboard. */
            'docsEditorTipUndoRedo' => __(
                "Every change in the editor supports undo and redo, so you can try something and step back if it doesn't work out.",
                'section-editor-kit'
            ),
            /** Tip: source view; links to editing/history-and-clipboard. */
            'docsEditorTipSourceView' => __(
                "Each section also has a source view: the raw values behind its fields, useful when you want to check or copy exactly what's stored.",
                'section-editor-kit'
            ),
            /** Tip: the section clipboard; links to editing/history-and-clipboard. */
            'docsEditorTipSectionClipboard' => __(
                "Copy a section to the clipboard and paste it into another spot on the page, or onto a different page, to reuse work you've already composed.",
                'section-editor-kit'
            ),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php / Settings.php — inline "Learn more" links (ipd-2-2)
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function learnMoreLabels(): array
    {
        return [
            /** Inline link label appended to the empty-state (.sek.yml setup) description. */
            'learnMoreConfigSetupLabel' => __('Learn more', 'section-editor-kit'),
            /** Inline link label appended to the Google Maps settings section description. */
            'learnMoreMapFieldLabel' => __('Learn more', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php — Help & Resources hub (ipd-5-1)
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function helpResourcesHubMessages(): array
    {
        return [
            /** Shared by the submenu title and the hub's h1. */
            'helpResourcesLabel' => __('Help & Resources', 'section-editor-kit'),
            /** Orienting intro copy under the hub h1. */
            'helpResourcesIntro' => __(
                "This page orients you to Section Editor Kit's moving parts and points to the full guide for each one. The depth lives on the docs site: these are short pointers, not the whole story.",
                'section-editor-kit'
            ),
            'helpResourcesDefiningSectionsHeading' => __('Defining sections', 'section-editor-kit'),
            'helpResourcesReferenceHeading' => __('Reference', 'section-editor-kit'),
            'helpResourcesEditingHeading' => __('Editing', 'section-editor-kit'),
            'helpResourcesEditorTipsHeading' => __('Editor tips', 'section-editor-kit'),
            /** Link label for DocsLinks::get('sekYml'). */
            'docsHubSekYmlLinkLabel' => __('The .sek.yml theme opt-in', 'section-editor-kit'),
            /** Link label for DocsLinks::get('configEditor'). */
            'docsHubConfigEditorLinkLabel' => __('The Config Editor admin UI', 'section-editor-kit'),
            /** Link label for DocsLinks::get('configAndYaml'). */
            'docsHubConfigAndYamlLinkLabel' => __('Config and YAML reference', 'section-editor-kit'),
            /** Link label for DocsLinks::get('fieldTypes'). */
            'docsHubFieldTypesLinkLabel' => __('Field types', 'section-editor-kit'),
            /** Link label for DocsLinks::get('fieldTypesCatalogue'). */
            'docsHubFieldTypesCatalogueLinkLabel' => __('Field-types catalogue', 'section-editor-kit'),
            /** Link label for DocsLinks::get('configuration'). */
            'docsHubConfigurationLinkLabel' => __('Configuration reference', 'section-editor-kit'),
            /** Link label for DocsLinks::get('editingValues'). */
            'docsHubEditingValuesLinkLabel' => __('Editing field values and conditional visibility', 'section-editor-kit'),
            /** Link label for DocsLinks::get('historyAndClipboard'). */
            'docsHubHistoryAndClipboardLinkLabel' => __('Undo, redo, source view, and the section clipboard', 'section-editor-kit'),
            /** Link label for DocsLinks::get('livePreview'). */
            'docsHubLivePreviewLinkLabel' => __('Live preview', 'section-editor-kit'),
            /** Link label for DocsLinks::get('lostValues'). */
            'docsHubLostValuesLinkLabel' => __('Working with lost values', 'section-editor-kit'),
            /** Link label for DocsLinks::get('composingPages'). */
            'docsHubComposingPagesLinkLabel' => __('Composing a page from sections', 'section-editor-kit'),
        ];
    }

    // -------------------------------------------------------------------
    // AdminPages.php / DemoContentHandler.php — first-run demo sections
    // install (empty-state card, sekeditor-starter-install screen, notices)
    // -------------------------------------------------------------------

    /** @return array<string, string|\Closure> */
    protected static function starterInstallMessages(): array
    {
        return [
            /** Shared by the hidden screen's page title, its install-mode h1 and the empty-state card heading. */
            'starterInstallHeading' => __('Install demo sections', 'section-editor-kit'),
            'starterInstallCardDescription' => __(
                'Add two example sections and a demo page to your active theme to see SEK working straight away. You review every change before anything is written, and you can remove it all again.',
                'section-editor-kit'
            ),
            'starterInstallCardLink' => __('Review the changes', 'section-editor-kit'),
            /** Shared by the remove-mode h1, the Sections page link, the empty-state link and the kept-files guidance link. */
            'starterRemoveLinkLabel' => __('Remove demo install', 'section-editor-kit'),
            'starterKeptFilesCardDescription' => __(
                'A demo install is still recorded for this theme because an earlier removal kept files you had edited. Delete those files or restore their original contents, then run Remove demo install again.',
                'section-editor-kit'
            ),
            'starterInstalledPanelHeading' => __('Demo sections', 'section-editor-kit'),
            'starterInstalledPanelDescription' => __('The demo sections install is in place. Removing it deletes the files it added to the theme, the demo page and its image.', 'section-editor-kit'),
            'starterViewDemoPageLabel' => __('View demo page', 'section-editor-kit'),
            'starterInstallIntro' => fn (string $themeName): string => sprintf(
                /* translators: %s: name of the theme the demo sections are written into (the parent theme when a child theme is active). */
                __('Installing the demo makes these changes to the theme "%s":', 'section-editor-kit'),
                $themeName
            ),
            'starterItemConfig' => __('The SEK config file', 'section-editor-kit'),
            'starterItemSection' => __('A section file', 'section-editor-kit'),
            'starterItemPostType' => __('A post type config', 'section-editor-kit'),
            'starterItemPageTemplate' => __('The SEK Starter page template', 'section-editor-kit'),
            'starterItemPagePhpEdit' => __('An edit to page.php, made only if you tick the box below', 'section-editor-kit'),
            'starterItemDemoContent' => __('A demo page with one image, using the SEK Starter page template', 'section-editor-kit'),
            'starterPagePhpEditLabel' => __('Also edit page.php so your other pages can show SEK sections', 'section-editor-kit'),
            'starterPagePhpEditDescription' => __(
                'This replaces the one the_content() call in page.php with a call that shows the page\'s SEK sections and falls back to the_content() when a page has none. A backup is written to page.php.sek-backup first, and removing the demo install restores the original file.',
                'section-editor-kit'
            ),
            'starterConfirmInstallButton' => __('Confirm and install', 'section-editor-kit'),
            'starterCancelLabel' => __('Cancel', 'section-editor-kit'),
            'starterBlockersIntro' => __('The demo cannot be installed into this theme:', 'section-editor-kit'),
            'starterManualSetupIntro' => __('You can still set up SEK by hand: create the config file below, then add your own sections.', 'section-editor-kit'),
            'starterBlockerNoThemeDir' => __('The active theme\'s folder could not be found.', 'section-editor-kit'),
            'starterBlockerSiteEditorTheme' => fn (string $path): string => sprintf(
                /* translators: %s: theme-relative path of the site-editor template that was found, e.g. templates/index.html. */
                __('The active theme is built for the site editor (it has %s). The demo install supports classic themes only.', 'section-editor-kit'),
                $path
            ),
            'starterBlockerFilesystemMethod' => __('WordPress cannot write files to the theme folder directly on this server, so the install cannot run here.', 'section-editor-kit'),
            'starterBlockerFileModsDisallowed' => __('File changes are turned off on this site (DISALLOW_FILE_MODS), so the install cannot run here.', 'section-editor-kit'),
            'starterBlockerTargetExists' => fn (string $path): string => sprintf(
                /* translators: %s: theme-relative path of a file the install would write. */
                __('The theme already has %s. The install never overwrites an existing file.', 'section-editor-kit'),
                $path
            ),
            'starterBlockerConfigDirOccupied' => fn (string $path): string => sprintf(
                /* translators: %s: theme-relative folder name, e.g. sections. */
                __('The theme folder %s already holds YAML config files.', 'section-editor-kit'),
                $path
            ),
            'starterBlockerAlreadyInstalled' => __('The demo sections are already installed in this theme.', 'section-editor-kit'),
            'starterBlockerAlreadyInstalledOtherTheme' => fn (string $themeName): string => sprintf(
                /* translators: %s: name of the theme the demo sections were installed into. */
                __('The demo sections are already installed in the theme "%s". Switch back to that theme and remove the demo install there before installing it here.', 'section-editor-kit'),
                $themeName
            ),
            'starterBlockerAlreadyInstalledKeptFiles' => __(
                'An earlier removal kept files you had edited, so the demo install is still recorded. Delete those files or restore their original contents, then run Remove demo install again before you reinstall the demo.',
                'section-editor-kit'
            ),
            'starterBlockerUnknown' => fn (string $code): string => sprintf(
                /* translators: %s: machine-readable reason code reported by the installer. */
                __('The install cannot run here (%s).', 'section-editor-kit'),
                $code
            ),
            'starterPlanFailed' => fn (string $error): string => sprintf(
                /* translators: %s: error message from the installer. */
                __('The install could not be checked: %s', 'section-editor-kit'),
                $error
            ),
            'starterRemoveIntro' => fn (string $themeName): string => sprintf(
                /* translators: %s: name of the theme the demo sections are removed from. */
                __('Removing the demo install makes these changes to the theme "%s":', 'section-editor-kit'),
                $themeName
            ),
            'starterRemoveItemFile' => __('Delete the file', 'section-editor-kit'),
            'starterRemoveItemDir' => __('Remove the folder if it is empty', 'section-editor-kit'),
            'starterRemoveItemPagePhp' => __('Restore page.php from page.php.sek-backup, then delete the backup', 'section-editor-kit'),
            'starterRemoveItemDemoPage' => fn (string $title): string => sprintf(
                /* translators: %s: title of the demo page. */
                __('Delete the demo page "%s" and its image', 'section-editor-kit'),
                $title
            ),
            'starterRemoveKeptNote' => __('A file you have edited since the install is kept, not deleted, and the notice after removal lists it.', 'section-editor-kit'),
            'starterConfirmRemoveButton' => __('Confirm and remove', 'section-editor-kit'),
            'starterNothingInstalled' => __('No demo install is recorded, so there is nothing to remove.', 'section-editor-kit'),
            'starterRemoveOtherTheme' => fn (string $themeName): string => sprintf(
                /* translators: %s: name of the theme the demo sections were installed into. */
                __('The demo sections were installed in the theme "%s". Switch back to that theme to remove them.', 'section-editor-kit'),
                $themeName
            ),
            'starterBackToSectionsLabel' => __('Back to Sections', 'section-editor-kit'),
            'starterInstalledNotice' => fn (string $title): string => sprintf(
                /* translators: %s: title of the demo page the install created. */
                __('The demo sections are installed and the demo page "%s" is ready.', 'section-editor-kit'),
                $title
            ),
            'starterPagePhpEditedNotice' => __('page.php was edited, and the original is saved as page.php.sek-backup.', 'section-editor-kit'),
            'starterInstallFailedNotice' => fn (string $codes): string => sprintf(
                /* translators: %s: comma-separated reason codes reported by the installer. */
                __('The demo sections were not installed (%s). Your theme was left as it was.', 'section-editor-kit'),
                $codes
            ),
            'starterInstallErrorNotice' => fn (string $error): string => sprintf(
                /* translators: %s: error message from the installer. */
                __('The demo sections were not installed: %s', 'section-editor-kit'),
                $error
            ),
            'starterUndoIncompleteNotice' => fn (string $paths): string => sprintf(
                /* translators: %s: comma-separated theme-relative paths that are still in place. */
                __('Undoing the failed install did not finish. These files are still in the theme: %s. Delete them from the theme folder.', 'section-editor-kit'),
                $paths
            ),
            'starterImportFailedNotice' => fn (string $error): string => sprintf(
                /* translators: %s: error message from the demo importer. */
                __('The demo page could not be created (%s), so the install was undone: the theme files and any demo page or image were removed.', 'section-editor-kit'),
                $error
            ),
            'starterRemovedNotice' => __('The demo install was removed: the files it added to the theme, the demo page and its image.', 'section-editor-kit'),
            'starterRemovedPartlyNotice' => __('The demo page and its image were removed, and the unchanged files were deleted from the theme.', 'section-editor-kit'),
            'starterKeptFilesNotice' => fn (string $paths): string => sprintf(
                /* translators: %s: comma-separated theme-relative paths that were kept. */
                __('These files were kept because they changed after the install: %s. Delete them or restore their original contents, then run Remove demo install again. The demo cannot be reinstalled until then.', 'section-editor-kit'),
                $paths
            ),
            'starterPagePhpRestoredNotice' => __('page.php was restored from its backup.', 'section-editor-kit'),
            'starterPagePhpNotRestoredNotice' => __('page.php was not restored because it changed after the install, so page.php and page.php.sek-backup were left in place.', 'section-editor-kit'),
            'starterRemoveMismatchNotice' => fn (string $themeName): string => sprintf(
                /* translators: %s: name of the theme the demo sections were installed into. */
                __('Nothing was removed. The demo sections were installed in the theme "%s". Switch back to that theme to remove them.', 'section-editor-kit'),
                $themeName
            ),
            'starterRemoveFailedNotice' => fn (string $error): string => sprintf(
                /* translators: %s: error message from the installer or the demo importer. */
                __('The demo install was not removed: %s', 'section-editor-kit'),
                $error
            ),
            /** Shown in the showcase demo panel instead of its Import form while a starter install exists. */
            'demoImportUnavailableWhileStarterInstalled' => __('The Fieldwork showcase cannot be imported while the demo sections install is in place.', 'section-editor-kit'),
        ];
    }
}
