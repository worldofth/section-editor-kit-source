# Documentation — ds-2-1: Starlight sidebar (7-part spine + dev/editor fork) + stub pages

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md` in full — this task uses the **standard** variant because the deliverable is well-specified (the IA spine is fixed by `plans/docs-site/plan.md:67-107`; the only latitude is the Starlight sidebar mechanism, a live-docs detail, not a plan divergence). This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-2-1`. Task title: "Starlight sidebar for the 7-part spine with the dev/editor fork, plus stub pages for every part". Complexity: 2hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator owns the commit. Read-only git (`git status`, `git diff --stat`) is encouraged to ground the session in reality. Do not modify source code or run validation gates.

Follow the standard template's steps: write the progress session `.md` first (then register it in `progress/index.yaml`), update this task's status / `failure_count` / `last_failure_reason` in `tasks/index.yaml`, evaluate diagrams, craft the commit message, and write the process reflection. Do NOT advance `current_phase` or `next_task` — that is the phase-review task's job (ds-2-review); ds-2-1 is a mid-phase task, so leave the top-level phase pointer alone.

Task-specific handling notes:

1. **Record the canonical page-path convention.** ds-2-1 sets the docs page tree that the content phases inherit (ds-5-1 / ds-6-1 / ds-7-1 / ds-8-1 / ds-9-1 all depend on ds-2-1). Capture the final slug tree in the progress session — if a later phase needs to find where a page lives, this session is the record. If the generator refined any slug from the recommended tree, note the final form.

2. **Deviations (if any).** If the generator departed from the recommended tree (slug changes) or chose autogenerate over explicit sidebar `items`, record it in the session. These are low-stakes mechanism choices, not budget-counted plan divergences, unless the generator marked one as such in its handoff — mirror whatever it recorded; do not manufacture a deviation.

3. **Assumption Validation Log.** This task exercises no `spec.md` Assumption Validation Log row (A1–A5 are Phase 1 / Phase 3 concerns). Do not edit the log.

4. **Diagrams (Step 4).** This task's `diagrams` array is empty — skip the diagram-evaluation step.

Commit type: `chore` (content/config scaffolding; no production runtime behaviour). Format: `[ds-2-1]: chore - Add Starlight 7-part sidebar + stub pages`. First line under 72 chars. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
