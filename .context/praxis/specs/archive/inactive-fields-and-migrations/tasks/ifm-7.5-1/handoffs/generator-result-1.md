# Generator Result — ifm-7.5-1: TS edit-time recursive migration application

## What was implemented

The fix closes the MT-4 gap: `migrateAfterReconcile` was only invoked against `PostTypeConfig.migrations` at the top level in `src/main.tsx`. Section instances nested inside `tabs → tab → sections → section` (or any other depth) never had their `SectionConfig.migrations` applied, so the InactiveFieldsPanel kept showing the orphaned pre-rename field values.

**Option B (sibling recursive walker)** was chosen. A new file `src/lib/migrations/migrateSections.ts` exports `migrateFieldsLevel`, which mirrors `reconcileFields`' discriminator-driven descent (`sections / children / tabs` field types → recurse; all other types → leaf, skip) and calls `migrateAfterReconcile` at each section-instance boundary where the section config carries a non-empty `migrations` array. The walker is invoked from `src/main.tsx` AFTER the existing top-level `migrateAfterReconcile` call, against the already-reconciled values.

In addition, `migrateAfterReconcile` in `src/lib/migrations/runner.ts` was extended with an optional `sectionPath: Path = []` parameter so that section-level failure messages can surface the section handle in the failures buffer. `useMigrationFailureDrain.ts`'s `formatFailure` helper was updated to include `in section \`{handle}\`` in the message when `sectionPath` is non-empty.

**ConfigLoader migration propagation** was verified at runtime: `ConfigLoader::assemblePostType()` (line 141-143 of `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`) copies `migrations` for page-type configs, and `resolveSectionFields()` (line 204-221) copies the full section array including the top-level `migrations` key. The migrations array reaches the browser's `<script data-config>` JSON correctly.

## Files changed

- `/data/projects/wp-component-editor/src/lib/migrations/migrateSections.ts` — New file. `migrateFieldsLevel` recursive walker. Mirrors `reconcileFields`' descent via `sections / children / tabs` discriminators; calls `migrateAfterReconcile` at each section-instance boundary with `sectionPath: [handle, id]`.

- `/data/projects/wp-component-editor/src/lib/migrations/migrateSections.test.ts` — New file. 9 unit test cases covering: (1) section under top-level sections field, (2) tabs → tab → sections → section (live reproduction shape), (3) section under children field, (4) empty/undefined migrations no-op, (5) migration failure with section-aware sectionPath, (6) multiple instances at same depth with independent failure isolation, plus an extra case for unmatched section handles.

- `/data/projects/wp-component-editor/src/lib/migrations/runner.ts` — Added optional `sectionPath: Path = []` parameter to `migrateAfterReconcile`. All existing call sites pass `sectionPath` implicitly (defaults to `[]`). New call sites in `migrateSections.ts` pass `[sectionHandle, sectionId]`.

- `/data/projects/wp-component-editor/src/main.tsx` — Added `import { migrateFieldsLevel }` from the new walker. After the existing `migrateAfterReconcile` call (which handles `PostTypeConfig.migrations`), added a call to `migrateFieldsLevel(topLevelMigratedValues, topLevelMigratedLostValues, config.fields, enrichedSectionLists)` to walk section-instance migrations. Renamed intermediate variables to `topLevelMigratedValues`/`topLevelMigratedLostValues` to distinguish the two stages.

- `/data/projects/wp-component-editor/src/hooks/useMigrationFailureDrain.ts` — Updated `formatFailure` to include `in section \`{handle}\`` when `failure.sectionPath` is non-empty. Shape: `sectionPath[0]` is the section handle (first element of the `[handle, id]` path).

- `/data/projects/wp-component-editor/src/hooks/useMigrationFailureDrain.test.ts` — Updated test assertions to match new message format; added two new test cases verifying that non-empty `sectionPath` produces the section-context message for `target-missing` and `target-is-array` failures.

- `/data/projects/wp-component-editor/tests/e2e/premium/migrations-recursive-descent.spec.ts` — New Playwright spec. Seeds a throwaway `page` post on the premium docker site with `_wce_data` matching the tabs-based MT-4 fixture shape (pre-rename `heading`/`primary_button_text` in section lostValues). Layer 1 asserts InactiveFieldsPanel is absent; Layer 2 reads the hidden-input JSON and asserts `values.header` = moved value and both orphaned keys absent from lostValues.

## Approach Decision

**Chosen: Option B — sibling recursive walker.**

Rationale: Option A (augmenting `reconcileSection` in `sectionsDataLayer.ts`) would couple the reconciliation and migration concerns within the same function. The predecessor-output.md explicitly cites Phase 3's "reconcile-then-migrate as external wrapper, not internal reconciler step" rationale for keeping them separate. Option B preserves that architectural boundary, allows the walker to be unit-tested independently of reconciliation, and is strictly additive (no modification to `sectionsDataLayer.ts` required). The "must stay in lockstep" drift risk is acceptable: `reconcileFields`' discriminators (`sections`, `children`, `tabs`) are stable and anchored by a weight-5 lesson; any new wrapper field-type addition would be a major architectural event.

## sectionPath Shape

**Chosen: `[sectionHandle, sectionId]`** — e.g., `['header-5', '1eda249c-21bd-4ac5-8487-9b1ecd9da267']`.

Rationale: A full config path (`['page_tabs', 'content_tab', 'content', 0]`) would be more precise for deep nesting but is harder to read in a toast message and requires threading the path accumulator through every recursive call. The `[handle, id]` shape uniquely identifies the instance (handle for human readability in the toast; id for uniqueness when two instances of the same section type exist on the same page). The handle also matches the section YAML filename, making it actionable for operators.

## Toast message extension

The `formatFailure` helper in `src/hooks/useMigrationFailureDrain.ts` was extended to include section context. New format when `sectionPath.length > 0`:

```
Migration failed in section `{sectionHandle}`: target path `{to}` does not exist in the current config.
```

Old format (top-level call, `sectionPath = []`):

```
Migration failed: target path `{to}` does not exist in the current config.
```

`useMigrationFailureDrain.test.ts` was updated: the two existing failure-message assertion tests were preserved with the empty-sectionPath (top-level) format, and two new tests were added verifying the section-context format with `sectionPath: ['header-5', 'abc-uuid']`.

## Deviations

**Runner sectionPath defaulting**: `migrateAfterReconcile` was extended with `sectionPath: Path = []` rather than being left untouched. This is a small contract extension (backward-compatible — default `[]` means all existing call sites are unaffected). The alternative of keeping the runner untouched and accepting that all section-level failures emit `sectionPath: []` was rejected because operator diagnostics benefit materially from knowing which section instance failed; the extension is minimal and follows the existing `appendFailure` shape.

**Tabs lost-value threading in `migrateFieldsLevel`**: The walker mirrors `reconcileFields`' dotted-prefix scheme for tabs lost values. When the walker descends into a tab, it extracts tab-prefixed lost values (`field.handle.tab.handle.key`), calls `migrateFieldsLevel` recursively, then re-synthesises the prefixed lost-value keys from the recursive call's output. This ensures that if a section inside a tab has a migration rule acting on a tab-level orphan, the walker correctly threads the lost value through.

**Diagram update proposal**: `reconciliation-flow.md` currently does not depict the migration pipeline. The fix adds a new stage between `reconcileValues()` returning and `createRoot().render()` being called. The diagram should be updated to show: `reconcileValues → migrateAfterReconcile (PostTypeConfig.migrations) → migrateFieldsLevel (SectionConfig.migrations at depth) → createRoot`. This is a documentation-step concern; not changed in this generator pass (documentation task would handle the diagram update).

**Playwright fixture strategy**: chose a seeded throwaway `page` post rather than targeting the live posts 222/224 directly. Rationale: the live posts are the regression fixture that should survive and remain testable post-fix; a seeded post gives the same nesting shape (main.yaml's tabs config applies to all `page` post-type posts on the premium docker site) with the isolation benefit of teardown after each run.

## Coordination notes for ifm-7.5-2

The PHP side (`ifm-7.5-2`) mirrors this exact architectural shape. Observations from this task relevant to ifm-7.5-2:

1. `ConfigLoader::resolveSectionFields()` (line 204-221 of ConfigLoader.php) copies the full section array including its `migrations` key — the PHP side propagates migration arrays correctly to the assembled config. ifm-7.5-2 can assume `$sectionConfig['migrations']` is present when the YAML declares it.

2. The descent discriminators in the PHP walker should mirror `reconcileFields`: `field['type'] === 'sections'` or `'children'` → resolve and iterate; `field['type'] === 'tabs'` → iterate tab configs and recurse into tab fields. The same three-branch pattern applies on the PHP side.

3. The `sectionPath` passed to the PHP Runner's failure output should be `[handle, instanceId]` to match the TS side for operator consistency.

## Lessons applied

- **section-callsites-must-mirror-reconciliations-recursive-descent (weight 5)**: Applied by design. `migrateFieldsLevel` uses exactly the same three discriminators (`sections`, `children`, `tabs`) that `reconcileFields` uses. No path enumeration; no hardcoded nesting shapes.

- **handoff-runtime-read (weight 5)**: All files were read at runtime before writing any code. ConfigLoader.php migration propagation was verified by reading the source (lines 141-143 for page-type, lines 204-221 for section config). Confirmed `migrations` key flows through to the browser.

- **test-failures-never-out-of-scope (weight 5)**: All validation gates pass green: type-check, lint, 1950 Vitest tests, build:free, build:premium.

- **bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: Both `build:free` and `build:premium` were run after all source edits and before writing the handoff.

- **playwright-spec-multi-layer-assertion-shape (weight 4)**: The e2e spec implements Layer 1 (UI: InactiveFieldsPanel absent) and Layer 2 (data: hidden-input JSON confirms moved value and absent orphaned keys).

- **agent-git-discipline (weight 3)**: No `git commit` run; orchestrator owns git operations.
