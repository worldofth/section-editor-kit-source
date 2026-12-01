# Evaluator Process Reflection — iter-1

agent_step: evaluator
predecessor_reads:
  - task_id: "df2-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for understanding what was implemented and the claimed deviations; read at the start of the session alongside the evaluator prompt."
tool_friction:
  - pattern: "rg -nE flag parsing failure"
    detail: "First attempt at S4 used `rg -nE '^### Phase [0-9]+'` — rg complained about the -E flag being treated as an encoding option. Fixed by using bare `rg -n '^### Phase [0-9]'` (PCRE not needed for this pattern; rg uses PCRE2 by default)."
    count: 1
  - pattern: "git diff --stat returned no output for the deliverable"
    detail: "S1 check ran `git diff --stat HEAD~10..HEAD -- .frameworks/discovery/routes/discovery/SKILL.md` expecting to see the rewrite in commit history. Returned empty output because the rewrite is uncommitted (only in the working tree). Resolved by running `git status` which confirmed the file appears as modified. No blocking issue — the modified status is the correct S1 signal for an in-progress task."
    count: 1
clean_runs:
  - "All deliberate-deletion anti-pattern greps (S6) ran in a single chained Bash call with no failures — zero hits confirmed cleanly."
  - "Required positive-pattern greps (S7) confirmed in a single chained call — all returned hits as expected."
  - "S8 predecessor-artefact existence check passed with a single `ls` call covering all five paths."
  - "Phase Q anti-pattern check (`rg -n 'anti-pattern'`) located the dispatcher and friction anti-pattern naming in Element 2 on the first attempt."
  - "Scope containment check (S9) was a single `git status` call — output was clean and unambiguous."
suggestions:
  - "For S1, clarify the expected git diff target when the generator leaves the rewrite uncommitted. The current phrasing 'the file should appear in git diff --stat against recent commit history' assumes the file is committed; an uncommitted working-tree modification is the normal state when the evaluator runs before the commit step. The prompt could add: 'If `git diff --stat HEAD~N..HEAD` returns empty, confirm via `git status` that the file appears as modified in the working tree — that is the correct in-progress signal.'"
  - "The rg -E flag failure (treating -E as encoding not extended regex) is a recurring friction point. Evaluator prompts that include rg -E examples could note the -E flag is not needed — rg uses extended regex by default."

---

# Evaluator Process Reflection — iter-2

agent_step: evaluator
predecessor_reads:
  - task_id: "df2-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Primary load-bearing read — describes the three targeted edits made to address the iter-1 finding."
  - task_id: "df2-2-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Read to understand the iter-1 finding in detail and confirm all prescribed fix locations were addressed by iter-2."
tool_friction:
  - pattern: "rg -E flag alias conflict (recurring)"
    detail: "S4 check again attempted with `rg -nE '^### Phase [0-9]+'` in the prompt's example commands — the alias environment treats -E as encoding, not extended regex. Replaced with `rg -n '^### Phase [0-9]'` on first attempt, succeeded immediately. Same friction as iter-1; recurring pattern."
    count: 1
  - pattern: "Working directory prefix omitted on first S1 ls call"
    detail: "First S1 Bash call (`ls .frameworks/discovery/routes/discovery/SKILL.md`) was issued without the `cd /data/projects/wp-component-editor/ &&` prefix. The shell cwd was already the project root so the command succeeded, but the prefix was absent. Subsequent calls explicitly used the project root as the implicit working directory."
    count: 1
clean_runs:
  - "All nine anti-pattern deliberate-deletion greps (S6) chained in one Bash call, zero hits confirmed cleanly on first attempt."
  - "S8 predecessor-artefact ls call covered all five paths in one invocation, passed cleanly."
  - "rg -nF 'discovery/categories' confirmed the iter-2 fix locations (lines 72 and 88) in one call."
  - "git show f7bf8040: H2 extraction for P1 v1 spine comparison succeeded on first attempt."
  - "All Phase Q qualitative checks were readable directly from the SKILL already loaded in context — no additional file reads required."
suggestions:
  - "The rg -E prompt examples continue to cause the same encoding-flag failure in iter-2 as in iter-1. A one-line note in the evaluator prompt's Search-Tool Discipline block — 'rg uses PCRE2 by default; never use -E' — would eliminate this friction permanently across all future evaluator runs."
