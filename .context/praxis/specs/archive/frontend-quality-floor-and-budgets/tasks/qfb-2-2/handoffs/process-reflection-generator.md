agent_step: generator
predecessor_reads:
  - task_id: "qfb-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Read the iter-2 (passing) handoff, not iter-1 — per cross-category-schema-parity-via-predecessor-read's latest-iteration extension. iter-2 only changed a supply-chain comment and package.json/package-lock.json, not the wrapper's public contract, but reading iter-2 confirmed the CLI/import invocation shapes documented in generator-result-1.md's Files Changed table were still current at HEAD."
tool_friction:
  - pattern: "Stale nav artefact after throwaway-fixture cleanup"
    detail: "npm run design:dev regenerates playground/index.html on every start (its nav pre-step scans playground/{target}/{page}/{variant}.html). Removing the throwaway variant directory after the server had already regenerated the nav left playground/index.html listing a now-deleted variant — git status flagged it as a modified file. Fixed by re-running npm run design:nav after the rm -rf, which regenerated the nav back to the pre-fixture baseline (confirmed via git diff --stat returning empty for playground/)."
    count: 1
  - pattern: "pkill non-zero exit on the vite process"
    detail: "pkill -f \"vite --config playground/vite.config.ts\" returned a non-zero/unusual exit code (144) even though the kill succeeded — the actual confirmation had to come from a separate curl port-probe (exit 7, connection refused) rather than trusting pkill's own exit code. This matches the project's documented lesson about confirming a backgrounded dev server is stopped via port probe, not process-exit-code or pgrep."
    count: 1
clean_runs:
  - "The Edit tool's old_string matched the live Phase 3 paragraph on the first attempt (single Read immediately before the Edit, no drift between the file as last read and the file as edited)."
  - "The design-floor.mjs CLI invocation worked first try against the live-served throwaway variant — no flag discovery loop, no retry."
  - "agent-browser open/set-viewport/screenshot/close all succeeded on first invocation with no snapshot/@ref indirection needed, since every navigation was by direct URL per the project's agent-browser notes."
suggestions:
  - "For any future task authoring a throwaway playground fixture, note explicitly in the task prompt (not just the lessons index) that npm run design:nav must be re-run after removing the fixture — the dev server's nav pre-step only regenerates on server start, not on file removal, so a bare rm -rf silently leaves a stale nav diff in git status."
