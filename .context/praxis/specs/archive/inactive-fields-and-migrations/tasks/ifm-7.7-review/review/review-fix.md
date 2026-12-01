# Review Fix — Phase 7.7 remediation

This step executes the remediation scoped by the human-decision handoff. Adapts `templates/review/review-fix.md`; minimal phase-specific guidance below.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations/`. Review report: `reviews/phase-7.7-review.md`.

## Semantic-drift note

The base `review-fix.md` template was written as a standalone "read review, scope with human, execute" step before the human-decision step existed as its own pipeline stage. As of Phase 7.7, the human-decision handoff drives the scoping decisions — DO NOT re-ask the human for scoping in this step. Read the human-decision handoff at the start of execution and honour the recorded decisions verbatim.

This step receives both the review handoff (`from:review`) and the human-decision handoff (the orchestrator passes it at dispatch time). Use both:

- The review handoff carries the findings (full text, severity, identifiers)
- The human-decision handoff carries the scoping decisions (which findings to fix, which to skip)

If the two disagree (e.g., the human approved fixing M3 but no M3 finding exists in the review), surface the conflict and stop; do not silently broaden scope.

## Context Loading

1. **Review report**: read `reviews/phase-7.7-review.md`. Parse all findings by severity prefix (C/H/M/L), parse the Lesson Recommendations (Section 2), parse the Template Catalogue Recommendations (Section 3), parse the two phase-specific appendices for additional findings.
2. **Human-decision handoff**: read the handoff at the path the orchestrator passes. Extract the three decision verdicts (code findings, lessons, templates) plus any "Out-of-Scope Items Surfaced During Decision" section.
3. **Lessons index**: read `lessons/index.yaml`.
4. **Task index**: read `tasks/index.yaml` for current task state.
5. **Config**: read `.context/praxis/config/commands.json`.

## Execution paths

The base template's three-path framework applies:

- **Inline fix** — scoped findings affect 5 or fewer files; no tests need rewriting; no architectural changes; 1-3 findings
- **Task creation** — 4+ findings, or 6+ files affected, or requires architectural change, or context-window risk
- **Sub-phase creation** — work spans multiple interdependent tasks; warrants its own review cycle

For Phase 7.7 specifically:

- Findings on `ifm-7.7-1` refactor cleanup (Appendix A) are likely inline (one or two grep sweeps + targeted edit + re-sweep)
- Findings on `ifm-7.7-2` outcome decision (Appendix B) may require task creation if the wrong outcome was implemented — re-doing the diagnostic is non-trivial
- Findings on `ifm-7.7-3` are inline by definition (small surface)

Present the assessment with rationale; the human makes the final path decision.

## Lesson and template-catalogue updates

Apply approved Section 2 and Section 3 recommendations inline regardless of the code-fix path decision. These are metadata edits.

For new lessons (L-rec entries), follow the lessons-system convention: write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append entry + increment `total_lessons`.

For template recommendations (T-rec entries), Edit the named template file directly. Re-read the template before editing to confirm the line/section the recommendation targets has not drifted.

## Out-of-scope items

If the human-decision handoff's "Out-of-Scope Items Surfaced During Decision" section exists, do NOT remediate those items here. They are explicitly carved out for a future phase. Record them in the review-fix handoff for traceability but do not edit any source.

## Validation

After remediation, run the validation commands per `config/commands.json` to confirm the fix didn't regress:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
cd /data/projects/wp-component-editor/ && make test
cd /data/projects/wp-component-editor/ && npm run build
```

The fix scope determines which gates apply — re-run only the gates that the remediation touches.

## Output Format

Return your summary following `.context/praxis/templates/handoff/review-fix-result.md` (or the orchestrator-named handoff template). Capture:

- Scoping verdicts from the human-decision handoff
- Path decision (inline / task creation / sub-phase)
- Per-finding remediation: identifier, fix shape, files affected, validation result
- Lesson updates applied (per-recommendation status)
- Template updates applied (per-recommendation status)
- Out-of-scope items carried forward (verbatim list)
- Validation results post-remediation

The documentation step reads this handoff to record the review session and update task status.
