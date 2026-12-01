# Feature: Config Editor

## Problem Statement

Developers currently create and edit section configs and content-type configs by hand-authoring YAML files in a text editor. This is error-prone (no validation feedback, easy to misremember property names or nesting), offers no visual preview of field layout, and requires familiarity with the full config schema. The component editor already provides a rich, validated editing experience for content — the same field system can be turned on itself to edit the configuration that defines it.

The config editor adds WordPress admin pages for managing section and content-type YAML configs. Developers see data tables listing discovered configs, and can create, edit, duplicate, or delete them through the same React field editing experience used for content. PHP handles all YAML-to-JSON and JSON-to-YAML conversion, file I/O scoped to directories declared in `.wce.yml`, and standard WordPress form submission. The React app mounts unchanged — the only new React-facing artifact is the meta-config (a `PageTypeConfig` that describes how to edit a section config or content-type config).

## Epistemic Humility

### What We Know (HIGH confidence)

- The React editor can mount with any `PageTypeConfig` and render the correct field tree. The meta-config is just another config.
- `showWhen` handles type-dependent field visibility at each nesting level, sufficient for cascading type-specific options.
- Symfony YAML v7.4.1 provides both `Yaml::parseFile()` (already used) and `Yaml::dump()` (available, currently unused) for the round-trip.
- The DOM contract (container div, config script tag, hidden input, root div) works unchanged. `HiddenInput` syncs state on every change; form submission triggers a single file write.
- WordPress admin page registration, `WP_List_Table`, nonce verification, and capability checks are well-established patterns the plugin already follows.
- File operations scoped to `.wce.yml` directories with path traversal rejection provide a natural security boundary.
- The `edit_themes` capability is the correct permission gate, matching WordPress's built-in Theme File Editor.

### What We're Assuming (MEDIUM confidence)

- The meta-config can fully describe section editing for all 32+ field types using existing field types and `showWhen` cascading, without requiring new field types.
- The JSON structure produced by the editor maps cleanly to the YAML config structure without complex transformation logic.
- `WP_List_Table` is sufficient for the data tables without needing custom table implementations.
- A single `showWhen` condition per field is enough for the cascading type options, even for types that share properties (options may need to be repeated per type condition rather than shared).
- The repeater field handles the `fields` array editing well, including the recursive nature of field definitions where children fields contain their own sections with their own fields.

### What We Don't Know (Questions to resolve)

- The exact meta-config YAML for section editing — the cascading `showWhen` for all 32+ field types with their type-specific and sub-type-specific options is a significant design artifact that needs careful authoring and testing.
- Whether the JSON-to-YAML transformation for deeply nested structures (children with inline sections, tabs with nested fields, repeaters within repeaters) produces clean, human-readable YAML via `Yaml::dump()` or needs formatting tuning.
- How to handle the `sections` property on children fields in the meta-config — editing a section that contains children which reference other sections creates a potential circular dependency in the editing experience.

### How We'll Learn

- Phase 1 (PHP admin infrastructure) validates the admin page architecture and file I/O patterns.
- Phase 2 (mount integration) proves the React app mounts correctly in the new context with the same DOM contract.
- Phase 3 (section meta-config) is the critical reality test — authoring the meta-config will surface any `showWhen` limitations or missing field type capabilities.
- Phase 5 (JSON-to-YAML transformation) reveals whether `Yaml::dump()` defaults produce readable output or need tuning.
- Browser testing throughout validates the end-to-end flow in the actual WordPress admin environment.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Meta-config can describe all 32+ field types with showWhen cascading alone | Assumed (medium confidence) | Pending | - | Phase 3 authoring | - |
| A2 | Editor JSON maps cleanly to YAML config shape | Assumed (medium confidence) | Pending | - | Phase 5 round-trip tests | - |
| A3 | WP_List_Table sufficient for data tables | Assumed (medium confidence) | Pending | - | Phase 1 implementation | - |
| A4 | Repeater handles recursive field definitions | Assumed (medium confidence) | Pending | - | Phase 3 browser testing | - |
| A5 | Yaml::dump() produces readable output | Assumed (medium confidence) | Pending | - | Phase 5 output inspection | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | PHP admin infrastructure + file operations | Create `ConfigFileManager` for scoped file I/O with full CRUD (list, read, write, delete, duplicate, rename/move, path traversal protection). Create `AdminPages` class for admin menu, sub-pages (Sections, Content Types), and data tables with all actions. Create `ConfigFormHandler` for form submission with nonce/capability security. Show setup instructions when `.wce.yml` is missing. (General PHP work; full-suite evaluation) | pending | - | planned |
| 2 | Mount integration | PHP edit/create pages render the same DOM contract as the content editor: form wrapping a `.cf-section-editor` container with config script tag, hidden input, and root div. Conditional asset enqueuing on config editor screens. Verify React mounts and renders with a minimal test config. No `cmsData` needed. (General PHP; browser evaluation warranted) | pending | 1 | planned |
| 3 | Section meta-config | Author the complete meta-config YAML describing section editing. Top-level section properties, fields repeater with cascading `showWhen` for all 32+ field types and sub-option cascading. Ship as plugin-bundled YAML. (Config authoring; browser evaluation) | pending | 2 | planned |
| 4 | Content-type meta-config | Author the meta-config for content-type editing. Preview toggle, sections transfer-list populated from discovered handles. PHP pre-populates options. (Config authoring + PHP glue; browser evaluation) | pending | 2, 3 | planned |
| 5 | JSON-YAML transformation | PHP transformation layer mapping editor JSON to YAML config shape and back. Round-trip tests ensuring fidelity. `Yaml::dump()` parameter tuning. (General PHP; full-suite evaluation) | pending | 3 | planned |

## Requirements

The plugin registers a top-level WordPress admin menu item with two sub-pages: Sections and Content Types. Access requires the `edit_themes` capability.

Each sub-page renders a data table listing YAML config files discovered from the directories specified in the active theme's `.wce.yml` file. The sections table lists all `.yaml`/`.yml` files found recursively in the sections directory. The content-types table lists files from the post-types directory (non-recursive, matching existing `ConfigLoader` behaviour).

Each table row shows the config's key properties (handle, label, category for sections; filename for content types) and provides actions: edit, duplicate, delete. A "Create New" action is available at the table level. Delete requires confirmation before proceeding.

When `.wce.yml` doesn't exist in the active theme, both sub-pages display setup instructions with an example `.wce.yml` config for the developer to copy and create manually.

Editing or creating a config navigates to an admin page where the React editor mounts with the appropriate meta-config. The page renders a standard WordPress admin form wrapping the editor container. The hidden input holds the JSON representation of the config. The form's submit button triggers a standard POST to PHP, which converts JSON to YAML and writes the file to the appropriate directory.

The section meta-config uses existing field types to describe section editing. Top-level fields for section properties (label, handle, templatePath, category, icon, description). A repeater for the fields array, where each entry has base properties and cascading `showWhen` revealing type-specific options for all 32+ field types. Sub-option cascading handles fields like select's display mode, which reveals further options like searchable when set to transfer.

The content-type meta-config provides preview configuration (switch and debounce) and a sections field using a transfer-list select populated with discovered section handles. PHP pre-populates the transfer-list options when rendering the page.

File paths are editable. Renaming or moving a file operates within the scoped directory only. Path validation rejects traversal attempts (`..`) and absolute paths. All file writes use `Yaml::dump()` from the existing Symfony YAML dependency.

## Architecture Overview

Three new PHP classes follow the plugin's existing modular pattern:

`AdminPages` registers the admin menu and sub-pages via `admin_menu` hook. Renders data tables using `WP_List_Table` (or equivalent). Renders edit/create forms with the same DOM contract as `MetaBox` (container div, config script tag, hidden input, root div), substituting the meta-config for the content config. Conditionally enqueues the React app's assets on config editor screens using the existing `AssetLoader`.

`ConfigFileManager` handles all file system operations scoped to directories from `.wce.yml`. Lists files (recursive glob for sections, flat glob for content types, matching `ConfigLoader`'s discovery pattern). Reads files via `Yaml::parseFile()` and returns JSON. Writes files via `Yaml::dump()` + `file_put_contents()`. Duplicates by copying with a new handle. Deletes files. Renames/moves files within the scoped directory. Validates all paths against the scoped directory to prevent traversal.

`ConfigFormHandler` processes form submissions. Verifies nonce, checks `edit_themes` capability, reads the hidden input JSON, transforms to YAML config shape, delegates to `ConfigFileManager` for the write. Handles create (new file), update (overwrite), and path change (rename + write) operations. Returns the user to the data table with a success/error admin notice.

The React app requires no changes. `main.tsx` discovers `.cf-section-editor` containers and mounts as usual. The meta-config is a standard `PageTypeConfig`. `HiddenInput` syncs state to the hidden input. The absence of `cmsData` means `WordPressProvider` is skipped (existing conditional logic handles this). No new React components, hooks, contexts, or entry points needed.

Meta-configs are shipped as YAML files bundled with the plugin (e.g., `configs/meta/section.yaml`, `configs/meta/content-type.yaml`). They are not user-editable — they are part of the plugin's internal configuration. PHP loads and transforms them into JSON for the React editor, same as any other config.

## Data Models

Section config (the thing being edited):
```
SectionConfig {
  label: string (required)
  handle: string (required)
  templatePath: string (optional)
  category: string (required)
  icon: string (optional)
  image: string (optional)
  description: string (optional)
  fields: SectionConfigField[] (required)
}
```

Content-type config (the thing being edited):
```
PostTypeConfig {
  preview: boolean (optional)
  previewDebounce: number (optional)
  fields: SectionConfigField[] (required, typically containing a sections-type field)
}
```

Section meta-config (the config that describes how to edit a SectionConfig):
A `PageTypeConfig` with fields for each SectionConfig property, plus a repeater for the fields array. The repeater entries use `showWhen` cascading to reveal type-specific options. This is the largest single artifact in the spec.

Content-type meta-config (the config that describes how to edit a PostTypeConfig):
A `PageTypeConfig` with a switch for preview, a conditional number field for previewDebounce, and a sections-type field using transfer-list display. The transfer-list options are dynamically populated by PHP from discovered section handles.

JSON-YAML mapping: the editor produces JSON keyed by field handles matching the meta-config. PHP transforms this to the YAML config structure. For most properties the mapping is direct (handle → handle, label → label). The fields repeater produces an array of objects that maps to the YAML fields array. Type-specific options need flattening or restructuring depending on how the meta-config organises them (e.g., options nested under a showWhen group in the form may need to be promoted to top-level field properties in the YAML).

## Testing Strategy

PHP unit tests for `ConfigFileManager`: file listing, reading (YAML to JSON), writing (JSON to YAML), deleting, duplicating, renaming. Path traversal rejection. Round-trip fidelity (write then read produces identical structure). Tests use temporary directories following the existing `ConfigLoaderTest` pattern.

PHP unit tests for `ConfigFormHandler`: nonce verification, capability checks, input validation, correct delegation to `ConfigFileManager`.

JSON-YAML round-trip tests: for every field type, verify that a config written through the editor and converted back to YAML matches the expected YAML structure. Cover nested structures (children with inline sections, tabs with nested fields, repeaters) and edge cases (empty fields arrays, optional properties omitted).

Browser testing for the end-to-end flow: navigate to config editor, verify data table renders with discovered configs, click edit, verify React editor mounts with correct fields, make changes, save, verify YAML file updated correctly. Test create new, duplicate, and delete flows. Browser testing is warranted because the value is in the WordPress admin integration, not isolated component rendering.

## Acceptance Criteria

- Sections data table lists all `.yaml`/`.yml` files discovered recursively from the sections directory in `.wce.yml`.
- Content-types data table lists all config files from the post-types directory.
- Both tables show relevant config properties and provide edit, duplicate, delete actions plus create new.
- When `.wce.yml` is missing, both pages show setup instructions with an example config.
- Editing a section loads its YAML content into the React editor with the section meta-config, showing all section properties and the fields repeater.
- The fields repeater supports all 32+ field types with cascading `showWhen` for type-specific options.
- Saving writes valid YAML back to the correct file path within the scoped directory.
- Creating a new section produces a valid YAML file discoverable by `ConfigLoader`.
- Duplicating creates a copy with a modified handle.
- Deleting removes the file after confirmation.
- File path changes (rename/move) operate within the scoped directory; traversal attempts are rejected.
- The YAML round-trip preserves all config properties without data loss.
- Content-type editing provides a transfer-list select populated with discovered section handles.
- All admin pages require `edit_themes` capability.
- Nonce verification on all form submissions.

## Review Triggers

- After Phase 2 (mount integration) — reality-test that the React app mounts correctly without cmsData in the new admin page context.
- After Phase 3 (section meta-config) — this is the largest design artifact and most likely to surface assumption failures around showWhen cascading and repeater depth.
- After Phase 5 (JSON-YAML transformation) — validate round-trip fidelity and YAML readability.
- When any task deviates from the planned approach.
- User request.
