```yaml
agent_step: generator
tool_friction:
  - pattern: "Fixture-isolation step required no action — absent discovery tree"
    detail: "The audit-procedure.md Step 2 called for moving .context/discovery/ to /tmp, performing a static trace, and restoring. But .context/discovery/ was absent on disk. The step reduced to a static read of init's SKILL.md against the already-empty context; no mv/restore cycle was needed. The procedure text anticipates a populated tree; an absent tree is a valid but unaddressed case, requiring the auditor to reason about whether the lesson's requirement is satisfied (it is — no fixture to isolate means no fixture risk)."
    count: 1
  - pattern: "Trigger-phrase drift investigation reversed on closer reading"
    detail: "The initial audit pass flagged apparent ordering differences in discovery-audience's trigger phrases between SKILL.md frontmatter and routes.md entry as a medium finding. On re-reading both files verbatim, the sets were identical; only the ordering differed, which is semantically irrelevant. Similarly, a potential discovery-identity drift was flagged and then reversed. Two medium findings were raised and then withdrawn within the same pass, adding noise to the findings section."
    count: 2
clean_runs:
  - "All nine SKILL.md file existence checks passed on first ls batch — no missing files."
  - "H2 count verification for all nine routes ran cleanly via single grep commands per skill group."
  - "routes.md Status paragraph edit (Step 6) applied first time with Edit tool — no retry needed."
  - "All context files were read in parallel batches; no read failed or required a retry."
  - "Git status checks at Step 0 and Step 7 ran cleanly and confirmed expected state."
suggestions:
  - "The audit-procedure.md Step 2 should document the absent-tree case explicitly: if .context/discovery/ is already absent, the fixture-isolation cycle is a no-op and the step reduces to confirming the absence and noting it in the deliverable. The current text only describes the populated-tree case, leaving the auditor to reason from first principles."
  - "For the trigger-phrase drift check, the audit procedure could require the auditor to extract trigger-phrase lists from SKILL.md frontmatter and routes.md entries into an explicit side-by-side comparison table before declaring a finding, rather than relying on prose reading. This would prevent false positives from ordering differences being initially mis-read as content differences."
```
