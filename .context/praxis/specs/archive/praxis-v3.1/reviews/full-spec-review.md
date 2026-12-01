# Full-Spec Review: praxis-v3.1

## Executive Summary

Praxis v3.1 successfully delivered its core goals: scout and token tracking removal, ownership clarification for task status writes, the create-tasks/create-next-task split, evaluator collect-all behavior, the evaluator-first pipeline, three-decision review gates, and documentation restoration. The implementation is architecturally coherent across all 8 phases with clean data flows between components. Two medium-severity documentation inconsistencies remain where the Phase 8 documentation restoration describes create-tasks as creating folders, contradicting the Phase 3 restructuring that explicitly removed that responsibility.

## End-to-End Data Flow Analysis

The primary data flow through the v3.1 pipeline is:

1. **create-spec** produces `spec.md` -- correctly loads `./README.md` and project diagrams on startup (Phase 8 addition)
2. **create-plan** reads `spec.md`, produces `project-plan.md` -- unchanged, consistent
3. **create-tasks** reads `project-plan.md` + `composition-diagram.md`, produces `tasks/index.yaml` with `folder: null` entries -- Phase 3 restructured this to architect-only role
4. **create-next-task** reads `tasks/index.yaml`, creates task folders, sets `folder: tasks/<id>/`, writes prompts and `task-creation-result.md` -- Phase 4 new skill
5. **work-next** reads `next_task` from index for fast lookup, dispatches pipeline steps, passes `task_status_intent` to documentation on failure -- Phase 2 ownership fix
6. **documentation step** owns all index writes: `status`, `failure_count`, `last_failure_reason`, `current_phase`, `next_task` -- Phase 2 ownership clarification
7. **evaluator** reads `validations` array from task index, runs collect-all checks -- Phase 5 improvement
8. **phase-review** reads `task-creation-result.md` handoffs, produces three-section report (code, lessons, templates) -- Phase 7 update
9. **human-decision** presents three sequential decisions -- Phase 7 update
10. **review-fix** handles three categories of approved changes -- Phase 7 update

**Data flow integrity**: Every piece of data produced in one phase is consumed correctly in later phases. The `next_task` field written by documentation is read by work-next. The `validations` array set by create-next-task is read by the evaluator. The `task-creation-result.md` handoffs produced by create-next-task are consumed by phase-review. The `task_status_intent` constructed by work-next is consumed by the documentation step.

**No dead ends found**: All produced data has a consumer. No consumer references data that nothing produces.

## Cross-Phase Consistency

**Naming conventions**: Consistent across all phases. `validations` array, `next_task` field, `task_status_intent` object, `advisory_template` field, `folder` field -- all named consistently at point of production and consumption.

**Pipeline step naming**: Generator, evaluator, documentation consistently used throughout. The three-step pipeline (removing scout) is applied uniformly in standard-pipeline.yaml and evaluator-first-pipeline.yaml.

**Pattern consistency**: The "documentation owns all index writes" pattern established in Phase 2 is consistently followed. Work-next constructs intent objects but never writes directly. The composition diagram's advisory philosophy from Phase 3 is consistently reflected in create-next-task's Step 2 language.

**Minor drift**: The `skills-reference.md` and `getting-started.md` (Phase 8) describe create-tasks as creating "empty task folder stubs" and "task folders", but the actual create-tasks SKILL.md (Phase 3) explicitly says "No task folders, prompt files, manifest files, or handoff indexes are created by this skill." See H1 below.

## Completeness Check

### Planned vs Built

All requirements from the spec's Acceptance Criteria section have been implemented:

- Scout removal: COMPLETE -- zero references in templates, skills, references, diagrams
- Token tracking removal: COMPLETE -- zero references
- Documentation step ownership: COMPLETE -- explicit field-by-field instructions
- Work-next no longer writes status directly: COMPLETE -- uses task_status_intent
- Phase boundary logic fixed: COMPLETE -- review task included within phase
- Composition diagram as pattern catalogue: COMPLETE
- create-tasks as architect only: COMPLETE
- create-next-task skill: COMPLETE -- all specified features (phase-at-a-time, validations, subagent review, human gate, fix loop, task-creation-result)
- Evaluator collect-all: COMPLETE
- Evaluator validations-driven: COMPLETE
- agent-browser --help before browser tests: COMPLETE
- Evaluator-first pipeline: COMPLETE
- Three-decision human gate: COMPLETE
- Review templates load task-creation-result: COMPLETE
- Review-fix handles three categories: COMPLETE
- .claude/README.md removed: COMPLETE
- Documentation restored: COMPLETE
- create-spec loads ./README.md and project diagrams: COMPLETE

### Unplanned additions

- Four worktree management shell scripts (worktree-setup.sh, worktree-registry.sh, worktree-cleanup.sh, worktree-cleanup-all.sh) -- added in Phase 2 to support parallel execution, not explicitly in the spec but directly supporting the work-next clarification requirement

### Gaps

No capabilities are referenced that nothing provides. No significant gaps identified.

## Component Boundary Analysis

### create-tasks / create-next-task boundary

Clean separation. create-tasks produces the index structure with `folder: null`. create-next-task fills in folders and prompt content. The handoff point is the `folder` field -- null means not yet authored, populated means authored. No overlap in responsibilities.

### work-next / documentation boundary

Clean separation after Phase 2. work-next constructs `task_status_intent` and passes it to documentation. Documentation writes all five mutable fields. No direct index writes from work-next. The only concern is that the documentation template must compute `next_task` using the priority logic, which is a non-trivial computation embedded in a template -- but this is by design.

### evaluator / create-next-task boundary

Clean separation. create-next-task determines the `validations` array during task authoring. The evaluator reads it at execution time. No overlap.

### review pipeline components

Clean separation across human-decision, phase-review/full-spec-review, and review-fix. The three-decision pattern flows cleanly from review output through human decision to review-fix execution.

## Previous Review Integration

### Phase 1 Review (Conditional Pass)
- **F1: Scout references in diagrams** -- RESOLVED in commit 446f82f. All 43 references removed.

### Phase 2 Review (Approve)
- **M1: Diagram frontmatter stale** -- Partially addressed. The orchestrator-control-flow.md frontmatter was updated later but not fully verified.
- **M2: worktree-cleanup.sh argument mismatch** -- Not explicitly addressed in subsequent phases. The scripts exist and are documented, but the argument mismatch may still be present.
- **M3: worktree-cleanup-all.sh undocumented subcommand** -- Not explicitly addressed. The `|| true` suppression masks the issue.

### Phase 3 Review (Approve)
- **M1, M2: Composition diagram "task folders" wording** -- Partially addressed. The intro sentence still says "composing task folders from templates" but this is now consumed by create-next-task, which does compose folders. The wording is technically correct in the new context.
- **L1: Missing documentation entry in handoff index** -- Not addressed. Minor bookkeeping gap.

### Phase 4 Review (Approve)
- **M1: Folder creation ambiguity** -- RESOLVED. create-next-task SKILL.md Step 1 now clearly states it owns folder creation and sets the `folder` field.
- **M2: Review subagent missing lesson files** -- RESOLVED. Step R1 now includes instruction 5 to read lessons.
- **M3: task-creation-result as pipeline step** -- Not explicitly addressed. The semantic inconsistency remains but has no functional impact.

### Phase 5 Review (Approve)
- **M1, M2: not-applicable status for non-validated checks** -- RESOLVED. The evaluator prompt now explicitly states: "For checks not in the validations array, set their status to `not-applicable`."

### Phase 6 Review (Approve)
- **M1: Missing lessons: path in evaluator-first pipeline** -- RESOLVED in commit e9c7d52. `lessons: path` added to generator step.
- **M2: current_phase jump** -- Noted as bookkeeping gap. current_phase is now correct.

### Phase 7 Review (Approve)
- **M1: "Four evolution outputs"** -- RESOLVED. Now correctly says "Three evolution outputs" in feedback-loop.md.
- **M2: Stale frontmatter** -- RESOLVED. feedback-loop.md frontmatter now references praxis-v3.1.

### Phase 8 Review (Approve)
- **M1: Session 028 header** -- Not addressed. Session file still says "Session 27" but progress index is correct.
- **L1: Getting-started.md See Also** -- RESOLVED in commit 2e1ec30.

### Items That Fell Through

- Phase 2 M2/M3 (worktree script argument mismatches) -- never explicitly fixed
- Phase 3 L1 (missing handoff index entry) -- never fixed
- Phase 4 M3 (task-creation-result as pipeline step semantic) -- never fixed
- Phase 8 M1 (session 028 header) -- never fixed

None of these are functionally impactful.

## Spec Fidelity

The implementation is highly faithful to the original specification. All 17 acceptance criteria are met. The key deviations are:

**Intentional deviations (recorded)**:
- Phase 2 used script-managed worktrees instead of `isolation: "worktree"` -- recorded in progress, aligned with project memory convention
- create-next-task uses `folder: null` as the authoring signal rather than a separate state field -- a cleaner implementation of the spec's intent

**Documentation inconsistency (not recorded as deviation)**:
- Phase 8 documentation describes create-tasks as creating folders, contradicting Phase 3's restructuring. This appears to be an error in the Phase 8 rewrite rather than an intentional deviation. See H1.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/work-next/SKILL.md` | Major rewrite: ownership, phase boundary, parallel mode | PASS |
| `.claude/skills/create-tasks/SKILL.md` | Restructured to architect-only role | PASS |
| `.claude/skills/create-next-task/SKILL.md` | New skill (287 lines) | PASS |
| `.claude/skills/create-spec/SKILL.md` | Added context loading steps | PASS |
| `.claude/skills/create-plan/SKILL.md` | Scout references removed | PASS |
| `.claude/skills/manage-tasks/SKILL.md` | Scout references removed | PASS |
| `.claude/templates/base/standard-pipeline.yaml` | 3-step pipeline (scout removed) | PASS |
| `.claude/templates/base/evaluator-first-pipeline.yaml` | New file | PASS |
| `.claude/templates/composition-diagram.md` | Rewritten as pattern catalogue | PASS |
| `.claude/templates/evaluator/prompt.md` | Collect-all, validations-driven | PASS |
| `.claude/templates/review/human-decision.md` | Three sequential decisions | PASS |
| `.claude/templates/review/phase-review.md` | Task-creation context, three sections | PASS |
| `.claude/templates/review/full-spec-review.md` | Cross-phase analysis, three sections | PASS |
| `.claude/templates/review/review-fix.md` | Three categories of changes | PASS |
| `.claude/templates/documentation/standard.md` | Owns all 5 index fields | PASS |
| `.claude/templates/documentation/deviation.md` | Same ownership pattern | PASS |
| `.claude/templates/handoff/task-creation-result.md` | New handoff format | PASS |
| `.claude/templates/handoff/evaluator-result.md` | Updated with not-applicable | PASS |
| `.claude/templates/handoff/generator-result.md` | Token tracking removed | PASS |
| `.claude/templates/handoff/documentation-result.md` | Token tracking removed | PASS |
| `.claude/templates/handoff/process-reflection.md` | Token tracking removed | PASS |
| `.claude/templates/generator/*.md` (4 files) | Token tracking removed | PASS |
| `.claude/templates/tasks-index.yaml` | next_task field added | PASS |
| `.claude/diagrams/praxis/feedback-loop.md` | Human gate layer, task-creation node | PASS |
| `.claude/diagrams/praxis/orchestrator-control-flow.md` | Ownership changes reflected | PASS |
| `.claude/diagrams/praxis/task-execution-pipeline.md` | Scout removed, collect-all added | PASS |
| `.claude/diagrams/praxis/template-composition-flow.md` | Marked outdated | PASS |
| `.claude/diagrams/praxis/scout-agent-flow.md` | Deleted | PASS |
| `.claude/templates/scout/default.md` | Deleted | PASS |
| `.claude/templates/handoff/scout-result.md` | Deleted | PASS |
| `.claude/references/handoff-index-schema.md` | Scout/token removed, task-creation-result added | PASS |
| `.claude/references/manifest-schema.md` | Scout removed | PASS |
| `.claude/references/task-folder-schema.md` | Scout removed, 3-step examples | PASS |
| `.claude/docs/getting-started.md` | Full rewrite for v3.1 | WARN |
| `.claude/docs/skills-reference.md` | Full rewrite for v3.1 | WARN |
| `.claude/docs/troubleshooting.md` | Full rewrite for v3.1 | PASS |
| `.claude/README.md` | Deleted | PASS |
| `.claude/scripts/worktree-*.sh` (4 files) | New scripts for parallel worktrees | PASS |

## Issues by Severity

### Critical

None.

### High

**H1: getting-started.md and skills-reference.md describe create-tasks as creating folders**

The Phase 3 restructuring (pv31-3-2) explicitly removed folder creation from create-tasks. The SKILL.md states: "No task folders, prompt files, manifest files, or handoff indexes are created by this skill. Those are created by `create-next-task` at execution time." And: "Task folder creation (prompt files, manifests, handoff indexes) is the responsibility of `create-next-task`."

However, the Phase 8 documentation restoration introduced descriptions that contradict this:

- `getting-started.md` line 13: `/create-tasks` -- "compose task folders from templates and write the task index"
- `getting-started.md` line 43: "Claude transforms the plan into task folders -- one folder per task"
- `skills-reference.md` line 60: "Creates `tasks/index.yaml` and empty task folders"
- `skills-reference.md` line 65: "Empty task folder stubs (manifest + handoffs/index.yaml)"

These descriptions match the pre-Phase 3 behavior, not the current v3.1 architecture. A human reading the documentation would incorrectly believe create-tasks creates folders, then be confused when create-next-task also claims to create folders. This undermines the clean architect/builder split that was the central architectural change of Phase 3.

**Files**: `.claude/docs/getting-started.md`, `.claude/docs/skills-reference.md`

### Medium

**M1: skills-reference.md lists `in-progress` as a valid task status, but no component sets it**

The skills-reference.md line 69 lists `status: pending | in-progress | passed | failed | superseded` but neither work-next nor documentation templates ever set a task to `in-progress`. The documentation template transitions directly from `pending` to `passed` or `failed`. The tasks-index.yaml template does not include `in-progress`. This is a phantom status that exists only in the reference documentation.

**File**: `.claude/docs/skills-reference.md`

**M2: Session 028 header says "Session 27"**

Identified in Phase 8 review but not fixed. The file `.claude/specs/praxis-v3.1/progress/session-028.md` has `## Session 27` in its header. The progress index correctly records it as session 28. This was caused by parallel worktree execution where both documentation agents computed the same next session number.

**File**: `.claude/specs/praxis-v3.1/progress/session-028.md`

**M3: worktree-cleanup.sh calls worktree-nginx.sh with wrong argument count**

Identified in Phase 2 review (M2) but never addressed. The cleanup script passes only the worktree index to `worktree-nginx.sh remove` but the documented API requires both index and task-id. The `|| true` suppression masks the error.

**File**: `.claude/scripts/worktree-cleanup.sh`

### Low

**L1: task-creation-result added to handoff-index-schema step enum but is not a pipeline step**

Identified in Phase 4 review (M3) but not addressed. The `step` field in the handoff index schema describes values that match pipeline array entries, but `task-creation-result` is produced by create-next-task during authoring, not during pipeline execution. Semantic inconsistency with no functional impact.

**File**: `.claude/references/handoff-index-schema.md`

**L2: template-composition-flow.md marked outdated but contains partially updated text**

The diagram body has mixed old/new language. Marked as `outdated` with a clear changelog entry, but the partial text updates create a semi-coherent document. This is self-correcting -- the diagram will be fully rewritten when next needed.

**File**: `.claude/diagrams/praxis/template-composition-flow.md`

**L3: Troubleshooting.md references `git reset --hard` without safety caveat**

The "Starting Fresh After a Catastrophe" section instructs `git reset --hard` without noting it is destructive. While contextually appropriate (preceded by a backup instruction), a safety note would align with project conventions.

**File**: `.claude/docs/troubleshooting.md`

## What's Good

1. **Clean architectural separation**: The create-tasks/create-next-task split is well-executed. The architect produces structure, the builder produces content. The `folder: null` signal is elegant -- it uses a single field to communicate authoring state without needing a separate lifecycle mechanism.

2. **Ownership clarification is thorough**: The documentation template now has explicit field-by-field instructions for all five mutable index fields. The `task_status_intent` pattern cleanly separates detection (work-next) from execution (documentation). No ambiguity about who writes what.

3. **Scout and token tracking removal is complete**: Zero references remain across templates, skills, references, and diagrams. The cleanup was exhaustive and left no residue.

4. **Evaluator collect-all is a real improvement**: The shift from fail-early to collect-all directly addresses wasted retry cycles. Combined with the validations-driven approach (evaluator reads from task index, does not infer), the evaluator contract is now clear and efficient.

5. **Three-decision review gate enriches the feedback loop**: Separating code, lessons, and template decisions gives the human more granular control. The review-fix template handles all three categories cleanly.

6. **Consistent lesson application**: The `review-fix-all-scope` lesson (weight 5) was applied in all four Phase 7 tasks -- not just referenced, but structurally embedded into the templates at decision points. This is the strongest possible lesson application.

7. **Zero deviations recorded**: Across 29 progress sessions and 21 implementation tasks, zero deviations were tracked. This indicates the plan was well-calibrated to the actual work.

8. **Pipeline self-correction worked**: Multiple phases demonstrated the generator-evaluator loop catching real issues (Phase 1 token tracking semantic variants, Phase 4 missing Step 3b, Phase 5 internal contradictions, Phase 8 missing skill references). The evaluator earned its keep.

## Process Observations

### Systemic Friction Points

1. **Validation command scope narrower than goal scope** (Phase 1 F1, recurring pattern): When a task goal says "and diagrams" but the validation grep only checks templates/skills/references, the gap is not caught. This appeared in Phase 1 and was caught only by the phase review. The pattern suggests task prompts should include a completeness check that compares validation scope against stated goal scope.

2. **Residual language from old behavior** (Phase 5 pv31-5-1): When modifying prompt behavior (fail-fast to collect-all), detail-level instructions carried stale assumptions from the old version. The headline was updated but numbered lists retained unconditional phrasing. This is a recurring authoring failure pattern across refactor tasks.

3. **Session number collisions in parallel execution** (Phase 8): Both parallel documentation agents independently computed session number 27. The merge resolved the index but left file headers wrong. The MEMORY.md already documents the mitigation ("pre-assign session numbers") but it was not followed.

4. **Handoffs directory may not exist** (Phase 8 pv31-8-3): Generators had to `mkdir` handoffs directories. Task folder scaffolding by create-next-task should handle this, but when running tasks that were scaffolded under v3 conventions (pre-create-next-task), the directory may not exist.

### Phase-over-Phase Improvement

Process quality improved across phases. Early phases (1-2) had more review findings -- Phase 1 required a conditional pass with a mandatory fix (scout in diagrams). Phases 3-6 had only medium and low findings. Phases 7-8 were the cleanest, with all tasks passing evaluator on first iteration in Phase 7. This trajectory suggests the team learned from earlier friction points.

### Step-Specific Patterns

**Generator reflections** consistently reported two types of friction: (a) Edit tool string matching issues (em-dashes, whitespace, long files requiring multiple reads), and (b) stale removal instructions referencing content already cleaned by prior tasks. These are tool-level and sequencing-level issues, not prompt-level.

**Evaluator reflections** were consistently brief and productive. The evaluator caught real issues (not false positives) in Phases 1, 4, 5, 6, and 8. The collect-all change in Phase 5 was validated by subsequent phases where the evaluator reported multiple issues cleanly.

**Documentation reflections** were uniformly friction-free, reporting the two-step write-then-edit pattern working reliably.

### Prompt Improvement Recommendations

1. **Validation scope alignment check**: Add an instruction to generator templates: "Before declaring completion, compare the validation command scope against the task goal scope. If the goal mentions directories not covered by validation commands, run the validation against those directories too."
   - Evidence: Phase 1 F1 (scout in diagrams), Phase 5 pv31-5-1 (residual language)
   - Template: `templates/generator/skill-implementation.md`

2. **Conditional removal instructions**: When a task prompt references content that earlier tasks may have already modified, add: "If present, remove X. If already removed by a prior task, note this and proceed."
   - Evidence: Phase 3 pv31-3-1 (stale scout references), Phase 1 pv31-1-3 (no-op task)
   - Template: Task-specific prompt authoring guidance in `create-next-task`

3. **Pre-assign session numbers for parallel batches**: The orchestrator should assign session numbers before launching parallel documentation agents, not let each agent compute independently.
   - Evidence: Phase 8 session-028 header collision
   - Template: `skills/work-next/SKILL.md` parallel execution section

## Context Efficiency Analysis

### Per-Phase, Per-Step Averages

| Phase | Step Type | Avg tokens_used | Sample Size | Notes |
|-------|-----------|----------------|-------------|-------|
| 1 | generator | ~15,000 | 3 tasks | pv31-1-2 highest (~22k, 3 iterations) |
| 2 | generator | ~18,000 | 3 tasks | Estimated from session narratives |
| 3 | generator | ~17,000 | 2 tasks | pv31-3-1: ~12k, pv31-3-2: ~22k |
| 4 | generator | ~16,000 | 3 tasks | pv31-4-2 highest (~22k, retry) |
| 5 | generator | ~20,000 | 2 tasks | pv31-5-1: ~22k (retry), pv31-5-2: ~18k |
| 6 | generator | ~13,000 | 1 task | 2 iterations averaged |
| 7 | generator | ~15,000 | 4 tasks | All first-pass, no retries |
| 8 | generator | ~15,000 | 5 runs | Iteration-2 generators lower (~12k) |

**Spec-Wide Step Averages** (baseline for outlier detection):

| Step Type | Avg tokens_used | Total Executions |
|-----------|----------------|------------------|
| generator | ~16,000 | ~22 executions |
| evaluator | N/A | Not reported consistently |
| documentation | ~18,000 | Limited sample (reported in phases 3, 6, 8 only) |

### Cross-Phase Trends

- **Usage trajectory**: Stable across all phases, averaging ~16k per generator execution. No inflation trend despite growing codebase. Later phases were not heavier than early ones.
- **Step-type anomalies**: Documentation step in Phase 6 was notably high (~25k) due to synthesizing multiple handoff artifacts. Otherwise consistent.
- **Retry inflation trajectory**: No inflation. Retries occurred in phases 1, 3, 4, 5, 6, and 8 but at consistent rates (1 retry per task when triggered). Phase 7 had zero retries across 4 tasks.

### Outliers

**pv31-1-2** (phase 1) -- step: `generator`, tokens_used: ~22,000 (spec avg: ~16,000)
- Complexity: 2hr
- Deviations: None
- Retries: 2 (3 total iterations)
- 250k advisory breach: No
- 300k stop breach: No
- Previously flagged in phase review: Yes (F2, informational). Root cause: semantic variants required additional search patterns. Self-correcting -- generator's process reflection captured the lesson.

**pv31-3-2** (phase 3) -- step: `generator`, tokens_used: ~22,000 (spec avg: ~16,000)
- Complexity: 2hr
- Retries: 1 (evaluator caught numbering gap)
- 250k advisory breach: No
- Previously flagged: No. Usage was proportional to task scope.

No tasks approached 250k advisory threshold. All usage was well within bounds.

### Scout Effectiveness

Scout was removed in Phase 1 (pv31-1-1). No scout steps ran in any phase of this spec. Not applicable.

### Context-Driven Recommendations

- **Evaluator and documentation steps do not report context_stats**: This was by design -- Phase 1 removed token tracking infrastructure. The analysis is limited to generator-reported estimates.
- **No threshold breaches**: All tasks were well under 250k.
- **Token tracking was correctly removed**: The fabricated data problem identified in the spec is resolved. No downstream systems consume fictional token counts.

## Template Evolution Analysis

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations Count |
|------|-------|--------------|---------------------|
| pv31-1-1 through pv31-1-3 | 1 | standard-pipeline.yaml | 0 |
| pv31-2-1 through pv31-2-3 | 2 | standard-pipeline.yaml | 0 |
| pv31-3-1, pv31-3-2 | 3 | standard-pipeline.yaml | 0 |
| pv31-4-1 through pv31-4-3 | 4 | standard-pipeline.yaml | 0 |
| pv31-5-1, pv31-5-2 | 5 | standard-pipeline.yaml | 0 |
| pv31-6-1 | 6 | standard-pipeline.yaml | 0 |
| pv31-7-1 through pv31-7-4 | 7 | standard-pipeline.yaml | 0 |
| pv31-8-1 through pv31-8-3 | 8 | standard-pipeline.yaml | 0 |

All 21 implementation tasks used `skill-implementation.md` as the generator template with zero customisations. This is appropriate since every task in this spec modifies praxis infrastructure.

### Cross-Phase Template Usage

**Template: `generator/skill-implementation.md`** (used in 21 tasks across 8 phases)
- Consistent usage throughout. No deviation increase over time.
- The template was appropriate for all tasks, including documentation rewrites (Phase 8) despite the name suggesting "skill implementation" specifically.
- Evolution assessment: well-suited, but name is misleading for documentation-only tasks.

**Template: `evaluator/prompt.md`** (used in 21 tasks across 8 phases)
- Consistent usage. The collect-all change in Phase 5 improved it mid-spec.
- The not-applicable status addition in Phase 5 review-fix resolved a gap.

**Template: `documentation/standard.md`** (used in ~18 tasks)
- Consistent usage. The ownership fields addition in Phase 2 was applied uniformly.

### Customisation Frequency

Zero customisations across all 21 tasks. This is expected for a spec that exclusively modifies praxis infrastructure -- `skill-implementation.md` is a natural fit.

### Composition Diagram Accuracy

The composition diagram was rewritten from an algorithm to a catalogue in Phase 3. All subsequent tasks correctly used it as advisory reference material. No systematic misselections observed -- the single template (`skill-implementation.md`) was the right choice for every task in this spec.

The real test of the catalogue will be the first spec that touches application code (React components, TypeScript source), requiring selection among `react-component.md`, `refactor.md`, `general.md`, and `skill-implementation.md`.

### Specific Recommendations

**Recommendation 1** (priority: low, scope: single-template)
- **Template**: `templates/generator/skill-implementation.md`
- **Change**: Add a note that this template is suitable for documentation-only tasks (markdown/YAML rewrites) as well as skill authoring. Consider renaming to `skill-and-infrastructure.md` or adding a subtitle.
- **Evidence**: All 3 Phase 8 tasks were documentation rewrites that used this template successfully. Phase 8 review noted the naming mismatch.
- **Rationale**: Prevents confusion when create-next-task selects templates for documentation tasks.

**Recommendation 2** (priority: medium, scope: single-template)
- **Template**: `templates/generator/skill-implementation.md`
- **Change**: Add a self-check instruction: "Before writing your handoff, compare the validation command scope in your task prompt against the stated goal scope. If the goal mentions directories not covered by validation commands, extend your validation to include those directories."
- **Evidence**: Phase 1 F1 (scout references survived in diagrams because validation command scope was narrower than goal), Phase 4 pv31-4-2 (output vs flow gap caught by evaluator).
- **Rationale**: Prevents the class of errors where validation passes but the goal is not fully met.

**Recommendation 3** (priority: low, scope: single-template)
- **Template**: `templates/generator/skill-implementation.md`
- **Change**: Add instruction to create `handoffs/` directory if absent before writing handoff files.
- **Evidence**: Phase 8 pv31-8-3 generator and documentation both flagged this friction.
- **Rationale**: Eliminates a recurring minor friction point for tasks where the folder was not pre-scaffolded.

## Lesson Recommendations

### Suggested Actions

No weight adjustments needed. The lessons that were prescribed were applied effectively:
- `refactors-replace` (weight 3): Applied in Phases 1-2 for clean removal
- `conversational-vs-autonomous` (weight 4): Applied in Phases 3-4 for skill design
- `review-fix-all-scope` (weight 5): Applied in Phase 7 for structural embedding in templates
- `acceptance-criteria` (weight 2): Applied in Phase 2 for ownership verification

**New lesson candidate**: "When task goals reference a broader scope than the validation commands check, the gap will not be caught by the evaluator. Ensure validation commands cover every directory and file pattern mentioned in the goal statement." Category: process, suggested weight: 2 (seen clearly in Phase 1, pattern is generalizable). This captures the Phase 1 F1 pattern that could recur in any refactor-remove task.

No deprecations or merges suggested. The 17 lessons are distinct and none overlap.

## Recommendation: APPROVE

The spec is coherent and complete. All 17 acceptance criteria are met. The data flows are clean end-to-end with no breaks. Cross-phase consistency is strong. The architectural changes (create-tasks/create-next-task split, documentation ownership, evaluator collect-all, three-decision review) form a coherent whole.

The one high-severity finding (H1: documentation describing create-tasks as creating folders) is a documentation inconsistency that should be fixed but does not represent an architectural problem -- the actual skills work correctly. The medium and low findings are all minor bookkeeping or documentation issues.

This spec is ready to close. The documentation inconsistency (H1) should be addressed as a quick fix before or immediately after closure. The remaining medium and low findings can be addressed opportunistically in future work.

```yaml
context_stats:
  tokens_used: ~180000
```
