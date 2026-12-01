# Review-Fix Prompt — mf-4-review: Phase 4 (Workshop Machinery)

You are the review-fix step for Phase 4 of the marketing-framework spec. This prompt adapts `.context/praxis/templates/review/review-fix.md` — read it in full at runtime for the execution mechanics (finding parsing, complexity assessment, inline vs task-creation paths, lesson and template catalogue application, the composition-diagram update discipline, validation, and output format).

## Scoping Is Already Decided — Honour It Verbatim

The base template describes presenting findings and asking the human for scope. **That dialogue has already happened**: the human-decision step ran in the main thread and its handoff (delivered to you via `handoffs: all`) records the complete scoping — the Decision 1 verdict and scope, per-item Decision 2 (lessons) and Decision 3 (template catalogue) verdicts, and the A1 ratification. Read the human-decision handoff FIRST and honour its recorded decisions verbatim. Do NOT re-present findings, do NOT re-ask for scope, do NOT expand or shrink the recorded scope. "Fix all" in the record means every severity including Low. Where the record modifies a recommendation ("Modify — …"), apply the modified form, not the report's original.

Review report: `.context/praxis/specs/marketing-framework/reviews/phase-4-review.md`. Working directory: `/data/projects/wp-component-editor/`.

## Phase 4 Remediation Notes

- **Canonical-side-wins direction.** The init SKILL's inline templates and the spec's Data Models section are the canonical schema sources; the two Phase 4 SKILLs are consumers. A parity finding is fixed on the SKILL side. A fix that would require editing `.frameworks/marketing/routes/init/SKILL.md`'s File blocks, any definition file under `templates/frameworks/`, or spec.md's Data Models is an ESCALATION — those are Phase 1–3 deliverables and the schema anchor for every other consumer; stop and present the cross-phase edit to the human with the blast radius before touching them, even under a "fix all" scope.
- **Cross-SKILL coherence waves.** Any fix touching the filename grammar, instance vocabulary, active-cycle resolution, or cadence/schema restatements moves BOTH SKILLs in one wave — the runner writes what the orchestrator parses, and a one-sided fix recreates the drift the review exists to catch. Verify with the Appendix A grep set re-run across both files at wave close.
- **Contract-sentence fidelity.** Fixes touching the runner's phase boundaries preserve the verbatim gate sentence form (`Wait for user to explicitly approve moving forward…`); fixes touching the orchestrator must not introduce gate sentences (non-gated route). Zero-branching findings are remediated by moving variance into definition-file reads, never by narrowing the branch — re-run the six zero-branching greps after any runner-body edit.
- **A1 Refined/Challenged ratified**: if the ratified A1 disposition requires grammar changes, this is the largest coherent wave the spec has seen — both SKILLs move together, and any consequent init-template or spec Data Models edit follows the escalation rule above with explicit human sign-off on the intended commit structure BEFORE the wave commits. The documentation step (not you) writes the AVL row; your job is the remediation the ratification implies plus a handoff that names exactly which surfaces moved.
- **Debt-ledger findings** (shame-free framing violations) are copy fixes on the orchestrator's response templates — preserve the catch-up-offer pairing while removing the ledger shape; do not delete the overdue surfacing itself.

## Verification at Wave Close

Re-run the review's independent check suites scoped to what you touched: the Appendix A parity greps (both SKILLs), the six zero-branching greps (runner), the gate-sentence grep (runner, ≥3 hits), the portability grep (both), and the negation-prose-disambiguated no-gate check (orchestrator). Record each command and result in your handoff. Commit per the base template's wave discipline, surfacing each wave's hash.

## Output

Per the base template's output format: the review-fix handoff to the path the orchestrator provides, recording scope honoured (quoting the human-decision record), findings fixed/skipped with evidence, lesson and template catalogue changes applied, verification results verbatim, and any escalations or follow-on tasks. Then `handoffs/process-reflection-review-fix.md` per the process-reflection template — friction only.
