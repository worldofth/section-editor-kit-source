```yaml
agent_step: generator
predecessor_reads:
  - task_id: "2026-06-11-1/project-aware/lessons-compliance"
    handoff: ".context/praxis/audit/2026-06-11-1/areas/project-aware/handoffs/finder-lessons-compliance.md"
    notes: "Prior audit's finder handoff was load-bearing — confirmed both subprocess violations were still present and provided the detailed evidence baseline, avoiding re-derivation of counter-example reasoning for global-setup.ts and scripts/ files."
tool_friction:
  - pattern: "Bash glob patterns for rg pre-filters"
    detail: "The catalogue entry pre-filter for barrel-files uses shell glob expansion (`src/**/index.ts`), which works in rg positional form but the `--include=` flag is not valid for rg (it uses -g). The dispatch note covers this, but the pre-filter command in the catalogue entry uses `src/**/index.ts src/**/index.tsx` as positional arguments which rg handles correctly — no friction in practice."
    count: 1
  - pattern: "LSP server cold-start latency on first operation"
    detail: "LSP ToolSearch loaded cleanly and the tool definition was available. However, LSP was not ultimately needed for the two confirmed violations (both are rg-detectable subprocess patterns) and the clean lessons were all assessable via rg + direct reads. LSP would have been used for symbol reference checks on the yoast/index.ts barrel question if the violation threshold was closer."
    count: 0
clean_runs:
  - "All rg pre-filters executed first-try with correct -F literal-match flags and -g glob filtering."
  - "Prior audit handoff read resolved all counter-example disambiguation (global-setup.ts, scripts/) without a discovery loop."
  - "Direct file reads for AddressField, LocationField, ComponentSelectorModal, wp-component-editor-pro.php, and global-setup.ts all succeeded on first attempt with accurate line targeting using the prior audit's line citations as a starting offset."
  - "LSP tool schema loaded via ToolSearch on first attempt."
  - "Deliverable directory existed (created by the recon agent); no mkdir needed."
suggestions:
  - "The lessons-compliance catalogue entry's pre-filter for barrel-files would benefit from explicit rg syntax: `rg -g '*.ts' -g '*.tsx' -F 'from ' src/` (piped or combined) rather than the shell-glob positional form, to match the rg-not-grep convention documented in CLAUDE.md."
  - "The dispatch prompt could note that the prior audit's finder handoff is load-bearing for the change-delta context (zero source changes since 2026-06-11-1), allowing the finder to carry forward prior evidence with explicit citation rather than re-deriving it from scratch."
```
