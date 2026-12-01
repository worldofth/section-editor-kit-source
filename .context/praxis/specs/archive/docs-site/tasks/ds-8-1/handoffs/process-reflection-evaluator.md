agent_step: evaluator
predecessor_reads:
  - task_id: "ds-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "read first per evaluator/prompt.md instruction; used to identify the ten target files and the deviations to cross-check (render-content GET→POST, oneOf vs anyOf, field count 43), but every claim was re-verified independently against live source rather than trusting the handoff's assertions"
tool_friction:
  - pattern: "ls alias emits ANSI color codes into diff comparisons"
    detail: "First cross-check of _generated/ fragment basenames vs catalogue imports used `ls` (likely aliased with --color) inside a pipeline; the resulting diff showed every line as changed due to embedded escape codes even though the text content was identical. Reran with `command ls` to bypass the alias and got a clean diff."
    count: 1
clean_runs:
  - "docs-build ran cleanly on the first attempt with a simple redirect-and-echo-exit pattern; no PIPESTATUS workaround needed since the instruction to avoid piping to tail was followed directly."
  - "rg-based image sweep, marketing-language sweep, and Premium-in-heading sweep all worked first try using the exit-code-echo pattern to disambiguate a clean sweep (exit 1) from a tool error."
  - "Parallel Read calls for batches of source files (types/index.ts sections, RestController.php sections, migration runner files) worked without retries."
suggestions:
  - "For repos where a shell alias is known to inject color codes into `ls` (per this project's CLAUDE.md note about `grep` being aliased to `rg`), the evaluator prompt could proactively note that `ls`/other coreutils may also be aliased, and recommend `command ls` or `\\ls` defensively in any basename-diffing step, since this same class of alias issue previously cost prior sessions correct output (per the grep/rg note already in scope)."
