# Documentation — skt-7-1: SEK_Demo_Importer service + token fixtures + media sideload + _sek_data remap

You are the documentation step of a standard task. Follow
`.context/praxis/templates/documentation/deviation.md` in full (this task is expected to carry
deviations — design/authoring latitude on placement, fixtures, and media handling). This prompt supplies
task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-7-1`. Task title: "SEK_Demo_Importer
service + token fixtures + media sideload + _sek_data ID remap". Complexity: 4hr.

You do not modify source/deliverables, run tests, or run any state-changing git command — the
orchestrator commits. Follow the deviation template's steps: write the progress session (deviation
variant if the generator reported deviations, otherwise record "no deviation"); update the progress
index; update this task's status/fields; record deviations at task + meta level; evaluate the diagram;
craft the commit message; write the process reflection.

Task-specific handling:

1. **Commit type.** `feat` — a new production capability ships (the demo-content importer service). Not
   `test`, even though the task adds PHPUnit coverage; the service is the load-bearing deliverable.

2. **Deviation recording.** Likely deviations to expect and record honestly (per the generator handoff):
   the plugin-side placement (if it departed), the **images copy-from-spec-assets reconciliation**
   (skt-4-3 landed the images in the spec-assets dir, not a theme; the importer copies them into
   `demo-content/images/` to be self-contained), the **resolved canonical-writer question** (the
   importer mirrors `PostMeta` line 47 because `PostMeta::save()` is `$_POST`-coupled and not reusable —
   this is a research §4 "verify at implementation" item, frame it as a finding-resolves-open-question,
   `budget_counted: false`), the token scheme, and any relational-entity / idempotency design choice.
   Classify each `pre_approved` / `budget_counted` per the template's field semantics; most here are
   design decisions within task latitude (`budget_counted: false`). Run the mechanical
   task-level-array-population check.

3. **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`, then walk it.
   **No formal AVL row closes this phase** — A1–A9 are all Confirmed and none is scoped to the importer.
   Record the explicit "no row closes this phase" disposition. BUT note in the session prose that skt-7-1
   resolves the spec's open (non-AVL) question from "What We Don't Know" — "whether the plugin exposes a
   canonical validated `_sek_data` writer the importer should use": the answer is no, the importer
   mirrors `PostMeta`'s write shape. This is a `How We'll Learn` resolution, not an AVL flip; do not
   invent an AVL row for it.

4. **Diagram.** `diagrams: [architecture/crud-operations.md]`. The importer adds a new `_sek_data` write
   path (programmatic seed, distinct from the form-save path). Read the diagram and assess impact —
   likely a minor additive update (a new write actor/path) rather than a structural change; make the
   direct update via `/mermaid-diagram update` if additive, or flag `outdated` if uncertain. Run the
   mermaid parse self-check after any direct edit.

5. **Coordination notes.** If the generator or evaluator deferred any out-of-scope finding (e.g. a
   drift in the spec-assets image set, or a skt-7-2 carry-forward that is really a defect), record a
   `COORDINATION-NOTE (open):` line. Carry-forwards that are simply "skt-7-2 will hook onto this" are
   normal task sequencing, not coordination notes.

6. **`current_phase` / `next_task`.** This task's phase is 7; if higher than the index's `current_phase`,
   advance it. Recompute `next_task` per the priority order — after a clean skt-7-1, the next pending
   task is `skt-7-2` (its dependency `skt-7-1` is now passed).

Use the literal placeholder `{orchestrator will substitute}` in the `Co-Authored-By` line. Keep the
first commit line under 72 chars. Return your results using
`.context/praxis/templates/handoff/documentation-result.md`.
