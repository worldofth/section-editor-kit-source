# Full-Spec Review Result: praxis-v3.1

## Review Metadata

- **Reviewer**: Claude Opus 4.6 (1M context)
- **Date**: 2026-04-07
- **Spec**: praxis-v3.1
- **Phases reviewed**: 1-8 (all)
- **Tasks reviewed**: 29 total (21 implementation + 8 reviews)
- **Report location**: `.claude/specs/praxis-v3.1/reviews/full-spec-review.md`

## Verdict: APPROVE

The spec is coherent and complete. All 17 acceptance criteria from the spec document are met. Data flows are clean end-to-end with no breaks. Cross-phase consistency is strong. The architectural changes form a coherent whole.

## Findings Summary

| Severity | Count | IDs |
|----------|-------|-----|
| Critical | 0 | -- |
| High | 1 | H1 |
| Medium | 3 | M1, M2, M3 |
| Low | 3 | L1, L2, L3 |

### Key Finding

**H1**: `getting-started.md` and `skills-reference.md` describe create-tasks as creating folders, contradicting the Phase 3 restructuring that explicitly removed folder creation from create-tasks. The actual SKILL.md says "No task folders, prompt files, manifest files, or handoff indexes are created by this skill." The documentation says "transforms the plan into task folders" and "empty task folder stubs." This undermines the clean architect/builder split.

### Recommended Fix for H1

Update `getting-started.md`:
- Line 13: Change to `/create-tasks` -- "produce the task index structure from the plan"
- Lines 42-43: Change to "Claude reads the plan and produces a task index -- phases, task IDs, dependencies, and metadata. Review tasks are created automatically at phase boundaries."

Update `skills-reference.md`:
- Line 60: Change to "Creates `tasks/index.yaml` with phase definitions, task IDs, and dependencies. Does not create task folders."
- Line 65: Remove "Empty task folder stubs (manifest + handoffs/index.yaml)"

## Previous Review Items Not Addressed

- Phase 2 M2/M3: worktree script argument mismatches (low impact, error-suppressed)
- Phase 3 L1: missing handoff index entry (bookkeeping only)
- Phase 4 M3: task-creation-result as pipeline step semantic (no functional impact)
- Phase 8 M1: session 028 header mismatch (index is correct)

None are blocking.

## Lesson Recommendations

- No weight adjustments needed
- New lesson candidate: "Ensure validation commands cover every directory mentioned in the task goal scope" (process, weight 2)

## Template Recommendations

1. (Low) Rename or annotate `skill-implementation.md` to indicate suitability for documentation tasks
2. (Medium) Add validation scope alignment self-check to generator template
3. (Low) Add `mkdir handoffs/` instruction to generator template

```yaml
context_stats:
  tokens_used: ~180000
```
