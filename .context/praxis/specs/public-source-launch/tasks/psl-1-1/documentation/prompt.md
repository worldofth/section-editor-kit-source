# Documentation: psl-1-1 — Baseline the global-sections flow and diagnose the InsertionPoint bug

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-1-1` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`; if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead. This task always records `D1` (the outcome decision, `pre_approved: true`, `budget_counted: false`), so expect the deviation format; it does not count against the budget, and `meta.deviation_tracking.sanctioned_count` takes it.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** `progress/index.yaml` currently has `last_session: 0`, so this is `session-001.md` unless the index says otherwise when you run. Write the `.md` first, then register it.
- **What to record.** The outcome letter and its evidence, quoted from the `## Outcome decision:` heading; the `## Browser baseline (A1 before-state)` section summarised with its screenshot and readback paths (psl-1-6 cites this when it flips A1); the section-picker finding; the `children`-field reachability finding.
- **Lessons.** The task's `lessons` array is `[three-outcome-diagnostic-framework, regression-not-reproducible-is-a-valid-outcome, data-layer-context-flow, bundle-rebuild-precondition-for-typescript-regressions, live-user-reproductions-belong-to-agent-browser-not-playwright]`. Set `lessons_applied` from the handoffs' evidence. `regression-not-reproducible-is-a-valid-outcome` applies only on Outcome B; otherwise say why it did not fire.
- **Status and index.** Set `psl-1-1` to `passed` or `failed` per `overall_status`. Set `next_task` to `psl-1-2` on pass (it depends only on psl-1-1). `current_phase` stays `1`.
- **AVL (Step 3a).** Run `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` and quote it. No row flips in this task: A1's validating evidence lands in psl-1-5 and psl-1-6 (lesson `flip-avl-row-at-validating-phase-not-closure`, split-evidence facet). Record that this task produced A1's before-state and that psl-1-6 flips the row.
- **Coordination notes (Step 3d).** Emit a line-start `COORDINATION-NOTE (open):` token only for a finding this task deferred:
  - if the `children`-field reload was recorded as not reachable from the UI, or reachable but out of this task's fix scope, address it to `psl-1-4` (its section-list registry feeds the same lookup);
  - if the generator set `decision: needed` (Outcome C needing registries), the orchestrator decides routing first; record the decision's result, and address a note to `psl-1-4` only if the orchestrator routed it there.
  Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count. Emit nothing if nothing was deferred, and say so.
- **Diagrams.** The task's `diagrams` array is empty; skip Step 4.
- **Commit message.** Outcome A or C with a fix: `[psl-1-1]: fix - Pass synthetic global config from InsertionPoint` (adjust the subject to the actual fix). Outcome B: `[psl-1-1]: test - Baseline global sections; insert bug not reproduced`. Keep the first line under 72 characters and leave `Co-Authored-By` as the literal `{orchestrator will substitute}`. Build the staging list mechanically per Step 5 (the whole `handoffs/` directory, including `screenshots/` and any `readback-*.json`, the session file, both indexes, and every changed source file from `git status --porcelain`).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
