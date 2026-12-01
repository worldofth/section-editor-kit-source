# ifm-7.6-2 — Section-level field migration: React reconcile coverage (top-of-page section, no tabs)

You are a generator implementing a Playwright coverage extension for the React-reconcile path of **section-level migrations on a top-of-page section** (no tabs wrapper). This is the simplest descent shape — the section sits directly under a top-level `sections` field. ifm-7.5-1 already shipped the descent walker (`migrateFieldsLevel` in `src/lib/migrations/migrateSections.ts`); the existing Playwright coverage (`tests/e2e/premium/migrations-recursive-descent.spec.ts` Test A) exercises the tabs-wrapped shape. This task closes the simpler top-of-page case.

Read the context files in this order before writing anything:

1. `generator/predecessor-output.md` — ifm-7.5-1 descent contract + integration points in main.tsx
2. `generator/coverage-target.md` — what cell of the matrix this task closes and the assertion shape
3. `generator/integration-sites.md` — files you will touch (spec, fixture)

Then re-verify each named entity at runtime before authoring. Line numbers in the briefings reflect task-creation-time state; verify by structural marker (function name, fixture-key name) per the `handoff-runtime-read` lesson (weight 5).

## What this task closes

The post-closure audit surfaced a coverage gap: section-level field migrations declared in `section.migrations` are exercised end-to-end ONLY for the tabs-wrapped shape (`page_tabs → content_tab → content → migrations-descent-section`). The simpler shape — a section instance sitting directly under a top-level `sections` field of the post-type — has no spec asserting it. ifm-7.5-1's `migrateFieldsLevel` already supports this shape (it walks all `sections`-typed fields including top-level ones); ifm-7.6-2 just pins the assertion.

This is the symmetric React-reconcile counterpart to ifm-7.6-1's mass-migration coverage. Where ifm-7.6-1 asserts the REST endpoint enumerates a content-type-scope top-level field migration, ifm-7.6-2 asserts the React reconcile applies a section-level migration when the section is at the top-of-page (NOT inside tabs).

## Concrete deliverables

1. A Playwright spec under `tests/e2e/free/` (NEW file: e.g., `migrations-section-top-of-page.spec.ts`, OR extension of `tests/e2e/free/migrations-per-page.spec.ts` if the addition is small) that:
   - Uses the `wce_e2e_test` post type fixture (already declares a top-level `sections` field named `content` containing `kitchen-sink-free` + `kitchen-sink-premium`), OR a new fixture section + post-type combo if reusing `wce_e2e_test` would create coupling with existing tests.
   - Declares a section-level migration on the chosen section (e.g., `kitchen-sink-free.yaml` or a fresh section's yaml). The migration rule shape: `{ from: <orphan_handle>, to: <existing_handle> }`. Keep it minimal — one move rule.
   - Seeds a post with `_wce_data` containing an orphaned source value at the SECTION-INSTANCE level (NOT post-type level): `{"values": {"content": [{"id": "...", "handle": "<section-handle>", "values": {"<orphan_handle>": "migrate-me"}, "lostValues": {}}]}}`. The reconcile will orphan it; `migrateFieldsLevel` then descends and applies the rule.
   - Layer 1 assertion: after page load, the section's destination field renders the migrated value (visible in the section card's editor); the orphan key does NOT appear in any InactiveFieldsPanel.
   - Layer 2 assertion: parse the `wce_data` hidden input using the wrapper-shape discriminator (`parseHiddenInputWrapper` from `tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75`); navigate to `parsed.values.content[0].values.<destination_handle>` and confirm the migrated value is present, source key absent.
   - `afterEach` cleanup deletes the seeded post.
   - Spot-check flavour: no shared state, no serial mode.

2. **NO production code changes expected.** The descent walker is proven. If your assertion surfaces a runtime bug (e.g., `migrateFieldsLevel` skips top-of-page sections because it has a tabs-only guard somewhere), fix the bug per `test-failures-never-out-of-scope` (weight 5) and keep the assertion. This would be a Phase 7.6 surprise — possible but not expected.

3. **NO fixture mutation that breaks existing specs.** `kitchen-sink-free.yaml` is consumed by `tests/e2e/free/kitchen-sink.spec.ts`; mutations there must be additive-only. `wce_e2e_test.yaml` is consumed by `tests/e2e/free/migrations-per-page.spec.ts` (top-level) and `tests/e2e/free/inactive-fields.spec.ts`. Safer choice: introduce a NEW section yaml + register a NEW post type in the mu-plugin if needed, OR extend an isolated section the existing specs don't deeply assert on. Document the choice in the handoff.

## Predecessor output

ifm-7.5-1 shipped `src/lib/migrations/migrateSections.ts` exporting `migrateFieldsLevel(values, lostValues, configFields, migrations)`. It performs discriminator-driven descent through the resolved post-type config tree (mirroring `reconcileFields`), invoking `migrateAfterReconcile` at each section-instance boundary where the section config declares `migrations: [...]`. The walker is invoked from `src/main.tsx` AFTER the existing top-level `migrateAfterReconcile` call against the post-type-level rules.

Key points:

- The walker descends into ALL `sections`-typed fields, including top-level ones (the field `content` in `wce_e2e_test.yaml` is `type: sections`).
- For each section instance, if the section's yaml declares `migrations: [...]`, the runner fires against that instance's `values` + `lostValues`.
- `sectionPath: Path` is threaded into `migrateAfterReconcile` for failure-message context (`[handle, instanceId]` shape per ifm-7.5-1 deviation #2).
- Failure surface format: `Migration failed in {handle}: {from}→{to}: {reason}` (the toast format extension from ifm-7.5-1 deviation #4).

Re-verify by reading at runtime:

- `src/lib/migrations/migrateSections.ts` — confirm `migrateFieldsLevel` signature and descent shape
- `src/main.tsx` — confirm the call sequence (top-level migrate → migrateFieldsLevel descent)
- `src/lib/migrations/runner.ts` — confirm `migrateAfterReconcile` signature with optional `sectionPath`
- `src/hooks/useMigrationFailureDrain.ts` — confirm the toast format

## Test fixture strategy

The cleanest approach is option B (new isolated section); option A (extend kitchen-sink) is acceptable if you keep the touch minimal and the section's downstream consumers absorb the addition.

**Option A — extend kitchen-sink-free**: add `migrations: [...]` to `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`. The kitchen-sink spec reads this section but does NOT typically exercise post seeding with orphan values; check `tests/e2e/free/kitchen-sink.spec.ts` at runtime to confirm. Trade-off: smaller diff, more coupling.

**Option B — new section**: create `tests/e2e/fixtures/sections/migrations-top-of-page-test.yaml` with a minimal field set and one migration rule. If `wce_e2e_test.yaml` doesn't already include it in `content.sections`, register it there (additive-only). Trade-off: more files, less coupling.

Document your choice and rationale in the handoff. Either is acceptable.

## What you must NOT do

- **Do NOT enumerate "places sections can live" or path-find-then-loop.** `migrateFieldsLevel` already handles descent driven by field-type discriminator. Your job is to author the test seed + assertion, not extend the walker.
- **Do NOT modify `tests/e2e/premium/migrations-recursive-descent.spec.ts`.** That spec covers the tabs-wrapped shape. ifm-7.6-2's deliverable is the SEPARATE top-of-page shape coverage. The two specs live independently and exercise different descent shapes.
- **Do NOT save through to a committed shipped fixture as the test target.** Spot-check discipline: seed a throwaway post per test, clean up in `afterEach`. Use `tests/e2e/free/migrations-per-page.spec.ts` as the canonical seed-and-cleanup pattern reference.
- **Do NOT extend the descent walker.** If you believe the walker has a bug for top-of-page sections, surface it as a finding and propose a fix — but verify by reading `migrateFieldsLevel` source first. The walker traverses all `sections`-typed fields uniformly; the top-of-page shape is not special-cased.

## Validations

The task's `validations` array is `[type-check, lint, test, browser, build]`. Five gates:

- `type-check`: the spec is TypeScript
- `lint`: ESLint applies
- `test`: Vitest unit tests must stay green; if the walker was extended (it should not be), the existing `migrateSections.test.ts` 9-case corpus must remain green
- `browser`: Playwright dispatch against the new spec via `--project=spot-check-free`; bundle-rebuild precondition is binding
- `build`: both free + premium bundles must succeed; lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) is the upstream constraint

NO php-test in validations — section-level reconcile is TS-only; PHP coverage for section-level + tabs is ifm-7.6-3's responsibility.

## Lessons applied

Three lessons are prescribed (from `tasks/index.yaml`):

- `playwright-spec-multi-layer-assertion-shape` (weight 4) — Layer 1 (UI render of post-migration value) AND Layer 2 (hidden-input JSON readback) BOTH unconditional. Wrapper-shape discriminator from `tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75` is the canonical Layer 2 helper.
- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — this lesson is anchor-grade because Phase 7.5 shipped the descent walker against it. For ifm-7.6-2 the lesson is "trust the walker; do not bypass it with a path-find-then-loop in your assertion logic". The Layer 2 assertion reads `parsed.values.content[0].values.<destination>` directly because the spec knows the seed shape — this is reading the result, not enumerating descent paths.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — `npm run build:free` MUST run between any `.ts`/`.tsx` source edit (none expected) and Playwright dispatch. The bundle-freshness check in the evaluator's Phase 2 pre-dispatch is binding.

## Write a process reflection

After completing all implementation work, write `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the new spec / spec extension, fixture choice + rationale (option A vs B)
2. **Files changed** — list with brief descriptions
3. **Deviations** — any departure from plan (e.g., needed to register a new post type because no isolated section was reusable)
4. **Lessons applied** — per-lesson influence on decisions
