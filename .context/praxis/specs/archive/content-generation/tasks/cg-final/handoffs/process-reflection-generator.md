agent_step: generator
predecessor_reads:
  - task_id: "cg-review-full"
    handoff: "tasks/cg-review-full/handoffs/human-decision-result-1.md"
    notes: "load-bearing — carries the gate's resolution of the A3/A5 closure question (reading (a)) that the Closure Disposition section transcribes"
  - task_id: "cg-review-full"
    handoff: "reviews/full-spec-review.md"
    notes: "Appendix E (AVL Closure Disposition) and Appendix C (AC Closure Re-Affirmation) are the authoritative grounding source for spec.md's new section and the completed.yaml summary"
tool_friction:
  - pattern: "Edit old_string mismatch on a large multi-paragraph append"
    detail: "First attempt to append the completed.yaml entry failed with 'String to replace not found in file' despite the anchor text (the file's last six lines) being copy-derived from the Read output. Re-ran the same Read region's exact tail via Bash (tail + cat -A, then xxd) to confirm the bytes were plain ASCII with no hidden characters, then retried with the same old_string in isolation (no unrelated context) and it succeeded — the likely cause was the anchor string being embedded inside a much larger old_string/new_string pair on the first attempt, not a byte-level encoding issue. Narrowing the anchor to the minimal unique tail line resolved it immediately."
    detail_note: "Also proactively rewrote em-dash characters in the new completed.yaml summary as plain hyphens after this friction, to avoid any risk of the same tool-call mismatch recurring on a subsequent edit to the same file (precautionary, not confirmed as the original cause)."
    count: 1
  - pattern: "Large-file truncation on completed.yaml"
    detail: "completed.yaml is 924 lines / >25000 tokens; the first Read call truncated at line 763 with a system-reminder to call again with an offset. A second Read with offset=764 retrieved the remainder (including the most recent full-shape reference entry, marketing-framework, needed to confirm the five-key shape and in-place path convention)."
    count: 1
clean_runs:
  - "All four verification rg -F commands (completed.yaml >=1 match, active.yaml 0 matches, spec.md '## Closure Disposition' 1 match, diagram status implemented=1/prescriptive=0) returned the exact prompt-specified results on first run."
  - "The diagram edit's duplicate-changelog-avoidance branch (extend today's existing entry vs add a new one) was straightforward to resolve — the file already carried a 2026-08-04 entry from cg-6-1, so the closure clause was appended to that entry's reason rather than creating a new dated row, per the prompt's explicit either/or instruction."
  - "active.yaml turned out to hold exactly one entry (content-generation), so the 'leave specs: [] if it was the only entry' branch applied cleanly with no ambiguity about what counts as 'preserve other entries.'"
suggestions:
  - "For future spec-closure (cg-final-shaped) tasks appending a large summary block to completed.yaml, recommend anchoring the Edit's old_string to the shortest unique trailing line of the file (not a large multi-line block) on the first attempt — it is both more likely to match exactly and faster to debug if it doesn't, per the tool_friction entry above."
