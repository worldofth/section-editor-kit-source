agent_step: evaluator
predecessor_reads:
  - task_id: "skt-6.5-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "read in full before starting; generator reported the Docker WP stack (wce_* legacy containers) could not be brought up and substituted a git-diff-only render-equivalence argument, flagging it for a future evaluator to attempt live."
  - task_id: "skt-6.5-3"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "used as the format/rigor template (phase structure, _sek_data envelope shape as page_tabs.content_tab.content[], plain-string-not---format=json wp eval gotcha, post-5 seed/cleanup pattern, tag-stripped-text-diff parity method, screenshot checkpoint naming) rather than rediscovering the envelope schema from scratch. Its tool_friction entry (avoid the older bare-'n' tab-key prose) was already internalized, so the correct content_tab key was used on the first write with no retry."
tool_friction: []
clean_runs:
  - "The generator's `wce_*` containers were a stale/differently-named legacy stack (bind-mount errors) unrelated to the current `sek_free_*` compose setup; `docker ps -a` confirmed zero `sek_free_*` containers existed pre-task, and `make up SITE=free` brought the current stack up cleanly with zero config changes on the first attempt — the generator's 'cannot be brought up' conclusion did not generalize to the correct stack name."
  - "rg anti-pattern gate, php -l via sek_free_php_cli, make up/isAccessible/down SITE=free, wp theme activate/list, wp eval for _sek_data seed/read/delete, agent-browser open+screenshot+close, and the python tag-stripped text-diff all worked first-attempt with no retries, having pattern-matched the skt-6.5-3 evaluator's exact sequence and envelope shape."
  - "Cross-engine byte-for-byte rendered-text parity (job-listing/event/faq) confirmed MATCH on the first diff, with no theme-specific formatting drift to chase down."
suggestions: []
