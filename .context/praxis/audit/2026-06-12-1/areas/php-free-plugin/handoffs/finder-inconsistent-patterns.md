# Finder Handoff: inconsistent-patterns
## Area: php-free-plugin
## Audit: 2026-06-12-1

**Date:** 2026-06-12
**Agent:** finder (Phase 3)
**Working tree at start:** clean (git status confirms no staged or unstaged changes in source files)
**Area path:** `site/web/app/plugins/wp-component-editor/`
**Category:** inconsistent-patterns
**LSP note:** Area is PHP-only; TypeScript LSP server not used. All evidence gathered via rg and direct file reads.

---

## Pre-filter Results

Three pre-filter commands were adapted to the PHP area path (catalogue entry uses `src/`; adapted to `site/web/app/plugins/wp-component-editor/`).

**Error-handling / try-catch sites (source files only — tests excluded per Do NOT flag):**

```
includes/RestController.php:176,226,271
includes/AdminPages.php:280,412,572,982,993
includes/ConfigFileManager.php:35,107,152,183,254
includes/SectionRenderService.php:164
includes/ConfigLoader.php:22,375,407
includes/ConfigFormHandler.php:61
includes/PreviewController.php:145,216,396,477
includes/MetaBox.php:51
```

**Async-flow sites (.then / await):** None — area is PHP-only; no async constructs apply.

**Naming-convention sites (retrieval/mutation function naming):**

```
ConfigLoader.php:    getSection, getPostTypeConfig, getPostTypeHandles, getConfigForPostType, getGlobalContentTypeConfig
ConfigFileManager.php: listSections, listPostTypes, readFile, writeFile, deleteFile, duplicateFile, renameFile, isConfigured
ClipboardRepository.php: list_for_user, add_for_user, delete
ExtensionRegistryImpl.php: register_field_type, get_field_types, register_table, get_tables
AssetLoader.php: enqueue, enqueueYoastIntegration, getPreviewScriptUrl
AdminPages.php: registerMenu, renderSectionsPage, renderContentTypesPage, renderEditPage, renderFieldTypeLoadErrors, handleCreateConfig, renderAdminNotices
```

---

## Findings

```yaml
findings:

  - finding_id: php-free-plugin-inconsistent-patterns-1
    file: site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php
    line: "467-472"
    category: inconsistent-patterns
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'notice' site/web/app/plugins/wp-component-editor/includes/ -g '*.php' -i"
          result: |
            ConfigLoader.php:470:  echo '<div class="notice notice-error"><p>' ... '</p></div>';
            ConfigFormHandler.php:112: echo '<div class="notice notice-success is-dismissible"><p>' ...
            ConfigFormHandler.php:115: echo '<div class="notice notice-error is-dismissible"><p>' ...
            AdminPages.php:780:  echo '<div class="notice notice-error is-dismissible"><p>' ...
            AdminPages.php:945,947,949,952: echo '<div class="notice notice-success is-dismissible"><p>' ...
            AssetLoader.php:90:  echo '<div class="notice notice-warning is-dismissible"><p>';
      cited_code: |
        // ConfigLoader.php:467-472 (reference implementation — does NOT include is-dismissible)
        private function addAdminNotice(string $message): void
        {
            add_action('admin_notices', function () use ($message) {
                echo '<div class="notice notice-error"><p>' . esc_html($message) . '</p></div>';
            });
        }

        // ConfigFormHandler.php:112,115 (includes is-dismissible on both success and error notices)
        echo '<div class="notice notice-success is-dismissible"><p>' . ...
        echo '<div class="notice notice-error is-dismissible"><p>' . ...

        // AdminPages.php:780 (includes is-dismissible)
        echo '<div class="notice notice-error is-dismissible"><p>' . $message . '</p></div>';

        // AssetLoader.php:90 (includes is-dismissible)
        echo '<div class="notice notice-warning is-dismissible"><p>';
      references:
        - "site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php:112,115"
        - "site/web/app/plugins/wp-component-editor/includes/AdminPages.php:780,945,947,949,952"
        - "site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:90"
    what: >
      ConfigLoader::addAdminNotice() emits admin notices without the `is-dismissible` CSS class,
      while every other admin notice site in the plugin (ConfigFormHandler, AdminPages,
      AssetLoader) consistently includes `is-dismissible`.
    why: >
      Parse-error notices emitted by ConfigLoader cannot be dismissed by the admin user;
      operators working through a YAML misconfiguration see a persistent error that blocks
      the screen rather than one they can acknowledge and act on — inconsistent with the
      dismissibility contract every other notice in the plugin establishes.
    suggested_direction: >
      Align ConfigLoader::addAdminNotice() with the is-dismissible convention established
      by the three sibling notice sites.
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:

  - finding_id: php-free-plugin-inconsistent-patterns-2
    file: site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php
    line: "82-129"
    category: inconsistent-patterns
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'notice' site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php -i"
          result: "No output — ConfigFileManager does not call addAdminNotice() or emit any admin notice"
        - tool: rg
          command: "rg -n 'notice' site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php -i"
          result: |
            ConfigLoader.php:378: $this->addAdminNotice('WP Component Editor: Failed to parse section config ...')
            ConfigLoader.php:388: $this->addAdminNotice('WP Component Editor: Duplicate section handle ...')
            ConfigLoader.php:410: $this->addAdminNotice('WP Component Editor: Failed to parse post-type config ...')
            ConfigLoader.php:467: private function addAdminNotice(string $message): void
      cited_code: |
        // ConfigLoader.php:375-382 — section YAML parse failure surfaces via addAdminNotice()
        try {
            $parsed = Yaml::parseFile($file->getPathname());
        } catch (ParseException $e) {
            $this->addAdminNotice(
                'WP Component Editor: Failed to parse section config "' . basename($file->getPathname()) . '": ' . $e->getMessage()
            );
            continue;
        }

        // ConfigFileManager.php:107-111 — section YAML parse failure silently discards the file
        try {
            $parsed = Yaml::parseFile($absolutePath);
        } catch (ParseException $e) {
            continue;   // no notice, no logging
        }

        // ConfigFileManager.php:152-156 — post-type YAML parse failure equally silent
        try {
            $parsed = Yaml::parseFile($absolutePath);
        } catch (ParseException $e) {
            continue;   // no notice, no logging
        }
      references:
        - "site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:375-382"
        - "site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:407-413"
    what: >
      ConfigFileManager::listSections() and ::listPostTypes() silently swallow ParseException
      on per-file YAML parse failures (lines 107-111, 152-156), while ConfigLoader::loadSections()
      and ::loadPostTypes() — the parallel discovery operations — call addAdminNotice() on the
      same failure class, making the failure operator-visible.
    why: >
      Both classes perform equivalent YAML discovery operations over the same directory trees;
      a parse failure in ConfigFileManager's listing path leaves the operator with a missing
      section or post-type and no explanation, diverging from the notice-on-failure contract
      ConfigLoader established for the same concern.
    suggested_direction: >
      Align ConfigFileManager's per-file parse-failure paths with ConfigLoader's
      addAdminNotice() pattern, or document intentionally why the listing path uses a
      different suppression strategy.
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: php-free-plugin-inconsistent-patterns-3
    file: site/web/app/plugins/wp-component-editor/includes/ClipboardRepository.php
    line: "43-188"
    category: inconsistent-patterns
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'public function ' site/web/app/plugins/wp-component-editor/includes/ -g '*.php'"
          result: |
            ClipboardRepository.php:43:  public function list_for_user(int $user_id): array
            ClipboardRepository.php:99:  public function add_for_user(int $user_id, ...): int
            ClipboardRepository.php:188: public function delete(int $id, int $user_id): bool
            ExtensionRegistryImpl.php:28: public function register_field_type(FieldType $field_type): void
            ExtensionRegistryImpl.php:33: public function register_table(Table $table): void
            ExtensionRegistryImpl.php:41: public function get_field_types(): array
            ExtensionRegistryImpl.php:49: public function get_tables(): array
            ConfigLoader.php:49:   public function getSection(string $handle): ?array
            ConfigLoader.php:54:   public function getPostTypeConfig(string $postType): ?array
            ConfigFileManager.php:82:  public function listSections(): array
            ConfigFileManager.php:136: public function listPostTypes(): array
            ConfigFileManager.php:178: public function readFile(string $path, ...): array
            AdminPages.php:34:  public function registerMenu(): void
            AdminPages.php:127: public function renderSectionsPage(): void
            AssetLoader.php:18:  public function enqueue(): void
            PostMeta.php:50:     public function load(int $postId): string
      cited_code: |
        // ClipboardRepository.php:43 — snake_case
        public function list_for_user(int $user_id): array

        // ClipboardRepository.php:99 — snake_case
        public function add_for_user(int $user_id, string $section_handle, array $section_data): int

        // ExtensionRegistryImpl.php:28,33,41,49 — snake_case (all four public methods)
        public function register_field_type(FieldType $field_type): void
        public function get_field_types(): array

        // ConfigLoader.php:49 — camelCase (representative)
        public function getSection(string $handle): ?array

        // ConfigFileManager.php:82 — camelCase (representative)
        public function listSections(): array
      references: []
    what: >
      ClipboardRepository and ExtensionRegistryImpl use snake_case method names
      (list_for_user, add_for_user, register_field_type, get_field_types, get_tables,
      register_table) while all other plugin classes use camelCase — ConfigLoader,
      ConfigFileManager, AdminPages, AssetLoader, ConfigFormHandler, PostMeta,
      SectionRenderService, PreviewController, MetaBox.
    why: >
      The plugin has a clear camelCase method-naming convention; the two snake_case
      classes silently diverge and future contributors writing call-sites or implementing
      the ExtensionRegistry contract cannot infer the convention from the dominant pattern.
    suggested_direction: >
      Align ClipboardRepository and ExtensionRegistryImpl method names with the
      camelCase convention used by all other plugin classes (note: ExtensionRegistryImpl
      must also update the shared contract interface in packages/wpce-core/src/).
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope Observations

1. **ConfigLoader and ConfigFileManager constructors both silently swallow `.wce.yml` ParseException** (ConfigLoader line 22-26, ConfigFileManager line 35-39) — neither calls addAdminNotice() for root config parse failure. This is not an inter-file inconsistency (both classes agree on silent return for the root file), but it differs from ConfigLoader's per-section/per-post-type parse failure handling, which does surface notices. This intra-class inconsistency within ConfigLoader is out of scope for this category (Do NOT flag: "intra-file style mixing") but may be relevant to the error-handling-theater finder pass for this area.

2. **ConfigFormHandler::handleSubmission() separates \InvalidArgumentException and \RuntimeException** (lines 81-86) into two parallel catch blocks that execute identical redirect logic — the two blocks could be merged to `catch (\InvalidArgumentException|\RuntimeException $e)`. Out of scope for inconsistent-patterns (this is intra-file); surfaced for the error-handling-theater finder.

3. **PostMeta::load()** uses the verb `load` (line 50) for a data-retrieval operation, while all other retrieval functions in the plugin use `get*` or `list*` verbs (ConfigLoader, ConfigFileManager, SectionRenderer::getData()). This is a single outlier; there are not two competing groups large enough to form an inter-file inconsistency finding under the catalogue's "group by equivalent context" criterion — flagging would violate the Do NOT flag rule against speculative or non-equivalent-context findings. Surfaced here for awareness.

---

## Git Status Confirmation

Source files are read-only throughout this pass. The only files created are this handoff and the process-reflection handoff (both under `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/`). No source files were modified or staged.
