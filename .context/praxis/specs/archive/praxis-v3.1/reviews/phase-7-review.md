# Code Review: praxis-v3.1 - Phase 7: Review Pipeline Updates

## Summary

Phase 7 updated the review pipeline templates to introduce a three-sequential-decisions human gate pattern and restructure review output into three equally prominent sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations). Four tasks modified four markdown template files and one diagram file. No source code was changed -- all modifications are to `.claude/templates/review/` markdown files and `.claude/diagrams/praxis/feedback-loop.md`.

The phase was clean: all four tasks passed on the first evaluator iteration with no retries, no deviations, and no mechanical validation failures (all tasks were documentation-only).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/templates/review/human-decision.md` | Rewritten: ~42 lines to ~115 lines | PASS |
| `.claude/templates/review/phase-review.md` | +89/-34 restructure | PASS |
| `.claude/templates/review/full-spec-review.md` | +156/-67 restructure | PASS |
| `.claude/templates/review/review-fix.md` | +45/-30 terminology + structure | PASS |
| `.claude/diagrams/praxis/feedback-loop.md` | +40 lines (human gate layer + task-creation node) | PASS |
| `.claude/specs/praxis-v3.1/tasks/index.yaml` | 4 status changes (pending -> passed) | PASS |
| `.claude/specs/praxis-v3.1/progress/*` | 4 new session files + index update | PASS |
| `.claude/specs/praxis-v3.1/tasks/pv31-7-*/handoffs/*` | 28 new handoff artifacts | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | No source code changed |
| Lint | PASS | 2 pre-existing warnings (unused eslint-disable directives), unrelated to this phase |
| Tests | PASS | 1473/1473 passing across 89 test files |
| Build | PASS | Built in 2.27s |

## What's Good

1. **Consistent structural pattern across templates**: The three-section structure (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) is applied identically across phase-review, full-spec-review, and human-decision templates. This consistency reduces cognitive friction for reviewers and ensures the same mental model applies regardless of review scope.

2. **Lesson embedding over lesson referencing**: Rather than just prescribing `review-fix-all-scope` and hoping agents read it, the generators embedded the lesson's core message directly into the templates at decision points. The phrase "do not skip low-severity findings" now appears structurally in human-decision.md (Decision 1), phase-review.md (Section 1 Low subsection), full-spec-review.md (Section 1 Low subsection), and review-fix.md (Step 2 scoping). This is the strongest possible application of a lesson -- making it architectural rather than advisory.

3. **Clean first-pass execution**: All four tasks passed evaluator on iteration 1 with no retries. Process reflections report minimal friction (one Edit string mismatch, one Grep parameter error, one exploration-read overhead). This indicates the task prompts were well-specified and the scope was appropriate for single-task execution.

4. **Diagram kept in sync**: The feedback-loop diagram was updated in both pv31-7-1 (human gate layer) and pv31-7-2 (task-creation node), keeping the prescriptive diagram consistent with template reality. The visual styling (pink/rose for human gate) adds clear differentiation.

5. **Terminology cleanup in review-fix**: All residual "process improvement" language was replaced with "template catalogue" terminology, eliminating an ambiguity that could confuse downstream agents about what category of changes they were applying.

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: "Four evolution outputs" in feedback-loop.md Key Points is inaccurate**

The Key Points section states "Four evolution outputs" but the diagram shows only three: UPDATE_TEMPLATES, UPDATE_COMPOSITION, UPDATE_LESSONS. This pre-dates Phase 7 (noted by the pv31-7-2 evaluator as "outside scope"), but Phase 7 modified the Key Points section (updating "Five data sources" to "Six data sources" and adding the three-decision gate bullet) without correcting the adjacent inaccuracy.

File: `.claude/diagrams/praxis/feedback-loop.md`, line 154
Current: `- **Four evolution outputs** -- Recommendations flow into template modifications, composition diagram updates (including model selection criteria), and lesson evolution.`
Should be: `- **Three evolution outputs** -- ...`

**M2: feedback-loop.md `spec` and `tasks` frontmatter are stale**

The diagram frontmatter references `spec: .claude/specs/praxis-v3` and `tasks: [pv3-6-1]` -- both from the v3.0 spec. Phase 7 modified this diagram substantially but did not update these references. The diagram is now equally attributable to praxis-v3.1 tasks (pv31-7-1, pv31-7-2).

File: `.claude/diagrams/praxis/feedback-loop.md`, lines 7-8

**M3: Phase-review template prompt.md (the one driving this review) still references scout and token tracking sections**

The review prompt template at `.claude/specs/praxis-v3.1/tasks/pv31-7-review/review/prompt.md` contains full "Context Efficiency Analysis" and "Scout Effectiveness" sections from the old template version. These were supposed to have been removed in Phase 1 (pv31-1-1, pv31-1-2). However, this prompt.md was frozen before the Phase 7 template updates took effect, so it still contains the old format. This is not a bug per se -- task folders are frozen at creation time -- but it means the review prompt being executed right now is out of date with the template it was generated from.

This is an informational observation rather than a code fix: the next spec's review tasks will use the updated template, so this is self-correcting.

### Low

**L1: No `changelog` entry in feedback-loop.md for the Phase 7 updates**

The diagram has a `changelog` section in the frontmatter with one entry from 2026-04-02. Two tasks (pv31-7-1, pv31-7-2) made substantial structural additions but neither added a changelog entry. The `updated` date was changed to 2026-04-07, which helps, but the changelog provides more context.

File: `.claude/diagrams/praxis/feedback-loop.md`, lines 10-12

**L2: Evaluator results use inconsistent YAML format**

pv31-7-1's evaluator result uses a clean markdown + YAML block structure, while pv31-7-2 through pv31-7-4 embed the YAML inside the markdown header differently (some use `# Mechanical Results` as a YAML comment inside the code block). This is cosmetic and does not affect functionality, but inconsistency in handoff format could confuse downstream parsers.

## Process Observations

### Common Friction Points

Minimal friction across the phase. The only recurring patterns were:
- **Edit string matching**: pv31-7-1 generator hit an em-dash vs double-hyphen mismatch when editing the diagram's Key Points. pv31-7-4 generator needed multiple reads of a 538-line file to locate edit targets. Both are tool-level friction, not prompt-level.
- **Grep parameter naming**: pv31-7-3 generator used `file_path` instead of `path` in a Grep call. Tool API friction, not prompt-level.

### Effective Patterns

- **Documentation-only tasks pass cleanly on iteration 1**: All four tasks in this phase were markdown-only changes. Zero evaluator iterations beyond the first across all four tasks. The pipeline handles documentation tasks efficiently.
- **Cross-task referencing**: Each successive task (pv31-7-2, 7-3, 7-4) correctly referenced the structural decisions made in the preceding task, maintaining consistency without drift. The sequential dependency chain worked as intended.
- **Process reflections consistently produced**: All 12 process reflection files (3 per task x 4 tasks) were generated. Documentation agent reflections are uniformly clean (no friction), which is expected for documentation-only tasks.

### Prompt Improvement Recommendations

1. **Diagram templates should note character encoding expectations**: The pv31-7-1 generator reflection notes that `--` (double hyphen) vs `--` (em-dash) caused an Edit failure. A note in the diagram editing section of generator templates about checking actual character encoding before editing would prevent this. (Evidence: pv31-7-1 process-reflection-generator.md)

2. **For long files, task prompts could include approximate line ranges for each section to edit**: The pv31-7-4 generator reflection notes needing multiple read passes to locate sections in a 538-line file. When a task prompt knows which sections will be edited, including approximate line ranges reduces exploration overhead. (Evidence: pv31-7-4 process-reflection-generator.md)

## Lesson Alignment Verification

### Prescribed vs Applied Analysis

All four tasks prescribed `review-fix-all-scope` (weight: 5).

**pv31-7-1**: Prescribed and applied. The lesson is embedded in the REQUEST_CHANGES option of Decision 1: "Fix all means every severity level -- high, medium, and low." The code (human-decision.md line 34) confirms this text is present. Effective application.

**pv31-7-2**: Prescribed and applied. The lesson is embedded in the Section 1 Low subsection: "These are equally actionable -- do not skip." The code (phase-review.md line 219) confirms this text. Effective application.

**pv31-7-3**: Prescribed and applied. The lesson is embedded in the preamble note and Section 1 Low subsection of full-spec-review.md. The code (full-spec-review.md lines 184, 216) confirms both instances. Effective application.

**pv31-7-4**: Prescribed and applied. The lesson is embedded in Step 2's "fix all" bullet: "plus all lesson recommendations, plus all template catalogue updates." The code (review-fix.md line 36) confirms the three-category extension. Effective application -- the generator extended the lesson's principle from "all severities" to "all categories," which is a legitimate generalization.

**Verdict**: The `review-fix-all-scope` lesson was genuinely effective across all four tasks. It shaped structural decisions rather than being noted and ignored. No discrepancies between claimed and actual application.

### Suggested Actions

- **No weight change needed for `review-fix-all-scope`**: Already at weight 5 (maximum). Four successful applications in this phase confirm it remains highly relevant.
- **No new lessons identified**: The phase was clean with no patterns that suggest a new lesson is needed.

## Template Evolution Recommendations

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pv31-7-1 | templates/base/standard-pipeline.yaml | 0 | None |
| pv31-7-2 | templates/base/standard-pipeline.yaml | 0 | None |
| pv31-7-3 | templates/base/standard-pipeline.yaml | 0 | None |
| pv31-7-4 | templates/base/standard-pipeline.yaml | 0 | None |

All four tasks used `templates/generator/skill-implementation.md` as their generator template with zero customisations. This is the correct template choice for tasks that modify praxis infrastructure (templates, skills, references).

### Pattern Observations

- **Customisation candidates**: None. Zero customisations across all four tasks.
- **Context removal candidates**: None identified. No task-creation-result handoffs exist for this phase (the create-next-task skill was only created in Phase 4 and these Phase 7 tasks were created before it was operational).
- **Optional step candidates**: None. All three pipeline steps (generator, evaluator, documentation) ran in all four tasks.
- **Handoff format candidates**: The evaluator result format inconsistency (L2) is minor but worth noting for future standardization.

### Specific Recommendations

No template catalogue recommendations are warranted from this phase. The tasks were documentation-only, used the correct templates, required no customisations, and produced clean first-pass results. The pipeline operated exactly as designed for this task type.

## Recommendation: APPROVE

Phase 7 is a clean, well-executed set of documentation changes that consistently apply a coherent structural pattern (three-section review output, three-decision human gate) across all review pipeline templates. The changes are internally consistent, the prescribed lesson was applied effectively, and all validations pass.

The two medium findings (M1: "Four evolution outputs" count, M2: stale diagram frontmatter) are pre-existing issues that were not introduced by Phase 7 and are minor enough to address in the next review-fix cycle or as opportunistic fixes. M3 is informational and self-correcting. The low findings are cosmetic.

- **APPROVE**: Changes are sound, minor issues can be addressed later
