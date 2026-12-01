Update the create-plan skill to suggest relevant lessons per phase during planning. The planner already loads all lesson detail files at startup (line 14), so it has the context needed to make useful suggestions.

### Files to modify

`.claude/skills/create-plan/SKILL.md`

**New process step** — Add after step 4 ("Discover existing diagrams", line 31) and before step 5 ("Collaborative planning"). The new step is:

```
5. **Suggest lessons per phase** — Review the lessons loaded at startup (`.claude/lessons/index.yaml` and detail files). For each phase, identify lessons whose full detail would genuinely help the coding agent avoid a known mistake. Not every phase needs lessons — only prescribe where there's a specific risk pattern that matches a lesson's "when it applies" section. Include a "Lesson Suggestions" section in the plan output noting which lesson IDs apply to which phases, with brief rationale.
```

Renumber subsequent steps: current 5→6, 6→7, 7→8, 8→9, 9→10, 10→11.

**NO_PRIOR_KNOWLEDGE_TEST update** — Add a new checkbox to the checklist (lines 80-106), after the "Edge cases listed" checkbox:

```
□ Lesson suggestions target genuine risk patterns
  Bad: "All lessons suggested for all phases"
  Good: "refactors-replace suggested for Phase 2 (migration from old config to new)"
```

### Patterns to follow

The new step mirrors step 4 (diagram discovery) structurally: both involve reviewing loaded context, identifying relevance per phase, and noting suggestions in the plan output for create-tasks to consume. The "Diagram Impact" section in plan output is the pattern for the "Lesson Suggestions" section.

### Testing considerations

Read the modified file. Confirm the new step exists in the correct position (after diagram discovery, before collaborative planning). Confirm subsequent steps are renumbered. Confirm the NO_PRIOR_KNOWLEDGE_TEST has the new checkbox.
