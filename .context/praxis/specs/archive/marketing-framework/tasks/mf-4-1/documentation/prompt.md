# Documentation Prompt — mf-4-1

You are the documentation step for task mf-4-1 (`marketing` orchestrator SKILL) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/deviation.md` — the deviation variant, because the plan's Deviation Budget pre-identifies the completeness-model prose as a likely deviation site (assumption A1: the `--{instance-id}` grammar's first reality test) and any grammar-awkwardness resolution must be recorded at both task and meta level. If the generator reports zero deviations, follow the same steps with the standard session variant, and still record the pre-identified site's outcome in the session prose (the established mf-1-3 / mf-2-1 / mf-3-1 precedent: the site is tracked regardless of whether it moved).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command. The orchestrator owns the commit; return your message via the `commit_message` field. Read-only git commands are allowed and encouraged.

## Context You Receive

`task_id` (mf-4-1), `task_title`, `generator_summary`, `deviation_details` (if any), `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`cross-source-schema-parity`, `conversational-vs-autonomous`), `diagrams` (empty).

## Steps

**1 — Progress session.** `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`). Use the deviation session variant from `.context/praxis/templates/session.md` when deviations exist; standard variant otherwise; incorporate retry elements if `is_retry`. Ground in `git status` / `git diff --stat`. `### Lessons Applied` lists every load-bearing lesson including universals the generator applied but did not cite (cross-check against: `handoff-runtime-read`, `test-failures-never-out-of-scope`, `agent-git-discipline`, `out-of-scope-validation`, `premature-abstraction`, `fix-all-errors`) — each with a one-line evidence pointer. Record in the session prose: **the A1 evidence** — how the instance grammar behaved in the completeness-model prose (parsed cleanly / read awkwardly / required a resolution), stated concretely, because mf-4-2's generator and mf-4-review's Appendix C both read this session; and the cadence-machinery design resolutions (the log-cadence read, the glob-derived instance universe) so Phase 5's authors inherit them. Flowing prose.

**2 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the entry with `type: deviation` (or `standard`), `lessons_applied` ids. Session file first, index second.

**3 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: mf-4-1 `status` per `overall_status` (honour `task_status_intent`); `failure_count` increments only on failure; `last_failure_reason` set/cleared. Top-level: `current_phase` becomes 4 if not already; `next_task` — retry candidates first, then first pending with satisfied dependencies; expected on a clean pass: `mf-4-2` (depends on mf-4-1).

**3a — Assumption Validation Log audit.** Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section (A1–A7) — do not skip on an unverified absence claim. Walk every row. This task produces the FIRST evidence for **A1** (instance grammar parses cleanly in the orchestrator's completeness model) and accumulating evidence for **A5** (pull-based temporal awareness suffices) — but A1's named review point is the post-Phase-4 review trigger that mf-4-review's Appendix C executes with human ratification, and A5's real test is Phase 8's pinned-date scenarios, so expect a stated "no row closes this task" disposition naming the rows reviewed, the evidence accumulated (quote the generator's grammar-behaviour report), and why closure waits. If evidence genuinely supports an immediate change (e.g., the generator demonstrated the grammar is unambiguous AND the evaluator independently confirmed), Edit spec.md and verify with `git diff -- {spec_path}/spec.md` — a narrated update with an empty diff is not done.

**3b — Coordination-Note Carry-Forward Register.** Skip unless the generator or evaluator handoff records a finding deferred as out-of-scope (a cross-file drift whose target file lies outside mf-4-1's edit boundary — e.g., a contradiction discovered in the init SKILL's templates or a definition file). For each, emit one greppable line under `### Coordination Notes` in the session: `COORDINATION-NOTE (open): [mf-4-1] <target> — <drift> (deferred: <why out of scope>)`, and surface the same line(s) in the documentation-result handoff. Do not invent a closure — the note stays `(open)` until mf-4-review or a later task with edit authority resolves it.

**4 — Record deviations (task + meta level).** For each deviation the generator reported, append an entry to mf-4-1's `deviations` array using the canonical shape (`description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`). Framing guidance: a completeness-model or cadence-read resolution the prompt anticipated (the log-cadence bounded read, the glob-derived instance universe) is the pre-identified site — `pre_approved: true`, `budget_counted: false` (planner-anticipated latitude) unless it expanded scope beyond the SKILL's own prose (then count it). A genuine grammar-awkwardness workaround IS A1 evidence — record it faithfully with `rationale`. Then the meta level: increment `meta.deviation_tracking.current_count` by the number of `budget_counted: true` entries and append `mf-4-1` to `tasks_with_deviations` if that number is > 0. Mechanical verification: `rg '^\s*deviations: \[\]' tasks/index.yaml` must not show mf-4-1 if any deviation was recorded; walk each reported deviation against the task-level array.

**5 — Diagrams.** Empty array — skip.

**6 — Commit message.** `[mf-4-1]: docs - brief summary` (under 72 chars). Body: flowing prose naming the orchestrator SKILL, the two marketing extensions (cadence machinery, per-instance completeness), the A1 evidence disposition, and any deviation + rationale. End with the literal placeholder:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**7 — Process reflection.** `{spec_path}/tasks/mf-4-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Not an audit-style task — omit `audit_summary`.
