agent_step: generator
tool_friction:
  - pattern: "H2 count parity violation from adding ## Boundaries section"
    detail: "Added a ## Boundaries section to expand line count across all five templates, then discovered it broke the eight-H2 parity contract. Required running `sed -i` to demote all five instances from ## to ### simultaneously before re-verifying."
    count: 1

  - pattern: "Line count below 100-line target requiring multiple expansion rounds"
    detail: "Initial template drafts landed between 56–88 lines — below the 100-line target. Required three rounds of expansion (adding ### Boundaries content, adding Do NOT bullets, adding Inputs bullets, expanding existing paragraphs) before all five files reached exactly 100+ lines. Each round required a wc -l check to confirm progress."
    count: 3

  - pattern: "Single-line edits not incrementing line count"
    detail: "When appending sentences to existing paragraph lines using Edit, the line count does not increase (text appends to the same line). Took two such edits before realising I needed to add genuinely new lines (new bullets or new paragraphs on their own lines) rather than extending existing ones."
    count: 2

clean_runs:
  - "All five Write calls succeeded first try with no errors."
  - "The `sed -i 's/^## Boundaries$/### Boundaries/'` command correctly replaced all five instances across all five files in a single bash call."
  - "All schema-parity verification greps (rg -c, rg -n, rg -cF, rg -nF) ran without errors and returned expected values on first attempt after corrections."
  - "The pre-authoring ls probes all resolved as expected: forward-dependency files absent, predecessor handoffs present, catalogue files present."

suggestions:
  - "For the H2-parity violation: the prompt should warn explicitly that any content added to expand line count must use H3 or lower headings, not H2. The prompt states the eight-H2 set is the parity surface but does not warn that adding H2s for 'extra' sections breaks it."
  - "For the line-count expansion loop: the prompt's size budget (100-180 lines) could note that dense markdown files (code blocks, dense prose) can reach 100+ lines with fewer blank-line-separated sections than a sparse file. A line-density caveat would reduce the expansion loop iterations."
