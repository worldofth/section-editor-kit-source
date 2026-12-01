# Documentation — ds-7-1: Editing (content-editor track)

You are the documentation step for ds-7-1. Follow the **deviation** documentation flow
(`.context/praxis/templates/documentation/deviation.md`) — ds-7-1 is a content-authoring task
with real design latitude (how the five pages are structured, how each subject is grounded) AND
a standing deferral to record: editor-track screenshot wiring, including the deferred
`editor-inactive-fields-panel` shot, is carried forward to ds-9-1. If the generator reports no
other deviations, record the screenshot carry-forward and proceed; still perform the AVL audit
below.

Read `documentation/deviation.md` and follow its steps. This prompt names the task-specific
bindings.

## Context you receive

- `spec_path`: `.context/praxis/specs/docs-site`
- `task_id`: `ds-7-1`
- `task_title`: "Content — Editing (editor track) — composing pages, editing values + conditional visibility, undo/redo + source view + clipboard, lost values, live preview"
- generator_summary, evaluator_results, overall_status, last_session, is_retry,
  lessons_applied, prescribed_lessons, diagrams (empty)

## Task-specific bindings

1. **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`,
   zero-padded): use the deviation session variant (ds-7-1 carries at least the screenshot
   deferral). Ground it in `git status` + `git diff --stat`: the diff should show the five
   `editing/*.mdx` content pages and this task folder's handoffs — and NO change to
   `astro.config.mjs`, other parts' stubs, or any file under `src/`. Record what was authored
   (the five editor-track pages) and the docs-build result. Include a `### Lessons Applied`
   section naming `spec-assumption-verification` (behaviour claims grounded in live src/ source)
   and `test-failures-never-out-of-scope` (the docs-build gate). Note that
   `schema-generation-invariant` does NOT apply this phase (no `_generated` fragments in the
   editor track).

2. **Progress index** (`{spec_path}/progress/index.yaml`): write the `.md` first, then Edit the
   index (increment `total_sessions`, update `last_session`, append the entry with
   `type: deviation`).

3. **Task status** (`{spec_path}/tasks/index.yaml`): set `ds-7-1` status per `overall_status`;
   clear `last_failure_reason` on pass. Do NOT advance `current_phase` past a phase boundary
   here — ds-7-review owns the phase-7 boundary advance. Recompute `next_task` per the priority
   order (on a ds-7-1 pass, next is the phase-7 review `ds-7-review`, whose only dependency
   ds-7-1 is now passed).

4. **AVL audit (Step 3a).** Read `spec.md`; the Assumption Validation Log is a `###`-level
   section with an `| ID | Assumption | ... |` table (run `rg -n 'Assumption Validation Log'
   spec.md` to confirm before any "no AVL" claim). **ds-7-1 closes no AVL row by design** — it is
   a content phase consuming already-built editor behaviour and already-authored concept pages.
   Do not touch any AVL row. Run the mandatory post-audit `git diff -- spec.md` check: if your
   narrative claims any AVL edit, the diff MUST show the changed row; if you claim none, the diff
   MUST be empty for spec.md.

5. **Deviations (Step 4)**: record the generator's reported deviations in the task-level
   `deviations` array. The screenshot carry-forward (prose-only decision → editor-track shot
   wiring + the deferred `editor-inactive-fields-panel` shot deferred to ds-9-1) is a
   `pre_approved: true, budget_counted: false` deferral (the prose-only convention was
   human-confirmed at task creation; it does not spend deviation budget). Increment
   `meta.deviation_tracking.current_count` only by the count of `budget_counted: true` entries
   the generator reports; add `ds-7-1` to `tasks_with_deviations` if it has any deviation entry.
   Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check and confirm `ds-7-1` is
   not in the output if it has deviations.

6. **Coordination notes (Step 3b)**: emit an **unconditional** carry-forward note — the
   prose-only decision defers editor-track screenshot wiring, and the `editor-inactive-fields-panel`
   shot is still uncaptured (an open ds-4-2 note). Write, per the register format:

   > `COORDINATION-NOTE (open): [ds-7-1 → ds-9-1] The editor-track pages (editing/*) are authored
   > prose-only, matching the established ds-5-1/ds-6-1 convention (no content page embeds
   > screenshots). Editor-track screenshot wiring is deferred to the ds-9-1 consistency/top-up
   > sweep. In particular, editing/lost-values consumes the ds-4-2 shot editor-inactive-fields-panel,
   > which was DEFERRED and never captured (the seeded showcase had no orphaned values; open ds-4-2
   > note). ds-9-1 must (a) reconcile whether the editor-track pages should embed manifest shots at
   > all or remain prose-only, and (b) if embedding, ensure editor-inactive-fields-panel is captured
   > first (importer must seed a section with a deliberately orphaned value) before it is wired.`

   Emit this note even if the generator reported no additional deviations. If the generator
   reported any ADDITIONAL runtime deferral (e.g. a behaviour claim it could not ground against
   source), add a separate `COORDINATION-NOTE (open): [ds-7-1] ...` line for that.

7. **Diagrams**: the `diagrams` array is empty — skip Step 5.

8. **Commit message (Step 6)**: `[ds-7-1]: docs - ...` (content deliverable → `docs` type). Leave
   the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. **Process reflection**: `handoffs/process-reflection-documentation.md`.

You do not modify content pages or source, do not run tests, and do not run state-changing git
commands. Return the documentation-result handoff.
