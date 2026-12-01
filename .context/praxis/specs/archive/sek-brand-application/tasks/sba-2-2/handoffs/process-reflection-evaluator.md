agent_step: evaluator
predecessor_reads:
  - task_id: "sba-2-2"
    handoff: "handoffs/generator-result-3.md"
    notes: "load-bearing — this iteration's task-prompt orchestrator note (TLS human-authorization) required cross-checking against the generator's own verification narrative to confirm the diff scope and the empirical before/after claim matched what was on disk."
  - task_id: "sba-2-2"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "read to establish the exact Playwright dispatch commands/project names and mechanical-check baselines (test counts) to diff this iteration's re-run against, per the fast-path's 're-run and compare' pattern."
  - task_id: "sba-2-3"
    handoff: "generator/prompt.md"
    notes: "not a predecessor handoff but read mid-task to resolve whether residual .spec.ts comment mentions of the old plugin path were sba-2-2's gap or sba-2-3's designed zero-grep-closure scope — confirmed the latter."
tool_friction:
  - pattern: "`docker exec <container> sh -c 'env | rg ...'` fails — rg not installed inside the php-fpm Alpine containers"
    detail: "Both iterations 1 and 2's evaluators already noted this and fell back to `grep`; hit the same `rg: not found` (exit 127) on the first attempt this iteration before switching to `grep`. The task prompt's literal Phase 2b command block still specifies `rg` for the in-container probe, which will keep failing on first try for every future iteration/task that copies it verbatim."
    count: 1
  - pattern: "Bash `$?` capture ordering bug in a chained `START=...&&...;END=...;EXIT=$?` command"
    detail: "Wrote `... ; END=$(date +%s%3N); EXIT=$?; echo ...` intending EXIT to capture the playwright command's exit code, but the `;` after the redirected command means EXIT=$? actually captures `date`'s exit code (always 0), not playwright's. Caught it by reading the log tail for the real pass/fail counts instead of trusting the captured exit code — no functional impact on the verdict since pass/fail was verified from output content, but the wall-clock/exit-code echo line in the raw log is misleading if read in isolation."
    count: 1
clean_runs:
  - "All five mechanical checks (type-check, lint, unit test, php-test with docker preflight, CLI suite) ran clean on the first attempt with counts matching the iteration-2 baseline exactly — no flake this session."
  - "Both Playwright dispatches (spot-check-free, spot-check-premium) passed on the first attempt after the TLS fix — no retry needed."
  - "git diff-based scope verification (playwright.config.ts, commands.json, Makefile, docker-compose files) was fast and unambiguous — the generator's iteration-3 change really was a single scoped edit as claimed."
suggestions:
  - "Update the Phase 2b command block in future evaluator/generator prompts to use `grep` (not `rg`) for the in-container `docker exec ... env | ...` probe specifically, since the FPM/CLI containers don't ship ripgrep — this has now been rediscovered independently by three consecutive iterations' evaluators (1, 2, 3) with no prompt update in between."
  - "For dispatch wall-clock timing snippets in prompt templates, use `EXIT=$?` immediately after the timed command (before computing END) rather than after — the current `START=...&&cmd;END=...;EXIT=$?` pattern silently captures the wrong command's exit status."
