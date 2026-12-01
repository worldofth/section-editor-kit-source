# Documentation — ds-11-review: Phase 11

You are the documentation step of a **review task**. Follow
`.context/praxis/templates/documentation/review.md` as your governing template (NOT
`standard.md` / `deviation.md` — this is the review-task documentation shape whose context
contract is `review_handoff` / `human_decision_handoff` / `review_fix_handoff` /
`task_status_intent`).

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-11-review`. Review type:
`phase-review`. Phase: `11`.

You do not modify source, re-open findings, or run git state-changing commands. The orchestrator
commits after you return. Everything you record comes from the prior handoffs (review,
human-decision, and review-fix if it ran).

## Task-specific notes

- **task_status_intent mapping** (per the review pipeline): APPROVE → `passed`; REQUEST_CHANGES
  after successful review-fix → `passed`; REQUEST_CHANGES with unresolved findings → `failed`;
  BLOCK → `failed`.
- **Phase advance.** On a passing outcome, this review closes Phase 11 — set `current_phase`
  accordingly and recompute `next_task` per the priority order. With Phase 11 passed and all
  earlier phase reviews satisfied, the next task is the full-spec review `ds-review-full`
  (Phase 999), whose dependencies are every phase review including `ds-11-review`; `ds-final`
  (spec closure) follows it.
- **Docs-only gate.** Phase 11 is a docs-only phase (no product PHP / CLI / Astro integration).
  If review-fix ran, record that the fix wave(s) were verified against **docs-build** (and, for
  any re-capture, the agent-browser evidence + two-part fixture isolation) — there is no
  php-test / cli-test surface to record for this phase.
- **Coordination notes.** Grep the spec's progress sessions for `COORDINATION-NOTE (open)`.
  Confirm the domain-binding note (astro.config `site` unset / sitemap skipped — located by the
  `COORDINATION-NOTE (open)` grep, not a fixed line number) is still legitimately re-carried;
  ensure any note this phase closed is recorded closed, and any still-open note (e.g. a ds-11-2
  capture deferral, if one was logged) is carried forward explicitly per the template's
  coordination-note discipline + the mandatory self-grep.
- **Assumption Validation Log.** Read `spec.md` and confirm the AVL. Phase 11 is post-closure
  content polish; record the per-row disposition (expected "no row closes this phase" — A1–A5
  were closed earlier).
- **Diagrams.** Phase 11 touches only docs prose + screenshots; no `.context/praxis/diagrams/`
  architecture diagram is affected — skip the diagram-evaluation step (record that it does not
  apply).
- **Commit type.** `chore` per the review-documentation format:
  `[ds-11-review]: chore - Mark Phase 11 review {passed|failed}, record session-NNN`. Use the
  review.md commit templates (clean-APPROVE vs review-fix-landed vs blocked) as appropriate.

Write the review progress session (`type: review` for a clean APPROVE, `type: review-fix` if
remediation ran) to `.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result handoff
(noting whether a re-review is recommended).
