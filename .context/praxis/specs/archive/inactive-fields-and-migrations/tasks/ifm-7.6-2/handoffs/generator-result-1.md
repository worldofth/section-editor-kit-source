# ifm-7.6-2 Generator Result — iter-1

## What was implemented

A new Playwright spec (`tests/e2e/free/migrations-section-top-of-page.spec.ts`) that pins the middle-left coverage cell: section-level field migration via React reconcile on a top-of-page section (no tabs wrapper).

The spec seeds a throwaway `wce_e2e_test` post with a `content` section instance of handle `migrations-top-of-page-test` containing the orphan key `old_title`. On editor load, `reconcileFields` moves `old_title` into the section instance's `lostValues` (not a declared field); `migrateFieldsLevel` then descends into `content[0]`, finds the section config's `migrations: [{ from: old_title, to: title_text }]` rule, and fires the runner, moving the value to `values.title_text`. Both layers are asserted unconditionally in a single test:

- **Layer 1** (UI): the "Title Text" field renders the migrated value; no InactiveFieldsPanel appears; no migration failure toast fires.
- **Layer 2** (hidden-input JSON readback): `parseHiddenInputWrapper` extracts `values`, then the spec navigates to `content[0].values.title_text` (migrated value present) and confirms `old_title` is absent from both `values` and `lostValues`.

**Fixture choice — Option B (new section yaml):**  
Created `tests/e2e/fixtures/sections/migrations-top-of-page-test.yaml` with a minimal two-field config (`title_text` + `body`) and one migration rule (`old_title → title_text`). The section handle was added to `wce_e2e_test.yaml`'s `content.sections` array (additive-only, no existing entry touched). No new post type or mu-plugin registration was required because `wce_e2e_test` is already registered with `show_in_rest: true` and `show_ui: true`, giving the spec both REST post creation and admin-screen navigation.

**Option A was rejected** because `kitchen-sink-free.yaml` is the anchor for the kitchen-sink section-authoring chain in `kitchen-sink.spec.ts`. That chain creates throwaway sections with timestamp-suffixed handles but reads `kitchen-sink-free.yaml` as its committed reference. Adding `migrations: [...]` to that file would introduce coupling with any future test that seeds `heading`, `body_text`, or `button_label` as orphan values, even though no current test does so.

**`parseHiddenInputWrapper` variant:** Used the looser form from `mass-migration-content-type-scope.spec.ts` (structural-key-presence, no `!Array.isArray(parsedObj.lostValues)` constraint). The stricter form from `migrations-recursive-descent.spec.ts` would work for this test too (we read React-reconciled state where `lostValues` is always a JS object), but the looser form is the more defensive pattern per the ifm-7.6-1 lesson and consistent with the post-closure audit's recommendation.

**Bundle rebuild:** No `src/**` files were edited. The walker (`migrateFieldsLevel`) already handles the top-of-page descent shape — no production code change was needed. The `build:free` was run as a validation gate and succeeded cleanly (hash change confirms fresh bundle).

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/fixtures/sections/migrations-top-of-page-test.yaml` — New section fixture: `label: Migrations Top-of-Page Test`, `handle: migrations-top-of-page-test`, two fields (`title_text`, `body`), one migration rule (`old_title → title_text`)
- `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — Additive: added `migrations-top-of-page-test` to the `content.sections` array; all other entries and the post-type-level `migrations:` rules unchanged
- `/data/projects/wp-component-editor/tests/e2e/free/migrations-section-top-of-page.spec.ts` — New Playwright spec: single test (`IFM-TP1`) with Layer 1 + Layer 2 assertions; seed-and-cleanup via `seedTestPost` + REST `DELETE` in `finally`; `DOCKER_CLI_CONTAINER_FREE` from shared `docker-config.ts`; `parseHiddenInputWrapper` inline-copy (loose form per ifm-7.6-1 lesson)

## Deviations

None. The task recommended Option B (new section yaml) and a new spec file in `tests/e2e/free/`. Both recommendations were followed. No production code changes were required, confirming the "NO production code changes expected" assertion in the task brief. The `wce_e2e_test` post type was reused without creating a new post type — this is within the brief's stated allowance ("register a new post type if needed"), and the reuse was justified because `wce_e2e_test` already provides the correct topology (top-level `sections` field `content`).

## Coordination notes

The `wce_e2e_test.yaml` mutation (one additive entry in `content.sections`) is consumed by:

- `tests/e2e/free/migrations-per-page.spec.ts` — seeds posts but does not assert `content` sections; unaffected.
- `tests/e2e/free/inactive-fields.spec.ts` — seeds posts with explicit section instances under `content` using `kitchen-sink-free` handle; unaffected (handle is different; section-instance assertions are handle-scoped).
- `tests/e2e/free/kitchen-sink.spec.ts` Chain 4.3 — creates posts against `wce_e2e_test` and reads reconciled `content` sections; the new `migrations-top-of-page-test` section will appear in the config's `sections` catalogue but only fires if a section instance with that handle is seeded. Chain 4.3 seeds `kitchen-sink-free` instances only; no new migrations fire.

No sibling task deliverables were touched. ifm-7.6-3 uses a different fixture (tabs-wrapped shape) and a different spec; no cross-task conflicts.

## Lessons applied

**`playwright-spec-multi-layer-assertion-shape` (weight 4):** Both layers are present and unconditional. Layer 1 asserts UI render (field value visible, no InactiveFieldsPanel, no failure toast). Layer 2 asserts the hidden-input JSON at `content[0].values.title_text` (present), `content[0].values.old_title` (absent), and `content[0].lostValues.old_title` (absent). Neither layer is gated on a conditional; both fire on every test run.

**`section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5):** Applied as "trust the walker; do not bypass it in assertion logic." The Layer 2 assertion reads `parsed.values.content[0].values.title_text` directly — it knows the seed shape and navigates the result deterministically. There is no path-find-then-loop in the assertion; the spec asserts the result of the walker's execution, not the walker's internals.

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5):** No `src/**` files were edited, so no functional bundle rebuild was required before Playwright dispatch. `npm run build:free` was run as a validation gate to confirm the build stays green; the bundle hash change confirms the run was fresh. Recorded in the spec's header comment per the lesson's documentation requirement.
