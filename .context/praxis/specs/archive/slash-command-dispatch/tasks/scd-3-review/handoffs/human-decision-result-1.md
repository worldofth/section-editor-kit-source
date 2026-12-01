# Human Decision Result — scd-3-review iter-1

## Decision 1: Code Findings

**Verdict:** REQUEST_CHANGES

**Items to fix:**
- **M-1:** Fix — sweep the stale `/init discovery` invocation example at `.frameworks/discovery/routes/discovery/SKILL.md:53` to namespaced form. The project-plan exclusion of `discovery/SKILL.md` was rationalised on a different residual (interpolation prose at lines 114/136), not on this invocation example, so the human is treating M-1 as an in-scope sweep miss that should be remediated now rather than deferred to scd-review-full.
- **L-1:** Fix — code-fence CLI examples in praxis docs retain bare form. Although the original scope discriminator was intentional (narrower than scd-3-3's), the human is electing to sweep these too for cross-task consistency.
- **L-2:** Skip — the handoff wording imprecision in scd-3-1 and scd-3-2 generator handoffs ("no lessons prescribed" when lessons were prescribed) is post-hoc paperwork that does not affect any code or behaviour; not worth correcting after the fact.

## Decision 2: Lessons

**Verdict:** No lesson recommendations — proceeding.

The review's Section 2 noted the well-formed presence of `deterministic-dispatch-vs-dynamic-execution.md` (authored in scd-3-2) but did not recommend any new lessons, weight adjustments, summary rewrites, deprecations, or merges. The human confirmed no lesson changes.

## Decision 3: Template Catalogue

**Verdict:** Approve all four recommendations.

- **R-Sec3-1:** Approve — add dedicated `generator/mechanical-sweep.md` template codifying the markdown-sweep generator pattern that repeated cleanly across the three Phase 3 tasks.
- **R-Sec3-2:** Approve — add dedicated `evaluator/sweep-verification.md` (or codify Phase Sw within `prompt-markdown-only.md`), including the `rg -c` line-vs-instance count caveat that nearly produced a false parity mismatch in scd-3-2 evaluation.
- **R-Sec3-3:** Approve — codify the Phase Po skip-with-rationale pattern in the markdown-only evaluator template.
- **R-Sec3-4:** Approve — improve the "Lessons applied" wording convention in generator templates to require enumeration of prescribed lessons by id.

## Routing for review-fix

The review-fix step should address:

1. **Code fixes (Decision 1):**
   - **M-1:** Rewrite the bare `/init discovery` invocation example at `.frameworks/discovery/routes/discovery/SKILL.md:53` to the namespaced `/discovery init` form (or whatever resolves correctly — the human-decision contract is "fix M-1"; the review-fix agent should re-read the surrounding prose at discovery/SKILL.md:53 to confirm the correct namespaced target). Run the discovery-sweep verification grep across `.frameworks/discovery/routes/` afterwards; expected zero in-scope hits.
   - **L-1:** Sweep the code-fence CLI examples in the five scd-3-1 in-scope praxis docs to namespaced form. The rewrite rule is identical to scd-3-1's (backtick-anchored or fenced bare `/route` → `/praxis route`), but extended to fenced CLI examples that scd-3-1 deliberately excluded. Re-run the praxis-sweep verification grep across `.frameworks/praxis/docs/` and `.frameworks/praxis/diagrams/` afterwards; expected zero in-scope hits including fenced lines.

2. **Lesson edits (Decision 2):** None.

3. **Template catalogue edits (Decision 3):**
   - **R-Sec3-1:** Author `.context/praxis/templates/generator/mechanical-sweep.md` codifying the markdown-sweep generator pattern (per-file grep verification, frozen route catalogue dependency, confounder-resolution discipline, three-layered-portability-discipline application).
   - **R-Sec3-2:** Author `.context/praxis/templates/evaluator/sweep-verification.md` codifying Phase Sw (re-running the same greps as the generator, the `rg -c` line-vs-instance count caveat, the namespaced-form-count parity check).
   - **R-Sec3-3:** Codify the Phase Po skip-with-rationale pattern in the markdown-only evaluator template (either inline in the new `evaluator/sweep-verification.md` or as a separate edit to the existing markdown-only evaluator template if one exists — review-fix to determine).
   - **R-Sec3-4:** Edit existing generator templates (general.md, skill-implementation.md, tdd.md, refactor.md, and the new mechanical-sweep.md) to require enumeration of prescribed lessons by id in the "Lessons applied" handoff section.

All review-fix work must be committed within scd-3-review's commit (the orchestrator commits once after the documentation step). Do not create separate commits per fix.

## After review-fix

The documentation step runs regardless, advances current_phase from 3 to 999, and sets next_task to scd-review-full.
