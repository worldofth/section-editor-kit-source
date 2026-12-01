agent_step: evaluator
tool_friction:
  - pattern: "Generator handoff referenced a non-existent filename"
    detail: >
      The prompt instructed reading the generator handoff at
      `generator-result.md`, but the actual file was `generator-result-1.md`.
      The Read call for the non-numbered path would have failed; the correct
      file was identified from the parent instruction which specified
      `generator-result-1.md` as the context file to read.
    count: 1
clean_runs:
  - "Parallel read of active.yaml, completed.yaml, and tasks/index.yaml completed without friction on first attempt."
  - "YAML parse command (python3) returned OK on first run."
  - "Grep checks for S2 and S3 returned immediately with correct counts."
  - "git diff and git status commands both returned clear output on first call."
  - "evaluator-result template and process-reflection template located directly via Read — no search needed."
suggestions:
  - >
    The prompt's 'Read These First' section (item 1) references
    `generator-result.md` but the actual handoff convention appends an
    iteration number (`generator-result-1.md`). The prompt should use a
    glob reference or note the `-1` suffix pattern, e.g.,
    `generator-result-1.md (or generator-result-N.md for the current iteration)`.
  - >
    The S5 check instructs `git diff --name-only` as the scope boundary
    check, but the generator's process-reflection incorrectly claimed two
    files changed. A prompt addition to the generator side — explicitly
    requiring `git diff --name-only` to be run and its output quoted in the
    handoff — would make the scope boundary verifiable at read time rather
    than requiring the evaluator to discover the discrepancy.

# Template-fit observation (YAML-only evaluator adaptation):
#
# This is the first time the markdown-only evaluator template has been used
# for a pure YAML registry move. The standard template's mechanical-checks
# section (typecheck/lint/test/build/browser) maps awkwardly to a task with
# validations: [] — all five fields become not-applicable, which is noise.
#
# The per-phase narrative structure (S1–S5, P1–P2, Q1–Q4) that the prompt
# adds as an overlay works well, but the template's `status:` block doesn't
# have slots for phase results. Evaluators must embed phase results in YAML
# comments, which is functional but feels like a workaround.
#
# Suggested refinement for a future YAML-registry evaluator variant: add a
# `phase_results:` section alongside (or replacing) the mechanical `status:`
# block when validations is empty, with per-phase pass/fail fields. This would
# make the handoff self-documenting and machine-parseable without comment
# workarounds.
