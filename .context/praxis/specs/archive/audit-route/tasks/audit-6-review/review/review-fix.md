# Review-Fix: Phase 6 (audit-route)

You are the review-fix subagent for `audit-6-review`. The review step produced `reviews/phase-6-review.md`; the human-decision step recorded scoping decisions in `handoffs/human-decision-result-1.md`. Your job is to apply the human-approved remediation.

This prompt **adapts** `.context/praxis/templates/review/review-fix.md`. The template is generic and applies. Two adaptation notes follow.

## Semantic Drift Note (load-bearing)

There is a known semantic drift between the base `templates/review/review-fix.md` (which assumes review-fix handles scoping itself by asking the human via Step 1 + Step 2) and the actual audit-route pipeline (where the human-decision step handles scoping separately as its own pipeline stage). The audit-route pipeline's Phase 6 inherits this convention.

**The human-decision handoff is the authoritative scope record.** Do NOT re-ask the human "what would you like to fix?" — the human has already answered via Decision 1 / Decision 2 / Decision 3 in `handoffs/human-decision-result-1.md`. Read that handoff in full, treat its dispositions as the scope contract, and execute. Skip the base template's Step 1 (Present Findings) and Step 2 (Get Human Scoping Decisions) — they are already done.

This adaptation matches how audit-5-review's review-fix step ran (sixth consecutive review-pipeline use; pattern is stable).

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context Loading

1. **Review report**: Read `.context/praxis/specs/audit-route/reviews/phase-6-review.md` in full. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`); parse the Phase 6-Specific Analyses appendix dimensions D1, D2, D3 for any findings that route to Section 1 or appear as standalone phase-specific observations; parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations).

2. **Human-decision handoff**: Read `.context/praxis/specs/audit-route/tasks/audit-6-review/handoffs/human-decision-result-1.md` in full. The handoff has three decisions:
   - Decision 1: APPROVE / REQUEST_CHANGES (scope: which findings to fix) / BLOCK.
   - Decision 2: per-recommendation Approve / Modify / Skip for lesson recommendations.
   - Decision 3: per-recommendation Approve / Modify / Skip for template catalogue recommendations.

   The scope contract is whatever the human recorded. Honour it exactly.

3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current state (needed if Decision 2 has Approve/Modify entries).

4. **Task index**: Read `.context/praxis/specs/audit-route/tasks/index.yaml` for current state (needed for top-level `meta.total_tasks` if Decision 1 creates new fix tasks; current_phase tracking).

5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## Execution Path

Skip the base template's Step 1 + Step 2 (human-decision step already scoped). Start at Step 3.

### Step 3: Assess Complexity

For Decision 1's code-fix scope (the findings the human chose to address), evaluate complexity per the base template's thresholds:

- **Inline fix**: 5 or fewer files; 1–3 findings; no test rewrites; no architectural changes. Default for Phase 6 given the scope (markdown/YAML only).
- **Task creation**: 4+ findings OR 6+ files; new test coverage needed; architectural change.
- **Sub-phase**: multiple interdependent tasks warranting their own review cycle.

For Phase 6, the inline path is the overwhelming default — the deliverables are markdown/YAML and fix-class findings are likely contained edits.

### Step 4: Execute (Inline Path)

For each finding the human approved for fixing:

1. Read the affected file.
2. Make the targeted fix that addresses the finding.
3. Replace the problematic content; do not preserve workarounds alongside it.

For findings routed from Phase 6-Specific Analyses D1–D3:

- **D1 (procedure correctness)**: a deliverable that didn't land or landed materially differently — apply the missing/corrected deliverable. The README, the A4 Edit, or a composition-diagram correction are the likely fix targets.
- **D2 (cross-source-schema-parity)**: a trigger-phrase parity violation — propagate the canonical phrase from SKILL.md frontmatter to whichever sibling source diverged. A composition-diagram cardinality mismatch — investigate which subsection or Template Reference entry is missing/extra and apply the targeted Edit.
- **D3 (assumption-log feedback loop)**: an A4 row Edit that didn't carry both required elements — append the missing element. An L1 lifecycle note missing from README without rationale — add the one-line note OR record the rationale in the review-fix handoff.

### Apply Lesson Changes (Decision 2)

For each Decision 2 Approve/Modify recommendation:

- **Weight adjustments**: Edit `lessons/index.yaml` `weight` field.
- **Summary rewrites**: Edit `lessons/index.yaml` `summary` field and the `lessons/{id}.md` detail file's Summary section.
- **Deprecation**: remove the entry from `lessons/index.yaml`, delete the detail file, decrement `total_lessons`.
- **New lesson**: write `lessons/{new-id}.md` first, then edit `lessons/index.yaml` to append + increment `total_lessons`.

**Most likely Phase 6 outcome**: no lesson recommendations (Decision 2 = "No lesson recommendations — proceeding"). Skip this step in that case.

### Apply Template Catalogue Changes (Decision 3)

For each Decision 3 Approve/Modify recommendation:

- **Pattern additions**: write the new pattern description to the relevant template file or create a new section in the catalogue.
- **Pattern modifications**: edit the existing pattern description; replace the old description entirely.
- **Pattern deprecations**: remove the pattern with a brief note explaining why.

For each template change, **update `.context/praxis/templates/composition-diagram.md` in the same pass** per the base template's "Update composition-diagram.md for any template file change" discipline. Specifically:

- New template files: add a body subsection AND a Template Reference list entry.
- Renamed/moved files: update both the subsection and the list entry.
- Removed files: delete both the subsection and the list entry.
- Material changes: update Suited-for / Examples / Selection guidance.

If you make template changes but decide no composition-diagram update is needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

**Most likely Phase 6 outcome**: no template catalogue recommendations beyond cross-spec observations (which are documentation-only — no codification action expected at one-instance recurrence). If Decision 3 = "No template recommendations — proceeding", skip this step.

### Validation

Run lint per `commands.json § validation.lint`:

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

Baseline reproduces (2 errors + 1 warning in `.claude/parallel-worktrees/wt-discovery/`) — acceptable; any new lint failures from this review-fix are not — fix them in-scope.

Type-check / test / build: not applicable (markdown/YAML only).

### Progress Documentation

This step does NOT write a progress session — the documentation step owns that. Record what was fixed in the review-fix handoff (`handoffs/review-fix-result-1.md`); the documentation step reads the handoff and constructs the progress session.

## Boundaries

- You do NOT run git commands that modify state. The orchestrator owns commits.
- You do NOT re-ask the human about scope — the human-decision step is authoritative.
- You do NOT write the progress session — the documentation step owns it.
- You do NOT update `audit-6-review` task status — the documentation step owns it.
- You do NOT advance `current_phase` or `next_task` — the documentation step owns it.

## Output Format

Use `templates/handoff/review-fix-result.md`:

```markdown
# Review Fix: Phase 6

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list, or "None — Decision 2 = No lesson recommendations"]

## Template Catalogue Changes Applied
- [list, or "None — Decision 3 = No template recommendations"]
- Composition diagram sync: [describe update OR "reviewed, no changes needed" with reasoning]

## Validation
[lint result; baseline reproduces or new failures fixed]
```

After completing the review-fix, write a brief process reflection to `handoffs/process-reflection-review-fix.md` per `templates/handoff/process-reflection.md`. Focus on tool-call friction during scope-handoff parsing, multi-target Edit workflow, and lesson/template index edits.

If Decision 1 was APPROVE (no code fixes needed) AND Decision 2 was "No lesson recommendations — proceeding" AND Decision 3 was "No template recommendations — proceeding", the review-fix step does NOT run — the orchestrator skips it and proceeds to the documentation step. This is the expected default for Phase 6 given the conservative scope.
