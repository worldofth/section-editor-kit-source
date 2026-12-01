Update the documentation-agent to receive lesson application data from work-next and record it in both the progress session `.md` file and the progress index entry.

### Files to modify

`.claude/agents/documentation-agent.md`

**"What You Receive from work-next" section** (lines 12-21) — Add after "The current `last_session` number from the progress index" (line 21):

```
- The coding agent's lesson application report (which prescribed lessons were applied and how)
- The task's prescribed lessons list (from the `lessons` field in the task index)
```

**Step 2 — session .md writing** (line 29) — After the existing instruction about using the session template, add:

```
When the coding agent's output includes a "Lessons Applied" section, include it in the session `.md` file using the `### Lessons Applied` template section. For each prescribed lesson, record whether it was applied and the coding agent's description of how it influenced implementation. If no lessons were prescribed for the task (empty or absent `lessons` field), omit this section.
```

**Step 3 — progress index update** (lines 31-46) — After the existing session entry fields (number, timestamp, task_id, task_title, status, type, file), add:

```yaml
    lessons_applied: [lesson-id-1, lesson-id-2]  # lesson IDs the coding agent reported applying
```

Add instruction: "Include `lessons_applied` in the session entry with a list of lesson IDs that the coding agent reported as genuinely applied (not those reported as 'not applicable'). If no lessons were applied or no lessons were prescribed, omit this field."

### Patterns to follow

The two-step pattern (write `.md` then update index) is already established — see `.claude/agents/documentation-agent.md:25-46`. The `lessons_applied` field on the index entry follows the same lightweight-queryable-metadata approach as `type` and `status`. The session `.md` content follows the template structure from `.claude/templates/session.md` (updated in rfl-1-2).

### Testing considerations

Read the modified file. Confirm work-next provides lesson data in the "What You Receive" section. Confirm Step 2 includes the Lessons Applied section in session .md when lesson data is present. Confirm Step 3 adds `lessons_applied` to the YAML index entry. Confirm the agent omits lesson sections when no lessons are prescribed.
