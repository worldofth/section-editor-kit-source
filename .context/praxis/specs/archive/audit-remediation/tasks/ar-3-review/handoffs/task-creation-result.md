# Task Creation Result — ar-3-review

## Task overview

`ar-3-review` ("Phase 3 review — sectionPath / PreviewFailure contract hygiene") is the review task that
closes Phase 3 of the `audit-remediation` spec. It depends on `ar-3-1` (the single Phase 3 implementation
task) and gates the phase boundary with the four-step review pipeline: an opus review producing the
three-section report, a main-thread human-decision gate across three sequential decisions, a conditional
opus review-fix that runs only on `REQUEST_CHANGES`, and a haiku documentation step that is the single
writer of the review task's status and the progress session. It exists because Phase 3 is the spec's
highest-risk phase — a cross-language type rename touching multiple TS consumers plus the PHP mirror,
gated by a fixture-driven cross-runner parity case — and `requires_human_review: true`, so the
cross-language verifications and the over-deletion risk warrant a human-in-the-loop gate before the phase
is marked complete.

## Template catalogue patterns referenced

The review prompt adapts `review/phase-review.md` for a single-task phase. The three-section spine
(Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue
Recommendations) and the four pre-spine headers (Summary / Changes Overview / Validation Results / What's
Good) are preserved verbatim — the prompt explicitly forbids collapsing them or subordinating Section 2/3
to Section 1, per the template's "three-section spine — non-negotiable" discipline. Phase 3's
cross-language verifications are layered as a `## Phase 3-Specific Analyses` appendix after Section 3 (the
canonical appendix pattern the base template prescribes), NOT as top-level peers of the spine. The
human-decision prompt adapts `review/human-decision.md` (three gates intact, no closure-phase sidebar
since this is a phase review), surfacing the appendix verdicts inline under Decision 1. The review-fix
prompt adapts `review/review-fix.md` with the human-decision-handoff-first scoping directive (the
known semantic drift between the review-fix template and the human-decision step is compensated by having
review-fix honour the recorded verdicts rather than re-asking) and lists the likely Phase 3 fix shapes.
The documentation prompt adapts `documentation/review.md`. This structure mirrors the passed
`ar-2-review` in-spec exemplar, retuned from Phase 2's error-surfacing focus to Phase 3's cross-language
contract focus.

## Validations rationale

The `validations` array is `[]`, correct for a review task — the review pipeline runs validation commands
inside the review step (and again inside review-fix), not as a separate mechanical gate on the task
entry. The review and review-fix prompts both name the full Phase 3 gate (`type-check`, `lint`, `test`
scoped to `runner.test.ts`, `build`, `php-test` via `make test`) to run against the code under review.
`requires_human_review` is `true`, which is what triggers the review pipeline for the phase.

## Prompt design choices

The review prompt is optimised to catch the two ways Phase 3 most plausibly goes wrong, both surfaced as
explicit appendix verdicts. First, **over-deletion of the field-address `Path`**: the prompt pins the
"what stays" boundary (the ~21-file `Path` blast radius, of which only four are failure-shape sites) and
makes a change to any field-navigation `Path` consumer a High finding — this is the refactor.md failure
mode the phase is most exposed to, and the reason the appendix leads with the boundary audit. Second,
**strict-comparator parity**: the prompt directs the reviewer to confirm the populated case passes under
PHPUnit's order-sensitive `assertSame` (not just Vitest's `toEqual`) and to treat a green `make test` as
strong evidence the key order is correct. The prompt also names the PHP-runner `$sectionPath` mirror as
the expected, plan-anticipated deviation whose presence is correct (so the reviewer does not flag it as
unscoped work) and directs confirmation that it was recorded as `pre_approved`.

The AVL handling is the deliberate point of divergence from `ar-2-review`: Phase 3 has **no** AVL row in
scope (A1/A2 → Phase 5, A3 done in Phase 2, A4 → scheduling), so the prompt instructs the reviewer to
state that an unadvanced AVL row is explicitly NOT a finding this phase — the inverse of Phase 2, and
matching how `ar-1-review` handled its no-row-in-scope situation. This prevents the phase-review-format-drift
failure mode (a reviewer pattern-matching on `ar-2-review`'s "A3 must advance" check and manufacturing a
finding where none applies). No static context files were staged for the review task — the review prompt's
context-loading order names every handoff, index, and source file the reviewer needs, and the reviewer
reads the live `ar-3-1` deliverable and the `generator/canonical-sources.md` anchor directly.

## Concerns and risks

The main risk is reviewer pattern-drift from the `ar-2-review` predecessor — both the spine-format
expectation and the AVL handling differ in important ways (Phase 3 has no AVL row; Phase 2 did). The
prompt addresses this head-on by stating the AVL inversion explicitly and by re-asserting the spine
verbatim rather than letting the reviewer inherit Phase 2's appendix shape. A secondary risk is that the
human-decision and review-fix steps could re-litigate scoping (the known template drift); the review-fix
prompt's human-decision-handoff-first directive mitigates this. The review depends entirely on `ar-3-1`
having run; if `ar-3-1` is not yet `passed`, the orchestrator will not dispatch this review. The phase's
genuine subtlety — TS↔PHP byte-symmetry under a strict comparator, and the over-deletion boundary on a
heavily-shared type — is exactly why the review and review-fix steps are set to opus.
