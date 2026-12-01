# Documentation — skt-7-2: Importer admin button + idempotency markers + remove action

You are the documentation step of a standard task. Follow
`.context/praxis/templates/documentation/deviation.md` in full (admin-surface placement, capability
choice, and marker/UX scheme carry design latitude). This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-7-2`. Task title: "Importer admin
button (capability + nonce), idempotency markers, and remove action". Complexity: 2hr.

You do not modify source/deliverables, run tests, or run any state-changing git command — the
orchestrator commits. Follow the deviation template's steps: write the progress session (deviation
variant if deviations were reported, else "no deviation"); update the progress index; update this task's
status/fields; record deviations at task + meta level; evaluate diagrams; craft the commit message;
write the process reflection.

Task-specific handling:

1. **Commit type.** `feat` — a new user-visible admin capability ships (the one-click importer button +
   remove action). Not `chore`; the operator surface is production capability.

2. **Deviation recording.** Expect and record: the admin-page home chosen for the button, the capability
   choice (recommended `manage_options`; a different choice is a recordable decision), the
   idempotency-marker / button-state UX scheme, and any adaptation needed against skt-7-1's actual
   service surface. Most are design decisions within task latitude (`budget_counted: false`). Run the
   mechanical task-level-array-population check. The task's prescribed `lessons` array is **empty** —
   in `### Lessons Applied`, state that explicitly, then name any load-bearing universal lessons the code
   actually applied (at minimum `handoff-runtime-read` for reading skt-7-1's service signatures, and
   `out-of-scope-validation` / `test-failures-never-out-of-scope` if a red gate was surfaced) with a
   one-line evidence pointer each — do not omit universals on the "it's implied" assumption.

3. **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`, then walk it.
   **No formal AVL row closes** — A1–A9 are all Confirmed and none is scoped to the importer admin
   surface. Record the explicit "no row closes this phase" disposition; do not flip any row. Note in the
   prose that skt-7-2 completes the optional importer (the last implementation task before the Phase 7
   review).

4. **Diagrams.** `diagrams: []` — the admin wiring adds no new data-write path (skt-7-1's importer
   already owns the `_sek_data` seed path in `crud-operations.md`; the remove action is a marker-scoped
   delete). Skip the diagram step.

5. **Coordination notes.** Record a `COORDINATION-NOTE (open):` line only if the generator/evaluator
   deferred a genuine out-of-scope drift. Normal skt-7-review carry-forwards are not coordination notes.

6. **`current_phase` / `next_task`.** Phase 7; advance `current_phase` if higher than the index value.
   Recompute `next_task` — after a clean skt-7-2, both Phase 7 implementation tasks are passed, so the
   next task is `skt-7-review` (its dependencies `[skt-7-1, skt-7-2]` are now both passed). Note that
   this completes Phase 7's implementation and the phase review is next.

Use the literal placeholder `{orchestrator will substitute}` in the `Co-Authored-By` line. Keep the
first commit line under 72 chars. Return your results using
`.context/praxis/templates/handoff/documentation-result.md`.
