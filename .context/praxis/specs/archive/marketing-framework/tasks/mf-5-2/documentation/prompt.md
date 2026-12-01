# Documentation Prompt — mf-5-2: `review` route SKILL

You are the documentation step for mf-5-2. Read `.context/praxis/templates/documentation/deviation.md` at runtime and follow its full procedure. This prompt supplies the task-specific parameters.

Spec path: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Task-specific parameters

- The deliverable is one file: `.frameworks/marketing/routes/review/SKILL.md`.
- **Variant fallback**: if the generator reports no deviations, follow the standard-session shape. No deviation site was pre-identified; the prompt did flag one watch surface — if the generator recorded a deviation on the gap-recovery or period-derivation design (the pre-pinned shapes proving unworkable against the landed Phase 4 prose), record it faithfully and tag it as A5 evidence in the deviation description.
- The `diagrams` array is empty — skip Step 5.

## Step 3a — Assumption Validation Log audit (task-specific expectations)

Open `spec.md` and walk the AVL table. Expected dispositions:

- **A4** (commit-per-living-document-interaction): second structural realisation (the review route's one-commit-per-invocation joins the log route's per-exchange commit). Still authoring-side evidence only; record the "no row closes this task" disposition citing both routes' commit elements, closure deferred to Phase 8 / SEK's first cycle.
- **A5** (pull-based temporal awareness suffices): the review route completes the pull-based loop — the orchestrator detects and suggests, this route closes, and the gap-recovery design shows the loop's behaviour after silence. Accumulating evidence; status stays Pending; disposition is Phase 8's instrument (scenario b exercises exactly this route's recovery path). If the generator recorded a gap-recovery deviation, quote it in the A5 notes.
- **A6** (cycle subtree granularity): the review files' cycle-scoped placement got its second consumer this task; reviewed, unchanged, closure later.
- All other rows: reviewed, unchanged, out of scope.

## Step 3b — Coordination-note register

Active per the template. Likely deferral surfaces for this task: drift discovered in init Files 11/12 (outside edit boundary), disagreement between the orchestrator's catch-up shape and what this route could honestly implement, or a log-route seam issue (closed-month guard keying). Record each as a `COORDINATION-NOTE (open):` line under `### Coordination Notes` in the progress session and surface them in the documentation result — mf-5-review greps for these.

## Commit message

`[mf-5-2]: feat - Author review route SKILL (tiered cadenced reviews)` with a prose body naming the tier argument, the facts-only pre-fill, the ≤5+1 interview cap, the quarterly Decisions grammar, and the gap-recovery shape; note any deviation and its rationale. Leave the Co-Authored-By placeholder for the orchestrator.
