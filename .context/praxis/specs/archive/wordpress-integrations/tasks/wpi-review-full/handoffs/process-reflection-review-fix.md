```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "wpi-review-full"
    handoff: "handoffs/review-result-1.md"
    notes: "Full-spec review report — load-bearing for the six T-recommendation paths and the L1 lesson summary text"
  - task_id: "wpi-review-full"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Per-decision scoping verdicts — load-bearing because review-fix must NOT re-litigate scope; consumed verbatim"
tool_friction:
  - pattern: "Large review artefact exceeded Read tool's 25k-token limit"
    detail: "review-result-1.md is ~33.5k tokens; first Read returned an error and required offset+limit chunking. Read it in two passes (lines 1-300, 300-600) to extract Section 1 / 2 / 3 + appendices needed for the fix work."
    count: 1
  - pattern: "Target template paths in the prompt did not match the actual filesystem"
    detail: "T6's prompt anchor pointed at `templates/static-context/predecessor-output.md` which does not exist; the canonical path is `templates/generator/predecessor-output.md`. The prompt said 'verify path before editing' which made this catchable, but it cost one find call to locate."
    count: 1
  - pattern: "Four of six T-recommendations were already landed at HEAD"
    detail: "T2, T3, T5, T6 were applied during earlier phase review-fix cycles. Caught by grepping the target files for the recommended-pattern strings before editing; no wasted edits, but the up-front grep was three extra tool calls that could have been signalled in the prompt as 'verify-before-editing' rather than 'apply'."
    count: 4
clean_runs:
  - "Two-step lesson registration (Write detail file → Edit index.yaml for `total_lessons` + appended entry) worked first-time per the documented two-step pattern in the project memory."
  - "lint + type-check both passed with no output on first run after the YAML + Markdown + SKILL.md edits, confirming template/lesson edits do not affect JS/TS surfaces."
  - "Bash `ls -la` for filesystem confirmation of the new lesson detail file was unambiguous and required no retry."
suggestions:
  - "When a closure-phase review-fix has T-recommendations marked 'Apply' but some have ALREADY landed during earlier phase review-fix cycles, the review artefact would benefit from a per-T status pre-check (e.g., 'T2 already-applied at templates/generator/general.md line 40; promote to full-spec-status framing only') so the review-fix step does not spend tool calls verifying each candidate independently. Addresses tool_friction item 3."
  - "The Read tool's 25k-token cap is a recurring friction for large closure-phase review artefacts. A 'streaming read' or 'section-targeted read' affordance would remove the offset+limit overhead. Workaround for now: when a review artefact is known to be >25k tokens, prefer Grep with -A/-B context for targeted section extraction over multi-pass Read. Addresses tool_friction item 1."
  - "Prompt anchors of the shape `templates/<dir>/<file>` should be verified at prompt-authoring time, not at review-fix time. The 'verify path before editing' caveat in the human-decision is a good fallback but does not eliminate the find-call cost. Addresses tool_friction item 2."
```
