# Task Creation Result — cef-8-review

## Task overview

cef-8-review is Phase 8's closing review task and the final review in the config-editor-fixes spec. It consumes the four Phase-8 execution tasks (cef-8-1 audit, cef-8-2 pre-authoring fixes, cef-8-3 Arc-B authoring, cef-8-4 round-trip verification) plus their deliverables (`cef-8-authoring-audit.md`, `arc-b-authoring-notes.md`, `arc-b-verification.md`) and produces `reviews/phase-8-review.md` plus a spec-closure readiness recommendation. The review is the last human-decision gate before `cef-final` runs. Its three decision gates (code findings, lessons, template catalogue) can: propagate cef-8-4's READY/BLOCKED/PARTIAL verdict into the APPROVE / REQUEST_CHANGES / BLOCK decision; author cef-8-5+ fix tasks inline via review-fix if the human scopes them; promote the novel Phase-8 patterns (audit-driven-scope, UI-authoring-audit) to the template catalogue if approved.

## Template catalogue patterns referenced

This is a review task using `.claude/templates/base/review-pipeline.yaml` as the base. Four steps: review (opus, `templates/review/phase-review.md`) → human-decision (main thread, no model, `templates/review/human-decision.md`) → review-fix (opus, optional, `templates/review/review-fix.md`) → documentation (haiku, `templates/documentation/review.md`).

The review prompt adapts `.claude/templates/review/phase-review.md` for Phase 8's specific shape. The adaptation injects:

- The four-task enumeration with complexity and validations annotated so the reviewer knows the shape upfront
- Phase 8-specific dimensions: audit integrity, pre-authoring fix batch outcome discipline (halt / no-op / standard fix batch justified by the audit), Arc-B authoring quality (coverage, bug-surfacing discipline, fixture isolation, common-options coverage), round-trip verification rigor (regression detection, HEADLINE F-4 check, browser-crash fallback adherence, spec-closure verdict consistency)
- Cross-cutting concerns: whether the config-editor surface was actually validated (the spec's primary goal); Arc-A fixture integrity throughout (cef-5-2 precedent); cef-8-5+ tasks authoring protocol; template catalogue recommendations for the novel patterns Phase 8 introduced
- Recommendation decision framework aligned to cef-8-4's spec-closure verdict: APPROVE if READY, APPROVE-with-deferral if PARTIAL with minor findings, REQUEST_CHANGES for regressions the human wants addressed inline, BLOCK for fundamental failures

The human-decision prompt adapts `.claude/templates/review/human-decision.md` with Phase-8-specific context: the cef-8-4 spec-closure verdict is explicitly surfaced in Decision 1 so the human sees it before deciding; Decision 3 pre-names the likely template catalogue promotions (`generator/ui-authoring-audit.md`, `generator/audit-driven-coordinated-fix.md`); the response-format instructions match the standard 3-gate pattern.

The review-fix prompt adapts `.claude/templates/review/review-fix.md` with Phase-8-specific considerations: how to author cef-8-5+ tasks inline (the task-creation path per the plan's placeholder cef-8-5+ entries), template selection per root cause (React component fix, save-path shape mismatch, Blade render fix, coordinated multi-field fix), spec-closure implications (when cef-final runs vs. waits), recommendation for re-review if non-trivial cef-8-5+ code landed.

The documentation prompt adapts `.claude/templates/documentation/review.md` for cef-8-review's specific role as the spec's closing review: spec-closure verdict propagation from cef-8-4 flows through the session, `next_task` typically becomes `cef-final` (unless cef-8-5+ tasks were authored), commit-message variants for APPROVE-clean / APPROVE-after-remediation / BLOCK.

## Validations rationale

cef-8-review is a review task — it has `validations: []` per the index entry. No mechanical checks apply to review tasks (the review's mechanical check is running validations as part of the review dimensions per phase-review.md; the review-fix step runs its own validation set). This matches every other review task in the spec (cef-1-review, cef-2-review, …, cef-7-review, cef-review-full).

## Prompt design choices

The review prompt is optimised for **Phase-8-specific focus areas + spec-closure verdict propagation + novel-pattern catalogue promotion**. Three specific adaptations beyond the standard phase-review template:

1. **Spec-closure verdict propagation.** The cef-8-4 verdict (READY / BLOCKED / PARTIAL) is the single most important input to the review's APPROVE / REQUEST_CHANGES / BLOCK recommendation. The prompt explicitly names this as the decision framework and lists the consistency rules (APPROVE + BLOCKED = inconsistent; BLOCK + READY = inconsistent; PARTIAL requires human rationale).

2. **Novel-pattern catalogue promotion.** Phase 8 introduced two novel patterns (audit-driven-scope cef-8-2; author-through-UI-audit cef-8-3; verification-vs-baseline cef-8-4 mirrors cef-7-7 so not quite novel). The prompt pre-names the catalogue promotion candidates so the reviewer can evaluate each and either propose or decline promotion. This is unusual — most review prompts leave catalogue evolution to the reviewer's discretion — but Phase 8 is a uniquely rich source of new patterns since it exercised a new surface end-to-end.

3. **Config-editor-surface-validation gate.** The cross-cutting concern "was the config-editor surface actually validated?" is the spec's primary existential question. Phase 7 validated render fidelity but explicitly skipped the config editor (per cef-7's scope boundary note). Phase 8 is the entire point of this spec. If Phase 8 inadvertently bypassed the config editor again (e.g., the generator fell back to file editing for too many fields), the spec's primary goal remains unvalidated. The prompt surfaces this as a gate — a Phase 8 that did not exercise the config editor end-to-end should not APPROVE.

The human-decision prompt is optimised for **explicit verdict presentation + scoped scale decisions**. The cef-8-4 verdict is surfaced in Decision 1 verbatim so the human doesn't have to cross-reference. Decision 3 pre-names the likely promotions but leaves room for the reviewer to add more.

The review-fix prompt is optimised for **cef-8-5+ authoring guidance + template-catalogue promotion mechanics + spec-closure-aware recommendations**. The cef-8-5+ authoring section names specific generator templates by root-cause pattern (React / PHP / Blade / coordinated). The catalogue promotion section references `composition-diagram.md` update mechanics from the base review-fix template. The spec-closure recommendations section notes when cef-final waits vs proceeds.

The documentation prompt is optimised for **spec-closure verdict in the session + next_task computation awareness**. The session explicitly names the spec-closure verdict so Phase-8-review is legible at a glance. The next_task computation handles the branch between `cef-final` (no cef-8-5+ authored) and the first cef-8-5 (inline tasks authored) correctly.

## Concerns and risks

- **Phase 8 is the spec's last phase; review stakes are high.** A sloppy Phase-8 review could APPROVE a genuinely broken Arc B (cef-8-4 regressions glossed, config-editor-surface-validation gate missed). The review prompt's emphasis on the cross-cutting concerns is explicit; the evaluator of the review prompt (none — review outputs go to the human, not to a downstream evaluator) cannot catch gloss. Mitigation: the review prompt's focus-area enumeration is exhaustive, and the human reads the report.

- **Novel-pattern catalogue promotion may be premature.** Phase 8 is the first instance of both `generator/ui-authoring-audit.md` and `generator/audit-driven-coordinated-fix.md` patterns. Per `premature-abstraction` lesson, promoting after a single instance may be too eager. The prompt lists them as candidates, not mandates; the human can Modify or Skip per Decision 3. If Phase 8 runs cleanly AND the patterns repeat in a future spec, promote at that point.

- **cef-8-5+ inline vs deferred authoring split.** If cef-8-4 surfaces 6 regressions, the human can either author all 6 as cef-8-5..cef-8-10 via review-fix's Task Creation Path (inline) OR defer to `/create-tasks` post-review-fix. The prompt offers both but doesn't force a choice; the review-fix agent follows the human's Decision 1 response. If the human says "REQUEST_CHANGES: author cef-8-5+ for the regressions", the agent uses the Task Creation Path. If the human says "REQUEST_CHANGES: fix H1 and M1 inline", the agent uses the Inline Path for those and defers the rest.

- **Spec closure under PARTIAL verdict.** The default is APPROVE-with-explicit-rationale, but some humans may prefer to escalate PARTIAL to REQUEST_CHANGES even for non-blocking findings. The prompt does not force either; it surfaces the tradeoff in Decision 1's "Note: APPROVE with PARTIAL requires explicit rationale".

- **Fixture integrity is a repeated risk in this spec.** cef-5-2 iteration 3 corrupted `content-22.yaml`; Phase 8 has two fixture-integrity gates (cef-8-3 and cef-8-4, both protect `kitchen-sink.yaml` and `kitchen-sink-arc-b.yaml`). The review prompt explicitly flags this as a cross-cutting concern; a Phase-8 corruption would be a Critical finding.

- **Lessons weight-up candidates.** Phase 8 applied `fixture-isolation-for-round-trip-tests`, `browser-crash-fallback-via-analysis`, `out-of-scope-validation`, `spec-assumed-URL-verification`, and `handoff-runtime-read` multiple times each. The review prompt flags these as weight-up candidates. The human's Decision 2 adjudicates. Weight-scale is 1-5; `fixture-isolation-for-round-trip-tests` is currently weight 2, `browser-crash-fallback-via-analysis` is weight 3 — both have room to grow if applied cleanly across Phase 8.

- **Review-fix pattern semantic drift.** The `templates/review/review-fix.md` assumes the review-fix agent scopes with the human; the Phase 8 pipeline has the human-decision step scope separately. The `meta-application` and review-pipeline compensating pattern applies: the orchestrator passes the human-decision handoff to review-fix alongside the review handoff. This is documented in the create-next-task skill and does not require additional prompt adaptation here.

- **No validations on the review task itself.** Standard for review tasks in this spec, but worth noting: if the review prompt produces a malformed report (e.g., missing required sections), there is no automated check before the human reads it. Mitigation: the phase-review.md template's output format is explicit; reviewers following it produce correct shape by construction.

## Revisions applied post-phase-review

- **M4 (reviewer vs human-decision authority)**: Reworded the "cef-8-5+ tasks are intentionally not yet authored" subsection of the review prompt to add an explicit "Separation of roles" paragraph: the review step produces findings + a recommendation; the human-decision step makes the final APPROVE / REQUEST_CHANGES / BLOCK call. The subsequent recommendation mapping now uses "Recommend X; rationale: Y" framing rather than directly prescribing the verdict.
