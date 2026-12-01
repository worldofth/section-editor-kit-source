# Task Creation Result: cev2-review-full

## Task overview

Task cev2-review-full is the terminal full-spec review for config-editor-v2. All 8 implementation phases (1 through 8, including the fractional Phase 6.5) have been completed and individually reviewed. This holistic review examines the entire spec as a coherent whole: end-to-end data flow from field-type YAML authoring through PHP loading, React rendering, ConfigTransformer round-trips, and content-type editing. It also covers cross-phase consistency, completeness against the original spec, accumulated process observations, and template evolution across the spec's lifetime.

This is a Phase 999 task — the final quality gate before the spec can be moved from active to completed.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/full-spec-review.md`, the holistic review template. The template provides the comprehensive methodology: context loading across all phases, nine analysis dimensions (end-to-end data flow, cross-phase consistency, completeness, component boundaries, previous review integration, spec fidelity, process observations, task design assessment, template evolution), severity categorisation, and the three-section output format (code findings, lessons, template catalogue).

The adaptation injects six config-editor-v2-specific focus areas that the generic template cannot know about: field-type YAML completeness verification (cross-referencing against the TypeScript FieldType union), PHP-to-React data flow tracing (AdminPages -> ConfigTransformer -> editor mount), ConfigTransformer round-trip fidelity, content-type section picker verification, .wce.yml onboarding security review, and Phase 8 removal completeness (orphaned references to old meta-configs).

The human-decision prompt uses `templates/review/human-decision.md` with minor adaptation: the APPROVE criteria note this is the final gate before spec completion, giving the human context that approval means the spec is ready to close.

The review-fix prompt uses `templates/review/review-fix.md` with one key adaptation: the human-decision scoping is already decided before review-fix runs, so the prompt instructs the agent to read the human-decision handoff rather than re-presenting findings. The validation section includes both TypeScript and PHP commands since findings may span the full stack.

The documentation prompt uses `templates/documentation/review.md`, adapted for the full-spec review context. The key difference from phase-review documentation is that `next_task` computation points to `cev2-final` on success (the spec completion task) rather than the next phase's first implementation task.

## Validations rationale

The validations array is empty (`[]`), which is standard for review tasks. The review step runs validation commands itself as part of its analysis. If the review-fix step runs, it validates using the full suite from `config/commands.json` (type-check, lint, test, build, php-test) since a full-spec review's findings may span both TypeScript and PHP.

## Prompt design choices

The review prompt is optimised for cross-phase coherence detection. The six spec-specific focus areas give the reviewer concrete verification targets beyond the generic holistic analysis dimensions. The field-type YAML completeness check and Phase 8 removal completeness check are both grep-based verifications that the reviewer can execute independently rather than trusting prior phase reports.

The data flow tracing instructions are specific enough to guide the reviewer through the actual component chain (field-type YAML -> PHP FieldTypeLoader -> AdminPages -> React ComponentSelectorModal -> ConfigTransformer -> YAML output) rather than leaving "trace the data flow" as an abstract instruction.

No static context files were provided. The full-spec review template's context loading procedure is comprehensive — it reads the spec, plan, all task indexes, all progress sessions, all phase reviews, and all changed files. Adding static context would be redundant.

## Concerns and risks

The full-spec review is the most context-intensive step in the pipeline. config-editor-v2 spans 32 tasks across 9 phases (including 6.5), with substantial PHP and TypeScript changes. The reviewer agent will need to manage a large context window to hold the spec, plan, all progress sessions, all phase reviews, and a meaningful sample of changed files simultaneously. The opus model assignment is appropriate for this cognitive load.

The review may surface findings that were already caught and addressed in individual phase reviews. The "Previous Review Integration" dimension mitigates this by instructing the reviewer to read all prior phase reviews, but some duplication is possible. This is acceptable — better to re-surface a finding that was incompletely fixed than to miss it because it appeared in a prior review.

Phase 6.5 was an unplanned insertion (fractional phase for config editor fixes found during manual testing). The review should assess whether 6.5 fully resolved its motivation or whether any gaps remain — this is called out in the completeness analysis dimension.
