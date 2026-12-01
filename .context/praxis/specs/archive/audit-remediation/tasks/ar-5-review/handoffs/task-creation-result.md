# Task Creation Result — ar-5-review

## Task overview

`ar-5-review` ("Phase 5 review — export-visibility narrowing") is the review task for Phase 5 of the
`audit-remediation` spec. It reviews both Phase 5 implementation tasks: `ar-5-1` (the read-only dual-build
`findReferences` sweep producing the per-finding export verdict table, no edits) and `ar-5-2` (narrow the
confirmed over-scoped type-only exports and author the TS-export-discipline lesson). It uses the review
pipeline shape: a `review` step (opus) produces a structured report, a `human-decision` step (main-thread,
no model) gates the outcome across three sequential decision gates, a conditional `review-fix` step (opus)
remediates on REQUEST_CHANGES, and a `documentation` step (haiku) records the outcome and closes the
phase. It is the last of the five phase reviews, so passing it satisfies the dependency set of the Phase
999 full-spec review (`ar-review-full`).

## Template catalogue patterns referenced

The four prompts adapt their review-pipeline templates with the adaptations Phase 5's shape demands.
`review/prompt.md` adapts `templates/review/phase-review.md` for a two-task phase: the three-section spine
(Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue
Recommendations) and the four pre-spine headers are preserved verbatim, and the Phase 5-specific
verifications are layered as a `## Phase 5-Specific Analyses` appendix after Section 3 — never as flat
peers of the spine — following the structural-integrity discipline (the downstream human-decision step's
three gates depend on the three sections surviving). The appendix carries five verdicts: verdict-table
completeness (independently re-enumerated against the 2026-06-12-1 audit source), dual-build evidence
quality (method-matches-artefact-class, the four Props readings recorded-with-evidence), narrowing
correctness (only confirmed over-scoped-type-only symbols narrowed, each still present unexported),
non-goal preservation (the over-deletion analogue — nothing test-only / tree-shaken / dynamic / vendored
narrowed), and lesson-authored-and-registered.

`review/human-decision.md` adapts `templates/review/human-decision.md` with the three decision gates
intact and the appendix verdicts surfaced inline under Decision 1. Decision 2 is explicitly live this
phase — `ar-5-2` authors the TS-export-discipline lesson, so Section 2 assesses that authored lesson
rather than only recommending new ones, distinguishing this review from `ar-4-review` (where no lesson was
authored). `review/review-fix.md` adapts `templates/review/review-fix.md` with the
human-decision-handoff-first scoping directive and a list of the likely Phase 5 fix shapes (a missing
verdict-table row, an evidence-free verdict, a symbol narrowed that was actually dynamically/feature-flag
reached, a narrowed declared-non-goal, an incomplete lesson registration, a mis-bucketed Props reading, an
unadvanced A1/A2 row). `documentation/prompt.md` adapts `templates/documentation/review.md` (the
review-pipeline documentation variant).

## Validations rationale

The `validations` array is empty (`[]`) — correct for a review task. The review step runs `ar-5-2`'s
validation commands itself (`type-check`, `lint`, `build`) as part of producing the Validation Results
table, and the review-fix step re-runs them after any remediation, but the review task's own deliverable
is a markdown report plus index updates, which has no automated test coverage of its own. `ar-5-1` has no
validations to re-run (its gate was the human review of the verdict table, which is this review's
predecessor gate). This matches every other `-review` task in the spec.

## Prompt design choices

The review prompt is optimised for the two failure modes Phase 5's verify-then-act shape exposes. For the
audit half (`ar-5-1`), the dominant risk is an **incomplete or evidence-free verdict table** — the table is
the foundation the narrowing rests on, so the prompt directs the reviewer to independently re-enumerate the
export findings from the 2026-06-12-1 audit source (not trust `ar-5-1`'s evaluator Phase T matrix) and
spot-check that each verdict cites the method appropriate to its artefact class. For the narrowing half
(`ar-5-2`), the dominant risk is **narrowing a live symbol or touching a non-goal** — the prompt makes
non-goal preservation the load-bearing correctness check (the analogue of `ar-4-review`'s over-deletion
focus) and treats an escalation as correct `out-of-scope-validation` behaviour rather than a gap. The most
consequential adaptation is the AVL handling, which is the inverse of `ar-4-review`: rows **A1 and A2 ARE
in scope** for Phase 5 (the sweep is their evidence source), so the prompt directs the reviewer to confirm
`ar-5-1`'s documentation step advanced both rows with grounded split numbers, and states explicitly that a
stale-`Pending` A1/A2 after Phase 5 IS a Medium finding (matching `ar-2-review`'s A3 handling, not
`ar-4-review`'s no-row-in-scope). A materially-different-from-sample split recorded as `Refined`/`Invalidated`
is flagged as a correct outcome the plan anticipated, so the reviewer does not mistake a well-grounded
refinement for a defect. The documentation prompt records the next-task transition to `ar-review-full`
(the full-spec review, whose dependency set closes when `ar-5-review` passes).

## Concerns and risks

The review task itself carries little risk — its inputs are well-defined and the phase under review is a
bounded audit-plus-narrowing. The main things to watch: first, that the reviewer actually re-enumerates the
verdict-table coverage against the audit source rather than rubber-stamping `ar-5-1`'s Phase T matrix (the
prompt directs the independent re-enumeration explicitly); second, that the reviewer correctly treats an
`ar-5-2` escalation (a symbol refused as an out-of-scope blocker) as correct behaviour rather than an
incomplete narrowing. Because Phase 5 is the scope-optional lowest-priority phase and its outcome (the
actionable split) is genuinely unknown until the sweep runs, the most likely real finding is an AVL
disposition issue (A1/A2 left `Pending`) or a narrowing that a per-symbol re-check would have caught — both
inline-remediable. If the confirmed-actionable set turned out empty (a legitimate `ar-5-2` outcome), the
review's narrowing-correctness verdict reduces to confirming only the lesson files changed, and the phase
still closes cleanly.
