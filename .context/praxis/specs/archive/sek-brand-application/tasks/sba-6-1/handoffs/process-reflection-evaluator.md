agent_step: evaluator
predecessor_reads:
  - task_id: "sba-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration; the disposition table, sweep table, and scope-mechanism record were the verification targets for Phase R and Phase 3."
  - task_id: "sba-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Slot-mapping table (--color-primary/--color-ring/--color-destructive/radius vocabulary) — used to confirm cream field + lavender focus ring computed values in the Scenario 7 editor-regression smoke."
  - task_id: "sba-5-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Full hardcoded-colour disposition table + shipped sonner classNames (bg-selection!/text-destructive!/bg-primary/10! etc.) — the byte-match target for mass-migration.css's tokenised banners."
  - task_id: "sba-5-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 destructive-icon/toast-channel fixes — read for completeness though not directly load-bearing for this task's verification surface."
tool_friction:
  - pattern: "agent-browser click hung / fell back to background execution"
    detail: "Two separate `agent-browser click` calls (once on the Section Usage page's 'View Pages' button, once mid free-site login sequence) exceeded the foreground timeout and the harness silently continued them in the background, requiring a follow-up poll of the background task's output file before the session could proceed. Root cause unclear — page state was unaffected each time and a plain `agent-browser get url` immediately after confirmed the browser was still responsive."
    count: 2
  - pattern: "HTTPS cert error on second WordPress site requires a browser relaunch flag"
    detail: "Opening the free site (`free.sek.dev.tom-hopkins.com`) failed with `ERR_CERT_AUTHORITY_INVALID` even though the premium site's self-signed cert had already been accepted this session — the trust is per-origin, not global. Required `agent-browser close` then `agent-browser --ignore-https-errors open <url>` (a launch-time flag, not usable against an already-running browser instance)."
    count: 1
  - pattern: "Stale snapshot refs after `press Escape` / dropdown re-render"
    detail: "A scoped combobox `snapshot -i` after selecting an option sometimes still showed the popover's option list rather than the closed-state page tree; had to `press Escape` and re-snapshot before the next ref-based click would target the right element."
    count: 1
clean_runs:
  - "Bundle-freshness precondition (`stat -c` on the four island chunks + CSS vs. `git diff --name-only` source mtimes) worked cleanly first try and gave an unambiguous pass."
  - "Page-slug discovery via `rg` against both plugins' `AdminPages.php` files, then direct `admin.php?page=<slug>` navigation, avoided any menu-click flakiness for all four island pages."
  - "DOM-ancestry checks via `agent-browser eval` (e.g. `element.closest('.sek-admin')`, computed-style reads) were reliable and far more precise than screenshot-only inspection for verifying token colours and portal-container class placement."
suggestions:
  - "For the 'agent-browser click hung' friction: consider noting in the evaluator prompt that a hung foreground `agent-browser` call is likely harmless (the harness auto-backgrounds it) and the correct recovery is a plain `agent-browser get url` or `snapshot` rather than assuming the session crashed."
  - "For the free-site cert friction: the commands.json/wordpress config could note that agent-browser sessions spanning both `wordpress.premium.*` and `wordpress.free.*` domains need `--ignore-https-errors` passed on the browser's initial launch (whichever site is opened first), since it cannot be added retroactively to a running session."
