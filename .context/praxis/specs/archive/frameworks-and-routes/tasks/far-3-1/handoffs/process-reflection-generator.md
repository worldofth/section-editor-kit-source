```yaml
agent_step: generator
tool_friction:
  - pattern: "Frontmatter read via shell head rather than dedicated Read tool"
    detail: "Read 13 SKILL.md frontmatter blocks in a single Bash call using a for-loop with head -20. This worked first time and is efficient, but means the output is one concatenated stream rather than per-file tool results. No retry needed."
    count: 1
clean_runs:
  - "Read tool calls for prompt.md, route-inventory.md, lessons/index.yaml, progress/index.yaml all resolved on first attempt with no errors."
  - "spec.md and project-plan.md reads both succeeded first attempt — no path-guessing required."
  - "skills-reference.md read resolved on first attempt at the docs/ path."
  - "Write tool call for routes.md succeeded first attempt — file did not pre-exist."
  - "Bash rg verification (group headings, route count, .claude/ path check) all returned expected output on first attempt."
suggestions:
  - "For tasks that require reading many SKILL.md frontmatter blocks, the prompt could note that a single Bash for-loop with head is an efficient pattern — avoids 13 sequential Read tool calls. This is implicitly obvious but making it explicit would reduce hesitation about which approach to use."
```
