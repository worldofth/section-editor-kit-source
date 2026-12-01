# Phase Review: Phase 8 — Cleanup and Removal

Instructions for conducting the Phase 8 code review. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 8 of the config-editor-v2 spec. This phase contains a single task (cev2-8-1) that removes the old meta-config YAML files and cleans up dead references. Analyze every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorized by severity.

## Context

You are reviewing phase `8` of spec `config-editor-v2`. The spec directory is at `{{spec_path}}`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Identify all tasks belonging to phase `8` — note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any task in the phase. Read every matching session `.md` file to get the full narrative.

3. **Task-creation handoffs**: For each task in the phase, read `{{spec_path}}/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These contain the reasoning behind prompt construction.

4. **Previous review check**: Glob `{{spec_path}}/reviews/phase-8-review.md` and `{{spec_path}}/reviews/phase-8-re-review.md`. If a previous review report exists, this is a re-review.

5. **Git history**: Run `git log --oneline` to find commits for the completed phase. Identify the phase's start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.
   - **Re-review scoping**: If this is a re-review, scope the diff to only remediation commits.

7. **Lessons**: Read `lessons/index.yaml` for lesson summaries. Read `lessons/refactors-replace.md` for the full lesson detail (this is the prescribed lesson for cev2-8-1).

8. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorization, input sanitization, secrets exposure
- **Type safety**: Violations or potential runtime errors from type mismatches
- **Logic correctness**: Logic errors, edge cases not handled, off-by-one errors, race conditions
- **Pattern consistency**: Adherence to patterns established in the existing codebase
- **Performance**: Inefficiencies, unnecessary re-renders, O(n^2) where O(n) would work
- **Test coverage**: Missing tests for new functionality, untested edge cases, brittle test patterns

### Phase 8 Focus Areas

In addition to the standard analysis dimensions, pay special attention to:

**Removal completeness**: The primary purpose of this phase is removing old code. Independently verify that no orphaned references to the old meta-configs remain. Run these searches yourself:
- `rg "configs/meta" site/web/app/plugins/wp-component-editor/` — should return no results
- `rg "numberMin|numberMax|numberStep|textareaMinLength|textareaMaxLength|selectMultiple|selectDisplay" site/web/app/plugins/wp-component-editor/` — old namespace-prefixed handles should be completely gone
- Verify the `configs/meta/` directory no longer exists on disk

**showWhen preservation**: The showWhen mechanism (`useFieldVisibility` hook, `showWhen` field property, React visibility logic) must be untouched by this phase. Verify the diff does not include changes to showWhen-related code.

**Comment accuracy**: If stale comments were updated, verify the new text accurately describes the current field-type-driven approach. Comments should not reference "meta-config" in ways that describe the old approach as if it were still current.

**No collateral damage**: The diff should be limited to deleted files, removed directory, and comment updates. No functional source code changes should appear beyond what the removal requires.

### Task Design Assessment

For each task that has a `task-creation-result.md` handoff, compare the task author's stated intentions against the actual execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Where did the generator follow the prompt faithfully, and where did it deviate or misinterpret?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions in the prompts? Cite specific friction from process reflections.
3. **Template catalogue usage**: Were composition catalogue patterns used effectively? Did the task author's template selection match the actual task shape?
4. **Validations accuracy**: Were the validations arrays correct and complete?

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory within this phase. Aggregate the patterns across all reflections.

### Severity Categories

Categorize each finding by severity:

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes, authentication/authorization bypass.
- **High** (`H{n}`): Type safety violations, missing error handling at system boundaries, logic errors.
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases, suboptimal approaches.
- **Low** (`L{n}`): Style preferences, minor optimizations, documentation improvements.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, etc.

### Lesson Alignment Verification

For cev2-8-1 with prescribed lesson `refactors-replace`:

1. **What was prescribed**: The `refactors-replace` lesson — when replacing, remove the old approach entirely
2. **What was self-reported**: Check the progress session's `lessons_applied` and narrative
3. **What the code evidence shows**: Did the generator actually remove the old files completely and verify no references remain?

### Running Validation

Run the validation commands from `config/commands.json` and record results:
- Type-check
- Lint
- Tests
- Build
- PHP-test (this phase touches PHP code/files)

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging.
- **BLOCK**: Critical issues must be resolved immediately.

## Output Format

Save the report to `{{spec_path}}/reviews/phase-8-review.md`. If this is a re-review, save to `{{spec_path}}/reviews/phase-8-re-review.md`.

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision. Do not subordinate any section to the others.

```markdown
# Code Review: config-editor-v2 - Phase 8: Cleanup and Removal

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

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests | PASS/FAIL | [X/Y passing] |
| Build | PASS/FAIL | [details if failed] |
| PHP-test | PASS/FAIL | [details if failed] |

## What's Good
[Positive aspects - good patterns used, clean removal, thorough verification]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable.

### Critical (C)
### High (H)
### Medium (M)
### Low (L)

### Process Observations

#### Common Friction Points
#### Effective Patterns
#### Prompt Improvement Recommendations

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
### Suggested Actions

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|

### Pattern Observations
### Specific Recommendations

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]
```
