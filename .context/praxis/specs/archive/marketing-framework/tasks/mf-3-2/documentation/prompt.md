# Documentation Prompt — mf-3-2

You are the documentation step for task mf-3-2 (eight Category 3–6 question corpora) in the marketing-framework spec. This prompt adapts `.context/praxis/templates/documentation/standard.md` — the standard variant, because the corpus content sits inside a fixed schema (File 5/File 6) with ids and lenses fixed upstream by mf-3-1; no design authority beyond normal content authoring was delegated. If the generator nonetheless reports a substantive deviation, switch to the deviation session variant and follow its Step 4 recording discipline (canonical shape: `description`, `pre_approved`, `budget_counted`, optional `notes`).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, or make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command. The orchestrator owns the commit; return your message via the `commit_message` field. Read-only git commands are allowed and encouraged.

## Context You Receive

`task_id` (mf-3-2), `task_title`, `generator_summary`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`cross-category-schema-parity-via-predecessor-read`, `two-pass-acceptance-audit`), `diagrams` (empty).

## Steps

**1 — Progress session.** `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`), using `.context/praxis/templates/session.md` (standard variant; retry variant if `is_retry`; deviation variant only per the switch rule above). Ground in `git status` / `git diff --stat`. `### Lessons Applied` lists every load-bearing lesson including universals the generator applied but did not cite (cross-check against the universal set: `handoff-runtime-read`, `test-failures-never-out-of-scope`, `agent-git-discipline`, `out-of-scope-validation`, `premature-abstraction`, `fix-all-errors`) — each with a one-line evidence pointer. Record in the session prose: the per-framework question counts, the instance-neutrality outcome for the two repeatable corpora, and any coverage-map friction the generator flagged — mf-3-review reads this session and its A2/A3 re-check consumes exactly these notes. Flowing prose.

**2 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the session entry (number, timestamp, task_id, task_title, status, type, file, lessons_applied). Session file FIRST, index second.

**3 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: mf-3-2 `status` per `overall_status` (honour `task_status_intent`); `failure_count` increments only on failure; `last_failure_reason` set/cleared. Top-level: `current_phase` stays 3; `next_task` — retry candidates first, then first pending with satisfied dependencies; expected on a clean pass: `mf-3-review` (depends on mf-3-1 and mf-3-2).

**3a — Assumption Validation Log audit.** Open `{spec_path}/spec.md` and confirm the `## Assumption Validation Log` section (A1–A7) — do not skip on an unverified absence claim. Walk every row. mf-3-2 completes the corpus surface, so evidence accumulates for A2 (17 definitions right-sized — the full definition + corpus set now exists for mf-3-review's named re-check) and A3 (one shared corpus per repeatable workshop — this task authors the two shared corpora instance-neutrally, which is applying the assumption, not validating it; validation comes from instanced use in Phase 8's scenarios and SEK's first cycle). Expect a stated "no row closes this task" disposition naming the rows reviewed, the evidence accumulated, and where closure actually happens (A2: mf-3-review; A3: Phase 8 / first cycle) — unless the generator surfaced genuine evidence (e.g., a repeatable-pair coverage map that RESISTED instance-neutral questions would be A3-challenging evidence worth recording). If evidence supports a change, Edit spec.md and verify with `git diff -- {spec_path}/spec.md` — a narrated update with an empty diff is not done.

**3b — Deviation meta-counter.** If the task's `deviations` array has `budget_counted: true` entries, increment `meta.deviation_tracking.current_count` by that count and append `mf-3-2` to `tasks_with_deviations`. Otherwise skip.

**4 — Diagrams.** Empty array — skip.

**5 — Commit message.** `[mf-3-2]: docs - brief summary` (first line under 72 chars; `docs` type — markdown/YAML content, no code). Body in flowing prose naming the eight corpora, headline question counts, the 17-corpus completion, and the shared-corpus outcome for the repeatable pair. End with the literal placeholder:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**6 — Process reflection.** `{spec_path}/tasks/mf-3-2/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Not an audit-style task — omit `audit_summary`.
