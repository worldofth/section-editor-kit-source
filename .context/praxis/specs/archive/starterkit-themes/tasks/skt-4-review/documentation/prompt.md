# Documentation — skt-4-review: Phase 4 review

You are the documentation step of a review task. Follow `.context/praxis/templates/documentation/review.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-4-review`. Task title: "Phase 4 review — vocabulary + shared assets". `review_type`: `phase-review`. `phase_number`: `4`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the outcome. You do NOT modify source/deliverables, re-run gates, revisit findings, or run any state-changing git command — the orchestrator commits.

Follow the review template's Steps 1–7: read the prior handoffs; write the progress session (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict, findings by severity with fixed/deferred/skipped disposition, the human's three-gate decisions, remediation applied, and validation results; update the progress index; update this task's status per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`); advance the top-level `current_phase` to 4 and set `next_task`; craft the commit message; write the process reflection.

Task-specific handling:

1. **Open coordination notes.** The Phase 4 review swept for `COORDINATION-NOTE (open)` markers across the phase's progress sessions. Reflect the review's dispositions in the session, do not invent them: any skt-4-1 note naming Phase 5/6 as consumers of a canonical data shape stays `(open)` — its target tasks are in Phases 5/6. Carry still-open notes forward verbatim so the later phases inherit them.

2. **Assumption Validation Log.** `spec.md` has an Assumption Validation Log. Phase 4 advances **A8** ("Block 12 holds with `global-section` removed — `sections` + `shortcode` + `link`"): the reworked field set is formalized on paper in the vocabulary doc, but A8's confidence is resolved empirically in Phase 5 where block 12 is browser-built against its pinned design. Record A8 as **partially advanced / pending-Phase-5** (Validated When: Phase 4 vocabulary formalization; Method: field-set rework in the canonical doc), NOT `Confirmed`. Phase 4 also lays GROUNDWORK for **A4** (demo images pinned for the eventual static-map + screenshot showcase) and **A6** (the comment convention is now documented, but its "stays accurate without a checker" claim is exercised in Phases 5/6) — note these as unchanged/groundwork, do not flip them. After any narrated row edit run `git diff -- spec.md` to confirm it landed; if no row edit is warranted, record that decision in the Assumption Log notes block.

3. **`current_phase` advance and `next_task`.** Phase boundaries are crossed when the phase review passes — this step advances `current_phase` to 4. Recompute `next_task` per the priority order (retry candidates → next pending by phase with satisfied dependencies). After a clean Phase 4 review, the next pending task is `skt-5-1` (Phase 5, dependencies `[skt-1-3, skt-4-1, skt-4-2, skt-4-4]` — all passed; note skt-5-1 does not depend on skt-4-3). Phase 4 is NOT a spec-designated review trigger — do not claim a review-trigger firing; this is a routine per-phase gate.

Commit type: `chore` per the review documentation template (`[skt-4-review]: chore - Mark Phase 4 review {passed|failed}, record session-NNN`). Use your actual model name in the `Co-Authored-By` line. First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
