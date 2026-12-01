# Documentation — ds-3-2: Field-type page template (include-mechanism spike + one worked page)

You are the documentation step. Follow `.context/praxis/templates/documentation/deviation.md` in
full — this task uses the **deviation** variant because it is a spike: the include mechanism and the
slug/sidebar placement are design outcomes discovered during execution, so a divergence from the
plan's predictions is expected and must be recorded faithfully. This prompt supplies task-specific
context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-3-2`. Task title: "Field-type page
template that includes a generated fragment under hand prose (include-mechanism spike + one worked
page)". Complexity: 2hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator
owns the commit. Read-only git (`git status`, `git diff --stat`) is encouraged. Do not modify source
code or run validation gates. Do NOT advance `current_phase` or `next_task` — ds-3-2 is a mid-phase
task; the phase pointer is ds-3-review's job.

Follow the deviation template's steps: write the progress session `.md` first (then register it in
`progress/index.yaml`), update this task's status / `failure_count` / `last_failure_reason` in
`tasks/index.yaml`, record deviations at both task and meta level, evaluate diagrams, craft the
commit message, and write the process reflection.

Task-specific handling notes:

1. **Deviations — record faithfully.** Mirror the generator's handoff. The load-bearing deviations
   for a spike are: the **include mechanism** the spike settled on (component import of generated MDX
   vs content-collection reference — an A-include mechanism decision), the **slug/sidebar option**
   chosen (a: wire into the existing `defining-sections/field-types.mdx` stub; or b: an unlinked
   worked page at `reference/field-types/select.mdx`) and its rationale, and any **fragment-extension
   friction** with ds-3-1's actual output. Classify each with `pre_approved`/`budget_counted` per the
   template; a spike-mechanism resolution is typically `pre_approved: true` (the plan anticipated a
   spike would settle it) and often `budget_counted: false` (it did its job of finding out) — but
   mirror what the generator recorded, do not manufacture. Run the mechanical
   `rg '^\s*deviations: \[\]' tasks/index.yaml` check if you populate the meta counter.

2. **Record the include recipe as a coordination anchor.** The content phases ds-6-1 (dev-track
   field-type pages) and ds-8-1 (reference catalogue) apply this recipe to every type. Capture the
   resolved include mechanism and the recipe's location in the progress session so those phases have a
   clear record of the pattern they inherit. If the worked page went into the `defining-sections/
   field-types.mdx` stub (option a), note the overlap so ds-6-1 knows that page already carries a
   worked pattern.

3. **Assumption Validation Log.** Confirm presence first (`rg -n 'Assumption Validation Log' spec.md`
   — level-3 heading). This task is the phase-3 include-mechanism spike the spec's "How We'll Learn"
   names; it settles the MDX-include unknown (spec §"What We Don't Know"). There is no dedicated AVL
   row for the include mechanism (A1 is the integration-vs-prebuild question, owned by ds-3-1) — if
   the log carries no matching row, record "no AVL row closes for ds-3-2 (include-mechanism unknown is
   tracked in §What We Don't Know, not as an AVL row); reviewed, no row changes". Do not overclaim A1
   here (ds-3-1 owns it).

4. **Diagrams (Step 4).** This task's `diagrams` array is empty — skip the diagram-evaluation step.

Commit type: `chore` (content/include scaffolding; no plugin runtime behaviour). Format:
`[ds-3-2]: chore - Add worked field-type page + include recipe`. First line under 72 chars. Leave the
`Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
