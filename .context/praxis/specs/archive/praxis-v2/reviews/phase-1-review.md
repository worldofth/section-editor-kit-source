# Code Review: praxis-v2 - Phase 1: Template Library and Folder Structure

## Summary

Phase 1 established the `.claude/` directory skeleton and populated it with a comprehensive template library extracted from the existing monolithic agent and skill files. Eight tasks completed across 9 commits, producing 70 new files totalling approximately 4,992 lines of content. The work is purely structural -- markdown templates, YAML pipeline definitions, and reference schema documents -- with no changes to the React application codebase.

The phase accomplished its goal: decompose the current thick-agent workflow knowledge into composable, self-contained template fragments that the Phase 2 orchestrator and Phase 3 task authoring pipeline will consume. The template library covers all five pipeline step categories (scout, coding, validation, documentation, review), defines two pipeline structures (standard and review), provides three reference schemas (task folder index, manifest, handoff index), and includes a detailed composition diagram that serves as the decision tree for template selection.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/CLAUDE.md` | +9 | PASS |
| `.claude/README.md` | +5 | PASS |
| `.claude/config/commands.json` | +49 (carry-over) | PASS |
| `.claude/lessons/*` (18 files) | +370 (carry-over) | PASS |
| `.claude/references/communication-style.md` | +12 (carry-over) | PASS |
| `.claude/references/task-folder-schema.md` | +201 | PASS |
| `.claude/references/manifest-schema.md` | +97 | PASS |
| `.claude/references/handoff-index-schema.md` | +168 | PASS |
| `.claude/scripts/*` (9 files) | +772 (carry-over) | PASS |
| `.claude/specs/active.yaml` | +3 | WARN |
| `.claude/specs/completed.yaml` | +2 | PASS |
| `.claude/templates/base/standard-pipeline.yaml` | +49 | PASS |
| `.claude/templates/base/review-pipeline.yaml` | +76 | PASS |
| `.claude/templates/browser-testing/*` (3 files) | +6 (placeholders) | PASS |
| `.claude/templates/coding/general.md` | +61 | PASS |
| `.claude/templates/coding/react-component.md` | +78 | PASS |
| `.claude/templates/coding/refactor.md` | +76 | PASS |
| `.claude/templates/coding/skill-implementation.md` | +76 | PASS |
| `.claude/templates/composition-diagram.md` | +325 | PASS |
| `.claude/templates/diagram.md` | +25 | PASS |
| `.claude/templates/documentation/standard.md` | +146 | PASS |
| `.claude/templates/documentation/deviation.md` | +172 | PASS |
| `.claude/templates/handoff/browser-result.md` | +54 | PASS |
| `.claude/templates/handoff/coding-result.md` | +29 | PASS |
| `.claude/templates/handoff/documentation-result.md` | +73 | PASS |
| `.claude/templates/handoff/scout-result.md` | +54 | PASS |
| `.claude/templates/handoff/validation-result.md` | +49 | PASS |
| `.claude/templates/lesson-detail.md` | +15 | PASS |
| `.claude/templates/lessons-index.yaml` | +10 | PASS |
| `.claude/templates/progress-index.yaml` | +15 | PASS |
| `.claude/templates/progress.md` | +158 | WARN |
| `.claude/templates/project-plan.md` | +117 | PASS |
| `.claude/templates/review/phase-review.md` | +178 | PASS |
| `.claude/templates/review/full-spec-review.md` | +167 | PASS |
| `.claude/templates/review/review-fix.md` | +185 | PASS |
| `.claude/templates/scout/default.md` | +98 | PASS |
| `.claude/templates/session.md` | +140 | PASS |
| `.claude/templates/spec.md` | +88 | PASS |
| `.claude/templates/task.md` | +10 | PASS |
| `.claude/templates/tasks-index.yaml` | +34 | PASS |
| `.claude/templates/validation/browser.md` | +177 | PASS |
| `.claude/templates/validation/full-suite.md` | +84 | PASS |
| `.claude/templates/validation/lightweight.md` | +83 | PASS |
| Progress sessions (8 files) | +262 | PASS |
| `tasks/index.yaml` | +25/-14 | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Hardcoded `.claude/` paths in templates will break after cutover.**

Twenty references to `.claude/` are scattered across 9 template and reference files. After Phase 8 cutover (renaming `.claude/` to `.claude/`), every one of these paths will be wrong. The affected files include `templates/validation/full-suite.md`, `templates/validation/lightweight.md`, `templates/validation/browser.md`, `templates/documentation/standard.md`, `templates/documentation/deviation.md`, `templates/handoff/documentation-result.md`, `templates/composition-diagram.md`, `references/manifest-schema.md`, and `CLAUDE.md`.

This is a known consequence of building in a staging directory, and the spec explicitly describes a cutover ceremony in Phase 8. However, there is no mechanism documented to ensure these paths get updated during cutover. The Phase 8 task "Execute the rename ceremony" (pv2-8-2) should explicitly include a search-and-replace step across all `.md` and `.yaml` files to update `.claude/` references to `.claude/`. If this is not documented in the task brief, it risks being missed and producing a system where templates reference a directory that no longer exists.

Recommendation: Ensure the pv2-8-2 task brief includes a step to find and replace `.claude/` with `.claude/` across all files. Alternatively, consider using a placeholder like `{{claude_dir}}` in templates now, though this adds composition complexity and may not be worth the indirection for a one-time rename.

**M2: `progress.md` template carried over with emojis; inconsistent with `session.md`.**

The `progress.md` template at `.claude/templates/progress.md` contains emoji characters in its validation result format section (checkmark, cross-mark, warning, arrows). The newer `session.md` template, which is what the documentation step templates actually reference, correctly omits emojis. This creates two templates with overlapping purpose and inconsistent style. The `progress.md` template appears to be a legacy carry-over that includes the old emoji-laden format, while `session.md` is the clean replacement.

The documentation templates reference `session.md` (line 50 of `documentation/standard.md`: "Use the session template from `.claude/templates/session.md`"), so the emoji issue does not propagate to actual usage. However, having both `progress.md` and `session.md` creates confusion about which is authoritative.

Recommendation: Consider whether `progress.md` is still needed in the new system. If `session.md` has fully superseded it, `progress.md` could be removed or marked as deprecated. If both are needed, align the emoji usage.

**M3: `active.yaml` in `.claude/specs/` is empty while the spec is actively being worked.**

The `.claude/specs/active.yaml` file contains an empty array `[]`, while the current spec `praxis-v2` is actively being tracked in `.claude/specs/active.yaml`. This is correct for now since `.claude-new` is a staging area not yet in use. However, the cutover in Phase 8 needs to handle migrating the active spec tracking. This is a note for Phase 8 planning rather than a current defect.

### Low

**L1: Three browser-testing scenario templates remain as minimal placeholders.**

The files `browser-testing/form-interaction.md`, `browser-testing/navigation.md`, and `browser-testing/visual-validation.md` contain only a single comment line each (e.g., "# Form Interaction -- placeholder for form interaction browser testing template"). These are the only templates in the library that were not populated with content during Phase 1.

The spec lists these as part of the template library, and the composition diagram references them as "reusable interaction patterns that `create-tasks` can reference." Their current placeholder state means any task composed with browser testing context pointing at these files would get almost no guidance.

This is low severity because browser testing templates are not consumed until a task with `browser` in its validations array runs through the system, which is unlikely before these are populated. The `validation/browser.md` template (the actual browser step prompt) is fully populated at 177 lines and is self-contained enough to guide browser testing without these scenario files.

**L2: Duplicate content between `progress.md` and `session.md` templates.**

Both files contain standard, deviation, and retry session templates with largely identical structures. The `session.md` version is cleaner (no emojis, includes `### Lessons Applied` sections), while `progress.md` includes extra boilerplate like a header block, spec reference, and a "Sessions" section at the bottom that suggests it was designed as a monolithic progress file rather than individual sessions.

The documentation step templates reference `session.md`, making it the canonical template. Having `progress.md` present but not referenced creates maintenance surface area where someone might edit the wrong file.

**L3: Validation templates reference `.claude/config/commands.json` rather than a relative or parameterized path.**

The full-suite and lightweight validation templates hardcode the path `.claude/config/commands.json`. This is a subset of M1 (hardcoded `.claude/` paths) but worth calling out separately because the validation templates are the most likely to be consumed by subagents that operate in worktree contexts where the path resolution might differ. A worktree may not have `.claude/` at all if it was created before the directory existed.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 warnings (pre-existing, unrelated to this phase) |
| Tests | PASS | 1441/1441 passing |
| Build | PASS | Clean |

All validation checks pass. This is expected since Phase 1 modifies only markdown, YAML, and shell script files within `.claude/` -- no application code was touched.

## What's Good

The template decomposition is well-executed. Each template is genuinely self-contained: a subagent receiving any single template file has enough context to understand its role, boundaries, and output format without needing to read other templates or the composition diagram. This is the core design goal and it was achieved consistently across all 23 populated templates.

The composition diagram at `templates/composition-diagram.md` is the standout artifact of this phase. At 325 lines, it provides unambiguous selection criteria for every template variant, ordered by specificity with clear matching rules and concrete examples. The worked example at the end (DateRangePicker component) walks through the full composition process, demonstrating how all the pieces fit together. This document will be the primary reference for `create-tasks` in Phase 3 and its quality directly determines how reliably tasks get composed.

The refactor template deserves specific mention for how it structurally encodes the `refactors-replace` lesson. Rather than including the lesson as a sidebar reference, the template makes the four-step refactor sequence (build new, update call sites, delete old, verify removal) the core workflow with a bolded directive: "Delete the old approach. Do not keep both paths." This is exactly how lessons should propagate -- as structural constraints in the template, not as optional advice.

The three reference schemas (task-folder-schema.md, manifest-schema.md, handoff-index-schema.md) provide comprehensive field-level documentation with worked examples showing both normal and out-of-order flows. The handoff index schema in particular clearly documents the `next_step` out-of-order signal mechanism with a multi-entry example showing how retry loops produce additional entries.

The decision to keep templates self-contained with duplicated common sections (rather than using shared partials or template inheritance) was explicitly justified through the `premature-abstraction` lesson. This is the right call at this stage -- the templates need to prove themselves through execution before abstractions are warranted.

The pipeline YAML definitions (`standard-pipeline.yaml` and `review-pipeline.yaml`) are clean and minimal, using a consistent schema with `step`, `prompt`, `context`, `dynamic`, `handoff`, and `optional` fields. The dynamic context injection model (`lessons: path | scout-approved`, `handoffs: from:{step} | all`) is expressive enough to cover the documented use cases without being over-engineered.

Session progress documentation is thorough. All eight sessions provide clear narrative of what was done, decisions made, and why. The sessions for pv2-1-2 and pv2-1-5 particularly stand out for documenting how lessons influenced template design decisions.

## Recommendations

1. Add a note to the pv2-8-2 task brief (or create a checklist in the pv2-8-1 verification task) ensuring all `.claude/` path references are updated to `.claude/` during cutover. A simple `rg '\.claude/' .claude/` command would find all 20 occurrences across 9 files. This is the highest-priority recommendation.

2. Consider removing or deprecating `templates/progress.md` if `templates/session.md` has fully superseded it. The documentation step templates already reference `session.md` exclusively.

3. The browser-testing scenario templates (`form-interaction.md`, `navigation.md`, `visual-validation.md`) should be populated before any task with browser testing runs through the system. This is not urgent but should be tracked -- it could be added to the Phase 2 or Phase 3 task scope if browser testing is exercised in those phases.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv2-1-1** prescribed `yaml-frontmatter` and `directory-structure`. The session reports `directory-structure` as directly applied (the `.claude/` structure follows Claude Code conventions for automatic discovery) and `yaml-frontmatter` as acknowledged but not applicable (the task creates empty skill directories, not skill files with frontmatter). The code evidence confirms both assessments: the directory structure follows the expected `skills/`, `templates/`, `specs/`, `lessons/`, `references/`, `scripts/` layout, and no YAML frontmatter was written since no skill files were authored. Both claims check out.

**pv2-1-2** prescribed `premature-abstraction`. The session reports it as directly applied: each template is self-contained with its own copy of shared concepts rather than creating shared helper sections. The code confirms this -- all four coding templates duplicate their "How to Work", "Boundaries", and "Output Format" sections with template-specific variations rather than referencing shared partials. The session also reports applying `refactors-replace` (not prescribed) by structurally encoding it into `refactor.md`. The code confirms this with the explicit four-step sequence and bolded directive. Both claims verified.

**pv2-1-5** prescribed `refactors-replace`. The session reports applying it directly in the review-fix template's Inline Execution Path, point 3: "Fixes must REPLACE the problematic code, not add workarounds alongside it." The code at `templates/review/review-fix.md` line 71 confirms this verbatim. Claim verified.

**pv2-1-3, pv2-1-4, pv2-1-6, pv2-1-7, pv2-1-8** had no lessons prescribed, and the sessions reported no lessons applied. No discrepancies.

### Suggested Actions

No weight adjustments, summary rewrites, deprecation, merge, or new lesson proposals are recommended from this phase. The lessons that were prescribed were applied correctly and demonstrably influenced the template design. The phase's output is structural documentation rather than code, so the lesson surface area was limited to `premature-abstraction`, `refactors-replace`, `directory-structure`, and `yaml-frontmatter`. All four performed as expected.

## Recommendation: APPROVE

Phase 1 delivered a well-structured template library that faithfully decomposes the existing agent and skill knowledge into composable, self-contained fragments. The composition diagram, reference schemas, and pipeline definitions provide the contracts that Phase 2 (orchestrator) and Phase 3 (task authoring) will implement against.

The medium findings (M1: hardcoded paths, M2: progress.md emojis, M3: empty active.yaml) are all consequences of building in a staging directory and are naturally resolved during Phase 8 cutover. The most important action item is ensuring M1 (path references) is tracked in the cutover task brief so it does not get missed.

No critical or high severity issues were found. Validation passes cleanly. The template content is high quality, the lesson integration is effective, and the overall architecture is coherent with the spec's vision.
