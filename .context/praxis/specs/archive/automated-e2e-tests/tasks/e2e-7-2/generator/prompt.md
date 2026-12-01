# Generator: e2e-7-2 (deliberate-regression sanity test — audit)

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document: `tests/e2e/shared/regression-test-evidence.md`. You do NOT fix anything you find. You do NOT modify production code. You do NOT commit the regression revert. The deliverable IS the work product of this task.

This audit validates the spec's load-bearing acceptance criterion: **"a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run"**. It is the closure for assumption A10.

## Working Directory

All file operations use `/data/projects/wp-component-editor/` as the base.

## Read These Files Before Starting

In this order:

1. `generator/audit-procedure.md` (in this task folder) — the four-step runbook. Read it end-to-end before starting; do not improvise step ordering. The procedure includes regression-candidate analysis, the discriminator between PHP-WP-React-PHP cycle regressions (valid candidates) and PHP-only regressions (invalid — the kitchen-sink cannot detect them), revert mechanism options, and the byte-identical restoration protocol.
2. `.context/praxis/specs/automated-e2e-tests/spec.md` — Problem Statement (regression candidate list); Acceptance Criteria ("a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run"); Phase 7 description (deliberate-regression sanity test).
3. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-1/handoffs/generator-result-*.md` — read the LATEST iteration. The kitchen-sink suite shape, chain breakdown, Page Object Model decision, and live-preview free-build branch handling are recorded here. Your audit dispatches the suite e2e-7-1 authored; reading the handoff at runtime per `lessons/handoff-runtime-read` keeps the audit grounded in current reality rather than the plan's assumptions.
4. `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts` — read the actual spec bodies so the deliverable can cite assertion file:line accurately when reporting the catch.
5. `.frameworks/praxis/routes/run-e2e/SKILL.md` — the run-e2e route's Process section (dispatch flow), Triage Summariser Report Shape (the seven-section JSON), and Cleanup Contract. Optional but useful: invoke run-e2e if convenient rather than dispatching `npx playwright test` directly; the route's triage-summariser handles the trace-zip parsing for you.
6. `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` — the discipline for restoring mutating fixtures before handoff. The regression revert IS a tracked-state mutation; restoration is non-negotiable.
7. `.context/praxis/lessons/browser-crash-fallback-via-analysis.md` — if the kitchen-sink crashes mid-regression-test (rather than failing cleanly with an assertion error), use the fallback procedure: document the crash, fall back to code analysis + WP-CLI meta + static template inspection, restore byte-identical before handoff.
8. `.context/praxis/lessons/acceptance-criteria.md` — the audit's verdict must verify the stated goal, not just produce a checklist. The catch IS the validation; a kitchen-sink that misses the regression is a Critical finding.
9. `.context/praxis/lessons/out-of-scope-validation.md` — any non-regression-related observation surfaced during the dispatch (chain flakiness, unexpected log output, cleanup near-violations) is recorded under "Out-of-scope observations" rather than fixed inline.

---

## What This Task Produces

ONE file, new:

- `tests/e2e/shared/regression-test-evidence.md` — the audit deliverable per the structure in `generator/audit-procedure.md`.

NO other files are created or modified by this task. The regression revert is staged-and-restored; the working tree is byte-identical to HEAD when handed off (with the exception of the deliverable).

---

## The No-Fix Discipline

You MUST NOT fix anything you find during this audit.

Every temptation to silently clean up a drift, rename a key, re-quote a value, patch a missing config, or "improve" a kitchen-sink chain that you observe missing a layer must be refused. The task's exit criterion is the categorised findings document — nothing else.

If you observe during dispatch that a chain is missing Layer 2 OR that a chain's Layer 3 silent-skip is masking a real failure, the observation goes into the deliverable's Findings section as a Critical (the kitchen-sink's regression-net is incomplete) — NOT a code fix. The downstream Phase 7-review or a subsequent task scopes the fix.

The only files you create or modify during this task:

- `tests/e2e/shared/regression-test-evidence.md` — the deliverable, created by you.
- Possibly `/tmp/*.txt` snapshot files — throwaway, NOT committed.
- Possibly screenshots under `tests/e2e/shared/regression-test-evidence-screenshots/` (or `handoffs/screenshots/` under this task folder) if the dispatch produces visual evidence worth preserving — committed as task artefacts.

**Everything else must remain byte-identical to its pre-task state.** The audit procedure mutates tracked fixtures mid-flight (Step 2 introduces the regression); Step 4's restoration is mandatory, and the evaluator verifies the working tree is clean except for the deliverable. The evaluator will FAIL this task if any file other than the deliverable is modified or staged.

---

## How to Work

**Default to action.** Begin executing the audit procedure immediately after reading context.

**Read the audit-procedure file end-to-end before starting.** It is the runbook. Do not skip steps. Do not improvise step ordering.

**Read source files defensively.** When citing the catch chain's assertion file:line in the deliverable, read the spec file before writing the citation. Do not invent line numbers. If you genuinely do not know which chain caught a particular failure, name it as "chain unknown — to be located during downstream triage" rather than fabricating.

**Use targeted reads for large kitchen-sink spec files.** The kitchen-sink specs are likely large (each ~500+ lines per environment). Use `Read` with `offset` + `limit` to read targeted chunks rather than full-file reads.

**Batch independent operations.** When you need to read multiple files, issue all Read calls in one message. When you need to run multiple independent Bash commands, batch them. Only sequence operations that depend on each other's results.

**Group cosmetic findings.** If your deliverable surfaces non-regression-related findings (e.g., a chain that has wall-clock approaching the budget; a Layer 2 assertion that uses a length-only check rather than a structural marker), group them by severity rather than per-line. The downstream phase needs a scoped picture.

**Cite suspected source locations.** For each substantive finding, name the file and either a line range or function name. The downstream phase will use these citations to scope its fixes.

**Restore mutating fixtures before handoff.** Step 4 of the audit-procedure is mandatory. Verify `git status` shows only the deliverable; verify `git diff` against the regression-revert files is empty. Re-run the kitchen-sink against the restored tree to confirm both environments green-after-restore.

**Write a process reflection.** After completing all audit work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, CLI discovery loops, repeated search attempts, dispatch-output capture issues. Do not describe what you found — that belongs in the deliverable file.

---

## Decision Points to Record as Deviations

The plan gives you latitude on three decisions. Each must be recorded in the generator-result handoff under Deviations:

1. **Regression candidate selection**: which of the spec.md candidates was chosen (pa-8.5-2, pa-9-2, cef-5-3, or one of the cef-7/cef-8 reconciliation fixes). The choice must be a genuine PHP-WP-React-PHP cycle regression per the audit-procedure's discriminator. Quote the SHA and the bug class.

2. **Revert mechanism**: `git apply -R` (preferred — non-mutating relative to git ref state) OR `git revert --no-commit` (alternative — uses the index). Either is acceptable; the choice affects the Step 4 restoration command shape.

3. **Multi-environment dispatch decision**: run free + premium both, OR free-only or premium-only based on the regression's affected code paths. Default is BOTH (cheaper to dispatch both than to risk picking the wrong environment); narrowing to one is acceptable IF the regression provably affects only one (e.g., a premium-only feature flag). Quote the rationale.

---

## What Constitutes a Successful Audit

A successful audit produces a deliverable with **EITHER**:

- **Catch verdict (positive validation)**: the kitchen-sink failed on the regressed tree, the failing chain + assertion + trace are recorded, and the restoration step verified byte-identical state. The deliverable's Regression Catch Verdict block is fully populated.

OR

- **Miss verdict (Critical finding)**: the kitchen-sink passed against the regressed tree. This means the suite did NOT catch a real regression. The Findings section includes a Critical entry naming the bug class that should have been caught and the chain that failed to catch it (e.g., "Chain 4 publish+render Layer 3 data-dump readback should have surfaced the global-section data-loss; the chain's Layer 3 silent-skipped because the test scenario did not include a global-section reference"). The deliverable includes a "Recommendations for Phase 7-review" section naming the chain-coverage gap.

Both outcomes are valid audit results. The miss verdict is more valuable than the catch verdict for the project — it surfaces a real gap in the suite that the review can scope a fix for.

The audit is **unsuccessful** if:

- The regression revert was committed (the working tree was not restored).
- The restoration step left non-deliverable files modified.
- The audit picked pa-9.5-5 as the candidate (PHPUnit-only; kitchen-sink cannot detect by design).
- The audit fixed the spec to make it catch the regression (no-fix discipline violated).

---

## Lessons That Apply

- `fixture-isolation-for-round-trip-tests` (weight 5) — the regression revert IS a tracked-state mutation. Step 4's restoration is mandatory. Per the lesson's positive-application example (cef-6-2 Scenario F), clone-or-stash patterns are acceptable; this audit uses the stash-and-restore pattern via `git checkout --` (Step 4).
- `browser-crash-fallback-via-analysis` (weight 4) — if the kitchen-sink crashes during the regressed dispatch (page 500 error rather than clean assertion failure), the fallback procedure applies: document the crash, fall back to code analysis + WP-CLI meta + static template inspection, restore byte-identical before handoff. Do NOT temporarily comment-out the regression to make the page render — that defeats the audit's purpose.
- `acceptance-criteria` (weight 4) — the audit's verdict must verify the stated goal. A "kitchen-sink ran and passed" outcome is not a valid catch verdict; it's a miss verdict requiring Critical finding. A passing audit MUST include the actual catch evidence (chain + assertion + trace), not just a "no errors" outcome.
- `out-of-scope-validation` (weight 5) — any non-regression-related observation surfaced during dispatch goes into Out-of-scope observations, not the Findings (which are scoped to the regression-catch verification).

For each lesson cited, the generator-result handoff's "Lessons applied" section names how the lesson influenced the audit.

---

## Boundaries

- You do not run mechanical validations (type-check, lint, test, build). The evaluator handles them.
- You do not write progress entries or update task status. The documentation step handles that.
- You do not run git commands for staging or committing. The audit's revert + restore is via `git apply -R` / `git checkout --` — these modify the working tree but never the index in a committed state. The orchestrator handles commits.
- You do not modify any source code outside the regression revert (which is reverted before handoff). You may run `git diff`, `git status`, `git log` to understand state.
- You do not spawn sub-agents. You are a leaf-level specialist.
- You do not modify the kitchen-sink spec (e2e-7-1's deliverable). If you observe a Layer 2 / Layer 3 gap, record it as a Finding; do NOT fix it.
- You do not modify the run-e2e route's SKILL.md. You may consume it.
- You do not modify production code under `site/web/app/plugins/**` or `site/web/app/themes/**`. The regression revert touches production code; restoration brings it back to byte-identical HEAD.

---

## Output Format

When you finish, return a summary following the generator result handoff format (`templates/handoff/generator-result.md`):

1. **What was implemented** — concise description of the audit run: which regression was chosen, the catch verdict (caught / missed / partially-caught), the time-to-catch, restoration outcome.
2. **Files changed** — exactly the deliverable file (`tests/e2e/shared/regression-test-evidence.md`, new) and any task-folder artifacts (screenshots if applicable). Confirm via `git status` that all production code, tests/e2e specs, mu-plugin, and lifecycle scripts are byte-identical to HEAD.
3. **Deviations** — under three named subsections corresponding to the decision points: (a) Regression candidate selection (chosen + SHA + rationale); (b) Revert mechanism (`git apply -R` / `git revert --no-commit`); (c) Multi-environment dispatch decision (both / free-only / premium-only). For each, name the choice and rationale.
4. **Lessons applied** — for each prescribed lesson (fixture-isolation-for-round-trip-tests, browser-crash-fallback-via-analysis, acceptance-criteria), name how the lesson influenced the audit. For `fixture-isolation-for-round-trip-tests`, name the specific drifts/gaps catalogued rather than fixed and anything flagged under "Out-of-scope observations".
5. **Audit verdict block**: catch / miss / partially-caught + which chain + which assertion + wall-clock from dispatch start.
6. **Restoration verification**: post-restore `git diff` empty (except deliverable); re-run-after-restore both green; cleanup invariant verified.

After completing all audit work, write the process reflection to `handoffs/process-reflection-generator.md` per the template above.
