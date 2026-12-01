# Documentation: psl-1-3 — Replace free's Pro detection with an editor-extensions filter and a CMS `extensions` record

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-1-3` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The filter's name and signature, the `extensions` shape, Pro's `editContext` rule (true on the config editor and Pro's global-section edit page, false on a post screen), the TS helper's path and export (psl-1-4 and psl-1-5 consume and move it), the global-handling disposition table summary, and the files deleted (the FeatureFlags context chain).
- **Lessons.** The task's `lessons` array is `[refactors-replace, cross-source-schema-parity, premium-suite-default-test, bundle-rebuild-precondition-for-typescript-regressions, data-layer-context-flow]` (the last added at task creation for the evaluator's save round trip). Set `lessons_applied` with a one-line evidence pointer each (the parity key table is the evidence for `cross-source-schema-parity`).
- **Status and index.** Set `psl-1-3` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-1-4`. `current_phase` stays `1`.
- **AVL (Step 3a).** Run `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` and quote it. No row is in this task's scope; record that.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. A note addressed to `psl-1-3` that this task resolved is flipped in its source location to `(closed: psl-1-3)` with its body unchanged; re-carry anything addressed to a later task; emit a new one only for something this task deferred.
- **Diagrams (Step 4).** The task's `diagrams` array is `[architecture/overall-architecture.md]` (under `.context/praxis/diagrams/`). `isPremiumActive` is replaced by the `extensions` record fed by the `sek/editor_extensions` filter; update the diagram if it shows the old field, or flag it per the template.
- **Commit message.** `[psl-1-3]: refactor - Replace Pro detection with extensions filter` (66 characters), with `Co-Authored-By` left as the literal `{orchestrator will substitute}`. Build the staging list mechanically per Step 5, including deleted files.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
