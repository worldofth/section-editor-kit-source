## Iteration 1

```yaml
agent_step: generator
tool_friction:
  - pattern: "File numbering inconsistency requiring multiple Edit passes"
    detail: >
      Initial Write used '12 of 12' labels throughout but there are actually 13
      files in the seed set (the manifest heading says '(12)' but lists 13 items).
      Discovered after Write completed, requiring 12 separate Edit calls to update
      each 'X of 12' to 'X of 13' and the intro text. A single Write with the
      correct count would have been cleaner — but the underlying cause was reading
      the manifest heading ('12') rather than counting the items manually. Re-reading
      the content after writing caught it.
    count: 12
clean_runs:
  - "All context files read in a single parallel batch (prompt.md, seed-set-manifest.md, lessons/index.yaml, progress/index.yaml) — no retry needed"
  - "Parallel read of spec.md, project-plan.md, create-spec/SKILL.md, generator-result.md, process-reflection.md — all returned first try"
  - "Write of SKILL.md succeeded first attempt — no pre-existing file to conflict with"
  - "Portability scan (rg for project-specific terms) returned only appropriate placeholder text, no remediation needed"
suggestions:
  - >
    For tasks that embed a count from a source document (e.g. 'Files to Write (N)'),
    the prompt should explicitly say 'count the items in the list rather than trusting
    the heading' — discrepancies between headings and item counts are a real failure
    mode that causes rework.
```

## Iteration 2

```yaml
agent_step: generator
tool_friction: []
clean_runs:
  - "Read all context files (prompt.md, seed-set-manifest.md, generator-result-1.md, evaluator-result-1.md) in two parallel batches — all returned first try"
  - "Read SKILL.md to locate exact lines before editing — no search needed, evaluator had provided line numbers"
  - "Both Edit calls (heading typo fix, refusal pointer fix) succeeded first attempt — old_string matches were unique and unambiguous"
  - "Write of generator-result-2.md succeeded first attempt"
suggestions: []
```
