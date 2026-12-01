# Documentation Prompt — mf-6-2: `synthesise-plan` route SKILL

You are the documentation step for mf-6-2. Read `.context/praxis/templates/documentation/deviation.md` at runtime and follow its full procedure (progress session, progress index, task status, deviation recording, diagram evaluation, commit message, process reflection, results). This prompt supplies only the task-specific parameters and adaptations.

Spec path: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Task-specific parameters

- The deliverable is one file: `.frameworks/marketing/routes/synthesise-plan/SKILL.md`.
- **Variant fallback**: if the generator's handoff reports no deviations, follow the template's standard-session shape rather than manufacturing a deviation — the deviation variant is loaded because SKILL authoring carries latitude, not because a deviation is expected.
- **Design-decision record**: the sources posture was settled by human decision at task creation — session artefacts are the required source, category syntheses an enrichment read when present, and a zero-sessions cycle refuses. If the generator honoured it, note it as settled context. A runtime departure from it IS a deviation — record it with the human decision quoted as the departed-from plan.
- The `diagrams` array is empty — skip the diagram step.

## Step 3a — Assumption Validation Log audit (task-specific expectations)

Open `spec.md` and walk the AVL table. Expected dispositions for this task:

- **A1** (instance grammar): already Confirmed at mf-4-review — this route is a *consumer* of the confirmed grammar (latest-version-per-instance reads). Do not touch the row; the consumption is unremarkable evidence of stability, worth one clause in the session prose at most.
- **A6** (cycle subtree granularity): accumulating — this task adds the first synthesis consumer of the cycle-scoped tree (sessions in, plan.md out, all inside one cycle directory). Status stays Pending; disposition Phase 8 scenario walk + SEK's first cycle. Record the explicit "no row closes this task" disposition.
- All other rows: reviewed, unchanged, out of this task's scope.

Do not skip the walk, and do not record a status change unless the generator or evaluator handoff carries genuine closing evidence.

## Step 3b — Coordination-note register

Active per the template: if the generator or evaluator handoff records a finding deferred as out-of-scope (e.g., drift discovered in init File 13's section set, the runner's filename grammar prose, the donor's contract shape, or the routes.md entry — all outside this task's edit boundary), record each as a `COORDINATION-NOTE (open):` line under `### Coordination Notes` in the progress session and surface it in your documentation result. mf-6-review's context-loading sweep greps for these.

## Commit message

Follow the template's Step 6 shape: `[mf-6-2]: feat - Author synthesise-plan route SKILL (mechanical plan derivation)` with a prose body naming the three gated phases, the seven-section derivation map, the Transform-Not-Author discipline, and the regeneration-overwrites contract; note any deviation and its rationale. Leave the Co-Authored-By placeholder for the orchestrator.
