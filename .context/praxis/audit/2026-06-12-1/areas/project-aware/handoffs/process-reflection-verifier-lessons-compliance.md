```yaml
agent_step: verifier
predecessor_reads:
  - task_id: "audit-2026-06-12-1-finder-lessons-compliance"
    handoff: "areas/project-aware/handoffs/finder-lessons-compliance.md"
    notes: "Primary input — read in full before examining any source file per verifier template Step 1"
tool_friction:
  - pattern: "rg count semantics required disambiguation"
    detail: >
      The finder's pre-filter command (`rg -c 'execSync'`) counts all lines matching the pattern,
      including comment lines and import lines. The finder described "11 execSync call sites" and
      "40 call sites" but the rg-c counts include non-call-site lines. Had to run `rg -F 'execSync('`
      (with the opening paren as a literal substring) to obtain the actual call-site counts (6 and 33
      respectively). Required an additional disambiguation pass before writing verifier_notes.
    count: 2
clean_runs:
  - "Template reads (audit-verifier.md and audit.md) succeeded first attempt with no path discovery needed"
  - "Finder handoff and category file read in parallel first pass — no retries needed"
  - "Pre-filter re-runs (rg -c and rg -F) reproduced finder counts exactly on first attempt"
  - "Lesson detail file (subprocess-injection-via-args-array.md) read at correct path first attempt"
  - "Cited source lines in both spec files verified against live file on first Read attempt"
suggestions:
  - >
    finder prompt fragment for `subprocess-injection-via-args-array` could specify that "call sites"
    means executable call-expression lines only, not all pattern matches from rg-c. Suggest adding a
    note: "when reporting rg-c counts, qualify as 'rg-c matches (includes comments and imports)' if
    the count will appear in the `what` field as 'N call sites'." This would prevent the count
    precision discrepancy that the verifier had to resolve.
```
