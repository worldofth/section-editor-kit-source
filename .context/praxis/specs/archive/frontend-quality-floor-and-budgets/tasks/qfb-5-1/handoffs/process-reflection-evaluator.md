agent_step: evaluator
predecessor_reads:
  - task_id: "qfb-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "the generator's own handoff for this task (iteration 1) — load-bearing for the recording-vs-source cross-check"
tool_friction:
  - pattern: "Independent re-derivation of floor findings and motion manifest via scratch scripts required a repo-internal scratch file, not the session scratchpad."
    detail: "`node scripts/__verify-floor-tmp.mjs` failed with ERR_MODULE_NOT_FOUND when the script lived under the session scratchpad path (outside the project's node_modules resolution root) importing `impeccable`. Moved the scratch script into `scripts/` (repo-internal), ran it, then deleted it immediately after. No functional issue once relocated, but the first attempt wasted one round trip."
    count: 1
clean_runs:
  - "All Read calls against the deliverables, the Impeccable archetype, the generator handoff, spec.md's AVL rows, and design-contract.md resolved on the first attempt with correct absolute paths."
  - "Both Phase Po greps (`rg -i \"wp-component-editor\"`, `rg -i \"wce-config|sek\\.dev|tom-hopkins\"`) and the gate-sentence grep returned clean, unambiguous results on the first call — no leading-dash or brace-escaping friction encountered."
  - "Independently reproducing the real floor findings (via `loadDesignSystem()`/`detectHtml()`) and the real motion manifest (via `buildManifest()`/`resolveMotionLadder()`) against the committed fixtures matched the generator's recorded claims exactly on the first run, once the scratch script was moved repo-internal — no need for a second reconciliation pass."
suggestions:
  - "For a task-authored evaluator prompt that expects independent re-derivation of a generator's fixture-based JSON output via `node -e`/scratch-script import of project wrapper functions, name the constraint that the scratch script must live inside the project tree (not the session scratchpad) so ESM bare-specifier resolution against the project's node_modules succeeds on the first attempt."
