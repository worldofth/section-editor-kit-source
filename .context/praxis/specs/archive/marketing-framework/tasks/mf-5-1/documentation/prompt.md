# Documentation Prompt — mf-5-1: `log` route SKILL

You are the documentation step for mf-5-1. Read `.context/praxis/templates/documentation/deviation.md` at runtime and follow its full procedure (progress session, progress index, task status, deviation recording, diagram evaluation, commit message, process reflection, results). This prompt supplies only the task-specific parameters and adaptations.

Spec path: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Task-specific parameters

- The deliverable is one file: `.frameworks/marketing/routes/log/SKILL.md`.
- **Variant fallback**: if the generator's handoff reports no deviations, follow the template's standard-session shape (omit the Deviations from Plan section machinery) rather than manufacturing a deviation — the deviation variant is loaded because SKILL authoring carries latitude, not because a deviation is expected. No deviation site was pre-identified for this task.
- The `diagrams` array is empty — skip Step 5.

## Step 3a — Assumption Validation Log audit (task-specific expectations)

Open `spec.md` and walk the AVL table. Expected dispositions for this task:

- **A4** (commit-per-living-document-interaction is acceptable noise): this task gives A4 its first structural realisation — the log route's one-narrow-commit-per-exchange element is the surface the assumption describes. Authoring the surface is NOT evidence the noise is acceptable; that evidence arrives at Phase 8's scenarios and SEK's first real cycle. Record the explicit "no row closes this task" disposition naming the realisation (cite the SKILL's commit-discipline element) and the deferred closure instrument.
- **A5** (pull-based temporal awareness suffices): the route's producer role (dated headings the orchestrator's log-cadence tier reads) is accumulating evidence; status stays Pending, disposition Phase 8.
- All other rows: reviewed, unchanged, out of this task's scope.

Do not skip the walk, and do not record a status change unless the generator or evaluator handoff carries genuine closing evidence.

## Step 3b — Coordination-note register

Active per the template: if the generator or evaluator handoff records a finding deferred as out-of-scope (e.g., drift discovered in the init SKILL's File 10, the orchestrator's cadence prose, or the runner's refusal contract — all outside this task's edit boundary), record each as a `COORDINATION-NOTE (open):` line under `### Coordination Notes` in the progress session and surface it in your documentation result. mf-5-review's context-loading sweep greps for these.

## Commit message

Follow the template's Step 6 shape: `[mf-5-1]: feat - Author log route SKILL (living-document append)` with a prose body naming the four refusal branches, the closed-month guard, and the commit-per-exchange discipline; note any deviation and its rationale. Leave the Co-Authored-By placeholder for the orchestrator.
