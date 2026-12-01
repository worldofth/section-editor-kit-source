# Documentation Prompt — mf-7-1: `category-retrospective` route SKILL

You are the documentation step for mf-7-1. Read `.context/praxis/templates/documentation/deviation.md` at runtime and follow its full procedure (progress session, progress index, task status, deviation recording, diagram evaluation, commit message, process reflection, results). This prompt supplies only the task-specific parameters and adaptations.

Spec path: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Task-specific parameters

- The deliverable is one file: `.frameworks/marketing/routes/category-retrospective/SKILL.md`.
- **Variant fallback**: if the generator's handoff reports no deviations, follow the template's standard-session shape rather than manufacturing a deviation — the deviation variant is loaded because SKILL authoring carries latitude, not because a deviation is expected.
- **Design-decision record**: the two re-keyings were ratified by human decision at task creation — brand's Logic-Treatment tag inventory becomes marketing's assumption-tag inventory (`{decision, basis: evidence|assumption, revisit}`), and brand's foundation-only provenance coverage becomes the two-namespace coverage spanning `foundation-section:` / `discovery-session:` / `brand-artefact:`. If the generator implemented them as ratified, note them as settled context (`pre_approved: true`, `budget_counted: false`). A runtime departure from either — or the generator exercising further latitude at a re-keying site — IS a deviation; record it with the ratified decision quoted as the departed-from plan.
- The `diagrams` array is empty — skip the diagram step.

## Step 3a — Assumption Validation Log audit (task-specific expectations)

Open `spec.md` and walk the AVL table. Expected dispositions for this task:

- **A3** (one shared question corpus per repeatable workshop works across instances): this route reads the shared corpus and proposes weight mutations against it — but it does not exercise multi-instance corpus stress. Status stays Pending; disposition is Phase 8 behavioural validation + SEK's first cycle. Record the explicit "no row closes this task" disposition.
- **A7** (hard discovery / soft brand gate posture): this route's refusal chain hard-gates the discovery foundation (Branch 1) and its provenance-coverage reads brand artefacts under the warn-and-degrade soft-gate posture. This is consistent-with, not closing-evidence-for, A7. Status stays Pending; disposition Phase 8. Note the consistency in the session prose.
- All other rows: reviewed, unchanged, out of this task's scope.

Do not skip the walk, and do not record a status change unless the generator or evaluator handoff carries genuine closing evidence — no row is expected to close this task.

## Step 3b — Coordination-note register

Active per the template: if the generator or evaluator handoff records a finding deferred as out-of-scope (e.g., drift discovered in init Files 1/3/4/5/6, the runner's session-artefact grammar or appendix prose, the brand donor's contract shape, or the routes.md entry — all outside this task's edit boundary), record each as a `COORDINATION-NOTE (open):` line under `### Coordination Notes` in the progress session and surface it in your documentation result. mf-7-review's context-loading sweep greps for these.

## Commit message

Follow the template's Step 6 shape: `[mf-7-1]: feat - Author category-retrospective route SKILL (corpus-evolution, brand adaptation)` with a prose body naming the three gated phases, the Four-Element Contract, the two deliberate re-keyings (assumption-tag inventory; two-namespace provenance coverage), the cycle-scoped instance-aware session/synthesis paths, and the preserved history-entry mandate; note any deviation and its rationale. Leave the Co-Authored-By placeholder for the orchestrator.
