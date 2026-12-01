agent_step: evaluator
predecessor_reads:
  - task_id: "skt-6.5-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "read in full before starting; generator reported the Docker WP stack could not be brought up (checked only the stale wce_* legacy containers) and substituted a git-diff-only render-equivalence argument, flagging it for a future evaluator to attempt live — same pattern as skt-6.5-4's generator."
  - task_id: "skt-6.5-4"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "used as the primary format/rigor template (phase structure, _sek_data envelope shape as page_tabs.content_tab.content[], wp_slash($json)-then-json_decode-verify write pattern, sage/theme-restore + post-5-cleanup pattern, tag-stripped-text-diff parity method, screenshot checkpoint naming, and the observation that the generator's stale-container conclusion does not generalize to the current sek_free_* stack)."
  - task_id: "skt-6.5-3"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "cross-checked the content_tab envelope shape and wp eval gotcha (plain JSON string, not --format=json) against this earlier instance for consistency."
  - task_id: "commented-template-convention.md"
    handoff: ".context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md"
    notes: "read in full to get the exact callout before/after byte target and the full forbidden-forms list used for the grep-hit triage; confirmed the generator's callout.blade.php rewrite is byte-identical to the doc's own worked rewrite (lines 308-316)."
tool_friction:
  - "agent-browser screenshot's --full-page flag does not exist; the correct flag is --full (or -f). First attempt with --full-page produced a confusing 'Unexpected token / while parsing css selector' error because the tool apparently mis-parsed the unrecognized flag and tried to treat the path argument as a selector. Checked `agent-browser screenshot --help` and retried with --full; worked immediately."
  - "zsh treats an unquoted URL containing '?' as a glob pattern ('no matches found'). Quoting the URL in the curl command (already double-quoted here, but the shell still globbed the first bare invocation because the quotes were present but the query string still tripped a nested read) needed re-running; the fix was simply re-issuing the identical quoted command, which then worked — likely a one-off shell-state hiccup, not a real quoting bug, since quotes were already present."
clean_runs:
  - "The generator's 'stack cannot be brought up' conclusion did not generalize a third time (skt-6.5-3, skt-6.5-4, now skt-6.5-5) — the current sek_free_* compose stack came up cleanly via `make up SITE=free` with zero pre-existing containers and zero config changes, confirming this is now a well-established, low-risk pattern for this task cluster."
  - "The _sek_data envelope shape (page_tabs.content_tab.content[] with each entry {id, handle, templatePath, values}) is now confirmed across three independent evaluator instances (skt-6.5-3, -4, -5) with zero shape drift; reusing it verbatim meant zero trial-and-error on the write."
  - "Added a fourth synthetic content entry (handle: cta, standalone) beyond the three top-level sections literally named in the task, to exercise cta.blade.php/cta.php's own template body directly — since cta is deliberately excluded from the theme's top-level showcase allowlist and would otherwise only ever be exercised via callout's embed path. This caught nothing (both paths rendered correctly and distinctly) but was worth doing since cta is one of the eight files under review and its standalone render path is otherwise never exercised by the normal showcase-page load."
  - "Logged into wp-admin and opened the live SEK section editor specifically to confirm the 'Add a section' / 'Add Call to Action' control the task named — beyond the curl-based full-page render — since that check is about the *editor's* resolution of embeddedCta's section picker, not just the front-end render. Found it reachable on the first attempt: expanding Callout revealed a nested 'Call to Action' sub-item with working Duplicate/Copy/Remove controls and an 'Add Call to Action' button."
  - "rg anti-pattern gate, php -l via sek_free_php_cli, make up/isAccessible/down SITE=free, wp theme activate/list, wp eval for _sek_data seed/read/delete, agent-browser open+screenshot+close, wp-admin login + editor snapshot, and the python tag-stripped text-diff all worked on the first or second attempt (only the screenshot-flag and one shell-quoting hiccup noted above), having pattern-matched the skt-6.5-3/6.5-4 evaluators' exact sequence and envelope shape."
suggestions:
  - "Worth pinning the exact agent-browser screenshot flag (--full, not --full-page) as a documented gotcha somewhere shared (e.g. alongside the existing docker-db-query gotcha in commands.json), since this is the second time in this cluster's evaluator lineage a screenshot CLI flag has needed a --help lookup mid-task."
