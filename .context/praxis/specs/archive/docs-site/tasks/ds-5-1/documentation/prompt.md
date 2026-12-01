# Documentation — ds-5-1: Getting Started + Core Concepts

You are the documentation step for ds-5-1. Follow the **deviation** documentation flow
(`.context/praxis/templates/documentation/deviation.md`) — a first live walkthrough
reproduction predictably surfaces environment friction (docker bring-up, `make
permalinks`, demo seeding, possible step deferral) recorded as deviations, and this is the
phase that closes AVL row A4. If the generator reports no deviations, record "no
deviation" and proceed; still perform the A4 audit below.

Read `documentation/deviation.md` and follow its steps. This prompt names the
task-specific bindings.

## Context you receive

- `spec_path`: `.context/praxis/specs/docs-site`
- `task_id`: `ds-5-1`
- `task_title`: "Content — Getting Started + Core Concepts; getting-started walkthrough validated live against starterkit-classic (fixture reverted)"
- generator_summary, evaluator_results, overall_status, last_session, is_retry,
  lessons_applied, prescribed_lessons, diagrams (empty)

## Task-specific bindings

1. **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`,
   zero-padded): use the deviation session variant if the generator reported a deviation,
   otherwise the standard variant. Ground it in `git status` + `git diff --stat`: the
   diff should show the eight content pages and the task-folder handoffs — and NO change
   to `site/web/app/themes/starterkit-classic/` (the throwaway fixture was authored then
   reverted, netting zero). Record the live-walkthrough outcome (section appeared in the
   picker + rendered; fixture reverted clean). Include a `### Lessons Applied` section
   naming `fixture-isolation-for-round-trip-tests` and
   `live-user-reproductions-belong-to-agent-browser-not-playwright` plus any load-bearing
   universals (`test-failures-never-out-of-scope` for the docs-build gate).

2. **Progress index** (`{spec_path}/progress/index.yaml`): write the `.md` first, then
   Edit the index (increment `total_sessions`, update `last_session`, append the entry
   with `type: standard` or `type: deviation`).

3. **Task status** (`{spec_path}/tasks/index.yaml`): set `ds-5-1` status per
   `overall_status`; clear `last_failure_reason` on pass. Do NOT advance `current_phase`
   past a phase boundary here — ds-5-review owns the phase-5 boundary advance. Recompute
   `next_task` per the priority order (on a ds-5-1 pass, next is the phase-5 review
   `ds-5-review`, whose only dependency ds-5-1 is now passed).

4. **AVL audit (Step 3a) — A4 is the row this phase closes.** Read `spec.md`; the
   Assumption Validation Log is a `###`-level section with an `| ID | Assumption | ... |`
   table (run `rg -n 'Assumption Validation Log' spec.md` to confirm before any "no AVL"
   claim). Row **A4** is "Getting-started reproduces against `starterkit-classic` with no
   hidden prerequisites." The generator's walkthrough is the reality-test:
   - If the walkthrough reproduced cleanly (section authored, appeared, rendered, fixture
     reverted) with no hidden prerequisite beyond the stated ones, Edit A4 to
     `Confirmed`, `Validated When: Phase 5 (ds-5-1)`, `Validation Method:` the concrete
     evidence (the throwaway `docs-demo` section reproduced live on `free.sek.dev...`,
     screenshots, fixture git-clean after revert), `Outcome:` a one-sentence confirmation.
   - If a hidden prerequisite surfaced, record the partial/challenged disposition honestly
     per the deviation template's third-disposition guidance rather than overclaiming.
   - Run the mandatory post-audit `git diff -- spec.md` check: if your narrative claims an
     A4 update, the diff MUST show the changed row.

5. **Deviations (Step 4)**: record any environment-friction or deferred-step deviations
   the generator reported in the task-level `deviations` array AND the
   `meta.deviation_tracking` counter (increment `current_count` by the count of
   `budget_counted: true` entries; add `ds-5-1` to `tasks_with_deviations`). Run the
   mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check and confirm `ds-5-1` is
   not in the output if it has deviations.

6. **Coordination notes (Step 3b)**: if the generator deferred anything out of scope
   (e.g. a walkthrough step needing infra it could not stand up), emit a
   `COORDINATION-NOTE (open): [ds-5-1] ...` line per the register format.

7. **Diagrams**: the `diagrams` array is empty — skip Step 5.

8. **Commit message (Step 6)**: `[ds-5-1]: docs - ...` (content deliverable → `docs`
   type). Leave the Co-Authored-By line as the literal `{orchestrator will substitute}`
   placeholder.

9. **Process reflection**: `handoffs/process-reflection-documentation.md`.

You do not modify content pages or source, do not run tests, and do not run state-changing
git commands. Return the documentation-result handoff.
