# Implementation Plan: Config Editor

**Spec**: `.claude/specs/config-editor/spec.md`
**Created**: 2026-04-07
**Complexity**: 16hr

## Approach

We're building a meta-editor — the WCE field system editing its own configuration — using three new PHP classes following the plugin's existing modular pattern (one class per concern, hooked via `add_action`), server-rendered WordPress admin pages with `WP_List_Table` for listings, and the unchanged React editor mounting via the same DOM contract used by the content editor.

We're using this approach because:
- The plugin already establishes a clear class-per-concern pattern (MetaBox, PostMeta, ConfigLoader, AssetLoader, PreviewController) — we follow it exactly with AdminPages, ConfigFileManager, ConfigFormHandler
- The React editor's DOM contract is fully decoupled from its data source — it receives a `PageTypeConfig` JSON and syncs state to a hidden input, regardless of what happens on form submission (see `src/main.tsx:23-91` and `includes/MetaBox.php:22-59`)
- Symfony YAML v7.4.1 already provides `Yaml::dump()` alongside the `Yaml::parseFile()` the plugin uses (see `site/web/app/plugins/wp-component-editor/composer.json`)

### Alternatives Considered

- **REST API endpoints for CRUD**: Rejected — adds infrastructure the React app doesn't need. The standard WordPress form submission pattern (hidden input → POST → PHP handler) is simpler and matches the existing content editor flow.
- **React-rendered data tables**: Rejected — requires the React app to know about file listing, which is outside its responsibility. Server-rendered `WP_List_Table` is the WordPress convention and keeps the React app focused on field editing.
- **Storing meta-configs in PHP arrays**: Rejected — YAML files are more maintainable, dogfood the config format, and can be validated with the existing schema tooling.

## Implementation Phases

### Phase 1: PHP Admin Infrastructure + File Operations

**Goal**: All PHP infrastructure — admin pages with data tables, file I/O with full CRUD, form submission handling, and security boundaries. After this phase, the admin pages render and all file operations work, but the React editor doesn't mount yet.

**Complexity**: 8hr
**Dependencies**: None

**Tasks**:

1. **ce-1-1**: Create `ConfigFileManager` class with scoped file I/O
   - Create `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` following the PSR-4 autoload pattern (`WCE\` namespace, see `site/web/app/plugins/wp-component-editor/composer.json:14-16`)
   - Constructor receives theme directory path and reads `.wce.yml` to resolve section and post-type directories (follow `includes/ConfigLoader.php:13-47` for `.wce.yml` parsing pattern)
   - Methods: `listSections()` (recursive glob matching `ConfigLoader::loadSections()` at line 178-216), `listPostTypes()` (flat glob matching `ConfigLoader::loadPostTypes()` at line 218-237), `readFile($path)` returns parsed YAML as PHP array, `writeFile($path, $data)` converts array to YAML via `Yaml::dump()` and writes, `deleteFile($path)`, `duplicateFile($sourcePath, $newHandle)`, `renameFile($oldPath, $newPath)`
   - Path validation: all methods call a private `validatePath($path)` that resolves realpath, rejects `..` segments, rejects absolute paths, and verifies the resolved path is within the scoped directory
   - `isConfigured()` method returns whether `.wce.yml` exists and directories are valid
   - Write PHPUnit tests in `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` following the temp directory pattern from `tests/ConfigLoaderTest.php:19-50` (setUp creates temp dirs with fixture YAML, tearDown cleans up)
   - Test cases: list discovery matches ConfigLoader's glob pattern, read/write round-trip fidelity, delete removes file, duplicate creates copy with modified handle, rename moves file, path traversal rejection (test `../etc/passwd`, absolute paths, symlink escapes)
   - Validation: `make test`
   - Generator template: `generator/general.md` — PHP class, no React/JSX involved
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — YAML discovery pattern to match (loadSections, loadPostTypes)
     - `site/web/app/plugins/wp-component-editor/tests/ConfigLoaderTest.php` — PHP test patterns (temp dirs, fixture YAML, WP_UnitTestCase)
     - `site/web/app/plugins/wp-component-editor/composer.json` — namespace and autoload config
     - `site/web/app/themes/sage/.wce.yml` — the config file format being parsed
     - `site/web/app/themes/sage/resources/views/blocks/hero.yaml` — example section YAML for round-trip testing

2. **ce-1-2**: Create `AdminPages` class with menu registration and data tables
   - Create `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
   - Constructor receives `ConfigFileManager` and `ConfigLoader` instances
   - Register top-level admin menu via `add_menu_page()` in `admin_menu` hook, with two sub-pages via `add_submenu_page()` — "Sections" and "Content Types"
   - Capability gate: `edit_themes` on all pages
   - Sections list page: render a table (using `WP_List_Table` or a simpler HTML table — evaluate which fits better during implementation) showing handle, label, category, file path, and row actions (Edit, Duplicate, Delete)
   - Content Types list page: similar table showing filename and row actions
   - "Create New" button at top of each table
   - Delete action: link with nonce that triggers `ConfigFileManager::deleteFile()` after capability check, with JavaScript `confirm()` dialog
   - Duplicate action: link with nonce that triggers `ConfigFileManager::duplicateFile()`
   - Empty state when `ConfigFileManager::isConfigured()` returns false: display setup instructions with an example `.wce.yml` config block the developer can copy
   - Hook into `wp-component-editor.php` following the existing pattern (lines 24-29 for instantiation, lines 36-58 for hook registration)
   - Write tests in `tests/AdminPagesTest.php` — verify menu registration, capability checks, table rendering with fixture data, empty state rendering
   - Validation: `make test`
   - Generator template: `generator/general.md` — PHP admin page rendering, no React/JSX
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — hook registration pattern to extend (lines 24-58)
     - `site/web/app/plugins/wp-component-editor/includes/MetaBox.php` — existing admin rendering patterns
     - `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — section data structure for table columns
     - `site/web/app/plugins/wp-component-editor/tests/MetaBoxTest.php` — PHP test patterns for admin output capture

3. **ce-1-3**: Create `ConfigFormHandler` class for form submission processing
   - Create `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`
   - Constructor receives `ConfigFileManager` instance
   - `handleSubmission()` method hooked to `admin_post_wce_save_config` action (WordPress admin POST handling)
   - Security: verify nonce (`wp_verify_nonce` with `wce_config_nonce` action), check `edit_themes` capability — follow the exact security pattern from `includes/PostMeta.php:19-48`
   - Read hidden input value from `$_POST['wce_config_data']`, validate JSON via `json_decode()` + `json_last_error()` check (same pattern as PostMeta.php:42-45)
   - Read file path and action type (create/update) from form fields
   - For create: validate path, write new file via `ConfigFileManager::writeFile()`
   - For update: if path changed, call `ConfigFileManager::renameFile()` then write; otherwise just write
   - Redirect back to list page with success/error admin notice via `add_settings_error()` + `set_transient()` pattern
   - Write tests in `tests/ConfigFormHandlerTest.php` — nonce verification, capability rejection, JSON validation, create flow, update flow, path change flow
   - Validation: `make test`
   - Generator template: `generator/general.md` — PHP form handling, no React/JSX
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/PostMeta.php` — security pattern (nonce, capability, JSON validation) at lines 19-48
     - `site/web/app/plugins/wp-component-editor/tests/PostMetaTest.php` — test patterns for security checks

**Gotchas**:
- WordPress `WP_List_Table` is semi-private API (marked `@access private` in WP core). Many major plugins use it anyway, but if it proves problematic, a simple HTML table with the same styling classes works fine. The generator should try `WP_List_Table` first and fall back to manual HTML if issues arise.
- The `admin_post_{action}` hook requires the form to include `action` as a hidden field. The generator must ensure the edit form includes `<input type="hidden" name="action" value="wce_save_config">` for routing to work.
- PHP's `file_put_contents()` needs write permissions on the theme directory. Docker containers typically run PHP as www-data — the theme directory in the Bedrock setup (`site/web/app/themes/sage/`) should be writable, but if tests fail due to permissions, the temp directory approach in tests sidesteps this.

### Phase 2: Mount Integration

**Goal**: The React editor mounts on config editor pages using the same DOM contract. PHP renders the form with container, config script tag, hidden input, and root div. Assets are conditionally enqueued.

**Complexity**: 2hr
**Dependencies**: Phase 1

**Tasks**:

4. **ce-2-1**: Render edit/create page with React editor mount
   - Add `renderEditPage()` method to `AdminPages` class
   - Render a standard WordPress admin form (`<form method="post" action="admin-post.php">`) wrapping the `.cf-section-editor` container — replicate the DOM structure from `includes/MetaBox.php:41-58`
   - Include: nonce field (`wp_nonce_field('wce_config_nonce', 'wce_config_nonce_field')`), action hidden input, file path hidden input, config data hidden input
   - For edit: load existing YAML via `ConfigFileManager::readFile()`, `json_encode()` as initial values in the hidden input
   - For create: empty initial values (`{}`)
   - Config script tag: for now, use a minimal hardcoded test config (`{"fields": [{"label": "Label", "handle": "label", "type": "text"}]}`) to verify React mounts — the real meta-config comes in Phase 3
   - No `data-cms` script tag needed (no CMS data in config editor context)
   - Extend the `admin_enqueue_scripts` hook in `wp-component-editor.php:58-78` to also trigger on config editor screens — check `get_current_screen()` for the config editor page slugs
   - The existing `AssetLoader::enqueue()` at `includes/AssetLoader.php:18-60` handles all asset loading — just call it on the right screens
   - Add the same ESM module `script_loader_tag` filter (wp-component-editor.php:65-73) for config editor pages
   - Browser test: navigate to config editor, click edit on a section, verify the React editor renders with the test text field, type in it, verify hidden input updates
   - Validation: `make test` for PHP tests; browser test for mount verification
   - Generator template: `generator/general.md` — PHP rendering + WordPress hook wiring, no React changes
   - Evaluator template: `evaluator/prompt.md` — browser evaluation warranted
   - Validations: `["php-test", "browser"]`
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/MetaBox.php` — DOM contract to replicate (lines 22-59)
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — asset enqueuing hook to extend (lines 58-78)
     - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` — asset loading to reuse (lines 18-60)
     - `src/main.tsx` — React mount expectations (lines 23-91, container selectors, data extraction)
     - `src/App.tsx` — provider hierarchy, conditional WordPressProvider skip when cmsData absent (lines 125-142)

**Gotchas**:
- The React app looks for `.cf-section-editor` containers. The config editor pages must use this exact class. If we wanted a different selector to avoid conflicts (e.g., if both a post editor and config editor could theoretically be on the same page), we'd need React changes — but that scenario doesn't arise in practice, so same class is fine.
- The `admin_enqueue_scripts` hook currently returns early if `$screen->base !== 'post'` (wp-component-editor.php:60-63). The config editor pages will have a different screen base (e.g., `toplevel_page_wce-config`). The conditional needs to be updated to also allow config editor screen bases.

### Phase 3: Section Meta-Config

**Goal**: Author the complete meta-config YAML that describes how to edit a section config. This is the largest single artifact — a `PageTypeConfig` with top-level section properties and a repeater for the fields array, with cascading `showWhen` for all 32+ field types.

**Complexity**: 8hr
**Dependencies**: Phase 2

**Tasks**:

5. **ce-3-1**: Author section meta-config YAML
   - Create `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml`
   - Structure as a `PageTypeConfig` (matching `src/types/index.ts:1172-1180`):
     ```
     fields:
       - top-level section properties (label, handle, templatePath, category, icon, description)
       - repeater for "fields" array
         - each entry: base field properties (label, handle, type, description)
         - showWhen cascading from type select for type-specific options
     ```
   - Top-level fields:
     - `label` (text, required)
     - `handle` (text, required)
     - `templatePath` (text, optional)
     - `category` (text, required)
     - `icon` (text — not icon field type, since we're defining a config value not picking from a sprite)
     - `image` (text, optional — URL string)
     - `description` (textarea, optional)
   - Fields repeater (`type: repeater`, `fields` array):
     - `label` (text)
     - `handle` (text)
     - `type` (select with all field type values as options — text, email, number, password, url, textarea, range, select, radio, checkbox, switch, button-group, color, calendar, time, datetime, date-range, icon, tabs, repeater, children, sections, block-padding, link, address, map, location, image, file, gallery, post-object, taxonomy, user, menu, wysiwyg, oembed, hidden)
     - `description` (textarea, optional)
     - `triggersPreviewRefresh` (switch, optional)
     - Validation sub-section (repeater for validation rules — each entry has `type` select [required, email, minLength, maxLength], `message` text, `value` number with showWhen on minLength/maxLength)
     - showWhen config: `field` (text), `value` (text) — shown via a toggle or always visible since it's simple
     - Adornment config: `pre.icon` (text), `pre.text` (text), `post.icon` (text), `post.text` (text)
   - Type-specific options via `showWhen` on the `type` field:
     - **number**: `min` (number), `max` (number), `step` (number) — shown when type=number
     - **textarea**: `minLength` (number), `maxLength` (number) — shown when type=textarea
     - **range**: `min`, `max`, `step`, `dual` (switch), `defaultValue`, `defaultMin`, `defaultMax` — shown when type=range
     - **select**: `multiple` (switch), `display` (select: dropdown/transfer/combobox), `searchable` (switch, showWhen display=transfer) — and a repeater for `options` (label, value, icon) — shown when type=select
     - **radio**: options repeater (label, value) — shown when type=radio
     - **checkbox**: options repeater (label, value) — shown when type=checkbox
     - **button-group**: `display` (select: text/icon/icon-text), `multiple` (switch), `svgPath` (text), options repeater (label, value, icon) — shown when type=button-group
     - **color**: `swatchesOnly` (switch), `freeform` (switch), `svgPath` (text), swatches repeater (label, value) — shown when type=color
     - **calendar/time/datetime/date-range**: `format` (text) — shown when type matches each
     - **icon**: `svgPath` (text, required), icons repeater (label, value), `searchable` (switch) — shown when type=icon
     - **tabs**: `showTitle` (switch) — shown when type=tabs. Note: tabs also need a nested fields array for tab definitions, but this creates recursive depth handled by the repeater's own nesting
     - **repeater**: `maxEntries` (number), `minEntries` (number), `collapsible` (switch) — shown when type=repeater. Like tabs, repeater has a nested fields array
     - **children**: `multiple` (switch) — shown when type=children. The `sections` property on children references other section configs
     - **sections**: sections transfer-list — shown when type=sections (this requires PHP to populate the options from discovered sections, similar to Phase 4)
     - **block-padding**: breakpoints repeater, presets repeater, defaults repeater (breakpoint, start, end) — shown when type=block-padding
     - **link**: types repeater, anchors repeater — shown when type=link
     - **address**: `placeholder` (text), countries repeater — shown when type=address
     - **map**: `defaultCenter.lat` (number), `defaultCenter.lng` (number), `defaultZoom` (number), `reverseGeocode` (switch), `height` (number) — shown when type=map
     - **location**: `placeholder` (text), countries repeater, `defaultCenter.lat/lng`, `defaultZoom`, `height` — shown when type=location
     - **gallery**: `max` (number) — shown when type=gallery
     - **post-object**: `post_type` (text or repeater for multiple), `placeholder` (text) — shown when type=post-object
     - **taxonomy**: `taxonomy` (text), `multiple` (switch), `placeholder` (text) — shown when type=taxonomy
     - **user/menu/oembed**: `placeholder` (text) — shown for each type
     - **wysiwyg**: `toolbar` (text) — shown when type=wysiwyg
     - **image/file**: no additional options
     - **hidden/text/email/password/url/switch**: no additional options beyond base
   - Since `showWhen` only supports single field=value conditions, fields shared across types (like `placeholder`) must be repeated per type. For example, separate `placeholder` fields each with their own `showWhen` for taxonomy, user, menu, oembed, post-object, address, location.
   - Update `AdminPages::renderEditPage()` to load this meta-config via `Yaml::parseFile()` and pass as the config script tag JSON
   - Browser test: navigate to section editor, verify all top-level fields render, add a field via repeater, select different types, verify showWhen reveals correct options for each type
   - Validation: `npm run lint:config` (validate meta-config against schema if applicable); browser test for showWhen verification
   - Generator template: `generator/general.md` — YAML authoring + minor PHP glue, no React/JSX
   - Evaluator template: `evaluator/prompt.md` — browser evaluation warranted
   - Validations: `["lint-config", "browser"]`
   - Context files:
     - `src/types/index.ts` — complete field type definitions and option interfaces (lines 39-60 for FieldType, 139-961 for all option interfaces, 987-1011 for BaseFieldConfig, 1047-1085 for SectionConfigField union)
     - `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — real-world config examples showing all field types in use
     - `src/dev/configs/showcase.yaml` — dev harness examples with showWhen patterns
     - `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — JSON schema for validation reference
     - `src/hooks/useFieldVisibility.ts` — showWhen mechanics (sibling field lookup, string equality)
     - `src/components/fields/RepeaterField.tsx` — repeater implementation for understanding nesting capabilities

**Gotchas**:
- `showWhen` only works on siblings within the same section/nesting level. All type-conditional fields must be at the same level as the `type` select field inside the repeater entry. Do not nest them deeper.
- Shared properties (like `placeholder` used by 5+ field types) must be duplicated as separate fields with individual `showWhen` conditions. This makes the meta-config verbose but is the only way with single-condition `showWhen`.
- Recursive field definitions (tabs containing fields, repeater containing fields, children containing sections with fields) create deeply nested repeaters-within-repeaters. The React editor handles this (recursive nesting is a core feature per `src/components/fields/FieldRenderer.tsx:178-228`), but the meta-config needs to express it correctly. The inner `fields` array for tabs/repeater should itself be a repeater with the same field definition structure — this is genuinely recursive.
- The `sections` type option within the fields repeater (when a developer defines a field of type `sections`) needs a transfer-list populated with discovered section handles. This requires PHP to inject the options dynamically, similar to Phase 4. The meta-config YAML defines the field structure, but PHP must populate the options array at render time before passing to the React editor.

### Phase 4: Content-Type Meta-Config

**Goal**: Author the meta-config for editing content-type configs. Simpler than the section meta-config — primarily preview settings and a sections transfer-list.

**Complexity**: 2hr
**Dependencies**: Phase 2, Phase 3 (for the sections transfer-list population pattern established in Phase 3)

**Tasks**:

6. **ce-4-1**: Author content-type meta-config with dynamic section population
   - Create `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml`
   - Structure as a `PageTypeConfig`:
     - `preview` (switch)
     - `previewDebounce` (number, showWhen preview=true — note: switch stores "true"/"false" as strings for showWhen matching)
     - `fields` array definition — the content-type config's top-level fields. For the common case this is a single `sections` type field. For the tabbed case (like `main.yaml` lines 4-25), this could be a tabs structure wrapping sections.
     - A transfer-list select for available sections, populated dynamically by PHP from `ConfigLoader::getSections()` or `ConfigFileManager::listSections()`
   - Update `AdminPages::renderEditPage()` to detect whether editing a section or content-type config and load the appropriate meta-config
   - PHP glue: when rendering the content-type edit page, read the meta-config YAML, find the sections transfer-list field, inject the `options` array from discovered section handles (each section becomes a `{label: section.label, value: section.handle}` entry)
   - Browser test: navigate to content-type editor, verify preview toggle shows/hides debounce field, verify transfer-list is populated with discovered sections, select some sections, save, verify YAML output
   - Validation: browser test
   - Generator template: `generator/general.md` — YAML authoring + PHP option injection, no React/JSX
   - Evaluator template: `evaluator/prompt.md` — browser evaluation warranted
   - Validations: `["php-test", "browser"]`
   - Context files:
     - `site/web/app/themes/sage/config/post-types/main.yaml` — real content-type config with tabs and preview (reference for what the meta-config must describe)
     - `site/web/app/themes/sage/config/post-types/post.yaml` — simpler content-type config
     - `src/types/index.ts` — PageTypeConfig definition at lines 1172-1180
     - `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — the section meta-config from Phase 3 as a pattern reference

**Gotchas**:
- Switch field values are stored as strings by the editor ("true"/"false"), and `showWhen` does string comparison. The `previewDebounce` field's `showWhen` must use `value: "true"` (string), not boolean `true`.
- The content-type config format supports both flat `sections` arrays (like `post.yaml`) and nested `tabs` wrapping sections (like `main.yaml`). The meta-config should support the full structure — this likely means including tabs capability within the fields definition, which adds complexity similar to the section meta-config's recursive fields.

### Phase 5: JSON↔YAML Transformation

**Goal**: PHP transformation layer that maps between the editor's JSON output (shaped by the meta-config's field handles) and the YAML config file format. Round-trip tests ensuring fidelity.

**Complexity**: 4hr
**Dependencies**: Phase 3

**Tasks**:

7. **ce-5-1**: Implement JSON↔YAML transformation with round-trip tests
   - Add transformation methods to `ConfigFormHandler` (or a dedicated `ConfigTransformer` class if the logic warrants it)
   - `editorToConfig($editorJson, $configType)`: transforms the JSON output from the editor (keyed by meta-config field handles) into the YAML config structure. For sections: maps top-level fields directly, maps the `fields` repeater array to the `fields` config array, flattens type-specific options from showWhen groups back to top-level field properties.
   - `configToEditor($configArray, $configType)`: reverse transformation — takes a parsed YAML config and restructures it to match the meta-config's field handles for initial editor values.
   - The transformation complexity depends on how the meta-config organises type-specific fields. If the meta-config uses the same handles as the YAML config (e.g., `options` field in the meta-config maps directly to `options` in YAML), the transformation is largely pass-through. If the meta-config groups properties differently (e.g., wrapping type-specific options in a container), flattening/unflattening is needed.
   - `Yaml::dump()` parameter tuning: test `inline` depth (2-4) and `indent` (2 or 4) to produce readable output matching the style of existing configs like `showcase.yaml`. Compare output against hand-authored configs.
   - Write comprehensive PHPUnit tests in `tests/ConfigTransformerTest.php`:
     - Round-trip test for every field type: create a config array, transform to editor JSON, transform back, assert identical
     - Test nested structures: children with inline sections, tabs with nested fields, repeaters
     - Test edge cases: empty fields array, optional properties omitted, validation rules
     - Test YAML output readability: dump and compare against expected YAML strings
   - Validation: `make test`
   - Generator template: `generator/general.md` — PHP data transformation, no React/JSX
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — the meta-config defines the editor's field structure; the transformation maps between this and the YAML config format
     - `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — reference for expected YAML output style
     - `site/web/app/themes/sage/resources/views/blocks/hero.yaml` — simple config for basic round-trip test cases
     - `site/web/app/themes/sage/resources/views/blocks/cta.yaml` — config with children for nested structure tests
     - `src/types/index.ts` — SectionConfigField union (lines 1047-1085) and SectionConfig (lines 1141-1161) for understanding the target data shape

**Gotchas**:
- `Yaml::dump()` with default `inline: 2` will inline arrays of simple values (like validation rules) but expand objects. This may need tuning — existing configs use inline arrays for simple option lists (e.g., `sections: [hero, cta]`) but expanded format for complex objects. Test with real configs and adjust `inline` parameter.
- The editor stores field values as strings (text fields), comma-separated strings (multi-select), or nested objects (compound fields, repeaters). The transformation must handle type coercion — for example, converting a `"500"` string from a number field back to integer `500` in YAML, or converting `"true"` from a switch to boolean `true`.
- Repeater values include internal `_id` UUIDs that must be stripped during transformation (see `src/components/fields/RepeaterField.tsx:19-32` for the `toExternalEntries` pattern — PHP needs equivalent logic).

**Deferred from Phase 4 review (ce-4-review): switch-field bool↔string coercion.** Switch fields currently store their values as the strings `"true"` / `"false"` in editor state (required for `showWhen` matching). This means round-tripping any YAML with boolean values through the editor silently coerces booleans to quoted strings on save. Phase 4 review confirmed this is load-bearing: content-type configs have top-level bool fields like `preview` and `triggersPreviewRefresh`, and saving through the editor mutates `preview: true` to `preview: 'true'`. The Phase 5 JSON-YAML transformer MUST include explicit bool↔string casting at both boundaries — save-time cast from string form back to bool, load-time cast from bool to string — so round-trip is type-stable. Add round-trip tests that cover bool fidelity for switch-field values specifically.

## Diagram Impact

- `.claude/diagrams/architecture/overall-architecture.md`: affected by ce-2-1 — the architecture diagram should be updated to show the config editor admin pages as a parallel mount path alongside the post editor MetaBox. The diagram currently shows WordPress → MetaBox → React Editor; it should also show WordPress → AdminPages → React Editor (same editor, different data source).
- `.claude/diagrams/architecture/crud-operations.md`: affected by ce-1-1, ce-1-3 — the CRUD diagram traces add/update/delete through EditorStateContext → sectionsDataLayer → Immer. The config editor has a parallel CRUD path through AdminPages → ConfigFormHandler → ConfigFileManager → file system. Worth noting in the diagram but may warrant a separate config-editor-specific diagram rather than modifying the existing one.

## Lesson Suggestions

- **Phase 1**: `fix-all-errors` — when creating new PHP classes and tests, fix any pre-existing validation errors encountered rather than ignoring them. `acceptance-criteria` — ensure the CRUD operations actually verify file system state, not just return codes.
- **Phase 3**: `premature-abstraction` — the meta-config YAML will be verbose due to repeated `showWhen` fields. Resist the urge to create abstractions or helper mechanisms; the repetition is the correct approach given `showWhen`'s single-condition constraint. `config-enablement` — ensure the meta-config YAML file path is correctly referenced in AdminPages; don't assume it will be auto-discovered.
- **Phase 5**: `acceptance-criteria` — round-trip tests must verify actual data fidelity, not just "no errors thrown." Test that the output config is identical to the input config after a full round-trip.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - MetaBox DOM pattern: `includes/MetaBox.php:22-59`
  - Security pattern: `includes/PostMeta.php:19-48`
  - YAML discovery: `includes/ConfigLoader.php:178-237`
  - Hook registration: `wp-component-editor.php:24-58`
  - React mount: `src/main.tsx:23-91`
  - Type definitions: `src/types/index.ts:39-60, 139-961, 987-1085, 1141-1180`

- [x] No placeholders or TODOs in implementation steps

- [x] Every task has executable validation command
  - PHP tasks: `make test`
  - Browser tasks: browser test via agent-browser
  - Config validation: `npm run lint:config`

- [x] Integration points mapped to specific files
  - Plugin registration: `wp-component-editor.php:24-29` (class instantiation), `:36-58` (hook registration)
  - Asset enqueuing: `wp-component-editor.php:58-78` (screen check to extend)
  - DOM contract: `includes/MetaBox.php:41-58` (structure to replicate)

- [x] Gotchas documented with mitigation strategies
  - WP_List_Table semi-private API → fallback to manual HTML table
  - showWhen single-condition → duplicate fields per type
  - Yaml::dump() inline depth → test and tune parameters
  - String/type coercion in transformation → explicit casting

- [x] External dependencies have versions specified
  - No new dependencies. Symfony YAML v7.4.1 already installed.

- [x] Edge cases listed with test approaches
  - Path traversal: test `..`, absolute paths, symlinks in ConfigFileManagerTest
  - Empty configs: round-trip test with empty fields array
  - Missing .wce.yml: empty state rendering test in AdminPagesTest
  - Recursive nesting: tabs-in-repeater and repeater-in-repeater round-trip tests

- [x] Template selections have rationale
  - All tasks use `generator/general.md` — PHP classes, YAML authoring, no React/JSX

- [x] Context files reference actual codebase paths
  - All paths verified against codebase exploration results

## Codebase Patterns Identified

- **Class Architecture**: One PHP class per concern, instantiated in `wp-component-editor.php:24-29`, methods hooked via `add_action` at lines 36-58. New classes follow this exact pattern.
- **Security**: Nonce verification + capability check + input validation, consistently applied in `PostMeta.php:19-48` and `PreviewController.php:36-102`. Config editor uses `edit_themes` capability instead of `edit_post`.
- **YAML Handling**: `Yaml::parseFile()` for reading (ConfigLoader.php:23, 195, 225). `Yaml::dump()` available but unused — new territory for writing.
- **Testing**: `WP_UnitTestCase` base class, temp directories for fixtures, `ob_start()`/`ob_get_clean()` for output capture, factory methods for WP objects. See `tests/ConfigLoaderTest.php` and `tests/MetaBoxTest.php`.
- **DOM Contract**: Container with `.cf-section-editor` class, `data-config` script tag, optional `data-cms` script tag, hidden input, root div. React discovers and mounts automatically. See `MetaBox.php:41-58` and `main.tsx:23-91`.
- **Asset Loading**: Vite manifest-driven, conditional on screen type, ESM module tag transformation. See `AssetLoader.php:18-60` and `wp-component-editor.php:58-78`.

## Deviation Budget

**Expected deviations**: 2-3 across 7 tasks
**Reasoning**: Phase 1 (PHP infrastructure) and Phase 2 (mount) are well-understood WordPress patterns with low deviation risk. Phase 3 (meta-config) has the highest deviation risk — the `showWhen` cascading for 32+ types may surface limitations requiring workarounds. Phase 5 (transformation) may reveal that the editor's JSON shape doesn't map as cleanly to YAML as assumed, requiring transformation logic adjustments.

## Dependencies & Integration Points

**External dependencies**: None new. Symfony YAML v7.4.1 already installed.

**Integration points**:
- `wp-component-editor.php:24-29`: Add `ConfigFileManager`, `AdminPages`, `ConfigFormHandler` instantiation
- `wp-component-editor.php:36-58`: Add `admin_menu` hook for AdminPages, `admin_post_*` hook for ConfigFormHandler
- `wp-component-editor.php:58-78`: Extend `admin_enqueue_scripts` conditional to include config editor screen bases
- `includes/AssetLoader.php:18-60`: Reuse existing `enqueue()` method (no modifications needed)
- `includes/ConfigLoader.php`: Reuse for section handle discovery (content-type transfer-list population)

## Risk Assessment

**High risk areas**:
- Meta-config authoring (Phase 3): the cascading `showWhen` for 32+ field types is the largest single artifact and most likely to surface limitations. Mitigation: browser testing validates each type's options render correctly.
- JSON↔YAML transformation (Phase 5): the mapping between editor output and YAML config shape may require non-trivial restructuring. Mitigation: comprehensive round-trip tests with real config fixtures.

**Unknown complexity**:
- Recursive field definitions in the meta-config (tabs/repeater/children containing their own fields arrays) — the depth of repeater nesting this requires is untested at this scale. Will learn during Phase 3 browser testing.
- `Yaml::dump()` output formatting — whether the default parameters produce human-readable YAML matching the style of existing configs. Will learn during Phase 5 testing.

## Success Criteria

- [ ] Admin menu with Sections and Content Types sub-pages appears for users with `edit_themes` capability
- [ ] Data tables list discovered configs with correct properties and working CRUD actions
- [ ] Empty state with `.wce.yml` instructions shown when config file is missing
- [ ] React editor mounts on edit/create pages with meta-config
- [ ] Section meta-config covers all 32+ field types with cascading showWhen
- [ ] Content-type meta-config provides transfer-list populated with discovered sections
- [ ] Saving produces valid YAML files discoverable by ConfigLoader
- [ ] YAML round-trip preserves all config properties without data loss
- [ ] Path traversal attempts are rejected
- [ ] Nonce verification and capability checks on all operations
- [ ] No regressions in existing content editor functionality
