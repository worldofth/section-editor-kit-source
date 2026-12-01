# Lesson: Test failures are never out-of-scope

## Summary

If type-check, lint, test, or build fails — even when the failure is classified as `baseline: true` (pre-existing, not caused by this diff) — the task is not done. Fix the failure within the task's pipeline, OR escalate to the human as a blocker. **Never pass a task whose validation gates are red, regardless of cause.**

## Context

This lesson exists because a counter-pattern keeps regressing: praxis evaluators classify mechanical-check failures as `baseline: true` when the generator's diff doesn't touch the failing files, then return `verdict: pass` on the assumption that "pre-existing failures aren't this task's responsibility." The user has stated repeatedly — across multiple specs and tasks — that this convention is harmful. It keeps coming back because the rule is locally rational (don't blame this task for someone else's mess) and globally destructive (broken validation gates accumulate, future tasks lose the ability to detect real regressions).

The root harm: every task that runs validations carries the same baseline forward. Tests that should be catching regressions become noise to ignore. Eventually the baseline of "broken but accepted" is large enough that **any new breakage hides inside it**, and bad code lands because the test signal is muted.

## The Rule

Green is green, red is red. There is no yellow.

- A passing verdict requires green type-check, green lint, green test, green build.
- "Baseline-failing but not caused by us" is not a pass-eligible state. It is a fail-eligible state with a proximate cause that needs investigation, not absolution.
- A `baseline: true` failure at task evaluation time is a discovery: the project entered a broken state at some earlier point that was not caught. The current task is the next opportunity to fix it; do not let the opportunity pass.

## Two-Mode Application

The lesson applies in two distinct modes — **preventive** and **corrective** — and both are first-class. The corrective mode (fix what the evaluator surfaces, do not defer) is the more visible form, but the preventive mode (clean means verified clean, not skipped checks) is the more common case and is equally load-bearing.

- **Preventive mode (default, applied on every task)**: before declaring done, run the validation gates and confirm green. A run that has not been verified is not equivalent to a clean run; "clean" means "validation gates returned green," not "I did not see any errors." The discipline applies even when the task's diff does not touch validation-sensitive surfaces — running the gates is the contract. Skipping the gates because "the diff is markdown only" or "the changes are obviously safe" is the failure mode that lets baseline failures accumulate undetected.

- **Corrective mode (applied on iterate)**: when the evaluator surfaces in-scope bugs (manifest schema violations, missing files, broken validation), fix them in scope rather than deferring to a successor phase. The iterate cycle exists for this exact purpose; deferring fixes the evaluator caught surfaces them as audit-trail debt that successor phases inherit without context.

The two modes share the same root principle (validation results must reflect reality, not curated subsets) and apply at different points in the task lifecycle: preventive at task start and pre-completion, corrective at iterate. (Origin: audit-route Phase 5 audit-5-3 demonstrates both modes cleanly — iteration 1 applied preventive mode on a clean reality-test (zero baseline failures, zero in-scope bugs surfaced; the discipline was vacuously satisfied because the gates were green); iteration 2 applied corrective mode after the evaluator surfaced three in-scope bugs (gate filename rename, manifest schema rewrite from 2-entry to 55-entry `agents_dispatched`, handoff baseline-filename correction) — none deferred to audit-6-1, all fixed in scope.)

## How to Apply

### For praxis evaluators

- Do NOT pre-classify expected baseline failures in the evaluator prompt. The evaluator should have to confront broken state.
- If a mechanical check fails, the verdict is NOT `pass`. Options: `iterate` (signal back to the generator with the failure as a finding), or escalate to the human with a request to widen scope.
- The "stash test" pattern (run validations at HEAD without the diff) is a useful diagnostic for *isolating* what the diff broke vs. what was already broken — but the result of "already broken" is "the project needs fixing," not "this task can pass."

### For praxis generators

- When implementing a task, run validations at HEAD before starting. If the project is already broken, that is part of the task now. Either fix it or stop and surface the discovery to the orchestrator/human.
- Do not write code into a project whose tests are red, then claim the task is done because your specific diff didn't make things worse. The deliverable is "the project is healthy after my work," not "the project is no worse after my work."

### For the orchestrator (work-next)

- An evaluator returning `verdict: pass` while reporting `baseline: true` failures is a contradiction. Treat it as a budget-exhausting failure, not a pass.
- When a task's validations are baseline-failing, the orchestrator should signal this to the human as an in-pipeline blocker — not roll forward to documentation and commit.

### For task creation

- Do not author evaluator prompts that pre-classify "expected baseline failures." Doing so primes the evaluator to accept red as green.
- If a project's validation gates are known-broken at spec-creation time, the spec should have a Phase-1 task whose explicit deliverable is fixing them. The spec cannot meaningfully validate any later phase against red gates.

### Forwarded IDE diagnostics are snapshots (facet)

An IDE diagnostic forwarded in a prompt, a dispatch message or a coordination note describes the file as it was when the IDE last checked it, which may be before a fix. Before acting on it or recording it as a gate failure, compare the reported line text with the current file at that line, then run the real compiler on the project that owns the file (`tsc -p <project> --noEmit`, choosing the tsconfig whose `include` covers it, for example `tsconfig.node.json` for `scripts/*.test.ts`). A diagnostic the current text and the compiler both refute is closed as stale, with that evidence; one the compiler confirms is a red gate under this lesson. Evidence: go-live gl-4-4's evaluator was forwarded six TS2345 errors in `scripts/purge-form-submissions.test.ts` that matched the generator's first draft, not the current file (`npx tsc --noEmit -p .` exit 0); and gl-4-1's `[gl-4-1 → gl-4-review]` TS18048 note on `scripts/export-docs-links.test.ts:339-340` was stale too (the file already read `map?.path`, and `tsc -p tsconfig.node.json --noEmit` exited 0). Both cost a reproduction. Origin: go-live gl-4-1 and gl-4-4, phase-4-review Section 2 Suggested Action 5.

## Consequence If Ignored

The user has named the consequence directly: *"This line of thinking has caused a huge number of bugs in the past."* Ignored validation failures lead to a degraded test signal, which leads to broken code shipping past evaluators that no longer have the resolution to detect it. The whole evaluator step becomes theater.

## Related Lessons

- `acceptance-criteria` — task acceptance must verify stated goals, not just absence of regression
- `premium-suite-default-test` — same family: don't gate validation behind opt-ins; run all the gates always
- `out-of-scope-validation` — same family: validation results must reflect reality, not curated subsets
