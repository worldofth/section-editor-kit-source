```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ftc-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for column count (11), ❌-cell category counts (11/1/3/40), and the authoritative column names used in Step 10 prose. The handoff's Acceptance Reasoning section (b) was the definitive source for the 11 column names verbatim."
tool_friction:
  - pattern: "commands.json validation block missing generate:schema / check:schema"
    detail: "The cross-source parity table cited .context/praxis/config/commands.json 'validation' block as the canonical source for npm run generate:schema and npm run check:schema. Runtime read of commands.json found those keys absent from the validation block — only lint-config-field-types, type-check, lint, test, build, php-test, build:free, build:premium appear. Had to fall back to package.json (lines 15–18) as the canonical source. Recorded as a Layer 2 live-files-win deviation."
    count: 1
  - pattern: "is_plugin_active location discrepancy — in helper method, not loadFieldTypes() directly"
    detail: "The prompt's parity table cited 'AdminPages.php loadFieldTypes()' as the canonical location for is_plugin_active. The grep returned hits in isPremiumPluginActive() (line 562) and one nearby block (line 399). The exact verbatim call string resolved correctly; only the location reference in the prompt was imprecise. Recorded as a deviation."
    count: 1
clean_runs:
  - "All canonical source files read on first attempt without path errors (src/types/index.ts, FieldRenderer.tsx, feature-flags.d.ts, feature-flags.ts, AdminPages.php, package.json, commands.json, field-type-coverage.md, reconciliation-flow.md, ftc-1-1 handoff)"
  - "Both load-bearing rule rg -F checks returned 2 hits each on first attempt — confirmed as single-line sentences in both the mermaid node and the prose section"
  - "All 14 cross-source identifiers confirmed with rg -Fc ≥ 1 on first attempt after diagram was written"
  - "Predecessor artefact existence checks (ls on both field-type-coverage.md and ftc-1-1 generator-result-1.md) passed on first attempt"
  - "reconciliation-flow.md frontmatter read on first attempt confirmed the canonical field shape; diagram mirrored it without friction"
suggestions:
  - "Add generate:schema and check:schema to commands.json validation block so the parity table's citation is accurate. Current state creates a Layer 2 live-files-win deviation for any task that cites these commands from commands.json."
  - "Clarify the AdminPages.php citation in the parity table: cite 'isPremiumPluginActive() at line 562' rather than 'loadFieldTypes()' to avoid the source-location discrepancy that required a deviation note."
```
