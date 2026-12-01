# Task Creation Result — scd-2-review

## Task overview

scd-2-review is the Phase 2 phase-review task for the
`slash-command-dispatch` spec. It runs after scd-2-1, scd-2-2, and
scd-2-3 have completed and validates that the protocol-deletion
phase is structurally and behaviourally complete. The review
adapts `templates/review/phase-review.md` with two appendices —
Appendix A (Behavioural Re-Test Verification) and Appendix B
(Three Cross-Reference Audit) — layered after the three-section
spine (Code Findings / Lesson Recommendations / Template Catalogue
Recommendations) and before the final Recommendation, per the
canonical adaptation pattern that scd-1-review established.

The review's load-bearing job is to confirm that the protocol
deletion has not introduced a regression in the Phase 1 dispatch
contract. The same five behavioural invocations Phase 1's review
named are re-run; their post-Phase-2 outcomes are the operational
catch for assumptions A2 and A4. The cross-reference audit
(Appendix B) is the structural catch — a narrow grep against the
four edited files plus a broader grep across all of
`.frameworks/` and `.claude/` catches both the spec's named
cross-references and any unforeseen reference the deletion
should have addressed.

The pipeline is the review-pipeline shape (review,
human-decision, optional review-fix, documentation), with the
documentation step responsible for advancing `current_phase`
from 2 to 3 and setting `next_task` to `scd-3-1` on APPROVE.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md`
specifically following the **two-appendices-after-Section-3
pattern** that scd-1-review established. The three-section spine
is preserved verbatim — `## Section 1: Code Findings`,
`## Section 2: Lesson Recommendations`, `## Section 3: Template
Catalogue Recommendations` — with phase-specific concerns
layered as appendices, not as flat numbered top-level items. The
worked example in the composition diagram (Phase 4's review
prompt) is the structural canon; scd-1-review followed the same
canon and scd-2-review mirrors scd-1-review.

Appendix A (Behavioural Re-Test Verification) is the load-bearing
phase-specific concern — Phase 2 ends with a re-run of Phase 1's
behavioural smoke test, and the appendix is the verification
plan. The reviewer NAMES the five invocations, the expected
behaviour, and the in-deliverable evidence that the post-Phase-2
file state supports that behaviour, then the human-decision step
records the actual fresh-session outcomes.

Appendix B (Three Cross-Reference Audit) is the structural
phase-specific concern — the three load-bearing cross-references
the spec identified plus the intro-paragraph clause must all be
swept, and the appendix is the audit. Narrow grep + broader grep
+ wc -l line-count check + cross-source parity diff. The audit's
expected outcomes are tabulated; non-zero hits or out-of-range
counts are findings.

The human-decision prompt adapts `templates/review/human-decision.md`
generically — three decision gates (code findings, lessons,
template catalogue) presented sequentially. The Closure-Phase
Sidebar is omitted (Phase 2 is not a closure phase and does not
contain live-site reproduction work; the sidebar's
synthetic-Playwright-vs-live-agent-browser resolution is not in
scope here).

The review-fix prompt adapts `templates/review/review-fix.md`
generically. The orchestrator passes the human-decision handoff
to review-fix at dispatch time per the semantic-drift
compensation pattern; the review-fix step's scoping is the
human-decision handoff, not its own re-scoping dialogue.

The documentation prompt adapts `templates/documentation/review.md`
with phase-specific tuning: Step 4a is anchored to A2 and A4
(the Phase-2-bound assumptions); Step 4 advances `current_phase`
from 2 to 3 on APPROVE and sets `next_task` to `scd-3-1`.

## Validations rationale

The task's `validations` array is `[]`. Review tasks have no
mechanical validations of their own; their validation surface
is the human-decision step's APPROVE / REQUEST_CHANGES / BLOCK
verdict, informed by the review report's findings and the
appendices' verifications.

## Prompt design choices

The review prompt is optimised for the **two-appendices canonical
adaptation pattern**. The three-section spine is preserved at
the top of the report; phase-specific concerns are layered as
appendices, not as top-level peers of the three sections. This
matches the structural integrity check the composition diagram
prescribes — Output Format presentations that flatten the spine
into a numbered list of "things the report must include" are
the failure mode; this prompt explicitly preserves the spine.

The severity-categories list is tuned to Phase 2's likely
findings: Critical reserved for behavioural regression (a Phase
1 invocation that previously worked no longer does); High for
incomplete cross-reference sweeps, cross-source parity
violations, refactors-replace failures, and surviving-section
byte drift; Medium for assumption-log row omissions and
documentation gaps; Low for style preferences. The category
list informs the reviewer's severity assignments and the
human-decision step's BLOCK / REQUEST_CHANGES routing.

The human-decision prompt's Decision 1 explicitly enumerates the
five behavioural-re-test invocations the human should run. This
is **operational guidance** — the review subagent cannot run
the re-test itself (it does not have access to a fresh Claude
Code session), so the human-decision step is the surface where
the re-test outcomes are recorded. The Decision 1 prompt names
the load-bearing concern (assumptions A2 and A4) so the human
knows what the outcomes validate.

The documentation prompt's Step 4a anchors A2 and A4 to specific
invocations and audit greps: A2 to invocations 3 and 4 (the
empty-arg fallbacks that read the rewritten `routes.md` files)
plus the catalogue-byte-identity audit; A4 to all five
invocations plus the Appendix B broader-grep audit. This
anchoring gives the documentation agent a deterministic decision
procedure for the Assumption Log update — the load-bearing
evidence is named, not inferred.

Context files selected: none. Review tasks read from the spec,
plan, task index, progress index, task handoffs, deliverables,
and lessons directly at runtime. Embedding additional context
files duplicates content that already lives at canonical
locations and introduces drift risk.

## Concerns and risks

The principal risk is **structural-integrity-of-review-prompt**
— the failure mode the composition diagram codifies for review
prompts. If the Output Format section flattens the three-section
spine into a numbered list of phase-specific items, the
downstream human-decision step's three sequential gates silently
reduce to a single code-findings vote. This prompt explicitly
preserves the spine and layers the appendices after it; the
reviewer's discipline is named explicitly ("the three-section
spine is NON-NEGOTIABLE"). The structural-integrity dimension is
also part of the phase review subagent's own structural check
(see Step R1 of create-next-task).

A secondary risk is **behavioural-re-test deferral** — the human
may approve Phase 2 without running the re-test in fresh
sessions. The human-decision prompt names the five invocations
and the load-bearing concerns (A2, A4); the documentation
prompt's Step 4a names the override-decision path for the case
where the re-test was deferred (leave A2/A4 at `Pending`, note
the override). Either path is acceptable — the spec's
end-of-phase test plan is the contract, and a deferred re-test
is recorded in the audit trail as such.

A third risk is **broader-grep false positives** — Appendix B's
broader grep (`rg -ni 'dispatch protocol|four-case|routing
protocol' .frameworks/ .claude/CLAUDE.md`) may surface hits
inside Phase 3-target files (the 41 stale top-level
slash-command references the spec already identified for Phase
3 sweep). These are NOT Phase 2 findings — they are Phase 3's
deliberate scope. The review prompt's broader-grep instruction
should distinguish: hits to the deleted protocol's vocabulary
("routing protocol", "dispatch protocol", "four-case") are
Phase 2 findings; hits to bare-slash-command references
(`/create-spec` etc.) are Phase 3's scope and should be noted
but not flagged as Phase 2 incompleteness. The prompt's
Appendix B instruction names this distinction explicitly to
prevent the review from over-claiming Phase 2's scope.

A fourth risk is **A2 vs A4 conflation** in the documentation
step. The prompt's Step 4a anchors each assumption to specific
evidence (A2 → invocations 3/4 + catalogue-byte-identity audit;
A4 → all five invocations + broader-grep audit) to prevent the
documentation agent from updating both rows from the same
evidence (a "both passed" pass-through). Each assumption has its
own evidence path; the audit trail reflects the distinction.

Risk is moderate. The review pipeline is well-established (this
is the second review task in this spec, mirroring scd-1-review's
shape exactly), the three-section spine + appendices pattern is
canonical, and the audit grep set is mechanical. The
behavioural-re-test deferral path is named explicitly so the
audit trail captures the deferral rather than silently passing
the assumption rows through.
