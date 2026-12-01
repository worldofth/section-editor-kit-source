Add lesson tracking to progress session templates. Two files need updating: the session `.md` template (all three variants) and the progress index template.

### Files to modify

`.claude/templates/session.md` — Add a `### Lessons Applied` section to all three session templates:

**Standard template** (insert after the `### Learnings` section, around line 40, before `### Next action`):
```markdown
### Lessons Applied
`lesson-id` — How this lesson influenced the implementation, or "Not applicable" if the
lesson wasn't relevant to the actual changes made.
```

**Deviation template** (insert after the `### Validations` section, around line 96, before `### Next action`):
```markdown
### Lessons Applied
`lesson-id` — How this lesson influenced the implementation. Note if deviation was related
to a prescribed lesson being inapplicable or requiring a different approach.
```

**Retry template** (insert after the `[Rest follows standard or deviation template]` note, around line 125):
```markdown
### Lessons Applied
`lesson-id` — How this lesson influenced the retry approach, or whether the retry changed
how the lesson was applied compared to previous attempts.
```

`.claude/templates/progress-index.yaml` — Currently minimal (just `sessions: []`). Add a commented example entry showing the `lessons_applied` field:
```yaml
# Example session entry:
#   - number: 1
#     timestamp: 2026-01-01T00:00:00Z
#     task_id: feature-1-1
#     task_title: "Task title"
#     status: passed
#     type: standard
#     file: session-001.md
#     lessons_applied: [lesson-id-1]
```

### Patterns to follow

Follow the existing section pattern in session.md — each section uses a `###` heading with descriptive content underneath. The `### Learnings` section on line 36 of the standard template is the closest structural parallel.

### Testing considerations

Read both modified files. Confirm `### Lessons Applied` appears in all three template variants. Confirm the progress-index template shows the `lessons_applied` field in its example entry.
