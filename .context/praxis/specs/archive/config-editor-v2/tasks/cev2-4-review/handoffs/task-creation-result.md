# Task Creation Result: cev2-4-review

## Task Overview

- **ID**: cev2-4-review
- **Title**: Phase 4 review — Section Config Edit Experience
- **Phase**: 4 — Section Config Edit Experience
- **What it accomplishes**: Validates the architectural approach of Phase 4 before proceeding to Phase 5 (ConfigTransformer). This is a spec-defined review trigger: "After Phase 4 (section config editing works end-to-end) to validate the architectural approach before building content-type editing."

## Template Catalogue Patterns

- **Review**: Adapted from `templates/review/phase-review.md`. Added Phase 4 focus areas: architectural validation of field-type-as-section approach, recursive nesting correctness, data flow integrity. Added explicit exclusion for the round-trip gap (not a finding). Added guidance on what BLOCK means in this context (the architectural approach fundamentally doesn't work).
- **Human Decision**: Adapted from `templates/review/human-decision.md`. Minimal adaptation — added context in REQUEST_CHANGES about Phase 5 dependency (clean Phase 4 code matters for transformer work).
- **Review Fix**: Adapted from `templates/review/review-fix.md`. Added Phase 4 specific notes about PHP vs React validation commands and ConfigTransformer exclusion.
- **Documentation**: Adapted from `templates/documentation/review.md`. Added Phase 4 diagram references and note about `current_phase` advancement.

## Validations Rationale

- Empty `[]` — review tasks have no automated validations. The review step runs validation commands as part of its analysis, but they are not task-level validations.

## Prompt Design Choices

### Review prompt
- Optimised for: architectural validation. The standard phase-review template analyses code quality across all dimensions, but this prompt adds a dedicated "Phase 4 Focus Areas" section that explicitly asks the reviewer to assess whether the field-type-as-section bet paid off.
- Three focus areas mirror the spec's review intent: (1) does the approach work, (2) does recursion work, (3) is the data flow clean enough for Phase 5.
- Round-trip exclusion is prominent and specific — the reviewer must not raise "saving doesn't produce correct YAML" at any severity level.
- Lesson alignment verification focuses on acceptance-criteria (cev2-4-1's prescribed lesson).

### Human decision prompt
- Added Phase 5 context to REQUEST_CHANGES guidance — pattern inconsistencies should be caught now rather than propagating into transformer work.
- BLOCK criteria includes "the architectural approach fundamentally doesn't work" — this is the review trigger's purpose.

### Review fix prompt
- Added instruction to read the human-decision handoff if provided, honouring pre-made scoping decisions.
- Phase 4 specific notes: PHP changes need `make test`, React changes need the full TS suite, ConfigTransformer is off-limits.

### No context files
- Review tasks read all context dynamically from handoffs, progress sessions, and git history.

## Concerns and Risks

- **Architectural assessment subjectivity**: "Does the approach work?" is more subjective than "do tests pass?" The review prompt provides specific criteria (excessive workarounds, brittle assumptions, components that don't fit naturally) to ground the assessment.
- **Round-trip false positive**: Despite explicit exclusion, the round-trip gap might still surface as a finding if the reviewer interprets a related issue (e.g., crash on save) as the round-trip problem. The prompt distinguishes between "saving doesn't produce correct YAML" (not a finding) and "the editor crashes on save" (a finding).
- **acceptance-criteria lesson**: Prescribed for cev2-4-review to ensure the reviewer verifies that UI goals were actually achieved, not just that tests pass. This aligns with the lesson's reinforcement about round-trip verification — except here, round-trip is explicitly excluded, so the reviewer should focus on the UI rendering and interaction aspects.
