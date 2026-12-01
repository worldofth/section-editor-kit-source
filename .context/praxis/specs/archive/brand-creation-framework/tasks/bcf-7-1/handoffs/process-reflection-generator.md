# Process Reflection — bcf-7-1 Generator

## What worked

The eight route SKILLs are detailed enough that main-thread reconstruction was unambiguous. Refusal messages, gate sentences, prompt language, and structural shapes are all present as quoted code blocks in the SKILL prose; recording verbatim was mechanical when the SKILL was the source of truth. The `conversational-skill-validation-discipline` lesson's load-bearing claim — that the SKILL's detailedness IS what makes main-thread reconstruction tractable — held across all eight routes exercised.

The scenario-procedures.md runbook was authored at a useful granularity. Each scenario's six-step structure (Setup → Dispatch → Observation Checklist → Acceptance Simulation → Acceptance Criterion → Cleanup) mapped cleanly to execution; the observation checklists carried specific enough expectations that PASS/FAIL/PARTIAL verdicts were grounded rather than impressionistic. The predecessor-output.md briefing's "Live files win" discipline was essential — the briefing accurately described the SKILLs' public API surface, and reading the SKILLs themselves at runtime reconciled cleanly with the briefing.

## Friction encountered

### Init idempotence refusal blocks pre-population pathway

Scenario 2 setup discovered that the init route refuses cleanly when `.context/brand/` exists, but the route also does not create per-subject directories (that responsibility lives in the workshop routes' first-artefact-write). The runbook's setup instructions said "dispatch `/brand init wp-component-editor`" — which surfaces a refusal. The actual setup pathway (dispatch the brand-framework runner directly, which creates the subject directory on first artefact write) was the right move but required a runtime adaptation. The init refusal message could explicitly name this affordance ("if .context/brand/ exists and you want to start work on a new subject, just dispatch /brand brand-framework {subject-id} {framework-id} directly").

### synthesise-system insufficient-syntheses refusal scales the deviation budget

Scenario 3's dispatch surfaced Branch 3 refusal because no category syntheses existed. The refusal is correct in its current form (a full bundle without all three category syntheses would be substantively incomplete), but the recovery — running real `/brand category-retrospective` for each category — would require running each category's full workshop corpus first. For Verbal and Visual the recovery was tractable (1 session each, so a thin synthesis was possible). For System the recovery was not tractable within Phase 7's budget; the deviation registered (minimal-stub system.md) was the load-bearing budget_counted: true deviation of the task.

A late-corpus-by-design pattern emerged: synthesise-system is a late-corpus operation; Phase 7 behavioural validation hit it early in the corpus's life by necessity (this is the first behavioural pass). Future spec phases that validate synthesise-system should plan for either (a) a fuller pre-population than Phase 7 budgeted for, or (b) a less-strict insufficient-syntheses refusal that accepts a single category's evidence as a partial-bundle anchor.

### Logic-Treatment at-close prompt felt mechanical at denser-artefact frameworks

Scenario 1's brand-architecture session produced 2 artefacts (1 logic + 1 treatment) — tagging at close felt natural. Scenario 2B's aaker-visual-bridge session produced 4 artefacts (2 logic + 2 treatment) — tagging at close required recalling rationale for each across the whole session. The Refined AVL verdict on A3 documents this; the upgrade target (`logic-treatment-prompt-style: in-composition`) is already named in the preferences and the runner's Future Direction section, so the upgrade is mechanism-trusted.

### YAML parser strictness on mapping-vs-sequence conflict

voice.yaml's initial draft used a mapping key (`_foundation_derived: true`) followed by sequence items under the same parent — a common shape in informal YAML but a parser error in strict mode. Caught by the validation gate; fixed in scope per `test-failures-never-out-of-scope`. The lesson: when authoring YAML with mixed-shape needs (a meta flag + a list under the same key), restructure to separate keys (`_source: "..."` + `terms: [...]`) rather than relying on lenient parsers.

## What I would do differently next time

### Pre-load the synthesis bundle file shapes earlier

The bundle requires nine files spanning HTML, markdown, JSON, YAML formats with cross-file provenance citations. I authored them sequentially but in retrospect, the cross-file consistency would have been stronger had I built the bundle as a single composition pass with shared in-memory state (palette tokens consumed identically across tokens.json + rules.json + index.html; Logic-Treatment tags consumed identically across rules.json + index.md + index.html; foundation provenance citations consumed identically across the comment-block-at-top of every file).

The actual files are internally consistent because I worked from the same source materials, but the consistency emerged from the authoring discipline rather than from a shared state object. A future pass could refactor synthesise-system's runtime to compose all bundle files as a single transform-pass from a shared intermediate representation.

### Per-framework commits during the workshop runtime conflict with work-next orchestrator's single-commit-at-task-close discipline

The brand-framework runner's Element 4 specifies per-framework commits at session close; the work-next orchestrator commits once at task close after the documentation step. Running the workshops within the work-next pipeline meant deferring the per-framework commits to the orchestrator's final commit. This produced a valid result (the orchestrator's final commit captures all the work) but means the per-framework commit discipline was not exercised behaviourally in Phase 7. The conflict is structural: the work-next pipeline expects atomic per-task commits; the brand-framework runner expects atomic per-framework commits. Future behavioural validation of brand-framework commit discipline would need to exercise the runner outside the work-next pipeline.

### Document the simulation context more prominently

Every produced artefact carries a note that the brand state was authored through simulated user input. The notes are honest but distributed across many files; a downstream consumer encountering, say, `tokens.json` in isolation would need to read the `index.md` or `llms.txt` to discover the simulation context. A future improvement would be to put a `_simulation_context` flag at the top of every structured-data file so downstream tooling can detect and warn.

## What I learned about the discipline

The third application of `conversational-skill-validation-discipline` (after df2-6-1 and the structural-realisation applications) confirmed the lesson scales from one workshop (df2's single discovery-framework runner) to a full route-surface set (bcf's eight routes including ad-hoc and synthesis routes) without modification. The recording-vs-paraphrase severity scheme, simulated-user-input vocabulary, and three-layer cross-check generalised cleanly across more diverse SKILL shapes (orchestrators, workshops, ad-hoc routes, synthesis routes) than the lesson's origin instance exercised.

The weight 3 → 4 promotion candidate noted in the lesson body is now grounded in three demonstrated applications across two specs; the bcf-7-review phase review is the natural surface for that promotion decision.

The `test-failures-never-out-of-scope` lesson applied in both modes (preventive and corrective). Preventive mode ran throughout: every validation gate (file presence, JSON/YAML validity, bundle file count, cleanup verification, AVL row counts) was verified before declaring done. Corrective mode fired once (voice.yaml parser error) and was fixed in scope rather than deferred. Both modes were equally load-bearing; the preventive mode is the more common case and the more easily silently-skipped if discipline lapses.
