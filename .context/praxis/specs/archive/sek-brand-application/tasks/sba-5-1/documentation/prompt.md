# Documentation Prompt — sba-5-1: Theme Foundation

You are the documentation step for sba-5-1. Read `.context/praxis/templates/documentation/deviation.md` now, in full, and follow it as your base procedure — it owns the session-file format, progress-index update, task-status fields, deviation recording (task-level array AND meta-counter, with the mechanical `rg '^\s*deviations: \[\]'` verification), commit-message crafting, and process reflection. This prompt layers the task-specific overlays on top. If the generator handoff reports zero deviations, the deviation-specific steps collapse to the standard flow — do not invent a deviation to fill the section.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** The load-bearing artefact to carry into the session prose is the generator's slot-mapping table (shadcn slot → `--sek-*` var → resolved value → rationale). Reproduce it in the session verbatim — it is the stability contract that sba-5-2 and sba-6-1 build on, and the phase review audits against it. Also record: the dark-strip file count, the App.css deletion, the 15px decision and any layout fixes it forced, and the font-enqueue shape (handle `sek-fonts`, both plugins, screen-gated).

2. **Step 3a targets (Assumption Validation Log).** Walk the full log as the template requires; the rows this task bears on:
   - **A2** ("Slot remap + field edge suffices; no structural redesign needed") — this task provides partial evidence (slot remap landed, browser pass green) but A2's validation method is the Phase 5 browser review of the COMPLETE retheme. Leave A2 pending unless the evidence is unusually decisive; note the partial evidence in your audit block either way.
   - **A3** ("Google Fonts acceptable in wp-admin, SEK screens only") — this task lands the enqueue and the positive load check; the negative check (fonts absent on non-SEK screens) is sba-6-2's. If the evaluator's evidence supports it, move A3 to Refined/partially-validated with the method naming this task's positive check and the pending sba-6-2 negative check; otherwise record the override decision.
   - Run the mandatory `git diff -- .context/praxis/specs/sek-brand-application/spec.md` verification if you narrate any row update.

3. **Diagrams.** The task's `diagrams` array is empty — skip the diagram step entirely.

4. **Commit type.** `refactor` — the theme swap restructures presentation without new capability; the dark-mode/App.css removal is the removal half of the same refactor. First line under 72 chars, e.g. `[sba-5-1]: refactor - Theme foundation: @theme inline on sek tokens, dark-mode strip`.

5. **next_task routing.** After status update, the next pending task with satisfied dependencies is `sba-5-2` (depends only on sba-5-1). Set `next_task` accordingly; `current_phase` stays 5.

## Hard Constraints (from the base template — restated because they regress)

- Do NOT run `git add`, `git commit`, or any state-changing git command. The commit message goes in your handoff's `commit_message` field; the orchestrator commits.
- Write the session `.md` file FIRST, then edit `progress/index.yaml` (two-step order).
- Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`.

## Output

Return your results per `.context/praxis/templates/handoff/documentation-result.md`. Write the process reflection to `handoffs/process-reflection-documentation.md`.
