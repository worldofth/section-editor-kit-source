```yaml
agent_step: review
predecessor_reads:
  - task_id: ds-review-full
    handoff: "handoffs/task-creation-result.md"
    notes: "task-creation intent for the three-section spine + D1–D9 appendix routing"
tool_friction:
  - pattern: "make test false-green masked a red gate"
    detail: "Ran `make test > log 2>&1; echo exit=$?` — the echo captured its own exit (0), and the background-task notification reported exit 0, but the log itself said `service \"php-cli\" is not running / Error 1`. The premium docker stack was down. Had to read the log body (not trust the notification/echo), `make up SITE=premium`, wait for mysql ping, then re-run. Only then got the true free-550/premium-260 green reading. The prompt's own guidance (redirect + read $? directly, not via a tail/PIPESTATUS chain) is the right instinct but a compound `cmd; echo $?` still masks it — the exit must be captured on the same statement as the gated command, not a trailing echo."
    count: 1
  - pattern: "schema-arm count via node one-liner failed on relative path"
    detail: "Two `node -e` attempts to count schema oneOf arms failed with ENOENT because the committed schema is not at docs-site/section.schema.json — it lives under site/web/app/plugins/.../schemas/. Resolved by reading the SCHEMA_PATH constant in generate.mjs and relying instead on the on-disk fragment count + build-log emit count + freshness-check count triangulation (all three said 43), which is the stronger completeness evidence anyway."
    count: 2
  - pattern: "bulk-read fan-out (44 sessions + 12 phase reviews + 45 task handoffs)"
    detail: "Loading the full arc by hand would have blown the context budget. Delegated the 12 phase-reviews and the 8 load-bearing seeding/product-code sessions to two parallel Explore subagents, and did the load-bearing dimensions (D3/D4/D5/D8/D9) directly via targeted rg/find. The subagents returned tight evidence summaries; no friction, but the fan-out was essential — a serial read of 822 changed files was not viable."
    count: 1
clean_runs:
  - "Five mechanical gates (docs-build/docs-test/docs-type-check via background bash; cli-test) all exited 0 first try and were captured verbatim."
  - "The freshness-tripwire perturb test (cp backup → append drift → check exit 1 → git checkout restore → porcelain 0) worked cleanly and left no residue."
  - "The D7 git-diff implication check (`rg '^src/.*\\.(ts|tsx)$'`) returned empty first try, cleanly establishing the JS bundle gates as not-implicated."
  - "Parallel Explore subagents for phase-reviews and progress-sessions both returned well-scoped evidence tables on first dispatch."
suggestions:
  - "For any gated shell command whose exit code matters, the prompt should mandate `cmd > log 2>&1; rc=$?` on the SAME line and asserting on `$rc` — not a separate `echo exit=$?` statement, which silently captures the echo's own success. This would have caught the make-test docker-down state immediately instead of via log-body inspection."
  - "The review prompt could name the committed schema's actual path (site/web/app/plugins/section-editor-kit/schemas/section.schema.json) in the D3 section, since it is NOT co-located with the generator — two node one-liners were lost guessing it."
  - "The Mechanical Verification section should note that `make test` requires the premium docker stack to be up (make up SITE=premium) and that a bare invocation against a down stack fails with `service \"php-cli\" is not running`, so a reviewer distinguishes environment-not-provisioned from a genuine red gate."
```
