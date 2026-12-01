```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "psl-2-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "route, handle, slug and window-global tables drove the wire-name checks; no earlier slice handoff was needed"
tool_friction:
  - pattern: "tail with multiple files and a numeric flag"
    detail: "`tail -4 a b c` failed ('option used in invalid context'); reran as a per-file loop with `tail -n 6`"
    count: 1
  - pattern: "Sweep script written against the wrong YAML module"
    detail: "`require('yaml')` failed; the checker imports `js-yaml`. Found via rg on check-prefix-sweep.mjs, then reran"
    count: 1
  - pattern: "rg inside a container"
    detail: "`rg: not found` inside sek_free_php_cli when verifying the saved meta; reran with container grep (known hazard 4)"
    count: 1
  - pattern: "Stale agent-browser refs"
    detail: "After Save Draft the editor re-rendered, so a captured ref was stale and a fill failed; a fresh `snapshot -i` fixed it"
    count: 2
clean_runs:
  - "Phase 1 gates run through a small function writing each output to a scratchpad file, exits read per command"
  - "Token file built from mapping.yaml with js-yaml; domain list built from DOMAIN_ROOTS/EXCLUDED_PATHS exactly as the prompt specified"
  - "Rewrite-rule check via docker cp + wp eval-file on both sites worked first time"
suggestions:
  - "Name `js-yaml` (not `yaml`) in the Sw1 token-file instruction, since the checker's own YAML import is js-yaml"
  - "Say in the prompt that after a save the preview/editor refs go stale and a fresh snapshot is needed before the next fill"
```
