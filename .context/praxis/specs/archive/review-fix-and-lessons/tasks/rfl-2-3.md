Update the work-next skill to read full lesson detail for tasks that have prescribed lessons, and include that detail in the coding-agent brief alongside the usual index summaries.

### Files to modify

`.claude/skills/work-next/SKILL.md`

**Step 2b modification** (lines 45-47) — Currently reads:

```
Read `.claude/lessons/index.yaml` (project-root, NOT spec-relative) to get lesson summaries. This is index-only access — do not read the individual `.claude/lessons/*.md` detail files. Include the lesson summaries in the coding-agent brief so it can apply collective wisdom during implementation.
```

Change to:

```
Read `.claude/lessons/index.yaml` (project-root, NOT spec-relative) to get lesson summaries. Include the lesson summaries in the coding-agent brief so it can apply collective wisdom during implementation.

Additionally, check the current task's `lessons` field from the task index (loaded in Step 1). If it contains lesson IDs, read the corresponding `.claude/lessons/{id}.md` detail files for those specific lessons. These provide full context (origin story, when it applies, counter-examples) that the coding agent needs to genuinely internalize and apply the lesson, not just be aware of its one-liner summary.
```

**Brief-Building modification** (lines 110-122) — After the existing brief components (task definition, task .md content, predecessor context, deviation context, retry context), add:

```
- If the task has a non-empty `lessons` field, a "Prescribed Lessons" section containing the full content of each prescribed lesson's detail file (from `.claude/lessons/{id}.md`), clearly labeled with the lesson ID. Instruct the coding agent: "These lessons are specifically prescribed for this task. Read them carefully before beginning implementation. You will need to report how each one influenced your work."
```

**Parallel brief-building modification** (lines 379-383) — The parallel coding round's per-agent prompt currently lists the task brief, working directory instruction, and validation commands. Add after the validation commands line:

```
- If the task has prescribed lessons, the full content of each lesson's detail file (same as sequential brief-building)
```

### Patterns to follow

The brief already assembles context from multiple sources: task index metadata, task .md file content, dependency progress sessions, and lesson index summaries. Prescribed lesson detail is another context category following the same inclusion pattern. See `.claude/skills/work-next/SKILL.md:110-122` for how brief components are listed.

### Testing considerations

Read the modified file. Confirm Step 2b allows reading detail files for prescribed lessons (not just index-only). Confirm Brief-Building lists prescribed lessons as a brief component. Confirm the parallel brief-building section includes the same instruction.
