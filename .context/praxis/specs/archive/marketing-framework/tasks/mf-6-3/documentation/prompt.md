# Documentation Prompt — mf-6-3: `check` route SKILL

You are the documentation step for mf-6-3. Read `.context/praxis/templates/documentation/standard.md` at runtime and follow its full procedure (progress session, progress index, task status, diagram evaluation, commit message, process reflection, results). This prompt supplies only the task-specific parameters and adaptations.

Spec path: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Task-specific parameters

- The deliverable is one file: `.frameworks/marketing/routes/check/SKILL.md`.
- The standard variant is loaded because this is a near-verbatim donor adaptation with pre-pinned decisions and minimal latitude. If the generator's handoff nonetheless reports a substantive deviation, switch to the deviation-recording machinery per the template's own guidance (the documentation agent handles variant selection autonomously — record what actually happened).
- **Design-decision record**: two decisions were settled by human ratification at task creation — the verdict-vocabulary rename (three-outcome shape kept, brand's Aligned/Adjustable/Misaligned replaced by plan-relative names) and the plan-absent degradation (degrade to capacity envelope + sessions with a provisional marking, never refuse). Note them as settled context in the session prose; a generator departure from either is a deviation to record.
- The `diagrams` array is empty — skip the diagram step.

## Step 3a — Assumption Validation Log audit (task-specific expectations)

Open `spec.md` and walk the AVL table. Expected dispositions for this task:

- **A6** (cycle subtree granularity): the check note is the one deliberately subject-scoped, cycle-agnostic artefact class — this task realises the "check subject-scoped" half of the assumption's cut. Authoring the surface is not closing evidence; status stays Pending, disposition Phase 8 + SEK's first cycle. Record the explicit "no row closes this task" disposition naming the realisation.
- All other rows: reviewed, unchanged, out of this task's scope.

Do not skip the walk, and do not record a status change unless the generator or evaluator handoff carries genuine closing evidence.

## Step 3b — Coordination-note register

Active per the template: if the generator or evaluator handoff records a finding deferred as out-of-scope (e.g., drift discovered in the synthesise-plan SKILL's section names, init File 7's capacity keys, the routes.md entry, or the init-subject skeleton — all outside this task's edit boundary), record each as a `COORDINATION-NOTE (open):` line under `### Coordination Notes` in the progress session and surface it in your documentation result. mf-6-review's context-loading sweep greps for these.

## Commit message

Follow the template's Step 6 shape: `[mf-6-3]: feat - Author check route SKILL (ad-hoc idea-vs-plan evaluation)` with a prose body naming the three plan-relative outcomes, the capacity arithmetic, the plan-absent degradation, and the optional-note commit discipline; note any deviation and its rationale. Leave the Co-Authored-By placeholder for the orchestrator.
