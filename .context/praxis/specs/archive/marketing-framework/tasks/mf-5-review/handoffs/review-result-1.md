# Review Result — mf-5-review (Phase 5: Living-Document Routes)

## Recommendation: REQUEST_CHANGES

Full report: `.context/praxis/specs/marketing-framework/reviews/phase-5-review.md`

## Summary

Reviewed both Phase 5 deliverables — `.frameworks/marketing/routes/log/SKILL.md` (mf-5-1) and `.frameworks/marketing/routes/review/SKILL.md` (mf-5-2), commit range `de55057d`→`021adbe7`. Both are markdown-only SKILLs; `validations: []` and no mechanical gate applies, so the verification surface is the reviewer-re-run grep suite in the appendices.

The phase is substantively strong: zero Critical, zero High findings. The gate-contract split is exact in both directions (log route carries zero live gate sentences — its two hits are negation-prose; review route carries exactly three byte-identical to the runner's canonical form plus the anti-collapse preamble). Schema parity holds across every surface against init Files 7/9/10/11/12, including a byte-exact Decisions-grammar match. All three byte-level producer-consumer seams (Appendix C) reconcile cleanly. Portability is clean on both files; the debt-ledger/shame-free framing sweep confirms every debt reference is in the prohibition context.

## Findings

- **M1 (Medium)** — The log route (`log/SKILL.md:172`, `:196`) asserts the orchestrator's lazy-walk "surfaces this route as its top suggestion whenever the cadence status computes the weekly log tier as due or overdue," but the shipped orchestrator (`marketing/SKILL.md`) does not implement this: its lazy-walk priority list (lines 124–129) has no log step and its dispatch shapes (135–137) carry no `/marketing log`. The orchestrator only *computes and displays* the log tier's standing in Element 3; Element 3's catch-up framing is review-specific. This is the disposition of the open coordination note from mf-5-1 (`progress/session-017.md:46`), routed as a finding to review-fix. Recommended low-risk fix: soften the log route's claim to match the orchestrator's actual cadence-status behaviour (keeps the already-reviewed Phase 4 orchestrator untouched); alternative fix — extending the orchestrator's lazy-walk/dispatch with a log step — is a design change to a shipped SKILL and should be an explicit human decision. Coordination-note token flips to `(closed: phase-5-review)` when the fix lands.

No Critical, High, or Low code findings.

## Coordination-Note Sweep

One open note found and dispositioned: mf-5-1's note re the orchestrator's missing `/marketing log` dispatch → **routed as M1** (option b). All other sweep hits were register-mechanism prose, not live notes.

## AVL

No row is expected to move at this review and none is recommended. A4 (commit-per-interaction) and A5 (pull-based awareness) accumulated authoring-side evidence (both routes realise the commit pattern with tight stage scope; Phase 5 completes the detect→append→close loop); A6 unchanged. All remain Pending — closure is Phase 8's instrument. Evidence recorded in the report's Appendix C, non-binding.

## Section 2 / Section 3

- **Lessons**: no new lessons, no weight changes. `cross-source-schema-parity` (w5) and `conversational-vs-autonomous` (w4) both applied and confirmed effective (the former's iteration-1 finding was the discipline working as intended).
- **Templates**: two low-priority recommendations — (1) add a leading-dash `rg -F` (`--`/`-e`) callout to the evaluator/review Search-Tool Discipline note (two agents hit this on `- key: text`); (2) add a note to `generator/skill-implementation.md` to bound cross-SKILL behavioural claims to the sibling's actually-implemented surface (the M1 class). Both can be applied in the review-fix pass.

## Next Step

Route to review-fix to land M1 (reconcile the log↔orchestrator suggestion drift) and flip the coordination note to closed; optionally apply the two template recommendations in the same pass. This is a `requires_human_review: true` task — present M1's two fix directions at the human-decision gate before applying, since the alternative direction touches the shipped Phase 4 orchestrator.
