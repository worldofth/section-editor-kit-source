# Code Review: praxis-v3.1 - Phase 8: Documentation Restoration

## Summary

Phase 8 restored three documentation files to reflect v3.1 architecture and enhanced create-spec's context loading. The stale `.claude/README.md` (v2 system reference, 107 lines) was deleted. Three docs were rewritten from v1/v2 framing to v3.1: `getting-started.md` (practical five-step authoring guide), `skills-reference.md` (complete skill catalogue with trigger phrases), and `troubleshooting.md` (pipeline-oriented troubleshooting). Additionally, `create-spec/SKILL.md` gained two startup context-loading steps (repo-root README and project diagrams).

Three tasks completed: pv31-8-1 (2 iterations), pv31-8-2 (2 iterations), pv31-8-3 (1 iteration). No deviations recorded. No lessons were prescribed for any Phase 8 task.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| .claude/README.md | -107 (deleted) | PASS |
| .claude/docs/getting-started.md | Full rewrite | PASS |
| .claude/docs/skills-reference.md | Full rewrite | PASS |
| .claude/docs/troubleshooting.md | Full rewrite | PASS |
| .claude/skills/create-spec/SKILL.md | +10/-2 (context loading) | PASS |
| .claude/specs/praxis-v3.1/progress/* | Session tracking | PASS |
| .claude/specs/praxis-v3.1/tasks/index.yaml | Status updates | PASS |
| .claude/specs/praxis-v3.1/tasks/pv31-8-*/handoffs/* | Pipeline artifacts | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Session 028 header says "Session 27" instead of "Session 28"**

File: `.claude/specs/praxis-v3.1/progress/session-028.md`

The file's header line reads `## Session 27 - 2026-04-07T19:30:00Z` but this is session 28 (task pv31-8-3). The progress index correctly records it as session 28, and the file name is `session-028.md`. The pv31-8-3 documentation-result-1.md also incorrectly states `session_number: 27`. This appears to be a numbering collision from parallel worktree execution of pv31-8-2 and pv31-8-3 -- both documentation agents independently computed the next session number as 27, but the merge reconciled the index correctly while leaving the session-028 file header wrong.

**Impact**: Low functional impact (the progress index is the source of truth and is correct), but the inconsistency could confuse a human reading the session file directly.

**M2: Documentation-only tasks run full mechanical validation unnecessarily (pv31-8-3)**

The evaluator for pv31-8-3 ran type-check, lint, test, and build -- all four passed because the changes were entirely within `.claude/` documentation files. The evaluator correctly noted these were unaffected. Tasks pv31-8-1 and pv31-8-2 had `validations: []` and correctly skipped mechanical checks, but pv31-8-3 ran them despite also being documentation-only.

**Impact**: Wasted ~30 seconds of compute. Not a correctness issue, but the inconsistency between tasks in the same documentation phase suggests the task metadata for pv31-8-3 should have had `validations: []` like its siblings.

### Low

**L1: Getting-started.md "See Also" section is absent**

The `skills-reference.md` ends with a well-structured "See Also" section cross-referencing `getting-started.md`, `philosophy-guide.md`, and `troubleshooting.md`. The `getting-started.md` does not reciprocate -- it references `philosophy-guide.md` in the opening line but has no "See Also" section linking to the other two docs. Adding one would improve discoverability.

**L2: Troubleshooting.md references `git reset --hard` without safety caveat**

In the "Starting Fresh After a Catastrophe" section, the guide instructs `git reset --hard <commit>`. While contextually appropriate (preceded by "preserve what worked: copy the spec folder"), a brief note that this is destructive and cannot be undone would align with the shell-script safety patterns in the lessons.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 pre-existing warnings in usePreview.ts (unrelated to phase) |
| Tests | PASS | 89 files, 1473 tests all passing |
| Build | PASS | Clean, 2.15s |

## What's Good

1. **Consistent document structure across all three rewrites**: Each doc follows the same pattern -- clear purpose statement, action-oriented sections, no v1/v2 residue. The documents read as a coherent documentation set rather than three independent rewrites.

2. **Five-step authoring flow is consistently described**: All three documents that reference the authoring flow (getting-started, skills-reference, troubleshooting indirectly via the create-spec context) agree on the five-step sequence. The evaluator for pv31-8-1 caught the initial four-step omission, demonstrating the pipeline's error-correction working correctly.

3. **Create-spec context loading enhancement is well-scoped**: The two new startup steps (README.md for domain context, architecture/preview diagrams for existing patterns, explicit skip of praxis/ diagrams) address a real gap -- create-spec previously had no project context before beginning the dialogue. The praxis/ exclusion prevents circular reasoning about pipeline design.

4. **Troubleshooting guide is practical**: The new troubleshooting.md covers the right failure modes (retry loop, three-failures guardrail, phase boundaries, deviations) and provides actionable resolution paths. The utility skills section mapping each skill to troubleshooting use cases is a good reference pattern.

5. **Evaluator caught real issues in both iteration-2 tasks**: The `/create-next-task` omission (pv31-8-1) and the missing `/review-spec` section (pv31-8-2) were genuine documentation gaps that would have confused readers. Both were caught and fixed cleanly in one retry iteration each.

6. **Scope discipline in iteration-2 fixes**: Both pv31-8-1 and pv31-8-2 made targeted fixes in their second iterations without touching unrelated sections. The review-fix-all-scope lesson (weight 5) was respected even though it was not formally prescribed.

## Process Observations

### Common Friction Points

1. **Handoffs directory may not exist when generator starts** (pv31-8-3 generator reflection): The generator had to `mkdir` the handoffs directory before writing. Two agents (pv31-8-3 generator and documentation) noted this. The directory is supposed to be scaffolded by create-next-task, but when it does not exist, the agent loses a step discovering this.

2. **Session number collisions in parallel execution** (pv31-8-2 and pv31-8-3): Both documentation agents independently computed the next session number as 27 because they ran in parallel worktrees. The merge resolved the index correctly (assigning 27 and 28), but the session-028 file retains the wrong header. This is a known hazard of parallel worktree execution noted in MEMORY.md ("pre-assign session numbers to avoid collisions").

### Effective Patterns

1. **Evaluator cross-check of generator claims against actual output**: The pv31-8-2 evaluator caught the generator's false claim that `/review-spec` was included as a utility skill by reading both the handoff and the actual file. This cross-check pattern worked exactly as intended -- generators can produce post-hoc rationalizations that do not match the document produced.

2. **Documentation-only tasks with empty validations arrays**: Tasks pv31-8-1 and pv31-8-2 correctly used `validations: []` to skip mechanical checks, which is appropriate for pure markdown/YAML changes. The evaluators focused entirely on qualitative review.

3. **Parallel worktree execution for independent tasks**: pv31-8-2 and pv31-8-3 ran in parallel since they had no dependency on each other (both depend only on pv31-8-1). This halved the wall-clock time for the phase's implementation tasks.

### Prompt Improvement Recommendations

1. **Add "create handoffs directory if absent" note to generator template**: Two agents flagged this friction point. Add a one-line instruction to `templates/generator/skill-implementation.md` (and potentially the base generator template) noting that the handoffs directory may not exist and should be created before writing.
   - Evidence: pv31-8-3 generator reflection, pv31-8-3 documentation reflection

2. **Pre-assign session numbers in parallel batch orchestration**: The session-028 header mismatch demonstrates that MEMORY.md's instruction to "pre-assign session numbers to avoid collisions" was not followed during the parallel batch. The orchestrator prompt or the parallel worktree merge script should include an explicit step to assign session numbers before launching parallel documentation agents.
   - Evidence: pv31-8-2 documentation-result-1 (session 27), pv31-8-3 documentation-result-1 (also claims session 27), progress index (correctly reconciled to 27 and 28)

## Recommendations

1. **(M1)** Fix session-028.md header: change `## Session 27` to `## Session 28` and update the timestamp if needed.
2. **(L1)** Add a "See Also" section to getting-started.md linking to skills-reference.md and troubleshooting.md.
3. **(L2)** Add a safety note before the `git reset --hard` instruction in troubleshooting.md.

## Lesson Recommendations

### Prescribed vs Applied Analysis

No lessons were prescribed for any Phase 8 task (`lessons: []` for pv31-8-1, pv31-8-2, and pv31-8-3). This is appropriate -- Phase 8 is documentation restoration work, and the existing lessons are primarily about code architecture, testing, and process patterns that do not directly apply to markdown rewriting.

The generators informally referenced relevant lessons in their handoffs:
- pv31-8-2 generator mentioned `yaml-frontmatter` (not directly applicable to docs) and `meta-application` (building the harness involves applying its own principles)
- pv31-8-3 generator mentioned `refactors-replace` (full replacement rather than patching old docs) -- this was a sound application of the principle even without formal prescription
- Both iteration-2 generators applied `review-fix-all-scope` implicitly by making targeted fixes without scope creep

No lesson violations were observed. No non-prescribed lessons were contradicted by the changes.

### Suggested Actions

- **No weight adjustments needed**: No lessons were formally prescribed or violated in this phase.
- **No new lesson proposals**: The parallel session-number collision is already documented in MEMORY.md as a known pattern. The handoffs-directory-creation friction is too minor for a lesson (better addressed as a template fix per the process recommendation above).

## Context Efficiency Analysis

### Per-Step Averages

| Step Type | Avg tokens_used | Sample Size | Notes |
|-----------|----------------|-------------|-------|
| generator | ~15,000 | 5 runs (3 tasks, 2 with retries) | Iteration-2 generators averaged ~12,000 vs iteration-1 ~18,000 |
| evaluator | N/A | 4 runs | Not reported in evaluator handoffs for this phase |
| documentation | ~17,000 | 3 tasks | pv31-8-1 at ~22,000 was highest (most complex handoff chain) |

### Outliers

**pv31-8-1 documentation**: ~22,000 tokens (phase avg documentation: ~17,000, exceeds by ~29%). Not flagged as >50% outlier. The higher usage is explained by the longer handoff chain (5 entries vs 3 for pv31-8-3) requiring more context loading. No advisory or stop-level breaches.

No steps exceeded 250k tokens. All token usage was well within bounds for documentation-only tasks.

### Scout Effectiveness

No scout steps were present in Phase 8 tasks. All three tasks used the standard pipeline (`generator -> evaluator -> documentation`) without a scout step. Scout analysis is not applicable.

### Context-Driven Recommendations

- **Token usage was uniformly low**: All tasks stayed well under 25k tokens per step. Documentation-only tasks are inherently lightweight.
- **No template-driven context inflation observed**: The `skill-implementation.md` generator template worked efficiently for all three tasks.
- **No task-sizing concerns**: All three tasks completed within their 1hr/2hr complexity estimates.

## Template Evolution Recommendations

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pv31-8-1 | templates/base/standard-pipeline.yaml | 0 | None -- generator/evaluator/documentation steps followed template structure |
| pv31-8-2 | templates/base/standard-pipeline.yaml | 0 | None |
| pv31-8-3 | templates/base/standard-pipeline.yaml | 0 | None |

### Pattern Observations

- **Customisation candidates**: None. All three tasks used the standard pipeline with no customisations. The `skill-implementation.md` generator template was appropriate for documentation rewriting despite being named for "skill implementation."

- **Scout rejection candidates**: N/A -- no scout steps in Phase 8.

- **Optional step candidates**: None observed. All three pipeline steps (generator, evaluator, documentation) were used and produced value in all tasks.

- **Handoff format candidates**: The evaluator handoff format for documentation-only tasks includes mechanical check fields (`typecheck`, `lint`, `test`, `build`) that are always `not-applicable`. A documentation-specific evaluator variant that omits mechanical fields and focuses on qualitative checks could reduce noise, but this is low priority -- the current format works without causing problems.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/skill-implementation.md`
- **Change**: Add a line in the "Before You Start" section: "If the `handoffs/` directory does not exist in your task folder, create it before writing handoff files."
- **Evidence**: pv31-8-3 generator experienced a friction point when the directory was absent (reflection noted `mkdir` was needed). pv31-8-3 documentation reflection also flagged this.
- **Rationale**: Prevents a minor but recurring discovery step. The directory should be scaffolded by create-next-task, but when it is not, generators should not have to figure this out.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/skill-implementation.md` (name)
- **Change**: Consider renaming to `skill-and-docs-implementation.md` or documenting that this template is suitable for both skill authoring and documentation rewriting tasks.
- **Evidence**: All three Phase 8 tasks were documentation rewrites, not skill implementations, yet used the `skill-implementation.md` template without customisation. The template worked well, but the name is misleading.
- **Rationale**: Reduces confusion when create-next-task selects templates -- the name should signal what the template is actually good for.

## Recommendation: APPROVE

Phase 8 changes are sound. All three documentation files have been successfully rewritten for v3.1 with no v1/v2 residue. The create-spec context loading enhancement is well-scoped and addresses a real gap. The evaluator pipeline caught two genuine documentation gaps (missing `/create-next-task` step, missing `/review-spec` section) and both were resolved cleanly.

The two medium findings (M1: session header mismatch, M2: unnecessary validation on pv31-8-3) are minor bookkeeping issues with no functional impact. The low findings (L1: missing See Also section, L2: safety caveat for `git reset --hard`) are cosmetic improvements. None of these warrant blocking the phase.

```yaml
context_stats:
  tokens_used: ~85000
```
