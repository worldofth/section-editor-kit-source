# Task Creation Result — ifm-7.5-e2e-1

## Task overview

- **Task ID**: ifm-7.5-e2e-1
- **Title**: Playwright regression spec for recursive section-migration descent (carved out of ifm-7.5-1)
- **Phase**: 7.5
- **Complexity**: 2hr (carried from task index)
- **Dependencies**: ifm-7.5-1 (passed), ifm-7.5-2 (passed)
- **Validations**: type-check, lint, test, browser, build
- **Lessons**: fixture-isolation-for-round-trip-tests (weight 2), playwright-spec-multi-layer-assertion-shape (weight 4)

This task is the Playwright regression spec that was deferred mid-task from ifm-7.5-1 after three iterations of fixture-mechanics failure. The implementation code for both ifm-7.5-1 (TS edit-time descent) and ifm-7.5-2 (PHP mass-migration descent) has already landed and passed unit / PHPUnit gates. This task adds the browser-gate that asserts both surfaces end-to-end against a deeply-nested section instance — the exact regression class MT-4 surfaced in the Phase 7 review.

## Template catalogue patterns referenced

### Generator template (substituted from advisory)

- **Advisory**: `generator/general.md`
- **Authored against**: `.context/praxis/templates/generator/playwright-spec-multi-layer.md`
- **Rationale**: The task authors a Playwright spec. The multi-layer template encodes exactly the disciplines the iter-3 attempt got wrong: independent-spec discipline, fixture-isolation runtime invariant, Layer 1 + Layer 2 + (optional) Layer 3 assertion shape, beforeAll fixture-scope discipline. The advisory template (`general.md`) is task-agnostic and does not carry these. The substitution is recorded in `manifest.yaml` customisations and noted here so future audits see the deliberate departure.
- **Adaptations from the template**:
  - The template's project topology / setup-spec / lifecycle scaffolding sections are not relevant — this spec is one file added to an existing premium project. Those sections are stripped.
  - The template's "Wall-Clock Budget" guidance (kitchen-sink variant cross-reference) is omitted — this is an independent two-test spec, well below the 120 000 ms per-environment budget.
  - The Decision-1..6 hard-pin section is task-specific (seeded fixtures, spec location, fixture topology A/B, beforeAll discipline, two-test contract, cleanup invariant). These pins were authored fresh, informed by the iter-1→iter-3 history of ifm-7.5-1's Playwright attempt.
  - The Layer 2 wrapper-shape discriminator section is verbatim from `HiddenInput.tsx:162–198` plus a parse helper signature for the spec.

### Evaluator template

- **Authored against**: `.context/praxis/templates/evaluator/prompt.md`
- **Cross-referenced**: `.context/praxis/templates/evaluator/playwright-failure-taxonomy.md` (the dispatch failure-mode catalogue)
- **Adaptations**:
  - Phase 1 mechanical checks: kept type-check, lint, test (Vitest), build:premium. PHP-test is omitted — this task adds no PHP code, and the ifm-7.5-2 PHPUnit suite already passed.
  - Phase 2 browser dispatch: KEPT (the spec is itself the browser test). Added explicit `--output test-results/ifm-7.5-e2e-1` per `feedback_playwright_output_dirs`.
  - Phase 3 qualitative review: tuned to Playwright spec authoring concerns. Audits A–H cover the multi-layer assertion shape, wrapper-shape discriminator byte-identity, beforeAll fixture-scope discipline (the iter-3 failure mode), independent-spec discipline, fixture-isolation invariant, cross-source-schema-parity for spelling-sensitive identifiers, production-code-untouched discipline, and bundle-rebuild precondition.
  - Failure-triage section explicitly catalogues the iter-3 fixture-scope error as the highest-severity recurrence to watch for, with a literal pattern match (`beforeAll\s*\(\s*async\s*\(\s*\{\s*(page|admin|request|context)`) to confirm non-recurrence.

### Documentation template

- **Authored against**: `.context/praxis/templates/documentation/standard.md` (variant: `standard`)
- **Rationale**: The generator prompt's hard-pinned decisions bound the latitude — the generator is implementing a well-specified spec contract, not making exploratory architectural choices. The deviation latitude is small (Decision 3's A vs B is the only branch); a `standard` documentation flow is sufficient. Any Decision-3 choice gets recorded as part of the standard "what was pinned" narrative, not as a deviation.
- **Adaptations**: thin wrapper noting the task-specific `next_task` pointer (`ifm-7.5-review`), the phase-completion-not-crossed-yet status, and an explicit reminder about the cleanup invariant being read from the evaluator's handoff (not re-run by documentation).

## Validations rationale

- **type-check**: Touched files include the new spec (.ts) and the new fixture YAML; the spec is TypeScript so `npm run type-check` exercises it.
- **lint**: Same — the new spec must pass the project's ESLint rules.
- **test**: Vitest run. The spec itself is a Playwright spec (not picked up by Vitest), but the type-check and lint preconditions plus any Vitest-side helper imports must stay green.
- **build**: Specifically `build:premium`. The Playwright dispatch reads the premium bundle; a stale or broken bundle silently asserts against pre-fix code. Bundle-rebuild-precondition lesson (weight 5).
- **browser**: The spec itself. Dispatched as `npx playwright test --project=premium tests/e2e/premium/migrations-recursive-descent.spec.ts --output test-results/ifm-7.5-e2e-1` by the evaluator.

All five command keys exist in `.context/praxis/config/commands.json` (verified at authoring time). No `php-test` — this task adds no PHP code; ifm-7.5-2's PHPUnit suite is unchanged.

## Prompt design choices

### Why six pinned decisions

The iter-1→iter-3 history of ifm-7.5-1's Playwright attempt showed that an under-pinned spec-authoring prompt invites drift across the same axes that broke previously: live-vs-seeded fixtures, spec file location, fixture topology, beforeAll fixture scope, test-contract surface, cleanup invariant. Each decision pin in the generator prompt cites the iter-N history that motivated it. The pre-pinning trades a longer prompt for a much higher iter-1 hit rate — the alternative is re-discovering each failure mode at dispatch time.

### Why two test bodies in one spec

The regression class MT-4 has two distinct surfaces (TS edit-time and PHP mass-migration), each with its own failure mode and its own production fix (ifm-7.5-1 and ifm-7.5-2). Asserting both in one spec keeps the regression net contiguous; splitting them into two specs would risk one passing while the other silently drifts. The two tests are independent (each seeds its own state, asserts, cleans up) so neither blocks the other.

### Why no `test.describe.configure({ mode: 'serial' })`

The iter-1→iter-3 history did not need serial mode. Each test is independent. The lesson `independent-spec-discipline` from the multi-layer template is explicit: no `describe.serial`, no shared mutable state across tests. The generator prompt pins this explicitly under Decision 5 + Decision 4 ("independent-spec discipline" section).

### Why seeded fixtures and not live posts

The user's clarification when authorising this task was direct: "this was the original problem, we need to seed and not use the live data. But we tried to use the live data and failed. So yes seeded is necessary." That clarification is the load-bearing reason Decision 1 is pinned to SEEDED. `live-fixture.md` carries the full DO-NOT-MUTATE contract for posts 222/224 and `header-5.yaml`.

### Static context files chosen

Three files under `generator/`:

- `predecessor-output.md` — quotes the ifm-7.5-1 carve-out deviation verbatim, lists the public surface from ifm-7.5-1 and ifm-7.5-2 that the spec asserts against, names the iter-3 failure mode explicitly, and points at the `findAffectedPagesByHandle` / `wp_wce_section_usage` interaction that drives the usage-index seeding requirement.
- `live-fixture.md` — the DO-NOT-MUTATE contract, isolated so the discipline is unmissable.
- `integration-sites.md` — file paths, the post-type-fixture A/B decision criteria, the selectors, the env-var contract (`WCE_E2E_FIXTURES`), and the cross-source-schema-parity identifier checklist.

These three carry signal the generator cannot infer from the production code alone. The spec body itself reads the production code at authoring time per the prompt's instructions.

## Concerns and risks

- **Decision 3 fork (A vs B)**: the choice depends on the current state of `site/web/app/mu-plugins/wce-e2e-fixtures.php`. The prompt instructs the generator to inspect it at authoring time and pick the smaller-surface option. If the mu-plugin is harder to extend than expected, the generator should pin Option A (extend `wce_e2e_test.yaml`). Recording the choice + rationale in the handoff is non-negotiable.

- **Helper duplication (`selectSectionHandle`, `parseHiddenInputWrapper`)**: the spec inline-copies two helpers. The duplication is intentional — extracting to `tests/e2e/shared/` would be a larger refactor than this task warrants, and a single duplication with a crosslink comment is acceptable. If a future task adds a third spec needing the same helper, the refactor becomes appropriate.

- **`InactiveFieldsPanel` absence assertion selector**: the spec's Layer 1 for Test A asserts the panel is absent or empty. The selector strategy (`data-slot` vs `aria-controls` vs absence-of-locator) depends on what `src/components/InactiveFieldsPanel.tsx` currently emits. The prompt instructs the generator to inspect at authoring time. A wrong selector here is a probable iter-1 finding the evaluator will catch.

- **Iter-3 fixture-scope recurrence**: the principal acceptance criterion. The prompt pins Decision 4 explicitly and the evaluator runs `rg "beforeAll\s*\(\s*async\s*\(\s*\{\s*(page|admin|request|context)"` to catch a recurrence. If iter-1 trips this, the prompt-fidelity signal is strong and the evaluator escalates.

- **Wall-clock**: ifm-7.5-3 Test 2 (mass-migration-admin) took ~30s wall-clock for one test against the premium docker site. This spec runs two tests with similar shape; budget ~60–90s. Well under the 120 000 ms per-environment budget. The evaluator should not flag wall-clock unless it overshoots.

- **No PHP changes expected**: the prompt's `What you do NOT do` section is explicit that production code (including `SectionDescent.php`, `RestController.php`, etc.) is out of scope. If the generator discovers a production bug while authoring the spec, the discipline is to surface as out-of-scope, not silently fix. The `out-of-scope-validation` lesson applies.

## R3 fix-loop pass (post-review clarifications)

After the Step R1 phase review identified four MINOR ISSUES (verdict: READY FOR EXECUTION with MINOR ISSUES), the following targeted clarifications were applied to the generator prompt — no structural rework, no template change, no other file touched:

1. **Decision 3 mu-plugin file path inlined.** The decision section now names `site/web/app/mu-plugins/wce-e2e-fixtures.php` directly so the generator does not have to cross-reference integration-sites.md to find it.

2. **`_wce_data` payload shape cross-referenced to Decision 3 outcome.** The canonical Option A example (assuming tab handle `content_tab` + sections-field handle `content`) is now framed as exactly that — a canonical example, not the universal shape. Option B branch is named separately with explicit guidance that the section MUST live under at least one `tabs` or `children` wrapper (a bare top-level `sections` field does NOT exercise the descent). The Layer 2 readback drill-path must match Decision 3's chosen topology byte-for-byte.

3. **`InactiveFieldsPanel` selector strategy pinned with two concrete fallbacks.** Layer 1 for Test A now lists `[data-slot="inactive-fields-panel"]` (preferred, per ifm-2-1) and `.cf-inactive-fields-panel` / `[class*="inactive-fields"]` (fallback). The generator inspects `src/components/InactiveFieldsPanel.tsx` at authoring time to commit to one and remove the fallback from the spec body — both shapes must NOT ship in the final spec.

4. **Test A Layer 2 `lostValues` assertions explicit on both channels.** Per-section `lostValues` (serialised on each `Section` per HiddenInput.tsx:100–135) AND top-level dotted-path `lostValues` (the wrapper shape's `lostValues` channel) are both asserted against absence of the migrated source keys. The dual-channel assertion keeps the test honest if the production serialisation shape shifts.

These clarifications shift signal that was previously implicit into explicit prompt body. No new dimension was introduced — every fix reduces iter-1 inference burden, none changes the task's contract.
