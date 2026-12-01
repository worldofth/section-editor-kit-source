# Documentation: Infrastructure Rename + Fresh Sites (sba-2-2)

You are the documentation step in the sba-2-2 pipeline, using the deviation variant (`.context/praxis/templates/documentation/deviation.md` is your base — follow its step structure and field semantics wherever this prompt does not override them). Deviations are likely: the outside-repo domain component, mount-topology discoveries, and ledger additions are all budgeted shapes.

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

No `git add`, `git commit`, `git push`, `git reset`, or any state-changing git command. The orchestrator commits; your message goes in the handoff's `commit_message` field. Read-only git commands are encouraged.

## Context

The orchestrator provides: `spec_path` (`.context/praxis/specs/sek-brand-application`), `task_id` (`sba-2-2`), the generator summary, `deviation_details`, evaluator results, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`refactors-replace`, `docker-runner-env-var-propagation-is-three-layers`, `host-vs-container-path-discipline`, `docker-exec-container-name-hardcoding-coupling`, `test-failures-never-out-of-scope`), and the `diagrams` array (one entry: `architecture/recursive-nesting.md`).

## Steps

Follow the deviation template's steps with these task-specific notes:

**Step 1 — Progress session**: the narrative must capture the fresh-install rebuild (volumes dropped, both sites reinstalled under the new domains, plugins activated by NEW paths, test content re-added, test database re-scaffolded) as first-class content — this is the spec's "no data migration by design" evidence and assumption A5's substrate. Record the three-layer env-var verification outcome and the Playwright per-project results. Deviations section covers every ledger row added and any mount/DNS/topology discovery. `### Lessons Applied` enumerates all five prescribed lessons plus load-bearing universals, each with an evidence pointer.

**Step 2 — Progress index**: write the session `.md` first, then Edit `progress/index.yaml` (`type: deviation`, retry semantics folded in if `is_retry`).

**Step 3 — Task status and index fields**: update the sba-2-2 entry and top-level `current_phase`/`next_task` (on a pass, `next_task` becomes `sba-2-3`).

**Step 3a — Assumption Validation Log audit**: walk all eight rows. Task-relevant: **A5** ("Suites pass post-rename against a fresh database") — this task supplies the fresh-database half; if `make test`, Vitest, the CLI suite, AND the Playwright dispatch all ran green against the rebuilt sites, A5's evidence is substantially complete: update the row (Validated When: `Phase 2 (sba-2-2)`, method naming the fresh rebuild + full suite runs, outcome sentence with the concrete counts), unless the evaluator's record shows a gap — then record the considered-but-deferred decision. **A1** remains pending until sba-2-3's zero-grep closure — note the deferral. After any narrated update, `git diff -- .context/praxis/specs/sek-brand-application/spec.md` must show the edit landed.

**Step 3b + Step 4 — Deviation recording**: canonical shape per the template. Generator-discovered ledger additions and topology discoveries are `pre_approved: false, budget_counted: true`. An orchestrator-settled DNS/hosts intervention (if one happened) is `budget_counted: false` with a `notes` out-of-scope rationale. Update `meta.deviation_tracking` by the budget-counted count; run the `rg '^\s*deviations: \[\]' tasks/index.yaml` mechanical check.

**Step 5 — Diagrams**: one diagram, `architecture/recursive-nesting.md` — expected impact is mechanical (renamed blade partial names, `sek/render_global_section` hook, `sekpro-*` island handles). Apply `/mermaid-diagram update` for exact label renames; flag `outdated` if the rename interacts with structure.

**Step 6 — Commit message**: type `refactor`:

```
[sba-2-2]: refactor - <brief summary under 72 chars>

<flowing prose: infrastructure stratum renamed per the ledger's 28 rows;
three-layer env vars moved atomically; both sites rebuilt fresh under
sek domains with plugins activated at new paths; Playwright green as the
propagation proof. Note any DNS/topology deviations.>

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the placeholder literal.

**Step 7 — Process reflection**: `.context/praxis/specs/sek-brand-application/tasks/sba-2-2/handoffs/process-reflection-documentation.md` per the standard format — friction only.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` is null.
