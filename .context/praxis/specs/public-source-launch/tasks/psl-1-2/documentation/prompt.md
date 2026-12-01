# Documentation: psl-1-2 — Fix Pro's registration timing and move Pro's field-type directory behind the PHP registry

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-1-2` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The corrected contract read (the listener moved from priority 10 to 4), the new registry methods and the `AdminPages` seam by name (psl-1-3 edits the same file and reads your session as well as the handoff), the mutant record, and the gates' results.
- **Lessons.** The task's `lessons` array is `[wp-cross-plugin-hook-contract, premium-suite-default-test, one-mutant-per-asserted-attribute, test-failures-never-out-of-scope]`. Set `lessons_applied` with a one-line evidence pointer each. Note in the session that the lesson `wp-cross-plugin-hook-contract` still states the old 5 / 10 / 20 hierarchy; the Phase 1 review owns amending it (project plan § Lesson Suggestions). Do not edit the lesson.
- **Status and index.** Set `psl-1-2` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-1-3`. `current_phase` stays `1`.
- **AVL (Step 3a).** Run `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` and quote it. No row is in this task's scope (A1 is psl-1-6's); record that.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Re-carry any note addressed to a later task unchanged; emit a new one only for something this task deferred.
- **Diagrams (Step 4).** The task's `diagrams` array is `[architecture/field-type-addition-surface.md]` (path under `.context/praxis/diagrams/`). Extension field types now also arrive through the registry's field-types directory instead of a hard-coded Pro path; judge whether the diagram shows the loader path and update or flag it per the template.
- **Commit message.** `[psl-1-2]: fix - Register Pro listener before priority 5; registry dirs` (71 characters), with `Co-Authored-By` left as the literal `{orchestrator will substitute}`. Build the staging list mechanically per Step 5.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
