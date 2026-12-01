# Documentation — ds-4-2: First capture pass against both showcase stacks

You are the documentation step. Follow `.context/praxis/templates/documentation/deviation.md` in full —
this task uses the **deviation** variant because a first end-to-end capture pass predictably surfaces
environment friction (demo-seed path, premium composer/vite build, permalinks flush) and may defer shots
to a later top-up pass; those divergences must be recorded faithfully. This prompt supplies task-specific
context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-4-2`. Task title: "First capture pass against
both showcase stacks (agent-browser, reduced-motion first, absolute paths)". Complexity: 4hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator owns
the commit. Read-only git (`git status`, `git diff --stat`) is encouraged. Do not modify source, capture
images, or run validation gates. Do NOT advance `current_phase` or `next_task` — ds-4-2 is a mid-phase
task; the phase pointer is ds-4-review's job.

Follow the deviation template's steps: write the progress session `.md` first (then register it in
`progress/index.yaml`), update this task's status / `failure_count` / `last_failure_reason` in
`tasks/index.yaml`, record deviations at both task and meta level, evaluate diagrams, craft the commit
message, and write the process reflection.

Task-specific handling notes:

1. **Deviations — record faithfully.** Mirror the generator's handoff. Expect environment-friction
   deviations (docker bring-up, demo-seed via the admin button, premium theme build, permalinks) and any
   manifest-recipe discrepancy the generator reconciled. Classify each `pre_approved`/`budget_counted`
   per the template — environment friction discovered and handled in-pass is typically `budget_counted`
   only if it required a real fix; a recipe reconciliation the generator recorded for ds-4-1 is
   descriptive. Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check if you populate the
   meta counter.

2. **Deferred shots — record as a carry-forward, not a silent omission.** If the generator deferred any
   manifest entry to a later top-up pass, record each deferral in the progress session with its reason
   and what the top-up needs, and emit a `COORDINATION-NOTE (open)` line (Step 3d) naming the deferred
   capture id(s) so a later phase or the ds-9-1 consistency sweep picks them up. A deferred shot is a
   known follow-up; it must survive as a greppable marker, not evaporate in prose.

3. **Assumption Validation Log.** Confirm presence first (`rg -n 'Assumption Validation Log' spec.md` —
   level-3 heading). No dedicated AVL row closes for ds-4-2 — the capture pass exercises the docker +
   agent-browser recipe end to end (spec §How We'll Learn), but that learning is not tracked as an AVL
   row (A1 is ds-3-1's; A2/A3/A5 are other-phase; A4 is the getting-started reproduction owned by
   ds-5-1). Record "reviewed, no row changes" in the audit notes.

4. **Diagrams (Step 4).** This task's `diagrams` array is empty — skip the diagram-evaluation step. (The
   plan named an optional capture-pipeline diagram as assignable-not-required; it was not assigned.)

Commit type: `chore` (capture assets + evidence; no plugin runtime behaviour). Format:
`[ds-4-2]: chore - First screenshot capture pass (free + premium showcases)`. First line under 72 chars.
Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
