# Task Creation Result: cev2-5-review

## Task Overview

- **ID**: cev2-5-review
- **Title**: Phase 5 review — ConfigTransformer Update
- **Phase**: 5 — ConfigTransformer Update
- **What it accomplishes**: Validates the transformer changes from cev2-5-1 and cev2-5-2 before Phase 6 (content-type editing) depends on them. This review specifically validates spec assumption A1: "ConfigTransformer can be simplified with purpose-built forms." Phase 6 depends on the transformer being correct for the content-type path.

## Template Catalogue Patterns

- **Review**: Adapted from `templates/review/phase-review.md`. Added Phase 5 focus areas: handle mapping completeness (cross-reference every field-type YAML against switch statements), round-trip fidelity (test coverage matrix), type injection correctness, structural transform preservation, content-type path safety, and assumption A1 verdict. These focus areas are more concrete than a generic phase review because the transformer has a clear correctness property: every field type must round-trip.
- **Human Decision**: Adapted from `templates/review/human-decision.md`. Added Phase 6 dependency context in REQUEST_CHANGES guidance — transformer correctness matters because content-type editing depends on it.
- **Review Fix**: Adapted from `templates/review/review-fix.md`. Added PHP-only validation note (make test, no TypeScript checks). Added instruction to read human-decision handoff first when present.
- **Documentation**: Adapted from `templates/documentation/review.md`. Added note about current_phase advancement (Phase 5 review passing should advance current_phase) and next_task computation (cev2-6-1 after Phase 5 passes).

## Validations Rationale

- Empty `[]` — review tasks have no task-level automated validations. The review step analyses code quality; the review-fix step runs validation commands as part of remediation.

## Prompt Design Choices

### Review prompt
- The six Phase 5 focus areas are designed to catch the specific failure modes of a handle-mapping refactor: missing handles (data loss), incorrect structural transforms (corruption), type injection bugs (field types not set), and content-type path regression.
- The test coverage matrix section asks the reviewer to enumerate field-type-by-field-type coverage, which is the acceptance-criteria lesson applied at the review level.
- Assumption A1 verdict section asks for a quantitative assessment (lines added/removed) — this feeds into the spec's assumption validation log.

### Human decision prompt
- REQUEST_CHANGES guidance emphasises Phase 6 dependency: if handle mappings are wrong now, they propagate into content-type transformer work. This creates urgency for correctness.
- BLOCK criteria includes "transformer fundamentally does not work with direct handles" — this would invalidate assumption A1 and require rethinking the approach.

### Review fix prompt
- PHP-only validation: only `make test`, no TypeScript checks.
- Human-decision handoff takes priority over re-asking for scoping decisions.

## Concerns and Risks

- **Encoded bugs**: If cev2-5-1 introduced bugs and cev2-5-2 encoded them as passing tests, the review is the last chance to catch them. The handle mapping cross-reference (every YAML vs every switch case) is the key detection mechanism.
- **Content-type path**: This path is not covered by the Phase 5 tests (those focus on section configs). The review should verify it's not inadvertently broken, but comprehensive content-type testing happens in Phase 6.
