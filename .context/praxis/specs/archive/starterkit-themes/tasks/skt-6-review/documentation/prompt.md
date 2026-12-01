# Documentation — skt-6-review: Phase 6 review

You are the documentation step of a review task. Follow
`.context/praxis/templates/documentation/review.md` in full. This prompt supplies task-specific
context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-6-review`. Task title:
"Phase 6 review — classic PHP starter kit + preview conformance". `review_type`: `phase-review`.
`phase_number`: `6`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record
the outcome. You do NOT modify source/deliverables, re-run gates, revisit findings, or run any
state-changing git command — the orchestrator commits.

Follow the review template's Steps 1–7: read the prior handoffs; write the progress session
(`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the
verdict, findings by severity with fixed/deferred/skipped disposition, the human's three-gate
decisions, remediation applied, and validation results; update the progress index; update this
task's status per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK
or unresolved → `failed`); advance the top-level `current_phase` to 6 and set `next_task`; craft
the commit message; write the process reflection.

Task-specific handling:

1. **Spec-designated review trigger.** Unlike Phase 5 (a routine gate), Phase 6 IS a spec-
   designated review trigger ("After Phase 6 — the classic kit — the live preview conformance
   crucible"). Record the trigger firing. The next spec-designated trigger is the full-spec review
   at close (`skt-review-full`).

2. **Assumption Validation Log — this is the phase that closes the most rows.** `spec.md` has an
   Assumption Validation Log — preflight `rg -n 'Assumption Validation Log' spec.md`, then walk
   it. Record each from the review + the Phase 6 task evidence, and after any narrated row edit
   run `git diff -- spec.md` to confirm it landed:
   - **A1** ("render-mode selected by an explicit theme-registered filter without regressing the
     Sage path") → **Confirmed** if the review upheld the classic theme's live filter flip AND
     the Sage path stayed unregressed (Sage-path PHPUnit green). This was Pending since Phase 3;
     Phase 6 is its live closure.
   - **A2** ("`realpath()`-under-theme-base gate is sufficient traversal hardening") → **Confirmed**
     if the review upheld live rejection of traversal vectors against the per-section include path.
     Pending since Phase 3; Phase 6 is its live closure.
   - **A5** ("shipping pre-compiled Tailwind assets makes the classic theme build-optional") →
     **Confirmed** if the classic theme rendered from shipped/committed assets with no build step;
     otherwise record the gap and disposition.
   - **A3** ("two themes stay in parity via parallel hand-authoring") → **Confirmed** if the
     twelve classic templates render at parity with their Sage twins (byte-symmetric field access,
     matching output) per the review's cross-engine parity table; a Refined/Challenged outcome is
     legitimate if a pair diverged. A3 must NOT remain Pending after Phase 6 — both kits now exist.
   - **A6** ("terse header comments stay accurate without a checker") → **Confirmed** if the review
     upheld that the twelve classic templates carry accurate, terse three-part comments consistent
     with the Sage twins; disposition per the evidence. Phase 6 is the dual-engine crucible A6 was
     waiting for — do not leave it Pending without stating why.
   - **A4** / **A8** — already Confirmed on the Sage side; record the classic-side reinforcing
     evidence (static-map zero-key render; callout three-field set + cta embed) without re-opening.
   If a row's evidence does not support a change, record the decision in the Assumption Log notes
   block rather than flipping silently.

3. **Deviation tracking.** Phase 6 was budgeted as the heaviest-deviation phase. Reflect the
   review's deviation-budget audit in the session: confirm the `deviation_tracking` block's
   `current_count` + `tasks_with_deviations` are accurate against the Phase 6 task handoffs, and
   note whether the running total tracked the plan's "weighted toward Phase 6" expectation. Do not
   re-open or re-classify deviations — record the review's disposition.

4. **Open coordination notes.** Reflect the review's dispositions of any `COORDINATION-NOTE (open)`
   markers swept across Phase 6 (and any carried from Phase 5); carry still-open notes forward so
   Phase 7 / the full-spec review inherits them.

5. **`current_phase` advance and `next_task`.** Phase boundaries are crossed when the phase review
   passes — this step advances `current_phase` to 6. Recompute `next_task` per the priority order
   (retry candidates → next pending by phase with satisfied dependencies). After a clean Phase 6
   review, the next pending task is `skt-7-1` (Phase 7, the optional demo-content importer;
   dependencies `[skt-4-3, skt-5-6, skt-6-5]` — all passed). Note that Phase 7 is optional per the
   spec/plan; do not skip it silently, but flag that it is optional so the human can decide whether
   to proceed to Phase 7 or move toward closure.

Commit type: `chore` per the review documentation template (`[skt-6-review]: chore - Mark Phase 6
review {passed|failed}, record session-NNN`). Use your actual model name in the `Co-Authored-By`
line. First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting
whether a re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
