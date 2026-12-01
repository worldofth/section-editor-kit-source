agent_step: generator
predecessor_reads:
  - task_id: "lpl-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Re-confirmed (not re-read in full) via evaluator-result-1.md's Pass 2 code citations against src/preview/preview.ts, which independently corroborated this task's iter-1 claims — no new drift found. Iter-2 is a targeted mermaid-syntax fix; the lifecycle-semantics content this handoff drove was not touched."
  - task_id: "lpl-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Same as above — the evaluator's Pass 2 independently re-verified the guide's Reference Implementation Walkthrough and L1/L2 sections against app.js and confirmed no drift; iter-2 made no edits to guide content sourced from this handoff."
  - task_id: "lpl-4-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Unchanged from iter-1; no re-read needed since iter-2's scope is confined to the two diagram files' mermaid fences, not the guide's L1 framing."
tool_friction:
  - pattern: "iter-1's mermaid-parse self-check was never run (only the text-based rename-residue grep was)"
    detail: "The task prompt's acceptance-gate self-checks did not include an explicit mermaid-cli parse invocation, so iter-1 shipped two newly-authored Note/message strings containing HTML-entity-escaped angle brackets (&lt;div data-section-id&gt;, &lt;section...&gt;) and two newly-authored strings containing literal semicolons — both syntax shapes the mermaid-cli lexer rejects, even though they read as valid prose and passed every text-level self-check iter-1 did run. The evaluator caught this with an actual `npx @mermaid-js/mermaid-cli` invocation per file. Iter-2 fixed all four occurrences (2 in live-update-cycle.md, 2 in initial-load-sequence.md) by using raw unescaped angle brackets and replacing semicolons with em dashes/commas, then re-ran mermaid-cli directly against both files (exit=0, clean SVG output for both) before writing this handoff, rather than trusting a text-level re-inspection."
    count: 1
clean_runs:
  - "Both targeted Edit calls against the diagram files applied cleanly on the first attempt — no old_string mismatches, since the evaluator's line-anchored quotes from its Phase 0 output matched the live file content exactly."
  - "Re-running all seven of the original acceptance-gate self-checks (rename residue, guide identifiers, marker convention, README link target, diagram frontmatter, lint gate, surface containment) after the fix reproduced iter-1's clean results unchanged — confirms the fix was scoped to exactly the four mermaid-syntax defects with no collateral edits."
  - "npx --yes @mermaid-js/mermaid-cli ran successfully against both files on the first invocation post-fix (exit=0 each), matching the evaluator's own validated-fix reproduction."
suggestions:
  - "For the 'mermaid-parse self-check was never run' friction: future task prompts authoring or refreshing mermaid sequenceDiagram content should include an explicit acceptance-gate self-check invoking `npx --yes @mermaid-js/mermaid-cli -i <file> -o /tmp/<name>.svg` per touched diagram file, not just a text-level rename-residue grep — mermaid's lexer rejects HTML entities and literal semicolons inside Note/message text in ways no prose read or markdown linter catches, and this is now a two-time-observed defect shape (4 occurrences in one file pair) worth a standing self-check rather than a per-task evaluator catch."
