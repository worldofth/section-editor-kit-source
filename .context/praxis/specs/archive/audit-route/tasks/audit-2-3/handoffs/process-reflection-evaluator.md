```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Evaluator-prompt grep patterns don't match live file's backtick-wrapped H3 format"
    detail: "Phase S step 6 specifies `rg -c '^### generator/audit-'` with expected count 6. The live composition-diagram.md uses backtick-wrapped H3 paths (e.g., `### \`generator/audit-recon.md\``). The bare pattern returns 0; backtick-aware pattern `'^### .generator/audit-'` returns 8 (6 new + 2 pre-existing). Required recognizing the convention mismatch, using the adjusted pattern, and cross-referencing the generator's deviation note to confirm this was a known artefact. Added one analytical step to the structural verification phase."
    count: 1
  - pattern: "Three-section spine grep returns hits from prose, not from actual headings"
    detail: "Phase P prescribes `rg -F '## Section 1: Code Findings'` and expects ≥1 hit. The generator placed these phrases as backtick-inline strings in a prose sentence (line 46) rather than as actual H2 headings, specifically to keep the H2 count at 8. The grep returned hits but from a different structural position than expected (prose vs heading). Required reading audit-overview.md in full to confirm the approach was intentional and correct, then verifying the evaluator-prompt criterion was satisfied (≥1 hit, which it is). One additional Read call."
    count: 1
clean_runs:
  - "All four files existed at their expected paths — `ls` verification succeeded on first attempt."
  - "All H2-count and H2-order checks ran cleanly — `rg -c '^## '` and `rg -n '^## '` resolved immediately."
  - "Decision-count checks for both review templates returned expected values on first attempt."
  - "All five parity-phrase greps (`inherits from`, `MUST NOT fix`, `process-reflection-generator.md`, three-section spine) returned ≥1 hit on first attempt."
  - "Git status and diff checks confirmed clean scope (no source files touched) on first attempt."
  - "Line count verification via `wc -l` for all four templates confirmed generator's stated counts exactly."
  - "Full composition-diagram diff was readable in a single Bash call (198 lines) — no offset navigation needed for the diff itself."
suggestions:
  - "Phase S step 6's grep patterns should account for the backtick-wrapped H3 convention established in composition-diagram.md. The pattern `'^### generator/audit-'` should be `'^### .generator/audit-'` (or documented with a note that the count includes 2 pre-existing audit-* entries). This mismatch has now appeared in both the generator's prompt and the evaluator's prompt — worth fixing in both."
  - "Phase P's three-section spine check could note that the expected hit location is `## Output Format`'s prose (not a standalone heading) and that backtick-inline is the correct resolution when the template must both quote the headings verbatim and stay within the 8-H2 schema. The current prompt says 'likely in the template's `## Output Format` section as the deliverable's prescribed shape' which is accurate, but adding 'may appear as backtick-inline strings rather than standalone headings' would prevent evaluators from treating the hit location as a failure."
```
