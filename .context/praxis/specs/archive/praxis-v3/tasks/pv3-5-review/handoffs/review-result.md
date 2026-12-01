# Review Result: Phase 5 - Skills

## Verdict: REQUEST_CHANGES

## Summary

Phase 5 delivered 12 skill files across 3 tasks with generally high quality. The work-next orchestrator is comprehensive and well-structured, planning skills received correct v3 updates, and management/utility skills were selectively updated with appropriate restraint. The `refactors-replace` lesson was applied effectively in pv3-5-1.

## Findings Requiring Fixes

### High Severity (11 stale path references across 6 files)

**H1**: Six `.claude/templates/` references should be `.claude-v3/templates/`:
- `create-spec/SKILL.md` line 302
- `create-plan/SKILL.md` line 50
- `create-tasks/SKILL.md` lines 239, 243
- `manage-progress/SKILL.md` line 48
- `mermaid-diagram/SKILL.md` line 32

**H2**: `mermaid-diagram/SKILL.md` line 11 references `.claude/skills/mermaid-diagram/reference/` instead of `.claude-v3/skills/mermaid-diagram/reference/`

**H3**: Four `.claude/references/communication-style.md` references should be `.claude-v3/references/communication-style.md`:
- `create-spec/SKILL.md` line 363
- `create-plan/SKILL.md` line 217
- `create-tasks/SKILL.md` line 277
- `review-spec/SKILL.md` line 94

### Medium Severity

**M1**: Handoff artifacts from pv3-5-1 and pv3-5-3 include `window_percentage` in `context_stats` despite spec rules forbidding it.

**M2**: Handoff index entries for all three tasks are missing the documentation step registration.

### Low Severity

**L1/L2**: Verify whether `create-spec` output paths (`.claude/specs/`, `.claude/context/research/`, `.claude/specs/active.yaml`) are correct post-cutover or need updating.

## Fix Scope

All high-severity fixes are mechanical path replacements (~15 minutes). Medium-severity items are in handoff artifacts (already committed, lower priority). Low-severity items need human decision on spec directory location post-cutover.

## Full Report

See `.claude/specs/praxis-v3/reviews/phase-5-review.md` for the complete review with template evolution analysis, context efficiency analysis, and lesson recommendations.

```yaml
context_stats:
  tokens_used: 145000
```
