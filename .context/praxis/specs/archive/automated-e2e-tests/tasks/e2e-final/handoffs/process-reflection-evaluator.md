agent_step: evaluator
tool_friction:
  - pattern: "rg pattern in evaluator prompt did not match actual file structure"
    detail: "AC 3 Pass 2 command used `^  - name: automated-e2e-tests` (two-space indent, nested list pattern). The actual entry is a top-level `- name:` at column 0. The command returned zero output, requiring a follow-up search with `^- name: automated-e2e-tests` to locate the entry. Required reading the full completed.yaml to confirm the entry's correct position and shape."
    count: 1
  - pattern: "Scope-containment third-file investigation required multiple commands"
    detail: "git diff --stat HEAD showed three files. Resolving whether the third file (handoffs/index.yaml) was a generator scope violation or orchestrator infrastructure required: (a) reading the diff content, (b) checking git log for the file, (c) reading a prior task's handoffs/index.yaml to establish the precedent pattern, (d) reading the prior task's commit diff to confirm the orchestrator-writes-at-commit-time pattern. Four tool calls to resolve one scope-containment question."
    count: 1
clean_runs:
  - "YAML parse verification ran first-attempt with exit 0 on both files — no friction"
  - "AC 1 sequencing pre-check: rg pattern matched immediately, ls confirmed file existence, status field readable in one read"
  - "AC 4 date verification: `date -I` + `rg completed:` tail -1 pattern worked cleanly first-attempt"
  - "Handoff loading: both the prompt and generator-result loaded on first Read call without path errors"
  - "Schema-parity comparison: Reading completed.yaml in one pass covered all five modern precedents and the new entry — no re-reads needed"
suggestions:
  - "For AC 3 Pass 2, the evaluator prompt's rg pattern should use `^- name:` (no leading spaces) to match top-level completed.yaml entries. The current `^  - name:` pattern (two-space prefix) matches nested list items and would fail on any correctly-shaped modern entry. Suggested fix: replace `rg -n \"^  - name: automated-e2e-tests\"` with `rg -n \"^- name: automated-e2e-tests\"`."
  - "For AC 6 scope-containment, the evaluator prompt's third-file investigation instruction (the 'narrow to two target files' and 'complementary check' procedure) is well-structured, but adding a note that `handoffs/index.yaml` modifications from the orchestrator are expected during the pre-commit window (citing the pipeline's two-step pattern: orchestrator writes index, then commits everything atomically) would reduce the investigation burden from 4 tool calls to a pattern-recognition check."
