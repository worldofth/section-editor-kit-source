# Process Reflection — pds-998-review review-fix (iteration 1)

```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "pds-998-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "authoritative scope (fix all M1, M2, L1; lessons and templates approve)"
  - task_id: "pds-998-review"
    handoff: "handoffs/review-result-1.md"
    notes: "= reviews/phase-998-review.md; finding text, Appendix A expected values, Section 2/3 recommendations"
  - task_id: "pds-998-review"
    handoff: "handoffs/task-creation-result.md"
tool_friction:
  - pattern: "zsh `=====` separator on the first Bash call (shell hazard 1)"
    detail: "The very first call chained `cat` reads with `echo ======` before shell-hazards.md had been read (the prompt names the file, but the read and the separator were in the same call); `==== not found` cut off the later reads. Re-ran with `echo '--- name'`."
    count: 1
  - pattern: "`tail -1` with two files"
    detail: "`tail -1 a.log b.log` is rejected by GNU tail (`option used in invalid context -- 1`); switched to `rg -n` over the logfiles. Exit codes were already captured, so no gate re-ran."
    count: 1
  - pattern: "Double quotes inside a double-quoted YAML summary"
    detail: "The sharpened lesson summary in lessons/index.yaml embedded a double-quoted phrase inside the entry's double-quoted scalar; the yaml.safe_load check caught it and the phrase was re-quoted with single quotes."
    count: 1
clean_runs:
  - "Every heavy gate (package:free x3, check:package x3, make plugin-check, make test, both Playwright projects) ran strictly sequentially with logfile + `$?` capture, first time."
  - "Three in-place mutants of scripts/package-free.mjs (drop .ignore, drop the pathspecs from the status call, drop .postcssrc*) each failed the new Vitest locks and were restored with a cmp-proven copy."
  - "The M1/L1 end-to-end proof (dirty .ignore plus two untracked pathspec matches through a real package:free) and the three env routes each ran once and restored cleanly (cmp 0, identical git status)."
suggestions:
  - "Read shared/shell-hazards.md in a Bash call of its own before any multi-read call (hazard 1 recurred here exactly as the review's Process Observations describe; the documentation is right, the read order is the gap)."
  - "When a lesson summary is edited, validate lessons/index.yaml with python yaml.safe_load in the same step (it caught a quoting slip here)."
```
