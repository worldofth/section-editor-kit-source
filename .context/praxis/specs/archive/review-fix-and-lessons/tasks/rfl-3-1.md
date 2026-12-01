Update the coding-agent to internalize prescribed lessons before implementation and self-report how each lesson influenced its work.

### Files to modify

`.claude/agents/coding-agent.md`

**Receiving the Brief section** (after line 38, "Whether this is a retry attempt with error details") — Add a new bullet or paragraph noting:

```
- Whether prescribed lessons are included. When the brief contains a "Prescribed Lessons" section, read and internalize each lesson before beginning implementation. These lessons were specifically selected for this task because they address a known risk pattern relevant to the work.
```

**Return Summary section** (after line 93, the "Deviations" paragraph, and before line 95, the formatting instruction) — Add a new paragraph:

```
**Lessons Applied**: For each lesson prescribed in the task's `lessons` field, note whether you applied it and briefly describe how it influenced your implementation decisions. If a prescribed lesson wasn't relevant to the actual changes you made, say so and explain why. Be specific — "applied refactors-replace by removing the legacy path entirely instead of adding a fallback" is useful; "followed the lesson" is not.
```

### Patterns to follow

The Return Summary already has three flowing-prose topics: "What was implemented", "Files changed", and "Deviations". "Lessons Applied" follows the same pattern — a bolded heading with a description of what to include. See `.claude/agents/coding-agent.md:85-95` for the existing structure.

### Testing considerations

Read the modified file. Confirm the Receiving the Brief section mentions prescribed lessons. Confirm the Return Summary section includes "Lessons Applied" as a new reporting topic after "Deviations". Confirm the instruction asks for specific descriptions, not generic "followed the lesson" boilerplate.
