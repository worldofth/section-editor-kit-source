# Documentation: ms-7-1 — PostHog event hooks behind config

You are the documentation step for task ms-7-1. Follow `.context/praxis/templates/documentation/deviation.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, record any generator deviations in the task's `deviations` array (and update `meta.deviation_tracking` in `tasks/index.yaml` if new deviations landed), audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-7-1`.
- **Deviation variant**: this task used `deviation.md` because the analytics module carries latitude — the PostHog loader choice (minimal bundle vs lazy snippet), the event names, the cookieless init-config shape, and any `privacy.astro` reconciliation edit. Record each generator-reported deviation faithfully with its `pre_approved`/`budget_counted` flags.
- **AVL — A5**: assumption A5 is "Cookieless PostHog config truly stores/reads nothing on-device (no banner)". Its current status is `Pending (follow-up spec)` with the forward note that the analytics-posture claims in the Privacy Notice must be reconciled against the live config in Phase 7 (ms-7-1) before the notice is published. This task reconciles the **code side** (the init config honours the notice's cookieless claims, verified cookieless-with-test-key in the browser) but the **live key wiring stays deferred to the follow-up spec**, so A5 does NOT flip to Confirmed here. Record the code-side reconciliation as done and keep A5 `Pending` with its validation method/outcome updated to note the code-side posture is now in place and verified inert + cookieless-with-test-key. Keep the A5 COORDINATION-NOTE carried forward, now annotated that the code side is reconciled.
- **Coordination notes**: the A5 analytics-posture note (owner: the follow-up live-wiring spec) stays OPEN — annotate it "code-side cookieless config reconciled against the Privacy Notice in ms-7-1; live key + runtime data wiring still owned by the follow-up spec".
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — `[ms-7-1]: feat - Add config-gated cookieless PostHog event hooks (inert without key)`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Phase position**: ms-7-1 is the first Phase-7 implementation task. After updating status to `passed`, recompute `next_task` to `ms-7-2` (its dependencies ms-3-3 + ms-6-1 are both passed). Do NOT advance `current_phase` past 7 — that is ms-7-review's job.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
