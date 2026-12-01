# Full-Spec Review: config-editor-v2

Instructions for conducting a cross-phase holistic review of the entire config-editor-v2 spec. Produces a review report as the handoff artifact.

## Your Task

Review the entire spec holistically -- not just individual phase changes, but how all phases fit together as a coherent whole. Analyze end-to-end data flow, cross-phase consistency, architectural coherence, accumulated technical debt, and spec fidelity. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing the complete spec `config-editor-v2`. The spec directory is at `.claude/specs/config-editor-v2`.

### Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `.claude/specs/config-editor-v2/spec.md` (the original specification defining what was supposed to be built) and `.claude/specs/config-editor-v2/project-plan.md` (the implementation plan that broke the spec into phases).

2. **Task index**: Read `.claude/specs/config-editor-v2/tasks/index.yaml`. Get all task definitions, statuses, dependencies, `lessons` fields, and phase groupings.

3. **Task-creation handoffs**: For each task across all phases, read `.claude/specs/config-editor-v2/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These handoffs contain the reasoning behind why prompts were crafted the way they were -- the intended approach, template selections, and expected generator behavior. Use this to understand what the task author intended at each phase, so you can assess cross-phase evolution in task design quality.

4. **All progress sessions**: Read `.claude/specs/config-editor-v2/progress/index.yaml`. Read ALL session `.md` files (not filtered by phase) to understand the full arc of the implementation -- every decision, deviation, retry, and reflection across all phases.

5. **Previous phase reviews**: Glob `.claude/specs/config-editor-v2/reviews/phase-*-review.md` and `.claude/specs/config-editor-v2/reviews/phase-*-re-review.md`. Read all existing phase review reports to understand what was already caught and addressed.

6. **All changed files**: Use `git log --oneline --all` to identify the full range of commits for the spec, then `git diff [first-spec-commit]~1..HEAD --name-only` to get the complete list of changed files. Read each changed file in its current state.

7. **Lessons**: Read `lessons/index.yaml` for lesson summaries. Read all `lessons/*.md` detail files.

8. **Config**: Read `config/commands.json` for validation commands.

## Spec-Specific Focus Areas

In addition to the standard holistic analysis dimensions below, pay special attention to these config-editor-v2 concerns:

### Field-Type YAML Completeness

All ~28 field-type YAML files were authored in Phase 1. Verify that every user-selectable field type has a definition in `configs/field-types/`. Cross-reference against the categories in `spec.md` and the TypeScript `FieldType` union in `src/types/index.ts`. Check that excluded types (tab, children, hidden, sections) do NOT have field-type YAMLs in the picker directory.

### PHP-to-React Data Flow

Trace the data path from field-type YAML files on disk through PHP loading (Phase 2) to the React editor mount (Phase 4). Verify that AdminPages correctly loads and passes field-type configs, that the React editor receives them in the expected shape, and that the ComponentSelectorModal renders them correctly. This is the primary cross-phase data flow in the spec.

### ConfigTransformer Round-Trip Fidelity

Phase 5 updated the ConfigTransformer for new form shapes. Verify that the transformer correctly handles all field types -- both simple types (text, email) and complex types (select with display variants, tabs with nested fields, repeater). Check that round-trip tests cover the full range of field types, not just a few representative examples.

### Content-Type Section Picker

Phase 6 built the content-type editor with multi-select section picking. Verify that the section picker correctly uses the ComponentSelectorModal in multi-select mode, that selected sections persist correctly in post-type YAML format, and that the removable card list with confirmation works as specified.

### .wce.yml Onboarding

Phase 7 added the onboarding flow. Verify that the PHP endpoint for writing .wce.yml follows WordPress security patterns (nonce verification, capability checks), that directory creation is safe, and that the UI transitions correctly from the onboarding state to the configured state.

### Phase 8 Removal Completeness

Phase 8 removed old meta-config YAMLs and dead code. Verify that no references to `configs/meta/section.yaml`, `configs/meta/content-type.yaml`, or namespace-prefixed handles (numberMin, selectMultiple, etc.) survive anywhere in the codebase. Verify that the showWhen mechanism used by the content editor was NOT removed -- only the config-editor-specific showWhen cascading should be gone.

## How to Work

### Holistic Analysis Dimensions

Analyze across these dimensions, which go beyond what phase reviews cover:

#### 1. End-to-End Data Flow

Trace the primary data and workflows through the entire spec lifecycle. For every piece of data produced in one phase, verify it is consumed correctly in a later phase. For every piece of data consumed, verify something produces it. Check that field names, data shapes, and conventions are identical at every touchpoint. Note any breaks where data is produced but never consumed, or consumed but never produced.

For config-editor-v2 specifically, trace:
- Field-type YAML definition (Phase 1) -> PHP loading (Phase 2) -> React editor mount (Phase 4) -> form rendering -> save -> ConfigTransformer (Phase 5) -> YAML output
- Section config in post-type YAML -> content-type editor load (Phase 6) -> multi-select modal -> save -> post-type YAML output
- .wce.yml creation (Phase 7) -> config discovery -> editor rendering

#### 2. Cross-Phase Consistency

Check that naming conventions, patterns, and architectural decisions made in early phases are followed consistently in later phases. Look for drift where Phase 5 does something slightly differently from Phase 1 despite handling the same concept. Check that templates match what skills and agents actually read and write.

#### 3. Completeness

Compare what the spec and plan described against what was actually built. Identify:
- Planned capabilities that were dropped
- Unplanned additions (Phase 6.5 was inserted as a fractional phase -- assess whether it fully addressed the gaps it was created for)
- Gaps where a skill references a capability that no other skill provides
- Files that should have been updated consistently -- if a concept appears in 5 files, were all 5 updated?

#### 4. Component Boundary Analysis

Verify clean handoffs between components:
- AdminPages <-> ConfigTransformer <-> ConfigFileManager boundary
- ComponentSelectorModal single-select vs multi-select mode boundary
- Section config editor <-> content-type config editor shared infrastructure
- Overlapping responsibilities (two components doing the same thing)
- Gaps (nobody does a necessary thing)
- Stale references (one component references a capability that was moved or removed from another)

#### 5. Previous Review Integration

Read all phase review reports. For any findings that were marked as "address later" or "non-blocking", verify whether they were actually addressed in subsequent phases. Flag any that fell through the cracks.

#### 6. Spec Fidelity

Compare the original specification against the implementation. Note deviations, additions, and omissions. Distinguish intentional deviations (recorded in progress sessions as deliberate decisions) from silent drift (changes made without acknowledgment or rationale).

Pay particular attention to:
- The acceptance criteria in spec.md -- are ALL of them met?
- The assumption validation log -- which assumptions were validated, which remain unvalidated?
- The review triggers -- were reviews triggered at the specified points?

#### 7. Process Observations

Read all `process-reflection-*.md` files from every task's `handoffs/` directory across all phases. Aggregate the patterns to identify:

1. **Systemic friction points**: Issues that appeared across multiple phases, not just within one. These indicate deep prompt or pipeline design problems.
2. **Phase-over-phase improvement**: Did process reflections show improving patterns in later phases? Or did the same friction persist?
3. **Step-specific patterns**: Are generator reflections consistently different from evaluator reflections? This can reveal step-specific prompt issues.
4. **Prompt improvement recommendations**: Based on the full-spec aggregation, identify specific prompt changes that would have the highest impact. Each recommendation should cite evidence from multiple phases and specify the exact template or prompt file to change.

#### 8. Task Design Assessment

For each task across all phases that has a `task-creation-result.md` handoff, compare the task author's stated intentions against actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did it follow the prompt faithfully, and where did it deviate or misinterpret?
2. **Prompt issues**: Were generator struggles traceable to ambiguous, missing, or conflicting instructions in the prompts? Cite specific friction from process reflections.
3. **Template catalogue usage**: Were composition catalogue patterns used effectively? Did the task author's template selection match the actual task shape, or were there mismatches that caused deviation?
4. **Validations accuracy**: Were the validations arrays in the task prompts correct and complete? Did the evaluator catch what it should, or were validations too strict, too loose, or missing key checks?

After per-task assessment, perform the following **cross-phase analysis**:

- **Prompt quality evolution**: Did prompt quality improve across phases as the template catalogue evolved?
- **Task-creation handoff usefulness**: Were task-creation-result handoffs from earlier phases useful context for later phases?
- **Create-next-task review loop effectiveness**: Did the review gate catch issues that would otherwise have reached execution?
- **Systemic task design patterns**: Are there patterns suggesting needed catalogue-level changes?

#### 9. Template Evolution Analysis

Perform a cross-phase retrospective on template effectiveness by comparing frozen task folders against execution outcomes across ALL phases.

##### a. Load All Manifests

For every task across all phases, read `.claude/specs/config-editor-v2/tasks/{task-id}/manifest.yaml`. Build a complete picture of which templates were used, how often, and with what customisations.

##### b. Cross-Phase Template Usage Patterns

For each template that was used in 2+ tasks across the spec:

1. Read each task folder's `index.yaml` and handoff artifacts.
2. Compare how different tasks using the same template diverged in execution.
3. Check whether customisations applied to a template in early phases were repeated in later phases.

##### c. Template Evolution Quality

Evaluate whether templates improved over the spec's lifetime:

- **Well-evolved templates**: Early customisations became standard practice in later tasks.
- **Poorly-evolved templates**: Same customisation repeated across phases without becoming a template change.
- **Systematic misselections**: Cases where the composition diagram's criteria consistently led to the wrong template choice.

##### d. Customisation Frequency Analysis

Aggregate the `customisations` arrays from all manifests. Identify customisations appearing in 3+ tasks (candidates for template updates), phase-specific customisations, and contradictory customisations.

##### e. Infrastructure Signal Analysis

Look across all tasks for systemic signals: unused context patterns, pipeline step patterns, handoff format patterns, and composition diagram accuracy.

##### f. Generate Recommendations

Each recommendation must include: **Template path**, **Proposed change**, **Evidence** (task IDs and phases), **Priority** (high/medium/low), and **Scope** (single-template/cross-template/diagram).

### Standard Analysis Dimensions

Also apply these dimensions from phase-level review across the full codebase:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure. Pay particular attention to the .wce.yml endpoint (Phase 7) and ConfigFormHandler save paths.
- **Type safety**: Violations or potential runtime errors from type mismatches, especially at the PHP-to-React boundary where data shapes cross languages.
- **Logic correctness**: Logic errors, edge cases not handled. Check recursive nesting depth limits for tabs/repeater.
- **Pattern consistency**: Adherence to patterns across the full codebase, including the import conventions (no barrel exports, direct import paths).
- **Performance**: Inefficiencies, accumulated performance debt. Check whether field-type YAML loading is cached or re-read on every request.
- **Test coverage**: Gaps across the full test suite. Verify ConfigTransformer round-trip tests cover all field types.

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

Save the report to `.claude/specs/config-editor-v2/reviews/full-spec-review.md`. This is a separate file from phase reviews and does not overwrite them.

The report has three equally prominent sections -- Code Findings, Lesson Recommendations, and Template Catalogue Recommendations -- followed by a final decision. Do not subordinate any section to the others.

```markdown
# Full-Spec Review: config-editor-v2

## Executive Summary
[2-3 sentence overall assessment of the spec as a coherent whole]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file | +N/-M | PASS/WARN/FAIL |

## What's Good
[Positive aspects of the overall implementation -- coherent architecture, clean boundaries, good evolution across phases]

---

## Section 1: Code Findings

Issues found across all phases. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable -- do not skip low-severity items.

### Critical (C)
[Issues affecting the spec as a whole -- architectural problems, missing capabilities, broken data flows, security issues. Must be resolved.]

### High (H)
[Cross-phase inconsistencies, completeness gaps, boundary problems. Should be fixed.]

### Medium (M)
[Pattern drift, non-blocking inconsistencies, minor completeness gaps. Worth addressing.]

### Low (L)
[Style inconsistencies, documentation improvements, minor refinements. These are equally actionable -- do not skip.]

### End-to-End Data Flow Analysis
[Trace the primary data/workflow through the entire spec lifecycle. Document each handoff point between components. Note any breaks, inconsistencies, or dead ends in the data flow.]

### Cross-Phase Consistency
[Check naming conventions, patterns, field names, and architectural decisions across all phases. Note any drift where later phases deviate from patterns established in earlier phases.]

### Completeness Check
[Compare the original spec and plan against what was built. Identify: planned capabilities that were dropped, unplanned additions, and gaps where a component references something that nothing provides.]

### Component Boundary Analysis
[For multi-component specs: verify clean handoffs, no overlapping responsibilities, no gaps, no stale references between components.]

### Previous Review Integration
[Summarize findings from phase reviews. For any that were marked "address later" or "non-blocking", verify whether they were addressed. Flag anything that fell through the cracks.]

### Spec Fidelity
[Compare the original specification against the implementation. Note deviations -- distinguishing intentional discoveries (recorded in progress sessions) from silent drift.]

### Process Observations

#### Systemic Friction Points
[Issues from process-reflection-*.md files that appeared across multiple phases]

#### Phase-over-Phase Improvement
[Did process reflections show improving patterns in later phases, or did the same friction persist?]

#### Step-Specific Patterns
[Are generator reflections consistently different from evaluator reflections? Step-specific prompt issues.]

#### Prompt Improvement Recommendations
[Specific prompt changes based on full-spec aggregation. Each recommendation cites evidence from multiple phases and specifies the exact template or prompt file to change.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across the full spec, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each lesson that was prescribed across any phase task:
- What was prescribed (tasks' `lessons` arrays across phases)
- What generators reported applying (progress session narratives)
- Whether the code confirms or contradicts the self-reports
Note where lessons were effective or ineffective across the full spec.]

### Suggested Actions
[Specific actionable suggestions based on the full-spec view -- lessons that apply across phases, not just within one:]
- New lessons: patterns observed across multiple phases not yet captured as lessons
- Weight adjustments: increase or decrease by 1, with rationale citing cross-phase evidence
- Summary rewrites: if a one-liner is not clear enough to guide implementation
- Deprecation suggestions: lesson has not been prescribed or violated across recent phases
- Merge suggestions: two lessons cover overlapping ground

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality across all phases and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

#### Per-Task Analysis
[For each task that has a task-creation-result.md handoff:
- Prompt effectiveness: Did the generator produce what the task-creation reasoning intended?
- Prompt issues: Were generator struggles traceable to prompt problems? Cite specific friction.
- Template catalogue usage: Did the template selection match the task shape?
- Validations accuracy: Were the evaluator validations correct and complete?]

#### Cross-Phase Task Design Patterns
[Synthesize findings across all phases:]

- Prompt quality evolution
- Task-creation handoff usefulness
- Create-next-task review loop effectiveness
- Systemic task design patterns

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| task-id | N | templates/base/standard-pipeline.yaml | N customisations | brief summary |

### Cross-Phase Template Usage
[For each template used in 2+ tasks across the spec]

### Customisation Frequency
[Customisations that appeared in 3+ tasks -- candidates for template updates]

### Composition Diagram Accuracy
[Were template selections consistently correct?]

### Specific Recommendations
[For each recommendation with template path, proposed change, evidence, priority, and scope]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```

After completing the review report, write a brief process reflection to `handoffs/process-reflection-review.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
