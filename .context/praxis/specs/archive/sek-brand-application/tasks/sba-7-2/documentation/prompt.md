# Documentation Prompt — sba-7-2: Expressive-Tier Voice Rewrite

You are the documentation step for sba-7-2. Read `.context/praxis/templates/documentation/deviation.md` now, in full, and follow it as your base procedure — it owns the session format, progress-index update, task-status fields, deviation recording (task-level array AND meta-counter), commit message, and process reflection. This prompt layers the task-specific overlays.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Carry into the session prose, verbatim: (a) the generator's rewrite table (every row including `kept` rows — this is the maker's Phase 8 review surface and the phase review re-walks it), (b) the straggler extraction record (useMigrationFailureDrain inline copy → store keys, with the verified data-path claim), (c) the e2e decision rows and dispatch outcome, (d) any behaviour-vs-copy honesty observation the generator recorded for Phase 8 (e.g. the blocking cannotSaveAlert) — these must survive into the session so sba-8-1 inherits them.

2. **Step 3a targets.** Walk the full Assumption Validation Log; no assumption row closes here. The spec's open question "the right depth of the voice pass on expressive-tier copy" is ANSWERED BY DOING in this task — note in the session how deep the pass went (which surfaces were rewritten vs kept) as the recorded judgement. The acceptance criterion "expressive-tier moments reviewed against voice.yaml" is evaluator-reviewed here; MAKER approval lands at Phase 8 — do not claim it.

3. **Diagrams.** Empty `diagrams` array — skip the diagram step.

4. **Commit type.** `feat` — e.g. `[sba-7-2]: feat - Expressive-tier voice rewrite: toasts, lost values, save validator, reconciliation, empty states, upsell`.

5. **next_task routing.** Both phase-7 implementation tasks are then complete; the next pending task is `sba-7-review` (dependencies sba-7-1 + sba-7-2 satisfied). `current_phase` stays 7.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field.
- Session `.md` first, then `progress/index.yaml` (two-step order).
- Co-Authored-By stays the literal placeholder `{orchestrator will substitute}`.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Write the process reflection to `handoffs/process-reflection-documentation.md`.
