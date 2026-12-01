agent_step: generator
predecessor_reads:
  - task_id: "psl-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Deviations and the For psl-4-3 line (SITE=free, plain npm ci); the stale 1758 reference count was replaced by this run's own dry-run count."
  - task_id: "psl-4-2"
    handoff: "handoffs/generator-result-3.md"
    notes: "Four For psl-4-3 lines and the real flag names and printed keys; the script header (scripts/export-source.mjs) was the second source for the keys and exit codes."
tool_friction:
  - pattern: "Backgrounded long command returned immediately"
    detail: "Two long runs (the dry run and Block B's fence) were started as `(cmd > log; echo exit=$? > file) &` inside a run_in_background Bash call, so the tool reported completion at once and the real exit had to be read from a file later. Polling the exit file worked; a direct run_in_background of the command itself would have given a real completion notice."
    count: 2
  - pattern: "Heredoc python to edit markdown"
    detail: "Several multi-line edits to the README, the chapters and the handoff went through `python3 -` with replace calls. Each applied cleanly, but the harness then warned that the file had changed on disk since the last read, which is expected and harmless here."
    count: 4
  - pattern: "Reading a large shared scratchpad listing"
    detail: "An `ls $S` of the scratchpad printed several hundred files from earlier tasks. A fresh sub-folder per task would keep it readable."
    count: 1
clean_runs:
  - "`rg -n` with `cut -c1-N` to cap long lines kept every read of the specs, lessons and the 569-line accounts chapter small."
  - "Extracting each fenced bash block by regex into its own file, then `bash -n` and a real run of the read-only ones, found no defects and gave a positive control for Block J2's Pass fence."
  - "The clean-clone run (five commands in a fresh clone of the kept stage) passed first time with each exit and log recorded."
suggestions:
  - "In the task prompt, say to start a long export run with run_in_background on the command itself (not a backgrounded subshell), so the completion notice carries the real exit."
  - "In the prompt's Read first list, name `docker/free-site/php/Dockerfile` beside the compose file: it settles whether the php containers carry Node, which decides how the Sage theme is built in the README."
