```yaml
agent_step: evaluator  # full-spec review (review step running as subagent)
predecessor_reads:
  - task_id: "bsh-1-review"
    handoff: "reviews/phase-1-review.md + handoffs/human-decision-result-1.md"
    notes: "Load-bearing for carry-forward Lows (L1/L2), A1 closure verdict, and the XOR-deviation recording."
  - task_id: "bsh-2-review"
    handoff: "reviews/phase-2-review.md + handoffs/human-decision-result-1.md + review/review-fix.md"
    notes: "Load-bearing: Phase 2 was the one REQUEST_CHANGES — needed to confirm the L1 over-surfacing regression pin actually landed in ConfigFileManagerTest.php."
  - task_id: "bsh-3-review"
    handoff: "reviews/phase-3-review.md + handoffs/human-decision-result-1.md"
    notes: "Load-bearing for the A2 reasoned-confirmed closure verdict and the road-test honesty assessment."
  - task_id: "bsh-1-1 / bsh-2-1 / bsh-3-1"
    handoff: "manifest.yaml + handoffs/process-reflection-{generator,evaluator,documentation}.md"
    notes: "Manifests drove the Manifest Summary + customisation-frequency table; process reflections drove Process Observations."
tool_friction:
  - pattern: "Identifying the spec's first commit for the diff range"
    detail: "git log --oneline -30 surfaced the spec commits; the first spec commit (1592089e, task-index creation) was inferred from the [ce]/[bsh-*] commit-prefix sequence rather than a single authoritative marker. One extra git log read confirmed the boundary before running git diff 1592089e~1..HEAD."
    count: 1
clean_runs:
  - "git diff of the three production files returned cleanly inline; the diffs were small and self-evident, no per-file Read fallback needed for the source changes."
  - "make test ran both PHP suites to completion on first attempt (free 462 / premium 254); exit 0 observed inline."
  - "Full TS gate (type-check, lint, scoped Vitest, build:free, build:premium) all passed first attempt; the H4 regression test was visible in the Vitest output."
  - "rg sweeps for idiom fidelity (error_log [WCE] sibling at 2326; addAdminNotice in ConfigLoader; args triad at 177-188; XOR runtime guard at 1642/1650; section_path read at 1933) each resolved in one call."
  - "Carve-out integrity check via git diff --name-only over runner.ts / useMigrationFailureDrain / PreviewFailure returned empty (untouched) in one call."
suggestions:
  - "The full-spec review prompt could name the spec's first commit hash (or a deterministic way to derive it, e.g. the task-index-creation commit) so the diff-range boundary needs no inference from commit-prefix patterns. Minor — one extra read, not a blocker."
```
