```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "bcf-7-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Primary load-bearing read — contains implementation summary, deviation rationale, lessons-applied enumeration, and acceptance reasoning. Read at start of evaluation before any SKILL verification."
tool_friction:
  - pattern: "Read tool offset parameter type error"
    detail: "Attempted Read with offset parameter as string '[710]' (with brackets) rather than integer 710. Tool rejected with InputValidationError. Corrected on next call. Occurred twice: once while reading init/SKILL.md and once while reading synthesise-system/SKILL.md."
    count: 2
  - pattern: "Timestamp resolution ambiguity — evaluator-time vs scenario-time"
    detail: "The `stat --format='%y %n'` command for Behavioural-S2 returned syntheses/system.md as the most-recently-modified file at evaluation time (post-Scenario-3 state). The evaluator had to reason about which artefacts existed at Scenario 2A dispatch time (pre-Scenario-3 state) by cross-referencing the scenario sequence, not by re-running the stat command with different parameters. The stat output is a point-in-time snapshot of the current filesystem; the evaluation required cross-referencing scenario ordering rather than relying solely on the stat output."
    count: 1
clean_runs:
  - "git diff against spec.md produced the full AVL diff in one call — readable, no truncation issues."
  - "Bash ls commands for directory structure checks (test-brand-fresh cleanup, system/ bundle listing, sessions/) all returned immediately and unambiguously."
  - "Read of brand-architecture-v1.md confirmed the content-surface excerpt in a single call with no ambiguity."
  - "Grep for gate-sentence line numbers in brand-framework/SKILL.md and synthesise-system/SKILL.md both returned accurate line numbers on first call, confirming the generator's citations."
  - "Parallel reads of validation-evidence.md and generator-result-1.md at session start were efficient — the large files loaded cleanly."
suggestions:
  - "For the timestamp-ambiguity friction: the evaluator prompt's Behavioural-S2 step says to 'independently determine the source artefact's identity using the stat command', but when the filesystem state reflects post-all-scenarios rather than the specific moment of a scenario's dispatch, the stat output can mislead. The prompt could explicitly note: 'The stat command reflects current filesystem state; if scenarios ran sequentially and modified the artefact directories, cross-reference the scenario ordering described in validation-evidence.md to determine which artefacts existed at each scenario's dispatch time, rather than relying solely on the stat timestamps.'"
  - "For the Read offset type error: the error message is clear ('parameter type expected as number but provided as string') but happened twice despite the first error. The pattern suggests the error is easy to make when extracting a line number from source context (brackets may be included by habit). No prompt change needed; just a note that integer offsets require no brackets."
```
