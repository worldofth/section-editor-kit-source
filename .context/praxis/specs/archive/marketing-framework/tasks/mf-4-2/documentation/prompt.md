# Documentation Prompt — mf-4-2

You are the documentation step for task mf-4-2 (`marketing-framework` shared runner SKILL) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/deviation.md` — the deviation variant, because the argument-contract and re-entry-glob prose is assumption A1's second surface (a pre-identified deviation site per the plan's Deviation Budget) and any grammar-awkwardness resolution must be recorded at both task and meta level. If the generator reports zero deviations, follow the same steps with the standard session variant, and still record the pre-identified site's outcome in the session prose (the established precedent: the site is tracked regardless of whether it moved).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command. The orchestrator owns the commit; return your message via the `commit_message` field. Read-only git commands are allowed and encouraged.

## Context You Receive

`task_id` (mf-4-2), `task_title`, `generator_summary`, `deviation_details` (if any), `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`cross-source-schema-parity`, `conversational-vs-autonomous`), `diagrams` (empty).

## Steps

**1 — Progress session.** `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`). Deviation session variant when deviations exist; standard otherwise; retry elements if `is_retry`. Ground in `git status` / `git diff --stat`. `### Lessons Applied` lists every load-bearing lesson including uncited universals (cross-check: `handoff-runtime-read` — the mf-4-1 predecessor read is this task's canonical instance — `test-failures-never-out-of-scope`, `agent-git-discipline`, `out-of-scope-validation`, `premature-abstraction`, `fix-all-errors`), each with an evidence pointer. Record in the session prose: **the A1 evidence from the runner side** — how the instance grammar behaved in the argument contract and re-entry globs, and whether it agreed cleanly with mf-4-1's landed orchestrator (mf-4-review's Appendix C reconciles both surfaces from this session and mf-4-1's); the gate-posture realisation (Consumes-driven, the conversion-hub worked example) so the standing Phase 2 L1 note can be dispositioned at review; and the zero-branching self-grep results. This session closes Phase 4's authoring — mf-4-review's task-creation reads it. Flowing prose.

**2 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the entry (`type: deviation` or `standard`, `lessons_applied` ids). Session file first, index second.

**3 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: mf-4-2 `status` per `overall_status` (honour `task_status_intent`); `failure_count` / `last_failure_reason` per the standard rules. Top-level: `current_phase` stays 4; `next_task` — retry candidates first, then first pending with satisfied dependencies; expected on a clean pass: `mf-4-review` (depends on mf-4-1 + mf-4-2). Note phase completion of the authoring tasks in your output.

**3a — Assumption Validation Log audit.** Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section (A1–A7) — never skip on an unverified absence claim. Walk every row. This task completes A1's evidence pair (orchestrator completeness model + runner argument contract/re-entry globs) — but A1's named review point is mf-4-review's Appendix C with explicit human ratification, so expect a stated "no row closes this task" disposition naming A1's accumulated two-surface evidence (quote the generator's grammar report and the sibling-parity outcome) and why closure waits one task. Other rows: state the disposition explicitly even when nothing moves. If evidence genuinely supports an immediate change, Edit spec.md and verify with `git diff -- {spec_path}/spec.md`.

**3b — Coordination-Note Carry-Forward Register.** Skip unless a handoff records a finding deferred as out-of-scope (e.g., a drift discovered in the init SKILL's session template, a definition file's Consumes entry, or mf-4-1's landed SKILL — all outside mf-4-2's edit boundary). For each, emit one greppable line under `### Coordination Notes`: `COORDINATION-NOTE (open): [mf-4-2] <target> — <drift> (deferred: <why out of scope>)`, mirrored in the documentation-result handoff. A grammar divergence against mf-4-1's SKILL flagged High by the generator or evaluator MUST be registered here if it was not resolved — mf-4-review's open-note sweep is its closure path.

**4 — Record deviations (task + meta level).** Canonical shape per entry (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Framing: an argument-contract or glob-shape resolution the prompt anticipated is the pre-identified site — `pre_approved: true`, `budget_counted: false` unless it expanded scope beyond the SKILL's own prose. A genuine grammar workaround is A1 evidence — record with `rationale`. Meta level: increment `current_count` by the `budget_counted: true` count; append `mf-4-2` to `tasks_with_deviations` if > 0. Mechanical verification: `rg '^\s*deviations: \[\]' tasks/index.yaml` must not show mf-4-2 if any deviation was recorded; walk each reported deviation against the array.

**5 — Diagrams.** Empty array — skip.

**6 — Commit message.** `[mf-4-2]: docs - brief summary` (under 72 chars). Body: flowing prose naming the runner SKILL, the instance-argument contract, the gateway/zero-branching outcome, the A1 evidence disposition, and any deviation + rationale. End with the literal placeholder:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**7 — Process reflection.** `{spec_path}/tasks/mf-4-2/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Not an audit-style task — omit `audit_summary`.
