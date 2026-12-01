```yaml
agent_step: generator
tool_friction:
  - pattern: "Reading ComponentCard.tsx with partial offset"
    detail: "The prompt referenced lines 56 and 160-185 of ComponentCard for delete confirmation UI patterns. Needed to use offset parameter to read the relevant section — one extra Read call vs. reading the full file from line 1."
    count: 1
clean_runs:
  - "All Edit calls on the three component files succeeded first time — each file was Read before editing and old_string targets were unique."
  - "useEffect reinitialisation approach for selectedHandles was straightforward — open prop dependency with eslint-disable comment matches the intentional design (don't track initialSelection as a dep, only react to open changes)."
  - "Test additions appended cleanly to the end of the existing describe block using a new top-level describe — no conflicts with existing test structure."
suggestions:
  - "The ComponentCard.tsx reference in the prompt (lines 56, 160-185) is only for UI pattern inspiration, not for direct copying. The prompt could note 'read for pattern reference only, no code will be reused from it' to avoid agents spending a Read call on it."

# Iteration 3 additions
iteration_3_friction:
  - pattern: "ESLint 'unused directive' warnings masking needed suppressions"
    detail: >
      When eslint-disable comments are present in usePreview.ts, ESLint reports them as
      'Unused eslint-disable directive' warnings. Removing them causes actual errors
      (exit code 1). The warning is a false negative — the directives ARE needed but
      ESLint's reporting is misleading. Required an explicit remove-then-restore test to confirm.
    count: 2
iteration_3_suggestions:
  - >
    Add a note to evaluator/generator prompts: 'If ESLint reports an eslint-disable comment
    as an unused directive warning, verify by removing it and re-running lint. If removing
    causes an error, the comment is required despite the warning.'
```
