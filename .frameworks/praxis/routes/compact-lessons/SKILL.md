---
name: compact-lessons
description: Periodically consolidate lessons to maintain coherence. Use when lessons exceed 25 entries, or when the user says "clean up lessons", "consolidate lessons", "lessons file is getting big", "merge redundant lessons", or wants to reorganize, deduplicate, or prune the lessons file.
---

Periodically consolidate lessons to maintain coherence as the collection grows.

**Philosophical Frame**: Preserve wisdom while reducing noise. Quality over quantity.

## When to Run

- `total_lessons` in `.context/praxis/lessons/index.yaml` exceeds 25 (recommended threshold)
- Human requests compaction
- After major project milestones
- Subsequent compactions: every 25 additional lessons or 3-6 months

## Context Loading on Startup

1. Read `.context/praxis/lessons/index.yaml` to get the full index
2. Glob `.context/praxis/lessons/*.md` and Read all detail files
3. Check git log for last compaction commit (search for "compact lessons")
4. Read `.context/praxis/specs/completed.yaml` to get the list of completed specs. Scan the most recent N specs (default: 2, configurable via argument to the skill). For each scanned spec that has a `progress/index.yaml`, read the progress index and collect all `lessons_applied` entries from session records. Also read each spec's `tasks/index.yaml` and collect all `lessons` field values from task entries. Build a usage profile per lesson ID:
   - **Times prescribed**: count of tasks across all completed specs that have this lesson ID in their `lessons` field
   - **Times applied**: count of appearances in `lessons_applied` across all progress index session entries
   - **Application rate**: times applied / times prescribed (if prescribed > 0)

## Primary Tools

- **Read** - read index.yaml and all detail files
- **Write** - create new/merged detail files, rewrite index.yaml
- **Edit** - update index.yaml entries
- **Bash** - delete files, commit changes
- **Glob** - discover all detail files

## Process

This is an interactive multi-phase process. Do not rush through autonomously.

### Phase 1: Analysis

1. Read `.context/praxis/lessons/index.yaml` and all `.context/praxis/lessons/*.md` detail files
2. Count total lessons and analyze structure
3. Identify compaction opportunities:
   - **Redundant lessons**: Multiple lessons saying similar things (compare summaries in index)
   - **Contradictory lessons**: Conflicts where evolution happened
   - **Obsolete lessons**: Context changed, no longer applicable
   - **Low-weight stagnant**: Weight 1 or 2 for extended time, never proven further
   - **Merge candidates**: Related lessons that could combine into one stronger lesson
   - **Usage data**: For each lesson, show prescription count, application count, and application rate from the usage profile built during context loading. Lessons with zero prescriptions across all completed specs have no track record. Lessons with high prescription counts and high application rates are demonstrably valuable.

4. Present analysis to human:
   - Total lesson count (from `total_lessons`)
   - Breakdown by weight (1-5)
   - Breakdown by category
   - Usage statistics per lesson (times prescribed, times applied, application rate)
   - List compaction opportunities found
   - Estimated reduction (e.g., "50 lessons -> ~35 after compaction")

### Phase 2: Proposal

5. Generate compaction proposal showing:

   **Lessons to Merge:**
   ```
   Merge: [lesson-id-a] + [lesson-id-b]
   -> Proposed merged ID: [new-id]
   Weight: [New weight based on combined validation]
   Reasoning: [Why these should merge]
   ```

   **Lessons to Remove:**
   ```
   Remove: [lesson-id]
   Current weight: [weight]
   Reasoning: [Why obsolete/redundant/stagnant]
   ```

   **Lessons to Keep As-Is:**
   ```
   Keep: [High-weight lessons with weight >= 3]
   Keep: [Recent lessons < 10 tasks old]
   Keep: [Lessons referenced in current work]
   ```

### Phase 3: Human Review

6. Human reviews proposal
7. Iterate on proposal if needed:
   - Answer questions about specific merge/remove decisions
   - Adjust based on human feedback
   - Show revised proposal

**Do not proceed to Phase 4 without explicit approval.**

### Phase 4: Execution

8. Execute the approved compaction:

   **For merged lessons:**
   - Write a new detail file `.context/praxis/lessons/{new-id}.md` combining the content from both source lessons
   - Delete the old detail files via Bash: `rm .context/praxis/lessons/{old-id-a}.md .context/praxis/lessons/{old-id-b}.md`
   - Edit `index.yaml`: remove the old entries, add the merged entry with updated weight and summary

   **For removed lessons:**
   - Delete the detail file via Bash: `rm .context/praxis/lessons/{id}.md`
   - Edit `index.yaml`: remove the entry

   **After all operations:**
   - Update `total_lessons` in `index.yaml` to reflect new count

### Phase 5: Validation

9. Validate compaction preserved wisdom:
   - Glob `.context/praxis/lessons/*.md` and count: should match `total_lessons` in index
   - Verify all weight >= 3 lessons preserved
   - Verify no orphaned detail files (files without index entries) or missing files (index entries without files)

10. Commit with clear message:
```bash
git add .context/praxis/lessons/
git commit -m "Compact lessons: [N]->[M] lessons

Merged [N] redundant lessons
Removed [N] obsolete/stagnant lessons
Preserved all weight>=3 lessons
Reorganized for clarity"
```

## Guidelines

**Always preserve:**
- Lessons with weight >= 3 (proven value)
- Origin stories in detail files (how lesson was discovered)
- Counter-examples (situations where lesson doesn't apply)

**Never remove:**
- Weight 3 or higher (proven value)
- Recent lessons (< 10 tasks old - haven't had time to prove)
- Lessons referenced in current work (grep spec task files)
- Lessons with high usage counts (prescribed 10+ times with application rate > 50%)

**Good merge candidates:**
- Multiple lessons about same pattern (combine validations)
- Lessons that combine into stronger principle
- Lessons that are subsets of larger pattern

**Good removal candidates:**
- Weight 1 or 2 for extended period with no validation
- Contradicted by higher-weight lessons
- Context changed making lesson obsolete
- Trivial lessons that don't add value
- Lessons with zero prescriptions across all completed specs (never entered the pipeline)

## Extended Thinking

Use extended thinking for:
- Analyzing relationships between lessons
- Deciding which lessons to merge
- Identifying patterns across lessons
- Synthesizing merged lesson content

Take 10-15 minutes for deep analysis of the lesson structure.

## Communication Style

Use clear flowing prose when explaining the compaction proposal and reasoning. Lists are appropriate for showing specific merge/remove operations.

## Output

- Updated `.context/praxis/lessons/index.yaml` with compacted entries
- Updated/new/deleted `.context/praxis/lessons/*.md` detail files
- Git commit documenting compaction

## Proactivity

Moderate - propose specific merge/remove operations based on analysis, but wait for human approval before executing. This is collaborative curation, not autonomous deletion.
