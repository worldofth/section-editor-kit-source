---
title: "Field Type Coverage Audit Table"
type: reference
status: implemented
created: 2026-05-26
updated: 2026-11-24
spec: field-type-coverage-audit
changelog:
  - date: 2026-05-26
    reason: "Initial coverage table authored by ftc-1-1; baseline snapshot before Phase 5 migration, Phase 6 global-section YAML, Phase 7 dropdown fix, Phase 8 kitchen-sink extension."
  - date: 2026-05-27
    reason: "ftc-7.5-1: Reclassify block-padding, link, icon from premium to free tier; update YAML locations for all Phase 5+6 migrations; update compound-fields group references to compound-fields-free/compound-fields-premium split; add tier-mismatch marker to link kitchen-sink row."
  - date: 2026-05-28
    reason: "ftc-10-1: Two-pass audit closure. Confirmed every previously-❌ cell is now ✅ or carries an explicit Deviation note. Recorded intentional system-field absences (auto-uuid, migration-path, section-picker, tab) with inline annotations."
  - date: 2026-08-31
    reason: "skt-1-2: Relocate nine gated field-type YAMLs from pro to free plugin. Reclassify address, location, map, menu, oembed, post-object, shortcode, taxonomy, user from premium to free tier; update YAML locations from pro ✅ to free ✅."
  - date: 2026-11-24
    reason: "psl-1-4: global-section row: Eager/Lazy, ALL_KNOWN_FIELD_TYPES and COMPOUND_FIELD_TYPES cells changed to registered (registerFieldComponent from src/globalSections/register.ts, compound: true), because FieldRenderer.tsx no longer names the type in any map or set. Added a registered-types note. Other rows unchanged."
  - date: 2026-11-24
    reason: "psl-1-5: global-section left free's FieldType union: it is now a Pro extension member, added by declaration merging (pro/src/types.ts augments FieldTypeExtensions in src/types/index.ts), so free's own union is 42 built-in types and the 43rd exists only in Pro's type-check. Its registration moved to pro/src/globalSections/register.ts and is unconditional (the __FEATURE_FIELD_GLOBAL_SECTION__ gate is gone; Pro's entry imports the module). The global-section row's cells are unchanged in value. Free's three JSON schemas no longer carry the global-section variant. Mermaid parse check: not applicable, this file has no Mermaid fence."
---

# Field Type Coverage Audit Table

This table is the **current state** of the WP Component Editor's 43 field types (42 built-in members of the `FieldType` union in `src/types/index.ts`, plus `global-section`, which Pro adds to that union by declaration merging from `pro/src/types.ts` since psl-1-5) against the full touchpoint surface as of spec `field-type-coverage-audit` updated by `starterkit-themes` spec Phase 1. Phase 10 (`ftc-10-1`) initially re-walked every previously-❌ cell and confirmed each is now ✅ or carries an explicit Deviation/intentional-absence annotation. Consult it **when auditing** compliance — for guidance on *adding* a new field type, see the prevention diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (produced in Phase 2). The progression: Phase 5 closed the 11 misplaced-premium-YAML cells (moving them to pro), Phase 6 closed the missing `global-section` YAML cell, Phase 7.5 reclassified 3 of those 11 back to free tier (block-padding, link, icon), Phase 8 closed the kitchen-sink coverage cells, Phase 10 confirmed all closures via two-pass audit, and `starterkit-themes` Phase 1 (`skt-1-2`) reclassified nine additional fields to free tier (address, location, map, menu, oembed, post-object, shortcode, taxonomy, user). The current free/pro distribution is 38 free + 1 pro = 39 total YAMLs.

## Column Glossary

| Column | What ✅ / ❌ / N/A means |
|---|---|
| **Field type handle** | The `FieldType` union member (one row per member). Source: `src/types/index.ts`. |
| **Tier** | `free` if the field ships in the free build (group enabled in `build-profiles/free.yaml`, or a per-field override, or not in any group). `premium` if the field's group is disabled in the free build. |
| **Eager/Lazy** | `eager` if the handle is in `EAGER_FIELD_COMPONENTS` in `FieldRenderer.tsx`. `lazy` if it is in `LAZY_FIELD_COMPONENTS`. `N/A` for handles not in either registry (layout/control-plane handles dispatched via explicit branches, or `tab` which is consumed only by TabsField). |
| **React component** | ✅ if `src/components/fields/<PascalCase>Field.tsx` exists. ❌ if the file is absent. `N/A` if the handle has no dedicated component by design (`tab` — the child shape rendered by TabsField). |
| **ALL_KNOWN_FIELD_TYPES** | ✅ if the handle appears in the `ALL_KNOWN_FIELD_TYPES` Set in `FieldRenderer.tsx`. ❌ if absent. This set is used by FieldRenderer to distinguish unknown types from feature-flagged-out types. |
| **COMPOUND_FIELD_TYPES** | ✅ if the handle appears in the `COMPOUND_FIELD_TYPES` Set in `FieldRenderer.tsx` (value stored as `{...}` or `[...]` shape). `N/A` if the field's value is a primitive or string (not compound), or if the field is a layout/container type handled separately by the data layer. |
| **Feature flag (ambient)** | ✅ if `__FEATURE_FIELD_<HANDLE>__` is declared in `vite-plugins/feature-flags.d.ts`. `N/A (eager; group-controlled)` for eager fields in FIELD_GROUPS (controlled at the group level; no per-field flag is generated by design). `N/A (system)` for handles not in any FIELD_GROUPS entry (they ship unconditionally). ❌ if the handle is lazy and in FIELD_GROUPS but the ambient declaration is missing. |
| **Feature flag (define)** | ✅ if `__FEATURE_FIELD_<HANDLE>__` key exists in the `define` block of `vite.config.ts`. Same N/A and ❌ semantics as the ambient column. |
| **Feature group** | The group name(s) from `FIELD_GROUPS` in `vite-plugins/feature-flags.ts`. `N/A` for handles that appear in no group (they ship unconditionally). `address`, `map`, `location` appear in **two** groups: `compound-fields-premium` and `google-maps`. |
| **YAML location** | `free ✅` if `<handle>.yaml` exists under `wp-component-editor/configs/field-types/`. `pro ✅` if it exists under `wp-component-editor-pro/configs/field-types/`. `free ❌ (should be pro)` if the file is in the free directory but the handle is a premium field (misplacement). `missing ❌` if no YAML exists in either directory and one is expected. `N/A` if no YAML is required by design (e.g., `tab` — control-plane internal). |
| **Kitchen-sink coverage** | ✅ (free) if the handle appears in `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`. ✅ (premium) if it appears in `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`. ✅ (both) if it appears in both fixtures. ❌ if absent from both fixtures. |

## Coverage Table

> **Row count**: 43 rows (matches the runtime `FieldType` union member count at task-creation time).

| Field type handle | Tier | Eager/Lazy | React component | ALL_KNOWN_FIELD_TYPES | COMPOUND_FIELD_TYPES | Feature flag (ambient) | Feature flag (define) | Feature group | YAML location | Kitchen-sink coverage |
|---|---|---|---|---|---|---|---|---|---|---|
| `address` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | compound-fields-premium, google-maps | free ✅ | ✅ (premium) |
| `auto-uuid` | free | eager | ✅ | ✅ | N/A | N/A (system) | N/A (system) | N/A | ❌ (intentional — system field, no picker exposure) | ❌ (intentional — system field, excluded from kitchen-sink by design) |
| `block-padding` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | compound-fields-free | free ✅ | ✅ (free) |
| `button-group` | free | eager | ✅ | ✅ | N/A | N/A (system) | N/A (system) | N/A | free ✅ | ✅ (free) |
| `calendar` | free | lazy | ✅ | ✅ | N/A | ✅ | ✅ | core-fields | free ✅ | ✅ (free) |
| `checkbox` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `children` | free | N/A (layout; special dispatch) | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | layout-fields | free ✅ | ✅ (free) |
| `color` | free | lazy | ✅ | ✅ | N/A | ✅ | ✅ | core-fields | free ✅ | ✅ (free) |
| `date-range` | free | lazy | ✅ | ✅ | N/A | ✅ | ✅ | core-fields | free ✅ | ✅ (free) |
| `datetime` | free | lazy | ✅ | ✅ | N/A | ✅ | ✅ | core-fields | free ✅ | ✅ (free) |
| `email` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `file` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-media | free ✅ | ✅ (free) |
| `gallery` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-media | free ✅ | ✅ (free) |
| `global-section` | premium | registered (registerFieldComponent, lazy load) | ✅ | N/A (registered) | N/A (registered; `compound: true`) | ✅ | ✅ | global-sections | pro ✅ | ✅ (premium) |
| `hidden` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `icon` | free | lazy | ✅ | ✅ | N/A | ✅ | ✅ | advanced-ui | free ✅ | ✅ (free) |
| `image` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-media | free ✅ | ✅ (free) |
| `link` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | compound-fields-free | free ✅ | ✅ (both) |
| `location` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | compound-fields-premium, google-maps | free ✅ | ✅ (premium) |
| `map` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | compound-fields-premium, google-maps | free ✅ | ✅ (premium) |
| `menu` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-relational | free ✅ | ✅ (premium) |
| `migration-path` | free | eager | ✅ | ✅ | N/A | N/A (system) | N/A (system) | N/A | ❌ (intentional — system field, no picker exposure) | ❌ (intentional — system field, excluded from kitchen-sink by design) |
| `number` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `oembed` | free | lazy | ✅ | ✅ | N/A | ✅ | ✅ | wordpress-content | free ✅ | ✅ (premium) |
| `password` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `post-object` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-relational | free ✅ | ✅ (premium) |
| `radio` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `range` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `repeater` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | layout-fields | free ✅ | ✅ (free) |
| `section-picker` | free | N/A (layout; special dispatch) | ✅ | ✅ | ✅ | N/A (system) | N/A (system) | N/A | ❌ (intentional — internal layout field, no picker exposure) | ❌ (intentional — internal layout field, excluded from kitchen-sink by design) |
| `sections` | free | N/A (layout; special dispatch) | ✅ | ✅ | N/A | N/A (system) | N/A (system) | N/A | free ✅ | ✅ (free) |
| `select` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `shortcode` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-shortcodes | free ✅ | ✅ (premium) |
| `switch` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `tab` | free | N/A (control-plane; consumed by TabsField) | N/A | ✅ | N/A | N/A (system) | N/A (system) | N/A | N/A (intentional; control-plane internal) | ❌ (intentional — control-plane internal, consumed by tabs; no standalone kitchen-sink coverage by design) |
| `tabs` | free | N/A (layout; special dispatch) | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | layout-fields | free ✅ | ✅ (free) |
| `taxonomy` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-relational | free ✅ | ✅ (premium) |
| `text` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (both) |
| `textarea` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (both) |
| `time` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `url` | free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (free) |
| `user` | free | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-relational | free ✅ | ✅ (premium) |
| `wysiwyg` | free | lazy | ✅ | ✅ | N/A | ✅ | ✅ | wordpress-content | free ✅ | ✅ (free) |

### Notes on registered extension field types

`global-section` is no longer in `LAZY_FIELD_COMPONENTS`, `ALL_KNOWN_FIELD_TYPES` or `COMPOUND_FIELD_TYPES` (psl-1-4). It registers through `registerFieldComponent('global-section', { load, compound: true })` in `pro/src/globalSections/register.ts` (moved from `src/` by psl-1-5), unconditionally: Pro's entry `pro/src/main.tsx` imports it before `initSectionEditors()`, and the `__FEATURE_FIELD_GLOBAL_SECTION__` flag no longer exists. The type enters the `FieldType` union only through Pro's declaration merge, so free's union and free's shipped JSON schemas do not name it. `FieldRenderer` consults the registry after its static maps. The Eager/Lazy, ALL_KNOWN and COMPOUND cells for a registered type read `registered` or `N/A (registered)` for that reason, not because the touchpoint is missing.

### Notes on wysiwyg tier

`wysiwyg` belongs to the `wordpress-content` group, which is disabled in `build-profiles/free.yaml` (`wordpress-content: false`). However, a per-field override (`fields: wysiwyg: true`) explicitly re-enables it in the free build. Tier is therefore `free` by field override. This is tracked as an intentional policy; the `oembed` field in the same group remains `premium` (no override).

### Notes on section-picker COMPOUND classification

`section-picker` stores an array of selected section handles (string[]) and appears in `COMPOUND_ARRAY_TYPES` in `sectionsDataLayer.ts`. It is also included in `COMPOUND_FIELD_TYPES` in `FieldRenderer.tsx` via the `COMPOUND_ARRAY_TYPES` spread. YAML is missing for `section-picker` because it is an internal layout field not surfaced in the config-editor picker.

### Notes on eager fields in FIELD_GROUPS (feature-flag columns)

Fields in `FIELD_GROUPS` that are also in `EAGER_FIELDS` (i.e., `checkbox`, `children`, `email`, `hidden`, `number`, `password`, `radio`, `range`, `select`, `switch`, `tabs`, `text`, `textarea`, `time`, `url`) are controlled at the group level via `__FEATURE_GROUP_<GROUP>__` constants. The `feature-flags.ts` plugin explicitly skips generating per-field `__FEATURE_FIELD_*__` constants for eager fields. This is correct-by-design: marking these cells as ❌ would imply a missing-but-needed constant, which is inaccurate. N/A (eager; group-controlled) is the accurate status.

## Audit Closure Summary (Phase 10)

All previously-open gaps identified in the Phase 1 baseline have been closed or annotated as intentional system-field absences. Final status per gap category:

- **11 misplaced premium YAML files** (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed): Closed by **Phase 5** (`ftc-5-1`) — moved to pro. **Phase 7.5** (`ftc-7.5-1`) subsequently reclassified 3 (block-padding, link, icon) back to free and re-migrated their YAMLs, leaving 8 in pro. Final state: 29 free + 10 pro = 39 total. ✅ Confirmed by Phase 10 Pass 2.
- **`global-section` missing YAML**: Closed by **Phase 6** (`ftc-6-1`) — authored `wp-component-editor-pro/configs/field-types/global-section.yaml`. ✅ Confirmed by Phase 10 Pass 2.
- **`auto-uuid` and `migration-path` missing YAML**: Intentional system-field absences. These internal fields are not exposed in the config-editor picker by design. Annotated as intentional in the table. No phase closes these; ❌ (intentional) is the correct final state.
- **`section-picker` missing YAML**: Intentional internal layout field absence. Same rationale as `auto-uuid` / `migration-path`. Annotated as intentional.
- **`tab` kitchen-sink absence**: Intentional. `tab` is a control-plane handle consumed internally by `TabsField`; it has no standalone fixture entry by design. Annotated as intentional.
- **Kitchen-sink coverage gaps for 40 handles**: Closed by **Phase 8** (`ftc-8-1` free fixture, `ftc-8-2` premium fixture). Free fixture now covers 30 field entries (27 new + 3 pre-existing); premium fixture covers 13 field entries (10 new + 3 pre-existing). ✅ Confirmed by Phase 10 Pass 2.

## How to Update This Table

When **adding a new field type**, follow the prevention diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (produced in Phase 2; until then, consult `spec.md` in the same spec directory) to cover all touchpoints, then add a new row to this table with the correct cell values. When a previously-❌ cell becomes ✅ (because a phase of this spec or a future task closed the gap), edit this file, flip the cell to ✅, update the `updated` frontmatter date to today, and append a new entry to the `changelog` array naming the task that closed the gap.
