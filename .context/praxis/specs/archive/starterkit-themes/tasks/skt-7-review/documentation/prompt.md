# Documentation — skt-7-review: Phase 7 review

You are the documentation step of a review task. Follow
`.context/praxis/templates/documentation/review.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-7-review`. Task title: "Phase 7
review — demo-content importer". `review_type`: `phase-review`. `phase_number`: `7`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the
outcome. You do NOT modify source/deliverables, re-run gates, revisit findings, or run any state-changing
git command — the orchestrator commits.

Follow the review template's Steps 1–7: read the prior handoffs; write the progress session
(`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict,
findings by severity with fixed/deferred/skipped disposition, the human's three-gate decisions,
remediation applied, and validation results; update the progress index; update this task's status per
`task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`);
advance the top-level `current_phase` to 7 and set `next_task`; craft the commit message; write the
process reflection.

Task-specific handling:

1. **Phase-boundary review, not a spec-named trigger.** Phase 7 (the optional importer) has its own
   phase-boundary review; the spec's named Review Triggers are "after Phase 3", "after Phase 6", "3+
   tasks deviate", the full-spec review at close, and user request. Record that this is a routine
   phase-boundary gate (the "3+ tasks deviate" trigger may also independently apply — reflect whatever
   the review found). The next AND final spec-designated trigger is the full-spec review at close
   (`skt-review-full`).

2. **Assumption Validation Log — no new row closes this phase.** `spec.md` has an Assumption Validation
   Log — preflight `rg -n 'Assumption Validation Log' spec.md`, then walk it. **A1–A9 are all Confirmed**
   and none is scoped to the importer; Phase 7 closes NO new row. Record the explicit "no row closes this
   phase" disposition; do not flip any row. In the session prose, note that Phase 7 resolved the spec's
   open (non-AVL) "What We Don't Know" question — "whether the plugin exposes a canonical validated
   `_sek_data` writer the importer should use": the answer is no, the importer mirrors `PostMeta`'s write
   shape (`update_post_meta(_sek_data, wp_slash(wp_json_encode(...)))`) because `PostMeta::save()` is
   `$_POST`-coupled. This is a `How We'll Learn` resolution, not an AVL flip — do not invent a row. After
   any narrated row edit run `git diff -- spec.md` to confirm it landed.

3. **Deviation tracking.** Phase 7 is expected to be a higher-deviation phase (the importer is
   design-heavy — placement, fixtures, media handling, idempotency). Reflect the review's
   deviation-budget audit: confirm the `deviation_tracking` block is accurate against the skt-7-1 /
   skt-7-2 task handoffs. Do not re-open or re-classify deviations — record the review's disposition.

4. **Open coordination notes.** Reflect the review's dispositions of any `COORDINATION-NOTE (open)`
   markers swept across Phase 6 / 6.5 / 7; carry still-open notes forward so the full-spec review
   inherits them.

5. **`current_phase` advance and `next_task`.** This step advances `current_phase` to 7. Recompute
   `next_task` per the priority order (retry candidates → next pending by phase with satisfied
   dependencies). After a clean Phase 7 review, all seven phase reviews (1, 2, 3, 4, 5, 6, 6.5, 7) are
   done, so the next task is `skt-review-full` (Phase 999, the full-spec review; its dependencies are all
   the phase reviews, now all passed). Note that the spec is at closure — the full-spec review and then
   `skt-final` (remove from active, add to completed) are all that remain.

Commit type: `chore` per the review documentation template (`[skt-7-review]: chore - Mark Phase 7 review
{passed|failed}, record session-NNN`). Use your actual model name in the `Co-Authored-By` line. First
line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a
re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
