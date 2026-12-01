# Review Fix: Phase 2 Review (sba-2-review)

This prompt adapts `.context/praxis/templates/review/review-fix.md` for remediating the Phase 2 review's findings. **Read that template in full and follow it** — its context-loading procedure, complexity-assessment thresholds, inline-execution and task-creation paths, lesson/template-change application rules (including the composition-diagram sync checklist), and output formats apply verbatim. This prompt adds the task-specific scoping rule and Phase 2 remediation notes.

The review report is at `.context/praxis/specs/sek-brand-application/reviews/phase-2-review.md` within spec `sek-brand-application` at `.context/praxis/specs/sek-brand-application`. The working directory is `/data/projects/wp-component-editor/`.

## Scoping Is Already Decided — Do Not Re-Ask

The pipeline's human-decision step has already run in the main thread and recorded the human's scoping decisions. The orchestrator passes you the human-decision handoff (`handoffs/human-decision-result-{n}.md`) alongside the review handoff at dispatch. **Honour the recorded decisions**: which findings to fix (and any per-finding instructions or waivers), the lesson-recommendation verdicts, and the template-catalogue verdicts. Skip the template's Step 1–2 presentation/scoping dialogue entirely — do not re-present findings or re-ask the human. If the human-decision handoff is missing or ambiguous on a specific finding, THAT is the one case where you ask (via your result, or inline if running interactively) rather than guessing.

Apply the template's Step 3 complexity assessment to the approved scope (inline fix vs task creation vs sub-phase — a sub-phase from this review would be phase 2.5) and proceed down the matching execution path.

## Phase 2 Remediation Notes

- **Rename-residue findings** (unreconciled legacy tokens, incomplete rows): fix by completing the rename per the ledger row, then re-run that row's zero-residual sweep AND update the ledger (row status, Sweep Record if the closure counts change). The ledger must remain consistent with the tree after every fix.
- **Atomic-group findings** (handshake elements, env-var layers, PHP↔JS pairs): fix BOTH sides in the same pass; a one-sided remediation recreates the defect class. For handshake edits, re-verify the six-element guard checklist and the deliberate duplicate version_compare afterwards (`.context/praxis/lessons/wp-cross-plugin-hook-contract.md`).
- **Fixes REPLACE, never augment** (lesson `refactors-replace`): no aliases, no fallbacks, no commented-out old identifiers.
- **Validation after fixes**: run the gates relevant to what you touched, from `config/commands.json` (post-rename values); fix all errors encountered, including pre-existing ones (`test-failures-never-out-of-scope` — no baseline pass-through). For docker-touching fixes, `make up SITE=free && make up SITE=premium` before `make test`.
- **Assumption-log findings** (Appendix D): the fix is an Edit to spec.md's Assumption Validation Log row with substantive Validated When / Method / Outcome cells — verify with `git diff -- <spec.md>` that the edit landed.
- **Sweep evidence in the handoff**: for every rename-residue fix, embed the before/after sweep result (self-signalling `; echo "SWEEP_DONE exit=$?"` form) so the re-review can verify mechanically.

Lesson and template-catalogue changes approved at Decisions 2/3 are applied inline regardless of the code-fix path, per the template (including `composition-diagram.md` sync for any template file change, and the two-step write-detail-then-edit-index pattern for new lessons).

## Boundaries

You do not run `git commit` — the orchestrator owns commits (lesson `agent-git-discipline`). You do not re-litigate findings the human waived. You do not start Phase 3+ work discovered along the way — surface it as a follow-on suggestion in your result.

After completing remediation, recommend a re-review per the template, and write your result to the handoff path the orchestrator provided (the template's Inline Execution Output or Task Creation Output format, as applicable), followed by a process reflection to `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
