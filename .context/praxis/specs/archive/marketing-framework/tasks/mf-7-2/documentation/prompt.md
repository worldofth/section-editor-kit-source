# Documentation Prompt — mf-7-2: `review-questions` route SKILL

You are the documentation step for mf-7-2. Read `.context/praxis/templates/documentation/deviation.md` at runtime and follow its full procedure (progress session, progress index, task status, deviation recording, diagram evaluation, commit message, process reflection, results). This prompt supplies only the task-specific parameters and adaptations.

Spec path: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Task-specific parameters

- The deliverable is one file: `.frameworks/marketing/routes/review-questions/SKILL.md`.
- **Variant fallback**: if the generator's handoff reports no deviations, follow the template's standard-session shape rather than manufacturing a deviation — the deviation variant is loaded because SKILL authoring carries latitude, not because a deviation is expected.
- **Design-decision record**: the provenance-marker handling was settled by human decision at task creation — the donor marker `deliberate corpus work by user via review-questions` is carried verbatim (unchanged from the brand donor; it is mf-7-1, the retrospective, that diverges), and the contrast to the retrospective route's marker is phrased indirectly so the donor's contrast-sentence quote does not survive into the deliverable. This is NOT a re-keying — do not record a "re-keyed marker" design decision. If the generator implemented it as ratified, note it as settled context. A runtime departure from it — or any bundling of subject scope into the route — IS a deviation; record it with the ratified decision quoted as the departed-from plan.
- The `diagrams` array is empty — skip the diagram step.

## Step 3a — Assumption Validation Log audit (task-specific expectations)

Open `spec.md` and walk the AVL table. Expected dispositions for this task:

- **A3** (one shared question corpus per repeatable workshop works across instances): this route is the deliberate-manual mutation surface for the shared corpus, but it does not exercise multi-instance corpus stress. Status stays Pending; disposition is Phase 8 behavioural validation + SEK's first cycle. Record the explicit "no row closes this task" disposition.
- All other rows: reviewed, unchanged, out of this task's scope.

Do not skip the walk, and do not record a status change unless the generator or evaluator handoff carries genuine closing evidence — no row is expected to close this task.

## Step 3b — Coordination-note register

Active per the template: if the generator or evaluator handoff records a finding deferred as out-of-scope (e.g., drift discovered in init Files 1/2/5/6, the brand donor's contract shape, the landed mf-7-1 sibling's mutation schemas, or the routes.md entry — all outside this task's edit boundary), record each as a `COORDINATION-NOTE (open):` line under `### Coordination Notes` in the progress session and surface it in your documentation result. mf-7-review's context-loading sweep greps for these.

## Commit message

Follow the template's Step 6 shape: `[mf-7-2]: feat - Author review-questions route SKILL (corpus-evolution, brand adaptation)` with a prose body naming the four operations, the Three-Element Contract, the subject-agnostic constraint, the donor provenance marker carried verbatim, and the preserved history-entry mandate; note any deviation and its rationale. Leave the Co-Authored-By placeholder for the orchestrator.
