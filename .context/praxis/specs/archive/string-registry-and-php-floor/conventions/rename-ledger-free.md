# Rename Ledger — Free Plugin (`section-editor-kit/includes/Strings.php`)

Every rename from a `Strings::oldMethod()` static method to a `Strings::get('newRoleKey')` array
entry, recorded per the naming-convention doc's rule 6. One row per migrated method. Complete at
108 rows across three tasks — srf-4-1 (49), srf-4-2 (11), srf-4-3 (48) — closing the free plugin's
`Strings` reshape.

Key uniqueness note: because `Strings::get()` is a flat lookup over the merged `entries()` map
(not group-qualified), every key in this ledger was confirmed unique across the full 108-key
`entries()` map before being finalized (see the naming-convention doc's flat-uniqueness override
in the srf-4-1 task prompt, reaffirmed by srf-4-2 and srf-4-3).

## srf-4-1 — AdminPages chrome clusters (49 methods)

### Group 1 — menu/page titles

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `pageEditorTitle()` | `pageTitle` | menu/page titles | Names the slot (the `add_menu_page()` page-title arg), not the current "SEK Config Editor" wording. |
| `menuEditorTitle()` | `menuTitle` | menu/page titles | Names the slot (the left-nav menu-title arg), independent of the shorter "Config Editor" copy it currently holds. |
| `sectionsLabel()` | `sectionsLabel` | menu/page titles | Already role-named: the label shared by the Sections submenu title and the Sections list `<h1>`; the group namespace makes it unambiguous. No change needed. |
| `postTypesLabel()` | `postTypesLabel` | menu/page titles | Same shape as `sectionsLabel` — shared submenu+h1 label, already role-named. |
| `editConfigurationFileTitle()` | `editConfigFileTitle` | menu/page titles | Same role (hidden edit-page title), shortened "Configuration" → "Config" to match the codebase's established `sek-config` / `ConfigFileManager` abbreviation convention; not tied to the exact "Edit Configuration File" wording. |

### Group 2 — capability/security messages

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `insufficientPermissionsToAccessPage()` | `permissionDeniedForPageAccess` | capability/security | Names the outcome (permission denied, for page access) rather than echoing the sentence; mirrors the convention doc's worked example shape for the sibling method. |
| `insufficientPermissionsToPerformAction()` | `permissionDeniedForAction` | capability/security | The convention doc's canonical worked example — names the outcome (permission denied, for an action), survives any rewording of the sentence. |
| `insufficientPermissionsBare()` | `permissionDenied` | capability/security | The bare/generic variant used by `AdminPages::handleCreateConfig()`, `ConfigFormHandler::handleSubmission()`, and `DemoContentHandler`'s import/remove handlers; named for its role as the undecorated denial message, distinct from the two page/action-qualified variants above. |
| `securityCheckFailed()` | `securityCheckFailed` | capability/security | Already role-named (states the validation outcome, not literal wording); shared by four nonce-check call sites across `AdminPages`, `ConfigFormHandler`, and `DemoContentHandler`. No change needed. |
| `noFileSpecified()` | `noFileSpecified` | capability/security | Already role-named (states the validation failure), independent of exact phrasing. No change needed. |

### Group 3 — Sections / Post Types list tables

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `addNewLabel()` | `addNewLabel` | list tables | Already role-named (the "Add New" page-title-action link's role). No change needed. |
| `noSectionConfigsFound()` | `noSectionConfigsFound` | list tables | Already role-named (empty-state message for the Sections table). No change needed. |
| `noPostTypeConfigsFound()` | `noPostTypeConfigsFound` | list tables | Already role-named (empty-state message for the Post Types table). No change needed. |
| `handleColumnHeader()` | `handleColumnHeader` | list tables | Names the column's role (the Handle column's header cell), stable under a header-text reword. No change needed. |
| `labelColumnHeader()` | `labelColumnHeader` | list tables | Same shape as `handleColumnHeader`. No change needed. |
| `categoryColumnHeader()` | `categoryColumnHeader` | list tables | Shared by both list tables' Category column header; role-named already. No change needed. |
| `filePathColumnHeader()` | `filePathColumnHeader` | list tables | Role-named already (File Path column header). No change needed. |
| `filenameColumnHeader()` | `filenameColumnHeader` | list tables | Role-named already (Filename column header, Post Types table only). No change needed. |
| `actionsColumnHeader()` | `actionsColumnHeader` | list tables | Shared by both list tables' Actions column header; role-named already. No change needed. |
| `editLabel()` | `editLabel` | list tables | Shared Edit-link label across both list tables; role-named already. No change needed. |
| `duplicateLabel()` | `duplicateLabel` | list tables | Shared Duplicate-link label across both list tables; role-named already. No change needed. |
| `deleteLabel()` | `deleteLabel` | list tables | Shared Delete-link label across both list tables; role-named already. No change needed. |
| `confirmDeleteConfig()` | `confirmDeleteConfig` | list tables | Names the role (the `confirm()` dialog text for a delete action) rather than its exact wording; already fits. No change needed. |

### Group 4 — renderEditorPage titles + Save

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `createNewPostType()` | `createNewPostType` | editor page titles | Already role-named (the create-mode post-type editor `<h1>`). No change needed. |
| `editPostType()` | `editPostType` | editor page titles | Already role-named (the edit-mode post-type editor `<h1>`). No change needed. |
| `createNewSection()` | `createNewSection` | editor page titles | Already role-named (the create-mode section editor `<h1>`). No change needed. |
| `editSection()` | `editSection` | editor page titles | Already role-named (the edit-mode section editor `<h1>`). No change needed. |
| `saveConfigButton()` | `saveButton` | editor page titles | The convention doc's canonical worked example — names the button's role (saving the config being edited), stable if the copy shortens to just "Save". |

### Group 5 — renderEmptyState `.sek.yml` form

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `sekConfigEditorSetupHeading()` | `configSetupHeading` | empty-state form | Names the slot (the empty-state form's heading) without echoing the specific "SEK Config Editor Setup" wording; shortened to match the group's other `configSetup*` sibling below. |
| `noConfigFileFoundDescription()` | `configSetupDescription` | empty-state form | Renamed off the "not found" phrasing (which describes only the current wording's framing) to the slot it fills — the descriptive paragraph under the empty-state heading. |
| `sectionsDirectoryLabel()` | `sectionsDirectoryLabel` | empty-state form | Already role-named (the sections-directory input's `<label>`); also reused as the `$fieldLabel` argument text for the `directoryPath*` validators in Group 6. No change needed. |
| `sectionsDirectoryDescription()` | `sectionsDirectoryDescription` | empty-state form | Already role-named (the sections-directory input's helper text). No change needed. |
| `postTypesDirectoryLabel()` | `postTypesDirectoryLabel` | empty-state form | Already role-named (the post-types-directory input's `<label>`); also reused as a `directoryPath*` `$fieldLabel` argument. No change needed. |
| `postTypesDirectoryDescription()` | `postTypesDirectoryDescription` | empty-state form | Already role-named (the post-types-directory input's helper text). No change needed. |
| `createConfigurationButton()` | `createConfigButton` | empty-state form | Same role as before (the empty-state form's submit button), shortened "Configuration" → "Config" to match `saveButton`'s brevity and the codebase's established abbreviation. |

### Group 6 — handleCreateConfig notices

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `sekYmlAlreadyExists()` | `sekYmlAlreadyExists` | create-config notices | Already role-named (the create-blocked-by-existing-file error). No change needed. |
| `couldNotWriteSekYml()` | `couldNotWriteSekYml` | create-config notices | Already role-named (the file-write-failure error). No change needed. |
| `directoryPathEmpty(string $fieldLabel)` | `directoryPathEmpty` (closure) | create-config notices | Parameterized — stored as a closure so `sprintf(__(...))` and the `%s` placeholder stay inline; key already names the validation-failure role (empty path), independent of wording. No change needed. |
| `directoryPathNotRelative(string $fieldLabel)` | `directoryPathNotRelative` (closure) | create-config notices | Same shape — role-named validation failure (non-relative path), stored as a closure. No change needed. |
| `directoryPathNotValid(string $fieldLabel)` | `directoryPathNotValid` (closure) | create-config notices | Same shape — role-named validation failure (malformed path), stored as a closure. No change needed. |
| `directoryPathInvalidChars(string $fieldLabel)` | `directoryPathInvalidChars` (closure) | create-config notices | Same shape — role-named validation failure (control characters), stored as a closure. No change needed. |
| `directoryPathTraversal(string $fieldLabel)` | `directoryPathTraversal` (closure) | create-config notices | Same shape — role-named validation failure (`..` traversal), stored as a closure. No change needed. |

### Group 7 — renderAdminNotices (`?notice=` query param)

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `configFileDeletedSuccessfully()` | `configFileDeletedSuccessfully` | admin notices | Already role-named (the post-delete success notice). No change needed. |
| `configFileDuplicatedSuccessfully()` | `configFileDuplicatedSuccessfully` | admin notices | Already role-named (the post-duplicate success notice). No change needed. |
| `sekYmlCreatedSuccessfully()` | `sekYmlCreatedSuccessfully` | admin notices | Already role-named (the post-create success notice). No change needed. |
| `anErrorOccurred()` | `anErrorOccurred` | admin notices | Already role-named (the generic fallback error notice); shared verbatim by `AdminPages::renderAdminNotices()` and `ConfigFormHandler::renderAdminNotice()`. No change needed. |

### Group 8 — renderFieldTypeLoadErrors

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `fieldTypeParseError(string $file, string $error)` | `fieldTypeParseError` (closure) | field-type load errors | Already role-named (the YAML-parse-failure notice); parameterized, stored as a closure. No change needed. |
| `fieldTypeSchemaError(string $file, string $error, string $path)` | `fieldTypeSchemaError` (closure) | field-type load errors | Already role-named (the schema-validation-failure notice); parameterized, stored as a closure. No change needed. |
| `fieldTypeHandleCollision(string $handle, string $otherFile, string $file)` | `fieldTypeHandleCollision` (closure) | field-type load errors | Already role-named (the handle-collision warning); parameterized, stored as a closure. No change needed. |

**Row count this task: 49.**

## srf-4-2 — Config/error-prefix family + ConfigFormHandler/AssetLoader/MetaBox (11 methods)

Key uniqueness note: all 11 keys below were confirmed unique against srf-4-1's 49 keys (this file's
Group 1–8 rows above and the srf-4-1 generator handoff's sweep table) before being finalized, per the
flat-`array_merge()` collision hazard the naming-convention doc's rule 2 override calls out.

### Group 9 — ConfigLoader.php / ConfigFileManager.php 'Section Editor Kit: ' error-prefix family

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `failedToParseSekYml(string $file, string $error)` | `failedToParseSekYml` (closure) | error-prefix family | Already role-named (the `.sek.yml`-parse-failure notice); parameterized, stored as a closure keeping `sprintf(__(...))` and both `%s` placeholders inline. No change needed. |
| `failedToParseSectionConfig(string $file, string $error)` | `failedToParseSectionConfig` (closure) | error-prefix family | Already role-named (the section-YAML-parse-failure notice); shared verbatim by `ConfigLoader::loadSections()` and `ConfigFileManager::listSections()`, and the composed output is pinned by `ConfigFileManagerTest`'s `esc_html(...)` regression assertions — the literal moved byte-identical into the closure body so those assertions keep passing unchanged. No change needed. |
| `failedToParsePostTypeConfig(string $file, string $error)` | `failedToParsePostTypeConfig` (closure) | error-prefix family | Same shape as the sibling above — shared verbatim by `ConfigLoader::loadPostTypes()` and `ConfigFileManager::listPostTypes()`, pinned by the same test file's assertions. No change needed. |
| `duplicateSectionHandle(string $handle, string $file)` | `duplicateSectionHandle` (closure) | error-prefix family | Already role-named (the duplicate-handle-in-theme warning); parameterized (2 args), stored as a closure. No change needed. |
| `migrationConflict(string $configHandle, string $to)` | `migrationConflict` (closure) | error-prefix family | Already role-named (the migration-`to`-path-collision error, thrown as a `\RuntimeException` message); parameterized (2 args), stored as a closure. No change needed. |

### Group 10 — ConfigFormHandler.php

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `configSavedSuccessfully()` | `configSavedSuccessfully` | ConfigFormHandler | Already role-named (the post-save success notice shown by `renderAdminNotice()` on `?notice=saved`). No change needed. |
| `missingConfigData()` | `missingConfigData` | ConfigFormHandler | Already role-named (the validation failure when `$_POST['sek_config_data']` is absent). No change needed. |
| `invalidJsonData(string $error)` | `invalidJsonData` (closure) | ConfigFormHandler | Already role-named (the JSON-decode-failure notice); parameterized, stored as a closure keeping `sprintf(__(...))` and its `%s` inline. No change needed. |
| `configFileAlreadyExists()` | `configFileAlreadyExists` | ConfigFormHandler | Already role-named (the create-flow path-collision guard in `handleSubmission()`); distinct from `sekYmlAlreadyExists` (srf-4-1 Group 6, a different file-existence check). No change needed. |

### Group 11 — AssetLoader.php

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `yoastVersionNotice()` | `yoastVersionNotice` | AssetLoader | Already role-named (the Yoast-SEO-version-gate upgrade prompt shown when `WPSEO_VERSION < 24.6`). No change needed. |

### Group 12 — MetaBox.php

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `noConfigFoundForPostType()` | `noConfigFoundForPostType` | MetaBox | Already role-named (the empty-state message in `render()` when the post type has no resolvable config). No change needed. |

**Row count this task: 11.**

## srf-4-3 — Settings + demo-content (_n plurals) + DocsHelpTabs + hub (48 methods)

Key uniqueness note: all 48 keys below were confirmed unique against the 60 keys landed by
srf-4-1 and srf-4-2 (this file's Group 1–12 rows above, plus their generator handoffs' sweep
tables), and against each other within this task's own 48, before being finalized — per the
flat-`array_merge()` collision hazard the naming-convention doc's rule 2 override calls out. This
is the closing slice: after this task, `Strings.php` has zero `public static function` registry
methods, and the ledger totals 108 rows (49 + 11 + 48).

### Group 13 — Settings.php Google Maps settings page

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `googleMapsSettingsPageTitle()` | `googleMapsSettingsPageTitle` | Google Maps settings | Already role-named (the `add_submenu_page()` page title and settings-page `<h1>`). No change needed. |
| `googleMapsSettingsMenuLabel()` | `googleMapsSettingsMenuLabel` | Google Maps settings | Already role-named (the shorter submenu-label variant). No change needed. |
| `googleMapsSettingsSectionTitle()` | `googleMapsSettingsSectionTitle` | Google Maps settings | Already role-named (the Settings-API section title). No change needed. |
| `googleMapsSettingsSectionDescription()` | `googleMapsSettingsSectionDescription` | Google Maps settings | Already role-named (the Settings-API section description). No change needed. |
| `googleMapsApiKeyLabel()` | `googleMapsApiKeyLabel` | Google Maps settings | Already role-named (the API Key field's `<label>`). No change needed. |
| `googleMapsMapIdLabel()` | `googleMapsMapIdLabel` | Google Maps settings | Already role-named (the Map ID field's `<label>`). No change needed. |

### Group 14 — DemoContentHandler.php / AdminPages.php demo-content import panel

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `demoContentSectionHeading()` | `demoContentSectionHeading` | demo content | Already role-named (the demo-content panel's `<h2>`). No change needed. |
| `demoContentSectionDescription()` | `demoContentSectionDescription` | demo content | Already role-named (the demo-content panel's orienting paragraph). No change needed. |
| `demoImportButtonLabel()` | `demoImportButtonLabel` | demo content | Already role-named (the Import button, shown when not yet imported). No change needed. |
| `demoReimportButtonLabel()` | `demoReimportButtonLabel` | demo content | Already role-named (the Re-import button, shown once already imported). No change needed. |
| `demoRemoveButtonLabel()` | `demoRemoveButtonLabel` | demo content | Already role-named (the Remove button, shown once imported). No change needed. |
| `demoRemoveConfirm()` | `demoRemoveConfirm` | demo content | Already role-named (the Remove button's `confirm()` dialog text). No change needed. |
| `demoContentImported(int $createdCount)` | `demoContentImported` (closure, `_n()` plural) | demo content | Already role-named (the post-import success notice); plural, stored as a closure keeping both plural literals and the `/* translators: */` comment inline exactly as they read today — the naming-convention doc's canonical plural worked example. No change needed. |
| `demoContentAlreadyImported()` | `demoContentAlreadyImported` | demo content | Already role-named (the idempotent-reimport no-op notice). No change needed. |
| `demoContentViewPageLabel()` | `demoContentViewPageLabel` | demo content | Already role-named (the "View the Fieldwork page" link appended after an import/already-imported notice). No change needed. |
| `demoContentRemoved(int $removedCount)` | `demoContentRemoved` (closure, `_n()` plural) | demo content | Same shape as `demoContentImported` — already role-named (the post-remove success notice), plural, stored as a closure keeping both plural literals and the `/* translators: */` comment inline. No change needed. |
| `demoContentActionFailed(string $error)` | `demoContentActionFailed` (closure) | demo content | Already role-named (a failure notice for a demo-content action); parameterized, stored as a closure keeping `sprintf(__(...))` and its `%s` inline — the naming-convention doc's canonical parameterized worked example. No change needed. |

### Group 15 — DocsHelpTabs.php Help tab titles, orienting copy, and editor tips (ipd-3-1)

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `docsHelpTabTitle()` | `docsHelpTabTitle` | DocsHelpTabs | Already role-named (the shared tab title across all four developer-facing Help tabs). No change needed. |
| `docsFullGuideLabel()` | `docsFullGuideLabel` | DocsHelpTabs | Already role-named (the shared "Full guide →" link label). No change needed. |
| `docsSectionsListTabContent()` | `docsSectionsListTabContent` | DocsHelpTabs | Already role-named (the Sections-list screen's Help-tab paragraph). No change needed. |
| `docsPostTypesListTabContent()` | `docsPostTypesListTabContent` | DocsHelpTabs | Already role-named (the Post-Types-list screen's Help-tab paragraph). No change needed. |
| `docsConfigEditTabContent()` | `docsConfigEditTabContent` | DocsHelpTabs | Already role-named (the hidden Config Edit screen's Help-tab paragraph). No change needed. |
| `docsGoogleMapsSettingsTabContent()` | `docsGoogleMapsSettingsTabContent` | DocsHelpTabs | Already role-named (the Google Maps settings screen's Help-tab paragraph). No change needed. |
| `docsEditorTipsTabTitle()` | `docsEditorTipsTabTitle` | DocsHelpTabs | Already role-named (the editor-facing tips tab's title, distinct from `docsHelpTabTitle`). No change needed. |
| `docsEditorTipSavingHalfFinished()` | `docsEditorTipSavingHalfFinished` | DocsHelpTabs | Already role-named (the "save half-finished" editor tip). No change needed. |
| `docsEditorTipInactiveFields()` | `docsEditorTipInactiveFields` | DocsHelpTabs | Already role-named (the Inactive Fields recovery editor tip). No change needed. |
| `docsEditorTipUndoRedo()` | `docsEditorTipUndoRedo` | DocsHelpTabs | Already role-named (the undo/redo editor tip). No change needed. |
| `docsEditorTipSourceView()` | `docsEditorTipSourceView` | DocsHelpTabs | Already role-named (the source-view editor tip). No change needed. |
| `docsEditorTipSectionClipboard()` | `docsEditorTipSectionClipboard` | DocsHelpTabs | Already role-named (the section-clipboard editor tip). No change needed. |

### Group 16 — AdminPages.php / Settings.php inline "Learn more" links (ipd-2-2)

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `learnMoreConfigSetupLabel()` | `learnMoreConfigSetupLabel` | Learn-more labels | Already role-named (the inline link appended to the empty-state `.sek.yml` setup description). No change needed. |
| `learnMoreMapFieldLabel()` | `learnMoreMapFieldLabel` | Learn-more labels | Already role-named (the inline link appended to the Google Maps settings section description). No change needed. |

### Group 17 — AdminPages.php Help & Resources hub (ipd-5-1)

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `helpResourcesLabel()` | `helpResourcesLabel` | Help & Resources hub | Already role-named (shared by the submenu title and the hub's `<h1>`). No change needed. |
| `helpResourcesIntro()` | `helpResourcesIntro` | Help & Resources hub | Already role-named (the hub's orienting intro paragraph). No change needed. |
| `helpResourcesDefiningSectionsHeading()` | `helpResourcesDefiningSectionsHeading` | Help & Resources hub | Already role-named (the "Defining sections" group `<h2>`). No change needed. |
| `helpResourcesReferenceHeading()` | `helpResourcesReferenceHeading` | Help & Resources hub | Already role-named (the "Reference" group `<h2>`). No change needed. |
| `helpResourcesEditingHeading()` | `helpResourcesEditingHeading` | Help & Resources hub | Already role-named (the "Editing" group `<h2>`). No change needed. |
| `helpResourcesEditorTipsHeading()` | `helpResourcesEditorTipsHeading` | Help & Resources hub | Already role-named (the "Editor tips" group `<h2>`). No change needed. |
| `docsHubSekYmlLinkLabel()` | `docsHubSekYmlLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('sekYml')`). No change needed. |
| `docsHubConfigEditorLinkLabel()` | `docsHubConfigEditorLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('configEditor')`). No change needed. |
| `docsHubConfigAndYamlLinkLabel()` | `docsHubConfigAndYamlLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('configAndYaml')`). No change needed. |
| `docsHubFieldTypesLinkLabel()` | `docsHubFieldTypesLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('fieldTypes')`). No change needed. |
| `docsHubFieldTypesCatalogueLinkLabel()` | `docsHubFieldTypesCatalogueLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('fieldTypesCatalogue')`). No change needed. |
| `docsHubConfigurationLinkLabel()` | `docsHubConfigurationLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('configuration')`). No change needed. |
| `docsHubEditingValuesLinkLabel()` | `docsHubEditingValuesLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('editingValues')`). No change needed. |
| `docsHubHistoryAndClipboardLinkLabel()` | `docsHubHistoryAndClipboardLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('historyAndClipboard')`). No change needed. |
| `docsHubLivePreviewLinkLabel()` | `docsHubLivePreviewLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('livePreview')`). No change needed. |
| `docsHubLostValuesLinkLabel()` | `docsHubLostValuesLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('lostValues')`). No change needed. |
| `docsHubComposingPagesLinkLabel()` | `docsHubComposingPagesLinkLabel` | Help & Resources hub | Already role-named (link label for `DocsLinks::get('composingPages')`). No change needed. |

**Row count this task: 48. Ledger total: 108 rows (49 + 11 + 48) — the free reshape's rename
ledger is now complete.**
