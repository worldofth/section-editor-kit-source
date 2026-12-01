```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "pds-review-full"
    handoff: "handoffs/review-result-1.md"
    notes: "881 lines; read in two chunks (cap). Appendix C/D/F texts were load-bearing and applied verbatim."
  - task_id: "pds-review-full"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "authoritative scope; its line numbers are cited as HD:<n> in follow-up.md and the handoff"
  - task_id: "pds-5-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "sign-off line refs for the pcp-report closure note and follow-up.md F-S4/F-S6"
tool_friction:
  - pattern: "zsh separator hazard"
    detail: "Labelled two sed outputs with `echo =====`; zsh treated `=====` as an =cmd expansion and the command exited 1 ('===== not found'). Re-ran with `echo -----`."
    count: 1
  - pattern: "Unquoted heredoc expanded backticks in a generated Markdown file"
    detail: "Built the handoff with `python3 - <<EOF` (unquoted) so shell variables would expand; the Markdown's triple backticks were command-substituted and the AVL code blocks were dropped. Fixed by re-inserting them from a quoted-heredoc script."
    count: 1
  - pattern: "Dry-run script re-run clobbered its own output file"
    detail: "Re-running the register-flip script in dry-run mode after the apply overwrote flips.json with an empty list (no opens left). No repo damage; rebuilt the flip table from the live files with a second script."
    count: 1
  - pattern: "Review cited line numbers that had drifted"
    detail: "Appendix F cited phase-4.5-review.md:157 and phase-2-review.md:175; the real lines are :158/:159 and :179. The kit YAML paths were cited as hero.yaml/feature-highlights.yaml without their blocks/ directories. Each was re-located with rg before citing."
    count: 3
  - pattern: "Waiting on a delegated subagent without a blocking wait"
    detail: "Gates that read the repo (package:free, check:package freshness) could not run while the template subagent edited .context/ (H1: Tailwind scans .context). Polled file mtimes in a bounded foreground loop until the subagent's hand-back arrived."
    count: 1
clean_runs:
  - "Register flips: a tag+keyword classifier matched all 97 copies to appendix D's per-row lists on the first dry run; a +/- byte comparison proved only the state token changed."
  - "AVL rows edited by splitting on ' | ' with an asserted 7-cell count; git diff showed exactly the four expected hunks plus the appended bullet."
  - "All product gates (make test, check-pot, docs x4, type-check, lint, Vitest, package:free, check:package, plugin-check + in-container teardown, both builds, both Playwright projects) green on the first run."
suggestions:
  - "review/review-fix.md (and the shared shell-hazards include): add 'generate Markdown with a quoted heredoc (<<'EOF') and pass variables as argv' to the hazards list (unquoted-heredoc friction)."
  - "Full-spec review prompts: when an appendix will be copied verbatim into a durable record (follow-up.md, AVL cells), require the reviewer to re-verify every file:line it cites at write time (line-drift friction)."
  - "When review-fix delegates template edits to a subagent in a repo affected by build-input drift (pds-998-1 not yet landed), run the packaging gates only after the delegate returns; say so in the prompt so the ordering is planned, not discovered."
```
