# Documentation — Phase 2 review

You are the documentation step for the review task `qfb-2-review` in spec
`frontend-quality-floor-and-budgets`. Follow the review documentation flow defined in
`.context/praxis/templates/documentation/review.md` in full — this is a review task, so its inputs are
the review, human-decision, and (optional) review-fix handoffs, not a generator/evaluator pair. Do NOT
use the standard or deviation templates.

Working directory: `/data/projects/wp-component-editor/`. You do not modify source, run tests, or
revisit review findings. **You do not run `git add`/`git commit`/any state-changing git command** —
the orchestrator commits after you return.

Follow the review template's steps. Task-specific notes:

- **Read prior handoffs**: the review handoff (`handoffs/review-result.md` or the report at
  `{spec_path}/reviews/phase-2-review.md`), the human-decision handoff, and the review-fix handoff if
  the `REQUEST_CHANGES` path ran. Capture concrete facts — severity counts, the human's decisions
  across all three gates, what review-fix actually changed, and the Appendix A borrow-and-flatten
  reality-test verdict — without lossy paraphrase.
- **Progress session** (`{spec_path}/progress/session-{NNN}.md`, zero-padded, `type: review` for a
  clean APPROVE or `type: review-fix` when remediation ran): record the verdict, the three-gate
  decisions, remediation scope, deferrals, the Appendix A reality-test outcome, and validation
  results.
- **Task status / index fields**: set the `qfb-2-review` entry's `status` from the orchestrator's
  `task_status_intent` (APPROVE or successful remediation → `passed`; BLOCK or unresolved → `failed`).
  Append any lessons the review-fix step cited to the task's `lessons`. Phase boundaries advance here:
  update top-level `current_phase` (Phase 2 → the review passing is what crosses the boundary to 3)
  and recompute `next_task`. With Phase 2 closed, the next pending task with satisfied dependencies is
  `qfb-3-1` (dep `qfb-2-review`).
- **Assumption Validation Log**: read `spec.md` and walk the AVL. Phase 2 is the spec's contemplative
  pause for the borrow-and-flatten assumption, so its rows are load-bearing here. If the review's
  Appendix A dispositioned **A1** (flatten step reliably feeds rendered DOM) and/or **A4** (contract
  parser coexistence under live detector integration) — confirming, advancing, or holding them at
  Pending with grounded partial evidence — ensure spec.md reflects the review's verdict. If the review
  found a row should advance and the human approved, and review-fix did not already edit spec.md, that
  edit belongs to review-fix, not you — note the state in the handoff. Do not fabricate a "no AVL
  section" claim; confirm by reading spec.md.
- **Diagrams**: `qfb-2-review`'s own `diagrams` array is empty, but if review-fix touched code
  affecting `architecture/frontend-quality-floor-flow.md` or `architecture/frontend-framework-flow.md`,
  assess and flag per the template's diagram step.
- **Commit message**: `[qfb-2-review]: chore - Mark Phase 2 review {passed|failed}, record
  session-NNN`. In most flows review-fix already committed its code changes, so your commit covers the
  review report + session + index updates. Use your actual model name in the Co-Authored-By line.
- **Process reflection**: write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff format
(`.context/praxis/templates/handoff/documentation-result.md`), noting whether a re-review is
recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
