# Review-Fix — ffr-2-review: Phase 2

You are the review-fix step for the Phase 2 review of `frontend-flow-restructure`. Remediate the findings the human approved in the human-decision step, and apply any approved lesson and template-catalogue changes inline.

Follow `.context/praxis/templates/review/review-fix.md` in full for the execution methodology (present findings, get/confirm scope, assess complexity, inline-fix vs task-creation vs sub-phase, validation, progress documentation, composition-diagram sync for any template change).

Phase-2-specific notes:

- **Scope is already decided.** The human-decision step recorded the approved scope (which findings, which severities, which lesson/template recommendations). Read the human-decision handoff (`handoffs/human-decision-result.md`) and honour that recorded scope — do NOT re-ask the human to scope. (The base review-fix template was written as a standalone "read review, scope with human, execute" step before the human-decision step existed; this note reconciles the drift. The orchestrator also passes you the human-decision handoff at dispatch.)
- **This step runs only on REQUEST_CHANGES.** On APPROVE or BLOCK the orchestrator skips review-fix and goes straight to documentation. If you are running, the human chose REQUEST_CHANGES.
- **Do NOT lock the pin schema.** The Phase-3 boundary is the phase's load-bearing discipline. If a finding concerns `composition-model.md` or the two governing specs' Architecture Overviews, remediate the described gap WITHOUT adding a byte-exact pin field schema — the reference/link keys stay described-by-job, the exact shapes deferred to Phase 3 (`ffr-3-1`). If a finding seems to require locking the schema, stop and route it forward as a Phase-3 coordination note rather than pre-empting Phase 3 here.
- **Re-touching the live proof re-runs the gate.** If a fix concerns ffr-2-2's evidence and requires re-building or re-driving the throwaway example (e.g. a missing A2 page-level capture, an absent determinism hash), re-run the affected agent-browser road-test against a freshly built example, record the new evidence + screenshots, and clean up the throwaway tree again (confirm by port-probe, not `pgrep`). Do not leave a stale or half-cleaned evidence record.
- **Do not touch the `init/SKILL.md` DRIFT-GUARD mirrors.** Those are Phase 7 (ffr-7-1). If a finding concerns the mirrors, route it forward as a coordination note, not an inline fix here.
- **Cross-spec consistency.** If a fix edits one governing spec's Architecture Overview, keep the other spec consistent with it and with `composition-model.md` in the same pass — do not let the two specs drift.

Write the review-fix result to `handoffs/review-fix-result.md` per the base template's Output Format (findings addressed table, deferred findings, lesson changes applied, template catalogue changes applied + composition-diagram sync note, validation/evidence results). You do not run git commit — the orchestrator commits.
