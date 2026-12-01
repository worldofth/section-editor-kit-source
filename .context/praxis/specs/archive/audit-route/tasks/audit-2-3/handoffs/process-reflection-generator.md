```yaml
agent_step: generator
tool_friction:
  - pattern: "audit-overview.md H2 count exceeded 8 due to section headings in code block"
    detail: "First draft of audit-overview.md used actual H2 headings (## Section 1: Code Findings, etc.) as instructional subsections within ## Output Format. rg -c '^## ' returned 12, not 8. Required full file rewrite to move section headings into inline backtick strings within the ## Output Format prose, which reduced the H2 count to 8 while preserving the byte-identical wording for cross-source parity."
    count: 1
  - pattern: "Read tool required offset+limit navigation for large files"
    detail: "composition-diagram.md is large enough to require offset-based reads (32598 tokens) rather than full-file reads. Required multiple targeted reads to locate section boundaries and verify insertion anchors. No failures but added multiple read calls to the session."
    count: 4
clean_runs:
  - "All four Write calls for new files succeeded on first attempt — no file-already-exists conflicts."
  - "Both Edit calls on composition-diagram.md succeeded on first attempt — old_string anchors resolved uniquely."
  - "Pre-publish grep verification commands all ran cleanly without retries."
  - "Predecessor handoff reads (audit-2-1 and audit-2-2 generator-result-1.md) resolved on first attempt at correct paths."
suggestions:
  - "The pre-publish verification commands in the prompt use bare grep patterns ('^### generator/audit-') that don't match the live file's backtick-wrapped H3 format. The prompt should specify the pattern that accounts for backtick wrapping, e.g., '^### .generator/audit-' or describe the expected count including pre-existing audit- entries."
  - "The audit-overview.md Output Format section is structurally constrained: the three-section spine headings must appear in the template (for cross-source parity) but must not be actual H2 headings (to preserve the 8-H2 schema count). The prompt could note this tension explicitly and specify the recommended approach (inline backtick strings rather than actual headings in the deliverable format description)."
```
