agent_step: generator
predecessor_reads:
  - task_id: "ffr-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing — the built-output contract table (dist path shape, /_astro/<hash>.css stylesheet link, direct text/css serving, determinism-rule preserved via optimize:false) drove all four surface reworks; every fact re-verified live before coding"
tool_friction:
  - pattern: "Edit failed on a comment block containing an em-dash"
    detail: "First Edit of the module header mechanism comment (steps 1-2) failed 'string not found' because the pasted old_string's em-dash bytes didn't match; re-Read the exact region (offset/limit) and re-issued the Edit against the verbatim text — succeeded"
    count: 1
  - pattern: "Background preview-server teardown probe exit code"
    detail: "A compound curl+pkill teardown one-liner exited 144 (pkill signalling its own pipeline); split the port-probe and cleanup into separate statements per the MEMORY.md guidance and re-confirmed the port was refused"
    count: 1
clean_runs:
  - "Live built-output fact verification via curl -sI + dot-prefixed sibling probe writes worked first time (HTML/CSS/dotfile serving, text/css content-type)"
  - "node -e one-shot to exercise stripDeterminismRule/resolveStylesheetHref against the real built CSS/HTML confirmed the exact break (resolveStylesheetHref throws) before any code change"
  - "Throwaway animated .astro probe → design:build → node scripts/design-motion.mjs produced a correct non-zero-duration manifest on the first run; agent-browser capture caught the 1000ms infinite animation cleanly"
  - "type-check, lint, and the full 2123-test suite each passed on first invocation"
suggestions:
  - "When a prompt hands a generator a module whose header comments carry em-dashes/unicode, note that Edit old_string must be copied from a fresh Read of the exact region rather than retyped — would have avoided the one failed Edit"
