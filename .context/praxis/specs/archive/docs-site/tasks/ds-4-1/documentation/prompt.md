# Documentation — ds-4-1: Screenshot manifest schema + reproducible-recipe doc

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md` in full —
this task uses the **standard** variant because the manifest schema and recipe are well-specified by the
spec's Data Models section and plan §6, so a divergence from plan is not expected. This prompt supplies
task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-4-1`. Task title: "Screenshot manifest
schema + reproducible-recipe doc". Complexity: 1hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator owns
the commit. Read-only git (`git status`, `git diff --stat`) is encouraged. Do not modify source or run
validation gates. Do NOT advance `current_phase` or `next_task` — ds-4-1 is a mid-phase task; the phase
pointer is ds-4-review's job.

Follow the standard template's steps: write the progress session `.md` first (then register it in
`progress/index.yaml`), update this task's status / `failure_count` / `last_failure_reason` in
`tasks/index.yaml`, craft the commit message, and write the process reflection.

Task-specific handling notes:

1. **Deviations.** "None" is the expected outcome. If the generator recorded a genuine divergence
   (a draft-set family it could not map to a concrete entry, or a schema field shaped differently),
   record it faithfully at task level and, only if `budget_counted: true`, update the meta-counter.
   Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check only if you populate the meta
   counter.

2. **Manifest as a coordination anchor.** The manifest is consumed by ds-4-2 (the capture pass, which
   reads it as its authoritative capture list) and referenced by the content phases (ds-5-1/ds-6-1/
   ds-7-1/ds-8-1 via `consumedBy`). Record the manifest's location and the `consumedBy` convention in the
   progress session so those phases have a clear record of the contract they inherit — especially that
   the field-UX shots are topped up per-type as reference pages need them (a documented top-up, not a
   silent omission).

3. **Assumption Validation Log.** Confirm presence first (`rg -n 'Assumption Validation Log' spec.md` —
   level-3 heading). No AVL row closes for ds-4-1 — the capture-recipe reproducibility is exercised
   end-to-end by ds-4-2, and the phase's learning is tracked in spec §How We'll Learn, not as an AVL row.
   Record "reviewed, no row changes" in the audit notes.

4. **Diagrams (Step 4).** This task's `diagrams` array is empty — skip the diagram-evaluation step.

Commit type: `chore` (content/asset scaffolding; no plugin runtime behaviour). Format:
`[ds-4-1]: chore - Add screenshot manifest schema + capture recipe`. First line under 72 chars. Leave
the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
