```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Frontmatter terminology mismatch"
    detail: "The evaluator prompt uses the term 'frontmatter shape' (checks 9 and 10) but the lesson files use bold-header prose sections, not YAML frontmatter. Had to read the template file (lesson-detail.md) and a sibling lesson to confirm 'frontmatter shape' means the set of bold sections, not a YAML header block. This took one extra Read call."
    count: 1
clean_runs:
  - "git status ran cleanly and the scope-containment check was immediate — all files visible in one output"
  - "git diff --stat provided a concise overview of all 7 modified tracked files with line counts"
  - "rg count of lessons array entries matched total_lessons instantly with one Bash call"
  - "All template checks found on first Grep call — T2 and T4 both matched first try"
  - "Reading all lesson files and template files in parallel (batched Read calls) required no retries"
suggestions:
  - "For check 9 and 10 in the structural verification section, replace 'frontmatter shape' with 'section shape' or 'bold-header field set' — these lesson files use bold-section prose format, not YAML frontmatter, and the mismatch in terminology requires a discovery step (reading the template and a sibling file) that could be eliminated by accurate naming in the evaluator prompt."
```
