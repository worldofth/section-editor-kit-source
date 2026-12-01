agent_step: generator
tool_friction:
  - pattern: "Reading spec.md Assumption Validation Log rows required knowing exact line numbers in advance"
    detail: "The predecessor-output.md cited lines 61-88 for the AVL section. Had to use offset parameter on Read to get exactly those lines. The lines were accurate; no friction on the Read itself, but the two-step (Read full file vs offset-read) adds a coordination overhead when line numbers may have shifted."
    count: 1
clean_runs:
  - "All 6 new lesson detail files written on first attempt — template structure (six sections in order) was clear from the predecessor-output.md shape and the three sample lessons read upfront."
  - "Index edit (append 6 entries + increment total_lessons) succeeded on first Edit call — using old_string that included the entire bundle-rebuild entry as anchor was unambiguous."
  - "spec.md A2 / A8 / A10 edits all succeeded on first attempt — old_string anchors used the full row text from the Read output, making each Edit uniquely matched."
  - "Case-by-case decisions (Candidates 3, 4, 6, 7) were quickly resolved after reading the adjacent existing lesson files — the existing lessons were well-structured and the overlap or gap was apparent in one read."
  - "Glob tool confirmed handoffs/ directory existed before writing — no Write failures."
suggestions:
  - "For future Phase 8 generator prompts, the predecessor-output.md AVL section could include a note if lines have shifted since the briefing was authored — the line numbers cited were accurate here, but they could drift if spec.md is edited between briefing creation and task dispatch."
