# Code Review: praxis-v3 - Phase 5: Skills

## Summary

Phase 5 built 12 skill files across 3 tasks: the work-next orchestrator (pv3-5-1), three planning skills (pv3-5-2), and nine management/utility skills (pv3-5-3). All skills were ported from `.claude/skills/` (v2) to `.claude-v3/skills/` with v3 terminology updates (generator/evaluator naming), template path updates, and functional improvements (screenshot paths, model fields, feedback loops). The total diff is ~7,953 lines added across 44 files. Quality is generally high, but several skills retain stale v2 path references that would cause file-not-found errors at runtime in a v3-only environment.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude-v3/skills/work-next/SKILL.md` | +564 | PASS |
| `.claude-v3/skills/create-spec/SKILL.md` | +377 | WARN |
| `.claude-v3/skills/create-plan/SKILL.md` | +226 | WARN |
| `.claude-v3/skills/create-tasks/SKILL.md` | +315 | WARN |
| `.claude-v3/skills/manage-tasks/SKILL.md` | +159 | PASS |
| `.claude-v3/skills/manage-progress/SKILL.md` | +92 | WARN |
| `.claude-v3/skills/review-progress/SKILL.md` | +158 | PASS |
| `.claude-v3/skills/review-spec/SKILL.md` | +103 | WARN |
| `.claude-v3/skills/pause/SKILL.md` | +131 | PASS |
| `.claude-v3/skills/compact-lessons/SKILL.md` | +176 | PASS |
| `.claude-v3/skills/generate-diagram/SKILL.md` | +141 | PASS |
| `.claude-v3/skills/mermaid-diagram/SKILL.md` | +170 | WARN |
| `.claude-v3/skills/agent-browser/SKILL.md` | +217 | PASS |
| agent-browser references (6 files) | +1209 | PASS |
| agent-browser templates (3 files) | +228 | PASS |
| mermaid-diagram references (5 files) | +3266 | PASS |
| Progress/handoff artifacts | +300 | PASS |

## Issues by Severity

### Critical

None.

### High

**H1: Multiple skills reference `.claude/templates/` instead of `.claude-v3/templates/`**

Six template path references point to the v2 directory. After cutover, the v2 directory may not exist, causing agents to fail when trying to read templates.

Affected files and lines:
- `create-spec/SKILL.md` line 302: `.claude/templates/spec.md`
- `create-plan/SKILL.md` line 50: `.claude/templates/project-plan.md`
- `create-tasks/SKILL.md` line 239: `.claude/templates/tasks-index.yaml`
- `create-tasks/SKILL.md` line 243: `.claude/templates/progress-index.yaml`
- `manage-progress/SKILL.md` line 48: `.claude/templates/session.md`
- `mermaid-diagram/SKILL.md` line 32: `.claude/templates/diagram.md`

All should reference `.claude-v3/templates/` instead.

**H2: `mermaid-diagram/SKILL.md` references `.claude/skills/mermaid-diagram/reference/` instead of `.claude-v3/skills/mermaid-diagram/reference/`**

Line 11 of `mermaid-diagram/SKILL.md` instructs the agent to read reference files from the v2 skills directory. The reference files were correctly copied to `.claude-v3/skills/mermaid-diagram/reference/`, but the SKILL.md still points to the old location.

**H3: Four skills reference `.claude/references/communication-style.md` instead of `.claude-v3/references/communication-style.md`**

Affected files:
- `create-spec/SKILL.md` line 363
- `create-plan/SKILL.md` line 217
- `create-tasks/SKILL.md` line 277
- `review-spec/SKILL.md` line 94

The file exists at `.claude-v3/references/communication-style.md` and should be referenced there.

### Medium

**M1: Handoff artifacts from pv3-5-1 and pv3-5-3 include `window_percentage` in `context_stats`**

The spec rules state: "Report tokens_used only, never window_percentage." However, the coding-result, validation-result, and documentation-result files from pv3-5-1 and pv3-5-3 include `window_percentage` fields. The pv3-5-2 handoffs correctly omit it. This is an inconsistency in the handoff artifacts, though it does not affect the skill files themselves.

**M2: Handoff index entries missing documentation step**

The `handoffs/index.yaml` files for all three tasks only record `coding` and `validation` steps but not `documentation`. The documentation step produced artifacts (`documentation-result.md`) but was never registered in the handoff index.

### Low

**L1: `create-spec/SKILL.md` still references `.claude/specs/` and `.claude/context/research/` for output paths**

Lines 300-319 specify output paths like `.claude/specs/[feature-name]/` and `.claude/context/research/`. These are spec-level paths that may be correct (specs live under `.claude/specs/`), but the consistency with v3 conventions should be verified. If specs will still live under `.claude/specs/` post-cutover, this is fine.

**L2: `create-spec/SKILL.md` line 370 references `.claude/specs/active.yaml` for output**

Same consideration as L1 -- verify whether active.yaml moves to `.claude-v3/specs/` or remains at `.claude/specs/`.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 0 errors, 2 pre-existing warnings in usePreview.ts |
| Tests | PASS | 89 files, 1473/1473 passing |
| Build | N/A | Markdown-only changes, no build impact |

## What's Good

- **work-next orchestrator is comprehensive and well-structured**: The 564-line SKILL.md covers sequential and parallel execution, error recovery, context monitoring, and continuation logic. The generator/evaluator feedback loop with the three-failures guardrail is cleanly documented.

- **Correct removal of v2 concepts**: Stale worktree detection, worktree registry scripts, percentage-based context monitoring, and the separate browser-testing pipeline step were all properly removed rather than preserved alongside v3 replacements. The `refactors-replace` lesson was applied effectively.

- **Agent-browser screenshot paths correctly fixed**: All three affected files (`session-management.md`, `form-automation.sh`, `authenticated-session.sh`) had `/tmp/` paths corrected to `handoffs/screenshots/`.

- **Selective terminology updates**: The coding agent for pv3-5-3 correctly identified that most utility skills use "validation" only in its general English sense (e.g., "validation commands" meaning lint/typecheck) and avoided unnecessary churn. Only `manage-tasks` and `review-progress` needed actual step-name updates.

- **create-tasks Phase 5b addition**: The auto-creation of full-spec review and spec completion admin tasks is a good structural improvement that ensures every spec gets a holistic review.

- **Model assignment in work-next**: The new step D for resolving model from step definition -> task default_model -> omit (inherit) is cleanly specified with a clear precedence chain.

## Recommendations

1. **Fix all H1-H3 path references** -- These are straightforward find-and-replace operations. Change `.claude/templates/` to `.claude-v3/templates/`, `.claude/skills/` to `.claude-v3/skills/`, and `.claude/references/communication-style.md` to `.claude-v3/references/communication-style.md` in the affected files.

2. **Verify L1/L2 spec output paths** -- Confirm whether specs will remain under `.claude/specs/` or move to `.claude-v3/specs/` post-cutover. If they move, update the create-spec output paths accordingly.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv3-5-1 (prescribed: `refactors-replace`)**:
- Self-reported: Applied comprehensively -- removed v2 worktree lifecycle, stale detection, percentage monitoring, separate browser testing, and `/review` suggestions.
- Code evidence: Confirmed. The work-next SKILL.md contains no dual-path logic, no v2 script references, and no percentage-based thresholds. All v2 concepts were cleanly replaced.
- Verdict: Lesson applied effectively and demonstrably prevented the known anti-pattern.

**pv3-5-2 (prescribed: none)**: No lessons prescribed, none claimed.

**pv3-5-3 (prescribed: none)**: No lessons prescribed, none claimed. However, the task could have benefited from a lesson about path reference consistency -- the stale `.claude/skills/` reference in mermaid-diagram/SKILL.md is the kind of miss that a "check all path references during port" lesson would catch.

### Suggested Actions

- **New lesson proposal**: "path-reference-audit" -- When porting files between directory structures (e.g., `.claude/` to `.claude-v3/`), systematically audit all path references in the ported files, not just those that obviously match the old naming pattern. Template paths, reference paths, and self-referential skill paths are all susceptible to being missed. Evidence: H1 (6 stale template paths), H2 (1 stale skill reference path), H3 (4 stale communication-style paths) across 3 tasks in this phase. Priority: medium (weight 2).

## Context Efficiency Analysis

### Per-Step Averages

| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| coding | 79,000 | 3 tasks | pv3-5-3 outlier at 113k |
| validation | 15,000 | 3 tasks | Consistent across all tasks |
| documentation | 29,333 | 3 tasks | Consistent |

Note: Handoff indexes only recorded coding and validation steps (documentation omitted from indexes), so documentation stats come from the artifact files themselves.

### Outliers

**pv3-5-3** -- step: `coding`, tokens_used: 113,000 (phase avg: 79,000, 43% above average)
- Complexity: 2hr (matches pv3-5-2)
- Deviations: None recorded
- Retries: 0
- 75% breach: No
- Explanation: Task involved 9 skills across 23 files, significantly more file I/O than the other tasks. The higher token usage is proportionate to the scope.

No tasks breached the 75% threshold. All tasks stayed well within context limits.

### Scout Effectiveness

No tasks in Phase 5 included scout steps (all manifests show `scout: templates/scout/default.md` in the step list but no scout handoff artifacts were produced, indicating scout was skipped at runtime or not included in the pipeline). This is appropriate for skill-implementation tasks where context files are few and obviously relevant.

### Context-Driven Recommendations

No context-driven recommendations. All tasks stayed within comfortable context limits and no scout steps were run, so there are no rejection or accuracy metrics to analyze.

## Template Evolution Recommendations

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pv3-5-1 | standard-pipeline.yaml | 0 | None |
| pv3-5-2 | standard-pipeline.yaml | 0 | None |
| pv3-5-3 | standard-pipeline.yaml | 0 | None |

### Pattern Observations

- **Customisation candidates**: No templates needed customisation. The `coding/skill-implementation.md` template was appropriate for all three tasks.
- **Scout rejection candidates**: Scout was not included in any task (appropriate for skill-implementation tasks with obvious context).
- **Optional step candidates**: Scout was correctly skipped in all 3 tasks. This confirms the composition diagram's skip criteria (fewer than 3 context files, all context obviously relevant, or complexity 30min or less) work well for skill-implementation tasks.
- **Handoff format candidates**: No handoff format issues observed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/coding/skill-implementation.md`
- **Change**: Add a "Path Reference Audit" section to the skill-implementation template instructing the generator agent to grep all path references in ported files and verify each one resolves to a valid file in the target directory structure.
- **Evidence**: pv3-5-1 missed `.claude/references/` in work-next, pv3-5-2 missed `.claude/templates/` and `.claude/references/communication-style.md` in 3 planning skills, pv3-5-3 missed `.claude/skills/` and `.claude/templates/` in mermaid-diagram and manage-progress.
- **Rationale**: Systematic path auditing at the template level would catch these issues mechanically rather than relying on manual inspection.

## Recommendation: REQUEST_CHANGES

The H1-H3 findings represent 11 stale path references across 6 skill files that would cause runtime errors when agents try to read non-existent files after cutover. These are mechanical fixes (path string replacements) that should take approximately 15 minutes to address. The underlying skill logic and structure are sound.

Specific fixes needed:
- H1: 6 `.claude/templates/` references -> `.claude-v3/templates/` in create-spec, create-plan, create-tasks, manage-progress, mermaid-diagram
- H2: 1 `.claude/skills/` reference -> `.claude-v3/skills/` in mermaid-diagram
- H3: 4 `.claude/references/communication-style.md` references -> `.claude-v3/references/communication-style.md` in create-spec, create-plan, create-tasks, review-spec

```yaml
context_stats:
  tokens_used: 145000
```
