agent_step: evaluator
predecessor_reads: []
tool_friction:
  - pattern: "Hook-parity regex missed indented registrations"
    detail: "First before/after diff of add_action lines anchored on column 0 so the closure-nested add_filter('use_block_editor_for_post') showed as a spurious difference; resolved by reading it in the diff (it was indented in both versions)."
    count: 1
  - pattern: "Screenshot path rule vs agent-browser output"
    detail: "Template requires screenshots inside handoffs/screenshots/, but captures were written to the scratchpad first and copied afterwards."
    count: 1
clean_runs:
  - "Backgrounding make test + check-pot while running the sweeps, wp-cli probes and Plugin Check concurrently worked without interference."
  - "Generator's Step 1 sweep loop re-ran verbatim under zsh with consistent output."
  - "agent-browser login by snapshot -i refs, quoted admin URLs and absolute screenshot paths worked first time on both sites."
suggestions:
  - "Evaluator prompt could tell the evaluator to screenshot straight into handoffs/screenshots/ so no copy step is needed."
  - "Evaluator prompt could give a ready hook-parity extraction command that allows leading whitespace."
