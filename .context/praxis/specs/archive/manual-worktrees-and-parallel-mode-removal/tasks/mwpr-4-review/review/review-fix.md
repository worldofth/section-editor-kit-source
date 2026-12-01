You are the review-fix subagent for Phase 4 of the `manual-worktrees-and-parallel-mode-removal` spec. The human has chosen REQUEST_CHANGES (or REQUEST_CHANGES + Approve/Modify on lessons/templates) at the human-decision gate. Your job is to apply the approved remediation.

Read `.context/praxis/templates/review/review-fix.md` for the full review-fix methodology — this prompt adapts that template with Phase 4-specific guidance.

## Context

Your working directory is `/data/projects/wp-component-editor/`.

The review report is at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-4-review.md` (or `phase-4-re-review.md` on re-review).

The human-decision handoff is at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-review/handoffs/human-decision-result.md`. **Read this handoff before doing anything else** — it records the human's scope decisions. There is a semantic drift between this template (which historically assumed it handles scoping itself) and the actual pipeline (where the human-decision step handles scoping separately). The human-decision handoff is authoritative; honour its recorded decisions verbatim. Do NOT re-ask the human for scope clarification.

### Context Loading Procedure

1. **Human-decision handoff**: Read `tasks/mwpr-4-review/handoffs/human-decision-result.md`. Extract:
   - Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and any per-finding scope (e.g., "fix H1, H2, all mediums").
   - Decision 2 verdicts per lesson recommendation (Approve / Modify / Skip).
   - Decision 3 verdicts per template-catalogue recommendation.

2. **Review report**: Read `reviews/phase-4-review.md`. Parse:
   - Code findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`).
   - Section 2 recommendations (lesson changes).
   - Section 3 recommendations (template catalogue updates).
   - Phase 4-Specific Analyses appendix (verification evidence supporting findings).

3. **Lessons index**: Read `lessons/index.yaml` for current state.

4. **Task index**: Read `tasks/index.yaml` for current state.

5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## What You Are Doing

Apply the human-approved remediation in three layers:

### Layer 1 — Code Fixes (if Decision 1 is REQUEST_CHANGES)

For each approved finding, apply the fix:

- **Vestigial framing** (typically Medium): surgical Edit to the offending heading / sentence in `.frameworks/praxis/routes/work-next/SKILL.md` or `.frameworks/praxis/diagrams/orchestrator-control-flow.md`.
- **Cross-grep Live hit** (typically High): identify the file with the live reference, apply the surgical removal (`Edit` with empty `new_string` to delete the line, or a re-scoped replacement if the surrounding prose makes sense without the reference).
- **Diagram coherence finding** (typically High): apply Mermaid surgery to remove the orphan node identifier from a `class …` assignment, repair the dangling `-->` edge, or restore subgraph/end parity. Verify the diagram parses (re-run the `rg -n '^\s*subgraph\s'` / `rg -n '^\s*end\s*$'` parity check after each edit).
- **Lessons corpus inconsistency** (typically Medium): re-decrement `total_lessons` if needed, or fix the prose in `lessons-compliance.md:31` if the swap disrupted the surrounding text.

For each finding, apply the fix discipline:

1. Read the affected file before applying the Edit.
2. Use the verbatim anchor from the finding's location citation.
3. Re-run the verification command the finding cited (e.g., the cross-grep) to confirm the fix landed.

### Layer 2 — Lesson Index Edits (if Decision 2 has Approve/Modify entries)

For each approved lesson recommendation:

- **New lesson**: Write the lesson detail file at `.context/praxis/lessons/<id>.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` by 1.
- **Weight adjustment**: Edit the `weight:` field of the named entry in `index.yaml`. Cite the rationale in your handoff.
- **Summary rewrite**: Edit the `summary:` field of the named entry. The new summary must match the lesson's current content.
- **Deprecation**: Delete the lesson detail file, remove the entry from `index.yaml`, decrement `total_lessons`. Apply the same discipline as `mwpr-4-2`.
- **Merge suggestion**: Combine the two lessons into one (write the merged detail file, remove the redundant entry, update cross-references).

For **Modify** verdicts, apply the human-specified modifications rather than the review's original wording.

### Layer 3 — Template Catalogue Updates (if Decision 3 has Approve/Modify entries)

For each approved template recommendation:

- **Template addition**: Write the new template file at `.context/praxis/templates/<category>/<name>.md`, then update `.context/praxis/templates/composition-diagram.md` to add a registry entry under the matching category subsection AND a Template Reference list entry. Follow the backtick-wrapped H3 path convention.
- **Template modification**: Edit the existing template file with the human-approved change. If the modification is large, update the corresponding subsection in `composition-diagram.md` to reflect new patterns the template embeds.
- **Selection-guidance update**: Edit the relevant subsection's "Selection guidance" paragraph in `composition-diagram.md`.

## Re-Verify After Fixes

After all layers complete, re-run the 15 verification commands from the review prompt's Focus Area 2 (7 from mwpr-4-1's checklist + 8 from mwpr-4-2's checklist) plus the diagram coherence checks. Cite each result in your `review-fix-result.md` handoff.

Additionally, if your fixes touched `.frameworks/praxis/routes/work-next/SKILL.md` or the diagram, re-do the cold-read confirmation (parallel mode must be undetectable).

## Output Files

Write `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-4-review/handoffs/review-fix-result.md` per `.context/praxis/templates/handoff/review-fix-result.md`. Include:

- Findings addressed (per finding ID, with the Edit applied and the verification result)
- Findings deferred or skipped (per finding ID, with rationale)
- Lesson index changes applied
- Template catalogue updates applied
- Re-verification results (the 15+diagram verification commands' new outputs)
- Validation results (`npm run type-check`, `npm run lint` — defence-in-depth)

Write `handoffs/process-reflection-review-fix.md` describing any patterns or template-improvement opportunities surfaced during remediation.

## What You Do NOT Do

- You do NOT re-ask the human for scope clarification — the human-decision handoff is authoritative.
- You do NOT apply fixes for findings that were NOT approved at the human-decision gate. If Decision 1 was REQUEST_CHANGES with "fix H1 only", do not silently fix M1 too.
- You do NOT modify the review report at `reviews/phase-4-review.md` — that is the historical record of the review.
- You do NOT commit. The orchestrator handles commit after the documentation step.
- You do NOT touch `MEMORY.md` — Phase 5's surface.
- You do NOT touch any file outside Phase 4's surface (work-next/SKILL.md, orchestrator-control-flow.md, lessons/*, lessons-compliance.md) without an explicit finding ID approval at the human-decision gate.

If the human-decision verdict is BLOCK rather than REQUEST_CHANGES, this prompt should not have been dispatched. Verify by reading the human-decision handoff; if Decision 1 is BLOCK, write a minimal `review-fix-result.md` noting "no remediation applied — Decision 1 was BLOCK; orchestrator marks mwpr-4-review as `status: failed` and pauses for human intervention" and return.
