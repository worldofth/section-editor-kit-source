# Full-Spec Review Template

Instructions for conducting a cross-phase holistic review of an entire spec. Produces a review report as the handoff artifact.

## Your Task

Review the entire spec holistically -- not just individual phase changes, but how all phases fit together as a coherent whole. Analyze end-to-end data flow, cross-phase consistency, architectural coherence, accumulated technical debt, and spec fidelity. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing the complete spec `{{spec_name}}`. The spec directory is at `{{spec_path}}`.

### Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `{{spec_path}}/spec.md` (the original specification defining what was supposed to be built) and `{{spec_path}}/project-plan.md` (the implementation plan that broke the spec into phases).

2. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Get all task definitions, statuses, dependencies, `lessons` fields, and phase groupings.

3. **All progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Read ALL session `.md` files (not filtered by phase) to understand the full arc of the implementation -- every decision, deviation, retry, and reflection across all phases.

4. **Previous phase reviews**: Glob `{{spec_path}}/reviews/phase-*-review.md` and `{{spec_path}}/reviews/phase-*-re-review.md`. Read all existing phase review reports to understand what was already caught and addressed.

5. **All changed files**: Use `git log --oneline --all` to identify the full range of commits for the spec, then `git diff [first-spec-commit]~1..HEAD --name-only` to get the complete list of changed files. Read each changed file in its current state.

6. **Lessons**: Read `lessons/index.yaml` for lesson summaries. Read all `lessons/*.md` detail files.

7. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Holistic Analysis Dimensions

Analyze across these dimensions, which go beyond what phase reviews cover:

#### 1. End-to-End Data Flow

Trace the primary data and workflows through the entire spec lifecycle. For every piece of data produced in one phase, verify it is consumed correctly in a later phase. For every piece of data consumed, verify something produces it. Check that field names, data shapes, and conventions are identical at every touchpoint. Note any breaks where data is produced but never consumed, or consumed but never produced.

#### 2. Cross-Phase Consistency

Check that naming conventions, patterns, and architectural decisions made in early phases are followed consistently in later phases. Look for drift where Phase 5 does something slightly differently from Phase 1 despite handling the same concept. Check that templates match what skills and agents actually read and write.

#### 3. Completeness

Compare what the spec and plan described against what was actually built. Identify:
- Planned capabilities that were dropped
- Unplanned additions
- Gaps where a skill references a capability that no other skill provides
- Files that should have been updated consistently -- if a concept appears in 5 files, were all 5 updated?

#### 4. Component Boundary Analysis

For specs that modify multiple skills, agents, or components, verify clean handoffs between them:
- Overlapping responsibilities (two components doing the same thing)
- Gaps (nobody does a necessary thing)
- Stale references (one component references a capability that was moved or removed from another)

#### 5. Previous Review Integration

Read all phase review reports. For any findings that were marked as "address later" or "non-blocking", verify whether they were actually addressed in subsequent phases. Flag any that fell through the cracks.

#### 6. Spec Fidelity

Compare the original specification against the implementation. Note deviations, additions, and omissions. Distinguish intentional deviations (recorded in progress sessions as deliberate decisions) from silent drift (changes made without acknowledgment or rationale).

#### 7. Process Observations

Read all `process-reflection-*.md` files from every task's `handoffs/` directory across all phases. Aggregate the patterns to identify:

1. **Systemic friction points**: Issues that appeared across multiple phases, not just within one. These indicate deep prompt or pipeline design problems.
2. **Phase-over-phase improvement**: Did process reflections show improving patterns in later phases? Or did the same friction persist?
3. **Step-specific patterns**: Are generator reflections consistently different from evaluator reflections? This can reveal step-specific prompt issues.
4. **Prompt improvement recommendations**: Based on the full-spec aggregation, identify specific prompt changes that would have the highest impact. Each recommendation should cite evidence from multiple phases and specify the exact template or prompt file to change.

Include these in the "Process Observations" section of the review report.

#### 8. Template Evolution Analysis

Perform a cross-phase retrospective on template effectiveness by comparing frozen task folders against execution outcomes across ALL phases. This dimension leverages the full-spec view to identify systemic template issues that single-phase reviews cannot detect.

##### a. Load All Manifests

For every task across all phases, read `{{spec_path}}/tasks/{task-id}/manifest.yaml`. Build a complete picture of which templates were used, how often, and with what customisations. Group tasks by the templates they share.

##### b. Cross-Phase Template Usage Patterns

For each template that was used in 2+ tasks across the spec:

1. Read each task folder's `index.yaml` and handoff artifacts in `{{spec_path}}/tasks/{task-id}/handoffs/`.
2. Compare how different tasks using the same template diverged in execution -- did later tasks follow the template more closely than earlier ones (learning effect), or did deviation increase (template mismatch)?
3. Check whether customisations applied to a template in early phases were repeated in later phases. Repeated customisations are strong signals that the template should be updated to include that content by default.

##### c. Template Evolution Quality

Evaluate whether templates improved over the spec's lifetime:

- **Well-evolved templates**: Identify templates where early customisations became standard practice in later tasks (even if the template file itself was not updated). These are candidates for formalizing the improvement.
- **Poorly-evolved templates**: Identify templates where the same customisation was applied repeatedly across phases without becoming a template change. These represent missed learning opportunities.
- **Systematic misselections**: Check the manifest `created_from.steps` across tasks. Were there cases where the composition diagram's selection criteria consistently led to the wrong template choice? (e.g., tasks that used `skill-implementation.md` but actually needed `react-component.md`).

##### d. Customisation Frequency Analysis

Aggregate the `customisations` arrays from all manifests across the spec. Identify:

- Customisations that appear in 3+ tasks -- these should become part of the base template or a new variant.
- Customisations that appear only in one phase -- these may be phase-specific and appropriate as customisations.
- Customisations that contradict each other across tasks -- these suggest the template is being stretched beyond its intended scope and may need to be split into distinct variants.

##### e. Infrastructure Signal Analysis

Look across all tasks for systemic signals:

- **Scout rejection patterns**: Context files that appear in task folders but were consistently ignored or explicitly rejected by scout across multiple phases. These are candidates for removal from default context lists.
- **Pipeline step patterns**: Steps that were skipped across 2+ phases (not just 2+ tasks in one phase). Cross-phase skipping is a stronger signal than within-phase.
- **Handoff format patterns**: Handoff formats that consistently caused problems for downstream agents. Check progress entries for retries or deviations caused by insufficient handoff context.
- **Composition diagram accuracy**: Were the selection criteria in the composition diagram correct? Did agents consistently end up with the appropriate template, or were there systematic misselections that the diagram's criteria did not anticipate?

##### f. Generate Recommendations

Each recommendation must include:

- **Template path**: The specific template file to modify.
- **Proposed change**: A specific, actionable description.
- **Evidence**: Which tasks and phases exhibited the pattern -- cite task IDs, phase numbers, and specific observations from manifests, handoffs, or progress entries.
- **Priority**: `high` (affects correctness), `medium` (affects efficiency), or `low` (cosmetic).
- **Scope**: Whether the recommendation applies to a single template or requires coordinated changes across multiple templates or the composition diagram.

#### 9. Context Efficiency Analysis

Analyze context window usage across ALL tasks in the spec by reading `context_stats` from handoff artifacts. The full-spec view reveals systemic patterns that single-phase reviews cannot detect -- templates that are consistently heavy, scout configurations that are systematically too broad, and task complexity thresholds that predict context overflows.

##### a. Compile Per-Step Averages by Phase

For every task across all phases, read `{{spec_path}}/tasks/{task-id}/handoffs/index.yaml` and extract the `context_stats` from every entry. Build a per-phase, per-step breakdown:

| Phase | Step Type | Avg tokens_used | Sample Size |
|-------|-----------|----------------|-------------|
| 1 | scout | N | N |
| 1 | generator | N | N |
| ... | ... | ... | ... |

Also compute spec-wide averages for each step type to serve as the baseline for outlier detection.

##### b. Identify Cross-Phase Trends

Look for trends that emerge across the full spec:

- **Increasing context usage**: Do later phases consume more context than earlier ones? This may indicate growing codebase complexity, accumulated context debt, or templates that don't scale well.
- **Step-type consistency**: Is generator consistently the heaviest step, or are there phases where evaluator or documentation consumed disproportionate context? Anomalies may indicate template issues specific to certain phase types.
- **Retry inflation trajectory**: Are evaluator-generator loops becoming more frequent in later phases? This could indicate that generator templates are accumulating assumptions that don't hold as the spec progresses.

##### c. Identify Outliers

Flag tasks where any step's `tokens_used` exceeds the spec-wide average for that step type by more than 50%. For each outlier:

1. Cross-reference with task `complexity` and `deviations` from `{{spec_path}}/tasks/index.yaml`.
2. Cross-reference with retry count (check for `next_step` entries in handoff index).
3. Check whether the outlier was already flagged in a phase review -- if so, was the root cause addressed?
4. Check whether the task exceeded 250k tokens on any single step (advisory) or 300k tokens (stop-level concern).

##### d. Evaluate Scout Effectiveness Across Spec

For each task with a scout step, compare scout decisions against actual generator file usage (from handoff artifacts and progress entries):

1. **Spec-wide rejection analysis**: Aggregate all scout rejections. Which files were rejected most often? Were rejections saving meaningful tokens, or were they rejecting small files that wouldn't have mattered?
2. **Spec-wide unused approval analysis**: Aggregate all files that scout approved but generators never used. Files appearing as unused approvals in 3+ tasks are strong candidates for removal from default context lists.
3. **Scout accuracy by template**: Group tasks by the template that generated their context proposal. Templates with low scout accuracy rates (approved-and-used / total-approved < 70%) need their default context lists trimmed.
4. **Phase-over-phase scout improvement**: Did scout accuracy improve in later phases (suggesting learning) or stay flat (suggesting the context proposals need structural changes)?

##### e. Feed into Template Evolution

Connect context efficiency findings to the Template Evolution recommendations:

- **High-context templates**: Templates where tasks consistently produce above-average context usage -- recommend making instructions more focused or reducing default context.
- **Rejected context defaults**: Files that scout consistently rejects -- recommend removing from template default context lists.
- **Unused approval patterns**: Files consistently approved but unused -- recommend removing from context proposals.
- **Token threshold breaches**: Tasks that exceed 250k tokens (advisory) or 300k tokens (stop) -- recommend adjustments to task-sizing guidelines in `create-plan`.
- **Template-specific scout accuracy**: Templates with low scout accuracy -- recommend trimming their context file lists.

### Standard Analysis Dimensions

Also apply these dimensions from phase-level review across the full codebase:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure
- **Type safety**: Violations or potential runtime errors from type mismatches
- **Logic correctness**: Logic errors, edge cases not handled
- **Pattern consistency**: Adherence to patterns across the full codebase
- **Performance**: Inefficiencies, accumulated performance debt
- **Test coverage**: Gaps across the full test suite

### Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): Architectural problems, missing capabilities, broken data flows, security issues affecting the spec as a whole. Must be resolved.
- **High** (`H{n}`): Cross-phase inconsistencies, completeness gaps, boundary problems. Should be fixed.
- **Medium** (`M{n}`): Pattern drift, non-blocking inconsistencies, minor completeness gaps. Worth addressing.
- **Low** (`L{n}`): Style inconsistencies, documentation improvements, minor refinements. Nice to have.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, etc.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Spec is coherent and complete. Minor issues can be addressed in future work.
- **REQUEST_CHANGES**: Inconsistencies or gaps need to be resolved before closing the spec.
- **BLOCK**: Fundamental problems that undermine the spec's goals.

## Output Format

Save the report to `{{spec_path}}/reviews/full-spec-review.md`. This is a separate file from phase reviews and does not overwrite them.

```markdown
# Full-Spec Review: {{spec_name}}

## Executive Summary
[2-3 sentence overall assessment of the spec as a coherent whole]

## End-to-End Data Flow Analysis
[Trace the primary data/workflow through the entire spec lifecycle. Document each handoff point between components. Note any breaks, inconsistencies, or dead ends in the data flow.]

## Cross-Phase Consistency
[Check naming conventions, patterns, field names, and architectural decisions across all phases. Note any drift where later phases deviate from patterns established in earlier phases.]

## Completeness Check
[Compare the original spec and plan against what was built. Identify: planned capabilities that were dropped, unplanned additions, and gaps where a component references something that nothing provides.]

## Component Boundary Analysis
[For multi-component specs: verify clean handoffs, no overlapping responsibilities, no gaps, no stale references between components.]

## Previous Review Integration
[Summarize findings from phase reviews. For any that were marked "address later" or "non-blocking", verify whether they were addressed. Flag anything that fell through the cracks.]

## Spec Fidelity
[Compare the original specification against the implementation. Note deviations -- distinguishing intentional discoveries (recorded in progress sessions) from silent drift.]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file | +N/-M | PASS/WARN/FAIL |

## Issues by Severity

### Critical
[Issues affecting the spec as a whole -- architectural problems, missing capabilities, broken data flows]

### High
[Cross-phase inconsistencies, completeness gaps, boundary problems]

### Medium
[Pattern drift, non-blocking inconsistencies, minor completeness gaps]

### Low
[Style inconsistencies, documentation improvements, minor refinements]

## What's Good
[Positive aspects of the overall implementation -- coherent architecture, clean boundaries, good evolution across phases]

## Process Observations

### Systemic Friction Points
[Issues from process-reflection-*.md files that appeared across multiple phases]

### Phase-over-Phase Improvement
[Did process reflections show improving patterns in later phases, or did the same friction persist?]

### Step-Specific Patterns
[Are generator reflections consistently different from evaluator reflections? Step-specific prompt issues.]

### Prompt Improvement Recommendations
[Specific prompt changes based on full-spec aggregation. Each recommendation cites evidence from multiple phases and specifies the exact template or prompt file to change.]

## Context Efficiency Analysis

### Per-Phase, Per-Step Averages
| Phase | Step Type | Avg tokens_used | Sample Size | Notes |
|-------|-----------|----------------|-------------|-------|
| 1 | scout | N | N | |
| 1 | generator | N | N | |
| ... | ... | ... | ... | |

**Spec-Wide Step Averages** (baseline for outlier detection):
| Step Type | Avg tokens_used | Total Executions |
|-----------|----------------|------------------|
| scout | N | N |
| generator | N | N |
| evaluator | N | N |
| documentation | N | N |

### Cross-Phase Trends
[Analyze how context usage evolved across phases:]
- **Usage trajectory**: [increasing / stable / decreasing -- with specific numbers]
- **Step-type anomalies**: [phases where a step consumed disproportionate context]
- **Retry inflation trajectory**: [whether evaluator-generator loops increased over time]

### Outliers
[For each task where any step exceeded the spec-wide average by >50%:]

**task-id** (phase N) -- step: `step_name`, tokens_used: N (spec avg: N)
- Complexity: [from task index]
- Deviations: [any recorded deviations]
- Retries: [number of evaluator-generator loops]
- 250k advisory breach: [yes/no]
- 300k stop breach: [yes/no]
- Previously flagged in phase review: [yes/no -- was root cause addressed?]

### Scout Effectiveness
**Spec-wide rejection analysis**:
- Most frequently rejected files: [list with rejection counts]
- Estimated total tokens saved by rejections: ~N tokens
- Trivial rejections (small files): N of N total rejections

**Spec-wide unused approval analysis**:
- Files approved but unused in 3+ tasks: [list -- strong removal candidates]
- Files approved but unused in 1-2 tasks: [list -- weak signals]

**Scout accuracy by template**:
| Template | Tasks | Avg Accuracy Rate | Notes |
|----------|-------|-------------------|-------|
| path/to/template | N | N% | [above/below 70% threshold] |

**Phase-over-phase scout improvement**:
- Phase 1 avg accuracy: N%
- Phase 2 avg accuracy: N%
- ...
- Trend: [improving / flat / degrading]

### Context-Driven Recommendations
[Findings that feed directly into template evolution -- reference specific recommendation numbers from the Template Evolution section below:]
- High-context templates: [templates producing above-average usage, linked to Recommendation N]
- Rejected context defaults: [files to remove from templates, linked to Recommendation N]
- Unused approval patterns: [files approved but unused, linked to Recommendation N]
- Task-sizing flags: [tasks that breached 250k/300k, with recommendations for create-plan]
- Template-specific scout accuracy: [templates below 70% accuracy, linked to Recommendation N]

## Template Evolution Analysis

### Manifest Summary
| Task | Phase | Base Pipeline | Step Templates | Customisations Count |
|------|-------|--------------|----------------|---------------------|
| task-id | N | templates/base/standard-pipeline.yaml | generator: X, evaluator: Y | N |

### Cross-Phase Template Usage
[For each template used in 2+ tasks across the spec:]

**Template: path/to/template.md** (used in N tasks across M phases)
- Phase P1: task-id-1 -- [followed structure / deviated: description]
- Phase P2: task-id-2 -- [followed structure / deviated: description]
- Evolution assessment: [well-evolved / poorly-evolved / no change needed]

### Customisation Frequency
[Customisations that appeared in 3+ tasks -- candidates for template updates:]

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| description | N | task-id-1, task-id-2, ... | incorporate into template / create variant / keep as customisation |

### Composition Diagram Accuracy
[Were template selections consistently correct? Note any systematic misselections where the diagram's criteria chose the wrong template.]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low, scope: single-template/cross-template/diagram)
- **Template**: path/to/template.md
- **Change**: specific description of what to modify
- **Evidence**: task-id-1 (phase P1) experienced X, task-id-2 (phase P2) experienced Y
- **Rationale**: why this change would prevent the observed problems

## Lesson Recommendations

### Suggested Actions
[Specific actionable suggestions based on the full-spec view -- lessons that apply across phases, not just within one:]
- Weight adjustments with rationale
- Summary rewrites if one-liners are unclear
- Deprecation suggestions for stale lessons
- Merge suggestions for overlapping lessons
- New lesson proposals for patterns observed across the full spec

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Spec is coherent and complete, minor issues can be addressed in future work
- **REQUEST_CHANGES**: Inconsistencies or gaps need to be resolved before closing the spec
- **BLOCK**: Fundamental problems that undermine the spec's goals
```

Report your context window usage statistics at the end of your analysis using the `context_stats` format:

```yaml
context_stats:
  tokens_used: <approximate number>
```
