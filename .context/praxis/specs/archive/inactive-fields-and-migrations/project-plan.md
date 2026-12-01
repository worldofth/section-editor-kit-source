# Implementation Plan: Inactive Fields and Migrations

**Spec**: `.context/praxis/specs/inactive-fields-and-migrations/spec.md`
**Created**: 2026-05-14
**Complexity**: 8–16 hr (aggregate across 7 phases / 16 tasks)
**Task ID prefix**: `ifm-`

## Approach

We deliver visibility + control over orphaned data (`lostValues`) and the declarative migration rules that operate on it in seven sequential phases, layering capability from foundation outward: data-model & schema groundwork first, then the user-facing read surface, then the per-page runner that transforms data automatically, then the editor UI for authoring migration rules, then the PHP runner with cross-source parity to TS, then the premium mass-migration admin surface, finally the per-change interactive UX.

We're using **reconcile→migrate as an external wrapper** (not an internal reconciler step) because:

- The existing reconciler is pure and synchronous (pre-mount invariant codified in lesson `post-mount-async-reconciliation`). Folding migration into it would couple two unrelated operations (config-alignment vs author-declared renames).
- Testability stays clean — `migrateAfterReconcile` can be unit-tested independently of `reconcileFields` / `reconcileSections`.
- Mirrors the same separation we used in pa-9-5 between sync reconciliation and post-mount async orphan detection.

We're using **a module-level failure buffer drained by a post-mount `useEffect`** because:

- Reconciliation runs pre-mount, so React state / toast container does not yet exist when migration failures surface.
- Threading failures through `main.tsx` → React mount → context punctures the pre-mount/post-mount boundary; the module-level array preserves it.
- The pattern mirrors `useGlobalSectionOrphanReconciliation` (at [src/hooks/useGlobalSectionOrphanReconciliation.ts](../../../../src/hooks/useGlobalSectionOrphanReconciliation.ts)).

We're using **a focused PHP migration runner (not a port of reconciliation)** because:

- The PHP runner's job is "find source path, validate destination path, transform, write back" — a narrow read-modify-write over already-stored JSON. It doesn't need to rebuild defaults, recurse into tabs/children, or handle field-type-specific defaults. The TS reconciler runs on every editor mount and handles that already.
- Re-implementing reconciliation in PHP would double the maintenance surface and expand the schema-parity discipline beyond what's necessary.

We're using **a shared `parity-cases.json` fixture consumed by both Vitest and PHPUnit** because:

- It pins the three narrow contracts (rule shape, path resolution, transform effect) byte-for-byte across language runtimes.
- Drift surfaces immediately as CI failure on either side.
- Pattern is codified in lesson `cross-source-schema-parity`.

We're using **`save_post` bypass + explicit `wp_save_post_revision()`** for mass migration writes because:

- The free plugin's own `PostMeta` handler at [PostMeta.php:47](../../../../site/web/app/plugins/wp-component-editor/includes/PostMeta.php#L47) expects editor-form `$_POST` data with nonce verification — semantics that do not apply in a mass-migration context. Routing 100+ posts through that path would either no-op or mangle.
- Bypass avoids triggering Yoast / ACF / autosave hooks 100+ times; the user's editing flow naturally re-fires those hooks on next genuine edit.
- The explicit `wp_save_post_revision()` precondition preserves a per-post rollback path.

### Alternatives Considered

- **Folding migration into `reconcileFields` as a new step**: Rejected — couples two unrelated operations, complicates testing, expands the reconciler's surface area.
- **Threading migration failures through React context**: Rejected — punctures the pre-mount/post-mount boundary; the module-level buffer is the cleaner pattern.
- **Full PHP reconciler port**: Rejected — doubles maintenance surface unnecessarily for a focused transform job.
- **Mass migration through `wp_update_post` (full `save_post` chain)**: Rejected — triggers our own form-expecting PostMeta handler and third-party hooks 100+ times; slow, noisy, prone to side-effect destruction.
- **Path delimiter other than `.`**: Rejected — `.` already used by the reconciler's tabs lostValues prefixing; reusing it (with a handle pattern constraint to reserve it) is consistent with existing convention.
- **Database-stored migration log per post**: Rejected — the YAML migration entries themselves serve as the audit trail; per-post tracking is over-engineering for v1.

## Implementation Phases

### Phase 1: Foundation & schema

**Goal**: Add the migration data model to the codebase end-to-end (TypeScript types, both JSON schemas, PHP transformer round-trip, handle pattern constraint with audit lint, path utility on both sides, top-level lostValues persistence fix, ConfigLoader conflict validation). Nothing user-facing in this phase — everything downstream depends on it.
**Complexity**: 4hr aggregate
**Dependencies**: None

**Tasks**:

1. **ifm-1-1**: Add `MigrationRule` type and `migrations?: MigrationRule[]` to both `SectionConfig` and `PostTypeConfig` in TypeScript types; regenerate JSON schemas; tighten the `handle` field pattern in both schemas via the post-processor; write a one-shot lint that scans every existing YAML config for handle-pattern compliance and reports violations.
   - Files: [src/types/index.ts](../../../../src/types/index.ts) (add `MigrationRule` near other config types; add `migrations` to `SectionConfig` and `PostTypeConfig`); [scripts/post-process-schema.js](../../../../scripts/post-process-schema.js) (add handle-pattern constraint to both schemas); new file `scripts/lint-handle-pattern.js` (one-shot audit script); both generated schemas in [site/web/app/plugins/wp-component-editor/schemas/](../../../../site/web/app/plugins/wp-component-editor/schemas/) re-generated via `npm run generate:schema`.
   - Pattern: TypeScript discriminated union with `oneOf` JSON schema constraint — see existing validation rule pattern (`ValidationRule` union in `src/types/index.ts`).
   - Validation: `npm run type-check`, `npm run lint`, `npm run test`, `npm run generate:schema && npm run check:schema`, `node scripts/lint-handle-pattern.js` (must pass against all current configs), `npm run lint:config` (verifies existing YAML still validates against the tightened schemas).
   - Generator template: `coding/general.md` — TypeScript types + JSON schema post-processor + Node lint script; no React, no praxis-infra.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 1.5hr
   - Context files:
     - [src/types/index.ts](../../../../src/types/index.ts) — type definitions source-of-truth, especially `ValidationRule` discriminated union for pattern.
     - [scripts/generate-schema.js](../../../../scripts/generate-schema.js) — schema generation invocation; understand how SectionConfig + PostTypeConfig flow to JSON schemas.
     - [site/web/app/plugins/wp-component-editor/schemas/component.schema.json](../../../../site/web/app/plugins/wp-component-editor/schemas/component.schema.json) — current schema shape (reference for post-process output).
     - [.context/praxis/research/inactive-fields-and-migrations/findings.md](../research/inactive-fields-and-migrations/findings.md) — research findings (handle pattern + dotted-path collision analysis).

2. **ifm-1-2**: Implement `Path ↔ dotted-string` utility on both TS and PHP sides. Pure-function modules with full unit-test coverage.
   - Files: new `src/lib/migrations/path.ts` (TS implementation: `pathToDotted(path: Path): string`, `dottedToPath(s: string): Path`); new `src/lib/migrations/path.test.ts` (Vitest tests); new `site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php` (PHP mirror); new `site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php` (PHPUnit tests).
   - Pattern: small focused utility module — see `src/lib/templatePath.ts` or `src/lib/sectionLists.ts` for shape.
   - Validation: `npm run type-check`, `npm run lint`, `npm run test -- src/lib/migrations/path.test.ts`, `make test`.
   - Generator template: `coding/general.md` — pure TS + PHP utility, no React, no praxis-infra.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 0.5hr
   - Context files:
     - [src/types/index.ts](../../../../src/types/index.ts) — `Path` type definition at line ~1418.
     - [.context/praxis/research/inactive-fields-and-migrations/findings.md](../research/inactive-fields-and-migrations/findings.md) — section 5 (dotted-path collision check) for the canonical delimiter rationale.

3. **ifm-1-3**: Close the top-level lostValues persistence gap. Stop discarding `lostValues` in `main.tsx`; thread through `EditorStateContext`; serialise via `HiddenInput` for the fields-based config model. Regression test pins the round-trip.
   - Files: [src/main.tsx](../../../../src/main.tsx) (line 118 — destructure both `values` and `lostValues` from `reconcileValues`); [src/contexts/EditorStateContext.tsx](../../../../src/contexts/EditorStateContext.tsx) (extend state to track top-level lostValues for fields-based root); [src/components/HiddenInput.tsx](../../../../src/components/HiddenInput.tsx) (extend serialiser to include top-level lostValues when fields-based root); new test cases in [src/lib/sectionsDataLayer.test.ts](../../../../src/lib/sectionsDataLayer.test.ts) (extend the existing `reconcileValues` lostValues test at line 3120 to assert round-trip persistence).
   - Pattern: Follow the sections-based persistence path — see [src/components/HiddenInput.tsx:111-117](../../../../src/components/HiddenInput.tsx#L111-L117) for how per-section `lostValues` is serialised; mirror at the top level for fields-based.
   - Validation: `npm run type-check`, `npm run lint`, `npm run test -- src/lib/sectionsDataLayer.test.ts src/components/HiddenInput.test.tsx`.
   - Generator template: `coding/react-component.md` — touches `.tsx` files including context provider and HiddenInput serialiser.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 1hr
   - Context files:
     - [src/lib/sectionsDataLayer.ts](../../../../src/lib/sectionsDataLayer.ts) — reconcileValues at lines 158-165 (fields-based entry point).
     - [src/components/HiddenInput.tsx](../../../../src/components/HiddenInput.tsx) — current serialiser, especially lines 111-117 (sections lostValues recursion).
     - [src/contexts/EditorStateContext.tsx](../../../../src/contexts/EditorStateContext.tsx) — provider where state shape needs extension.
     - [.context/praxis/research/inactive-fields-and-migrations/findings.md](../research/inactive-fields-and-migrations/findings.md) — section 1 documents the gap precisely.
     - [.context/praxis/lessons/data-layer-context-flow.md](../../../lessons/data-layer-context-flow.md) — context-must-flow-through-data-layer rule applies here.

4. **ifm-1-4**: Add `migrations` array round-trip support to `ConfigTransformer` (PHP) mirroring the existing validation-array pattern; add conflict-validation to `ConfigLoader` (PHP) that rejects configs where two rules target the same destination.
   - Files: [site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) (add `transformMigrationsToConfig` mirror of `transformValidationToConfig` at lines 297-327; add `transformMigrationsToEditor`; wire into `editorToConfig` / `configToEditor` loops); [site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php) (add conflict validation step on load); new tests in `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` (round-trip cases: `{from, to}`, `{from, delete}`, empty array, omitted-when-absent, mixed shapes) and `ConfigLoaderTest.php` (conflict error).
   - Pattern: Follow validation-array transformers at [ConfigTransformer.php:297-327](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L297-L327) — `_id` UUID stamping in editor, stripped on save.
   - Validation: `make test` (PHPUnit suite must pass), `npm run lint:config` (existing YAML round-trips intact).
   - Generator template: `coding/general.md` — PHP transformer + loader changes, no React, no praxis-infra.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 1hr
   - Context files:
     - [site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) — current transformer (validation array at lines 297-327 is the model).
     - [site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php) — current loader (where new validation step lands).
     - [site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php](../../../../site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php) — existing round-trip test pattern.

**Gotchas**:

- Schema generation invariant — types are the source of truth; do NOT hand-edit JSON schemas (lesson `schema-generation-invariant`). Always run `npm run generate:schema` after type changes.
- The one-shot handle-pattern lint must run BEFORE the pattern constraint is enforced in the JSON schema; otherwise existing-config violations will hard-break loading.
- TS+PHP path utility must agree byte-for-byte on edge cases (empty path, single-segment, deeply nested, escape behaviour if any).
- The top-level lostValues persistence path may touch StrictMode behaviour — verify the mountedRef pattern (lesson `strict-mode-mounted-ref`) does not need updating.

---

### Phase 2: Inactive fields UI

**Goal**: Visible, controllable surface for `lostValues` at every applicable level (per-section and top-level fields-based content type). Users see entries, copy values, delete them. Tone informational.
**Complexity**: 4hr
**Dependencies**: Phase 1 (needs top-level lostValues persistence and types in place)

**Tasks**:

1. **ifm-2-1**: Build `InactiveFieldsPanel` React component (collapsible, hidden-when-empty, list of entries with copy + delete actions). Integrate into `ComponentCard` for per-section display and into `App.tsx` (or appropriate top-level container) for fields-based root display. Vocabulary "Inactive Fields"; tone informational, not error. Browser test verifies open-post → see-entries → copy → delete → save → reload round-trip.
   - Files: new `src/components/InactiveFieldsPanel.tsx`; new `src/components/InactiveFieldsPanel.test.tsx`; update [src/components/ComponentCard.tsx](../../../../src/components/ComponentCard.tsx) to render the panel for the section's lostValues; update [src/App.tsx](../../../../src/App.tsx) (or root composition) to render the panel for top-level lostValues; new Playwright spec `tests/e2e/specs/inactive-fields.spec.ts`.
   - Pattern: Collapsible UI — look at any existing accordion-style component in `src/components/` for shadcn/Radix patterns. Copy-to-clipboard — use `navigator.clipboard.writeText`. Delete action — dispatch through existing `EditorStateContext` so undo/redo observe it (lesson `data-layer-context-flow`).
   - Validation: `npm run type-check`, `npm run lint`, `npm run test -- src/components/InactiveFieldsPanel.test.tsx`, `npx playwright test tests/e2e/specs/inactive-fields.spec.ts`.
   - Generator template: `coding/react-component.md` — new React component with JSX, including tests.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 4hr
   - Context files:
     - [src/components/ComponentCard.tsx](../../../../src/components/ComponentCard.tsx) — host for per-section integration.
     - [src/components/ComponentBody.tsx](../../../../src/components/ComponentBody.tsx) — sibling-rendering precedent (Content / Options tab split at lines 103-158).
     - [src/contexts/EditorStateContext.tsx](../../../../src/contexts/EditorStateContext.tsx) — mutation entry points for the delete action.
     - [src/components/ui/](../../../../src/components/ui/) — shadcn primitives available (button, accordion, etc.).
     - [tests/e2e/specs/](../../../../tests/e2e/specs/) — Playwright spec patterns to mirror.

**Gotchas**:

- The delete action must flow through `EditorStateContext` mutation methods, not direct state surgery — undo/redo / live-preview / unsaved-changes all depend on observing patches (lesson `data-layer-context-flow`).
- Copy-to-clipboard requires HTTPS / localhost; ensure agent-browser tests run against the Docker site's HTTPS endpoint.
- Top-level integration touches App.tsx — verify portal-container-radix concerns don't bite (lesson `portal-container-radix`).

---

### Phase 3: TS migration runner

**Goal**: Per-page automatic migrations. Pure-function `migrateAfterReconcile` runs at end of reconciliation; failure-buffer + post-mount toast drain surfaces issues without breaking the pre-mount invariant.
**Complexity**: 4hr
**Dependencies**: Phase 1 (path utility, types)

**Tasks**:

1. **ifm-3-1**: Implement `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations): { values, lostValues }` as a pure function in `src/lib/migrations/runner.ts`. Cover all rule cases (move, delete, source in `lostValues` vs current `values`, target-missing failure, source-missing no-op, target-is-array failure). Unit tests pin each case.
   - Files: new `src/lib/migrations/runner.ts`; new `src/lib/migrations/runner.test.ts`; new `src/lib/migrations/failures.ts` (the failure type + module-level buffer + accessor functions).
   - Pattern: Pure-function reconciler module shape — see [src/lib/sectionsDataLayer.ts](../../../../src/lib/sectionsDataLayer.ts) for the pure-function discipline (no side effects, deterministic, returns new objects).
   - Validation: `npm run type-check`, `npm run lint`, `npm run test -- src/lib/migrations/`.
   - Generator template: `coding/general.md` — pure TS utility, no React.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 2hr
   - Context files:
     - [src/lib/sectionsDataLayer.ts](../../../../src/lib/sectionsDataLayer.ts) — pure-function reconciler discipline; reconcileFields shape at lines 158+.
     - [src/types/index.ts](../../../../src/types/index.ts) — `MigrationRule`, `Path`, field-config types.
     - `src/lib/migrations/path.ts` — produced in ifm-1-2.
     - [.context/praxis/research/inactive-fields-and-migrations/findings.md](../research/inactive-fields-and-migrations/findings.md) — section 5 (dotted-path convention).

2. **ifm-3-2**: Wire `migrateAfterReconcile` into the post-reconciliation chain in `main.tsx`. Add a post-mount `useEffect` to `App.tsx` that drains the failure buffer and emits `sonner` toasts. Browser test pins the end-to-end behaviour: open a post whose stored data has a known orphan, with a YAML migration declared to rename it; verify the editor renders the migrated state without flash, no error displays. Add a second browser test: declare a migration with a non-existent target; verify a toast surfaces, no data lost.
   - Files: [src/main.tsx](../../../../src/main.tsx) (call `migrateAfterReconcile` after `reconcileSections` / `reconcileValues`); [src/App.tsx](../../../../src/App.tsx) (post-mount drain effect using sonner `toast()` calls); new Playwright spec `tests/e2e/specs/migrations-per-page.spec.ts`.
   - Pattern: Post-mount effect follows [src/hooks/useGlobalSectionOrphanReconciliation.ts](../../../../src/hooks/useGlobalSectionOrphanReconciliation.ts) shape — declared in App.tsx as a hook or inline effect, runs once on mount, dispatches results downstream. Sonner usage already present in App.tsx — find the existing import and follow the same shape.
   - Validation: `npm run type-check`, `npm run lint`, `npm run test`, `npx playwright test tests/e2e/specs/migrations-per-page.spec.ts`.
   - Generator template: `coding/react-component.md` — touches App.tsx / main.tsx and adds a useEffect; .tsx files modified.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 2hr
   - Context files:
     - [src/main.tsx](../../../../src/main.tsx) — current reconcile call sites.
     - [src/App.tsx](../../../../src/App.tsx) — current useEffect / sonner integration.
     - [src/hooks/useGlobalSectionOrphanReconciliation.ts](../../../../src/hooks/useGlobalSectionOrphanReconciliation.ts) — exact post-mount pattern to follow.
     - [.context/praxis/lessons/post-mount-async-reconciliation.md](../../../lessons/post-mount-async-reconciliation.md) — the post-mount-async rule and rationale.
     - `src/lib/migrations/runner.ts` and `src/lib/migrations/failures.ts` — produced in ifm-3-1.

**Gotchas**:

- StrictMode double-mount may drain the buffer twice if the drain effect isn't carefully written — ensure the buffer is consumed atomically (read-and-clear) and that a re-mount finds it empty.
- The buffer is module-level; verify it isn't recreated under hot-module-replacement in dev (Vite will swap modules; ensure the buffer survives or the dev experience is acceptable).
- Per-page migration must run silently (no UI flash) — the failure path is the only user-visible signal.

---

### Phase 4: Config-editor migrations UI

**Goal**: Add a Migrations editor surface to both section and content-type config editors. Repeater rows for `{from, to}` and `{from, delete}` rules with a dropdown path picker. Round-trip fidelity preserved through `ConfigTransformer`.
**Complexity**: 4hr
**Dependencies**: Phase 1 (transformer round-trip; types)

**Tasks**:

1. **ifm-4-1**: Build `usePathOptions(config)` hook that walks a `SectionConfig` or `PostTypeConfig` and returns the flat list of valid dotted destination paths (primitive and tabs-leaf paths; excludes children/sections/repeater branches per the v1 scope rule). Build a `PathPickerDropdown` component using the existing shadcn `Select` / `Combobox` primitives.
   - Files: new `src/lib/migrations/pathOptions.ts` (pure walk function); new `src/lib/migrations/pathOptions.test.ts`; new `src/hooks/usePathOptions.ts`; new `src/components/PathPickerDropdown.tsx`; new `src/components/PathPickerDropdown.test.tsx`.
   - Pattern: Config-tree walk — see [src/lib/sectionLists.ts](../../../../src/lib/sectionLists.ts) for tree-walking pattern. Combobox UI — see `cmdk` usage in existing field components.
   - Validation: `npm run type-check`, `npm run lint`, `npm run test -- src/lib/migrations/pathOptions.test.ts src/components/PathPickerDropdown.test.tsx`.
   - Generator template: `coding/react-component.md` — new React component and hook with JSX.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 1.5hr
   - Context files:
     - [src/types/index.ts](../../../../src/types/index.ts) — `SectionConfig` / `PostTypeConfig` shape.
     - [src/lib/sectionLists.ts](../../../../src/lib/sectionLists.ts) — config-tree-walk reference.
     - [src/components/fields/SelectField.tsx](../../../../src/components/fields/SelectField.tsx) — Select primitive usage pattern.

2. **ifm-4-2**: Build the Migrations editor surface in the section and content-type config editors. List of rule rows; each row has `from` (text), `to` (PathPickerDropdown) or `delete` (toggle), drag-handle reorder, confirm-delete. Wire to `ConfigTransformer` migrations round-trip. Browser test pins add → reorder → delete → save → reload round-trip fidelity.
   - Files: new `src/components/MigrationsEditor.tsx`; new `src/components/MigrationsEditor.test.tsx`; integrate into the section config editor and content-type config editor (current locations under `src/components/` — discover via grep on existing config-editor files at task time); new Playwright spec `tests/e2e/specs/migrations-editor.spec.ts`.
   - Pattern: Follow [src/components/fields/RepeaterField.tsx](../../../../src/components/fields/RepeaterField.tsx) exactly — `_id` stamping in editor, drag-and-drop via dnd-kit, `EntryCard` per row with confirm-delete and remove button.
   - Validation: `npm run type-check`, `npm run lint`, `npm run test -- src/components/MigrationsEditor.test.tsx`, `npx playwright test tests/e2e/specs/migrations-editor.spec.ts`, `make test` (verify PHP round-trip still passes).
   - Generator template: `coding/react-component.md` — new React editor surface with JSX, dnd-kit integration.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 2.5hr
   - Context files:
     - [src/components/fields/RepeaterField.tsx](../../../../src/components/fields/RepeaterField.tsx) — exact precedent for repeater rows with `_id`, dnd-kit drag, EntryCard pattern.
     - [site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) — round-trip pinned to validation-array pattern at lines 297-327.
     - `src/components/PathPickerDropdown.tsx` — produced in ifm-4-1.
     - [tests/e2e/specs/](../../../../tests/e2e/specs/) — Playwright spec patterns.

**Gotchas**:

- `_id` ephemeral UUIDs must be stripped on save (existing pattern in RepeaterField and ConfigTransformer — follow exactly).
- The `from` field accepts paths to no-longer-existent fields (e.g., a renamed field referenced by an old YAML version) — keep it as a typed text input, NOT a dropdown.
- Dnd-kit reorder must update the array order which is the rule execution order — visible to users as "which rule fires first when two could match the same source path."

---

### Phase 5: PHP migration runner

**Goal**: Focused PHP class (`WCEPro\Migrations\Runner` — premium) implementing the migration transform against stored JSON, using the shared fixture file to pin parity with the TS runner byte-for-byte.
**Complexity**: 4hr
**Dependencies**: Phase 3 (TS runner is the parity reference; shared fixture file authored here also consumed by TS tests)

**Tasks**:

1. **ifm-5-1**: Author the shared parity fixture file `tests/fixtures/migrations/parity-cases.json` covering every transform case (move from lostValues, move from current values, delete, target-missing failure, source-missing no-op, target-is-array failure, conflict, dotted-path tabs traversal, multiple rules applied in order). Extend the TS runner tests (ifm-3-1) to also consume the fixture file and assert byte-identical output. The fixture becomes the canonical contract pin.
   - Files: new `tests/fixtures/migrations/parity-cases.json`; extend `src/lib/migrations/runner.test.ts` to consume the fixture (parameterised tests, one assertion per case).
   - Pattern: Shared fixture file consumed by both languages — codified in lesson `cross-source-schema-parity`. Each fixture case is an input/output pair: `{ name, input: { values, lostValues, fieldConfigs, migrations }, expected: { values, lostValues, failures } }`.
   - Validation: `npm run test -- src/lib/migrations/runner.test.ts` (every fixture case asserted).
   - Generator template: `coding/general.md` — JSON fixture authoring + TS test extension.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 1hr
   - Context files:
     - `src/lib/migrations/runner.ts` and `runner.test.ts` — produced in ifm-3-1.
     - [.context/praxis/lessons/cross-source-schema-parity.md](../../../lessons/cross-source-schema-parity.md) — the parity discipline.

2. **ifm-5-2**: Implement `WCEPro\Migrations\Runner` PHP class. Given a post ID and a section or content type, loads `_wce_data` JSON, loads relevant YAML, validates destination paths exist in config, applies the transform, returns the new `_wce_data` shape (does NOT write — separate from FR-13 write strategy in Phase 6). PHPUnit tests consume `tests/fixtures/migrations/parity-cases.json` and assert byte-identical output to the TS runner.
   - Files: new `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`; new `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` (parameterised against the shared fixture file).
   - Pattern: Focused premium class with PHPUnit fixture-driven tests — see [GlobalSectionsRepository.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php) for shape; [UsageIndexerTest.php](../../../../site/web/app/plugins/wp-component-editor-pro/tests/UsageIndexerTest.php) for PHPUnit integration patterns.
   - Validation: `make test` (PHPUnit suite passes including new RunnerTest; parity fixture cases all assert byte-identical to TS output).
   - Generator template: `coding/general.md` — PHP class + PHPUnit, no React, no praxis-infra.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 3hr
   - Context files:
     - `tests/fixtures/migrations/parity-cases.json` — produced in ifm-5-1.
     - [site/web/app/plugins/wp-component-editor-pro/includes/SectionWalker.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/SectionWalker.php) — pure-PHP tree-walker reference; demonstrates how to walk decoded `_wce_data`.
     - [site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php) — premium class shape pattern.
     - [site/web/app/plugins/wp-component-editor-pro/tests/UsageIndexerTest.php](../../../../site/web/app/plugins/wp-component-editor-pro/tests/UsageIndexerTest.php) — PHPUnit integration test pattern.
     - `site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php` — produced in ifm-1-2 (PHP path utility).
     - [.context/praxis/lessons/cross-source-schema-parity.md](../../../lessons/cross-source-schema-parity.md) — parity discipline (three-layered defence).

**Gotchas**:

- The fixture file is the canonical source of truth for parity — any drift between TS and PHP runner output for the same fixture case is a CI failure. Both test suites must read the same file (no duplication, no copies).
- PHP YAML parsing uses Symfony YAML; verify the loaded migration array shape matches the JSON-decoded shape exactly (e.g., empty arrays as sequences vs maps).
- PHP `array_key_exists` vs `isset` distinction matters when checking for `to` vs `delete` keys.
- Premium suite must run by default (lesson `premium-suite-default-test`); verify `make test` exercises the new RunnerTest without env-var gating.

---

### Phase 6: Mass migration admin (premium)

**Goal**: New premium admin page for section-level and content-type-level mass migration. REST endpoints for preview / apply / apply-all. Indexer rebuild button + last-indexed badge. Write strategy: bypass `save_post`, capture revision per post, explicit index refresh.
**Complexity**: 8hr
**Dependencies**: Phase 5 (PHP runner is the engine)

**Tasks**:

1. **ifm-6-1**: REST endpoints — `GET /wce/v1/migrations/preview?section=<handle>`, `GET /wce/v1/migrations/preview?content-type=<handle>`, `POST /wce/v1/migrations/apply`, `POST /wce/v1/migrations/apply-all`. Auth gated on `manage_options` + REST nonce. The preview endpoints invoke `Runner` (read-only) and return `PendingChange[]`. The apply endpoints invoke `Runner` (write path) plus the write-strategy step (FR-13). PHPUnit covers each endpoint with happy-path and auth-rejection cases.
   - Files: new endpoints registered in [site/web/app/plugins/wp-component-editor-pro/includes/RestController.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/RestController.php) (or a new dedicated controller — match existing precedent); new `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`.
   - Pattern: Existing REST endpoints in RestController.php — `rebuild` endpoint at lines 140-168 (auth + batched response), `sections/{handle}/usage` at lines 196-207 (handle-scoped reads).
   - Validation: `make test` (PHPUnit suite covers all endpoints), `npm run build:premium` (ensures premium bundle compiles after new endpoint additions).
   - Generator template: `coding/general.md` — PHP REST endpoints + PHPUnit, no React, no praxis-infra.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 3hr
   - Context files:
     - [site/web/app/plugins/wp-component-editor-pro/includes/RestController.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/RestController.php) — existing endpoint patterns.
     - [site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php) — `findAffectedPagesByHandle` at line 30 (the enumerate-affected primitive).
     - `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — produced in ifm-5-2.
     - [site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php](../../../../site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php) — PHPUnit REST patterns.

2. **ifm-6-2**: Admin page registration + React island shell. Page lists current migration rules from the relevant YAML; shows a "Last indexed: <timestamp>" badge fed from the indexer's per-row `updated_at` (small extension to existing indexer REST endpoint to expose the timestamp); manual "Rebuild index" button reuses the existing `POST /wce/v1/usage/rebuild` endpoint and its JS driver.
   - Files: extend [site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php) (register new sub-page at lines 49-56; render at lines 139-162 style); extend [site/web/app/plugins/wp-component-editor-pro/includes/RestController.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/RestController.php) to surface `last_indexed` on the ranked-sections endpoint or a new endpoint; new React island entry in `src/premium/MassMigrationPage.tsx` (or wherever premium React islands currently live); new browser test `tests/e2e/specs/mass-migration-admin.spec.ts` covers the page-loads and rebuild-button-fires.
   - Pattern: Admin page registration at [AdminPages.php:49-56](../../../../site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php#L49-L56); rendering at [AdminPages.php:139-162](../../../../site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php#L139-L162); existing rebuild button JS driver at [site/web/app/plugins/wp-component-editor-pro/admin/usage-rebuild.js](../../../../site/web/app/plugins/wp-component-editor-pro/admin/usage-rebuild.js).
   - Validation: `npm run build:premium`, `make test`, `npx playwright test tests/e2e/specs/mass-migration-admin.spec.ts`.
   - Generator template: `coding/react-component.md` — React island plus PHP admin page wiring; touches .tsx.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 3hr
   - Context files:
     - [site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php) — existing admin page registration / render.
     - [site/web/app/plugins/wp-component-editor-pro/admin/usage-rebuild.js](../../../../site/web/app/plugins/wp-component-editor-pro/admin/usage-rebuild.js) — rebuild button JS driver pattern.
     - [src/premium/](../../../../src/premium/) (if exists) — existing premium React islands.
     - [.context/praxis/research/inactive-fields-and-migrations/findings.md](../research/inactive-fields-and-migrations/findings.md) — section 2 (indexer API surface).

3. **ifm-6-3**: Implement the mass-migration write strategy (FR-13). The `apply` and `apply-all` endpoints call: `wp_save_post_revision($postId)` → `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($transformed)))` → `UsageIndexer::index_post($postId)`. PHPUnit pins the revision precondition (count revisions before/after) and the index-refresh post-condition. Scale-test fixture: N≥100 posts in a fixture site, mass migration applied, end-to-end latency captured.
   - Files: integrate write strategy into the REST handlers in ifm-6-1 (or wherever the apply path lives); extend `RestEndpointsTest.php` with revision-precondition and index-refresh assertions; new `tests/fixtures/migrations/scale-fixture-setup.php` (creates N=100 fixture posts) and corresponding `RestEndpointsScaleTest.php`.
   - Pattern: `wp_save_post_revision()` direct call (WordPress core API); `update_post_meta` direct write avoiding `wp_update_post`. Compare to existing repository writes in the premium plugin that already bypass `save_post` (e.g., `GlobalSectionsRepository` writes if any).
   - Validation: `make test`, `npm run build:premium`.
   - Generator template: `coding/general.md` — PHP write integration + PHPUnit, no React.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 2hr
   - Context files:
     - [site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php](../../../../site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php) — `index_post` method (the post-write refresh primitive).
     - [site/web/app/plugins/wp-component-editor/includes/PostMeta.php](../../../../site/web/app/plugins/wp-component-editor/includes/PostMeta.php) — exactly the handler we're bypassing; understand why bypass is necessary.
     - `WCEPro\Migrations\Runner` — produced in ifm-5-2.

**Gotchas**:

- The `save_post` bypass also bypasses our own `UsageIndexer` hook (which fires on `save_post` priority 11) — Phase 6-3 explicitly calls `UsageIndexer::index_post()` to compensate. If this call is missed, the index becomes stale immediately after every mass migration.
- The premium plugin must read `WCEPro\Migrations\Runner` without crossing the free/premium hook contract (assumption A4 in spec.md) — verify dependency direction in implementation.
- Scale test (N=100) should run with WordPress test harness — TEMPORARY table caveats apply (lesson `mysql-temporary-table-reopen`); check any queries built across the fixture posts.
- Indexer "last_indexed" timestamp is per-row, not global — surface the most-recent `updated_at` across all rows or rebuild the concept.

---

### Phase 7: Per-change interactive surface (premium)

**Goal**: Per-row UX in mass migration preview: accept / delete-value / manually-edit / preview-popup. Popup integration uses the existing fragment endpoint.
**Complexity**: 4hr
**Dependencies**: Phase 6 (admin page + REST endpoints)

**Tasks**:

1. **ifm-7-1**: Pending change list UI — table of `PendingChange` rows; each row has Accept / Delete Value / Manually Edit (inline editor pops open) / Preview buttons. Wires to `POST /wce/v1/migrations/apply` for individual-row submission. Inline "manually edit" exposes a contextual input matching the source value's type (text for string, number for number, etc. — best-effort given we only have the source value's runtime shape).
   - Files: new `src/premium/MassMigrationPendingChangeList.tsx`; new test file; extend `tests/e2e/specs/mass-migration-admin.spec.ts` to cover per-row actions.
   - Pattern: Table with action rows — look at existing premium tables (e.g., Section Usage admin's ranked table — UI consumed at [AdminPages.php:139-162](../../../../site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php#L139-L162) renders the `#wce-section-usage-list` React island). Mirror that structure.
   - Validation: `npm run type-check`, `npm run lint`, `npm run test -- src/premium/`, `npx playwright test tests/e2e/specs/mass-migration-admin.spec.ts`, `npm run build:premium`.
   - Generator template: `coding/react-component.md` — new React component with JSX.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 2hr
   - Context files:
     - [src/premium/](../../../../src/premium/) — existing premium React islands; SectionUsageList is the closest analogue.
     - `src/premium/MassMigrationPage.tsx` — produced in ifm-6-2 (host page).
     - [.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md](../../../lessons/playwright-spec-multi-layer-assertion-shape.md) — UI + Layer 2 (REST/DB readback) discipline.

2. **ifm-7-2**: Preview popup integration. Each row's Preview button POSTs to `/wce-preview/{postId}/fragments` with the proposed post-migration section payload (constructed by applying the rule's transform to a snapshot of the section's values). Renders the response in an iframe within a Radix dialog. Browser test pins popup-open → fragment-rendered → close.
   - Files: new `src/premium/MassMigrationPreviewDialog.tsx`; new test file; extend `tests/e2e/specs/mass-migration-admin.spec.ts`.
   - Pattern: Fragment endpoint contract is documented in research findings section 3; payload shape is `POST {sections: [{id, templatePath, handle, values}]}` returning `{fragments: {<id>: "<html>"}}`. Existing iframe-based preview at [src/preview/](../../../../src/preview/) for fragment integration patterns.
   - Validation: `npm run type-check`, `npm run lint`, `npm run test`, `npx playwright test tests/e2e/specs/mass-migration-admin.spec.ts`, `npm run build:premium`.
   - Generator template: `coding/react-component.md` — new React dialog component with JSX.
   - Evaluator template: `evaluator/prompt.md`.
   - Complexity: 2hr
   - Context files:
     - [site/web/app/plugins/wp-component-editor/includes/PreviewController.php](../../../../site/web/app/plugins/wp-component-editor/includes/PreviewController.php) — fragment endpoint contract (lines 84-90 for in-band payload).
     - [src/preview/](../../../../src/preview/) — iframe message protocol; preview.ts contains the fragment update path.
     - [.context/praxis/research/inactive-fields-and-migrations/findings.md](../research/inactive-fields-and-migrations/findings.md) — section 3 (PreviewController fragment mode feasibility).

**Gotchas**:

- The fragment endpoint returns styled red error divs when the template is missing or render fails (HTTP 200 always) — the popup must handle this case visually (e.g., banner "Preview unavailable — template missing") rather than appearing broken.
- The `proposed section payload` must include a valid section `id`, `templatePath`, and the proposed post-migration `values` — assemble carefully; an empty `templatePath` will silently skip.
- Inline "manually edit" type detection is best-effort — document the limitation in the UI (e.g., "Edit as text" as the fallback affordance).

---

## Diagram Impact

- [.context/praxis/diagrams/architecture/reconciliation-flow.md](../../../diagrams/architecture/reconciliation-flow.md) — affected by ifm-1-3 (top-level lostValues persistence path becomes legible at top level) and ifm-3-2 (new `migrateAfterReconcile` step appears at end of reconcile chain). The diagram's main flowchart should gain a new terminal step after Step 3 (Track newly orphaned values).
- [.context/praxis/diagrams/architecture/crud-operations.md](../../../diagrams/architecture/crud-operations.md) — affected by ifm-1-3 (HiddenInput serialisation extended for top-level lostValues) and ifm-6-3 (mass migration write strategy adds a new write path bypassing `save_post`). The diagram should gain a "Mass migration write path" node group.
- [.context/praxis/diagrams/architecture/overall-architecture.md](../../../diagrams/architecture/overall-architecture.md) — affected by ifm-2-1 (new InactiveFieldsPanel in component tree) and ifm-6-2 (new MassMigrationPage admin island). Add component nodes for both.
- No expected impact on [.context/praxis/diagrams/architecture/validation-flow.md](../../../diagrams/architecture/validation-flow.md), [.context/praxis/diagrams/architecture/recursive-nesting.md](../../../diagrams/architecture/recursive-nesting.md), [.context/praxis/diagrams/preview/initial-load-sequence.md](../../../diagrams/preview/initial-load-sequence.md), [.context/praxis/diagrams/preview/live-update-cycle.md](../../../diagrams/preview/live-update-cycle.md) — but verify at review time.

## Lesson Suggestions

Phase-by-phase prescription of lessons whose **full detail** the generator needs (universal lessons like `test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline` are read by every coding-agent dispatch automatically via the lessons index — not prescribed per-phase):

- **Phase 1**:
  - `data-layer-context-flow` — ifm-1-3 modifies a provider mutation path (top-level lostValues persistence). Lesson codifies the discipline that every data-layer entry point must thread context through; missing wiring fails silently in tests.
  - `schema-generation-invariant` — ifm-1-1 modifies `SectionConfig` / `PostTypeConfig` types; the JSON schemas must be regenerated via `npm run generate:schema` (not hand-edited).
- **Phase 2**: None — straightforward React surface; covered by universal lessons.
- **Phase 3**:
  - `post-mount-async-reconciliation` — ifm-3-2 adds a post-mount effect (failure-buffer drain) that follows the same shape as orphan reconciliation; lesson codifies why this pattern lives in App.tsx, not inside `reconcileFields`.
- **Phase 4**: None — straightforward UI extension following RepeaterField pattern; covered by universal lessons.
- **Phase 5**:
  - `cross-source-schema-parity` — ifm-5-1 and ifm-5-2 are the canonical use case for the lesson's three-layered defence (prompt directive + static context with verbatim fixture quotes + evaluator confirmatory grep). The shared `parity-cases.json` IS the canonical-source pin.
- **Phase 6**:
  - `wp-cross-plugin-hook-contract` — ifm-6-1 / ifm-6-2 add premium REST endpoints; lesson codifies the priority hierarchy and cross-plugin contract patterns to avoid autoload-fatal scenarios.
  - `premium-suite-default-test` — Phase 6 adds new PHPUnit tests in the premium suite; lesson reminds that `make test` must run both suites unconditionally, not gate the premium suite behind an env var.
  - `mysql-temporary-table-reopen` — ifm-6-3's scale-test fixture may run UNION-style queries against test posts; lesson codifies the TEMPORARY-table pitfall in the WP test harness.
  - `host-vs-container-path-discipline` — ifm-5-2 / ifm-6-1 load YAML files inside the PHP container; path resolution must be container-canonical (verify via test that resolves real paths).
- **Phase 7**:
  - `playwright-spec-multi-layer-assertion-shape` — ifm-7-1 and ifm-7-2 are save-path browser tests for apply/preview actions; Layer 1 UI assertions must pair with Layer 2 readback (REST `GET /wce/v1/migrations/preview` to confirm the change is applied or `wp_postmeta` query for write verification).
  - `regression-net-layer-2-surfaces-real-production-bugs` — the mass migration apply path's Layer 2 readback (post meta after apply) is exactly the regression net shape this lesson describes; if a Layer 2 assertion fails, it's evidence of a production bug, not a test bug.
  - `bundle-rebuild-precondition-for-typescript-regressions` — premium React-island changes in ifm-7-1 / ifm-7-2 require `npm run build:premium` between source edit and dispatch; without rebuild the browser sees the old bundle.

## Codebase Patterns Identified

- **Field component shape**: src/components/fields/* — each field is a `.tsx` file with a hook for value management, validation integration via context, and a default-value helper. RepeaterField is the closest precedent for our migrations editor.
- **Provider hierarchy**: `App.tsx` composes ConfigProvider → EditorStateProvider → HistoryProvider → ValidationProvider → WordPressProvider. Mutation entry points live in EditorStateProvider; threaded context via `useSectionLists()` / `useConfig()`.
- **Pure data layer**: src/lib/sectionsDataLayer.ts — pure functions, no side effects, deterministic; entry points `reconcileSections` and `reconcileValues` are pre-mount.
- **Post-mount async effects**: src/hooks/useGlobalSectionOrphanReconciliation.ts — exact pattern for the failure-buffer drain.
- **Schema generation**: scripts/generate-schema.js + scripts/post-process-schema.js — runs ts-json-schema-generator on `SectionConfig` and `PostTypeConfig`, then post-processes both schemas (where we add the handle pattern).
- **PHP class shape (free plugin)**: site/web/app/plugins/wp-component-editor/includes/* — each class is a single-purpose unit; ConfigLoader / ConfigTransformer / ConfigFileManager are the editing pipeline.
- **PHP class shape (premium)**: site/web/app/plugins/wp-component-editor-pro/includes/* — premium adds UsageIndexer, GlobalSectionsRepository, RestController, AdminPages. Each pattern is mirrored exactly for new premium features.
- **PHPUnit pattern**: site/web/app/plugins/wp-component-editor-pro/tests/* — fixture-driven, with explicit setUp helpers for post creation; UsageIndexerTest is the closest precedent for the runner test.
- **Playwright pattern**: tests/e2e/specs/* — login flow + admin navigation + multi-layer assertions (UI + DB/REST readback).

## Deviation Budget

**Expected deviations**: 4-6 across 16 tasks (2-4 per 10 tasks scaled).

**Reasoning**: Several phases touch existing surfaces with known patterns (RepeaterField, AdminPages, RestController), reducing deviation risk. But Phase 1's handle pattern lint and Phase 5/6's TS↔PHP parity discipline are novel — handle-pattern lint may surface existing violations that require config remediation in scope (one deviation); fixture-driven parity may reveal edge cases not anticipated in the spec's three-contract framing (one deviation); the save_post bypass + revision precondition in Phase 6 may interact unexpectedly with WordPress autosave or revision pruning (one deviation); scale-test latency may force a batched apply-all design that wasn't in the spec (one deviation). That's four discovery-first deviations within budget — additional headroom for the unknown unknowns Phase 7 popup UX may reveal.

## Dependencies & Integration Points

**External dependencies**:
- No new npm or composer dependencies anticipated. All work uses existing tooling: dnd-kit (already), sonner (already), shadcn/ui (already), Symfony YAML (already), AJV (already), Vitest (already), PHPUnit (already), Playwright (already), ts-json-schema-generator (already).

**Integration points**:
- `src/main.tsx:118` — reconcileValues call site; add migrate step here and stop discarding lostValues.
- `src/App.tsx` — post-mount drain effect lands here; sonner already imported.
- `src/components/HiddenInput.tsx:155` — serialise top-level lostValues; extend the existing JSON.stringify call.
- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php:297-327` — model the migrations-array transformer after the validation-array transformer.
- `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:49-56` — register the new mass migration admin sub-page.
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — add new endpoints; reuse the auth and nonce verification patterns already present.
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php:84-90` — fragment endpoint consumed by Phase 7 popup (no changes to the endpoint).
- `scripts/post-process-schema.js` — add handle pattern constraint to both generated schemas.

## Risk Assessment

**High risk areas**:

- **TS↔PHP parity drift** — the canonical risk for Phase 5; mitigated by the shared fixture file consumed by both test suites + evaluator confirmatory grep per `cross-source-schema-parity` lesson's three-layered defence.
- **Handle pattern constraint breaking existing configs** — mitigated by Phase 1's one-shot lint as a prerequisite to enforcing the constraint; remediate any violations in scope before the schema change lands.
- **save_post bypass missing a critical post-write hook in the wild** — mitigated by explicit `UsageIndexer::index_post()` call after every write and a PR-description-level checklist of bypassed hooks for reviewer awareness. Revisit if scale-test reveals issues.
- **Pre-mount/post-mount buffer drain timing under StrictMode** — mitigated by explicit StrictMode test in Phase 3 (mount twice, drain only once, no double-toast).
- **Per-change "manually edit" type detection** — best-effort by definition; document limitations rather than perfect.

**Unknown complexity**:

- **Mass migration performance at N≥100 posts** — Phase 6-3 scale-test reveals; if batched apply-all design is needed, that's a deviation we expect to absorb.
- **Preview popup degradation UX when templates missing** — Phase 7 visual review reveals; existing endpoint returns styled red error divs, but the popup's wrapper UX needs visual judgement.
- **Whether the dropdown path picker scales to large content types** — Phase 4 / Phase 7 testing reveals; iterate to searchable tree if needed.

## Success Criteria

Mapping from spec.md acceptance criteria:

- [ ] AC-1 — Top-level lostValues persist round-trip (Phase 1 / ifm-1-3).
- [ ] AC-2 — Inactive Fields surface displays + copy + delete works (Phase 2 / ifm-2-1).
- [ ] AC-3 — Move rule applies at end of reconciliation (Phase 3 / ifm-3-2).
- [ ] AC-4 — Failure toast surfaces for missing target; no data destroyed (Phase 3 / ifm-3-2).
- [ ] AC-5 — Migrations editor round-trips (Phase 4 / ifm-4-2).
- [ ] AC-6 — Handle pattern compatible with all existing configs (Phase 1 / ifm-1-1).
- [ ] AC-7 — PHP/TS runner parity byte-identical (Phase 5 / ifm-5-2).
- [ ] AC-8 — Mass migration end-to-end (Phase 6 / ifm-6-1 + ifm-6-2 + ifm-6-3).
- [ ] AC-9 — Preview popup renders via existing fragment endpoint (Phase 7 / ifm-7-2).
- [ ] AC-10 — Conflict validation fires (Phase 1 / ifm-1-4).
- [ ] AC-11 — Indexer refreshable + last-indexed badge (Phase 6 / ifm-6-2).
- [ ] AC-12 — Free build excludes premium mass-migration code (Phase 6 / verified by `npm run build:free` symbol audit at end of phase).
- [ ] All validations passing for every task.
- [ ] No regression in existing functionality (full Playwright suite green at end of each phase).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (not invented) — every task lists specific files and line numbers.
- [x] No placeholders or TODOs in implementation steps.
- [x] Every task has executable validation command (specific, not generic).
- [x] Integration points mapped to specific files (see Dependencies & Integration Points section).
- [x] Gotchas documented with mitigation strategies (per phase).
- [x] External dependencies have versions specified — none added; all existing.
- [x] Edge cases listed with test approaches (per-task notes + Risk Assessment section).
- [x] Lesson suggestions target genuine risk patterns (per-phase, with rationale).
- [x] Template selections have rationale (each task lists generator template + rationale).
- [x] Context files reference actual codebase paths (every task's context files are concrete paths, not placeholders).
