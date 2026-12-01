# Implementation Plan: Theme Integration

**Spec**: `.claude/specs/theme-integration/spec.md`
**Created**: 2026-03-03
**Complexity**: 16hr

## Approach

The implementation follows the spec's three-pillar structure: theme config bridge, CLI scaffolding, and frontend rendering. We're building these as sequential phases because each layer depends on the previous one — the CLI needs `.wce.yml` resolution to know where to write files, the rendering pipeline needs the config bridge to load theme-side configs, and the block conversions need all three layers working.

For the ConfigLoader changes, we extend the existing class rather than replacing it. The constructor gains an optional `$themeDir` parameter; when provided, it reads `.wce.yml` from that directory and resolves config paths relative to the theme root. This preserves the existing test suite and plugin-directory fallback without any migration. The pattern follows the existing `ConfigLoader` architecture at `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:10-15` where `$baseDir` drives all path construction.

For the CLI tool, we use a standalone Node.js script in the plugin's `cli/` directory. It has no React or Vite dependencies — just `js-yaml` (already in the project at v4.1.1), `ajv` (already at v8.18.0), and `@inquirer/prompts` for interactive selection. The CLI reuses validation logic from `scripts/lint-config-core.js:16-25` for schema loading and validation.

For the Relume CSS integration, research shows `@relume_io/relume-tailwind` does not yet officially support Tailwind 4. However, Tailwind 4's `@config` directive provides a compatibility bridge for Tailwind 3 presets. We'll create a minimal `tailwind.config.js` in the Sage theme that loads the Relume preset, and reference it via `@config` in the CSS file. This is the documented migration path from [Tailwind's upgrade guide](https://tailwindcss.com/docs/upgrade-guide).

For the frontend rendering, the section loop lives in the Sage theme as a Blade partial. It reads `_cf_sections` from post meta via `get_post_meta()`, decodes the JSON, and loops through sections calling `@include` with each section's `templatePath`. This is pure theme-side code — the plugin doesn't know or care how the theme renders the data.

### Alternatives Considered

We considered having the ConfigLoader always glob for configs even without `.wce.yml`, using directory conventions. Rejected because the explicit config file makes the system self-documenting and doesn't impose conventions on themes that don't use the plugin.

We considered putting the CLI in the theme as a devDependency npm package. Rejected because the CLI needs direct access to the JSON schemas in the plugin's `schemas/` directory, and a separate package would require duplicating or symlinking schemas.

We considered using `@plugin` instead of `@config` for Relume in Tailwind 4. Rejected because `@plugin` is for individual Tailwind plugins, not presets (which are bundles of theme config + plugins). The `@config` bridge is the correct mechanism for preset compatibility.

## Implementation Phases

### Phase 1: Theme Config Bridge

**Goal**: `ConfigLoader` reads `.wce.yml` from the active theme and resolves configs from the theme directory, with fallback to plugin-directory configs.

**Complexity**: 4hr

**Dependencies**: None

**Tasks**:

1. **ti-1-1**: Add `.wce.yml` parsing and theme-aware config resolution to ConfigLoader

   Update `ConfigLoader` to accept an optional `$themeDir` parameter. When provided, read `.wce.yml` from `$themeDir` using Symfony YAML (already a dependency at `composer.json:8`). Parse the `postTypes` and `sections` paths, resolve them relative to `$themeDir`. Change `loadPostTypeConfig` to check the theme's post-types directory first (with `main.yaml` fallback), then fall back to the plugin's `configs/post-types/` directory. Add a new `discoverSections()` method that recursively globs `{sectionsPath}/**/*.yaml`, parses each file to extract its `handle` field, and builds an in-memory handle-to-filepath map. Change `loadComponent()` to look up the handle in this map first, falling back to the plugin's `configs/components/` directory.

   Files: `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` (lines 10-66 — constructor, loadPostTypeConfig, loadComponent all change)

   Pattern: Follow existing constructor injection at `ConfigLoader.php:10-15`. Use `Yaml::parseFile()` for `.wce.yml` reading (same as `ConfigLoader.php:41`). Use PHP's `RecursiveDirectoryIterator` + `RecursiveIteratorIterator` for recursive glob (more reliable than `glob()` for `**/` patterns).

   Validation: `make test` (existing ConfigLoaderTest should still pass since $themeDir is optional), `npm run type-check`

   Gotchas: PHP's `glob()` doesn't support `**` recursion natively — use `RecursiveDirectoryIterator` instead. The `.wce.yml` file uses YAML syntax so Symfony YAML handles it naturally. The handle-to-filepath map should be built lazily (first call to `loadComponent` with theme dir) and cached for the request lifetime (already have `$configCache` pattern in `MetaBox.php:9`).

2. **ti-1-2**: Update plugin bootstrap to pass active theme directory to ConfigLoader

   Modify `wp-component-editor.php:24` to detect the active theme directory via `get_template_directory()` and pass it to the ConfigLoader constructor. The theme directory is only passed when running in a WordPress context (not during PHPUnit tests that don't boot WordPress with a theme).

   Files: `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (line 24)

   Pattern: Follow existing bootstrap pattern at `wp-component-editor.php:20-27`. Use `get_template_directory()` which returns the absolute path to the active theme's root.

   Validation: `make test`

   Gotchas: In PHPUnit tests, `get_template_directory()` returns the test theme's directory. Tests that create a `.wce.yml` in the test theme dir would work, but existing tests that don't should be unaffected because the fallback path remains identical to current behavior.

3. **ti-1-3**: Create `.wce.yml` in the Sage theme

   Create the `.wce.yml` configuration file at the Sage theme root declaring the paths for post-type configs and section configs. Create the `config/post-types/` directory in the theme root for post-type configs.

   Files: `site/web/app/themes/sage/.wce.yml` (new), `site/web/app/themes/sage/config/post-types/` (new directory)

   Validation: File exists and is valid YAML

   Content:
   ```yaml
   postTypes: config/post-types
   sections: resources/views/blocks
   ```

4. **ti-1-4**: Add PHPUnit tests for theme-aware ConfigLoader

   Add new test methods to `ConfigLoaderTest.php` covering: `.wce.yml` reading and path resolution, glob-based section discovery from theme directory, fallback to plugin configs when `.wce.yml` is absent, fallback to plugin configs when theme section is missing, handle-based lookup from glob results (filename doesn't need to match handle), nested subdirectory discovery, malformed `.wce.yml` handling.

   Files: `site/web/app/plugins/wp-component-editor/tests/ConfigLoaderTest.php` (add ~8-10 new test methods)

   Pattern: Follow existing test fixture pattern at `ConfigLoaderTest.php:12-21` — create temp directories in `setUp()`, write YAML fixtures via `file_put_contents()`, clean up in `tearDown()`. Create a parallel temp directory for the "theme" with its own `.wce.yml` and sections directory.

   Validation: `make test`

   Edge cases: `.wce.yml` with missing `sections` key (should fall back gracefully), `.wce.yml` pointing to non-existent directory (should fall back), YAML file in sections dir without a `handle` field (should be skipped), multiple YAML files with the same handle (first-found wins or error).

5. **ti-1-5**: Update VS Code YAML schema associations for theme configs

   Update `.vscode/settings.json` to include the Sage theme's config paths in the YAML schema associations, so the Red Hat YAML extension provides autocomplete and validation for theme-side configs.

   Files: `.vscode/settings.json` (add new glob patterns to existing `yaml.schemas` object)

   Pattern: Follow existing schema associations at `.vscode/settings.json:4-11`.

   Validation: Visual check — open a YAML file in the theme's sections directory and verify autocomplete works.

**Gotchas**: The `discoverSections()` method should only parse YAML files that look like section configs (have a `handle` field). Random YAML files in the sections directory shouldn't cause errors — just skip them. The `RecursiveDirectoryIterator` approach needs a file extension filter (`.yaml` and `.yml`).

### Phase 2: Relume CSS Integration

**Goal**: Get Relume CSS utility classes working in the Sage theme with Tailwind 4.

**Complexity**: 2hr

**Dependencies**: None (can run in parallel with Phase 1 conceptually, but sequenced for simplicity)

**Tasks**:

1. **ti-2-1**: Install Relume packages and configure Tailwind 4 compatibility

   Install `@relume_io/relume-ui` and `@relume_io/relume-tailwind` as devDependencies in the Sage theme. Create a `tailwind.config.js` in the Sage theme root that uses the Relume preset (`presets: [require("@relume_io/relume-tailwind")]`). Update `resources/css/app.css` to add the `@config` directive pointing to this config file, and add a `@source` directive for the Relume UI node_modules so Tailwind detects the classes used. Build the theme with `npm run build` in the Sage directory to verify the CSS compiles.

   Files: `site/web/app/themes/sage/package.json` (add devDependencies), `site/web/app/themes/sage/tailwind.config.js` (new), `site/web/app/themes/sage/resources/css/app.css` (add `@config` and `@source`)

   Pattern: Tailwind 4's `@config` bridge documented at [tailwindcss.com/docs/upgrade-guide](https://tailwindcss.com/docs/upgrade-guide). The `@config` directive must appear after `@import "tailwindcss"` but before other directives.

   Validation: Run `npm run build` in the Sage theme directory and confirm no build errors. Check that the generated CSS contains Relume utility classes like `padding-global`, `container-large`, `heading-style-h1`.

   Gotchas: The `@config` directive placement matters — it must be in the right position relative to `@import "tailwindcss"`. If the Relume preset uses Tailwind 3 features that aren't supported in the `@config` bridge (like `corePlugins` or `safelist`), we may see warnings. The `@source` for node_modules ensures Tailwind scans Relume component classes. If Relume packages don't include the CSS classes used in the block templates (some may be Relume project-global), we'll need to extract those CSS classes manually — this is assumption A5 in the spec.

2. **ti-2-2**: Verify Relume CSS classes render correctly with a static test page

   Create a simple test Blade template that includes a few Relume CSS classes directly (e.g., `padding-global`, `container-large`, `heading-style-h1`) and verify they produce visible styling. This validates assumption A1 (Relume + Tailwind 4 compatibility) and A5 (packages include all needed classes) before we invest in block conversion.

   If classes are missing from the Relume packages, identify which ones and add them manually as custom CSS in `app.css` or a separate `relume-overrides.css` file.

   Files: Test can be done via a temporary static route or by adding test classes to an existing template. If Relume classes are missing, create `site/web/app/themes/sage/resources/css/relume.css` and import it in `app.css`.

   Validation: Browser test or visual inspection — build the theme, load a page, inspect that Relume utility classes produce correct CSS output.

   Gotchas: Some Relume classes might be generated at the project level (not in the npm package). The four block templates use classes like `section_header5`, `header5_content`, `cta1_component` — these look component-scoped and may not be in the preset at all (they may need to be defined as custom CSS). The generic utilities like `padding-global`, `container-large`, `heading-style-h*` are more likely to be in the preset.

**Gotchas**: This phase has the highest uncertainty. If the Relume packages don't work at all with Tailwind 4 (even via `@config` bridge), the fallback plan is to extract the CSS from the Relume package source and add it as custom CSS. The block-scoped classes (`section_header5`, `header5_content`, etc.) are almost certainly custom and will need to be defined manually regardless.

### Phase 3: CLI Scaffolding Tool

**Goal**: Working CLI with `add-section`, `add-type`, and `edit-type` commands, callable from the Sage theme.

**Complexity**: 4hr

**Dependencies**: Phase 1 (needs `.wce.yml` reading logic)

**Tasks**:

1. **ti-3-1**: Create CLI entry point and `.wce.yml` resolver

   Create the CLI directory structure at `site/web/app/plugins/wp-component-editor/cli/` with a `bin.js` entry point. Implement the `.wce.yml` resolver that traverses up from `process.cwd()` looking for `.wce.yml`, reads it, and resolves the `postTypes` and `sections` paths relative to the file's location. Parse command-line arguments to dispatch to the three subcommands.

   Files: `site/web/app/plugins/wp-component-editor/cli/bin.js` (new), `site/web/app/plugins/wp-component-editor/cli/lib/config.js` (new — `.wce.yml` resolver)

   Pattern: Follow existing CLI patterns from `scripts/lint-config.js:1-4` — use Node.js ESM, `import.meta.dirname` for path resolution, `process.argv.slice(2)` for args. Use `js-yaml` (already in project at v4.1.1) for YAML reading. The upward traversal pattern: check `cwd`, then `cwd/..`, up to filesystem root.

   Validation: `node site/web/app/plugins/wp-component-editor/cli/bin.js --help` should print usage, `node ... add-section --help` should print subcommand usage.

   Gotchas: The CLI runs from the theme directory but needs to resolve paths relative to `.wce.yml` location (the theme root), not `process.cwd()`. Handle the case where `.wce.yml` isn't found — print a helpful error message.

2. **ti-3-2**: Implement `add-section` command

   Create the `add-section` handler that generates a YAML config stub and a Blade template stub. The YAML config includes: `label` (derived from handle via title-case conversion), `handle`, `templatePath` (derived from the sections directory relative to the views directory, using Blade dot notation), `category: content`, `icon: layout`, and an empty `fields: []` array. The Blade template is a minimal HTML section wrapper with a placeholder. Validate the generated YAML against the component schema using logic from `scripts/lint-config-core.js:16-25`.

   Files: `site/web/app/plugins/wp-component-editor/cli/commands/add-section.js` (new)

   Pattern: Use `loadSchema('component')` and `validateConfig()` from `scripts/lint-config-core.js` for validation. Use `js-yaml.dump()` to write YAML with consistent formatting.

   Validation: Run `add-section test-block` from the Sage theme directory, verify the YAML file is created at `resources/views/blocks/test-block.yaml`, verify it passes `npm run lint:config`, verify the Blade stub exists at `resources/views/blocks/test-block.blade.php`.

   Gotchas: The `templatePath` derivation needs to convert a filesystem path to Blade dot notation. If sections dir is `resources/views/blocks`, then a file at `resources/views/blocks/test-block.yaml` has templatePath `blocks.test-block`. This means we need to know where `resources/views/` is relative to the theme root — or we can infer it from the sections path (strip the `resources/views/` prefix and convert slashes to dots).

3. **ti-3-3**: Implement `add-type` and `edit-type` commands with interactive section selection

   Create the `add-type` handler that: scans for all available sections by globbing `{sectionsPath}/**/*.yaml`, parses each to extract handle and label, presents an interactive checkbox list using `@inquirer/prompts`, and writes the selected handles to a post-type config at `{postTypesPath}/{handle}.yaml`. Create the `edit-type` handler that reads an existing post-type config first and pre-checks the currently included sections before presenting the same selection UI.

   Install `@inquirer/prompts` as a dependency in the plugin's `package.json` (the project root one, since that's where npm dependencies live).

   Files: `site/web/app/plugins/wp-component-editor/cli/commands/add-type.js` (new), `site/web/app/plugins/wp-component-editor/cli/commands/edit-type.js` (new)

   Pattern: Use `@inquirer/prompts` `checkbox` function for interactive selection. Use `js-yaml.dump()` for YAML output. Use `loadSchema('post-type')` for validation.

   Validation: Run `add-type page` from the Sage theme directory, verify interactive prompt appears with discovered sections, verify the generated file at `config/post-types/page.yaml` passes `npm run lint:config`. Run `edit-type page` and verify existing selections are pre-checked.

   Gotchas: The `@inquirer/prompts` package should be listed in the project root `package.json` since the CLI runs from the project's Node.js context. The checkbox prompt needs a non-interactive fallback (`--sections handle1,handle2` flag) for AI agent usage. If the sections directory is empty, print a helpful message instead of showing an empty checkbox list.

4. **ti-3-4**: Add `wce` script entry to Sage theme's `package.json`

   Add a script entry to the Sage theme's `package.json` that invokes the CLI binary. The path is relative from the theme directory to the plugin's CLI entry point: `../../plugins/wp-component-editor/cli/bin.js`.

   Files: `site/web/app/themes/sage/package.json` (add script entry)

   Validation: Run `npm run wce -- add-section test` from the Sage theme directory and verify it works.

   Gotchas: The relative path assumes the standard Bedrock directory layout (`themes/sage` and `plugins/wp-component-editor` are siblings under `web/app/`). The `--` is needed in npm scripts to pass arguments through.

### Phase 4: Frontend Rendering Pipeline

**Goal**: Blade section renderer that reads `_cf_sections` from post meta and includes section templates with field data.

**Complexity**: 2hr

**Dependencies**: Phase 1 (config bridge must work so the editor can load theme-side configs)

**Tasks**:

1. **ti-4-1**: Create Blade section renderer partial

   Create a Blade partial at `resources/views/partials/wce-sections.blade.php` that retrieves `_cf_sections` from the current post's meta, decodes the JSON, sorts by `order`, and loops through each section calling `@include($section['templatePath'], ['data' => $section['values'] ?? []])`. Handle edge cases: empty or missing meta value (render nothing), invalid JSON (render nothing), missing templatePath (skip section).

   Files: `site/web/app/themes/sage/resources/views/partials/wce-sections.blade.php` (new)

   Pattern: Use `get_post_meta(get_the_ID(), '_cf_sections', true)` for retrieval, `json_decode($json, true)` for parsing. Follow existing Blade partial patterns in `resources/views/partials/content-page.blade.php`.

   Validation: Add the partial to `page.blade.php` temporarily and load a page — should render nothing if no sections saved yet, no PHP errors.

   Gotchas: The `_cf_sections` meta is stored as a JSON string (see `PostMeta.php:50-55`). An empty post has no meta value, so `get_post_meta()` returns `''` — `json_decode('')` returns `null`, which the partial should handle gracefully. The `templatePath` uses Blade dot notation (e.g., `blocks.header-5`), which `@include` resolves automatically through Laravel's view finder.

2. **ti-4-2**: Create helper functions for field value resolution in Blade templates

   Register helper functions (either as PHP functions in the theme's `app/` directory or as a Blade directive) for resolving field values that need WordPress API calls. The primary helper is `wce_image($attachmentId, $size = 'full')` which takes a WordPress attachment ID (stored as a string) and returns an `<img>` tag via `wp_get_attachment_image()`. Consider also `wce_image_url($attachmentId, $size = 'full')` for cases where just the URL is needed (background images).

   Files: `site/web/app/themes/sage/app/helpers.php` (new, or add to existing `filters.php`)

   Pattern: Register as global functions or use Sage's `app/` autoloading. WordPress's `wp_get_attachment_image()` accepts both int and string IDs (casts internally).

   Validation: Can be tested once a block template uses an image field.

   Gotchas: Attachment IDs are stored as strings in the section values (e.g., `"42"` not `42`). WordPress functions handle this fine, but the helper should document this. For repeater fields, the stored value is a JSON string that the Blade template must `json_decode()` before looping — this isn't a helper function, just a pattern the block templates follow.

3. **ti-4-3**: Update page template to use section renderer

   Modify the Sage theme's page rendering to include the section renderer partial. Replace or supplement the default `@php(the_content())` call in `partials/content-page.blade.php` with `@include('partials.wce-sections')`. The page's standard WordPress content can render above or below the sections, or be replaced entirely depending on the design intent. For this spec, the sections replace `the_content()` for posts that have `_cf_sections` data.

   Files: `site/web/app/themes/sage/resources/views/partials/content-page.blade.php`

   Pattern: Follow existing partial inclusion pattern from `page.blade.php:5`.

   Validation: Load a page in the browser (after Docker is running), verify no PHP errors. With no sections saved, the page should render normally.

   Gotchas: Need to decide whether sections replace or supplement `the_content()`. For the test post that uses the component editor, `the_content()` is empty (the classic editor is removed for post types with WCE configs), so replacing it is safe. But for pages without WCE configs, `the_content()` should still render. The partial should be conditional — only render sections if `_cf_sections` meta exists and is non-empty.

### Phase 5: Block Conversion

**Goal**: Four Relume blocks converted to editable sections with co-located YAML configs, and a post-type config listing all four.

**Complexity**: 4hr

**Dependencies**: Phases 2, 3, 4

**Tasks**:

1. **ti-5-1**: Create YAML configs for all four Relume blocks

   Create YAML config files co-located with the Blade templates in `resources/views/blocks/`. Each config defines the section metadata (label, handle, templatePath, category, icon) and the editable fields extracted from analyzing the block HTML. Use the CLI `add-section` command to generate stubs, then fill in the fields.

   **header-5.yaml**: heading (text, required), description (textarea), primary_button_text (text), primary_button_url (url), secondary_button_text (text), secondary_button_url (url), background_image (image)

   **cta-1.yaml**: heading (text, required), description (textarea), primary_button_text (text), primary_button_url (url), secondary_button_text (text), secondary_button_url (url), image (image)

   **content-22.yaml**: heading (text, required), content (textarea), meta_tags (repeater with sub-fields: label (text), value (text))

   **feature-layout-3.yaml**: heading (text, required), description (textarea), image (image)

   Files: `site/web/app/themes/sage/resources/views/blocks/header-5.yaml` (new), `blocks/cta-1.yaml` (new), `blocks/content-22.yaml` (new), `blocks/feature-layout-3.yaml` (new)

   Pattern: Follow existing component config format from `configs/components/hero.yaml`. Use existing field types from the `FieldType` union in `src/types/index.ts:39-59`.

   Validation: `npm run lint:config -- site/web/app/themes/sage/resources/views/blocks/` or the YAML schema extension should validate inline.

   Gotchas: The `templatePath` must use Blade dot notation matching the file's location under `resources/views/` — e.g., `blocks.header-5` for `resources/views/blocks/header-5.blade.php`. The repeater field in content-22 follows the repeater pattern from the layout-and-fields spec — it's a `children` field type with `multiple: true` that stores as a JSON string array of sections. Each meta tag entry is a mini-section with label and value fields.

2. **ti-5-2**: Convert Blade templates to use field data interpolation

   Rewrite the four Relume Blade templates from static HTML to dynamic templates that render field data. Strip all `blocks-*` attributes. Replace placeholder text with `{{ $data['field_handle'] }}` interpolation. Replace placeholder images with the `wce_image_url()` helper (for background images) or `wce_image()` helper (for `<img>` tags). For content-22's repeater, decode the JSON string and loop through entries.

   Files: `site/web/app/themes/sage/resources/views/blocks/header-5.blade.php`, `blocks/cta-1.blade.php`, `blocks/content-22.blade.php`, `blocks/feature-layout-3.blade.php`

   Pattern: Standard Blade interpolation `{{ $data['handle'] }}`. For HTML content (wysiwyg), use `{!! $data['handle'] !!}` (unescaped). For repeater: `@foreach(json_decode($data['meta_tags'] ?? '[]', true) as $entry)`.

   Validation: No PHP syntax errors when the templates are loaded. Full validation happens in Phase 6 with real data.

   Gotchas: The `$data` variable is passed from the section renderer partial via `@include('blocks.header-5', ['data' => $section['values']])`. Image fields store attachment IDs as strings — the helper converts them. Empty/null values should have fallbacks (`$data['heading'] ?? ''`) to avoid undefined index warnings. The repeater's `values` are nested — each entry has its own `values` map (like `$entry['values']['label']`), though the exact structure depends on how repeater data is stored in `_cf_sections`. Repeater data in `_cf_sections` is a JSON-stringified array of Section objects with `id`, `handle`, `values`, etc.

3. **ti-5-3**: Create post-type config for the test page and verify editor loads

   Create a post-type config (using the CLI `add-type` or `edit-type` command, or manually) that lists all four Relume sections. Place it at the Sage theme's `config/post-types/page.yaml`. Build the plugin assets (`npm run build`), then load the test post in wp-admin to verify the four sections appear in the editor's section selector and can be added to the page.

   Files: `site/web/app/themes/sage/config/post-types/page.yaml` (new)

   Content:
   ```yaml
   sections:
     - header-5
     - cta-1
     - content-22
     - feature-layout-3
   ```

   Validation: Load `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=46&action=edit` in the browser, verify the four sections are available in the add-section selector, add one of each, verify the fields render in the editor.

   Gotchas: The plugin needs to be rebuilt after creating the theme configs so that the PHP ConfigLoader picks up the new files on the next page load. No JS rebuild is needed — the config is loaded server-side and injected as JSON. Docker containers must be running (`make ps` / `make up`). The existing `configs/post-types/main.yaml` in the plugin directory will be a fallback for post types that don't have a theme-level config.

### Phase 6: End-to-End Validation

**Goal**: Full round trip — fill data in admin editor, save, view on frontend with rendered data.

**Complexity**: 2hr

**Dependencies**: Phase 5

**Tasks**:

1. **ti-6-1**: Browser test: fill section data in admin and verify frontend rendering

   Using `agent-browser` or manual testing: navigate to the test post in wp-admin (`post.php?post=46&action=edit`), add all four section types, fill in field data for each (text fields, image uploads, repeater entries), save the post, then navigate to the frontend URL and verify the rendered HTML contains the expected field values. Take screenshots at key checkpoints.

   Test checklist:
   - header-5: heading text visible, description visible, button text and URLs correct, background image renders
   - cta-1: heading text visible, description visible, buttons correct, side image renders
   - content-22: heading visible, rich text content renders, repeater meta tags all render with correct labels and values
   - feature-layout-3: heading visible, description visible, image renders
   - Relume CSS classes produce correct visual layout (sections have proper spacing, grid layouts work)

   Validation: Browser testing with screenshot checkpoints. The frontend URL for the test post should be derivable from the WordPress permalink structure.

   Gotchas: Images need to be uploaded to WordPress media library first. The `image` field type opens `wp.media` modal for selection. The frontend rendering depends on the Sage theme's Vite build being current (`npm run build` in the Sage directory). Content-22's repeater is the most complex — verify each meta tag entry renders as a separate item.

2. **ti-6-2**: Fix any rendering issues discovered during validation

   Address any issues found during the browser test: missing CSS classes, incorrect field data access patterns, image resolution problems, repeater rendering bugs. This task is a buffer for the inevitable small fixes.

   Validation: Re-run the browser test from ti-6-1 after fixes.

### Phase 7: Review

**Goal**: Code review, test coverage check, clean up.

**Complexity**: 1hr

**Dependencies**: Phase 6

**Tasks**:

1. **ti-7-1**: Phase review

   Review all changes across the plugin PHP, CLI tool, and Sage theme. Verify test coverage for ConfigLoader changes. Check that the CLI generates valid configs. Verify no regressions in existing functionality (run full test suite). Clean up any temporary test files or debugging code.

   Validation: `make test`, `npm run test --`, `npm run type-check`, `npm run build`

## Diagram Impact

The following existing diagrams may need updates based on this spec:

- `.claude/diagrams/architecture/overall-architecture.md` — The config loading flow changes from plugin-only to theme-aware. The diagram currently shows config coming from the plugin directory; it should be updated to show the `.wce.yml` → theme directory resolution path. Affected by tasks ti-1-1, ti-1-2.

- `.claude/diagrams/architecture/reconciliation-flow.md` — No changes expected. Reconciliation operates on the already-assembled config regardless of where it was loaded from.

- `.claude/diagrams/architecture/crud-operations.md` — No changes expected. CRUD operations don't interact with config loading.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - ConfigLoader constructor: `ConfigLoader.php:10-15`
  - Plugin bootstrap: `wp-component-editor.php:24`
  - Test fixture pattern: `ConfigLoaderTest.php:12-21`
  - CLI script pattern: `scripts/lint-config.js:1-4`
  - Schema loading: `scripts/lint-config-core.js:16-25`
  - Blade rendering: `partials/content-page.blade.php`
  - Config examples: `configs/components/hero.yaml`, `configs/post-types/main.yaml`

- [x] No placeholders or TODOs in implementation steps
  - Every task has specific files, content, and implementation details

- [x] Every task has executable validation command
  - PHP: `make test`
  - JS: `npm run type-check`, `npm run test --`, `npm run build`
  - Config: `npm run lint:config`
  - Browser: specific URLs with test flows described

- [x] Integration points mapped to specific files
  - ConfigLoader instantiation: `wp-component-editor.php:24`
  - Config injection: `MetaBox.php:36`
  - Theme views: `partials/content-page.blade.php`
  - CSS entry: `resources/css/app.css`
  - Theme package: `site/web/app/themes/sage/package.json`

- [x] Gotchas documented with mitigation strategies
  - PHP glob limitation → RecursiveDirectoryIterator
  - Relume TW4 incompatibility → @config bridge
  - Relume missing classes → manual CSS extraction
  - Attachment ID types → WordPress casts internally
  - Empty meta → null checks in partial

- [x] External dependencies have versions specified
  - `@relume_io/relume-tailwind` (latest — check npm for current version at install time)
  - `@relume_io/relume-ui` (latest)
  - `@inquirer/prompts` (latest — pure ESM, Node 18+)
  - `js-yaml@4.1.1` (already in project)
  - `ajv@8.18.0` (already in project)
  - `symfony/yaml@^7.0` (already in project via Composer)

- [x] Edge cases listed with test approaches
  - Missing `.wce.yml`: fallback to plugin configs (PHPUnit test)
  - Malformed `.wce.yml`: graceful degradation (PHPUnit test)
  - Empty sections directory: CLI prints helpful message
  - Duplicate handles in glob: first-found wins
  - Empty post meta: partial renders nothing
  - Image fields with no upload: empty string, helper returns empty

## Codebase Patterns Identified

The project follows dependency injection consistently — `ConfigLoader` receives `$baseDir` via constructor, `MetaBox` receives `ConfigLoader` and `PostMeta` via constructor. The theme integration should follow this same pattern rather than using globals or service locators.

Tests use isolated temp directories with YAML fixtures written via `file_put_contents()` and cleaned up in `tearDown()`. The new ConfigLoader tests should create a parallel "theme" temp directory alongside the existing "plugin" temp directory.

CLI scripts use Node.js ESM modules with `import.meta.dirname` for path resolution and exit codes for success/failure signaling. The new CLI should follow this same pattern.

YAML configs use a consistent format: top-level metadata fields, then a `fields` array for section configs or a `sections` array for post-type configs. The CLI scaffolding should generate configs in this exact format.

## Deviation Budget

**Expected deviations**: 3-5 per ~18 tasks

**Reasoning**: This spec has higher-than-average uncertainty due to the Relume CSS integration (assumption A1/A5) and the first-ever frontend rendering pipeline. The Relume packages may not work as expected with Tailwind 4, and the exact structure of repeater data in Blade templates needs hands-on discovery. The CLI tool is relatively straightforward but the interactive prompts may need iteration. Phase 6 (end-to-end validation) is likely to surface small issues that require fixup.

## Dependencies & Integration Points

**External dependencies**:
- `@relume_io/relume-tailwind` + `@relume_io/relume-ui`: Relume CSS preset and UI library
- `@inquirer/prompts`: Interactive CLI prompts for type management commands

**Integration points**:
- `wp-component-editor.php:24`: ConfigLoader instantiation gains theme directory parameter
- `ConfigLoader.php:10-66`: Constructor, loadPostTypeConfig, loadComponent all change for theme-aware resolution
- `site/web/app/themes/sage/.wce.yml`: New config file declaring theme paths
- `site/web/app/themes/sage/resources/css/app.css`: Tailwind 4 CSS entry gains `@config` for Relume preset
- `site/web/app/themes/sage/resources/views/partials/content-page.blade.php`: Section renderer inclusion
- `site/web/app/themes/sage/package.json`: `wce` script entry, Relume devDependencies
- `.vscode/settings.json`: Additional YAML schema associations for theme configs

## Risk Assessment

**High risk areas**: Relume + Tailwind 4 compatibility is the biggest risk. The `@config` bridge should work for the preset mechanism, but individual Relume CSS classes may be missing from the npm packages (they may live in Relume's project-global stylesheet instead). Mitigation: test early in Phase 2, extract missing CSS manually if needed.

**Medium risk areas**: The repeater field rendering in Blade templates. The repeater stores data as a JSON-stringified array of Section objects, and the exact access pattern in Blade (`json_decode` + loop through entry values) needs hands-on validation. Mitigation: content-22 is deliberately included as a test case for this.

**Low risk areas**: ConfigLoader changes are well-contained and the existing test suite provides a safety net. The CLI tool is straightforward Node.js scripting with well-understood libraries.

## Success Criteria

- [ ] `.wce.yml` in Sage theme correctly directs ConfigLoader to theme-side configs
- [ ] Fallback to plugin configs works when `.wce.yml` is absent
- [ ] All existing PHPUnit tests pass plus new theme-aware tests
- [ ] CLI `add-section`, `add-type`, `edit-type` work from the Sage theme directory
- [ ] Four Relume blocks render as editable sections in wp-admin editor
- [ ] Saving section data persists correctly to post meta
- [ ] Frontend renders all four blocks with saved field data
- [ ] Images display correctly (attachment IDs resolved to URLs)
- [ ] Repeater field in content-22 renders all entries
- [ ] Relume CSS classes produce correct visual styling
- [ ] No regression in existing tests (`make test`, `npm run test --`, `npm run type-check`)
