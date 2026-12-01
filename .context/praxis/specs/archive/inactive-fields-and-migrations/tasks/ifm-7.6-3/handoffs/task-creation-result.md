# Task Creation Result — ifm-7.6-3

## Task overview

ifm-7.6-3 is the architecturally significant task of Phase 7.6: it closes the **content-type field migration inside a tab** cell across three surfaces simultaneously — the Vitest fixture parity case, the PHPUnit fixture parity case, and the end-to-end Playwright spec. The cell exists in the matrix because FR-5 explicitly states the runner's path-traversal contract supports dotted paths into tabs branches (`tabs.seo.meta_desc → tabs.seo.description`); the 16 existing parity cases do NOT include a single such rule. ifm-7.6-3 verifies whether the FR-5 contract holds at runtime in both runners, byte-identically. The task is explicitly framed with three possible outcomes — (A) both runners pass, no production change; (B) one runner fails, fix the broken side; (C) both runners fail, FR-5 was aspirational, fix scope deferred to phase review — and the generator's verification discipline writes the fixture cases first, then runs the test gates, then categorises the outcome.

This is the canonical Phase 7.6 gap: the post-closure audit flagged "content-type field inside a tab" precisely because it is the cell most likely to surface a real architectural deficiency. Both runners' descent walkers (ifm-7.5-1 `migrateFieldsLevel`, ifm-7.5-2 `SectionDescent`) handle section-level descent; the question is whether the runner's OWN path-traversal helpers (a separate code path: `getNestedAtPath` / `pathExists` and PHP equivalents) honour FR-5 when the migration rule's `from` or `to` is a dotted path into a tab branch. `requires_human_review: true` is set on the task; the deviation documentation flow captures any production fix.

## Template catalogue patterns referenced

Generator prompt adapts `templates/generator/general.md`. The customisation is heavy because the task has unusual shape: it is BOTH a test extension AND a possible architectural fix surface. The prompt foregrounds the verification discipline (write fixture cases first, observe outcome, then act) and gives explicit guidance on the three outcome branches.

Evaluator prompt adapts `templates/evaluator/prompt.md` with three notable additions: (1) cross-source fixture sanity check via sha256 mount-vs-host comparison; (2) explicit outcome-B/C verdict handling (architectural finding without fix = `iterate` with escalation); (3) cross-source parity matrix audit that runs both Vitest and PHPUnit verdicts per case and compares byte-identical. The Phase 1 PHPUnit invocation uses the canonical pro-plugin shape (no `vendor/bin/phpunit` of its own — uses base plugin's binary with explicit bootstrap).

Documentation prompt adapts `templates/documentation/deviation.md`. The variant choice is deviation regardless of outcome — even outcome A produces a load-bearing observation about FR-5's contract-vs-reality status that the standard template's session shape under-records. The prompt provides three commit-message variants (A: test only, B: with fix, C: paused for review).

## Validations rationale

All six gates: `[type-check, lint, test, browser, php-test, build]`.

- **type-check**: TS runner traversal helpers + fixture cases + spec must type-check
- **lint**: applies
- **test**: Vitest consumes the parity fixture. New cases must pass; existing 16 must remain green. If a fix landed, the test loop is the verdict.
- **browser**: Playwright dispatch. Bundle-rebuild precondition binding.
- **php-test**: PHPUnit consumes the parity fixture via `@dataProvider`. Same discipline as Vitest. Docker preflight mandatory.
- **build**: both bundles.

No exclusions — every layer must be exercised.

## Prompt design choices

Three things the generator prompt is optimised for:

1. **The verification discipline IS the architectural integrity.** The prompt instructs the generator to write fixture cases BEFORE inspecting runner source code. Reading the source first would bias toward "match the test to the code"; writing the test against FR-5 first surfaces the gap honestly. This is the canonical contract-driven test pattern; the prompt names it explicitly so the generator doesn't default to source-driven test authoring.

2. **Outcome categorisation is first-class.** The architectural-question.md context file enumerates outcomes A, B, C with explicit action paths. This prevents an iter-1 → iter-2 cycle where the generator passes outcome A on iter-1, then iter-2 surfaces outcome B because the next test exposed the gap. By front-loading the three-branch decision tree, the generator can navigate any outcome on iter-1.

3. **The fix-and-assertion symmetry.** If a runtime fix lands, the failing assertion that prompted it stays as regression coverage. The prompt names this explicitly because there's a tempting anti-pattern: "the fix landed, the test passes, delete the failing assertion." Wrong — the assertion IS the regression net. This is the `test-failures-never-out-of-scope` lesson applied at the contract level.

Four context files:

- **`generator/predecessor-output.md`** — both runner contracts (TS + PHP), the FR-5 verbatim quote, the runtime data shape distinction (nested in `values`, flat-dotted in `lostValues`), the current 16 cases' coverage gaps
- **`generator/coverage-target.md`** — matrix cell with why this is the canonical gap, the cross-runner + cross-layer assertion shape, distinguishing characteristic
- **`generator/architectural-question.md`** — the verification discipline, the three outcome branches with explicit action paths, what byte-identical means (key order, strict assertion), FR-5 boundary clarifications
- **`generator/integration-sites.md`** — files touched per layer, possible fix sites, fixture choice for the Playwright spec, the sha256 mount-integrity check pattern

A fifth context file (`generator/runner-source-walkthrough.md`) was considered and excluded — including a pre-read of the runner source would defeat the contract-driven verification discipline. The generator should read the source at runtime AFTER observing the outcome, not before.

## Concerns and risks

1. **The verification discipline may be skipped under iteration pressure.** The generator might be tempted to read runner source first, predict the outcome, and write the test to match. Mitigation: the architectural-question.md document names this anti-pattern explicitly and gives the canonical sequence (cases first, run gates, observe, then act).

2. **Outcome C (both runners broken) requires human review and may stall the phase.** The task is sized 4hr to allow for fix landing on iter-2, but outcome C's fix scope is potentially much larger (substantial refactor of both runners' path-traversal helpers). If outcome C surfaces, the evaluator returns `iterate` with an escalation finding; the orchestrator routes to human review; Phase 7.6 effectively pauses until the human decides whether to land the fix here or carve out a Phase 7.6-fix sub-task. The prompt names this branch explicitly so the generator can pause cleanly rather than churning.

3. **Cross-source fixture bind-mount drift is a recurring failure mode.** ifm-5-2 deviation #1 documented a similar issue with fixture duplication; the sha256 mount-integrity check in the evaluator catches this. If the docker volume mount is misconfigured, the PHPUnit test runs against a stale copy and produces misleading results. Mitigation: the evaluator's Phase 2 pre-step runs the sha256 comparison before any test dispatch.

4. **`requires_human_review: true` means the phase reviewer's verdict gates the commit.** Standard tasks pass through evaluator + documentation + auto-commit; this task additionally requires human review at the phase-review step. The phase reviewer should expect detailed handoff content (outcome categorisation, runtime fix rationale if any, cross-source parity verification evidence) and may request changes if the rationale is thin. The deviation documentation template captures the expected reasoning depth.

5. **PHPUnit `assertSame` strictness may surface case-2-style key-order issues at iter-1.** ifm-5-2 deviation #2 documented Case-2 fixture key-order correction; the same issue may resurface with the new tabs-shaped cases. The generator should pre-empt by setting up `expected` blocks that match PHP's natural object-property order (typically insertion order in PHP 7+, matches JSON.stringify order for plain objects in TS). If iter-1 fails on PHPUnit key-order while Vitest passes, the fix is in the fixture's `expected`, not in either runner. Mitigation: prompt names this explicitly under "What 'byte-identical' means here".

6. **Index-state drift between `folder:` field and on-disk state.** Same pattern as ifm-7.6-1 and ifm-7.6-2; the SKILL's "next task = first with empty folder" heuristic mis-detects when folders are populated in index but absent on disk. Recommendation: flag for SKILL refinement.
