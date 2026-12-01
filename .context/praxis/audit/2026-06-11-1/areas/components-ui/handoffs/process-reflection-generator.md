```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "rg regex parse error on .then() pattern"
    detail: "First attempt used 'rg -n \".then(\" src/components/ui/' — rg rejected the unclosed group in the unescaped parenthesis. Retried with 'rg -n \"\\.then\\(\"' which succeeded (returned no output)."
    count: 1
clean_runs:
  - "All other rg commands ran first-time without error (try/catch scan, await scan, naming-convention scan, @/lib import scans, export-style scans, quote-style scans)."
  - "Read tool worked first-time on all files read; no retry needed."
  - "Directory creation via mkdir -p succeeded on first attempt."
suggestions:
  - "The pre-filter command in inconsistent-patterns.md uses '.then(' with unescaped parens in the example. The catalogue entry should escape the parenthesis as '\\.then\\(' to avoid rg regex-parse failures when agents copy the command verbatim."
```
