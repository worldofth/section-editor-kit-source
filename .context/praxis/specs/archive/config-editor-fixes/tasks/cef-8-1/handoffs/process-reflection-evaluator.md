```yaml
agent_step: evaluator
tool_friction:
  - pattern: "Bash scratch-file check requiring 2>/dev/null suppression"
    detail: "The prompt instructed running `ls site/web/app/themes/sage/resources/views/blocks/audit-scratch-*.yaml 2>/dev/null`. The zsh no-match error (rather than exit code 1 with no output) surfaced as shell output `no matches found: ...` even when redirecting stderr, because zsh raises a pattern-match error before the glob runs. Had to use `; echo ---exit:$?---` to confirm the file was correctly absent."
    count: 1

  - pattern: "Category verification required reading multiple YAML files individually to build a full comparison"
    detail: "Spot-checking three rows required reading repeater.yaml, tab.yaml, and calendar.yaml one at a time. Discovering the full scope of category mismatches required a separate `rg '^category:' ... | sort` command across all 39 files to get a complete map. The two-pass approach (spot-check three, then verify all) was necessary to determine whether the category errors were isolated or systemic."
    count: 2

clean_runs:
  - "git status ran cleanly on the first call with no ambiguity — only task-folder files appeared as modified/untracked, making Phase 1 a one-pass check."
  - "All four targeted `git diff <directory>` commands produced empty output on first attempt without path errors."
  - "`ls site/web/app/themes/sage/resources/views/blocks/*.yaml` returned the expected 9 fixtures immediately — no extra files, confirming scope containment in one call."
  - "Reading the deliverable `cef-8-authoring-audit.md` as a single Read call gave the full document, sufficient to complete both Phase 2 and Phase 3 without re-reading."
  - "`rg '^category:' site/web/app/plugins/wp-component-editor/configs/field-types/ | sort` cleanly returned all 39 category values in one pass, enabling a complete audit-table-vs-YAML comparison."

suggestions:
  - "For the zsh glob no-match pattern: the evaluator prompt's scratch-file check instruction could add a note that zsh raises a pattern error before stderr redirect takes effect — suggest using `ls <path> 2>/dev/null; true` or checking with `[[ -f <path> ]]` instead."
  - "For category spot-checking: the evaluator prompt could add an explicit step — 'after spotchecking 3 rows, run `rg ^category: configs/field-types/ | sort` and cross-reference all rows in the audit table' — to make the category-verification scope explicit rather than leaving it as an implicit completeness check."
```
