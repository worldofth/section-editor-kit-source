agent_step: evaluator

tool_friction:
  - pattern: "ls color codes polluting audit_dir variable"
    detail: "The Phase R/Phase S bash blocks use `audit_dir=$(ls -d .context/praxis/audit/*-*/ | tail -1)` which picks up ANSI color codes from the ls output under this shell's LS_COLORS configuration. Paths with embedded escape sequences cause downstream ls/find calls to fail with 'No such file or directory'. Workaround: hardcode the audit path after inspecting the ls output. Fix: add `--color=never` to the ls invocation, or use `find .context/praxis/audit/ -maxdepth 1 -mindepth 1 -type d | tail -1` instead of ls."
    count: 1
  - pattern: "git stash permission denied for baseline-failure triage"
    detail: "Attempted `git stash && npm run lint && git stash pop` to confirm lint failures are pre-existing. The stash operation was permission-denied (modifies pre-existing uncommitted working tree state). Workaround: used git log history + git diff to confirm the failing files were not touched by the generator's diff. This alternative evidence is conclusive but requires more inference steps. Fix: pre-authorize `git stash` for evaluator agents when baseline-failure triage is needed, or provide a safer read-only baseline-check alternative (e.g. stash-less: check whether failing file is in the generator's diff)."
    count: 1

clean_runs:
  - "Parallel Read block at session start: read prompt.md + generator-result-1.md in a single message — both succeeded without retries."
  - "Parity self-check grep block (10 rg commands): all 10 ran in one Bash call, all returned ≥1 hit, no retries."
  - "All Phase S/P/Q/R grep commands (rg -F, rg -wF, rg -n) ran cleanly using direct string patterns — no regex escaping issues."
  - "git diff 670d3ae5 -- SKILL.md: returned complete diff showing only Phase 4 section changes. No ambiguity about what changed."
  - "Verifier file reads: both `verifier-barrel-files.md` and `verifier-error-handling-theater.md` read cleanly; shape verification was straightforward."

phase_r_friction:
  - "Verifier output shape verification was clean: the two verifier files had clear structure, unambiguous `verifier_status` fields, and well-populated `verifier_notes`. No edge cases to navigate."
  - "The `contradicted` discipline check was simple: grep for `verifier_status: contradicted` in the verifier files and confirm zero hits. The files used only `verified` status. No parsing ambiguity."
  - "A1/A2/A10 evidence sufficiency: the generator's Reality-Test Execution Notes were substantively written with specific numbers (workload counts, agent dispatch counts, file-read counts). This made the evidence grounding judgement easy — each verdict was backed by quantified observations, not just narrative claims."

a_verdict_evidence_quality:
  - "A1 evidence is adequate but thin by the generator's own acknowledgment. Only 2 findings were produced and no contradiction was exercised. The mechanism is demonstrated (verifier adds rationale notes, confirms true negatives), but the strength argument relies on theoretical value (future rapid-change codebases) rather than observed contradictions. Adequate for a first-iteration Confirmed; a richer test area (more findings, some from stale evidence) would move this from 'plausible' to 'demonstrated'."
  - "A2 evidence is concrete and comparative. The workload numbers (1 shell command + 0 file reads vs ~9 file reads + 2 detailed inspections) are specific and grounded in the actual test execution. The refinement note (pre-filter returned zero, so the efficiency benefit is at the maximum-efficiency end of the scale) is intellectually honest and does not undermine the Confirmed verdict."
  - "A10 evidence is strong for the single-area case. Dispatch counts are exact (4 total: 2 finders + 2 verifiers, 2 waves). The scaling argument (5 areas × 5 categories = 25+25 dispatches across 10 waves) is sound arithmetic. The per-area batching discipline is confirmed as tractable."

suggestions:
  - "The Phase R / Phase S bash template for evaluators should replace `ls -d ... | tail -1` with a color-safe alternative: either `ls --color=never -d ...` or `find .context/praxis/audit/ -maxdepth 1 -mindepth 1 -type d | sort | tail -1`. This would prevent the color-code variable pollution pattern that required the workaround."
  - "The baseline-failure triage procedure in the evaluator prompt should document a stash-free alternative: for each failing file, check `git diff <last-known-good-commit> -- <file>` to confirm the file is unchanged by the generator. This is less fragile than git stash (which modifies working tree state) and works without elevated permissions."
  - "The generator process reflection's suggestion about adding a Task-tool-unavailability note to the reality-test protocol is well-founded. The accidental skill invocation was caused by the prompt describing Task tool dispatch in executor mode without clarifying that the executor runs logic directly. A single sentence in the protocol would prevent the pattern-match confusion."
