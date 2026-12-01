## Session 17 - 2026-06-06

### Task: bcf-5-4 - Author review-questions SKILL
**Status**: passed
**Complexity**: 1hr

### What was done

The documentation step recorded the delivery of the `review-questions` SKILL by the generator and its structural verification by the evaluator. The generator authored one new file at `.frameworks/brand/routes/review-questions/SKILL.md` (363 lines) implementing the brand framework's shared-corpus question-maintenance workshop. The evaluator issued a Pass verdict with one Medium finding (provenance marker casing inconsistency inherited from the discovery canonical) across all structural (S1–S7), pattern-parity (P), and qualitative (Q1–Q7) phases.

**Files recorded:**
- `.frameworks/brand/routes/review-questions/SKILL.md` — New file, 363 lines. The brand `review-questions` SKILL extending discovery's review-questions with three documented brand-specific elements: nine-step context loading (adds deliberate-omission note for the foundation check at step 3, explaining it "would be malformed" since the route has no subject id), single-branch pre-init refusal (foundation-refusal branch absent because the route operates without subject id, with explicit prose explaining why), and Per-Operation Facilitator Notes with brand-specific lenses (ai-voice eval-case-design for Add operation; Visual lens-identity drift for Update operation; System lens-rename lineage for Retire/merge operation).

**Progress files created during this session:**
- `.context/praxis/specs/brand-creation-framework/progress/session-017.md` — This session record.

### Decisions Made

- **NO-subject-scope discipline as defining constraint**: The review-questions route is the only brand SKILL without a subject-id slot in its argument shape. Unlike every other brand SKILL (orchestrator, runner, retrospective), review-questions operates against the shared brand questions corpus (`.context/brand/questions/{framework-id}/`) with no subject-scoped mutation surface. The argument-hint shape `<operation> <framework-id> [question-id]` has three positional slots: operation and framework-id are required, question-id is optional for add/update, mandatory for retire/merge. The absence of subject-id is enforced at three surfaces: (1) argument shape validation (S2), (2) Context Loading Step 3 (Q1 — explicit omission of the foundation-check because "the check would be malformed"), (3) Boundaries section with bold `**NO subject scope.**` language and explicit scope-violation wording. This discipline is the route's defining characteristic and distinguishes it from the orchestrator/runner/retrospective pattern.

- **Provenance marker substring as cross-route distinguisher**: The history-entry mutation schemas in Element 3 carry the provenance marker substring `deliberate corpus work by user via review-questions` verbatim in all seven rows of the mutation table and in all three operation Phase 3 execution blocks. This substring is distinct from the retrospective's marker `retrospective session for subject {subject-id}, category {category}`. The two markers are distinguishers: mutations written by `/brand review-questions` carry the first marker, mutations written by `/brand category-retrospective` carry the second. The cross-source parity audit (S6B / Q4) confirmed the marker appears in discovery's review-questions SKILL with the same mixed casing (Add row uses lowercase `deliberate`, Update/Retire/Merge rows use `Deliberate` with capital D) — the brand SKILL inherited this casing pattern faithfully from the discovery canonical rather than introducing it. The evaluator classified this as Medium rather than High because the inconsistency is inherited from the canonical, not a generator defect.

- **Single-voice main-thread conversational facilitator design**: The review-questions SKILL is not a dispatcher orchestrating sub-agents. It is a phase-gated workshop SKILL running in the main thread with a single human voice (the operator) engaged at three canonical phase gates. The opening role statement (line 10) frames the route as "Maintain the shared brand questions corpus through deliberate, manual question-management operations." The Philosophy section (line 16) names the route as having "**no subject**" and emphasises "the shared-corpus mutation surface, the deliberate-manual counterpart framing, the single-voice main-thread facilitator discipline." The three operations (Add/Update/Retire-or-Merge) each have four phases, with the Phase 2 → Phase 3 gate as the load-bearing human-approval point before any mutation is written to `.context/brand/questions/` or `.context/brand/frameworks/`. This discipline mirrors bcf-5-1 (orchestrator) and bcf-5-3 (retrospective) in structure and naming.

- **Per-operation facilitator notes as brand-specific surface**: The review-questions SKILL carries three paragraphs of per-operation facilitator notes (lines 322–326) rather than generic boilerplate. Each paragraph surfaces a brand-specific lens for the corresponding operation: (1) Add operation names the `ai-voice` framework's `eval-case-design` lens and reinforces the read-aloud test for eval-case prompt text; (2) Update operation names the Visual framework's lens-identity drift between `distilled-principles` and `fixed-vs-variable-decomposition` as a clarification-vs-drift signal; (3) Retire/merge operation names the System framework merge candidates from lens-rename drift (`token-architecture`, `components-and-rules`, `seed-and-roles` → `seed-and-brand-relevance` per bcf-4-1). These three notes encode facilitation variance that is brand-specific and operationally necessary (the Phase 2 dialogue must surface category-appropriate tensions without requiring explicit branching logic).

- **Runtime verification for total_questions ambiguity**: The briefing stated that brand's questions-index schema (init File 5) does NOT carry a `total_questions` integer. However, the live `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` carries `total_questions: 6` at line 1, contradicting the briefing. Per the live-files-win override instruction in both canonical-sources.md and context-references.md, the live file wins. The SKILL resolves this by instructing the operator to "confirm at runtime against the live questions-index file" at Phase 3 (line 121) rather than hard-coding either direction. This surfaces the discrepancy to the operator at runtime so they see the difference rather than the SKILL silently encoding a wrong assumption. This is the correct behaviour under live-files-win and matches the protocol in bcf-5-2 (runner).

### Lessons Applied

**conversational-vs-autonomous (weight 4)**: Applied as per the review-questions SKILL's main-thread single-voice design. The route is a phase-gated workshop SKILL with no sub-agents and nine documented phase gates (three operations × three inter-phase transitions: Phase 1 → 2, Phase 2 → 3, Phase 3 → 4 for each operation). The Phase 2 → Phase 3 gate is explicitly named as load-bearing per human-approval-before-shared-corpus-mutation discipline (lines 93, 167, 225 each carry the canonical gate sentence "Wait for user to explicitly approve moving forward, then proceed to Phase 3"). The opening role statement at line 10 frames the route as facilitating "Maintain the shared brand questions corpus through deliberate, manual question-management operations" — consistent with discovery's conversational shape and brand's single-voice facilitator discipline. The evaluator confirmed all nine gates present at lines 53 of evaluator-result-1.md: "Gate sentence ('Wait for user to explicitly approve moving forward') hits: 13 total occurrences across the three operations. Well above the required 9 minimum." The SKILL prose names the single-voice discipline explicitly in Philosophy (line 16 — "the single-voice main-thread facilitator discipline") and reinforces it in Boundaries (line 330 — "Main thread; single-voice; no sub-agents").

**Conversational-vs-autonomous lesson realisation evidence — structural discipline witnessed**: The evaluator's S7 NO-subject-scope audit (lines 84–110 of evaluator-result-1.md) documented the structural realisation of the no-subject-scope discipline. Lines 336, 347, 361 all mention `.context/brand/subjects` only in negative-scope assertions (Boundaries line 336 uses bold `**NO subject scope.**`, line 347 says "entirely out of scope", line 361 says "Does not write to any subject path"). Zero appearances of `.context/brand/subjects` in positive-scope prose (Context Loading, Philosophy, Operations, Element 3). The argument-hint shape (line 4) is three positional slots `<operation> <framework-id> [question-id]` with no subject-id contamination. This structural realisation is the defining discipline. Cite as evidence the following sentence from the evaluator's S7 audit (line 86): "`.context/brand/subjects` appearances (lines 336, 347, 361): all three are in negative-scope assertions within Boundaries and What-Route-NOT-Do. Zero appearances in Context Loading, Philosophy, Operations, or Element 3. **No positive-scope contamination. No finding.**"

**Cross-source-schema-parity (weight 5)**: Applied as the seventh brand-spec application across all phases. Element 3 mutation schemas were authored against the live init SKILL File 5/6/7 (at `.frameworks/brand/routes/init/SKILL.md`) rather than relying solely on the briefing's quotes. The live aaker-dimensions index confirmed the total_questions discrepancy, which the briefing had characterised incorrectly. The provenance marker substring was authored verbatim from canonical-sources.md (the briefing) and cross-checked against the live category-retrospective SKILL (bcf-5-3 output) to confirm the two markers are distinct and non-identical. The evaluator's Phase S6 cross-source schema parity audit (lines 64–82 of evaluator-result-1.md) confirmed: (A) Questions-index keys `framework_id`, `framework_category`, `coverage_lenses`, `questions` with per-entry `{id, weight, lens, status, summary, file}` (lines 270 of SKILL); (B) Provenance marker substring present in three history-entry shapes (lines 107, 304, 308 of SKILL — Add, Update, Retire rows); (C) Pin sentence present verbatim at line 318: "These schemas mirror `.frameworks/brand/routes/init/SKILL.md` File 5 (questions-index), File 6 (question-detail), and File 7 (framework-detail); any drift is a finding." The evaluator confirmed all three parity surfaces without drift found.

### Assumption Validation Log Audit

For **bcf-5-4**, the following AVL rows are directly affected:

**A10 — Lazy context loading (bounded per-operation read scope)**:
**Status change: Pending (structurally realised, runner + retrospective side) → Pending (structurally realised, runner + retrospective + review-questions side)**

The review-questions SKILL's Context Loading section (lines 22–36 of the SKILL) enumerates nine numbered loads:
1. Operation + framework-id parse from arguments
2. Probe `.context/brand/` for existence
3. Deliberate omission of foundation check (the route has no subject id, so the check "would be malformed")
4. Framework-id validation against `.context/brand/frameworks/index.yaml`
5. Read framework definition file
6. Read questions-index for the framework
7. Read question detail file (for update/retire/merge operations)
8. Read surviving question detail file (for merge operations)
9. Optionally read preferences.yaml

The read scope is bounded per-operation and per-framework: the review-questions reads one framework definition + one questions-index + optional one or two question detail files per operation. This is still bounded read scope (does not scale with corpus size), so A10 continues to hold. The evaluator confirmed this as "bounded per-operation structural realisation" (evaluator-result-1.md lines 35: "Nine numbered loads confirmed... matches the briefing's prescription.").

Update spec.md row A10:
- **Current Status**: "Pending (structurally realised, runner + orchestrator + retrospective + review-questions side)"
- **Validated When**: "Phase 5 (bcf-5-1 orchestrator + bcf-5-2 runner + bcf-5-3 retrospective + bcf-5-4 review-questions)"
- **Validation Method**: "Structural verification: (1) Orchestrator reads registry + per-subject state + one content excerpt; (2) Runner reads one framework definition + one question index + optional prior artefact + optional preferences; (3) Retrospective reads all frameworks in one category (bounded per-category: 6–9 frameworks); (4) Review-questions reads one framework definition + one question index + optional one or two question-detail files. All four layers apply lazy-loading discipline within bounded scopes."
- **Outcome**: "Lazy context loading realised across all four layers (orchestrator / runner / retrospective / review-questions). Bounded read scope per framework (runner + review-questions) and per-category (retrospective) holds. No route pre-loads all 24 framework definitions or full question corpus. A10 continues to hold."

**A2 / A3**: Not directly affected by this task (review-questions operates on the shared corpus, not subject-scoped content). Note as considered-and-not-updated per prompt directive Step 3a.

### Deviations

One Medium finding recorded by the evaluator (M1 — provenance marker casing inconsistency), but classified as non-blocking because the inconsistency is inherited from the discovery canonical review-questions SKILL, not introduced by the generator. The evaluator's Process Reflection (lines 225–234 of evaluator-result-1.md) confirms: "The case-sensitive grep returned only 3 hits, below the 7 expected. Cross-checking the discovery canonical confirmed the brand SKILL's mixed-casing matches its source — the evaluator test as written would also return ~3 hits against the discovery SKILL. This required judgment: classify as High per Q4's literal criteria ('inconsistent across the seven'), or treat as Medium given the inherited-from-canonical context. The latter is the more accurate classification because the finding traces to the canonical source rather than the generator."

No deviations in task execution. The deliverable follows the required structure and content specification in full. The NO-subject-scope discipline is the defining constraint and is structurally enforced at three surfaces. The canonical-source pin sentences are embedded verbatim. File length 363 lines is within the expected range (discovery's review-questions is 387 lines; brand's 363-line count reflects the brand SKILL legitimately being tighter due to prose-over-lists convention in Boundaries/Close sections).

### Next action

All four Phase 5 implementation tasks are now complete:
- bcf-5-1 (orchestrator SKILL) — passed
- bcf-5-2 (runner SKILL) — passed
- bcf-5-3 (category-retrospective SKILL) — passed
- bcf-5-4 (review-questions SKILL) — passed

Proceed to bcf-5-review (Phase 5 review — workshop machinery), the next eligible task in the Phase 5 queue. The review-questions SKILL is delivered and verified. The brand framework's core SKILLs and workshop machinery are now complete.
