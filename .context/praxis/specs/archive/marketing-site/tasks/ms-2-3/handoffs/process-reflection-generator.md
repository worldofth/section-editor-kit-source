agent_step: generator
predecessor_reads:
  - task_id: "ms-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for confirming exactly where the is:global vertical-rhythm block landed in global.css (values, mobile override, ordering) so it would not be re-added when lifting SiteHeader."
  - task_id: "ms-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for confirming Button's exact import path (../elements/Button.astro) and that its href stays the shared '#' production-port placeholder with no per-instance prop, so no attempt was made to wire a real CTA destination through it."
tool_friction:
  - pattern: "pkill -f pattern mismatch against the actual preview process command line"
    detail: "pkill -f 'astro preview' silently matched nothing because the real command line is 'node .../astro/bin/astro.mjs preview --json' — 'astro preview' is not a contiguous substring of 'astro.mjs preview'. Diagnosed by re-probing the port (curl still returned 200 after the 'kill'), then found the PID via `ps aux | rg` and killed it directly."
    count: 1
  - pattern: "Tailwind peer-* variant applied across a non-sibling DOM level"
    detail: "First attempt at the toggle's focus-visible ring used peer-focus-visible: directly on the <label>, mirroring the source's existing peer-checked:/focus-within: idiom on the sheet div. It compiled without error and passed type-check/build, but getComputedStyle showed outlineStyle: 'none' when actually probed via agent-browser after a real Tab+keyboard focus — the label is nested inside a wrapper <div> that is the checkbox's sibling, not a direct sibling of the checkbox itself, so the peer ~ combinator never reaches it. Required a live browser probe (not just a build-success check) to surface; fixed with group-has-[#site-nav:focus-visible]: on the header + label instead."
    count: 1
  - pattern: "agent-browser resize is not a real subcommand"
    detail: "Ran `agent-browser resize 375 800`, got 'Unknown command: resize'. Correct subcommand is `agent-browser set viewport <w> <h>` (found via --help)."
    count: 1
clean_runs:
  - "agent-browser snapshot -i / press Tab / press Space / eval sequence for the keyboard open-close test worked cleanly once the viewport was set correctly — no ref-staleness issues across the resize."
  - "agent-browser set media <scheme> <motion> worked first try for both the dark+reduced-motion and light+no-preference probes."
  - "Type-check, build, and test all passed cleanly on the first run after the em-dash/banned-term sweep fixes, with no further iteration needed."
suggestions:
  - "For future SiteHeader-adjacent hardening tasks (or any peer/peer-checked-based disclosure pattern): the task prompt could flag up front that Tailwind's peer-* variant requires the styled element to be a TRUE DOM-level sibling of the .peer element, not merely a later descendant, since this playground source's own markup already has a working peer-checked: example (the sheet) and a would-be-broken peer-* candidate (the label) sitting one nesting level apart — an agent pattern-matching off the working example is likely to hit the same trap this iteration did."
  - "Confirming a backgrounded preview server is stopped by port-probe rather than pgrep/pkill is already a recorded lesson (fr-6-1); this task reconfirms the pkill -f substring-match failure mode specifically (command line is 'astro.mjs preview', not 'astro preview') as a second concrete instance of why the naive pkill -f pattern is unreliable for this Astro CLI."
