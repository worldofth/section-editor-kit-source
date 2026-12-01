# Task Creation Result — bcf-7-1

## Task Overview

- **ID**: bcf-7-1
- **Title**: Three-scenario main-thread behavioural validation (fresh subject + populated subject + synthesis output)
- **Phase**: 7
- **Phase Title**: Behavioural validation
- **What it accomplishes**: Main-thread conversational behavioural validation per `conversational-skill-validation-discipline` (weight 3). Three scenarios mirror discovery-framework-v2 Phase 6: fresh subject (test-brand-fresh) exercises init scaffold + brand orchestrator + brand-framework runner + per-framework commit + Logic-Treatment tagging; populated subject (wp-component-editor) exercises orchestrator state-summary + Visual workshop with embedded mermaid/HTML/SVG + foundation-impact + check; synthesis output exercises synthesise-system → nine-file bundle + Logic-Treatment carry-through + visual artefact embed. Closes the spec's Assumption Validation Log: up to 10 rows (A1–A10) advance from "Pending (structurally realised)" to Confirmed | Refined | Invalidated based on Phase 7 behavioural evidence.

## Template Catalogue Patterns Referenced

### Generator: `templates/generator/general.md` — ADAPTED (departing from subagent convention)

The general-purpose generator template provides the role-statement, boundaries, context-loading, output-format scaffolding. **Adapted with a Conversational-vs-Autonomous departure**: the prompt's role statement names main-thread execution as non-negotiable and forbids subagent dispatch. This departure is mandated by the prescribed `conversational-skill-validation-discipline` lesson — the SKILLs under test are themselves main-thread conversational facilitations, so a subagent dispatcher would only simulate the runtime, not exercise it.

Mirrors df2-6-1's adaptation precedent (the canonical worked example of this departure in this codebase). df2-6-1's manifest captures the same Conversational-vs-Autonomous departure rationale; bcf-7-1 applies the same shape to a broader SKILL surface (8 routes vs discovery's 6).

The prompt body is intentionally lean — most heavy lifting lives in the two static context files (`generator/predecessor-output.md` and `generator/scenario-procedures.md`) rather than the prompt itself.

### Evaluator: `templates/evaluator/prompt-markdown-only.md` — ADAPTED with Phase Behavioural-S extension

The markdown-only variant drops Phase 1 (Mechanical Checks) entirely because the validations array is `[]`. The Phase Po skip is invoked with the abbreviated rationale (seventeen-recurrence precedent). The qualitative review section adds a behavioural-validation-specific dimension: "the validation evidence supports the AVL row transitions claimed in spec.md."

The load-bearing addition is a **Phase Behavioural-S — Behavioural-Evidence Audit** layered after Phase Q with five sub-checks (S1 quote-source verification, S2 content-surface source-artefact verification with `stat --format='%y %n'` nanosecond-precision artefact resolution, S3 orchestrator suggestion-sort verification against registry order, S4 AVL Phase-7 grounded-citation verification across 10 rows, S5 test-brand-fresh cleanup verification). This phase is the third-layer cross-check in the conversational-skill-validation-discipline's generator-evaluator-reviewer chain.

The Phase Behavioural-S extension is adapted from df2-6-1's evaluator prompt with adjustments for the brand framework's broader surface (10 AVL rows vs discovery's 6; suggestion-sort verification covers both Scenario 1 fresh-subject and Scenario 2 populated-subject orchestrator suggestions).

### Documentation: `templates/documentation/deviation.md` — ADAPTED

Used over `standard.md` because Phase 7's deviation budget is non-zero (the plan reasoning predicts 1–2 deviations likely from latent bugs in Phases 5–6 surfaced during behavioural validation; the pre-population of wp-component-editor's brand state in Scenario 2 setup is a pre-approved deviation noted in the predecessor-output briefing) AND the AVL row transitions inherently reflect-against-assumption outcomes that may be Refined or Invalidated rather than Confirmed.

The Step 3a (Assumption Validation Log Audit) section is the load-bearing closure surface for this task. Phase 7 is the AVL-closure phase for the spec — prior phases advanced rows only to "Pending (structurally realised)" pending behavioural evidence; Phase 7 transitions rows to terminal states or carries explicit deferral notes.

## Validations Rationale

`validations: []`

The deliverable is markdown + spec.md AVL edits + scaffolded artefacts under `.context/brand/subjects/wp-component-editor/`. No source code is modified (except possibly SKILL prose in `test-failures-never-out-of-scope` corrective mode, which is itself markdown). No type-check, lint, test, build, or browser test applies. Confirmed against `.context/praxis/config/commands.json` — all listed commands target TypeScript/PHP/WordPress source surfaces; none apply to markdown-only conversational SKILL validation.

The empty validations array is the correct shape per the `evaluator/prompt-markdown-only.md` variant's contract.

## Prompt Design Choices

### Two-Static-Context-File Scaffolding

Per the `generator/skill-implementation.md` template's "Static Context File Strategy" guidance, this task uses a **two-static-context-file scaffolding**:

1. **`generator/predecessor-output.md`** — carries scope/state context: the eight SKILLs' API surface verbatim (Element contracts, schemas, file paths, role descriptions), the framework registry shape (24 frameworks across 3 categories), the six-key YAML appendix schema (load-bearing for AC5 validation), the nine-file bundle schema (load-bearing for AC6 validation), the three-outcome and three-verdict shapes for check and foundation-impact respectively, and the predecessor deviations Phase 7 must reckon with (bcf-6-1's three pre-approved authoring-latitude deviations).

   It also flags the **load-bearing setup deviation** for Phase 7: the `.context/brand/` tree is currently absent at Phase 7 start, so the plan's assumption that wp-component-editor is "populated" requires pre-population work as part of Scenario 2 setup. The briefing names this as `pre_approved: true, budget_counted: false` so it does not pollute the deviation budget signal.

2. **`generator/scenario-procedures.md`** — carries the turn-by-turn runbook: each scenario's six-step structure (Setup → Dispatch → Observation Checklist → Acceptance Simulation → Acceptance Criterion → Cleanup) with concrete dispatch commands, numbered observation expectations (13 for Scenario 1, 15 for Scenario 2, 15 for Scenario 3), explicit acceptance-simulation vocabulary, hard-checklist cleanup gates, and the AVL update mapping (which scenarios produce evidence for which rows).

This two-file split keeps the prompt body lean (the prompt is ~125 lines vs the predecessor briefing at ~150 and scenario procedures at ~280). Both static files survive the iterate loop without rewrites — if iter-1 evaluator findings prompt prompt-level changes, those land in the prompt; if they prompt scenario-procedure changes, those land in scenario-procedures.md, preserving the prompt-vs-runbook separation.

### Working-Directory Literal Substitution

The literal absolute path `/data/projects/wp-component-editor/` is substituted throughout the generator, evaluator, and documentation prompts (no `{working-directory}` placeholders remain). This is per the `generator/skill-implementation.md` directive that literal substitution is what makes the prompt rule auditable — agents reading a literal path comply by muscle memory; agents reading an unsubstituted token may silently omit the `cd` prefix.

### Verbatim Recording Discipline Reiterated Across Prompts

The verbatim-recording discipline is the load-bearing element of `conversational-skill-validation-discipline`. It is named in:

1. The generator prompt's "Step 2 — Execute the Three Scenarios" section (with severity scheme)
2. The scenario-procedures.md "The validation-evidence.md Deliverable" section (with severity scheme reiterated)
3. The evaluator prompt's "Phase Behavioural-S — Behavioural-Evidence Audit" Sub-check S1 (with the same severity scheme: Critical / High / Medium / Low)
4. The documentation prompt's Step 1 (read the verbatim recording, don't re-interpret it)

Three independent reinforcements of the same discipline is intentional — the discipline is the discipline; paraphrase undermines the validation chain.

### Failure Handling: Corrective Mode Path

Both the generator prompt's Step 4 and the evaluator prompt's verdict rules name the `test-failures-never-out-of-scope` corrective mode explicitly. The likely fix surfaces are the eight SKILL files under `.frameworks/brand/routes/`. An architectural-problem escalation gate is named: if a failure indicates an architectural problem (e.g., the runner needs category-conditional branching it explicitly avoids), the generator pauses and surfaces to the human rather than authoring a large-scope architectural fix inline. This matches df2-6-1's escalation path.

### AVL Closure Logic

Phase 7 advances up to 10 rows, more than df2-6-1's 6. The mapping of scenarios → rows is explicit in scenario-procedures.md. The deferral path for A4 is named explicitly (no Phase 7 scenario exercises voice-system; the row can be left at Pending with deferral rationale).

The evaluator's Phase Behavioural-S Sub-check S4 verifies every advanced row's Validation Method and Outcome columns are grounded; non-advanced rows must carry explicit deferral rationale (else Medium finding).

## Context Files Chosen

| File | Rationale |
|---|---|
| `generator/predecessor-output.md` | Verbatim API surface from the eight Phase 1–6 SKILLs; pre-loaded so the generator doesn't need a discovery loop during scenarios; flags the load-bearing setup deviation (brand tree absent at Phase 7 start) |
| `generator/scenario-procedures.md` | Turn-by-turn runbook for three scenarios with concrete dispatch commands, observation checklists, AVL update mapping; future re-execution against an evolved tree reproduces same evidence shape |

Both files are referenced in the generator step's `context` array in `index.yaml`. They are NOT referenced in the evaluator or documentation step's context arrays — the evaluator reads them at runtime to verify the generator's reading, and the documentation step reads them only via the generator's handoff.

## Predecessor Deviations

The generator must work with three pre-approved authoring-latitude deviations from bcf-6-1, quoted verbatim in predecessor-output.md:

> 1. "HTML rendering shape decisions — inline swatches vs SVG, type-sample layout, diagram embedding"
> 2. "Per-content-type prompts/{content-type}.md structure — example count, system-prompt verbosity, anti-example framing"
> 3. "llms.txt section ordering and token-budget targets"

None are runtime divergences. They are authoring choices that already inform the synthesise-system SKILL's prose. Phase 7's Scenario 3 validates the SKILL as it stands; these deviations do NOT trigger separate validation.

The other Phase 6 tasks (bcf-6-2, bcf-6-3) and the Phase 6 review (bcf-6-review) passed with no carry-forward concerns affecting Phase 7 scenarios.

## Concerns and Risks

### Brand Tree Absent at Phase 7 Start

The most load-bearing concern: `.context/brand/` does not exist at Phase 7 start. The plan's text assumes wp-component-editor is a "populated subject" at Phase 7, but no prior phase populated it. The bcf-7-1 generator must establish the populated state as part of Scenario 2 setup. This is captured as a pre-approved deviation in predecessor-output.md (`pre_approved: true, budget_counted: false`); it does not pollute the deviation budget signal but must be recorded for audit-trail integrity.

### Scenario 3 Precondition Uncertainty

synthesise-system may have an insufficient-syntheses refusal that triggers when the populated subject has only 1–2 session artefacts (Verbal `brand-architecture-v1.md` + Visual `aaker-visual-bridge-v1.md` from Scenario 2) and zero category syntheses. The scenario-procedures.md handles this by branching at Setup step 1: if the route refuses, pre-populate category-retrospective for verbal + visual to land syntheses; if it accepts, proceed. The branch is named explicitly so the generator doesn't have to improvise at runtime.

### A4 Deferral Path

A4 (voice-system consolidation) is unlikely to receive direct Phase 7 evidence because the scenarios sample brand-architecture (Verbal) + aaker-visual-bridge (Visual) but do not specifically exercise voice-system. The evaluator's Phase Behavioural-S Sub-check S4 acknowledges this and requires explicit deferral rationale in the Outcome column. A4's confirmation will come from the first real workshop run that exercises voice-system, not from bcf-7-1.

### Iteration Tolerance for Conversational Sessions

Conversational SKILL execution may surface real bugs in iter-1 (per `static-context-briefing-inaccuracy-as-iter-1-signal` weight 3) that require iter-2 rounds. The phase-review precedent across df2-6-1 suggests iter-1 can hit findings that the generator addresses cleanly in iter-2 without indicating systemic problems. Iteration tolerance should be the standard 3 rounds; bcf-7-1 does not pre-emptively widen the tolerance.

### Live-User-Reproduction Distinction

Per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4), bcf-7-1 is NOT a live-user-reproduction-against-a-named-live-site-post task — it is a main-thread conversational SKILL behavioural validation. agent-browser is NOT the correct tool here; main-thread execution of the SKILLs IS the validation. The lesson does not apply in inverted form; the validation generator IS the SKILL's runtime per `conversational-skill-validation-discipline`.

## New Template Catalogue Patterns Identified

No new templates proposed. The two-static-context-file scaffolding is a known pattern from `generator/skill-implementation.md`; the Phase Behavioural-S extension is captured in `evaluator/prompt-markdown-only.md` already; the deviation documentation template handles the AVL closure logic without new variants.

The bcf-7-1 + df2-6-1 paired precedent (two specs each with one main-thread behavioural-validation task across two cycles) is the third application instance of `conversational-skill-validation-discipline` (the lesson's body notes this is the weight-3 → weight-4 promotion candidate after Phase 7 close). The bcf-7-review subagent should consider whether to recommend the weight promotion in Section 2 of its review.
