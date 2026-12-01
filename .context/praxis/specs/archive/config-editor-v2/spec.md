# Feature: Config Editor v2

## Problem Statement

The config editor's current approach uses two large meta-config YAML files (section.yaml at 1063 lines, content-type.yaml at 501 lines) that define a single morphing form with cascading showWhen clauses. A dropdown selects the field type, and conditional visibility rules show/hide the relevant options. This has two problems: field types are hidden behind a dropdown making them hard to discover (users may never find features like transfer display or combobox), and the showWhen nesting is difficult to maintain as field types grow.

We're replacing this entirely with a section-list-modal-driven experience. Each field type becomes a first-class entity with its own YAML definition file, icon, description, and category — making field types discoverable through the same searchable modal pattern the content editor already uses. The content-type editor gets a multi-select toggle variant of the same modal for picking which sections belong to a content type. A .wce.yml onboarding flow replaces the current static error message for first-time setup.

This is a clean replacement of the config-editor spec's editing experience. No backwards compatibility with the current meta-config approach. The PHP save infrastructure (ConfigFileManager, ConfigFormHandler, AdminPages rendering, save/load flow) is reusable with modifications. The output format (section YAMLs and post-type YAMLs consumed by the content editor) does not change.

## Epistemic Humility

### What We Know (HIGH confidence)

The PHP infrastructure (ConfigFileManager, ConfigFormHandler, AdminPages, ConfigTransformer) is reusable with modifications — the save/load flow, file I/O scoping, path validation, and nonce/capability checks all carry over. The output format is fixed: section YAMLs and post-type YAMLs must match what the content editor consumes. The ComponentSelectorModal is well-tested and extensible — it already supports grid/list view toggle, search, category filtering, and image preview popovers. Field-type YAML files belong in the plugin directory (configs/field-types/), not the theme, because they define the editing experience rather than content structure. The showcase YAML comment headers provide the category taxonomy for field types. Recursive nesting for tabs and repeater follows the same pattern the content editor already handles (ComponentList -> ComponentCard -> FieldRenderer -> ChildrenField -> ComponentList).

### What We're Assuming (MEDIUM confidence)

The ConfigTransformer can be simplified for the new form shapes. Each field-type form being purpose-built means we may not need the namespace-prefix flattening pattern (numberMin, selectDisplay, etc.), but the transformer still needs to produce correct YAML output. The exact degree of simplification will become clear when we build the first few field-type forms.

All ~28 user-selectable field types need individual YAML files. Some could be merged where forms are nearly identical, but we're defaulting to separate files for discoverability — merging can happen later if maintenance burden outweighs the discoverability benefit.

The existing ComponentGridItem and ComponentListItem components can render field-type entries without major changes since SectionConfig already has the right shape (label, handle, icon, description, category).

### What We Don't Know (Questions to resolve)

How much the ConfigTransformer actually simplifies — whether we can get to near-passthrough (editor JSON close to YAML shape) or still need a meaningful mapping layer. This depends on how the field-type forms are structured relative to the YAML output format.

Whether the existing ConfigTransformer round-trip test suite can be adapted or needs full rewriting. The test patterns are sound but the data shapes change.

How the recursive nesting for tabs/repeater interacts with the new save flow. The transformer currently handles nested fields, but the nesting structure changes when each field type has its own form rather than sharing a single morphing form.

### How We'll Learn

Build one simple field type end-to-end first (text) and validate the full round-trip: YAML form definition -> React rendering -> edit -> save -> YAML output matches expected format. Then build a complex case (select with its display variants) to stress-test the transformer approach. Review after Phase 4 to validate the architectural approach before building content-type editing.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | ConfigTransformer can be simplified with purpose-built forms | Assumed (medium confidence) | Validated | Phase 5 | Built field-type forms end-to-end, compared transformer complexity before/after | Confirmed — namespace-prefix flattening (numberMin, selectDisplay, etc.) was removed entirely in Phase 8 cleanup; transformer is materially simpler while still producing correct YAML (70+ round-trip tests pass) |
| A2 | SectionConfig shape works for field-type entries in modal | Assumed (high confidence) | Validated | Phase 1–2 | Rendered field-type YAMLs in ComponentSelectorModal via data-field-types payload | Confirmed — no special-casing required in ComponentGridItem / ComponentListItem; label/handle/icon/description/category rendered uniformly |
| A3 | Recursive nesting works for tabs/repeater in config editing | Assumed (high confidence) | Validated | Phase 4 (cev2-4-2) | Built tabs field type with nested field picker, verified via browser testing in Phase 6.5 | Confirmed — `resolveSections` + `children.yaml`/`tabs.yaml` compose cleanly through ComponentList → ChildrenField → ComponentList; no architectural changes required |
| A4 | Existing PHP save infrastructure needs only modifications, not rewrite | Assumed (high confidence) | Validated | Phase 2, 5, 7 | Wired save flow for new form shapes | Confirmed — ConfigFormHandler needed only comment updates; ConfigFileManager was reused without change; new .wce.yml endpoint was additive |
| A5 | ~28 separate field-type YAMLs are maintainable | Assumed (medium confidence) | Validated | Phase 1, 6.5 | Authored full set of field-type YAMLs, iterated across Phase 6.5 edits | Confirmed — 37 YAMLs (includes structural handles) have survived multiple Phase 6.5 edit cycles without duplication pain; common-fields block is reused consistently |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Field-type YAML authoring | Create ~28 field-type YAML definition files in configs/field-types/, one per selectable field type, with handle, label, icon, description, category, and fields array defining the config form. Categories from showcase YAML groupings. (general YAML/config work; lightweight evaluation) | pending | - | planned |
| 2 | PHP field-type discovery and loading | Add field-type YAML discovery to load bundled configs from the plugin's configs/field-types/ directory. Update AdminPages to load and pass field-type configs to the React editor for section config editing. (general PHP work; PHP evaluation) | pending | 1 | planned |
| 3 | Multi-select modal variant | Extend ComponentSelectorModal with multi-select toggle mode — card toggle states with blue highlight, Done button to close, pre-selection support for reopening with current selections. (React component work; full-suite + browser evaluation) | pending | - | planned |
| 4 | Section config edit experience | Replace the showWhen-driven section editor with field-type section list approach — ComponentList with field-type configs as available sections, recursive nesting for tabs and repeater field types. NOTE: Cannot do full save/load round-trip until Phase 5 completes — this is expected. (React component work; full-suite + browser evaluation) | pending | 1, 2, 3 | planned |
| 5 | ConfigTransformer update | Update or simplify the transformer to handle the new field-type form shapes while maintaining YAML output fidelity. Update round-trip tests. (general PHP work; PHP evaluation) | pending | 4 | planned |
| 6 | Content-type edit experience | Replace content-type editor with multi-select section picker — toggle modal for selecting sections, removable card list outside modal with confirmation on remove, outputs handle list in post-type YAML format. (React component work; full-suite + browser evaluation) | pending | 3, 5 | planned |
| 7 | .wce.yml onboarding flow | Replace static empty-state with interactive form on edit pages — editable path fields defaulting to resources/views/blocks and config/post-types, Create button that writes .wce.yml to theme root and creates directories. New PHP endpoint for file creation. (mixed PHP + React; full-suite + browser evaluation) | pending | - | planned |
| 8 | Cleanup and removal | Remove old meta-config YAMLs (section.yaml, content-type.yaml), remove namespace-prefix transformer logic, remove any dead showWhen config-editor-specific code. The showWhen mechanism itself stays as it's used by the content editor. (refactor with removal; full-suite evaluation) | pending | 4, 5, 6 | planned |

## Requirements

### Section Config Editing

User opens a section config and sees existing fields as accordion cards. Clicking "Add Field" opens the ComponentSelectorModal showing field types with icons, descriptions, categories, and search. Selecting a field type adds a new accordion with that type's purpose-built configuration form. The form includes common fields (label, handle, description, showWhen, validation) plus type-specific options (e.g., min/max/step for number, options array for select, display variant for button-group).

Structural field types — tabs and repeater — support recursive nesting. Adding a tabs field type presents a repeater-like structure for defining tabs, and within each tab an "Add Field" button opens the field-type picker again. Repeater works identically for defining its subfields.

Saving produces a valid section YAML file matching the format the content editor consumes, with fields array, handle, label, templatePath, category, icon, image, and description at the top level.

### Content-Type Config Editing

User opens a content-type config and sees content-type settings (preview toggle, debounce) plus a list of currently-selected sections displayed as removable cards. Clicking "Add Sections" opens the ComponentSelectorModal in multi-select toggle mode — section cards toggle between selected (blue highlight) and unselected states. The modal stays open during selection. A "Done" button closes it. The selected sections appear as a list outside the modal. Removing a section from the list requires confirmation (matching the existing delete confirmation pattern in accordion actions and repeater fields).

Reopening the modal shows current selections pre-toggled. Saving produces a valid post-type YAML file with section handles as a flat list under the sections field, matching the format in existing post-type configs like main.yaml.

### .wce.yml Onboarding

When a user navigates to an edit page for a content type or section and no .wce.yml exists in the active theme, they see an inline form with two editable path fields (sections directory defaulting to resources/views/blocks, post-types directory defaulting to config/post-types) and a "Create" button. Submitting validates the paths, writes .wce.yml to the theme root, creates the directories if they don't exist, and refreshes to the configured state. Standard WordPress security (nonce verification, manage_options capability check) applies.

### Field-Type YAML Definitions

Individual YAML files in the plugin's configs/field-types/ directory, one per field type. Each follows the SectionConfig shape: handle, label, icon, description, category, and a fields array defining the configuration form for that field type.

All field-type YAMLs present in `configs/field-types/` are user-selectable in the picker — including the structural types `tab`, `children`, and `sections`, which are first-class authoring tools (tabs group fields, children nest fields, sections embed section handles in content-type configs). The YAML file IS the source of truth for what appears in the picker; there is no separate allow-list or filter.

The `hidden` field type is a runtime-only special purpose type (used by the content editor to stash non-user-facing state) and does not have a YAML file because it is never authored through the config editor. The `section-picker` type is internally wired by the sections-handle UI and likewise has no YAML file.

Categories derived from the showcase YAML groupings: Text (text, email, url, password, number, textarea), Selection (select, radio, checkbox, switch, button-group), Range (range), Color (color), Date & Time (calendar, date-range, time, datetime), Icon (icon), Layout (tabs, repeater), Compound (block-padding, link, address, map, location), WordPress Media (image, file, gallery), WordPress Relational (post-object, taxonomy, user, menu), WordPress Content (wysiwyg, oembed).

## Architecture Overview

The system maintains two editing modes that share infrastructure: edit-content (the main editor, editing post data) and edit-config (the config editor, editing YAML files). This refactor deepens the shared surface — both modes use the section list modal as their primary interaction pattern.

Field-type YAML files are plugin-bundled in configs/field-types/, discovered and loaded by a PHP loader (either extended ConfigLoader or dedicated method). AdminPages loads these and passes them to the React editor as the available sections for the section config editing experience.

The ComponentSelectorModal gains a mode prop (or variant) supporting three behaviours: single-select (existing, for content editing and field-type picking), and multi-select toggle (new, for content-type section picking with Done button and pre-selection).

ConfigTransformer is updated to handle the new form shapes. With purpose-built forms per field type, the editor JSON may be closer to the YAML output shape, potentially simplifying the transformer. The exact approach will be validated during Phase 4-5.

The .wce.yml onboarding adds a new PHP endpoint for writing the config file to the theme root, separate from the scoped file I/O in ConfigFileManager.

### Alternatives Considered

Keeping the showWhen approach but splitting into smaller meta-config files per field type was considered. Rejected because it doesn't solve discoverability — users still interact with a dropdown and conditional fields rather than a searchable modal with icons and descriptions.

Creating a completely separate modal component for the multi-select picker was considered. Rejected in favour of extending ComponentSelectorModal with a mode prop, since the rendering (grid/list items, search, category filter) is identical — only the selection mechanics differ.

## Data Models

### Field-Type YAML Definition (plugin-bundled)

```yaml
label: Text
handle: text
icon: type
description: Single-line text input for short content like headings and labels.
category: Text
fields:
  - label: Label
    handle: label
    type: text
    validation:
      - type: required
  - label: Handle
    handle: handle
    type: text
    validation:
      - type: required
  - label: Description
    handle: description
    type: textarea
  - label: Placeholder
    handle: placeholder
    type: text
  # ... showWhen, validation, adornment fields
```

### Content-Type Section Selection (output format)

The content-type editor produces a handle list matching the existing post-type YAML format:

```yaml
fields:
  - label: Page Sections
    handle: content
    type: sections
    sections:
      - hero
      - cta
      - showcase
```

### ComponentSelectorModal Multi-Select State

The multi-select variant tracks selected handles as a Set<string>. Cards toggle membership on click. The Done callback returns the current set. Pre-selection is passed in as the initial set when reopening.

## Testing Strategy

PHP unit tests for field-type YAML discovery and loading. Updated ConfigTransformer round-trip tests validating that the new form shapes produce correct YAML output for all field types. PHP tests for the .wce.yml creation endpoint (path validation, file writing, directory creation, security checks).

React unit tests for the ComponentSelectorModal multi-select variant: toggle state management, Done button callback, pre-selection rendering, visual toggle states. Tests for the removable section card list with confirmation.

Browser testing for the section config editing flow: open editor, add field types via modal, fill in configuration, save, verify YAML output. Browser testing for the content-type editing flow: toggle sections in multi-select modal, verify handle list output. Browser testing for the .wce.yml onboarding: submit form, verify file creation, verify page transitions to configured state.

## Acceptance Criteria

Section configs can be created and edited using the field-type section list modal. Adding a field type opens a purpose-built form for that type. Saving produces valid section YAML that the content editor consumes without changes.

Content-type configs can be edited using the multi-select section toggle modal. Selected sections display as a removable card list with confirmation on remove. Saving produces valid post-type YAML with a handle list under the sections field.

Tabs and repeater field types support recursive nesting — fields can be added within tabs/repeater via the same field-type picker modal.

The .wce.yml onboarding flow creates a working config file and directories from the admin UI, replacing the static error message.

The old meta-config YAML files (section.yaml, content-type.yaml) and namespace-prefix transformer logic are removed. No dead code from the previous approach remains.

All ConfigTransformer round-trip scenarios produce correct output with the new form shapes.

## Review Triggers

- After Phase 4 (section config editing works end-to-end) to validate the architectural approach before building content-type editing
- After Phase 8 (cleanup complete) as a full-spec review to verify nothing was missed
- When 3+ tasks deviate from plan
- User request
