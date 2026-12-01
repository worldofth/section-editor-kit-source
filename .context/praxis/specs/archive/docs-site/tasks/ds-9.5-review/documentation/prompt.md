# Documentation — ds-9.5-review: Phase 9.5

You are the documentation step of a **review task**. Follow
`.context/praxis/templates/documentation/review.md` as your governing template (NOT
`standard.md` / `deviation.md` — this is the review-task documentation shape whose context
contract is `review_handoff` / `human_decision_handoff` / `review_fix_handoff` /
`task_status_intent`).

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-9.5-review`. Review type:
`phase-review`. Phase: `9.5`.

You do not modify source, re-open findings, or run git state-changing commands. The
orchestrator commits after you return. Everything you record comes from the prior
handoffs (review, human-decision, and review-fix if it ran).

## Task-specific notes

- **task_status_intent mapping** (per the review pipeline): APPROVE → `passed`;
  REQUEST_CHANGES after successful review-fix → `passed`; REQUEST_CHANGES with unresolved
  findings → `failed`; BLOCK → `failed`.
- **Phase advance.** On a passing outcome, this review closes Phase 9.5 — set
  `current_phase` accordingly and recompute `next_task` per the priority order. With
  Phase 9.5 passed, the next task is the full-spec review `ds-review-full` once its
  dependencies (all phase reviews including `ds-9.5-review`) are satisfied.
- **Coordination notes.** Confirm the review dispositioned any open `COORDINATION-NOTE
  (open)` across the spec's progress sessions (notably ds-4-2's two notes, expected closed
  by ds-9.5-4). If the review or review-fix closed any, ensure the closure is recorded;
  if any remain open, carry them forward explicitly per the template's coordination-note
  discipline and the mandatory self-grep.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL. Phase 9.5 is content
  completion; record the per-row disposition (which rows this phase's evidence touches, if
  any — likely "no row closes this phase" since A1–A5 were closed in earlier phases).
- **Diagrams:** none associated — skip unless review-fix touched diagram-bearing content
  (it will not for a docs phase).
- **Commit type.** `chore` per the review-documentation format: `[ds-9.5-review]: chore -
  Mark Phase 9.5 review {passed|failed}, record session-NNN`. Use the review.md commit
  templates (clean-APPROVE vs review-fix-landed vs blocked) as appropriate.

Write the review progress session (`type: review` for a clean APPROVE, `type: review-fix`
if remediation ran) to `.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result
handoff (noting whether a re-review is recommended).
