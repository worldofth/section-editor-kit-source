## Session 18 - 2026-04-24T14:24:42Z

### Task: disc-5-3 - Author discovery-messaging SKILL.md
**Status**: passed
**Complexity**: 1hr

### What was done

The generator authored `.frameworks/discovery/routes/discovery-messaging/SKILL.md`, the fourth and final category-session skill in the discovery framework. The skill follows the canonical nine-section structure established by discovery-identity (Phase 4) and replicated across discovery-positioning (disc-5-1) and discovery-audience (disc-5-2).

The file implements all required contracts: four phase gates with explicit user approval points, four-element contract (re-entry detection, skip-with-reason logging, coverage-map tracking, session-artefact format), complete boundaries documentation, pre-init refusal pattern, per-framework facilitator notes for all three messaging frameworks (storybrand, value-proposition, three-word-brief-voice), and the deliberate IS-vs-SOUNDS split distinguishing what the brand IS (positioning category) from how the brand SOUNDS (messaging category).

The evaluator identified one finding during iteration 1: line 18 in the Philosophy section contained a bare reference to `three-word-brief` (positioning's framework id) outside the three-word-brief-voice facilitator-note paragraph. This violated the three-word context-aware check rule. The generator applied the exact remediation path the evaluator specified, replacing the framework-id citation with category-level language ("positioning category" / "this category"). The iteration 2 evaluator confirmed the finding was resolved with no new issues introduced.

All acceptance criteria passed:
- All four phase gates present with verbatim required text
- All four elements of the Four-Element Contract documented with field-level detail
- Boundaries section with all required statements
- Pre-init refusal with three required elements
- Per-framework facilitator notes with cross-recruitment citations (storybrand → ideal-client, empathy-map; value-proposition → jobs-to-be-done, dunford-positioning; three-word-brief-voice → contrast with three-word-brief)
- IS-vs-SOUNDS split with all four required elements confined to the facilitator-note paragraph
- Cross-source schema parity confirmed: all five YAML appendix keys match discovery-identity verbatim across all four siblings
- Portability grep: zero hits for WordPress/npm/docker references
- Stale-reference grep: all hits are load-bearing citations required by the per-framework facilitator notes mandate

### Decisions Made

- Replicated the discovery-identity structural pattern exactly, preserving the nine-section organization that had proven canonical across the first three category-skills.
- Held the IS-vs-SOUNDS split as a deliberate pedagogical device, requiring references to positioning's `three-word-brief` only within the permitted three-word-brief-voice facilitator-note paragraph, preventing accidental framework leakage.
- Anchored the three messaging frameworks' facilitator notes to their canonical sources: storybrand per StoryBrand Hero's Journey doctrine (hero-vs-guide redirect); value-proposition per canvas-symmetry diagnostic and functional/outcome/value chain language; three-word-brief-voice per observation-based words and forced-choice tone-dimension discipline.

### Validations

- **File creation**: `.frameworks/discovery/routes/discovery-messaging/SKILL.md` confirmed present at 200+ lines
- **Structural parity**: Eight H2 headings in canonical order, matching all three sibling files exactly
- **Frontmatter shape**: Six required fields present in correct order (name, description, argument-hint, user-invocable, model, effort)
- **Phase gates**: Five case-insensitive "wait for user" hits; minimum requirement is four
- **Four-element contract**: All elements documented with full sub-detail; canonical-source pin present
- **Pre-init refusal**: All three required elements (tree-does-not-exist explanation, concrete recovery path, no-artefact assertion)
- **Boundaries section**: All required statements confirmed
- **Cross-source schema parity**: Five YAML keys (`questions-deployed`, `lenses-touched`, `re-entry-markers`, `session-retrospective-notes`, `skipped-frameworks`) verified identical across all four siblings
- **IS-vs-SOUNDS split**: All four required checks pass within facilitator-note paragraph
- **Three-word context-aware check**: `three-word-brief` (positioning) references confined to line 172 only; line 18 rephrase uses category-level language
- **Portability grep**: Zero hits
- **Git status**: Only declared deliverables and handoff artifacts present

### Issues encountered and fixed

**Iteration 1 finding — `three-word-brief` reference outside permitted paragraph (line 18)**
- **What broke**: The evaluator's three-word context-aware check rule flagged line 18 in the Philosophy section containing the bare `three-word-brief` framework id outside the three-word-brief-voice facilitator-note paragraph. The rule mandates that `three-word-brief` references (positioning's framework) must appear only within the three-word-brief-voice facilitator-note paragraph, to prevent accidental framework leakage.
- **Why it happened**: The initial implementation previewed the IS-vs-SOUNDS concept pedagogically in the Philosophy section, naming both frameworks by id. This design choice supported reader orientation but violated the strict location rule.
- **How fixed**: The generator replaced "the positioning category's `three-word-brief` and this category's `three-word-brief-voice`" with category-level language: "The IS-vs-SOUNDS split — between what a brand IS (positioning category) and how a brand SOUNDS (this category)". This preserves pedagogical clarity while confining the `three-word-brief` framework id to its sole permitted location (line 172's facilitator-note paragraph).
- **Learning**: The stale-sibling-identifier guardrails serve as location-sensitive controls, not binary ban-on-mention rules. The IS-vs-SOUNDS split's discipline requires carefully scoped references: the positioning framework can be named in context-loaded prose (facilitator-note paragraph) but not in preview prose (Philosophy). This distinguishes intentional cross-category design from accidental copy-paste leakage.

### Lessons Applied

- `acceptance-criteria` — The generator's Acceptance Reasoning section enumerates every required contract element (phase gates, four-element contract, boundaries, pre-init refusal, per-framework facilitator notes with IS-vs-SOUNDS split, cross-source schema parity, portability grep). The evaluator's two-pass acceptance audit verifies these claims against the file independently.
- `two-pass-acceptance-audit` — The evaluator's Phase A audit confirmed handoff substantiveness (all required checks covered) and independently verified claims via grep+diff. The iteration 2 audit explicitly flagged and closed the handoff gap from iteration 1 (three-word context-aware check was not separately adjudicated until iteration 2's explicit coverage).
- `three-layered-portability-discipline` — Portability grep ran with zero hits; the file contains no WordPress/npm/docker references. The skill is framework-agnostic and portable to any codebase following the `.context/discovery/` tree structure.
- `cross-source-schema-parity` — Element 4's canonical-source pin verified against discovery-identity; all five YAML appendix keys match verbatim across all four siblings. The generator explicitly read disc-5-1 and disc-5-2 at runtime and confirmed schema equivalence.
- `cross-category-schema-parity-via-predecessor-read` — Both prior Phase 5 siblings read at runtime and confirmed schema-equivalent in the generators' Acceptance Reasoning sections.

### Next action

Task is complete. The discovery-messaging SKILL.md is authored, evaluated to passing status, and ready for integration. The next task (disc-5-4) updates routes.md to mark the four category skills as authored. This is a mid-phase task; current_phase remains 5.
