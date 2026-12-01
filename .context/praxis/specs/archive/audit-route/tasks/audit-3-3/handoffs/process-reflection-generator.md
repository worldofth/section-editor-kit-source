```yaml
agent_step: generator
tool_friction:
  - pattern: "Parity self-check revealed missing step ID on first authoring pass"
    detail: >
      After authoring Phase 1 and Phase 2 prose, ran the parity self-check from
      cross-source-parity-table.md. `rg -Fc 'step: recon'` returned 1 (in a prose
      sentence referencing the block name), but `step: step2-decision` returned 0.
      Had to edit Phase 1's opening paragraph to change `step ID: \`recon\`` to the
      verbatim YAML form `` `step: recon` ``, and edit Phase 2's opening to add
      `` (`step: step2-decision` per `audit-pipeline.yaml`) ``. Two Edit calls
      required after the initial authoring pass.
    count: 2

  - pattern: "Task tool unavailability — had to use manual recon execution path"
    detail: >
      The prompt instructs dispatching the recon subagent via the Task tool. The
      Task tool was not available in this execution context (ToolSearch confirmed it
      is not a deferred tool in this environment). The reality-test-protocol.md
      explicitly documents a "generator manually executes" fallback path, so execution
      proceeded via that path. No friction beyond the initial discovery; the fallback
      is well-documented.
    count: 1

  - pattern: "Line-number drift in parity-table row 11 (ADJUST vs REQUEST_CHANGES)"
    detail: >
      The static cross-source parity table listed Decision 3's options as "APPROVE /
      REQUEST_CHANGES / CANCEL". The live audit-step2-decision.md template uses
      `ADJUST` for Decision 3's option name (not `REQUEST_CHANGES`). Caught by
      reading the live template file; corrected before authoring Phase 2 prose.
      Classic static-briefing inaccuracy surfaced by the runtime-read protocol.
    count: 1

clean_runs:
  - "Predecessor handoff reads (audit-3-1 + audit-3-2) both matched briefing expectations exactly — stub headings, forward reference text, H3 convention all confirmed with zero drift."
  - "Phase 0 baseline command execution: all four command groups ran without error; all six files produced in one pass."
  - "Edit tool calls for Phase 1 and Phase 2 stub replacement both succeeded on first attempt — old_string matched byte-for-byte after reading the live file immediately before editing."
  - "Parity self-check grep commands (cross-source parity table § Discipline) all returned non-zero counts after the two fixing edits."
  - "File-existence verification (pre-publish check) all passed in one ls invocation."

suggestions:
  - >
    For the cross-source parity table: add a note that verbatim-grep identifiers like
    `step: recon` must appear in the YAML key form (not as `step ID: \`recon\``).
    The distinction between "naming a step ID in prose" and "citing the YAML key
    verbatim" caused the parity self-check to flag a gap that required two extra Edit
    calls. A note in the parity table's Discipline section would prevent this.

  - >
    For the reality-test prompt: explicitly document the Task-tool-unavailability
    fallback as a first-class alternative (not just an implied case). The current
    protocol.md text reads "the generator dispatches the recon agent itself using the
    Task tool" with the fallback buried in the "how to run" steps. Making the fallback
    explicit would reduce discovery friction.
```
