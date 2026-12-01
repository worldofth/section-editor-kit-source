agent_step: evaluator
predecessor_reads:
  - task_id: "scd-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Live .claude/skills/praxis.md is the canonical cross-source parity reference for this evaluation. Read directly at runtime as the authoritative byte-level comparator for the diff (Phase P) and all Q checks."
tool_friction:
  - pattern: "Chained rg commands returning exit 1 collapsed the combined output"
    detail: "Attempted `rg -n 'praxis' .claude/skills/discovery.md && echo '---' && rg -n 'discovery' .claude/skills/praxis.md` — both rg calls returned exit 1 (no hits, correct result), causing the entire chain to exit 1 with no output. Had to split into two separate Bash calls to capture both zero-hit confirmations individually."
    count: 1
clean_runs:
  - "diff command produced clean output in a single call — all 7 hunks immediately classifiable."
  - "Three separate rg -F anti-inference directive checks each returned hits on first attempt with no flag adjustments needed."
  - "Read tool on both .claude/skills/praxis.md and .claude/skills/discovery.md returned full file contents without truncation."
  - "tasks/index.yaml read confirmed validations: [] for scd-1-2 without ambiguity."
suggestions:
  - "When prompting evaluators to run two rg substitution-coverage checks (P2), suggest issuing them as two separate Bash calls rather than chaining with &&, since a zero-hit (exit 1) result on either will silently drop the second command's output."
