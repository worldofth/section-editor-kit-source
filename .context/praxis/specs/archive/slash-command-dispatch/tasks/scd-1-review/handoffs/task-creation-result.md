# Task Creation Result — scd-1-review

## Task overview

scd-1-review is the Phase 1 review task — a review-pipeline task that
runs after scd-1-1 and scd-1-2 have passed. Its job is to produce a
phase review report (the three-section spine: Code Findings / Lesson
Recommendations / Template Catalogue Recommendations, with two
Phase-1-specific appendices), pause for the human-decision step,
remediate any approved findings via review-fix (conditional), and
record the outcome via documentation. The task is the last in Phase 1
and is the gate that advances `current_phase` from 1 to 2 on APPROVE.

This task exists because Phase 1's load-bearing validation is
behavioural rather than mechanical. There is no test suite for the
dispatch contract; the spec's three Phase-1-scoped assumptions (A1,
A3, A5) validate only via end-to-end invocations from fresh Claude
Code sessions. The review task is the structural surface that
operationalises this — it produces a test plan (Appendix A), reads the
sibling deliverables in full, runs an independent cross-source parity
diff (Appendix B), and pauses for the human to actually run the
smoke-test invocations and record outcomes in the Decision 1 response.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md`. The
three-section spine (Section 1 / Section 2 / Section 3) is preserved
verbatim — non-negotiable, per the template's opening discipline. The
Phase-1-specific concerns (behavioural smoke test, cross-source
parity re-audit) are layered as appendices after Section 3 and before
the final Recommendation, per the canonical
"Phase-Specific Adaptation" pattern the template codifies.

Appendix A (Behavioural Smoke Test Verification) is the load-bearing
test plan for Phase 1. It enumerates the five invocations from the
spec's Testing Strategy, names the expected behaviour and predicted
failure mode per invocation, and instructs the reviewer to also
verify the deliverable's body contains the directive that protects
against each predicted failure mode. The combination of "test plan +
in-file directive verification" is what makes the appendix structurally
auditable rather than a free-form testing checklist.

Appendix B (Cross-Source Parity Re-Audit) is the independent structural
check that runs after scd-1-2's evaluator has already run its Phase P
diff. The duplicate work is intentional — the evaluator runs at one
boundary, the reviewer runs at another, and the cross-source contract
is strict enough to warrant two independent diffs.

The human-decision prompt adapts `templates/review/human-decision.md`.
The standard three-gate structure (Decision 1 / 2 / 3) is preserved.
The Closure-Phase Sidebar (which the template carries for closure /
full-spec reviews with live-site reproduction work) is OMITTED for
scd-1-review — Phase 1 is neither a closure phase nor does it contain
live-site reproduction work. The smoke-test invocations are framed as
a precondition to Decision 1, with the outcomes folded into the
Decision 1 response.

The review-fix prompt adapts `templates/review/review-fix.md` with
minimal modification. The template is largely generic; the only
Phase-1-specific note is that Phase 1's deliverables are markdown only
(no type-check / lint / test / build applies) and the validation
surface is a re-run of the smoke test post-fix. The template's
documented semantic drift (it was authored before the human-decision
step existed and assumes it does its own scoping) is acknowledged at
the top of the prompt with the orchestrator-compensation pattern.

The documentation prompt adapts `templates/documentation/review.md`.
Step 4a (Assumption Validation Log Audit) is the Phase 1-specific
operative discipline — the smoke-test outcomes are the evidence that
moves A1, A3, A5 from `Pending` to `Confirmed` / `Refined` /
`Invalidated`. The step explicitly enumerates which invocation
validates which assumption.

## Validations rationale

The task's `validations` array is `[]`. The review pipeline's
validation surface is structural (review report shape, three-section
spine present, appendices layered correctly), behavioural (the five
smoke-test invocations), and parity-based (the cross-source diff). No
type-check / lint / test / build applies — Phase 1's deliverables are
markdown only.

## Prompt design choices

The review prompt is optimised for one thing: producing a phase
review that surfaces the smoke-test outcomes as the load-bearing
Phase 1 validation signal, while preserving the spec's three-section
spine. The temptation in a markdown-only phase is to collapse the
review into a single findings list — the spine framing pushes against
that and ensures lesson recommendations and template catalogue
recommendations are first-class outputs, not afterthoughts.

The two appendices are structurally minimal. Appendix A is a test plan
plus in-file directive verification (the reviewer can run the in-file
check from inside the subagent; the human runs the actual invocations
at the human-decision step). Appendix B is one `diff` command and a
classification table.

The human-decision prompt's standard three-gate structure carries the
review report's three sections through to the human-decision surface.
The omission of the Closure-Phase Sidebar is deliberate — Phase 1 has
no live-site reproduction work; including the sidebar would add noise.

The review-fix prompt acknowledges the orchestrator-compensation
pattern at the top so the review-fix subagent does not re-ask the
human about scoping (the human-decision step owns scoping; the
review-fix subagent honours the recorded decisions).

The documentation prompt's Step 4a is the operative discipline for
moving A1, A3, A5 from `Pending` to their resolved states. Without
this explicit walk, the assumption rows drift at `Pending` — a known
failure mode the codified Step 3a discipline addresses.

Context files: none. The review subagent reads spec, plan, lessons
index, deliverables, prior handoffs, and progress sessions at runtime
per the review prompt's enumerated reads. Adding static context files
would duplicate what the review prompt already lists.

## Concerns and risks

The principal risk is that the human-decision step's smoke-test
invocations are not actually run (the human reads the test plan in
Appendix A, glances at the deliverables, and APPROVES without running
the five fresh-session invocations). If that happens, Phase 1's
load-bearing validation is silently bypassed and A1, A3, A5 remain
`Pending` even after Phase 1 nominally closes. The documentation
prompt's Step 4a names this scenario explicitly and instructs the
documentation agent to record the override in the "Assumption Log
audit" notes block — but the structural protection is the test plan in
Appendix A, not a process check at documentation time. If the spec
author wants stronger protection, the review-fix step's
post-remediation validation (which mandates re-running the smoke test)
is the structural backstop, but that only fires on REQUEST_CHANGES.

A secondary risk is that the review subagent skips the cross-source
parity diff in Appendix B because it views scd-1-2's evaluator as
having already done that work. The appendix instructs the reviewer to
run the diff independently — the duplicate work is intentional. If the
reviewer treats the appendix as optional, a parity violation that the
evaluator missed could land unflagged.

A third risk is that Phase 1's behavioural smoke test surfaces a
harness-level invalidation of A1, A3, or A5 (the in-prompt directives
exist in the deliverable, but Claude Code's harness inserts inference
between the slash-command keystroke and the skill prompt regardless).
This would be a spec-level rethink, not a fix-shaped remediation. The
review-fix prompt explicitly names this scenario and recommends BLOCK
rather than inline fix. The risk is low (the spec's epistemic-humility
section assesses A1 at medium confidence, not low), but the structural
escape hatch is present in case it materialises.
