# Documentation — srf-final: Spec Completion

You are the documentation step for `srf-final`, the terminal task of the `string-registry-and-php-floor` spec. This adapts `.context/praxis/templates/documentation/standard.md` — read that template for the full flow. The generator migrated the spec's index entry from `active.yaml` to `completed.yaml`; the evaluator confirmed it. Record the outcome and close the spec's task ledger.

Spec path: `.context/praxis/specs/string-registry-and-php-floor/`. Working directory: `/data/projects/wp-component-editor/`.

You do not modify source, YAML indexes, diagrams, or specs beyond the progress/task-index bookkeeping this step owns. You do not run git staging/commit commands — the orchestrator commits. You do not re-do or reverse the migration. `cat`/`sed`/`rg` do not satisfy the Read-before-Edit precondition; Read each file before editing it.

## What to do

1. **Progress session (Step 1).** Next session = `last_session + 1` (recompute from `progress/index.yaml`; the srf-review-full documentation step will have written the prior session). Write `progress/session-{NNN}.md` using the standard session template. Ground it in `git status` / `git diff --stat`: the generator edited `active.yaml` (the `string-registry-and-php-floor` entry removed, `rest-security-hardening` retained — the active list is NOT empty) and `completed.yaml` (entry appended). Record that this is the spec's terminal task — the `active → completed` migration confirmed ready by the srf-review-full full-spec review. Note in the prose that the spec folder is **retained at its live location** and that physical archival to `.context/praxis/specs/archive/string-registry-and-php-floor/` remains a deliberate post-closure housekeeping `git mv` (Option-1 scoping — not this task's job). The `lessons` array is empty, so omit the Lessons Applied section.

2. **Progress index (Step 2).** Write the `.md` first, then Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry (`task_id: srf-final`, `status: passed`, `type: standard`, `file: session-{NNN}.md`, `lessons_applied: []`).

3. **Task status + index fields (Step 3).** In `tasks/index.yaml`, set `srf-final` `status: passed`, leave `failure_count` unchanged, clear `last_failure_reason`. Top-level fields: `current_phase` stays at its current value (`srf-final`'s phase is 999, the closure phase; do not treat 999 as an implementation-phase advance unless the prior close already set it). Recompute `next_task`: with `srf-final` passed, every task in the SRF index is now `passed` (or `superseded`), so set `next_task: null`. This is spec completion — note in your output that all six phases plus the closure phase are now complete.

4. **Assumption Validation Log audit (Step 3a).** This is a no-op transition. A5 — the one AVL row left Pending across the implementation phases — was dispositioned by the srf-review-full full-spec review, and A1/A4/A6 were closed/reinforced by close of the implementation phases; `srf-final` produces no new assumption evidence (it is a bookkeeping migration). Do NOT edit any AVL row. Use the plain-substring preflight `rg -n 'Assumption Validation Log' spec.md` before any "no AVL" claim. Record in your handoff's "Assumption Log audit" notes block that all six rows were considered, none transitioned, and why (already terminal; this task carries no assumption evidence). Because you narrate no row update, the Step-3a `git diff -- spec.md` verification should show NO change to `spec.md` — and `spec.md` must not be edited by this step.

5. **Deviation meta-counter (Step 3b).** Skip — this task's `deviations` array is expected empty (mechanical migration). If the generator recorded any `budget_counted: true` deviation, apply the counter update per the template; otherwise no change.

6. **Diagrams (Step 4).** Skip — `srf-final`'s `diagrams` array is empty.

7. **Commit message (Step 5).** Use `[srf-final]: chore - Complete string-registry-and-php-floor; migrate active → completed` (first line under 72 chars). Flowing-prose body: the spec is complete across all six phases plus the closure phase; the index entry moved from `active.yaml` (with `rest-security-hardening` retained as the remaining active spec) to `completed.yaml`; the full-spec review (srf-review-full) passed before this migration; the spec folder is retained in place with physical archival to `archive/` left as a follow-up housekeeping step. Leave the `Co-Authored-By:` line as the literal placeholder `{orchestrator will substitute}`.

8. **Process reflection (Step 6).** Write `handoffs/process-reflection-documentation.md` per the process-reflection template.

Return results in the documentation-result handoff format: final task status (`passed`), the top-level index fields (`current_phase` unchanged, `next_task` null), the commit message, the note that the spec is now complete and that archival to `archive/` remains a post-closure housekeeping step, and the audit-summary block set to `null` (this is not an audit-style task).
