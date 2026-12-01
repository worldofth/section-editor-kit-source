Update the create-tasks skill to assign lesson IDs from the plan's lesson suggestions to individual tasks. The skill already loads all lesson detail files at context loading (line 15).

### Files to modify

`.claude/skills/create-tasks/SKILL.md`

**New process step** — Add after step 5 ("Assign diagram paths", line 34). The step added in rfl-1-1 (originally step 6, now after renumbering from that task) should be in the correct position. If rfl-1-1 already added a lesson assignment step to the Process section, verify it reads:

```
6. **Assign lesson IDs** from the plan's "Lesson Suggestions" section. For each task that the plan identifies as benefiting from specific lesson context, set the `lessons` array to the list of lesson IDs (e.g., `[refactors-replace, barrel-files]`). Not every task gets lessons — only where the plan identified a genuine risk that a specific lesson could prevent a known mistake. Tasks with no lesson suggestions get an empty array.
```

If rfl-1-1 added this step, verify it's correct and complete. If not, add it now.

### Patterns to follow

Follows the diagram assignment pattern exactly — `.claude/skills/create-tasks/SKILL.md:34` shows how step 5 assigns diagram paths from the plan. Lessons follow the same structure: plan documents which lessons apply per phase, create-tasks assigns them to specific tasks.

### Testing considerations

Read the modified file. Confirm the lesson assignment step exists in the Process section, positioned after diagram assignment. Confirm it references the plan's "Lesson Suggestions" section.
