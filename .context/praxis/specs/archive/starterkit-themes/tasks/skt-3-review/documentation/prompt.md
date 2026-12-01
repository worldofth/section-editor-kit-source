# Documentation — skt-3-review: Phase 3 review

You are the documentation step of a review task. Follow `.context/praxis/templates/documentation/review.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-3-review`. Task title: "Phase 3 review — theme-agnostic live preview". `review_type`: `phase-review`. `phase_number`: `3`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the outcome. You do NOT modify source, re-run tests, revisit findings, or run any state-changing git command — the orchestrator commits.

Follow the review template's Steps 1–7: read the prior handoffs; write the progress session (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict, findings by severity with fixed/deferred/skipped disposition, the human's three-gate decisions, remediation applied, and validation results; update the progress index; update this task's status per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`); advance the top-level `current_phase` to 3 and set `next_task`; evaluate diagrams if review-fix touched architectural code; craft the commit message; write the process reflection.

Task-specific handling:

1. **Open coordination notes.** The Phase 3 review swept for `COORDINATION-NOTE (open)` markers across the phase's progress sessions. Reflect the review's dispositions in the session, do not invent them: the skt-3-1 → skt-3-2/skt-3-3 primitive-contract note should be closed (consumed by the branch tasks); the skt-3-3 → skt-6-1 note about the classic `page.php` obligations (emit `wp_footer()` before a literal `</body>`; render sections via the plugin render primitive reading the override) stays `(open)` — its target task is in Phase 6. Carry the still-open note forward verbatim so Phase 6 inherits it.

2. **Assumption Validation Log.** `spec.md` has an Assumption Validation Log. Phase 3 advances **A1** ("render-mode selected by a theme-registered filter without regressing the Sage path") and **A2** ("`realpath()`-under-theme-base is sufficient traversal hardening"). Record the disposition the review's evidence supports: both are strongly advanced (both preview seams branch on `sek/render_mode`; the five-part hardening is unit-tested per vector; Sage-path tests green on both suites) but neither reaches `Confirmed` here — the spec's "How We'll Learn" pins their true validation to Phase 6's live classic-theme conformance crucible. Record A1/A2 as advanced / pending-Phase-6 (Validated When: Phase 3 unit tests; Method: PHPUnit resolver + rejection matrix + Sage-parity tests), not `Confirmed`. Do not overclaim beyond the review's evidence; after any narrated row edit run `git diff -- spec.md` to confirm it landed.

3. **`current_phase` advance and `next_task`.** Phase boundaries are crossed when the phase review passes — this step advances `current_phase` to 3. Recompute `next_task` per the priority order (retry candidates → next pending by phase with satisfied dependencies). After a clean Phase 3 review, the next pending task is `skt-4-1` (Phase 4, dependencies `[]`). This is a spec-designated review-trigger phase — note in the session that the "After Phase 3" review trigger has fired and is satisfied.

Commit type: `chore` per the review documentation template (`[skt-3-review]: chore - Mark Phase 3 review {passed|failed}, record session-NNN`). Use your actual model name in the `Co-Authored-By` line. First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
