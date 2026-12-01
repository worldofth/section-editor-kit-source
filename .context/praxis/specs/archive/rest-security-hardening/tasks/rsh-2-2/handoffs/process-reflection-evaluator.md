agent_step: evaluator
predecessor_reads:
  - task_id: "rsh-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing: read for the reality-test seed (roles, field types, envelope shape, CF7 render-parity note) and the per-callsite/reachability table that scoped the live matrix to PostMeta::save."
  - task_id: "rsh-2-1"
    handoff: "(referenced indirectly)"
    notes: "Not re-read directly; the sanitize() signature/descent was verified against the actual SectionDataSanitizer.php source, which agreed with the generator's account."
tool_friction:
  - pattern: "wp eval inline single-line multi-statement scripts fatal on quote/backslash escaping"
    detail: "First `wp eval '...'` with escaped array subscripts hit `Parse error: unexpected token \\`. Switched to the config-documented pattern (write .php to scratchpad → docker cp → wp eval-file), which worked every time after."
    count: 1
  - pattern: "rg flag misuse in a compound command"
    detail: "A grep for repository->create used `rg -n 'repository->create...'` where `->` was parsed as a flag (`unrecognized flag ->`). Re-ran with the pattern anchored differently; minor, one occurrence."
    count: 1
clean_runs:
  - "make up (both sites) / make isAccessible / make test all ran first-try green."
  - "agent-browser end-to-end (viewport, open, snapshot -i + @ref login, eval-inject hidden sek_data, click #publish, front-end eval probe, --full absolute-path screenshots) ran without a single retry — no permission denial, no silent screenshot failure."
  - "--testdox against both specific test files confirmed all 12 named tests by name first-try."
  - "$wpdb readback via wp eval-file (docker cp) confirmed stored _sek_data shape and sanitization first-try."
suggestions:
  - "The evaluator prompt could pre-point at the config's `wp-eval-bootstrap-globals.prefer-eval-file` note for ALL docker-side PHP introspection (not just service re-instantiation) — the inline `wp eval` escaping trap recurs for any multi-statement readback script."
  - "Note in the prompt that the free config nests everything under a tabs→sections tree (no truly top-level values-map leaf), so 'top level' vs 'nested' checkpoints both exercise the descent — avoids an evaluator expecting a flat top-level text field that does not exist in this config."
