# ifm-7.6-3 — Content-type field inside a tab: both runners

You are a generator authoring cross-runner test coverage for a cell that has NO prior end-to-end assertion: **a content-type-level field migration whose path traverses into a tab branch.** Per the spec's FR-5 path-traversal contract, both the TS runner and the PHP runner support dotted paths into tabs (`{from: "tabs.seo.meta_desc", to: "tabs.seo.description"}`). The contract is stated; the end-to-end exercise is missing.

This is the canonical Phase 7.6 coverage gap — the one the post-closure audit flagged as **may surface an architectural finding**. Verify the contract holds at runtime before assuming success. If it does not, the fix is in scope per `test-failures-never-out-of-scope` (weight 5) AND the failing assertion stays.

Read the context files in this order:

1. `generator/predecessor-output.md` — both runner contracts + FR-5 traversal
2. `generator/coverage-target.md` — what cell this task closes and why it's architecturally significant
3. `generator/architectural-question.md` — the open question and the verification discipline
4. `generator/integration-sites.md` — files this task touches

Re-verify each named entity at runtime per the `handoff-runtime-read` lesson (weight 5).

## What this task closes

The post-closure audit flagged the **content-type field inside a tab** as the canonical asymmetric gap. Both runners' parity contract (`tests/fixtures/migrations/parity-cases.json`) is biased toward simple shapes (flat field renames, source-in-lostValues, source-in-values, delete rules). The 16 existing cases do NOT include a single rule where `from` or `to` carries a dotted path into a tabs branch. The FR-5 spec section claims the contract works; no test pins it.

If the TS and PHP runners diverge on dotted-path-into-tabs semantics, that's a **cross-source parity violation** — high severity. If both runners handle it but no spec exercises the end-to-end pipeline against a real fixture, that's a coverage gap. Either way, ifm-7.6-3 closes it.

## Concrete deliverables

1. **Parity fixture extension**: add at least two new cases to `tests/fixtures/migrations/parity-cases.json`:
   - One case: move rule with dotted path source AND destination both inside tabs (e.g., `{from: "tabs.seo.meta_desc", to: "tabs.seo.description"}` with `values.tabs.seo` containing `meta_desc: "x"`).
   - One case: move rule with dotted path source in tabs, destination at top-level (or vice versa) — to exercise the asymmetric case.
   - Both cases must define `fieldConfigs` reflecting the tabs shape (`{type: "tabs", handle: "tabs", fields: [{type: "tab", handle: "seo", fields: [...]}]}`).
   - **Remember the byte-identical copy obligation**: the canonical fixture is at `tests/fixtures/migrations/parity-cases.json`; the PHP runner reads it from the bind mount at `/var/www/tests-fixtures/migrations/parity-cases.json`. Confirm both paths land identical bytes after your edit (the bind mount is automatic but verify by docker exec).

2. **Vitest assertion**: `src/lib/migrations/runner.test.ts` already consumes the fixture via `_meta.ts_consumer`. Confirm the new cases are picked up — if they are not (e.g., the fixture consumer enumerates by index), extend the test loop. Run `npm run test --` and verify both new cases pass.

3. **PHPUnit assertion**: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` already consumes the fixture via `@dataProvider`. Confirm the new cases are picked up. Run `make test` and verify both new cases pass.

4. **Playwright spec**: end-to-end coverage of at least one tabs-dotted-path migration via:
   - Free side: React-reconcile against a post seeded with `_wce_data` containing the tabs-shaped lostValues; assert Layer 1 (UI shows post-migration value) + Layer 2 (hidden-input JSON shows migrated path)
   - Premium side: mass-migration REST against a post-type-scoped query that includes the tabs-dotted rule; assert Layer 1 (REST response carries the PendingChange with the dotted path) + Layer 2 (post-meta or response-envelope readback shows the migrated path)

   You may split this into two specs OR consolidate into one. If splitting, place under `tests/e2e/free/` and `tests/e2e/premium/`. If consolidating, premium location is preferred (it exercises both runners through the mass-migration pipeline, though the React-reconcile assertion would still need to happen against the live free site or a free fixture). Document choice + rationale.

5. **Production fix if architectural gap surfaces**: if either runner fails on the new case, fix the runtime code. The fix must:
   - Close the cross-source parity hole (TS and PHP byte-identical)
   - Preserve the FR-5 dotted-path traversal contract verbatim (do not narrow it; do not widen it beyond stated semantics)
   - Be accompanied by the original failing assertion turned green
   - Be documented in the deviation entry with rationale and impact assessment

## Predecessor output

ifm-3-1 / ifm-3-2 shipped the TS runner. ifm-5-2 shipped the PHP runner with byte-identical output, pinned by 16 fixture cases. ifm-7.5-1 / ifm-7.5-2 shipped the section-level descent walkers (TS + PHP) but did NOT touch the runner itself or the post-type-level dotted-path contract. The FR-5 contract is from the original spec (pre-ifm-3-1) and is exercised by 1+ unit test in `runner.test.ts` (per ifm-3-1 deviation #1, "intermediate numeric-path unit test coverage — latent generality in removeSectionLostValueWithPatches" — that's a different concern but indicates the runner has tabs traversal logic).

Re-verify by reading:

- `src/lib/migrations/runner.ts` — find the `resolveFieldConfig` / `getNestedAtPath` / `setNestedAtPath` / `deleteNestedAtPath` helpers; confirm they descend through tabs nodes by handle, not just flat keys
- `src/lib/migrations/runner.test.ts` — confirm the existing test loop and whether it discovers all `cases[]` automatically
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — find the PHP equivalents (`pathExists`, `getAtPath`, `setAtPath`, `removeAtPath`); confirm they descend through tabs
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — confirm `@dataProvider` discovers all cases
- `tests/fixtures/migrations/parity-cases.json` — confirm shape and `_meta` block

## Verification discipline

Per the `cross-source-schema-parity` lesson (weight 5), the parity fixture is the source of truth. Both runners must produce byte-identical output for every case. If the TS runner passes and the PHP runner fails (or vice versa), that IS the architectural finding — and the fix lands in whichever runner is broken.

**Do NOT** pre-flatten the test inputs to bypass the tabs traversal. The point of this task is to exercise the descent logic. If the fixture case looks like `values.tabs.seo.meta_desc` (flat dotted key) instead of `values.tabs.seo = {meta_desc: ...}` (nested object), the runner is being tested against the wrong shape. The runtime data shape is **nested** — the dotted-path notation is in the rule definition, not in the values dictionary.

## What you must NOT do

- **Do NOT mutate the existing 16 parity cases.** Add new cases at the end of the `cases[]` array. Existing cases are load-bearing for both runners' regression coverage.
- **Do NOT shortcut the descent.** The runner's path-traversal logic is the unit under test; do not work around it.
- **Do NOT widen the FR-5 contract.** Compound paths into array-typed fields (`repeater.subfield`) still emit `target-is-array` failures per the original ifm-3-1 deviation. Tabs traversal is allowed; array-typed traversal is not.
- **Do NOT split the parity contract.** If you find a TS-PHP divergence, fix BOTH runners to match the spec — do not "the TS is correct, the PHP is wrong" without checking the spec's stated behaviour. The spec's FR-5 is the arbiter.

## Validations

`[type-check, lint, test, browser, php-test, build]`. All six. Docker preflight before php-test. Bundle-rebuild before browser.

## Lessons applied

Four lessons prescribed:

- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — the descent symmetry rule; here it applies to the runner's own dotted-path traversal: do not enumerate "places tabs can live", trust the descent driven by config discriminators.
- `playwright-spec-multi-layer-assertion-shape` (weight 4) — Layer 1 + Layer 2 unconditional, both runners.
- `cross-source-schema-parity` (weight 5) — TS and PHP runners must produce byte-identical output for every parity case. If they diverge, that's the finding.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — bundle freshness mandatory before Playwright dispatch.

## Write a process reflection

After completing all implementation work, write `handoffs/process-reflection-generator.md`.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — fixture cases added, Vitest + PHPUnit assertion results, Playwright spec choice (free/premium/both), any runtime fix
2. **Files changed** — list with brief descriptions
3. **Deviations** — including any runtime fix and its impact on cross-source parity
4. **Lessons applied** — per-lesson influence
