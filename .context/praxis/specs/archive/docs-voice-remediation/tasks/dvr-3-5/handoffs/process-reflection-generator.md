agent_step: generator
predecessor_reads:
  - task_id: "dvr-3-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration-2 carry-forward: read own prior iteration to identify the single line needing the fix and confirm the rest of the deliverable (39 em-dash conversions, heading disposition) was to be left untouched"
  - task_id: "dvr-3-5"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "load-bearing for this iteration's fix: named the exact finding (composing-pages.mdx:74 'renderer' is an invented term colliding with the FieldRenderer identifier), the src/ verification commands that proved it, and the corrected citation of dvr-3-3's actual shipped disposition"
  - task_id: "dvr-3-3"
    handoff: "handoffs/generator-result-2.md"
    notes: "read directly to verify the evaluator's citation-correction claim (dvr-3-3's iter-1 'renderer' reword was rejected and iter-2 reverted to 'component') rather than trusting either handoff's prose summary of the other"
tool_friction:
  - pattern: "First em-dash sweep attempt used bash's $'\\x{2014}' ANSI-C quoting instead of passing the ripgrep regex escape literally, producing garbage counts (74, 49, 68...) that looked like a regression"
    detail: "Bash does not support \\x{HHHH} in $'...' quoting (only \\xHH single-byte hex), so the shell expanded the string to something unrelated before rg ever saw it, and rg matched on the literal leftover text instead of the codepoint. Recognized the counts as implausible (higher than the pre-remediation baseline) rather than trusting them, switched to passing '\\x{2014}' as a plain single-quoted string so rg's own regex engine interprets the escape, and got the expected all-zero result immediately."
    count: 1
clean_runs:
  - "Edit call on composing-pages.mdx:74 matched old_string on the first attempt (single word swap, no line-wrap ambiguity)."
  - "Post-fix banned-term whole-word sweep, renderer-invented-term sweep, docs-build, and git status/diff --numstat checks all ran clean on first invocation."
suggestions:
  - "For any future U+2014 sweep, reach directly for rg's own '\\x{2014}' regex-escape literal rather than attempting a bash ANSI-C-quoted equivalent — the bash form is silently wrong (not an error), which is more dangerous than a hard failure because the bogus output is plausible-looking prose-count noise rather than an obvious crash."
