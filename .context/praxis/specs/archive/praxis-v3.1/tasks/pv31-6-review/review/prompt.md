# Phase Review Template

Instructions for conducting a single-phase code review. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during a single completed phase of a spec. Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase `{{phase_number}}` of spec `{{spec_name}}`. The spec directory is at `{{spec_path}}`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Identify all tasks belonging to phase `{{phase_number}}` -- note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any task in the phase. Read every matching session `.md` file to get the full narrative -- decisions, deviations, retries, and reflections.

3. **Previous review check**: Glob `{{spec_path}}/reviews/phase-{{phase_number}}-review.md` and `{{spec_path}}/reviews/phase-{{phase_number}}-re-review.md`. If a previous review report exists, this is a **re-review** (verification pass after remediation). Read the previous report to understand what findings were raised. Also filter `progress/index.yaml` for sessions with `type: review-fix` related to this phase.

4. **Git history**: Run `git log --oneline` to find commits for the completed phase. Identify the phase's start and end commits.

5. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.
   - **Re-review scoping**: If this is a re-review (previous report exists), scope the diff to only remediation commits. Use `git log --oneline` to find the review-fix commit (message matching `[review-fix] Phase {{phase_number}}`), then diff from that commit to HEAD.

6. **Lessons**: Read `lessons/index.yaml` for lesson summaries. Read all `lessons/*.md` detail files for the full patterns to validate against.

7. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure
- **Type safety**: Violations or potential runtime errors from type mismatches
- **Logic correctness**: Logic errors, edge cases not handled, off-by-one errors, race conditions
- **Pattern consistency**: Adherence to patterns established in the existing codebase
- **Performance**: Inefficiencies, unnecessary re-renders, O(n^2) where O(n) would work
- **Test coverage**: Missing tests for new functionality, untested edge cases, brittle test patterns

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory within this phase. Aggregate the patterns across all reflections:

1. **Common friction points**: Issues that multiple agents reported across different tasks. These indicate systemic prompt problems rather than task-specific issues.
2. **Effective patterns**: Things that consistently went well. These are patterns to preserve and potentially amplify in templates.
3. **Prompt improvement recommendations**: Based on the aggregated reflections, identify specific prompt changes that would reduce friction or improve output quality. Each recommendation should cite which reflections support it and what specific template or prompt file should change.

Include these observations in the "Process Observations" section of the review report.

### Template Evolution Analysis

For each task in the phase, compare what was planned (the frozen task folder) against what actually happened (handoff artifacts and progress entries) to identify template improvement opportunities.

#### a. Load Manifests

For each task in the phase, read `{{spec_path}}/tasks/{task-id}/manifest.yaml`. Record which base pipeline and step templates were used. Note any `customisations` entries -- these are explicit signals that the template did not fully fit the task.

#### b. Compare Plan vs Execution

For each task:

1. Read the task folder's `index.yaml` (the plan: pipeline steps, context files, agent assignments).
2. Read the handoff artifacts in `{{spec_path}}/tasks/{task-id}/handoffs/` (the execution: what each step actually produced).
3. Compare structure: did the generator follow the template's expected structure? Were there structural deviations -- extra sections added, expected sections missing, different organization than the template prescribed?
4. Check evaluator handoffs: did the evaluator's handoff match the expected format? Were all prescribed checks run, or were some skipped?

#### c. Identify Template-Quality Signals

For each task, read the corresponding progress session `.md` file and check for:

- Deviations flagged as `type: implementation_approach` that mention template limitations or mismatches
- Out-of-scope blockers caused by template assumptions that did not hold for this task
- Retries caused by template gaps -- evaluator failures traceable to missing or incorrect instructions in the template

#### d. Pattern Analysis Across Tasks

Look for recurring patterns across the phase's tasks:

- **Customisation candidates**: Templates that needed customisation in 2+ tasks are candidates for template modification or new template variants.
- **Scout rejection candidates**: Context files that appear in 2+ task folders but were rejected or ignored by scout are candidates for removal from default context lists.
- **Optional step candidates**: Pipeline steps that were skipped in 2+ tasks are candidates for being marked optional by default in the base pipeline.
- **Handoff format candidates**: Handoff formats that downstream agents could not parse correctly or that produced insufficient context for the next step are candidates for format revision.

#### e. Generate Recommendations

Each recommendation must include:

- **Template path**: The specific template file to modify (e.g., `templates/generator/react-component.md`).
- **Proposed change**: A specific, actionable description of what to change -- not vague suggestions like "improve the template".
- **Evidence**: Which tasks exhibited the pattern, what happened in each case (cite task IDs and specific observations from handoffs or progress entries).
- **Priority**: `high` (affects correctness -- agents produce wrong output), `medium` (affects efficiency -- agents waste cycles working around template limitations), or `low` (cosmetic -- formatting or wording improvements).

### Context Efficiency Analysis

Analyze context window usage across all tasks in the phase by reading `context_stats` from handoff artifacts. This connects quantitative monitoring data with the qualitative template evolution analysis to form the feedback loop.

#### a. Compile Per-Step Averages

For each task in the phase, read `{{spec_path}}/tasks/{task-id}/handoffs/index.yaml` and extract the `context_stats` from every entry. Compute per-step-type averages across all tasks:

| Step Type | Avg tokens_used | Sample Size |
|-----------|----------------|-------------|
| scout | N | N tasks |
| generator | N | N tasks |
| evaluator | N | N tasks |
| documentation | N | N tasks |

If a step ran multiple times (e.g., generator retried after evaluator failure), include each execution as a separate data point and note the retry inflation separately.

#### b. Identify Outliers

Flag tasks where any step's `tokens_used` exceeds the phase average for that step type by more than 50%. For each outlier:

1. Cross-reference with the task's `complexity` field from `{{spec_path}}/tasks/index.yaml` -- is the high usage explained by task complexity?
2. Cross-reference with the task's `deviations` field -- did deviations cause the agent to consume extra context working around unexpected problems?
3. Cross-reference with retry count -- did evaluator-generator loops inflate the total? Check for `next_step` entries in the handoff index.
4. Check whether the task exceeded 250k tokens on any single step -- these are advisory warnings. Steps exceeding 300k tokens should be flagged as stop-level concerns requiring task-sizing adjustments in future plans.

#### c. Evaluate Scout Effectiveness

For each task that includes a scout step:

1. Read the scout handoff artifact to determine which context files were approved and which were rejected.
2. Read the generator step's handoff artifact (or the generator's actual file reads from progress entries) to determine which of the scout-approved files were actually used by the generator.
3. Compute:
   - **Scout rejection savings**: For rejected files, estimate the tokens saved by not loading them. Were rejections meaningful (large files rejected) or trivial (small files that wouldn't have mattered)?
   - **Unused approvals**: Files that scout approved but the generator never read. These represent unnecessary context that inflated the generator step's token usage without benefit. They are candidates for removal from the task folder's default context list.
   - **Scout accuracy rate**: (files approved AND used) / (total files approved). A low rate suggests the context proposal in the task folder is too broad.

#### d. Feed into Template Evolution

Connect context efficiency findings to template recommendations:

- **High-context templates**: If tasks using a particular template consistently produce above-average context usage, the template may include too much context in its default file lists or its instructions may be insufficiently focused, causing agents to read more than necessary.
- **Rejected context defaults**: Context files that scout consistently rejects across tasks should be removed from the template's default context lists. Record these as scout rejection candidates in the Template Evolution Recommendations section.
- **Token threshold breaches**: Tasks that exceed 250k tokens on any step should inform task-sizing guidelines -- the corresponding task complexity or scope may need to be reduced in future `create-plan` runs. Steps exceeding 300k tokens are stop-level concerns. Note these as sizing recommendations in the Template Evolution Recommendations section.

### Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes, authentication/authorization bypass. These must be resolved before merging.
- **High** (`H{n}`): Type safety violations, missing error handling at system boundaries, logic errors, potential bugs. Should be fixed.
- **Medium** (`M{n}`): Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches. Worth addressing.
- **Low** (`L{n}`): Style preferences, minor optimizations, documentation improvements. Nice to have.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, etc.

### Re-Review Verification

When a previous review report exists, perform additional verification for each previous finding:

- **RESOLVED**: Fix confirmed in the remediation diff
- **PARTIALLY_RESOLVED**: Attempted but incomplete
- **UNRESOLVED**: Not addressed in remediation commits
- **REGRESSED**: Fix introduced new problems

Also check whether remediation introduced any new issues not present in the original review.

### Lesson Alignment Verification

For each task in the phase with a non-empty `lessons` field in `tasks/index.yaml`, perform three-step verification:

1. **What was prescribed**: The task's `lessons` array -- which lessons were assigned to this task
2. **What was self-reported**: The matching progress session's `lessons_applied` field and `### Lessons Applied` narrative -- what the generator claimed to apply and how
3. **What the code evidence shows**: The actual changes in the git diff -- whether the lesson was genuinely followed in practice

Flag discrepancies where:
- A lesson was claimed as applied but the code contradicts it
- A non-prescribed lesson was clearly violated in the changes
- A lesson was prescribed but the progress session does not mention it

Note where lessons were effective -- prescriptions that demonstrably prevented known mistakes.

### Running Validation

Run the validation commands from `config/commands.json` and record results:
- Type-check
- Lint
- Tests
- Build

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. User should run review-fix to address findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `{{spec_path}}/reviews/phase-{{phase_number}}-review.md`. If this is a re-review, save to `{{spec_path}}/reviews/phase-{{phase_number}}-re-review.md` instead (preserves the original as audit trail).

```markdown
# Code Review: {{spec_name}} - Phase {{phase_number}}: {{phase_title}}

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include this section for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file.ts | +50/-20 | PASS/WARN/FAIL |

## Issues by Severity

### Critical
[Security vulnerabilities, data loss risks, crashes, authentication/authorization issues]

### High
[Type safety violations, missing error handling, logic errors, potential bugs]

### Medium
[Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches]

### Low
[Style preferences, minor optimizations, documentation improvements]

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests | PASS/FAIL | [X/Y passing] |
| Build | PASS/FAIL | [details if failed] |

## What's Good
[Positive aspects - good patterns used, clean code, thorough tests, elegant solutions]

## Process Observations

### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across tasks in this phase]

### Effective Patterns
[Things that consistently went well across process reflections]

### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections. Each recommendation cites which reflections support it and what specific template or prompt file should change.]

## Recommendations
[Actionable suggestions for improvements, organized by priority]

## Lesson Recommendations

### Prescribed vs Applied Analysis
[For each task with prescribed lessons:
- What was prescribed (task's `lessons` array)
- What the generator reported applying (progress session narrative)
- Whether the code confirms or contradicts the self-report
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions, each with rationale:]
- Weight adjustments: increase or decrease by 1 (e.g., "Increase refactors-replace from 2 to 3, applied successfully in 3 tasks this phase")
- Summary rewrites: if the one-liner is not clear enough to guide implementation
- Deprecation suggestions: lesson has not been prescribed or violated across recent specs
- Merge suggestions: two lessons cover overlapping ground
- New lesson proposals: patterns observed in review not captured by existing lessons

## Context Efficiency Analysis

### Per-Step Averages
| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| scout | N | N tasks | |
| generator | N | N tasks | [note retry inflation if applicable] |
| evaluator | N | N tasks | |
| documentation | N | N tasks | |

### Outliers
[For each task where any step exceeded the phase average by >50%:]

**task-id** -- step: `step_name`, tokens_used: N (phase avg: N)
- Complexity: [from task index]
- Deviations: [any recorded deviations that explain the high usage]
- Retries: [number of evaluator-generator loops]
- 250k advisory breach: [yes/no]
- 300k stop breach: [yes/no -- flag for task-sizing review]

### Scout Effectiveness
[For each task with a scout step:]

**task-id**
- Files proposed: N, approved: N, rejected: N
- Files approved but unused by generator: [list]
- Scout accuracy rate: N% (approved-and-used / total-approved)
- Estimated token savings from rejections: ~N tokens

**Phase-wide scout summary**:
- Average accuracy rate: N%
- Total unused approvals across phase: N files
- Candidates for removal from default context: [list files that were unused in 2+ tasks]

### Context-Driven Recommendations
[Findings that feed directly into template evolution -- reference specific recommendation numbers from the Template Evolution section below:]
- High-context templates: [templates producing above-average usage, linked to Recommendation N]
- Rejected context defaults: [files to remove from templates, linked to Recommendation N]
- Task-sizing flags: [tasks that breached 250k/300k, with recommendations for create-plan]

## Template Evolution Recommendations

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| task-id | templates/base/standard-pipeline.yaml | N customisations | brief summary of structural deviations |

### Pattern Observations
[Summarize recurring patterns across the phase's tasks. For each pattern category that has findings:]

- **Customisation candidates**: [Templates that needed customisation in 2+ tasks -- which template, what customisation, which tasks]
- **Scout rejection candidates**: [Context files rejected or ignored in 2+ tasks -- which files, which tasks]
- **Optional step candidates**: [Pipeline steps skipped in 2+ tasks -- which steps, which tasks, why skipped]
- **Handoff format candidates**: [Handoff formats that caused downstream problems -- which format, what went wrong, which tasks]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description of what to modify
- **Evidence**: task-id-1 experienced X, task-id-2 experienced Y
- **Rationale**: why this change would prevent the observed problems

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: Issues need to be fixed before merging
- **BLOCK**: Critical issues must be resolved immediately
```

Report your context window usage statistics at the end of your analysis using the `context_stats` format:

```yaml
context_stats:
  tokens_used: <approximate number>
```
