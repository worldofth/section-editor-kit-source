agent_step: review-fix
tool_friction:
  - pattern: "Bash grep with -E or count flag failed against ripgrep alias"
    detail: "Tried `grep -c` and `grep -E` patterns out of habit during make-test output filtering; both failed because grep is aliased to rp/rg. Switched to `grep -F` against captured log files (or piped to a file then re-read) to get clean counts."
    count: 2
  - pattern: "project-plan.md exceeded the 25k token Read limit"
    detail: "First Read on project-plan.md returned a token-limit error; had to use offset+limit (or wc -l first) to read just the Phase 1 section. Standard pattern for files this size — no surprise, just one extra Bash call."
    count: 1
  - pattern: "make test produces noisy WP deprecation output that obscures the OK summary"
    detail: "The premium phpunit run prints WP-core PHP deprecation notices on every test, which pushes the free-suite OK line out of `tail -25`. Had to redirect to a temp log then `grep -F 'OK ('` to confirm both 377+166 numbers."
    count: 1
clean_runs:
  - "All Edit calls landed cleanly with old_string uniqueness on first attempt — the templates and yaml had distinctive enough surrounding context."
  - "Single-pass parallel reads at session start (review-fix prompt + review-result + human-decision-result + phase-1-review report all in one Read batch) put me at full context for finding scope without follow-up reads."
  - "make up + make isAccessible + make test sequence ran cleanly; Docker stack already up, no preflight friction."
suggestions:
  - "review-fix template could note that for Phase 1 baseline-failure scopes, type-check/test/build re-runs are confirmatory only — `lint` plus `php-test` is sufficient validation when the diff doesn't touch src/, tsconfig, or package.json. Saves ~2 minutes per review-fix iteration on Phase 1 scaffold reviews."
  - "Either the project-plan.md file format should be split into per-phase markdown (so individual phases are sub-25k tokens) or the review-fix template should pre-warn 'project-plan.md may exceed Read token limits; use offset/limit or read a specific phase'."
