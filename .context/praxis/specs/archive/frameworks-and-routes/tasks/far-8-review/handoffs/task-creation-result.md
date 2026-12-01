# Task Creation Result: far-8-review

## Task overview

far-8-review is the Phase 8 review task for the frameworks-and-routes spec. It follows far-8-1 (end-to-end validation) and runs the review pipeline: a review step produces a structured report; a human-decision step pauses for three-gate human input on code findings, lessons, and template catalogue; a conditional review-fix step remediates approved changes; a documentation step records the outcome. Phase 8 is the last substantive content phase of this spec — Phase 9 is backport work and Phase 999 is closure — so far-8-review is the last opportunity to surface blocking issues within a phase-scoped remediation path. The review must verify Phase 8's four sub-phase outcomes (bootstrap cycle, grep sweep, routing exercise, slash-command decay audit) were captured with fidelity, update Assumption A1's row in the validation log, and decide whether Phase 9 can proceed or remediation is required first.

## Template catalogue patterns referenced

The pipeline base is `templates/base/review-pipeline.yaml` — the four-step shape (review → human-decision → review-fix → documentation) that every prior phase review in this spec has used. Each of the four steps was composed from its respective template with light Phase 8-specific adaptation:

- **`review/prompt.md`** adapts `templates/review/phase-review.md`. The phase-review methodology is preserved verbatim — context loading procedure, analysis dimensions, task design assessment, process observations, template evolution analysis, severity categories, recommendation decision, three-section output format. Phase 8-specific focus areas were added: sub-phase evidence capture fidelity (verbatim capture, not summaries), decay audit classification defence, simulation lossiness acknowledgement, init bug as a Phase 5 gap signal, scope-containment post-bootstrap, and explicit A1 Assumption Validation Log update.

- **`review/human-decision.md`** adapts `templates/review/human-decision.md`. The three-gate structure (code findings, lessons, template catalogue) is preserved. The preamble is adapted to name Phase 8's end-of-content-phases character — REQUEST_CHANGES is preferred over deferring to the full-spec review when blocking issues surface, because remediation scoped to the phase that surfaced it is cleaner than cross-phase carry-over, and Phase 9 has its own substantive scope that should not absorb Phase 8's corrective work.

- **`review/review-fix.md`** adapts `templates/review/review-fix.md`. Most of the template is already generic. The Phase 8 adaptation opens with an explicit note on the documented semantic drift between the template (which historically re-asks the human for scope) and the actual pipeline (where human-decision handles scoping separately) — the subagent reads the human-decision handoff first and honours its scope rather than re-asking. The inline / task-creation / sub-phase assessment rubric is preserved; the adaptation notes that inline is the most likely Phase 8 path (routing-prose refinements, sweep-leak rewrites, decay-audit *rewrite* hits), task-creation may apply for init-route bugs, and sub-phase creation is unlikely since Phase 9 is already planned.

- **`documentation/prompt.md`** adapts `templates/documentation/review.md`. The review-documentation flow (read handoffs → write review-specific session → update progress index with `type: review` or `type: review-fix` → update task status per `task_status_intent` → craft commit message) is preserved. Phase 8 session-specific sections were added: sub-phase outcomes table, Assumption Validation Log update section, deferrals to Phase 9 / full-spec review. The commit-message guidance reinforces the project-memory-noted discipline of explicitly staging the review report file (`reviews/phase-8-review.md`) — a detail forgotten ~80% of the time per the user's memory — alongside the session and index updates.

No static context files are included. The review step uses the repository as its reading surface and a static context file would either duplicate what the spec and project-plan already carry or bias the review by pre-selecting what to look at.

## Validations rationale

The `validations` array is `[]` (empty). Review tasks do not run validation commands — their checks are the review itself. The four standard validation types were considered:

- `type-check` — omitted. Review tasks do not run the type-check command as a task-level validation; the review step itself may run `npm run type-check` as part of its Validation Results table, but that is internal to the review prompt, not a task-level pipeline check.
- `lint`, `test`, `build`, `php-test`, `browser` — all omitted for the same reason.

This matches the pattern across every prior phase-review task in this spec (`far-1-review` through `far-7-review`): empty validations array, review methodology internal to the review prompt.

## Prompt design choices

The four prompts are optimised for an end-of-content-phase review — the last chance to attach remediation to a phase before the spec hands off to backport work and closure. Key design choices:

- **The review prompt explicitly names Phase 8's signature assumption (A1).** The spec's Assumption Validation Log is the contract; A1 has been "Pending" since the spec was authored and Phase 8 is precisely when it gets tested. The review prompt requires checking whether A1's row was updated to reflect Phase 8's evidence (partial validation: trace passed; real-session proof deferred to post-spec use). A row still marked "Pending" when Phase 8 produced evidence is itself a Medium finding — the log is how future readers of the spec know which assumptions held.

- **Sub-phase evidence capture fidelity is a first-class review dimension.** The review prompt requires the evaluator's handoff to include verbatim `find` output, verbatim sweep output, verbatim traversal trace, and the full decay-audit classification table. Summarising these into prose defeats the purpose — the evidence *is* the deliverable, not the narrative about the evidence. A summarised sub-phase becomes a Medium finding with remediation being "re-run the sub-phase and capture output verbatim" or "re-read the handoff and reconstruct the evidence from the captured commands".

- **Init bug surfaced by bootstrap cycle is named as a Phase 5 gap signal.** Phase 5 was evaluator-first and passed on iteration 1 with the generator skipped. If Phase 8's re-execution of init surfaces behaviour Phase 5 missed, that does not invalidate Phase 5 (Phase 5 exercised init against an empty target and correctly verified that; a bug triggered only by a specific populated-target interaction would have been out of Phase 5's surface) — but it is worth flagging for the full-spec review's assumption-log and template-catalogue analysis. The review prompt names this explicitly so the reviewer asks the question rather than treating a Phase 8 init bug as Phase 8's problem alone.

- **Human-decision preamble anchors the "prefer REQUEST_CHANGES over deferral" discipline.** Without this guidance, a reviewer facing a Medium finding and a nearby full-spec review might be tempted to defer — "the full-spec review will catch it" is a plausible rationalisation. The preamble makes explicit that Phase 9 is backport work (not corrective) and that the full-spec review operates across the whole spec, not as a Phase 8 catch-all. Remediation scoped to the phase that surfaced it is the cleaner record.

- **Review-fix preamble names the template's semantic drift.** The current `review/review-fix.md` template assumes it scopes with the human itself; the real pipeline has the human-decision step doing that separately. Until the template is updated, the review-fix subagent for this task reads the human-decision handoff and honours its scope. The prompt names this explicitly so the subagent does not waste a round re-asking the human and so the handoff trail is consistent across phase reviews.

- **Documentation prompt reinforces the review-report-commit discipline.** Project memory records that the review report file gets forgotten in ~80% of commits. The documentation prompt names the file (`reviews/phase-8-review.md`) explicitly in the commit guidance and in the output-format checklist so the documentation agent stages it alongside the session and index updates.

Context files considered and excluded:

- The spec, project-plan, far-8-1 handoffs, composition-diagram, lessons index, review templates — all excluded from static context. The review prompt's context-loading procedure directs the review agent to read these at runtime via standard paths; embedding them as static context would freeze their state at task-creation time (drift-prone) and prejudice the review by pre-selecting material.

## Concerns and risks

Three risk surfaces worth surfacing:

1. **Semantic drift between review-fix template and actual pipeline**. The review-fix template still reads as though it owns scoping, but the pipeline's human-decision step owns scoping now. The Phase 8 review-fix prompt papers over this drift by explicitly naming it and directing the subagent to honour the human-decision handoff. A cleaner fix is to update `templates/review/review-fix.md` itself — this is a candidate Template Catalogue Recommendation for the review itself to surface, closing the drift permanently rather than per-task adaptation. If the review passes through without surfacing this, the drift persists into future phase reviews and remains a per-task adaptation tax.

2. **Simulation lossiness in A1's validation**. Phase 8's routing traversal is evidence-based, not a real fresh session. The review must update A1 to reflect the actual evidence (partial validation) rather than either over-claiming (marking it fully validated) or under-claiming (leaving it Pending). If the review under-claims, a future reader of the spec sees an unvalidated signature assumption despite evidence on file; if it over-claims, the spec represents a guarantee it cannot offer. Both are failures. The review prompt names the partial-validation framing explicitly, but the actual A1 edit is a reviewer judgment call.

3. **Compressed remediation time at end of spec**. Phase 8 is the last substantive content phase. If it surfaces a High finding that needs task-creation-path remediation (e.g., an init bug warranting its own task), the task runs in Phase 8 and Phase 9 does not start until that task passes. The reviewer may feel pressure to downgrade severity or defer to "Phase 9 can pick it up" — but Phase 9 is backport, not corrective. The review-fix prompt's complexity assessment rubric gives the review-fix agent a principled path (inline for small fixes, task-creation for larger, sub-phase only for interdependent work); the documentation prompt records deferrals explicitly so any carry-over is visible rather than silent.
