# Feature: Sections Field

## Problem Statement

The editor currently hardcodes a single section list as its top-level structure — every content type is "a list of sections with fields inside them." This prevents content types from having page-level settings (SEO fields, background color, layout mode) alongside the section picker, limits the editor to one structural pattern, and blocks the future config builder from treating everything uniformly as fields.

This spec inverts the data model so that content types define fields, and one of those field types is `sections` — the familiar section list with accordions, drag-and-drop, template paths, and live preview integration. This makes the editor flexible enough to serve as a settings page (no section picker), a plugin form (custom field arrangements), or the current section-based page builder, all driven by YAML config.

## Epistemic Humility

### What We Know (HIGH confidence)

The data model inversion is sound — the editor shell becomes structurally equivalent to a section, holding a `values: Record<string, Field>` at the top level. The existing reconciliation, validation, showWhen, and field rendering logic can be reused at this new level. The feature flag system can accommodate `__FEATURE_LIVE_PREVIEW__` following the existing `__FEATURE_FIELD_*__` pattern. Multiple `sections` fields per content type are achievable since each is just an independent `Section[]` value. No backwards compatibility is needed for existing YAML configs or saved post meta.

### What We're Assuming (MEDIUM confidence)

The path change (adding a top-level field handle prefix to all paths) can be made without introducing subtle bugs in undo/redo, validation, or showWhen — these systems all use paths pervasively and the change is structural. A clean break in post meta (new key, no migration) is acceptable since the project is pre-release. Full iframe reload is sufficient for `triggersPreviewRefresh` — more granular approaches (CSS variable injection, partial layout re-render) may be wanted later but are out of scope. The `sections` field can reuse most of the existing `ComponentList`/`ComponentSelectorModal` code with path adjustments rather than needing a rewrite.

### What We Don't Know (Questions to resolve)

How the recursive config lookup functions (`getSectionConfig`, `getFieldConfig`, `getSectionConfigAtPath`) need to change — they currently assume root sections as the entry point and may need significant rework to start from top-level fields. Whether the subscription system's path-based callbacks need structural changes to handle the new root shape, or whether prepending the field handle to paths is sufficient. The exact interaction between tabs-at-top-level containing a `sections` field and the preview system — whether tab visibility affects section tracking.

**Post-implementation answers**: Config lookup functions needed targeted rework to recurse into tabs (Phase 10), not a full rewrite. Subscription paths worked with the handle prefix — no structural changes needed. The tabs-at-root + preview interaction was the biggest unknown: tab nesting caused silent failures across dirty tracking, section discovery, and refresh detection. The preview system had pervasive flat-values assumptions that only surfaced during WordPress browser testing with the real theme config.

### How We'll Learn

The data layer and path navigation changes (Phase 2) are the riskiest — we validate early by updating `sectionsDataLayer` and running the full test suite. The `sections` field type (Phase 4) can be validated visually in the dev harness before wiring up preview. The `triggersPreviewRefresh` flow is validated with browser testing against the dev harness with a background color field. PHP changes are validated against existing theme integration tests with updated configs.

**Post-implementation assessment**: The Phase 2 validation strategy worked — early test suite runs caught issues quickly. The dev harness validation for Phase 4 was effective. However, browser testing was the weakest link (see Retrospective). The dev harness configs didn't exercise the tabs-at-root pattern that the WordPress theme config used, so the dev harness browser tests passed while real-world behavior was broken.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Path prefix change works cleanly across all systems | Assumed (medium confidence) | Partially validated | Phase 2 (flat), Phases 10-12 (nested) | Full test suite + browser testing | Path prefix works for flat values records. Compound nesting (tabs-at-root) caused silent failures in dirty tracking, section discovery, and triggersPreviewRefresh detection — all assumed flat top-level values. Required `walkSectionArrays` recursive walker and 3 additional phases to fix. |
| A2 | Existing ComponentList/SelectorModal reusable in sections field | Assumed (high confidence) | Validated | Phase 4 (sf-4-1, sf-4-2) | Implementation + type-check | Reused successfully. One surprise: SectionsField needed special-case dispatch (like children/tabs) rather than a FIELD_COMPONENTS registry entry, because it takes Section[] not TextFieldProps. |
| A3 | Clean post meta break is acceptable | Assumed (high confidence) | Validated | Phase 8 (sf-8-2) | PHP implementation | Clean cut from `_cf_sections` to `_wce_data`. No issues. |
| A4 | Full iframe reload sufficient for triggersPreviewRefresh | Assumed (medium confidence) | Validated with caveats | Phase 12 (sf-12-6) | Browser testing | Reload works, but `document.write()` with ES module scripts has a browser caching trap — module loader skips re-execution of previously-loaded URLs. Required cache-busted script injection and idempotent `initPreview()`. |
| A5 | Config lookup functions adaptable without rewrite | Assumed (medium confidence) | Validated | Phase 1 (sf-1-3), Phase 10 (sf-10-1, sf-10-2) | Implementation + test suite | Adapted without full rewrite, but `extractSectionConfigs`, `findSectionConfigByPath`, and `addSectionRecipe` all needed rework to recurse into tabs fields (Phase 10). More work than "adaptable" implied. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Types & config | New types for top-level fields on content types. `PageTypeConfig` gains `fields` array. `SectionConfigField` union gains `sections` variant. Add `triggersPreviewRefresh` option. Config loading and validation updated to parse new YAML structure and enforce the constraint that `sections` fields cannot appear inside `children`. | pending | - | done |
| 2 | Data layer inversion | `sectionsDataLayer` updated for new root shape — values record instead of section array. Path navigation gains top-level field handle prefix. All mutation functions (`addSection`, `removeSection`, `updateField`, etc.) and their `*WithPatches` variants updated. New top-level reconciliation function that reconciles the values record against the content type's field config, with per-field-type reconciliation including delegating to existing section reconciliation for `sections` fields. Top-level `lostValues` tracking. | pending | 1 | done |
| 3 | State management | `EditorStateContext` manages a top-level values record instead of `Section[]`. All mutation functions updated for new root shape. Subscription paths updated. Immer patch root changed. `getFieldValue` traversal starts from values record. Undo/redo patch application works against new root. | pending | 2 | done |
| 4 | Sections field type | New `SectionsField` component that renders root-section-style UI — sortable accordions with drag handles, `ComponentSelectorModal` for adding sections, section duplication and deletion. Registered in the field component system (eager or lazy depending on feature flag). Available section configs come from the field's own config. Each instance manages its own `DndContext`. | pending | 3 | done |
| 5 | Editor shell & top-level rendering | `AppContent`/`RootComponentList` replaced with top-level field rendering using vertical layout (same pattern as `ComponentBody` inside sections). Top-level `showWhen` conditions work across sibling fields. Top-level `lostValues` accessible for recovery. The `sections` field renders inline within this layout. Tabs at top level work as they do inside sections. | pending | 4 | done |
| 6 | Validation & config lookup | Validation updated for new path structure — top-level fields validated, recursive validation enters `sections` fields to validate their contents. `showWhen` subscriptions use new paths. Config lookup functions (`getSectionConfig`, `getFieldConfig`, `getSectionConfigAtPath`) updated to start from top-level fields rather than root sections. | pending | 5 | done |
| 7 | Live preview | Add `__FEATURE_LIVE_PREVIEW__` feature flag to build system and profiles. Preview system finds sections across all `sections`-type fields (not just a single root array). `triggersPreviewRefresh` handling — when a flagged field changes and preview is active, trigger full iframe reload. Targeted section updates continue working as before within each `sections` field. | pending | 6 | done |
| 8 | WordPress PHP | `ConfigLoader` parses new YAML structure where content types have `fields` with `sections`-type entries. Post meta key changes from `_cf_sections` to `_wce_data`, persisting the full top-level values record as JSON. `SectionRenderer` finds `sections`-type fields in config, extracts section arrays from persisted data, renders templates. `PreviewController` handles both targeted section fragment updates and full refresh for `triggersPreviewRefresh` fields. Top-level field values exposed to templates for theme use. | pending | 7 | done |
| 9 | Dev harness & test migration | All YAML configs updated to new `fields`-based format. Dev harness updated with sample content type demonstrating both a `sections` field and page-level settings (background color with `triggersPreviewRefresh`). Existing test suite migrated to new path format. Browser testing validates the full editing flow — adding sections, editing top-level fields, tab switching, preview updates from both section mutations and preview-refresh fields. | pending | 5 | done |

## Requirements

Content types in YAML define a `fields` array at the top level. The previous `sections` array at the content-type level is replaced by this. Each field in the array uses the existing `SectionConfigField` schema, with the addition of a new `sections` field type.

The `sections` field type renders the current root-section-list UI: sortable accordion cards with drag handles, the add component button/modal for selecting which section to add, section duplication and deletion. Its available section configs are specified on the field itself via a `sections` property listing section handles. Its runtime value is `Section[]`, same as a `children` field. Multiple `sections` fields per content type are supported, each with independent section configs and section arrays.

The `sections` field type cannot appear inside a `children` field. It can appear at the content type's top level or inside a `tabs` field at the top level. This constraint is enforced during config loading/validation.

The editor's primary state is a values record (`Record<string, Field>`) at the top level, matching how individual sections already store their field values. This record is reconciled against the content type's field config on load, with orphaned values tracked in a top-level `lostValues`.

All paths in the system gain a top-level field handle as their first segment. A field inside a section inside a sections field has path `['content', 0, 'heading']` where `'content'` is the sections field handle. A top-level text field has path `['seo_title']`.

The `triggersPreviewRefresh` boolean option on `SectionConfigField` (default `false`) causes a full preview iframe reload when the field's value changes and live preview is active. This only applies to fields outside of `sections` fields — fields inside sections continue using targeted fragment updates.

The `__FEATURE_LIVE_PREVIEW__` feature flag gates all preview functionality. When disabled: no preview panel, `triggersPreviewRefresh` ignored, section mutation notifications are no-ops, all preview code tree-shaken from the build. Added to build profiles alongside existing field flags.

WordPress PHP integration updated: config loader parses the new YAML structure, post meta uses a new key (`_wce_data`) storing the full values record, section renderer extracts section arrays from the appropriate fields, preview controller handles full-refresh requests alongside existing fragment updates.

## Architecture Overview

The core architectural insight is that the editor shell becomes structurally equivalent to a section. A section has config (`SectionConfig` with `fields`) and runtime data (`values: Record<string, Field>`). After this change, a content type has config (with `fields`) and runtime data (`values: Record<string, Field>`). The same field rendering, validation, showWhen, and reconciliation logic works at both levels.

The `sections` field type bridges the section concept into the field system. It is distinct from `children` despite sharing the `Section[]` data model, because it has significantly different UX (full accordions with drag handles vs. nested cards), different capabilities (template paths, live preview integration), and a different constraint (cannot nest inside children). They are siblings in the type system, not parent-child.

The path navigation system adds one level of indirection at the root. Where paths previously started with a section index (`[0, 'heading']`), they now start with a field handle (`['content', 0, 'heading']`). The `navigateToPath` function in `sectionsDataLayer` handles this by starting navigation from the values record rather than a sections array, with the first path segment always being a string (field handle).

Preview integration becomes multi-source: the preview system watches all `sections`-type fields for mutations (targeted fragment updates) and all `triggersPreviewRefresh`-flagged fields for changes (full reload). Since template paths are per-section-config, targeted updates don't need to know which `sections` field a mutation came from — they just need the section's template path and data.

## Data Models

`PageTypeConfig` changes:

```typescript
// Before
interface PageTypeConfig {
  sections: SectionConfig[]
  preview?: boolean
  previewDebounce?: number
}

// After
interface PageTypeConfig {
  fields: SectionConfigField[]    // Top-level field definitions
  preview?: boolean
  previewDebounce?: number
}
```

`SectionConfigField` union gains a new variant:

```typescript
interface SectionsFieldConfig {
  type: 'sections'
  handle: string
  label: string
  sections: SectionConfig[]       // Available section types for this field
  showWhen?: ShowWhenCondition
  // No validation rules — sections field is a container
  // triggersPreviewRefresh not applicable — sections use targeted updates
}
```

Top-level editor state:

```typescript
// Before
{ sections: Section[] }

// After
{
  values: Record<string, Field>
  lostValues?: Record<string, Field>
}
```

The `triggersPreviewRefresh` option added to the base field config:

```typescript
interface BaseFieldConfig {
  // ...existing fields...
  triggersPreviewRefresh?: boolean  // Default false. Full preview reload on change.
}
```

Path examples:

```
['content']                      → top-level sections field value (Section[])
['content', 0, 'heading']       → heading field in first section of 'content' field
['seo_title']                   → top-level text field value
['settings', 'bg_color']        → bg_color inside a children field named 'settings'
```

YAML example:

```yaml
# Post type config (e.g., page.yaml)
preview: true
fields:
  - handle: page_tabs
    type: tabs
    tabs:
      - handle: content_tab
        label: Content
        fields:
          - handle: sections
            label: Page Sections
            type: sections
            sections: [hero, cta, showcase, header-5]

      - handle: settings_tab
        label: Settings
        fields:
          - handle: bg_color
            label: Background Color
            type: select
            triggersPreviewRefresh: true
            options:
              - { label: White, value: bg-white }
              - { label: Gray, value: bg-gray-100 }
              - { label: Dark, value: bg-gray-900 }
          - handle: seo_title
            label: SEO Title
            type: text
```

## Testing Strategy

Unit and integration tests cover the data layer inversion (new root shape, path navigation, reconciliation at both levels), the `sections` field type (adding/removing/reordering sections through the field), validation with new path structure, and showWhen across top-level fields. Existing tests are migrated to the new path format as part of Phase 9.

Type-checking validates the type system changes — the new `SectionConfigField` variant, updated `PageTypeConfig`, and path type usage throughout.

Browser testing with `agent-browser` validates the full editing experience: loading a content type with tabs containing both a sections field and page settings, adding and editing sections, switching tabs, editing a `triggersPreviewRefresh` field and verifying the preview reloads, and verifying that the section-targeted preview updates still work within the sections field.

PHP integration tests validate config loading from the new YAML format, data persistence with the new meta key, and section rendering from the new data structure.

## Acceptance Criteria

A content type YAML config with `fields` containing a `sections`-type field loads correctly and renders the familiar section list UI inside that field. Top-level fields outside the sections field render and are editable. Multiple `sections` fields on one content type work independently. A `sections` field inside a top-level `tabs` field renders correctly in its tab. The `sections` type inside a `children` field is rejected at config load time with a clear error.

Undo/redo works across both top-level field edits and section edits within sections fields. Validation runs against top-level fields and recurses into sections fields. `showWhen` conditions work between top-level sibling fields.

A field with `triggersPreviewRefresh: true` causes a full preview iframe reload when changed (when preview is active). Section mutations within a `sections` field continue to trigger targeted preview fragment updates. The `__FEATURE_LIVE_PREVIEW__` flag disables all preview functionality and tree-shakes preview code from the build when set to false.

The WordPress PHP layer loads configs in the new format, persists the full values record under the new meta key, extracts sections from the appropriate fields for template rendering, and handles the preview refresh endpoint.

All existing tests pass after migration to the new path format. The dev harness demonstrates a content type with tabs, a sections field, and page-level settings including a background color that triggers preview refresh.

## Review Triggers

- After Phase 2 (data layer inversion) — reality-test the path change against the full test suite
- After Phase 5 (editor shell rendering) — verify the top-level field layout works correctly before wiring up validation and preview
- After Phase 8 (PHP integration) — full stack review before final migration
- When 3+ tasks deviate from plan
- User request

## Retrospective

### Summary

43 tasks across 12 phases (originally 9). 16 deviations (37%). All tasks passed. The core architecture — data model inversion, sections as a field type — was sound and held up. The growth from 9 to 12 phases was driven primarily by inadequate browser testing that passed broken behavior, and by implementation drift toward backwards-compatibility patterns that the spec explicitly rejected.

### What Went Right

**The data model inversion.** The insight that "the editor shell is structurally equivalent to a section" proved correct. Top-level values record, per-field reconciliation, and sections-as-field-type all worked as designed. The same rendering, validation, showWhen, and reconciliation logic genuinely works at both levels.

**Phase ordering.** Types → Data Layer → State → Field Type → Shell → Validation → Preview → PHP → Migration was the right sequence. Each phase had correct dependencies and could be validated independently.

**The "no backwards compatibility" principle.** When actually followed, it produced clean, simple code. The problems came from not enforcing this at the task level.

**Test infrastructure.** The `valuesOf()`, `sectionsOf()`, and `configOf()` test helpers introduced in Phase 5 made the migration of 30+ test files tractable. Good example of abstraction earning its keep through genuine reuse.

### What Went Wrong

**Browser testing was the weakest link.** This was the primary cause of scope growth. Tests were marked as passed when behavior was visibly broken. When failures occurred, the response was to retry actions or adjust selectors rather than diagnose root causes. Console errors were never checked — even when the entire app disappeared. This pattern of "going in circles" instead of systematic diagnosis turned what should have been Phase 9 bug fixes into Phases 10, 11, and 12.

Specific failures:
- The dev harness configs didn't exercise tabs-at-root, so browser tests passed against a simpler config than the real WordPress theme used. When the real config was tested, multiple systems failed silently.
- False passes eroded trust in the test pipeline. A test passing should mean the feature works, not that the agent clicked enough buttons without crashing.
- No console inspection was ever performed proactively. JavaScript errors, failed network requests, and React error boundaries were all invisible to the testing process.

**Spec principles didn't propagate to task briefs.** The spec stated "no backwards compatibility" clearly, but the coding agent working from task-level context defaulted to safe habits — adding duck-typing shims, fallback paths, and compatibility wrappers. Phase 11 was entirely about undoing this unnecessary work. Spec-level constraints must be encoded as task-level rules, not stated once and forgotten.

**Compound nesting depth was underestimated.** The spec described paths like `['content', 0, 'heading']` but didn't fully explore what `['page_tabs', 'content_tab', 'content', 0, 'heading']` meant for every system that touches paths. Three preview subsystems (dirty tracking, section discovery, refresh detection) all had flat-values assumptions that only broke with nested compound paths.

### Process Learnings for Praxis

These findings informed improvements planned in `praxis-future-plans.md`:

1. **Browser testing protocol needed.** Every browser test should: check console before and after each action, inspect network requests for POST operations, capture screenshots at every checkpoint, and never retry without first diagnosing why something failed. Console inspection should be the first response to any unexpected behavior, not the last resort.

2. **Spec-to-task constraint propagation.** When `/create-tasks` generates task briefs, it must extract key principles from the spec (like "no backwards compatibility") and embed them as explicit constraints on every relevant task. The coding agent reads the task brief, not the spec — if the constraint isn't in the brief, it won't be followed.

3. **Lesson-to-task binding.** Relevant lessons should be cited in task briefs so the coding agent consults them. A lesson about "refactors replace old code" exists but wasn't surfaced when the agent was adding compatibility shims.

4. **Dev harness configs must mirror real-world complexity.** If the WordPress theme uses tabs-at-root, the dev harness must also test tabs-at-root. Browser testing against a simpler config than production provides false confidence.

### Infrastructure Emerged

The `walkSectionArrays` visitor pattern in `valuesRecord.ts` — a recursive walker that descends into compound/tabs values to find section arrays — was not anticipated by the spec but emerged as essential infrastructure. Used by `countSections`, `extractSections`, and `sendUpdate` in `usePreview`. Good candidate for reuse if future features need to discover nested value types.

The `collectRefreshHandles` recursive tree walker in `usePreview.ts` similarly emerged to handle nested `triggersPreviewRefresh` fields. Both functions share a pattern: depth-first walk of compound values, collecting handles at the root-level ancestor rather than the leaf.
