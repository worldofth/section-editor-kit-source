# Verifier Handoff: inconsistent-patterns
## Area: php-free-plugin
## Audit: 2026-06-12-1

**Date:** 2026-06-12
**Agent:** verifier (Phase 4)
**Working tree at start:** clean (no staged or unstaged changes in source files)
**Area path:** `site/web/app/plugins/wp-component-editor/`
**Category:** inconsistent-patterns
**Finder file verified:** `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/finder-inconsistent-patterns.md`
**LSP note:** Area is PHP-only; TypeScript LSP server not used. All verification performed via rg re-runs and direct file reads at cited locations.

---

## Pre-filter Re-run Results

Both deterministic pre-filter commands were re-run against the live source.

**Notice sites (rg -n 'notice' ... -i):**
Re-run confirmed all notice sites cited by the finder. ConfigLoader.php line 470 emits `notice notice-error` without `is-dismissible`. ConfigFormHandler.php lines 112, 115 and AdminPages.php lines 780, 945, 947, 949, 952 and AssetLoader.php line 90 all include `is-dismissible`. Pre-filter output matches finder's `evidence.deterministic` for finding 1.

**Public function naming (rg -n 'public function ' ...):**
Re-run confirmed all function declarations cited by the finder. ClipboardRepository.php lines 43, 99, 188 use snake_case. ExtensionRegistryImpl.php lines 28, 33, 41, 49 use snake_case. All other classes (ConfigLoader, ConfigFileManager, AdminPages, AssetLoader, ConfigFormHandler, PostMeta, SectionRenderService, PreviewController, MetaBox, RestController, ConfigTransformer, SectionRenderer) use camelCase. Pre-filter output matches finder's `evidence.deterministic` for finding 3.

**ConfigFileManager silent parse (rg -n 'notice' ... ConfigFileManager.php):**
Re-run confirmed no notice calls in ConfigFileManager.php. Pre-filter output matches finder's `evidence.deterministic` for finding 2.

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
    verifier_status: verified
    verifier_notes: >
      Live read of ConfigLoader.php:467-472 confirms the cited snippet exactly (no
      is-dismissible). rg re-run confirms all four sibling notice sites (ConfigFormHandler
      112/115, AdminPages 780/945/947/949/952, AssetLoader 90) include is-dismissible.
      Evidence is current and the inter-file inconsistency is confirmed.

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
    verifier_status: verified
    verifier_notes: >
      Live read of ConfigFileManager.php:107-111 and 152-156 confirms bare `continue` with
      no notice or logging on ParseException for both listSections() and listPostTypes().
      Live read of ConfigLoader.php:375-382 and 407-413 confirms addAdminNotice() calls on
      the parallel failure paths. rg re-run confirms zero notice occurrences in
      ConfigFileManager.php. All cited code matches live source exactly.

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
    verifier_status: verified
    verifier_notes: >
      Live reads of ClipboardRepository.php:43, 99, 188 and ExtensionRegistryImpl.php:28,
      33, 41, 49 confirm all cited snake_case declarations exactly. rg re-run of all public
      function declarations across the plugin confirms the two-class snake_case divergence
      against the dominant camelCase convention used by every other class in the area.
      Evidence is current and the inter-file inconsistency is confirmed.
```

---

## Coverage Gaps

No gaps identified. The pre-filter re-run produced results consistent with the finder's enumeration. All candidate sites surfaced by the pre-filter were accounted for in the three findings. The finder's note that `MetaBox::register()` uses a WordPress hook-convention `post_type` parameter (not a retrieval-verb finding) and that `PostMeta::load()` is a single outlier without a rival group are both correct — neither warrants elevation to a finding under the catalogue's inter-file equivalence criterion. No pre-filter candidates were left uncovered.

---

## Git Status Confirmation

Source files are read-only throughout this pass. The only files created are this verifier handoff and the process-reflection handoff (both under `.context/praxis/audit/2026-06-12-1/areas/php-free-plugin/handoffs/`). The finder's file (`finder-inconsistent-patterns.md`) was read but not modified and remains byte-identical. No source files were modified or staged.
