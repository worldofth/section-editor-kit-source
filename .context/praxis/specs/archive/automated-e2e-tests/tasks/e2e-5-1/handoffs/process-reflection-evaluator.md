# Iteration 1

agent_step: evaluator
tool_friction:
  - pattern: "git diff missed untracked new files"
    detail: >
      The evaluator prompt instructs reading the full git diff to understand generator
      changes. Running `git diff` only shows staged/modified tracked files, but the
      new triage-summariser.ts, triage-summariser.test.ts, and fixtures/ were untracked
      (not staged). The diff output only showed vite.config.ts and index.yaml changes.
      Had to run `git status --short` to discover the untracked new files, then Read
      them directly.
    count: 1
  - pattern: "Test output captured to file, not shown inline"
    detail: >
      The `npm run test --` output exceeded the inline display limit (38.2 KB) and was
      saved to a temp file. Had to issue a second Read call to retrieve the full output.
      This is expected for large test suites but adds a round-trip.
    count: 1
clean_runs:
  - "All four mechanical checks (type-check, lint, test, build) ran cleanly on first attempt with correct working-directory prefix."
  - "All five subprocess-safety rg searches ran cleanly without retries."
  - "All seven schema-parity rg searches ran cleanly in a single parallel batch."
  - "Fixture redaction check (unzip + rg) ran cleanly and produced a definitive CLEAN result."
  - "Peer-dep preflight produced no output on first attempt (clean install state)."
suggestions:
  - >
    For the 'Viewing Generator Changes' section: add a note that `git diff` only shows
    tracked file changes; new untracked files require `git status` followed by direct
    `Read` of the file paths. Consider changing the instruction to `git diff HEAD`
    or `git diff --cached` after noting that generators may leave new files untracked.
  - >
    For large test suites: the evaluator prompt could note that npm test output may be
    captured to a temp file by the tool and require a Read follow-up — this is normal
    and not an error.

---

# Iteration 2

agent_step: evaluator
tool_friction:
  - pattern: "Parallel Bash cancellation on expected non-zero exit"
    detail: >
      Running five rg searches in parallel for the subprocess-injection audit, the first
      returned exit 1 (no matches — the expected outcome) which caused the parallel
      executor to cancel the remaining four calls. Had to run each subsequent check
      sequentially. This adds latency when all non-zero-exit outcomes are expected (the
      phase explicitly expects zero matches, which is exit 1 for rg).
    count: 4
  - pattern: "Cookie keyword false-positive in redaction scan requiring disambiguation"
    detail: >
      The rg credential scan on the noise fixture returned exit 0 (matches found) due to
      the structural HAR field "cookies":[] appearing in the network trace. Required a
      follow-up rg with the cookie keyword isolated (-o flag) to confirm the matches were
      key names with empty-array values, not credential values. The prompt's language
      ("zero matches OR matches limited to header NAMES") covers this case but the
      evaluator still performs a manual disambiguation step.
    count: 1
  - pattern: "Test output still captured to file for large suites"
    detail: >
      Same as iteration 1 — 37.3 KB output saved to temp file, required second Read call.
    count: 1
clean_runs:
  - "Peer-dep preflight: zero output on first attempt."
  - "All four mechanical checks passed cleanly on first attempt."
  - "git diff: showed only expected changes (binary fixture not shown as text — expected)."
  - "Noise fixture unzip -l and file commands clean on first attempt."
  - "Phase 4 schema-parity checks ran cleanly for all seven keys."
suggestions:
  - >
    For the subprocess-injection audit: sequence the five rg checks as a single Bash
    invocation with semicolons rather than parallel tool calls, since all five expect
    exit 1 (no matches). This avoids the parallel-cancellation issue. Example:
    `rg -F 'exec(' file; rg -F 'execSync(' file; rg -F 'execFileSync(' file; echo "done"`.
  - >
    For the fixture redaction check: add a note that "cookies":[] in HAR network traces
    is a common false-positive for the cookie keyword. Note explicitly that the evaluator
    should confirm whether the match is the key name with an empty-array value before
    escalating as a finding. This saves the disambiguation round-trip.
