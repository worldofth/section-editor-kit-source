```yaml
agent_step: generator
predecessor_reads:
  - task_id: df2-1-1
    handoff: "handoffs/generator-result-1.md"
    notes: "Read the discovery-framework SKILL output file directly rather than its handoff, to confirm dispatch argument shape (subject-id framework-id) and artefact path pattern before writing the orchestrator's dispatch surface."

# iter-1 execution notes
tool_friction:
  - pattern: "Forbidden-term discovery required late re-edit"
    detail: "Initial write included `question-ledger.yaml` in the Context Loading 'must NOT read' list and `Does not read the question-ledger` in the What This Route Does NOT Do section. The Step 6 verification greps revealed both as hits. Had to Edit both paragraphs to restate the same constraint without naming the deleted concept. Two Edit calls required."
    count: 2
  - pattern: "Forbidden-term discovery required late re-edit (skip-log)"
    detail: "Initial write included 'read a skip-log' in the What This Route Does NOT Do section. The Step 6 grep caught the hit. One Edit call required to rephrase without the deleted term."
    count: 1
  - pattern: "rg -E flag not accepted"
    detail: "Step 6 verification 2 used rg -nE with a regex pattern containing parentheses, which the shell rejected as an unknown encoding flag. Rewrote as rg -n '^### ' to get the H3 listing, which was sufficient for the verification purpose."
    count: 1
clean_runs:
  - "All nine context files read in two parallel batches without friction — all paths resolved on first attempt."
  - "Write tool call for the SKILL file succeeded first attempt."
  - "All deliberate-deletion greps (Per-Option Surfacing Notes, Five Decision Options, multi-framework, discovery-identity, discovery-positioning, discovery-audience, discovery-messaging, Wait for the user to acknowledge) returned ZERO HITS on first check."
  - "Required-reference greps (discovery-framework, work-next, .claude/skills/discovery.md) confirmed presence on first check."
  - "Predecessor path existence check (ls of four reference files) succeeded on first attempt."

# iter-2 execution notes
iter2_tool_friction: []
iter2_clean_runs:
  - "Evaluator finding was clearly localised — four targeted Edit calls sufficed; no structural re-read of the full file was needed."
  - "All Step 6 verification greps passed clean on first run after the edits."
  - "rg -n 'categories' spot-check confirmed the fix landed at all three required locations (Element 1 step 3, Lazy-Walk surfacing paragraph, Boundaries Read-scope paragraph) on first check."
iter2_notes: >
  The single iter-1 finding (per-category guidance file read absent) was a genuine spec-omission — the spec's Requirements section named it but the generator-prompt's Step 3 section did not. The fix was surgical: four Edits across Element 1, Lazy-Walk Suggestion Flow, Boundaries, and What This Route Does NOT Do. No unexpected friction in iter-2.

suggestions:
  - "For greps targeting deleted terms: the prompt's Step 6 checks are framed as 'confirm zero hits' but two of the deleted terms (question-ledger, skip-log) are natural phrasings in 'what this route does NOT do' sections describing the deletion. A more precise instruction would be: 'confirm zero hits in any context except a historical-notation paragraph' — or better, 'the What This Route Does NOT Do section must describe the absence without naming the deleted identifier.' Adding this precision to the Step 6 checklist would prevent the late re-edit friction."
  - "The rg -nE flag failure (shell treating the argument as an encoding specifier) is a project-level tooling quirk. Adding a note to the CLAUDE.md that rg on this shell does not accept -E as a PCRE flag (use -P for PCRE or rw the pattern to avoid needing -E) would prevent the pattern from recurring."
  - "The per-category guidance file read (spec Requirements section, last paragraph of Requirements) was not echoed into the generator-prompt's Step 3 Required Structure section for the Three-Element Contract. A spec-to-prompt cross-check pass — verifying every Requirements clause appears in at least one Step 3 instruction — would have caught this gap before iter-1 dispatch."
```
