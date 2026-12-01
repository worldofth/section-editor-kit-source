```yaml
agent_step: generator
predecessor_reads:
  - task_id: "df2-1-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 read; confirmed discovery-framework SKILL has zero question-ledger hits post-iter-2 fix"
  - task_id: "df2-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2 read; confirmed discovery orchestrator SKILL has zero target-term hits"
tool_friction:
  - pattern: "Inventory gap discovery requiring inline adjudication"
    detail: "The frozen inventory stated synthesise-foundation/SKILL.md had 1 question-ledger hit. At sweep time rg returned 3 hits (lines 179, 191, 199). Two additional hits (lines 191 and 199) were present pre-sweep but not counted. Resolved by applying the catalogue's paragraph-deletion semantics to all three; no ambiguity about the correct disposition. Similarly, category-retrospective's skipped-frameworks pre-sweep count was listed as 0 but rg returned 1 hit — this required more careful adjudication because the catalogue limits skipped-frameworks rewrites to two specific surfaces, and this hit was a field-name in a key-enumeration list, not one of the two named surfaces. Surfaced in Deviations per the 'halt and surface' discipline."
    count: 2
  - pattern: "Init SKILL sequential edit line-number drift"
    detail: "The init-coordinated-edits.md referenced line numbers (372, 559, 638, 648, 675, 685-686) captured at task-creation time. After the File-5-of-9 block deletion (which removed ~30 lines), subsequent line numbers shifted. Applied the handoff-runtime-read discipline: re-anchored edits against textual landmarks (heading text, surrounding prose) rather than trusting the line numbers. The 'nine' reference in the Copy seed section header (line ~531 pre-deletion) was not named in the coordinated-edits file but was a natural consequence of Edit 2's arithmetic consistency and was caught by re-reading the section."
    count: 1
  - pattern: "Per-file grep loop across 6 target files × 4 tokens"
    detail: "After each file edit, ran 4 bare-form rg commands (question-ledger, skip-log, skipped-frameworks, multi-framework) against the edited file. That is 24 post-edit grep calls across 6 files, plus 4 full-tree verification greps at sweep completion. All ran cleanly on first attempt; no retries needed. The pattern is repetitive but each call takes minimal tool overhead."
    count: 24
clean_runs:
  - "git rm .context/discovery/templates/question-ledger.yaml succeeded on first attempt with no sandbox denial"
  - "All Edit tool calls succeeded on first attempt; no 'old_string not found' failures across 20+ edits to 5 files"
  - "File heading renumbering in init SKILL: all 8 replace_all=false Edit calls landed cleanly; post-edit rg -n '### File . of .' confirmed exactly 8 headings all ending 'of 8'"
  - "Pair-symmetry verification: both pairs (init File 2 ↔ session.md; init File 8 ↔ preferences.yaml) verified byte-identical on first read without requiring any remedial edits"
suggestions:
  - "For the inventory gap in synthesise-foundation (3 hits vs 1 counted): the frozen inventory's pre-sweep hit counts should use rg -c (count) rather than manual inspection to ensure all occurrences on all lines are captured. The two missed hits at lines 191 and 199 both contained 'question ledger' as a quoted phrase in a boundary/scope enumeration list — a pattern easy to miss when manually scanning for the first occurrence."
  - "For the category-retrospective skipped-frameworks inventory gap: the frozen inventory should include a note distinguishing 'key-name reference in field-enumeration list' from 'documented concept surface'. The current catalogue semantics for skipped-frameworks name two surfaces but do not explicitly exclude field-enumeration lists, which puts the generator in the 'halt and surface' path rather than a clean sweep. A one-line clarification in the catalogue ('key-name references in artefact-reading field-enumeration lists are not in-scope surfaces') would remove the ambiguity."
  - "For the init 'nine inline files' reference in the Copy seed content section: the init-coordinated-edits.md named 11 numbered edits but did not include the copy-section 'nine' as Edit 2's target. Adding 'Also update the "After writing the nine inline files above" sentence in the Copy seed section header to read "eight"' as a bullet under Edit 2 would prevent this from appearing as a Deviation."
```
