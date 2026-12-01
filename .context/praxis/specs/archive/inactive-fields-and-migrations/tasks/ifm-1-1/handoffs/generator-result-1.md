# Generator Result — ifm-1-1: MigrationRule type + handle pattern constraint + schema regen + one-shot handle-pattern lint

## What was implemented

Four coordinated changes were made in the exact order specified by the task's load-bearing sequence:

**1. TypeScript types (`src/types/index.ts`)**

A `MigrationRule` discriminated union was added in a new `// Migration Types` section, placed immediately before the `SectionConfig` JSDoc block so the type is in scope when the interface references it. The union has two mutually exclusive shapes: `{ from: string; to: string }` (rename/move) and `{ from: string; delete: true }` (drop). Using a TypeScript union rather than a single interface with optional fields ensures the schema generator emits `anyOf` (equivalent to `oneOf` for discriminated unions) rather than a single object with all fields optional.

An optional `migrations?: MigrationRule[]` field was added to `SectionConfig` (section-level migrations, applied by the Phase 3 runner per section) and to `PostTypeConfig` (top-level migrations, applied before section-level ones). The generator script targets `PostTypeConfig` — confirmed by reading `scripts/generate-schema.js` line 9 — so `PostTypeConfig` is the canonical name. `PageTypeConfig` (the application-side interface) was not modified; it does not participate in schema generation and does not require `migrations`.

**2. Lint script (`scripts/lint-handle-pattern.js`)**

A one-shot Node.js ESM script that walks all three YAML config directories (blocks, post-types, field-types), extracts every `handle:` value using a line-oriented regex, and validates each against `^[a-zA-Z_][a-zA-Z0-9_-]*$`. Reports violations as `<file>:<line>: handle "<value>" does not match pattern`. Exits 0 on full compliance with an explicit "All handles compliant." line; exits non-zero on any violation. Uses `node:fs/promises glob` for recursive YAML discovery.

**3. Lint run (discovery-first prerequisite)**

The lint script was run before adding the pattern to any JSON schema. Result: all handles compliant — 50 files scanned, 974 handles checked, zero violations. Because no violations were found, execution continued without pause. The "STOP if violated" branch was not triggered.

**4. Post-processor rule (`scripts/post-process-schema.js`)**

A new `addHandlePatternConstraint(schema)` function was added. It walks the schema's `definitions` (and root-level `properties` when present) and appends `"pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*$"` to every `handle` property whose type is `"string"` and that does not already carry a pattern. The function is called in the main processing loop after the existing `allowStringHandlesInSectionsField` call.

**5. Schema regeneration**

`npm run generate:schema` was run after both the TypeScript changes and the post-processor changes. The diff confirmed:
- Both `component.schema.json` and `post-type.schema.json` gained a `MigrationRule` definition (as `anyOf` with two branches).
- Both schemas gained `"pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*$"` on every `handle` field — including fields in `SectionConfig`, `BaseFieldConfig` variants, and nested field definitions.
- Both schemas gained `migrations` arrays referencing `#/definitions/MigrationRule`.

**6. Validation gates**

- `npm run lint:config` — 13 files (10 component + 3 post-type), 0 failed. All existing YAML configs comply with the tightened schemas.
- `npm run test -- scripts/lint-config.test.ts` — 17 tests, all passed, including `committed schemas match generated output` (schema freshness).

## Files changed

- `/data/projects/wp-component-editor/src/types/index.ts` — Added `MigrationRule` discriminated union type in a new Migration Types section; added `migrations?: MigrationRule[]` to `SectionConfig` and `PostTypeConfig`
- `/data/projects/wp-component-editor/scripts/lint-handle-pattern.js` — New one-shot lint script that validates all YAML `handle:` values against the reserved-pattern constraint
- `/data/projects/wp-component-editor/scripts/post-process-schema.js` — Added `addHandlePatternConstraint()` function and called it in the processing loop
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — Regenerated: gained `MigrationRule` definition, `migrations` field on `SectionConfig`, and `handle` pattern constraints throughout
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` — Regenerated: gained `MigrationRule` definition, `migrations` field on `PostTypeConfig` and `SectionConfig`, and `handle` pattern constraints throughout

## Deviations

None. The handle-pattern lint found zero violations across 50 files and 974 handles — no stop-and-report branch was triggered. All four changes were made in the specified order. No existing YAML was renamed or modified.

## Coordination notes

The `migrations?` field is the first of three entry points for migration data flow (per the `data-layer-context-flow` lesson): TypeScript types (this task) → migration runner consumer (ifm-3-1) → editor UI (ifm-3-x). Downstream tasks that read `SectionConfig` or `PostTypeConfig` shapes should expect the new optional field to be present but zero-impact when absent.

The lint script at `scripts/lint-handle-pattern.js` is a standalone one-shot tool, not wired into any npm script. Downstream tasks or CI configuration that want to enforce the handle pattern on an ongoing basis should add it. This is out of scope for ifm-1-1 per the task boundaries.

## Lessons applied

**`schema-generation-invariant` (weight 1):** Applied fully. Neither `component.schema.json` nor `post-type.schema.json` was hand-edited at any point. The `MigrationRule` definition and `migrations` arrays entered the schemas exclusively via the TypeScript types → generator → post-processor pipeline. The handle pattern entered via the post-processor's new `addHandlePatternConstraint()` function, not by directly editing the JSON. The schema-freshness test confirms the invariant held.

**`data-layer-context-flow` (weight 5):** Applied at the task boundary it governs. The `migrations?` field is now reachable at all three sync points for this phase: the TypeScript type (TS-side load shape), both JSON schemas (validation layer), and the generator/post-processor pair (the sync mechanism between the two). The lesson's broader runtime scope (Phase 3 runner, editor UI) is out of scope for this task but explicitly acknowledged in the type JSDoc and the Coordination notes above.
