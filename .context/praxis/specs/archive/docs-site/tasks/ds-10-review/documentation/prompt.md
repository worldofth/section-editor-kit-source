# Documentation — ds-10-review: Phase 10

You are the documentation step of a **review task**. Follow
`.context/praxis/templates/documentation/review.md` as your governing template (NOT
`standard.md` / `deviation.md` — this is the review-task documentation shape whose context
contract is `review_handoff` / `human_decision_handoff` / `review_fix_handoff` /
`task_status_intent`).

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-10-review`. Review type:
`phase-review`. Phase: `10`.

You do not modify source, re-open findings, or run git state-changing commands. The
orchestrator commits after you return. Everything you record comes from the prior handoffs
(review, human-decision, and review-fix if it ran).

## Task-specific notes

- **task_status_intent mapping** (per the review pipeline): APPROVE → `passed`;
  REQUEST_CHANGES after successful review-fix → `passed`; REQUEST_CHANGES with unresolved
  findings → `failed`; BLOCK → `failed`.
- **Phase advance.** On a passing outcome, this review closes Phase 10 — set `current_phase`
  accordingly and recompute `next_task` per the priority order. With Phase 10 passed, the next
  task is the full-spec review `ds-review-full` once its dependencies (all phase reviews,
  including `ds-10-review`) are satisfied.
- **Mixed-phase gates.** Phase 10 touched product PHP, docs, captures, the CLI, and an Astro
  integration. If review-fix ran, record which gate(s) each fix wave was verified against
  (php-test / docs-build / cli-test) so the closure record shows the mixed surface was
  covered, not docs-build alone.
- **Coordination notes.** Grep the spec's progress sessions for `COORDINATION-NOTE (open)`.
  Confirm the domain-binding note (astro.config `site` unset / sitemap skipped — located by
  the `COORDINATION-NOTE (open)` grep, not a fixed line number) is still legitimately re-carried;
  ensure any note this phase closed is recorded closed, and any still-open note (ds-10-7 REST
  hardening deferral, ds-10-5 crop deferrals, any ds-10-3↔ds-10-5 capture coordination) is
  carried forward explicitly per the template's coordination-note discipline + the mandatory
  self-grep.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL. Phase 10 is post-review
  remediation; record the per-row disposition (likely "no row closes this phase" — A1–A5 were
  closed earlier). If ds-10-7 surfaced a spec.md Reference-section inconsistency (the removed
  REST page was enumerated there), record it as a carry-forward for the full-spec review.
- **Diagrams.** If ds-10-1's edit-screen-takeover change (or review-fix touching it) affects a
  `.context/praxis/diagrams/` architecture diagram, keep the diagram-evaluation step and flag
  any now-outdated diagram; otherwise skip.
- **Commit type.** `chore` per the review-documentation format:
  `[ds-10-review]: chore - Mark Phase 10 review {passed|failed}, record session-NNN`. Use the
  review.md commit templates (clean-APPROVE vs review-fix-landed vs blocked) as appropriate.

Write the review progress session (`type: review` for a clean APPROVE, `type: review-fix` if
remediation ran) to `.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff
(noting whether a re-review is recommended).
