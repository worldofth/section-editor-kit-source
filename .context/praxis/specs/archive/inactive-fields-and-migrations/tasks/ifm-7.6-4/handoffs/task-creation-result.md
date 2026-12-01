# Task Creation Result — ifm-7.6-4

## Task overview

ifm-7.6-4 is a small-scope (1hr) coverage extension for the **silent-skip behaviour when a migration rule's source key is missing from both `values` and `lostValues`**. The runner-level contract is already pinned by case 5 of `tests/fixtures/migrations/parity-cases.json` (both TS and PHP runners pass it). What's missing: an explicit-named test on each side that makes the contract scannable (`rg -F "source-missing"` should find a named test), and an optional Playwright assertion that pins the user-facing UX (no toast surfaces when a real post is loaded with a source-missing rule in its config). The Vitest + PHPUnit additions are the primary deliverable; the Playwright assertion is recommended but deferrable with a documented follow-up.

The task is small because the underlying behaviour is already implemented and pinned by fixture-level coverage. The added value is auditability: a future maintainer who scans for "source-missing" handling finds explicit tests, not just a fixture entry buried in a 16-case loop. This matters because spec.md's data-models section lists `'source-missing'` as a `MigrationFailure.reason` value, but the runner does NOT emit failures for source-missing — the listing is aspirational/forward-looking. The explicit-named tests prevent a future maintainer from inadvertently adding source-missing-as-failure emission without a clear regression signal.

## Template catalogue patterns referenced

Generator prompt adapts `templates/generator/general.md` — minimal customisation because the task is small and well-bounded. The prompt focuses on three layers of coverage and gives explicit guidance for each.

Evaluator prompt adapts `templates/evaluator/prompt.md`. Phase 1 strips browser + build (no UI changes; no production code changes expected). Phase 2 skipped entirely (no Playwright dispatch even if the optional assertion was added — the assertion rolls into the standard test regression suite). Phase 3 has six task-specific audits: explicit-naming verification (the `rg -F "source-missing"` discoverability check), cross-source parity for new tests, optional Playwright sanity (if added), no widening of silent-skip semantics, no fixture mutation of case 5, bind-mount integrity.

Documentation prompt adapts `templates/documentation/standard.md`. The runtime variant choice (standard vs deviation) is deferred to the doc agent — most likely standard, but if the optional Playwright is deferred with a follow-up task proposal, that's a deviation worth recording explicitly.

## Validations rationale

`[type-check, lint, test, php-test]`. Four gates.

- **type-check**: TS test additions must type-check
- **lint**: applies
- **test**: Vitest gate — the new explicit-named test must pass; case 5 must remain green
- **php-test**: PHPUnit gate with Docker preflight — the new test method must pass; case 5 must remain green

Excluded:
- **browser**: even if the optional Playwright assertion is added, no Playwright dispatch is needed for ifm-7.6-4 in isolation. The optional assertion runs in the regression suites of adjacent tasks (ifm-7.6-1/2/3/5).
- **build**: no `src/**` production code changes expected; tests are the deliverable.

If the task surfaces a runner bug requiring `src/**` fixes, the generator should propose `[browser, build]` additions in the deviation entry; the documentation step updates `validations` accordingly.

## Prompt design choices

The generator prompt is optimised for:

1. **Explicit-naming over implicit-coverage.** The prompt names the gap clearly: case 5 is implicit, the new tests are explicit. A future `rg -F "source-missing"` over `src/lib/migrations/runner.test.ts` and `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` must find a hit. The evaluator's Phase 3 first audit is this `rg` check.

2. **Optional Playwright deferral is honest.** The prompt explicitly allows the generator to skip the Playwright assertion if scope feels tight, with a documented follow-up proposal in the handoff. This avoids the anti-pattern of declaring "we'll do it later" with no audit trail; the deferral becomes a phase-review item.

3. **Silent-skip is a positive contract, not a passive default.** The prompt names the distinction between source-missing (silent) and target-missing (failure emission) explicitly. The evaluator's "no widening" audit prevents the generator from converting source-missing to a failure type as part of "tightening up" the contract.

Two context files:

- **`generator/predecessor-output.md`** — ifm-3-1 runner contract, case 5 verbatim from fixture, ifm-5-2 PHP parity, ifm-3-2 toast surfacing, sha256 mount check pattern
- **`generator/existing-coverage.md`** — what's pinned today vs what's missing in tabular form, why the explicit-naming matters (a future reader scenario), the Playwright assertion's added value, test scope recommendation

## Concerns and risks

1. **The optional Playwright deferral may become quiet drift.** If the generator skips the Playwright and the follow-up isn't tracked, the user-facing UX assertion never lands. Mitigation: the prompt names the follow-up requirement explicitly; the documentation step records it; the phase-review step can promote it to a Phase 7.6-fix task if not addressed.

2. **The runner may surface an unexpected bug under explicit-named test scrutiny.** If the TS or PHP runner emits a spurious failure (e.g., a `console.warn` or an empty `MigrationFailure` push) on source-missing that the fixture-level case-5 test happens to ignore, the explicit-named test catches it. Iteration cost: bounded — the fix is a small runner edit.

3. **Sonner toast selector drift.** The Playwright assertion (if added) needs the correct selector for "no Sonner toast present". The canonical selector is `[data-sonner-toast]` per ifm-3-2 patterns, but verify at runtime. Mitigation: the prompt names the selector verification step.

4. **Spec/runner mismatch on `MigrationFailure.reason`.** The spec lists `'source-missing'` as a reason; the runner doesn't emit it. The explicit-named tests pin the runner's actual behaviour, but the spec's data-models section may need a separate cleanup task to bring the listed reasons in line with what the runner emits. Not in scope for ifm-7.6-4 but worth flagging for the phase-review.

5. **Index-state drift between `folder:` and on-disk state.** Same pattern as ifm-7.6-1/2/3.
