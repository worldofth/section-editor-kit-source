```yaml
agent_step: generator
tool_friction:
  - pattern: "Strict-mode violation when using agent-browser find role button click with partial name matches"
    detail: "agent-browser find role button click --name 'Add sections' failed because two elements matched — the accordion item and the actual button. Required falling back to snapshot -i -C to get a ref, then clicking by @ref directly."
    count: 2

  - pattern: "Context-window compaction mid-audit requiring session restart"
    detail: "The audit ran across two sessions due to context exhaustion after ~11 field types were inspected. The second session had to reconstruct which field types had been audited from the compaction summary. No data was lost but re-navigation overhead added ~3 minutes. The browser session had to be re-opened and the create page re-navigated."
    count: 1

  - pattern: "grep -E alias conflict in bash commands"
    detail: "Used grep -E in bash commands which failed because the project aliases grep to rp in zsh. CLAUDE.md warns about this but early bash commands in the session still triggered the error before switching to rg consistently."
    count: 3

  - pattern: "agent-browser snapshot refs invalidating after page scroll"
    detail: "After agent-browser scroll down, the snapshot refs from the previous snapshot were stale. Had to re-snapshot after each scroll to get fresh refs. This was expected per the agent-browser docs but required remembering to re-snapshot every time rather than using cached refs."
    count: 8

clean_runs:
  - "Strategy A (create flow) worked cleanly throughout — navigating to the create URL and using Add Component → select type produced the config-edit form every time without errors"
  - "agent-browser snapshot -i -C reliably captured all interactive elements in the picker modal without needing to scroll the modal"
  - "Git diff verification at end confirmed zero source-file mutations — the no-fix discipline held throughout"
  - "Reading YAML files in batch with for-loop bash commands was efficient for understanding which type-specific fields to expect"
  - "agent-browser find role button click --name 'Add Component' worked consistently when only one element had that exact accessible name"

suggestions:
  - "For the strict-mode violation pattern: audit-procedure.md should note that when using agent-browser find role button, take a snapshot -i -C first and click by @ref — the find text command is prone to strict-mode failures in the WCE UI where buttons appear in both accordion headers and action areas"
  - "For the compaction pattern: future long audit tasks (>30 field types) should be split into two sub-tasks or the procedure should recommend checkpointing intermediate results to a scratch file after every 10 types to survive context resets"
  - "For the grep/rg pattern: the CLAUDE.md warning is present but easy to miss. Consider adding a pre-flight check step to audit-procedure.md that explicitly reminds the agent to use rg, not grep, before running any bash commands"
```
