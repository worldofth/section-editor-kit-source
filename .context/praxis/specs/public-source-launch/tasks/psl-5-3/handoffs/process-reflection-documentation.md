```yaml
agent_step: documentation
predecessor_reads:
  - task_id: "psl-5-3"
    handoff: "handoffs/runbook-result-1.md"
    notes: "load-bearing: Deviations (D1, D2), the quoted Block B step 2 fence, per-site values, the For psl-5-review and For psl-6-1 lines"
  - task_id: "psl-5-3"
    handoff: "handoffs/verify-result-1.md"
    notes: "load-bearing: verdict pass, precondition script output, served-text diff table, For psl-5-review and For psl-6-1 lines"
  - task_id: "psl-5-1"
    handoff: "progress/session-034.md:143 and progress/session-035.md:55,69 (notes addressed to psl-5-3)"
    notes: "inbound sweep found three copies of two notes; each closed with a per-row re-read"
tool_friction:
  - pattern: "Re-carrying 12 long open notes verbatim"
    detail: "Retyping each long note by hand would risk drifting the body text, so I wrote a session placeholder and a small Python script (scratchpad) that copied the 12 lines from session-035, swapped only the trailing newest-token citation, and flipped the three psl-5-3 copies in place. Worked first time; the script also asserted each source line began with the open token."
    count: 1
  - pattern: "Extracting fences by heading for bash -n"
    detail: "An awk pipeline that splits the Block B section into numbered fence files worked first time; the as-run fence diff (placeholders swapped back with sed) printed nothing."
    count: 1
  - pattern: "Stale line numbers in the handoff"
    detail: "I wrote the chapter line numbers (90-101) from the pre-edit view, found the real ones (95-106) with rg after the edit, and corrected the handoff. Locate lines after an edit, not before."
    count: 1
clean_runs:
  - "Reading the two deviation.md ranges (1-301, 302-135) and shell-hazards.md with the Read tool before any Bash call."
  - "Edit calls on tasks/index.yaml and progress/index.yaml after Read; yaml.safe_load parse and the template's derive command both ran clean."
  - "vitest check-prefix-sweep and check:prefix --include-docs both exit 0 on the first run after the chapter edit."
suggestions:
  - "The prompt could say how many copies the inbound sweep returns (three, from the origin session-034 plus two re-carries in session-035), since the Step 3d note expects the count to exceed a stated number."
  - "A shared helper for 're-carry notes from the newest session with an updated citation' would save the hand-written script on every documentation step."
```
