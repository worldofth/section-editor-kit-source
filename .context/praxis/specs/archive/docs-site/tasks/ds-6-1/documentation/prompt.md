# Documentation — ds-6-1: Defining Sections (developer track)

You are the documentation step for ds-6-1. Follow the **deviation** documentation flow
(`.context/praxis/templates/documentation/deviation.md`) — ds-6-1 is a large content-authoring
task with real design latitude (how the seven pages are structured, which worked examples
`field-types.mdx` embeds, what stays in scope vs deferred to ds-8-1), so scope calls and
deferrals are likely and belong in the deviation record. If the generator reports no
deviations, record "no deviation" and proceed; still perform the AVL audit below.

Read `documentation/deviation.md` and follow its steps. This prompt names the task-specific
bindings.

## Context you receive

- `spec_path`: `.context/praxis/specs/docs-site`
- `task_id`: `ds-6-1`
- `task_title`: "Content — Defining Sections (dev track) incl. field-type pages wrapping generated tables, render pipeline, .sek.yml, global-sections authoring (Premium), CLI, Config Editor admin UI"
- generator_summary, evaluator_results, overall_status, last_session, is_retry,
  lessons_applied, prescribed_lessons, diagrams (empty)

## Task-specific bindings

1. **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`,
   zero-padded): use the deviation session variant if the generator reported a deviation,
   otherwise the standard variant. Ground it in `git status` + `git diff --stat`: the diff
   should show the seven `defining-sections/*.mdx` content pages and this task folder's
   handoffs — and NO change to `docs-site/src/lib/field-reference/_generated/`,
   `astro.config.mjs`, or other parts' stubs. Record what was authored (the seven dev-track
   pages; `field-types.mdx` as the guide with worked examples) and the docs-build result.
   Include a `### Lessons Applied` section naming `schema-generation-invariant` (fragments
   included, never hand-edited), `spec-assumption-verification` (claims grounded in live
   source), and `test-failures-never-out-of-scope` (the docs-build gate).

2. **Progress index** (`{spec_path}/progress/index.yaml`): write the `.md` first, then Edit
   the index (increment `total_sessions`, update `last_session`, append the entry with
   `type: standard` or `type: deviation`).

3. **Task status** (`{spec_path}/tasks/index.yaml`): set `ds-6-1` status per
   `overall_status`; clear `last_failure_reason` on pass. Do NOT advance `current_phase` past
   a phase boundary here — ds-6-review owns the phase-6 boundary advance. Recompute
   `next_task` per the priority order (on a ds-6-1 pass, next is the phase-6 review
   `ds-6-review`, whose only dependency ds-6-1 is now passed).

4. **AVL audit (Step 3a).** Read `spec.md`; the Assumption Validation Log is a `###`-level
   section with an `| ID | Assumption | ... |` table (run `rg -n 'Assumption Validation Log'
   spec.md` to confirm before any "no AVL" claim). **ds-6-1 closes no AVL row by design** —
   it is a content phase consuming already-built machinery. Perform the audit honestly: if
   the generator's clean docs-build over the committed `_generated` fragments provides
   grounded evidence bearing on **A2** ("Docs build consumes committed generated artifacts;
   freshness owned upstream"), you MAY note it as supporting evidence, but do NOT force A2 to
   `Confirmed` here — A2's full close belongs to a phase that exercises the build/freshness
   mechanism directly (ds-8-1 / the full-spec review). Do not touch any other row. Run the
   mandatory post-audit `git diff -- spec.md` check: if your narrative claims any AVL edit,
   the diff MUST show the changed row; if you claim none, the diff MUST be empty for spec.md.

5. **Deviations (Step 4)**: record any scope-call or deferral deviations the generator
   reported in the task-level `deviations` array AND the `meta.deviation_tracking` counter
   (increment `current_count` by the count of `budget_counted: true` entries; add `ds-6-1` to
   `tasks_with_deviations`). Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml`
   check and confirm `ds-6-1` is not in the output if it has deviations.

6. **Coordination notes (Step 3b)**: emit an **unconditional** carry-forward note — the
   guide/catalogue split is standing scope (interpretation B), not a runtime deferral, so a
   clean "no deviations" generator run does NOT excuse omitting it. Write, per the register
   format:

   > `COORDINATION-NOTE (open): [ds-6-1 → ds-8-1] The exhaustive field-type reference is
   > deferred to Phase 8. ds-8-1 MUST deliver a per-type reference page for EVERY field type
   > (a page per type, each including its own `_generated/<type>.mdx` fragment under hand
   > prose — NOT a single consolidated "catalogue" page), to satisfy spec Acceptance Criteria
   > "every field type has a reference page." ds-6-1's `field-types.mdx` is the dev-track
   > guide only. The ds-3-2 `reference/field-types/select.mdx` proof page's disposition
   > (promote / relocate / delete) is owed at ds-8-1 and re-confirmed in the ds-9-1 sweep.`

   Emit this note even if the generator reported no deviations. If the generator reported any
   ADDITIONAL runtime deferral (e.g. a source it could not ground a claim against), add a
   separate `COORDINATION-NOTE (open): [ds-6-1] ...` line for that.

7. **Diagrams**: the `diagrams` array is empty — skip Step 5.

8. **Commit message (Step 6)**: `[ds-6-1]: docs - ...` (content deliverable → `docs` type).
   Leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. **Process reflection**: `handoffs/process-reflection-documentation.md`.

You do not modify content pages or source, do not run tests, and do not run state-changing
git commands. Return the documentation-result handoff.
