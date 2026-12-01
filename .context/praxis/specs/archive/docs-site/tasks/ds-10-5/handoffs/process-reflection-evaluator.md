agent_step: evaluator
predecessor_reads:
  - task_id: ds-10-5
    handoff: handoffs/generator-result-1.md
    notes: load-bearing for the disposition table, per-shot capture evidence, and the
      fixed-candidate-set enumeration cross-checked against the live manifest
tool_friction:
  - pattern: "ls -l column parsing broke on stat output"
    detail: "First attempt piped `ls -l *.png` through awk expecting a fixed column index for
      file size, but ls's date-field width varies and shifted the size column; every row
      printed 'Sep' instead of a byte count. Switched to `stat -c '%s %n'` which gives a
      stable two-field format."
    count: 1
clean_runs:
  - "rg -n 'selector: full' against the manifest gave a clean, directly-verifiable count (6)
    matching the disposition table's keep-full list on the first try."
  - "A small standalone Python script (parse manifest consumedBy blocks + grep all .mdx for
    screenshot embeds + diff) produced an independent two-way reconciliation in one shot,
    with no re-runs needed."
  - "docs-build ran clean on the first invocation with node_modules already present from a
    prior task's install."
suggestions: []
