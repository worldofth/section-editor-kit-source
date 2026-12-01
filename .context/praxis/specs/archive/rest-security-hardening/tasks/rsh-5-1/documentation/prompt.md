# Documentation — rsh-5-1: CSRF confirmation + readme DoS-responsibility docs

You are the documentation step for a standard task. The generator produced the CSRF/nonce confirmation evidence table, added the readme DoS-responsibility section, and (optionally) normalized the direct `$_POST` nonce reads the sweep surfaced (up to three); the evaluator ran `make test` and reviewed the deliverable. Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. You do NOT modify source code, run tests, make implementation decisions, or run any state-changing git command — the orchestrator owns commits.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-5-1`; `task_title` = "CSRF confirmation table on admin_post handlers + readme host/edge DoS-responsibility docs"; plus the generator summary, evaluator results, overall status, last session number, and the prescribed lessons / lessons applied.

## Task-specific guidance

1. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded) using the standard session template. Ground it in `git status` + `git diff --stat`. Record concretely: the CSRF confirmation result (all admin-action handlers verified nonce + capability; whether the sweep surfaced any handler beyond the plan's four — expect the `AdminPages` GET-nonce delete-config action), the readme DoS-responsibility section (host/edge stance + the `sek_migrations_sweep_chunk_size` filter with its `[1, 200]` clamp), and whether the optional `$_POST` nonce-read normalization was applied or skipped. Capture the final `make test` counts across both suites.

2. **Coordination-note closure** — this task closes the open COORDINATION-NOTE from rsh-3-review L3 (document the `sek_migrations_sweep_chunk_size` filter in the readme DoS-responsibility docs). Record explicitly in the session that the note is now closed, and — if this spec's convention is to carry coordination notes as greppable tokens — emit the closure as the canonical closed-token line so a downstream closure sweep sees it resolved (lesson `enumerate-then-reconcile-for-completeness-contracts`: a reconciliation must land in the durable greppable artefact, not only in prose). If the note was tracked only in the rsh-3-review report/session, note the closure there in prose.

3. **Lessons Applied** — this task prescribes `sweep-table-in-handoff` (weight 3). Record how the generator applied it (the per-handler nonce/cap evidence table made the CSRF confirmation auditable by structure). Also note the `enumerate-then-reconcile-for-completeness-contracts` discipline the generator applied to the handler surface (independent enumeration surfacing the un-planned fifth handler), even though it is not in the task's prescribed `lessons` array — it was the load-bearing completeness discipline.

4. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-5-1` `status` per `overall_status` / `task_status_intent`. `current_phase` is already `4` (or higher); do not lower it. Recompute `next_task` by the priority order. Note that **rsh-5-1 is NOT the phase boundary** — `rsh-5-2` (depends on `rsh-5-1`) is next, and `rsh-5-review` closes Phase 5. With rsh-5-1 passed, the next pending task whose dependencies are satisfied is `rsh-5-2`. Write that selection or the correct value per the priority order.

5. **Assumption Validation Log** — rsh-5-1 does not directly own any AVL row. Phase 5's escaping-hygiene framing touches A3 (save-time-only sanitization acceptable for v1), but that is rsh-5-2's surface, not this task's. Record no AVL change for rsh-5-1 unless the generator's evidence unexpectedly bears on a row (it should not). Do not manufacture an AVL edit.

6. **Diagrams** — the task's `diagrams` array is empty. No diagram models the CSRF/`admin_post` surface or the readme. Record none.

7. **Commit message** — use `docs` as the type: the load-bearing deliverable is the readme DoS-responsibility documentation plus the confirmation evidence (no production-behaviour change; any `$_POST` normalization is cosmetic hygiene). Format: `[rsh-5-1]: docs - <summary>`. If the generator applied the `$_POST` normalization and you judge `chore` a better fit for the combined change, `chore` is acceptable — but `docs` is the default given the readme is the primary output. Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder. First line under 72 chars.

8. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only, not documentation content).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
