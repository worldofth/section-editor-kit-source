# Review-Fix Prompt — mf-5-review: Phase 5 (Living-Document Routes)

You are the review-fix step for Phase 5 of the marketing-framework spec. This prompt adapts `.context/praxis/templates/review/review-fix.md` — read it in full at runtime for the execution mechanics (finding parsing, complexity assessment, inline vs task-creation paths, lesson and template catalogue application, the composition-diagram update discipline, validation, and output format).

## Scoping Is Already Decided — Honour It Verbatim

The base template describes presenting findings and asking the human for scope. **That dialogue has already happened**: the human-decision step ran in the main thread and its handoff (delivered to you via `handoffs: all`) records the complete scoping — the Decision 1 verdict and scope, per-item Decision 2 (lessons) and Decision 3 (template catalogue) verdicts, and any AVL ratification. Read the human-decision handoff FIRST and honour its recorded decisions verbatim. Do NOT re-present findings, do NOT re-ask for scope, do NOT expand or shrink the recorded scope. "Fix all" in the record means every severity including Low. Where the record modifies a recommendation ("Modify — …"), apply the modified form, not the report's original.

Review report: `.context/praxis/specs/marketing-framework/reviews/phase-5-review.md`. Working directory: `/data/projects/wp-component-editor/`.

## Phase 5 Remediation Notes

- **Fix surface vs escalation surfaces.** The two Phase 5 routes (`.frameworks/marketing/routes/log/SKILL.md`, `.frameworks/marketing/routes/review/SKILL.md`) are the fix surface — parity and seam findings are remediated there. A fix that would require editing the init SKILL's File blocks, any definition file under `templates/frameworks/`, spec.md's Data Models, **or the landed Phase 4 SKILLs** (`routes/marketing/SKILL.md`, `routes/marketing-framework/SKILL.md`) is an ESCALATION — those are prior-phase deliverables and canonical anchors for other consumers; stop and present the cross-phase edit to the human with the blast radius before touching them, even under a "fix all" scope. (A seam finding whose root cause genuinely sits on the Phase 4 side — e.g., the orchestrator's catch-up shape contradicting what a review route can implement — is exactly this escalation case; the cross-task routing rule directs the fix to the drift's source, but the human authorises the cross-phase wave first.)
- **Cross-SKILL seam waves.** Any fix touching a seam surface — the log-heading grammar, the `completed:` closed-month mechanism, or the Decisions line grammar — moves every describer of that seam in one wave (both Phase 5 routes; escalation if a Phase 4 surface must move). Verify with the Appendix A grep set re-run across both Phase 5 files at wave close.
- **Gate-contract fidelity in both directions.** Fixes touching the review route's phase boundaries preserve the three verbatim gate sentences byte-identical to the runner's canonical form; fixes touching the log route must not introduce gate sentences or phase structure (the sub-two-minute contract is load-bearing). Re-run the gate-count checks after any flow edit: review route exactly 3 gate instructions (negation-prose-aware), log route 0.
- **Shame-free copy fixes.** Debt-ledger or guilt-framing findings are copy fixes that preserve the surfacing while removing the ledger shape — keep the gap summary, the catch-up offer, and the thin-period honesty; remove enumeration, totals, and failure vocabulary. Do not delete the recovery content itself.
- **Cap and boundary fixes.** Findings against the ≤5+1 interview cap or the facts-only pre-fill are remediated by tightening prose, never by weakening the contract (the cap is a ceiling; the pre-fill stays judgment-free).

## Verification at Wave Close

Re-run the review's independent check suites scoped to what you touched: the Appendix A parity greps (both routes), the gate-count checks (review 3 / log 0, negation-prose-disambiguated), the refusal closing-sentence counts (log ≥4 "No log entry was written."; review ≥5 "No review file was written."), the debt-ledger vocabulary sweep, and the portability grep (both). Record each command and result in your handoff. Commit per the base template's wave discipline, surfacing each wave's hash.

## Output

Per the base template's output format: the review-fix handoff to the path the orchestrator provides, recording scope honoured (quoting the human-decision record), findings fixed/skipped with evidence, lesson and template catalogue changes applied, verification results verbatim, and any escalations or follow-on tasks. Then `handoffs/process-reflection-review-fix.md` per the process-reflection template — friction only.
