agent_step: evaluator
predecessor_reads:
  - task_id: "dvr-1-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "The deliverable under evaluation — read in full before independently re-running every grep it claimed, per the task prompt's 'verify independently, do not trust the handoff's' instruction."
tool_friction:
  - pattern: "Large evaluator/generator template reads hit the 25k-token truncation cap"
    detail: "Reading `templates/generator/skill-implementation.md` (433 lines) and `templates/evaluator/prompt-markdown-only.md` (638 lines) both truncated on the first Read (partial views at ~358-395 lines). The section needed from skill-implementation.md (the new standing note at line 71) fell inside the first page, so no re-read was needed there. For prompt-markdown-only.md the target bullet (line 410, the new Voice-conformance anti-pattern grep) fell past the truncation boundary; switched to `git diff` on that file instead of a second paginated Read, which surfaced the exact new hunk in one call and was faster than a targeted offset Read would have been."
    count: 1
clean_runs:
  - "All `rg -n` / `rg -ni` structural greps (voice.yaml|voice-rulebook per file, the 'four' sweep, the truthfulness-pin grep, the content-phase-review.md touch-check) returned exactly the expected results first attempt, matching the generator's claims byte-for-byte where re-checked independently."
  - "`git diff` on each of the three template files was the fastest way to both confirm edit-site coherence (Phase C level 1) and read the new text verbatim (Phase S), rather than diffing a full Read against the handoff's quotes."
  - "Cross-referencing the Discipline 5 banned-term list and the docs tone-by-context quote against the live `voice.yaml` (read once, full file, no truncation) was a direct side-by-side comparison with no ambiguity."
suggestions:
  - "For future markdown-only evaluator tasks touching `templates/generator/skill-implementation.md` or `templates/evaluator/prompt-markdown-only.md` (both now well past the 25k-token single-Read cap), prefer `git diff <file>` over a full Read when the task is verifying a specific known edit — it lands the exact new hunk without a pagination round-trip, and this task's evaluator prompt already named the git-diff check for content-phase-review.md so extending it to the edited files themselves was a natural fit."
