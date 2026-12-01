```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Per-file re-verify grep surfaced a missed reference on the same line"
    detail: "work-next/SKILL.md line 281 contained two separate backtick-anchored `/work-next` references — 'The only stoppers in `/work-next`' and 'the user invokes `/work-next` precisely' — on the same long line. The first Edit substitution used a sufficiently unique string to target only the first occurrence. The per-file re-verify grep after the first edit returned a hit, revealing the second occurrence. A second Edit call fixed it. The task-creation snapshot listed only two lines for work-next (281 and 304) without noting the two distinct occurrences on line 281."
    count: 1
clean_runs:
  - "All five parallel file reads (four SKILL.md files + lessons/index.yaml) completed first try"
  - "Each Edit call was preceded by a Read, so no Edit-without-Read failures occurred"
  - "The full sweep verification grep and all three lesson authoring verification greps ran cleanly on first attempt"
  - "Lesson file Write succeeded first attempt; no path or directory issues"
suggestions:
  - "The sweep-targets snapshot could note when multiple bare references appear on the same line (e.g., 'work-next/SKILL.md:281 — two `/work-next` occurrences'). A count-per-line annotation would prevent the per-file re-verify surprise and make the expected 8 vs actual 9 discrepancy predictable before execution rather than discovered mid-sweep."
```
