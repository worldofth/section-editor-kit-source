```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ms-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: confirmed docs-site self-containment (tokens + schema copies) so no out-of-tree read blocker applied; evaluator-result-1 not needed beyond the passed verdict"
  - task_id: "ms-6-1 / ms-7-2"
    handoff: "build-kit-zip.mjs + marketing-site/netlify.toml read live (no handoff re-read)"
    notes: "the live script and config were authoritative for the isThemeSourceReachable/isZipFresh/force behaviour and the deploy shape"
tool_friction:
  - pattern: "zsh PIPESTATUS/pipestatus confusion"
    detail: "The Bash tool shell is zsh; `cmd | tail; echo ${PIPESTATUS[0]}` printed an empty EXIT. Re-ran the gates redirecting to a log file and reading `$?` directly (the prompt warned about reading exit codes directly)."
    count: 1
  - pattern: "Read of an oversized index file"
    detail: "lessons/index.yaml exceeded the read cap (showed lines 1-327 of 521); only the first page was read, which already contained every lesson named in the prompt."
    count: 1
  - pattern: "Template reads over cat with truncation"
    detail: "Combined `cat template; echo =====; cat other` chains exited 1 because zsh treats the leading `=====` as a command; harmless but noisy. Output was still returned."
    count: 2
clean_runs:
  - "Single python3 heredoc for the three comment-only edits with `assert old in s` guards; all applied first time."
  - "Both rehearsal runs passed first time with the prompt-shaped script (scratch guard, --show-toplevel assertions, parity diff, clone gates)."
  - "Extracting block A from the runbook with sed and executing it verified the read-only preconditions block really runs."
suggestions:
  - "Prompt could say the Bash shell is zsh and that `PIPESTATUS` is `pipestatus`/unreliable, so gate exit codes should be read from `cmd > log; echo $?` (tied to the first friction entry)."
  - "Prompt's runbook shapes `test ! -e a && test ! -e b` and a bare `! cmd` do not fail under `set -e` when the first operand fails; recommend separate lines / `if ...; then exit 1; fi` in the task template (the runbook here already does this)."
  - "Mention that the root .gitignore has no trailing newline, so an append heredoc needs a newline guard."
```
