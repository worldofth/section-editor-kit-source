agent_step: evaluator
tool_friction:
  - pattern: "Look-ahead regex not supported in ripgrep"
    detail: "Phase B.3 specified `rg -l '\.claude/specs/(?!archive)'` — ripgrep does not support look-ahead. The command failed with a regex parse error. Fell back to two manual `rg -F` searches (`rg -F \".claude/specs\" frameworks/README.md` and `rg -F \".claude/specs\" .claude/CLAUDE.md`) to cover the same intent."
    count: 1
  - pattern: "Broad sweep hit required investigation"
    detail: "The canonical broad sweep `rg -l '\.claude/(lessons|templates|...)' frameworks/README.md .claude/CLAUDE.md` returned a hit on `.claude/CLAUDE.md`. Had to run a follow-up `rg -F \".claude/skills\" .claude/CLAUDE.md` to confirm the hit was the explicitly carved-out harness-content sentence rather than a stale path. One extra round-trip."
    count: 1
clean_runs:
  - "Reading both deliverable files (frameworks/README.md and .claude/CLAUDE.md) and the handoff in the first tool batch — all three returned immediately without retry."
  - "All six positive/negative path sweeps ran cleanly with literal rg -F; no regex issues."
  - "README routes.md reference check (`rg -F 'frameworks/praxis/routes.md'`) returned no output immediately, making the relative-vs-full-path discrepancy easy to spot and assess."
suggestions:
  - "Replace the look-ahead regex in the B.3 canonical sweep instruction with two explicit rg -F commands — one for `.claude/specs/active` and one for `.claude/specs/completed` — to avoid the PCRE2 error on standard ripgrep installs."
  - "Add a note in the B.3 README routes.md check that relative paths within the file are acceptable (consistent with B.2's 'relative path acceptable' language), so evaluators don't need to reason about the B.2/B.3 inconsistency manually."
