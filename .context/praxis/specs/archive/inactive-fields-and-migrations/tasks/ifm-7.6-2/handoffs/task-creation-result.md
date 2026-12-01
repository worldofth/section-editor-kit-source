# Task Creation Result — ifm-7.6-2

## Task overview

ifm-7.6-2 closes the middle-left cell of the Phase 7.6 coverage matrix: **section-level field migration via React reconcile, top-of-page section, NO tabs wrapper.** The cell is reachable in production — ifm-7.5-1's `migrateFieldsLevel` descends into all `sections`-typed fields uniformly, including top-level ones — but no Playwright spec currently asserts it. The existing coverage `tests/e2e/premium/migrations-recursive-descent.spec.ts` Test A exercises the tabs-wrapped shape only. ifm-7.6-2 closes the simpler shape via a fresh Playwright spec under `tests/e2e/free/` that seeds a `wce_e2e_test` post (or a fresh post-type fixture) with an orphan value at the section-instance level, asserts the migration fires during reconcile, and pins both Layer 1 (UI render of post-migration value, no InactiveFieldsPanel for the consumed source) and Layer 2 (hidden-input JSON readback navigating to `parsed.values.content[0].values.<destination>`).

The task is net-additive: no production code changes expected because the descent walker is proven. If the spec surfaces a latent bug (e.g., the walker has a tabs-only guard somewhere not visible in the source review), the fix is in scope per `test-failures-never-out-of-scope` (weight 5). The fixture-touch choice is deliberately left open (Option A — extend `kitchen-sink-free.yaml`, vs Option B — new isolated section); both are valid trade-offs (smaller diff with more coupling vs larger diff with less coupling). The prompt asks the generator to choose with rationale.

## Template catalogue patterns referenced

Generator prompt adapts `templates/generator/general.md`. `react-component.md` is a non-fit (the deliverable is a Playwright spec, not React component work). The customisation tunes general.md for Playwright-spec authoring: per-test seed-and-cleanup discipline, wrapper-shape Layer 2 helper inline-copy, descent-symmetry guidance (trust the walker; do not bypass with path-find-then-loop in assertion logic), additive-only fixture edits.

Evaluator prompt adapts `templates/evaluator/prompt.md`. Phase 1 strips `php-test` (no PHP changes); keeps type-check/lint/test/build with explicit free + premium build invocations because both bundles must succeed. Phase 2 engages the Playwright-Dispatch Variant for the `spot-check-free` project; bundle-rebuild precondition is binding. Phase 3 has seven task-specific audits: multi-layer assertion completeness, no path-find-then-loop walker introduction, additive-only fixture-edit verification, fixture-isolation discipline, wrapper-shape discriminator byte-identical check, no regression in the migrateSections unit corpus, bundle-rebuild evidence.

Documentation prompt adapts `templates/documentation/standard.md`. The runtime variant choice (standard vs deviation) is deferred to the doc agent based on the generator's actual report — top-of-page is the simplest descent shape with no expected deviation, but if a surprise surfaces (new post type registration, fixture migration, or a runner bug), the deviation flow handles it.

## Validations rationale

Five gates: `[type-check, lint, test, browser, build]`.

- **type-check**: spec is TypeScript; no `src/**` edits expected but type-check confirms no regression
- **lint**: ESLint applies to spec files
- **test**: Vitest covers `migrateSections.test.ts` (9 cases); regression in the walker (should not happen) is caught here
- **browser**: load-bearing acceptance signal; spot-check-free project; bundle-rebuild precondition binding
- **build**: both bundles must succeed; the descent walker ships in both, and the spec uses no premium-specific features but `build:premium` runs as belt-and-braces

Excluded:
- **php-test**: no PHP changes. Section-level reconcile is purely TS. PHP coverage for section descent is ifm-7.5-2's responsibility and is already proven.

## Prompt design choices

The generator prompt is optimised for three things:

1. **Trust the descent walker; do not extend it.** ifm-7.5-1's `migrateFieldsLevel` already handles top-of-page sections via discriminator-driven descent (the same descent that handles tabs-wrapped sections). The prompt explicitly tells the generator not to extend the walker; if they believe it has a bug, surface it as a finding first and propose a fix. This pre-empts an iter-1 → iter-2 cycle where the generator adds a redundant top-of-page branch.

2. **Fixture-touch choice is explicit and bounded.** The prompt lays out two options (A — extend kitchen-sink-free; B — new isolated section) with stated trade-offs, and asks the generator to pick + rationale. Neither is wrong. The evaluator does not flag the choice; it flags any non-additive edits to shared fixtures. This bounded openness avoids spec-author paralysis without locking in a sub-optimal default.

3. **Spec file location preference is explicit (new file > extension).** `migrations-per-page.spec.ts` is focused on top-level field migrations; adding section-level coverage there blurs the file's purpose. The prompt recommends a new file under `tests/e2e/free/migrations-section-top-of-page.spec.ts` but allows extension if the generator deems it minimal. The evaluator does not flag either choice; it flags wall-clock anomalies on the wrong project.

Three context files:

- **`generator/predecessor-output.md`** — freezes ifm-7.5-1's descent contract (signature, descent shape, integration in main.tsx, toast format) and the runner contract from ifm-3-1/ifm-3-2. Includes the `parseHiddenInputWrapper` source verbatim for inline-copy. Names the bundle-rebuild and Docker-preflight gotchas.
- **`generator/coverage-target.md`** — names the matrix cell, the multi-layer assertion shape, the seed-data shape, and the distinguishing characteristic (no tabs wrapper). Explicit non-assertions section bounds scope.
- **`generator/integration-sites.md`** — names the spec file choice with recommendation, the section yaml choice (Option A vs B), the post-type yaml additive discipline, the mu-plugin registration pattern for new post types (if Option B requires a fresh post type), the files NOT to touch, and the helpers to inline-copy.

## Concerns and risks

1. **Fixture-touch coupling risk.** Option A (extend `kitchen-sink-free.yaml`) is smaller-diff but couples with `tests/e2e/free/kitchen-sink.spec.ts`. If kitchen-sink-spec deeply seeds the kitchen-sink-free section with values that interact with the new migration rule, the kitchen-sink chain may fail. Mitigation: the prompt tells the generator to read `kitchen-sink.spec.ts` at runtime before choosing Option A. The evaluator's Phase 1 test gate catches the regression; the kitchen-sink chain is not in spot-check-free's spec set but in kitchen-sink-free's, so a full Phase 2 dispatch may be needed to confirm.

2. **Top-of-page assumption may be wrong if the descent walker has a latent tabs-only branch.** Unlikely but possible — the walker was designed for both shapes, but the test corpus that proved it (9 cases in `migrateSections.test.ts`) may have implicitly biased toward tabs. If the spec surfaces a runtime bug, the fix is in scope and the assertion stays. Mitigation: the prompt names this as an expected branch and provides explicit guidance.

3. **Post-type registration is yet another mu-plugin entry.** If Option B requires a fresh post type, `wce-e2e-fixtures.php` gains a third `register_post_type` call (after `wce_e2e_test` and `wce_descent_test`). The pattern is canonical (ifm-7.5-e2e-1 added `wce_descent_test` cleanly) but each addition increases the mu-plugin's surface. The prompt notes this and provides the canonical shape with `exclude_from_search: false`. The phase reviewer may want to weigh in on whether to consolidate registrations or extract a helper.

4. **Wrapper-shape discriminator drift.** If the canonical helper in `migrations-recursive-descent.spec.ts:55-75` evolves between task-creation and task-execution, the inline-copy could drift. Mitigation: the evaluator's Phase 3 audit byte-checks the helper against the canonical source.

5. **Bundle-rebuild precondition is binding even when no src/** changes.** Spec-only changes don't require a rebuild, but the evaluator's Phase 2 freshness check still runs unconditionally. If the dist happens to be stale from a prior session, the freshness check fires and the evaluator runs `npm run build:free` before dispatch. Iteration cost: zero (rebuild is cheap); cognitive cost: zero (the check is automated).
