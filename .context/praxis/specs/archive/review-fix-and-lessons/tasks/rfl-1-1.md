Add the `lessons` field to the task data model in three places that must stay in sync: the template, the skill's task structure definition, and the skill's YAML example.

### Files to modify

`.claude/templates/tasks-index.yaml:32` — Add `lessons: []` after the `diagrams: []` line (line 32). This is the template used by create-tasks when generating new task indexes.

`.claude/skills/create-tasks/SKILL.md:65-66` — In the Task Structure section, add a new field definition after `diagrams`:
```
- `lessons`: array of lesson IDs from `.claude/lessons/index.yaml` that are relevant to this task (empty for tasks with no relevant lessons)
```

`.claude/skills/create-tasks/SKILL.md:104` — In the Task Index Structure YAML example, add `lessons: []` after `diagrams: []` in both example task entries (the one at ~line 104 and the one at ~line 116).

`.claude/skills/create-tasks/SKILL.md:34` — In the Process section, add a new step 6 after step 5 ("Assign diagram paths"). The new step assigns lesson IDs from the plan's lesson suggestions to individual tasks via the `lessons` field. Not every task gets lessons — only where the plan identified a genuine risk that a specific lesson could prevent. Renumber subsequent steps (current 6→7, 7→8, 8→9, 9→10).

### Patterns to follow

Follow the `diagrams` field pattern exactly — it was added the same way (template + skill definition + YAML example + process step). The `diagrams` field on `.claude/templates/tasks-index.yaml:32` and `.claude/skills/create-tasks/SKILL.md:65` shows the pattern.

### Testing considerations

Read all three modified files after changes. Confirm the `lessons` field appears in the task structure definition, the template YAML, and the example YAML. Confirm the new Process step exists and subsequent steps are correctly renumbered.
