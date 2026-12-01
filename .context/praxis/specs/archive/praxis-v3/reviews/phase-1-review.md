# Phase 1 Review: Bootstrap

**Spec**: praxis-v3
**Phase**: 1 (Bootstrap)
**Tasks reviewed**: pv3-1-1
**Reviewer**: Phase review agent
**Date**: 2026-04-02

---

## Summary

Phase 1 consisted of a single bootstrap task (pv3-1-1) that created the `.claude-v3/` directory tree and copied unchanged assets from `.claude/`. The task was executed cleanly with correct inclusions and exclusions. One medium-severity issue found: empty placeholder directories are not tracked by git (no `.gitkeep` files), so they will be lost on fresh clone. One low-severity issue: handoff results include `window_percentage` despite spec rules prohibiting it.

## Changes Overview

- **1,458 files** added across the `.claude-v3/` directory tree
- **Copied unchanged**: config/commands.json, 18 lesson files (17 + index), 4 docs, 7 diagrams (5 architecture + 2 preview + README), references/communication-style.md, CLAUDE.md, README.md, specs (active.yaml, completed.yaml, archive/, section-selector-enhancement/, praxis-v2/, praxis-v3/)
- **Empty directories created**: scripts/, skills/, templates/{base,coding,evaluator,documentation,handoff,scout,review,browser-testing}, context/research/, diagrams/praxis/
- **Correctly excluded**: settings.local.json, skills/ contents, templates/ contents, references/{task-folder-schema,handoff-index-schema,manifest-schema}.md, scripts/ contents, diagrams/praxis/ contents

## Issues

### M1: Empty directories not tracked by git

**Severity**: Medium
**Location**: `.claude-v3/{scripts,skills,templates/*,context/research,diagrams/praxis}`

Git does not track empty directories. The 12 empty placeholder directories created by this task exist locally but are not in the git tree (`git ls-tree` confirms nothing under these paths). On a fresh clone, these directories will not exist.

**Impact**: Later phases that expect these directories to exist will either fail or silently create them. Not a blocker since most tools create parent directories automatically, but it contradicts the task's goal of establishing the directory structure.

**Fix**: Add `.gitkeep` files to each empty directory, or defer directory creation to the phases that populate them (which would mean removing this from pv3-1-1's scope).

### L1: Handoff results include window_percentage

**Severity**: Low
**Location**: All three handoff results (coding-result.md, validation-result.md, documentation-result.md)

The spec rules state: "Report tokens_used only, never window_percentage for step names." All three handoff results include `window_percentage` alongside `tokens_used`.

**Root cause**: The coding prompt template (line 113 of `coding/prompt.md`) explicitly instructs agents to report `window_percentage`. This is a template-level issue that will recur in every task until the template is updated in Phase 2.

**Fix**: No action needed for Phase 1 (template is rebuilt in Phase 2). Note for Phase 2 template work.

### L2: Handoff index uses tokens_used correctly

**Severity**: Low (observation, not an issue)
**Location**: `handoffs/index.yaml`

The handoff index correctly records only `tokens_used` without `window_percentage`, which is the canonical format. The discrepancy is only in the freeform handoff `.md` files.

## Validation Results

| Check | Result |
|-------|--------|
| Type-check (`npm run type-check`) | PASS |
| Lint (`npm run lint`) | PASS (2 pre-existing warnings in usePreview.ts) |
| Tests (`npm run test -- --run`) | PASS (89 files, 1473 tests) |
| Build (`npm run build`) | PASS |

All four validation commands pass. The 2 lint warnings are pre-existing unused eslint-disable directives, unrelated to this task.

## Content Integrity

Spot-checked files confirmed identical content between source and destination:
- `CLAUDE.md`: identical
- `lessons/index.yaml`: identical
- `specs/archive/` (recursive diff): identical
- `config/commands.json`: identical

## What's Good

1. **Clean exclusions**: All six exclusion rules were followed precisely. No settings.local.json, no skills content, no template content, no schema references, no scripts content, no praxis diagrams.
2. **Correct reference handling**: Only `communication-style.md` was copied from references/; the three schema files (task-folder-schema, handoff-index-schema, manifest-schema) were correctly excluded.
3. **Template subdirectory structure**: All 8 template subdirectories were created as specified in the task brief.
4. **Self-referential spec copy**: The decision to copy `.claude/specs/praxis-v3/` into `.claude-v3/specs/praxis-v3/` is correct per the task brief and logically sound (the new tree needs its own spec for continued work).
5. **Minimal footprint**: No unintended changes to source code, no configuration drift.

## Recommendations

1. **M1 fix**: Add `.gitkeep` files to the 12 empty directories so they persist in git. This is a 2-minute fix that should be done before Phase 2 begins.
2. **L1 note for Phase 2**: When building templates in Phase 2, ensure the coding template's output format section instructs agents to report `tokens_used` only, not `window_percentage`.

## Lesson Recommendations

No new lessons emerged from this phase. The existing lessons `refactors-replace` and `directory-structure` were contextually relevant and noted by the coding agent.

## Context Efficiency Analysis

Context stats from handoff index:

| Step | tokens_used |
|------|-------------|
| coding | 17,714 |
| validation | 14,893 |
| documentation | 23,553 |
| **Total** | **56,160** |

**Observations**:
- Documentation step used the most tokens (23,553) despite being the simplest step. This suggests the documentation template may be pulling in more context than necessary for a lightweight bootstrap task.
- All three steps are well within reasonable bounds for a 1M-token window. No step exceeds even 3% utilization.
- No scout step was used (not defined in the pipeline), which is appropriate for this simple copy task.

## Template Evolution Recommendations

**Pipeline definition** (`tasks/pv3-1-1/index.yaml`):
- The 3-step pipeline (coding, validation, documentation) is reasonable for this task type.
- The coding prompt embeds the general coding template inline (appended after the task-specific instructions). This works but means the template text is duplicated across every task. Phase 2 should confirm whether templates use composition (include/reference) rather than inline duplication.
- The coding template still references `window_percentage` in its output format section, which conflicts with the spec rules. This will be resolved when templates are rebuilt in Phase 2.
- No manifest.yaml exists for this task (predates that convention) -- this is expected and not an issue.

---

## Recommendation

**APPROVE** with one requested fix:

- **M1**: Add `.gitkeep` files to the 12 empty directories before Phase 2 begins. This is minor enough not to warrant REQUEST_CHANGES but should be addressed promptly.

If the human prefers to defer M1 to Phase 2 (since those phases will populate the directories anyway), that is also acceptable.

---

## context_stats

```yaml
review_context:
  tokens_used: ~45000
  files_read: 14
  validation_commands_run: 4
  git_commands_run: 8
  findings: 2 (1 medium, 1 low)
```
