# Documentation Prompt — sba-7-1: Voice Violation Closure Over the Stores

You are the documentation step for sba-7-1. Read `.context/praxis/templates/documentation/deviation.md` now, in full, and follow it as your base procedure — it owns the session format, progress-index update, task-status fields, deviation recording (task-level array AND meta-counter), commit message, and process reflection. This prompt layers the task-specific overlays. If the generator reports zero deviations, the deviation-specific steps collapse to the standard flow — do not invent one.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Carry into the session prose, verbatim: (a) the generator's sweep table (all four violation families with per-hit dispositions — this is the phase's audit spine and sba-7-review re-walks it), (b) the old-key → new-key rename map (TS keys + PHP methods), (c) the per-surface test-update counts (Vitest / PHPUnit / CLI / Playwright) and the evaluator's scoped-dispatch result, (d) the recorded glyph calls (emptyValueGlyph, titleRuleSeparator, menuLocationsSuffix — whatever the final dispositions were).

2. **Step 3a targets.** Walk the full Assumption Validation Log; NO assumption row closes in this task (A6/A7 remain Phase 8's instruments). Note only accruing evidence if relevant. The spec's acceptance criterion "the research violation list is closed; no em dashes in user-facing copy" is HALF-served by this task — the banned-terms closure lands here; the expressive-tier review (maker approval) is sba-7-2 + Phase 8. Do not claim the criterion fully met.

3. **Diagrams.** Empty `diagrams` array — skip the diagram step.

4. **Commit type.** `feat` — brand-language compliance landing on the user-facing surface. E.g. `[sba-7-1]: feat - Voice violation closure: section vocabulary, post-type vocabulary, em-dash removal, tests in lockstep`.

5. **next_task routing.** The next pending task is `sba-7-2` (dependency sba-7-1 satisfied on pass). `current_phase` stays 7.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field.
- Session `.md` first, then `progress/index.yaml` (two-step order).
- Co-Authored-By stays the literal placeholder `{orchestrator will substitute}`.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Write the process reflection to `handoffs/process-reflection-documentation.md`.
