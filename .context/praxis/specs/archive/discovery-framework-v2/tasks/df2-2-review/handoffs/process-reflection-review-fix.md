```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "df2-2-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Read for L1 finding precise location (line 125 of the orchestrator SKILL) and the structural-sweep verification command list."
  - task_id: "df2-2-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Authoritative scope — REQUEST_CHANGES restricted to L1 only; all process observations explicitly OUT OF SCOPE; do not touch `.claude/skills/discovery/SKILL.md` itself."
tool_friction:
  - pattern: "rg -nE flag rejected as encoding"
    detail: "First attempt to run the Step-2 verification sweeps via Bash used the prompt's literal `rg -nE '^### Phase [0-9]+'` and `rg -nE '^### Element [0-9]+'` commands. The shell aliases grep to rp and the `-E` flag is treated as an encoding selector — the call failed with `unknown encoding: ^### Phase [0-9]+`. Same `-E` friction the review report's Section 1 Process Observations names recurring across Phase 1 and Phase 2. Reran via the Grep tool with bare patterns (`^### Phase [0-9]` and `^### Element [0-9]`); succeeded immediately."
    count: 1
clean_runs:
  - "Single targeted Edit on line 125 of `.frameworks/discovery/routes/discovery/SKILL.md` — exact-string replacement succeeded first attempt; no re-read or context expansion needed because the review report named the line and the exact prose verbatim."
  - "Grep tool for post-fix sweeps (anti-pattern absence, positive-pattern presence, H2/H3 spine inspection) — all returned cleanly first attempt with bare patterns."
  - "git diff -- .claude/skills/discovery/SKILL.md returned empty first attempt — dispatch surface untouched confirmation took one call."
suggestions:
  - "The review-fix prompt's Step 2 verification command list reproduces the same `rg -nE` patterns the project's CLAUDE.md and the review report itself document as broken in this shell environment. Convert to bare-pattern form (`rg -n '^### Phase [0-9]'`) in `.context/praxis/templates/review/review-fix.md` and any Phase-N-specific review-fix prompt that copies the convention. This is the same recommendation Phase 1's review and Phase 2's review both surfaced at the template level; the recurrence inside review-fix prompts is a new occurrence worth recording."
```
