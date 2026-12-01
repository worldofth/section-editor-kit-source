agent_step: evaluator
predecessor_reads:
  - task_id: "ms-7-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1 — the generator's event map, inert-without-key confirmation, deviation log, and cookieless-config -> Privacy-Notice reconciliation table were the claims this audit verified independently (not trusted as-stated)."
tool_friction:
  - pattern: "agent-browser network capture requires an explicit route registration before requests appear"
    detail: "agent-browser network requests returned 'No requests captured' after open/reload even though the page clearly made requests. Discovered via --help that network requests only surfaces traffic matching a registered network route — calling `agent-browser network route \"**/*\"` before clearing/reloading was required to see anything. Not documented in commands.json's browser-testing section; cost one --help round-trip plus a couple of empty-result attempts to diagnose."
    count: 3
  - pattern: "server-process-discovery-is-port-keyed — confirmed again"
    detail: "pkill -f 'astro preview' and pkill -f 'node .*preview' both matched nothing against the real argv (node .../astro.mjs preview --port 4321 --json). Had to `ps -p <pid>` the PID already known from `ss -ltnp` and `kill <pid>` directly. Consistent with the existing lesson; no new information, but the direct-pattern pkill still failed exactly as predicted."
    count: 1
clean_runs:
  - "Build-time dead-code-elimination check (inspecting dist/index.html's compiled analytics <script> directly for the no-key and with-key builds) gave an unambiguous, fast, non-browser confirmation of the inert-without-key contract before any agent-browser step was needed."
  - "Live config/cookie/localStorage readback via `agent-browser eval 'JSON.stringify({...})'` against window.posthog.config worked first try and gave a complete picture of all six config fields plus get_distinct_id() in one call."
  - "Patching window.posthog.capture in-page via eval to record call names, then driving clicks, cleanly isolated event-name verification from the test key's inevitable 404s against PostHog's real servers."
suggestions:
  - "Add an entry to commands.json's browser-testing section documenting that `agent-browser network requests` only returns traffic captured after a `network route <pattern>` is registered (e.g. `network route \"**/*\"`) — the first tool_friction pattern above cost avoidable back-and-forth that a one-line note would prevent for the next evaluator/generator doing a network-request audit."
