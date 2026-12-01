agent_step: evaluator
tool_friction:
  - pattern: "Anchored appendix-key parity grep returned zero hits in both files"
    detail: >
      The prompt instructs running `rg -n "^\s*(questions-deployed|lenses-touched|...):"` against
      both SKILL.md files to verify appendix-key parity. Both returned zero hits because the appendix
      keys appear in prose and bullet-list text (e.g. "  - `questions-deployed` — an array..."),
      not as YAML block keys with a colon directly following on the same line. The pattern anchors
      on leading whitespace followed by the key then a colon, which matches YAML block format but
      not the prose bullet format the files use. Had to fall back to an unanchored prose search to
      confirm key presence and ordering. The anchored pattern is structurally correct for YAML-body
      documents but not for these prose-description documents. Persisted across both iterations.
    count: 2
  - pattern: "H2 heading count discrepancy between prompt spec and actual file"
    detail: >
      The evaluator prompt specifies "exactly nine H2 headings." Both the new file and the
      pattern-source discovery-identity have exactly eight. Had to run the same H2 check against
      discovery-identity to confirm parity before deciding how to report the discrepancy. Extra
      verification step not prescribed by the prompt. Persisted across both iterations.
    count: 2
clean_runs:
  - "Phase gate language grep (`rg -in 'wait for user'`) returned clean results first attempt in both iterations."
  - "Frontmatter field grep returned all six expected fields on first attempt in both iterations."
  - "Portability grep returned zero hits on first attempt in both iterations — no retries needed."
  - "Stale-reference grep returned three 'identity' hits on first attempt; all interpretable without additional reads."
  - "Section H3 grep correctly returned eight headings (four phases + four elements) on first attempt in both iterations."
  - "Iteration 2: user-depth-flag parity verification was straightforward — targeted rg against both files confirmed verbatim match in a single pass."
  - "Iteration 2: Boundaries line citation verification was immediate — reading lines 176–184 confirmed all five prose lines matched the corrected handoff claims."
suggestions:
  - >
    For the appendix-key parity grep, the prompt pattern should use an unanchored search (no `^\s*`
    prefix) since the keys appear in prose bullet-list format, not YAML block format. The current
    pattern produces silent false-negatives that look indistinguishable from a file missing the
    keys entirely. A note in the prompt about expected grep format (prose vs. YAML block) would
    prevent this.
  - >
    The H2 heading count in the evaluator prompt ("exactly nine") should be updated to "exactly
    eight" to match both the pattern source and the new file. The existing note about the
    opening one-line role statement suggests an earlier version of the file may have had nine
    sections; the current count is eight in both files and the discrepancy creates unnecessary
    uncertainty during structural verification.
