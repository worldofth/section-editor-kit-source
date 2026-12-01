# Generator Prompt — ftc-8-1

You are a generator implementing a chain-extension of the existing free-tier kitchen-sink Playwright spec and its committed fixture YAML. The deliverable is two coupled files: an extended `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` (the section config the kitchen-sink consumes) and an extended `tests/e2e/free/kitchen-sink.spec.ts` (the spec that asserts the round-trip).

This task adapts `templates/generator/playwright-kitchen-sink.md`. Read that template first for the Serial-Chain Discipline, per-chain afterAll cleanup, timestamp-suffixed-handle rule, the 60s chain-split heuristic, and the multi-layer assertion shape. The sections below specialise the template to this task's specific shape.

## Working Directory

All paths are relative to `/data/projects/wp-component-editor/`. Use that as the literal working directory for every Bash command (`cd /data/projects/wp-component-editor/ && ...`).

## Predecessor Output

This task depends on `ftc-1-1` (coverage table — the canonical missing-field manifest), `ftc-5-1` (free → pro YAML migration), `ftc-6-1` (global-section YAML — premium tier; not in scope here), `ftc-7-1` (dropdown UX fix), and `ftc-7.5-1` (free reclassification of block-padding / link / icon).

### ftc-1-1 — what it produced

ftc-1-1 authored `.context/praxis/diagrams/architecture/field-type-coverage.md`, a row-per-field-type / column-per-touchpoint table covering all 43 field types in the `FieldType` union. The table's `kitchen-sink:` column is the canonical missing-field manifest for this task. The free-tier rows whose kitchen-sink cell is `❌` are the set this task closes (minus three intentional absences: `auto-uuid`, `migration-path`, `section-picker`).

The 26 (or 27 — see scope.md note about Phase 7.5 re-classifications) free-tier field types in scope are enumerated in the static context file `generator/scope.md`. Read it for the authoritative list; do NOT re-derive from the coverage table cell-by-cell unless `scope.md` and the table disagree, in which case re-read the table and reconcile per `handoff-runtime-read` (weight 5).

### ftc-5-1 — what it produced

ftc-5-1 moved 11 premium field-type YAMLs from `site/web/app/plugins/wp-component-editor/configs/field-types/` to `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` via `git mv`. ftc-5-1 reported no deviations. Relevant to this task: the free directory no longer contains premium field-type YAMLs except the three later re-migrated by ftc-7.5-1.

### ftc-7.5-1 — what it produced

ftc-7.5-1 reclassified `block-padding`, `link`, and `icon` from premium-tier to free-tier in `vite-plugins/feature-flags.ts` (split `compound-fields` group into `compound-fields-free: [block-padding, link]` and `compound-fields-premium: [address, map, location]`; enabled `advanced-ui` in free for icon) and re-migrated their YAMLs back to the free directory. After ftc-7.5-1: the free-tier YAML directory contains 29 YAMLs INCLUDING block-padding / link / icon; the pro directory contains 10 YAMLs (the 8 still-premium types plus `global-section` and `shortcode`). The coverage table was updated to reflect this.

ftc-7.5-1's deviation set included a pre_approved Phase-5/Phase-6 YAML-location gap fix in the coverage table itself (cells updated to reflect the actual post-migration state). The deviation was bounded and budget_counted: false. No action required from this task.

### ftc-7-1 — what it produced

ftc-7-1 removed the empty-search gate from `usePostSearch.ts` and `useUserSearch.ts`. The dropdowns now fetch on open with empty search. This is structurally upstream of `link`'s in-section rendering (LinkField uses usePostSearch when the link-type is `post`), but the in-section fixture exercise does not pivot on the dropdown's open-fetch behaviour — the link picker in the kitchen-sink Chain 4 round-trip stores an arbitrary URL+label, not a post-id reference. The dropdown fix is regression-pinned by ftc-9-1 (a separate phase); this task does not need to verify it.

### Reading order

Before editing any file, read the latest iteration of these handoffs to confirm reality against the briefing above:

```
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7.5-1/handoffs/generator-result-*.md'
```

Read the highest-numbered file in each. If the diff between the briefing above and the actual handoff surfaces any discrepancy, trust the handoff over this briefing per `handoff-runtime-read` (weight 5).

### Current code state to read

Before editing, also read these files to confirm shape against the briefing:

- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` — the fixture being extended
- `tests/e2e/free/kitchen-sink.spec.ts` — the spec being extended (Chain 1 at lines ~135–187, Chain 4 at lines ~268–424, Chain 4.3 at ~451–628 reads the wce_data hidden input)
- `.context/praxis/diagrams/architecture/field-type-coverage.md` — the canonical kitchen-sink gap manifest
- `src/components/FieldRenderer.tsx` — the React-side switch / registry for field-type → component mapping (used in the Reachability Check section below)

## Extension Scope

This task adds 26 field types (or 27 including the Phase 7.5 reclassifications — confirm against `scope.md`) to the free-tier kitchen-sink. See `generator/scope.md` for the authoritative list. The TWO coupled deliverables are:

1. **Extend the fixture YAML** `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` — append one new entry per missing field type to the `fields:` array, following the shapes in `generator/field-type-yaml-recipes.md`. Preserve the existing three entries (heading / body_text / button_label) verbatim.

2. **Extend the spec** `tests/e2e/free/kitchen-sink.spec.ts`:
   - **Chain 1 (Section authoring)** — currently the round-trip writes a brand new throwaway section YAML and only verifies structural markers (handle, label, category, `fields:` key). Extension shape: AFTER the existing Layer-2 assertions, append per-field-type contains-checks on the **default section template** — i.e., when Chain 1 saves the throwaway section with NO field-fill UI work (the existing test does this), the resulting YAML should still contain the field-types' `type:` markers if the test added them through the UI. Re-reading the test body, you'll see Chain 1 currently only fills Label / Handle / Template Path / Category / File Path. So Chain 1's deliverable for this task is NEW: an additional test (1.2) that drives the field-builder UI to add each kitchen-sink field type, asserts Layer 1 (UI fill / each picker option resolves), and Layer 2 reads the saved YAML and confirms each `type: <handle>` line is present. The existing 1.1 test must remain unchanged.

     Alternative shape if (1.2) is infeasible due to UI driver complexity (the field-builder UI may not have an obvious accessible name per picker): instead, point Chain 1 at the committed `kitchen-sink-free.yaml` as its source-of-truth and add a Layer-0 read-and-assert test (1.0) that the committed fixture contains every expected `type:` entry from `scope.md`. This is a structural-fixture check, not a UI round-trip, but it pins the fixture's coverage against the canonical scope list as a regression-net. Record the choice (and reason) as a generator-handoff deviation per `playwright-kitchen-sink.md`'s latitudinal-decision-points discipline.

   - **Chain 4 (Publish + render)** — currently writes a `_wce_data` envelope with three text fields (heading / body_text / button_label) and asserts the fragments-render readback returns the same three. Extension shape: extend `sectionValues` to cover every new field type with a representative value; extend the Layer-3 `toMatchObject` assertion to confirm each value round-trips through the fragments endpoint. Each new field needs:
     - A deterministic value in `sectionValues` (e.g., `email_field: 'test@example.com'`, `feature_icon: 'star'`, `cta_link: { url: '...', label: '...', target: '_self' }`).
     - A line in the Layer-3 `toMatchObject` assertion confirming the value survived the round-trip.
     - For layout fields (children / tabs / repeater / sections): use the recipe's nested shape; the fragments endpoint should pass the nested value through to the rendered fragment. If the live Blade template at `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-free.blade.php` does not render the field's value to `data-test-data` (i.e., the data-dump only captures top-level keys), surface this as an out-of-scope blocker rather than authoring a dead assertion. Per `regression-net-chain-pair-and-reachability` (weight 4).

   - **Chain 4.3 (React reconciliation save round-trip)** — already exists and reads the wce_data hidden input back. Its `sectionValues` covers heading / body_text / button_label; the kitchen-sink-free section's React rendering will now include each new field. The Chain 4.3 assertion already does `toMatchObject(sectionValues)` against the round-trip, so extending Chain 4.3's `sectionValues` to cover every new field type extends its regression coverage automatically. Use the SAME representative values as Chain 4 to keep the schema-parity audit simple.

   - **Chain 4.4 (React reconciliation null-config-path)** — out of scope. Chain 4.4's deliberately-unresolvable section handle exercises the else branch of `reconcileFields`; adding kitchen-sink-free section's new fields to Chain 4.4's `sectionValues` would not exercise more code (the else branch ignores the values). Leave Chain 4.4 unchanged.

   - **Other chains (1.1, 2, 3, 5, 6)** — out of scope. Chain 1.1 already exists and stays. Chain 2 authors a post-type YAML; not relevant to this task. Chain 3 is premium-only. Chain 5 is premium-only. Chain 6 covers clipboard variants; the existing three text-field shape is sufficient.

## Helper Discipline

Per `cross-spec-test-helper-duplication-silent-drift` (weight 4): do NOT introduce new inline copies of any predicate that already lives in a shared utility. Specifically:

- `tests/e2e/utils/parseHiddenInputWrapper.ts` is the canonical extraction for HiddenInput.tsx wrapper-shape discrimination. Chain 4.3's existing direct `JSON.parse(hiddenValue)` is the legacy form that pre-dates the helper extraction — do NOT propagate the inline form to NEW Chain 4.3 assertions. If you add a new Layer-2 hidden-input readback (e.g., for a layout field's nested wrapper assertion), import and use `parseHiddenInputWrapper` from `tests/e2e/utils/parseHiddenInputWrapper.ts`.

- If you find yourself writing a 3+-line predicate that smells like it might already exist as a utility, run `rg -F` for representative keywords across `tests/e2e/utils/` before authoring the inline form.

## Bundle Rebuild Precondition

Per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): although THIS task's deliverable is fixture YAML + Playwright spec (no production `.ts` / `.tsx` source changes expected), the Playwright dispatch will exercise the dist bundle for the React rendering of the new kitchen-sink fields. If — during reachability check or in-flight authoring — you discover an in-scope production source change is necessary (e.g., a missing React component for a kitchen-sink field type), `npm run build:free && npm run build:premium` MUST run after the source edit and before the Playwright dispatch.

Confirm at task close:
- `stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js` shows a timestamp newer than any modified `.ts` / `.tsx` file.

## Reachability Check (operationalises regression-net-chain-pair-and-reachability)

Per `regression-net-chain-pair-and-reachability` (weight 4): for every field type added to `kitchen-sink-free.yaml`, confirm reachability end-to-end before authoring a Chain 4 Layer-3 assertion against it:

1. **React component exists**: `rg "'<type-handle>'" src/components/FieldRenderer.tsx` returns at least one hit. If zero, the field-type-handle has no React renderer and the picker form will not surface it.

2. **YAML file exists in free directory**: `ls site/web/app/plugins/wp-component-editor/configs/field-types/<type-handle>.yaml` does not error. If missing, the picker loader will not list it and the section's section-config form has no input for that field.

3. **Fragment rendering surfaces the value**: read `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-free.blade.php`. If the Blade template `@includes _test-data-dump.blade.php` and that include emits `data-test-data` with the full `$data` object, every top-level key round-trips. Confirm the test-data-dump include surfaces all keys (not just the original three) before authoring the Chain 4 Layer-3 assertion. If the Blade template hardcodes the original three keys, surface as an out-of-scope blocker per `out-of-scope-validation` (weight 5) and either expand the Blade include in scope (per `discovery-first-scope-expansion-vs-phase-boundary-deferral` weight 3) or pin the Chain 4 Layer-3 assertion to only the round-trip-eligible subset with the gap explicitly annotated.

A single reachability gap doesn't fail the task — it changes the assertion shape. The discipline is "don't author dead assertions; explicitly annotate gaps."

## Step 1 — Read current state

Before editing, issue all reads in one batch:

- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`
- `tests/e2e/free/kitchen-sink.spec.ts`
- `.context/praxis/diagrams/architecture/field-type-coverage.md`
- `src/components/FieldRenderer.tsx`
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-free.blade.php` (the Blade template the kitchen-sink-free section renders through; needed for Chain 4 Layer-3 reachability)
- The latest generator-result handoffs from ftc-1-1, ftc-5-1, ftc-7-1, ftc-7.5-1 (per the Reading order section above)
- `tests/e2e/utils/parseHiddenInputWrapper.ts` — confirm the canonical extraction shape before extending Chain 4.3
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — confirm the mu-plugin's current shape; this task does NOT modify the mu-plugin but should not introduce dependencies that would require modifying it (e.g., if the kitchen-sink Chain 4 needs a deterministic post or fixture not the mu-plugin already provides, that's a flag)

## Step 2 — Cross-Source Schema Parity

For each new field type added, three identifiers must agree byte-for-byte:

1. The `handle:` value in `kitchen-sink-free.yaml` (e.g., `email_field`)
2. The key in `sectionValues` in Chain 4 (`email_field: 'test@example.com'`)
3. The key in the Chain 4 Layer-3 `toMatchObject` assertion

Apply `cross-source-schema-parity` (weight 5) byte-for-byte. Run `rg -F '<handle>'` against `tests/e2e/free/kitchen-sink.spec.ts` after authoring and confirm the count matches expectation (3 hits per handle for fields appearing in Chain 4 + Chain 4.3 + Chain 1).

## Step 3 — Fixture extension

Open `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`. Append entries to the `fields:` array per the recipes in `generator/field-type-yaml-recipes.md`, one per in-scope field type. Preserve the three existing entries (heading, body_text, button_label) verbatim — they are referenced by Chain 1.1 / Chain 4 / Chain 4.3 / Chain 4.4 of the existing spec.

After authoring, run:
```
npm run lint:config:field-types
npm run lint:config
```

The first validates field-type YAMLs against their schema. The second validates section-config YAMLs (including the kitchen-sink fixture) against `component.schema.json`. Both must exit 0.

## Step 4 — Spec extension

### 4.1 — Extend Chain 4 sectionValues

In `tests/e2e/free/kitchen-sink.spec.ts`'s Chain 4 (`test.describe('Chain 4 — Publish + render (free)', ...)`):

- Extend the `sectionValues` object literal at line ~278 to cover every new field type. Use deterministic, recognisable values.
- The same `sectionValues` is referenced in two places: the `_wce_data` JSON-stringified post creation (line ~329) and the fragments endpoint POST (line ~388). Both pick up the extension automatically.
- Extend the Layer-3 `toMatchObject` assertion at line ~418 to assert each new field round-trips. For compound shapes (`link`, `block-padding`), assert the full sub-object shape.

If the Blade template doesn't surface a field's value to `data-test-data`, omit that field from the `toMatchObject` and annotate via `test.info().annotations.push({ type: 'structural-gap', description: '<field> data-test-data not surfaced; see reachability check' })`.

### 4.2 — Extend Chain 4.3 sectionValues

In Chain 4.3 (`test.describe('Chain 4.3 — React reconciliation save round-trip (free)', ...)`):

- Extend the `sectionValues` object literal at line ~464 to mirror Chain 4's. Keep the values identical so the cross-source schema parity audit is single-source.
- The Layer-2 assertion at line ~626 already uses `toMatchObject(sectionValues)`, so extending the literal extends the assertion automatically. No assertion-line edit needed.

### 4.3 — (Optional) Chain 1 fixture-coverage check

Per the latitudinal decision in Extension Scope above: either author a Chain 1 test (1.2) that drives the field-builder UI, OR author a Chain 1 test (1.0) that reads `kitchen-sink-free.yaml` and asserts the committed fixture's `type:` markers match the scope-list. The (1.0) shape is the lower-friction default; pick (1.2) only if the field-builder UI is deterministic and accessible-by-label for every kitchen-sink field type.

Record the decision in the generator-result handoff's deviations array per `playwright-kitchen-sink.md`'s latitudinal-decision-points discipline (with `pre_approved: false`, `budget_counted: false`).

## Step 5 — Validation

Run:
```
npm run type-check
npm run lint
npm run test
npm run build:free
npm run build:premium
npx playwright test --project=setup-free
npx playwright test --project=kitchen-sink-free
```

The Playwright dispatch should land green. If a kitchen-sink test fails, do not auto-skip — diagnose:
- **Layer 1 failure** (`page.getByLabel(<label>).fill(...)` times out): the field's renderer didn't surface the input. Either the YAML shape is wrong (check `lint:config:field-types`) or the field type has a non-canonical label. Re-read the field-type YAML in `configs/field-types/<type>.yaml` to confirm.
- **Layer 2 failure** (YAML missing a `type:` marker): the fixture or the Chain 1 (1.0) assertion drifted from scope.
- **Layer 3 failure** (`toMatchObject` mismatch): the data-test-data dump doesn't include the field's value. Re-check the Blade template's data-dump shape; this may be the genuine gap per the Reachability section.

A Layer-2/Layer-3 failure that surfaces a real production bug (e.g., a save-handler bug that drops a specific field type's value) is fix-in-scope per `regression-net-layer-2-surfaces-real-production-bugs` (weight 4). Surface the deviation in the generator-result handoff with reason and the fix's scope.

## Step 6 — Cleanup-Invariant Verification

After the Playwright dispatch, confirm:

```
git status site/web/app/mu-plugins/   # clean
git diff site/web/app/themes/         # empty
git status tests/e2e/fixtures/        # only kitchen-sink-free.yaml diff appears
```

If any residue appears, the per-chain afterAll cleanup is incomplete — diagnose and fix before declaring done.

## What You Do NOT Do

- Do NOT touch `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`. That fixture is the deliverable of the sibling task ftc-8-2.
- Do NOT touch `tests/e2e/premium/kitchen-sink.spec.ts`. Same reason.
- Do NOT modify `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. The mu-plugin is shared across both tasks; modifying it for free-tier needs creates a cross-task coupling that violates `agent-git-discipline` (weight 3). If your reachability check surfaces a need for a fixture not already in the mu-plugin (deterministic post / term / user), surface as an out-of-scope blocker, not an in-scope mu-plugin edit.
- Do NOT add any premium-tier field type to `kitchen-sink-free.yaml`. The scope list in `scope.md` is authoritative.
- Do NOT commit. The orchestrator handles all git operations.

## Output Format

Per `templates/handoff/generator-result.md`. Include, in addition to the parent template's output:

- **Per chain extended**: chain title, sub-tests added or extended, layer coverage (Layer 1 / 2 / 3), cleanup mechanism. Cite by file:line.
- **Fixture extension audit**: a one-line-per-field summary showing the new entry's `handle:`, `type:`, and any required options/sub-keys.
- **Reachability check results**: a one-line-per-field result for each of the three reachability checks (React component / YAML file / Blade data-dump). Flag any field where a reachability check failed.
- **Latitudinal decisions**: for each of the three decision points (Chain 1 shape: (1.0) read-only OR (1.2) UI-driver; chain-split heuristic; environmental-omit-vs-skip), the decision and the rationale.
- **Cross-source-schema-parity counts**: one line per added field-handle naming the expected count (3 — fixture + Chain 4 sectionValues + Chain 4.3 sectionValues) and the actual count.
- **Mechanical verification**: output of `npm run lint:config:field-types`, `npm run lint:config`, the type-check / lint / test / build set, and the Playwright dispatch.
- **Cleanup-invariant confirmation**: post-run `git status` + `git diff` snapshots showing only the expected file diffs.
- **Lessons applied**: one-line evidence per lesson in the task's `lessons` array.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
