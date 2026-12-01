Update work-next to pass lesson data to the documentation agent and include `lessons_applied` in parallel progress index entries. This addresses review findings H1 and H2 from the Phase 3 review.

### Files to modify

`.claude/skills/work-next/SKILL.md`

**Change 1 — Step 5 (sequential documentation agent handoff), line 220**: After "The current `last_session` number from `progress/index.yaml` so the agent knows the next session number", add two new bullets:

```
- The coding agent's lesson application report (the "Lessons Applied" section from the coding agent's return summary, describing which prescribed lessons were applied and how)
- The task's prescribed lessons list (the `lessons` field from the task's entry in `tasks/index.yaml`)
```

**Change 2 — Step 8 (parallel documentation round), line 441**: After the pre-assigned session number bullet, add two new bullets (same content as Change 1):

```
- The coding agent's lesson application report (the "Lessons Applied" section from the coding agent's return summary, describing which prescribed lessons were applied and how)
- The task's prescribed lessons list (the `lessons` field from the task's entry in `tasks/index.yaml`)
```

**Change 3 — Step 12 (parallel progress index update), line 563**: Change the field list from:

```
1. Append a session entry with the pre-assigned session number, task_id, task_title, status, type, and file
```

to:

```
1. Append a session entry with the pre-assigned session number, task_id, task_title, status, type, file, and lessons_applied
```

### Patterns to follow

The documentation agent already expects these fields (added in rfl-3-2). The work-next brief-building section already loads the task's full index entry (which includes the `lessons` field) and the coding agent's return summary (which includes the "Lessons Applied" section). This task is about threading that data through to the documentation agent prompt.

### Testing considerations

Read the modified file. Confirm Step 5 passes lesson data to the documentation agent. Confirm Step 8 passes the same lesson data in parallel mode. Confirm Step 12 includes `lessons_applied` in the field list for parallel progress index entries.
