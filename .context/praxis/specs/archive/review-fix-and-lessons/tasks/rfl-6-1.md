Update the compact-lessons skill to read lesson usage data from progress indexes across completed specs. This gives compaction decisions real data instead of relying solely on static weight scores.

### Files to modify

`.claude/skills/compact-lessons/SKILL.md`

**Context Loading section** (after line 22, "Check git log for last compaction commit") — Add a new step:

```
4. Read `.claude/specs/completed.yaml` to get the list of completed specs. For each completed spec that has a `progress/index.yaml`, read the progress index and collect all `lessons_applied` entries from session records. Also read each spec's `tasks/index.yaml` and collect all `lessons` field values from task entries. Build a usage profile per lesson ID:
   - **Times prescribed**: count of tasks across all completed specs that have this lesson ID in their `lessons` field
   - **Times applied**: count of appearances in `lessons_applied` across all progress index session entries
   - **Application rate**: times applied / times prescribed (if prescribed > 0)
```

**Phase 1 Analysis section** (lines 36-51) — After the existing analysis points (redundant, contradictory, obsolete, low-weight stagnant, merge candidates), add:

```
   - **Usage data**: For each lesson, show prescription count, application count, and application rate from the usage profile built during context loading. Lessons with zero prescriptions across all completed specs have no track record. Lessons with high prescription counts and high application rates are demonstrably valuable.
```

Update the "Present analysis to human" subsection (lines 46-51) to include usage stats alongside the existing weight and category breakdowns.

**Guidelines section** (lines 123-144):

Under "Never remove" (lines 130-133), add:
```
- Lessons with high usage counts (prescribed 10+ times with application rate > 50%)
```

Under "Good removal candidates" (lines 140-144), add:
```
- Lessons with zero prescriptions across all completed specs (never entered the pipeline)
```

### Patterns to follow

The existing analysis flow at `.claude/skills/compact-lessons/SKILL.md:36-51` already evaluates lessons on multiple dimensions (redundancy, contradictions, obsolescence, weight stagnation, merge potential). Usage data is another dimension following the same analysis-then-present pattern.

### Testing considerations

Read the modified file. Confirm the context loading section includes reading completed specs' progress and task indexes. Confirm usage data appears as an analysis category in Phase 1. Confirm the Guidelines section references usage counts in both "Never remove" and "Good removal candidates".
