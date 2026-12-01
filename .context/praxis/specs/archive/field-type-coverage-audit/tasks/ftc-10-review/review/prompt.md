# Phase 10 Review — field-type-coverage-audit

You are the reviewer for Phase 10 of the field-type-coverage-audit spec. Phase 10's single task (ftc-10-1) is the audit closure: a two-pass independent re-walk of the field-type coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` confirming every previously-❌ cell is now ✅ or annotated. Phase 10 also optionally touched the addition-surface diagram if Phases 3–9 surfaced a new touchpoint.

This prompt adapts `templates/review/phase-review.md` with Phase 10-specific focus areas. The base template's three-section spine (Section 1 Code Findings, Section 2 Lesson Recommendations, Section 3 Template Catalogue Recommendations) is non-negotiable; the phase-specific guidance below layers on top of that spine, never under it.

## Context Loading

Load these in order:

1. **Task index**: `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` — identify ftc-10-1's status, deviations, lessons.
2. **Progress sessions**: `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml` — find session entries for ftc-10-1 and read the corresponding `.md` file(s).
3. **Task-creation handoff**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/task-creation-result.md` — understand what the task author intended.
4. **Generator handoff(s)**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-*.md` (latest iteration). This is the Pass 1 + Pass 2 record.
5. **Evaluator handoff(s)**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/evaluator-result-*.md` (latest passed iteration). The evaluator's Phase A audit is the reviewer's input.
6. **Process reflections**: any `process-reflection-*.md` files in `tasks/ftc-10-1/handoffs/`.
7. **Previous review check**: glob `.context/praxis/specs/field-type-coverage-audit/reviews/phase-10-review.md`. If present, this is a re-review.
8. **Spec**: `.context/praxis/specs/field-type-coverage-audit/spec.md` — sections "Acceptance Criteria" and "Implementation Phases > Phase 10".
9. **Git log + diff**: `git log --oneline` to find Phase 10's commit; `git diff <phase-10-start-commit>..HEAD` to see the changes.
10. **Lessons index**: `.context/praxis/lessons/index.yaml`; detail files for `two-pass-acceptance-audit` and `audit-procedure-as-template-deliverable` (the prescribed lessons).
11. **Config**: `.context/praxis/config/commands.json` — validation commands.
12. **In-spec exemplars for layout**: `.context/praxis/specs/field-type-coverage-audit/reviews/phase-7.5-review.md`, `phase-8-review.md`, `phase-9-review.md` — mirror the project's local review style and the three-section spine + phase-specific-appendix pattern these exemplars demonstrate.

## Phase 10-Specific Focus Areas

These focus areas inform **Section 1 (Code Findings)** of the review report. They are NOT separate top-level sections that compete with the spine; they are inputs to Section 1's severity-categorised findings.

### F1 — Two-Pass Audit Substantiveness

Read the generator handoff's "Pass 1 — Predecessor Claims" and "Pass 2 — Independent Verification" subsections.

- Was Pass 2 actually independent of Pass 1, or did the generator write a single combined read where the file evidence was shaped by what the briefing told them to expect?
- Does Pass 2 cite concrete commands (`ls`, `rg`, `Read`) and the observed results, or is it boilerplate ("all cells verified")?
- Did Pass 2 surface any disagreements with Pass 1? If yes, was the disagreement recorded as a Deviation requiring back-to-Phase-N retry (correct), or silently absorbed (a failure mode)?

Findings here surface as Section 1 entries with severity tied to impact (a boilerplate Pass 2 with no concrete evidence is Medium; a silent absorption of a Pass-2 disagreement is High).

### F2 — Cell-by-Cell Accuracy Spot-Check

This focus area is the foundation for Appendix A (the phase-specific appendix). Read the coverage table file. Pick 5–8 cells the generator handoff claims to have flipped from ❌ to ✅ and run the corresponding recipe from `tasks/ftc-10-1/generator/verification-recipes.md` independently. Compare the recipe result against the table's value.

- Any mismatch (table shows ✅ but recipe shows the file is still missing / wrong location) is a Critical finding — the coverage table is the deliverable; a wrong cell value is the canonical failure mode.
- Any verbatim match across all spot-checked cells is positive evidence and is recorded in the "What's Good" section.

Tabulate the spot-checks in Appendix A (below).

### F3 — Deviation-Note Discipline for Remaining ❌

The spec's AC#1 requires "no unexplained ❌". Confirm:

- The four intentional system absences (auto-uuid, migration-path, section-picker, tab) each have inline annotations explaining why (e.g., "intentional — system field, no picker exposure").
- The annotations are specific (not vague phrases like "by design" or "intentional").
- Any other remaining ❌ has an annotation explaining the reason or a back-to-Phase-N retry note.

Findings: a bare ❌ cell without annotation is High; a vague annotation is Medium.

### F4 — Changelog Entry Presence and Accuracy

The coverage table's frontmatter `changelog:` array should have a new entry for ftc-10-1 dated today (or close), explaining the closure rationale. Confirm:

```
rg -n "ftc-10-1" .context/praxis/diagrams/architecture/field-type-coverage.md
```

The entry should be the third entry (after the 2026-05-26 initial-table entry and the 2026-05-27 Phase-7.5 entry). The top-level `updated:` field should also be today's date.

Findings: missing changelog entry is High; stale `updated:` field is Medium.

### F5 — Addition-Surface Diagram Touchpoint Review

The spec authorised an optional touch of `.context/praxis/diagrams/architecture/field-type-addition-surface.md` if Phases 3–9 surfaced a new touchpoint. The generator handoff should record the decision (touched or not, and why).

- If touched: the touch must be bounded (no full rewrite). Read the diff and confirm the change is targeted (typically the Phase 7.5 group-split rename, the Phase 3 schema touchpoint, or the Phase 4 admin-notice touchpoint).
- If not touched: the handoff must state explicitly why (the diagram's touchpoint set still matches the table's column set).

Findings: a silent skip (handoff does not mention the diagram review) is Medium; an unbounded rewrite (the diagram diff is large and reshapes structure) is High.

### F6 — Closure Prose Accuracy

The coverage table's introductory prose should describe the table as the final closure state, not as a baseline. The pre-Phase-10 prose said "This table is a **baseline snapshot**…" — the post-Phase-10 prose should reflect that the audit has closed.

Findings: stale baseline-snapshot language is Low; prose that reverses meaning (claims the audit is open when it is closed) is Medium.

## Section-Spine Reminder

The three-section spine is non-negotiable. The focus areas above feed into Section 1 (Code Findings). Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations) follow Section 1 with their own first-class content.

For Section 2: assess whether the two prescribed lessons (`two-pass-acceptance-audit`, `audit-procedure-as-template-deliverable`) were applied effectively. The generator's "Lessons applied" section in the handoff is the self-report; the code evidence (the table file + the handoff structure) is the validator. Recommend weight adjustments or summary rewrites if the lessons' guidance is now demonstrably effective at scale across multiple specs.

For Section 3: this is the first occurrence of the markdown-only-audit-closure shape in praxis history. Assess whether `create-next-tasks` would benefit from a new catalogue entry (e.g., `generator/audit-closure.md`) that codifies the two-pass + per-touchpoint-recipe + changelog-discipline shape. A second occurrence in a future spec would warrant the catalogue entry; for this first occurrence, the recommendation may be "defer to second occurrence" with a note that the shape is worth watching.

## Validation

Phase 10's task has `validations: []`. There are no mechanical checks to run. The "Validation Results" section of the report should state "N/A — markdown-only deliverable, validations array is empty". Do not run validation commands; there are no commands prescribed for this task.

## Recommendation Decision

After analysis:

- **APPROVE** — the audit closure is sound. The coverage table accurately reflects the post-Phase-9 state. Any remaining ❌ has a specific annotation. The two-pass discipline was applied substantively.
- **REQUEST_CHANGES** — findings need fixing before the audit can be considered closed. Most likely shape: a vague annotation needs sharpening, a stale prose paragraph needs updating, or a missing changelog entry needs adding. These are inline-fix scope.
- **BLOCK** — a Critical finding makes the audit unclosable as-is. Most likely shape: a cell that the table claims is ✅ but the file evidence shows is still ❌, OR a Pass-2 disagreement that the generator silently absorbed. The most relevant predecessor task is the one that owned the gap; mark it `failed` and route back through work-next.

## Output Format

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-10-review.md`. The report follows the base template's structure:

```markdown
# Code Review: field-type-coverage-audit - Phase 10: Close the Audit

## Summary
[High-level overview of the closure outcome]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| .context/praxis/diagrams/architecture/field-type-coverage.md | +N/-M | PASS/WARN/FAIL |
| .context/praxis/diagrams/architecture/field-type-addition-surface.md | +X/-Y (if touched) | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| All | N/A | Markdown-only deliverable; validations array is empty |

## What's Good
[Positive aspects of the closure work]

---

## Section 1: Code Findings

### Critical (C)
[Severity-tagged findings from F1–F6]

### High (H)

### Medium (M)

### Low (L)

### Process Observations
#### Common Friction Points
#### Effective Patterns
#### Prompt Improvement Recommendations

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[Two prescribed lessons assessed]

### Suggested Actions
[Weight adjustments, summary rewrites, or "No suggestions — both lessons applied effectively"]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[ftc-10-1's task-creation-result assessed against execution outcomes]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ftc-10-1 | templates/base/standard-pipeline.yaml | 11 customisations | brief summary |

### Pattern Observations
[Patterns observed; one-task phase, so most "2+ tasks" rules are N/A]

### Specific Recommendations
[At minimum: assess whether 'audit-closure' is a catalogue-worthy generator template shape; defer or recommend]

---

## Phase 10-Specific Analyses

### Appendix A: Coverage Table Independent Re-Walk

Reviewer's independent spot-check of 5–8 random rows. Tabulate findings:

| Row (handle) | Column | Table value | Recipe used | Recipe result | Verdict |
|---|---|---|---|---|---|
| post-object | YAML location | pro ✅ | `ls site/.../pro/configs/field-types/post-object.yaml` | exists | AGREE |
| email | Kitchen-sink coverage | ✅ (free) | `rg -n 'type: email' tests/.../kitchen-sink-free.yaml` | 1 hit | AGREE |
| ... | ... | ... | ... | ... | ... |

Disagreements are Critical findings (carry into Section 1 as C{n}). Agreement across all spot-checks is positive evidence (recorded in "What's Good").

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale]
```

Honour the three-section spine verbatim. The Appendix A pattern follows the base template's "Phase-Specific Analyses" header, appearing after Section 3 and before the Recommendation block.
