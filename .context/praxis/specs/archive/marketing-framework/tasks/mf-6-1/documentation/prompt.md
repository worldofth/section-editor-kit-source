# Documentation Prompt — mf-6-1: `new-cycle` route SKILL

You are the documentation step for mf-6-1. Read `.context/praxis/templates/documentation/deviation.md` at runtime and follow its full procedure (progress session, progress index, task status, deviation recording, diagram evaluation, commit message, process reflection, results). This prompt supplies only the task-specific parameters and adaptations.

Spec path: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Task-specific parameters

- The deliverable is one file: `.frameworks/marketing/routes/new-cycle/SKILL.md`.
- **Variant fallback**: if the generator's handoff reports no deviations, follow the template's standard-session shape (omit the Deviations from Plan section machinery) rather than manufacturing a deviation — the deviation variant is loaded because SKILL authoring carries latitude, not because a deviation is expected.
- **Design-decision record**: the pre-seed mechanism was settled by human decision at task creation — pointer-plus-surface (read the closing cycle's filled quarterly reviews' Decisions lines, surface them in-conversation, record `seeded-from`; no seed file, no new artefact class). If the generator honoured it, note the decision as settled context in the session prose. If the generator deviated from it, that IS a deviation — record it with the human decision quoted as the departed-from plan.
- The `diagrams` array is empty — skip the diagram step. (The plan's Diagram Impact section names an optional deferred `cycle-lifecycle` diagram; it remains deferred and non-blocking — do not create it.)

## Step 3a — Assumption Validation Log audit (task-specific expectations)

Open `spec.md` and walk the AVL table. Expected dispositions for this task:

- **A6** (cycle subtree granularity is the right cut): this task gives A6 its first structural realisation — the route that actually writes the cycle-scoped subtree (plan artefacts, calendar, logs, reviews cycle-scoped; check subject-scoped; corpus framework-scoped). Authoring the writer is NOT evidence the cut is right; that evidence arrives at Phase 8's scenario (e) and SEK's first real rollover. Record the explicit "no row closes this task" disposition naming the realisation and the deferred closure instrument.
- **A5** (pull-based temporal awareness suffices): the pointer-plus-surface pre-seed extends the pull-based posture to rollover (no duplicated seed artefact; consumers read at source). Accumulating evidence; status stays Pending, disposition Phase 8.
- All other rows: reviewed, unchanged, out of this task's scope. A1 is already Confirmed — do not touch it.

Do not skip the walk, and do not record a status change unless the generator or evaluator handoff carries genuine closing evidence.

## Step 3b — Coordination-note register

Active per the template: if the generator or evaluator handoff records a finding deferred as out-of-scope (e.g., drift discovered in init File 7/8/12, the review SKILL's Decisions element, or the routes.md derivation grammar — all outside this task's edit boundary), record each as a `COORDINATION-NOTE (open):` line under `### Coordination Notes` in the progress session and surface it in your documentation result. mf-6-review's context-loading sweep greps for these.

## Commit message

Follow the template's Step 6 shape: `[mf-6-1]: feat - Author new-cycle route SKILL (cycle rollover + pre-seed)` with a prose body naming the five gates, the cycle-id derivation, the pointer-plus-surface pre-seed with seeded-from semantics, and the atomic skeleton-plus-close commit discipline; note any deviation and its rationale. Leave the Co-Authored-By placeholder for the orchestrator.
