agent_step: generator
predecessor_reads:
  - task_id: "sba-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration; load-bearing for the slot-mapping table (--color-border → --sek-color-outline-variant) and the pre-existing bg-background deviation on .sek-editor's base rule."
  - task_id: "sba-5-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "Highest iteration (iter-2); confirmed no drift in the @theme inline block between iter-1 and iter-2 before trusting it as current state."
  - task_id: "sba-5-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Located the exact insertion point for my new rule (immediately after the base .sek-editor rule, before sba-5-3's reduced-motion @media block) by cross-checking the handoff's claimed structure against the live file."
tool_friction:
  - pattern: "agent-browser daemon TLS flag requires an explicit close-then-reopen cycle"
    detail: "First `agent-browser --ignore-https-errors open <url>` failed with a warning that the flag was ignored because the daemon was already running from a prior session; had to `agent-browser close` then re-run the same open command for the flag to take effect."
    count: 1
  - pattern: "agent-browser eval requires a bare expression or IIFE, not an arrow-function-as-statement passed to eval like a callback"
    detail: "First eval attempt wrapped logic in `() => {...}` without invoking it, which silently returned an empty object via --json rather than erroring. Switched to `(() => {...})()` (immediately-invoked) for anything needing local variables/loops, and bare expressions for one-liners — both worked reliably after that."
    count: 1
  - pattern: "agent-browser screenshot does not accept a -s/--selector scoping flag (that flag belongs to snapshot only)"
    detail: "Tried `agent-browser screenshot <path> -s '.sek-editor'` to get a cropped shot of just the field boundary; got a CSS-selector-parsing error because the tool interpreted the path argument itself as the selector. Used `agent-browser get box <selector>` to read the bounding rect instead, and relied on the full-page screenshots (which already showed the boundary clearly) rather than pursuing a scoped crop."
    count: 1
  - pattern: "Shell-quoting URLs containing a literal '?' without quotes triggers zsh glob-expansion errors"
    detail: "`agent-browser open https://.../edit.php?post_type=page` (unquoted) failed with a zsh 'no matches found' glob error; wrapping the URL in single quotes fixed it immediately. Only bit once, but is a recurring shell gotcha worth remembering for any WP admin URL with query params."
    count: 1
clean_runs:
  - "DOM ancestor-chain walks via `agent-browser eval \"(() => { ... })()\"` reliably confirmed the #post-body-content vs .wrap/form structural difference between the metabox and config-editor arenas on the first successful call shape, which was the load-bearing evidence for the whole CSS-only differentiation design."
  - "npm run build:free / npm run build:premium both succeeded cleanly on every invocation (4 total across the session) with no flakiness."
  - "Login flow (fill username, fill password, click submit) worked first-try on both the free and premium sites using the credentials documented in docker/README.md."
  - "Admin colour scheme switch (Profile page radio + submit button click) worked first-try for both the Midnight switch and the Default restore."
suggestions:
  - "For agent-browser: document in the tool's own --help output (or a project CLAUDE.md note) that -s/--selector scoping is snapshot-only, not shared with screenshot — would have saved one failed call."
  - "For agent-browser: a one-line note that URLs with query strings need single-quoting in zsh (echoed in this project's own CLAUDE.md tools section for grep-vs-rg) would generalize the existing 'known shell gotchas' pattern already documented there."
