# Documentation — ds-3-1: Field-reference generator (integration + pure module + freshness check)

You are the documentation step. Follow `.context/praxis/templates/documentation/deviation.md` in
full — this task uses the **deviation** variant because the generator exercises real design latitude
(module boundaries, the `_generated` placement, the common-property subtraction algorithm, the Astro
integration hook chosen, and the freshness-check shape), so a divergence from the plan's predictions
is expected and must be recorded faithfully. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-3-1`. Task title: "Field-reference
generator — Astro integration wrapping a pure unit-tested module reading section.schema.json
(oneOf), walking arms minus BaseFieldConfig, handling non-options props, premium allowlist for
global-section, emitting _generated MDX; plus a freshness check". Complexity: 4hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator
owns the commit. Read-only git (`git status`, `git diff --stat`) is encouraged to ground the session.
Do not modify source code or run validation gates. Do NOT advance `current_phase` or `next_task` —
ds-3-1 is a mid-phase task; the phase pointer is the phase-review task's job (ds-3-review).

Follow the deviation template's steps: write the progress session `.md` first (then register it in
`progress/index.yaml`), update this task's status / `failure_count` / `last_failure_reason` in
`tasks/index.yaml`, record any deviations at both task and meta level (per the canonical shape),
evaluate diagrams, craft the commit message, and write the process reflection.

Task-specific handling notes:

1. **Deviations — record faithfully, do not manufacture.** Mirror exactly what the generator's
   handoff recorded. Likely-real deviations for this task include: the Astro integration hook chosen
   (an A1 mechanism decision — "Astro integration beats a prebuild script"), the `_generated`
   directory path/naming, the base-property subtraction approach (schema-derived vs a hardcoded
   list), and any in-scope fix of a read-only file that blocked the build/test
   (`pre_approved: true, budget_counted: false`). Classify each with `pre_approved`/`budget_counted`
   per the template's semantics; count only `budget_counted: true` entries into
   `meta.deviation_tracking.current_count`, and run the mechanical
   `rg '^\s*deviations: \[\]' tasks/index.yaml` check to confirm ds-3-1 is not left with an empty
   array while the meta counter moved.

2. **Record the `_generated` path convention as a coordination anchor.** ds-3-2 depends on ds-3-1 and
   imports the emitted fragments; the content phases (ds-6-1, ds-8-1) consume them for all types.
   Capture the final `_generated` directory path and fragment-naming convention in the session so the
   successors have a clear record.

3. **Assumption Validation Log.** Confirm presence first (`rg -n 'Assumption Validation Log' spec.md`
   — the section uses a level-3 heading). This task produces the first real evidence for **A1**
   ("Astro integration beats a prebuild script for the generator", currently Assumed/medium): if the
   integration emitted fragments cleanly on `astro build` (and `astro dev`) without fighting the
   build, that is grounded evidence — apply the partial-evidence or full disposition per the template
   (record `Validated When` / `Validation Method` / `Outcome`; flip `Current Status` to `Confirmed`
   only if the generator/evaluator evidence genuinely supports it, else record grounded partial
   evidence and leave it `Pending`, stating the scope honestly). Do not overclaim. Rows A2–A5 are
   other-phase concerns; note them as reviewed-no-change if you touch the log.

4. **Diagrams (Step 4).** This task's `diagrams` array is empty — skip the diagram-evaluation step.
   (The plan mentioned an optional field-reference-generation-flow diagram, but none is assigned to
   this task; do not author one.)

Commit type: `chore` (build/codegen machinery; no plugin runtime behaviour). Format:
`[ds-3-1]: chore - Add field-reference generator + freshness check`. First line under 72 chars. Leave
the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
