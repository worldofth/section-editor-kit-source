# Task Creation Result: cev2-1-review

## Task overview

Task cev2-1-review is the Phase 1 boundary review for the config-editor-v2 spec. It reviews all ~28 field-type YAML files created by cev2-1-1 through cev2-1-4, plus the npm script and commands.json update from cev2-1-1. This review validates the data layer before Phase 2 begins building PHP discovery and loading on top of it.

The review is the quality gate between "files exist" and "files are correct enough to build on." Phase 2's PHP loader will read these YAMLs, and Phase 4's React editor will render the forms they define. Errors in the YAML structure that pass this review will cascade into transformer failures in Phase 5.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md` for a YAML-only phase. The standard analysis dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage) are re-scoped: security and performance are not applicable, type safety becomes "do YAML field types match TypeScript expectations," and test coverage is replaced by lint-config validation. Four phase-specific review focus areas are added: common block consistency, handle naming convention, TypeScript interface coverage, and tabs/repeater placeholder fields.

The human-decision prompt follows `templates/review/human-decision.md` with minimal adaptation — the three-gate structure (code findings, lessons, template catalogue) is preserved verbatim.

The review-fix prompt adapts `templates/review/review-fix.md` with a note that Phase 1 fixes are almost certainly inline (YAML edits) rather than task creation, since the phase produced no application code.

The documentation prompt uses `templates/documentation/review.md`, the review-specific variant that expects review/human-decision/review-fix handoffs rather than generator/evaluator handoffs.

## Validations rationale

Empty validations array, matching the task index. Review tasks don't run mechanical checks directly — the review step runs validation as part of its analysis, using commands from config/commands.json. The review prompt instructs running `lint-config-field-types` and the existing `lint:config` (to verify no regressions).

## Prompt design choices

The review prompt's key design choice is the four phase-specific focus areas. These were derived from the risks identified in the task-creation-results for cev2-1-1 through cev2-1-4:

Common block consistency — cev2-1-2 through cev2-1-4 were instructed to copy the common block from text.yaml verbatim. The review verifies this actually happened, since drift in the common block would cause inconsistent editor behaviour.

Handle naming convention — the transition from namespace-prefixed to direct handles is the single biggest change from the old meta-config approach. The review specifically checks for namespace-prefixed handles that slipped through.

TypeScript interface coverage — the review walks each TypeScript options interface and verifies every property has a corresponding YAML field. This is the authoritative completeness check.

Tabs/repeater placeholder fields — these are the foundation for Phase 4's recursive nesting. The review verifies they exist with the expected sub-field structure.

The review prompt explicitly instructs NOT to run type-check, lint, test, or build since Phase 1 did not modify TypeScript or PHP source. Running those would only validate pre-existing state and waste time.

## Concerns and risks

The main risk is review scope — ~28 YAML files is a lot to review thoroughly. The review agent may need to batch-read files rather than reading each one individually. The qualitative review section (common block consistency check) requires comparing the common block across all files, which could be tedious.

The review is also the first for this spec, so there are no prior phase reviews to calibrate severity thresholds against. The review prompt's severity categories are calibrated for the downstream impact: critical means "would cause Phase 5 transformer to silently produce wrong output," which is appropriate for a data-layer phase.
