# Generator Result — ftc-6-1

## What Was Implemented

One new YAML file authored at `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`. The file defines the `config-editor` field-type configuration for the `global-section` field, which previously had no YAML definition in either plugin directory.

Key properties:
- `label`: `Global Section` — user-facing picker name
- `handle`: `global-section` — matches the `FieldType` union literal at `src/types/index.ts:63`
- `icon`: `screenoptions` — dashicon representing a section/panel layout reference
- `description`: `Reference picker that links to a reusable global-section row by unique ID.`
- `category`: `WordPress Relational` — chosen per project-plan.md recommendation (global-section references a reusable section bundle by `unique_id`, structurally adjacent to post-object, taxonomy, user, and menu which all use this category)
- `fields`: Common-fields block only (Base properties → Conditional visibility → Validation rules → Adornment → Misc). No type-specific options block — `GlobalSectionField.tsx` reads only `config.label` and `config.description`; the `SectionConfigField` variant at `src/types/index.ts:1079` is `BaseFieldConfig & { type: 'global-section' }` with no extra properties.

The common-fields block mirrors `shortcode.yaml` exactly (closest precedent: shortcode is also a BaseFieldConfig-only field with no type-specific options beyond a placeholder, which global-section also omits). Validation rules use the minimal `required`-only set appropriate for a relational reference field.

## Files Changed

- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` (new)

## Verification Results

Schema lint (`npm run lint:config:field-types`): exit 0.
- Free directory: 26 files checked, 26 passed, 0 failed
- Pro directory: 13 files checked (12 existing + 1 new), 13 passed, 0 failed

Directory-placement sanity:
- `ls .../wp-component-editor-pro/configs/field-types/global-section.yaml` → file present
- `ls .../wp-component-editor/configs/field-types/global-section.yaml` → no such file (correct)

## Deviations

None. The recommended `WordPress Relational` category was used. The `screenoptions` dashicon was selected as a reasonable default for a "select a global section panel" reference field; the prompt cited `screenoptions` and `admin-page` as examples, and `screenoptions` more accurately conveys a section/layout panel reference than `admin-page` (which implies a full WP admin page). No other judgement calls deviated from the spec.

No In-Scope Overrides were required. No latent bugs were discovered in the schema pipeline or loader.

## Lessons Applied

**`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4):

This lesson directly constrained the verification scope of this task. The prompt named agent-browser as the browser-gate for confirming the field appears in the premium picker, and explicitly stated the gate runs in the evaluator step, not here. Acting on this lesson: no Playwright spec was drafted, no Playwright fixture was modified, and no browser interaction was attempted. Verification was limited strictly to `npm run lint:config:field-types` (the only verification step assigned to the generator) and the directory-placement `ls` sanity check. The kitchen-sink extension for `global-section` is Phase 8's deliverable (ftc-8-2); live-site picker confirmation is the evaluator's browser-gate.
