agent_step: generator
tool_friction:
  - pattern: "Prerequisite handoff path mismatch — cef-review-full vs cef-8-review"
    detail: "The prompt says to read cef-review-full/handoffs/human-decision-result-*.md and check Gate 4 = READY before proceeding. That file shows Gate 4 = NOT_READY (correctly, at the time). The actual gate-opener was cef-8-review/handoffs/human-decision-result-1.md. The generator had to reason through whether to STOP (per prompt) or proceed (based on pipeline scheduling signal). The prompt's defensive check creates ambiguity for specs that expand after the initial full-spec review."
    count: 1
  - pattern: "rg absolute path required from Bash"
    detail: "The first rg verification call used an absolute path flag syntax that was rejected. Switching to a relative path from the working directory resolved it. The CLAUDE.md note about rg applies to project-relative invocations."
    count: 1
clean_runs:
  - "Read tool for all context files (active.yaml, completed.yaml, spec.md, templates) worked first-time with no retries."
  - "Edit tool for both YAML files succeeded on first attempt — old_string was unique and the surrounding context was unambiguous."
  - "date -u +%Y-%m-%d returned the correct value immediately."
  - "git diff --name-only confirmed exactly the expected two files modified, no scope creep."
suggestions:
  - "For the gate-check instruction in cef-final/generator/prompt.md: clarify that the cef-review-full NOT_READY verdict is superseded if subsequent pipeline stages (Phase 7, Phase 8, their reviews) have completed and cef-final was explicitly scheduled by a downstream documentation step. The check should say: 'if the MOST RECENT human-decision from ANY review task shows NOT_READY and no subsequent phases ran, STOP' — rather than anchoring exclusively to the cef-review-full file."
  - "For verification rg calls in prompts that mention using absolute paths: confirm with a note that rg should be run from the project working directory with a repo-relative path rather than an absolute path, to avoid the unrecognized flag error caused by path-parsing ambiguity."
