agent_step: evaluator
predecessor_reads:
  - task_id: "skt-1-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the move-not-copy/collision-path rationale; confirmed by re-deriving and running the AdminPages collision tests directly rather than trusting the generator's claim."
tool_friction:
  - pattern: "Task-prompt browser URL is stale post-rename"
    detail: "The task prompt's fast-path URL (admin.php?page=wce-config) 404'd with a WordPress error page. Grepped AdminPages.php for add_menu_page/add_submenu_page/page= and found the current slug is sek-config (post-SEK-brand-rename). Task prompts referencing wce-* admin page slugs should be updated to sek-config / sek-config-edit / sek-config-content-types."
    count: 1
  - pattern: "Field-type picker is reached via 'Add a section' button, not a labeled 'Add Field' panel"
    detail: "The task prompt describes 'open the section editor's Add Field panel' but the actual UI control is a plus-style 'Add a section' button that opens a combobox-style picker modal titled 'Add a section'. No functional issue — just a naming mismatch between the prompt's description and the current UI copy."
    count: 1
clean_runs:
  - "Docker preflight (make up SITE=free, make up SITE=premium, make isAccessible) succeeded first try with idempotent no-op container starts."
  - "lint-config-field-types and php-test (make test) both ran clean on first invocation with correct exit codes captured via logfile + $?."
  - "git diff --cached --name-status | rg '^R' correctly surfaced all nine R100 rename entries in one call."
  - "agent-browser wp-login-flow (open → snapshot -i → fill → fill → click) worked first try; scoped snapshot -s '#wpbody-content' avoided the left-nav noise as documented."
  - "Picker's search box was an efficient way to positively assert each of the nine relocated types individually (one search term per type) and to negatively assert global-section's absence, beyond the single full-list screenshot."
suggestions:
  - "Update the skt-1-2 evaluator prompt's browser fast-path URL from admin.php?page=wce-config to admin.php?page=sek-config (and note the wce-*/sek-* slug rename generally, since other tasks likely reference the old slugs too)."
  - "Update the prompt's 'Add Field panel' phrasing to match the current UI's 'Add a section' picker-modal label, to reduce re-derivation time for the next evaluator."
