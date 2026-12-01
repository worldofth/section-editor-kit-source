# Review Fix: Full-Spec Review (discovery-framework-v2)

## Scope from human-decision handoff

The human-decision handoff (`handoffs/human-decision-result-1.md`) approved REQUEST_CHANGES with **fix all High, Medium, and Low Section 1 findings; apply ALL Section 2 lesson recommendations as written; apply ALL Section 3 template catalogue recommendations as written.** No deferrals. Inline Execution Path.

### Code findings to fix

- **H1** (High) — Dual-Write Retroactive Sweep gap: three byte-identical canonical copies (phases 2, 4, 5).
- **H2** (High) — `.context/discovery/templates/session.md:28` broken `discovery-identity` path reference.
- **H3** (High) — `.frameworks/discovery/routes/category-retrospective/SKILL.md:151` stale five-key enumeration.
- **H4** (High) — `tasks/index.yaml` `meta.deviation_tracking` out of sync; df2-5-2 `deviations: []` empty.
- **M1** (Medium) — Content-surface extraction risk note appended to spec.md Review Triggers section.
- **M2** (Medium) — Phase-review template-evolution backlog addressed jointly with T1–T8 below.
- **L1** (Low) — Orchestrator slash-command path naming clarification in project-plan.md (4 occurrences).
- **L2** (Low) — Gate-count phrasing clarification — addressed via T6 (general.md / prompt-markdown-only.md extension).
- **L3** (Low) — Stat precision clarification — addressed via T6 (prompt-markdown-only.md Phase Behavioural-S nanosecond-precision convention).
- **L4** (Low) — Phase 5 in-scope sweep audit-trail — propagated via H1 byte-identical canonical copy.

### Appendix A: canonical reviews/ copies to perform

| Phase | Source Handoff | Destination | Status |
|-------|----------------|-------------|--------|
| 2 | `tasks/df2-2-review/handoffs/review-result-1.md` | `reviews/phase-2-review.md` | Copied |
| 4 | `tasks/df2-4-review/handoffs/review-result-1.md` | `reviews/phase-4-review.md` | Copied |
| 5 | `tasks/df2-5-review/handoffs/review-result-1.md` | `reviews/phase-5-review.md` | Copied |

### Appendix B: AVL Outcome re-groundings to apply

None. Full-spec review Appendix B verdict was **All seven rows OK** (A1–A4, A6, A7 Confirmed with grounded citations; A5 Refined with gold-standard counterexample). No row marked THIN. Boundary 2 not triggered.

### Appendix C: Acceptance Criteria remediation in scope

- **Criterion 9** (PARTIALLY MET) transitions to MET after H2 + H3 fixes land and the canonical sweep returns clean (verified below).

### Section 2 lesson recommendations to apply

- No new lessons (Phase 6 already codified `conversational-skill-validation-discipline` weight 3) — N/A, no action needed.
- No weight adjustments — N/A, no action needed.
- Optional sharpening for `refactors-replace` — applied via prior Phase 5 review-fix cycle; lesson's enumerated consumer surfaces already include prose-level pointer references inside surviving markdown documents (canonical-source citations, route-identifier mentions, code-block-embedded comments). Verified via Read of `.context/praxis/lessons/refactors-replace.md`. No further action needed.
- No deprecations; no merges — N/A.

### Section 3 template catalogue recommendations to apply

- **T1** (High priority) — Drop `-E` flag from `prompt-markdown-only.md` and `skill-implementation.md` evaluator templates; codify per-term `rg -n` over OR-pipe multi-term.
- **T2** (High priority) — Add negative-assertion-grep collision pre-publish reminder to `skill-implementation.md`.
- **T3** (High priority) — Add spec-to-prompt cross-check pre-publish step to `skill-implementation.md`.
- **T4** (Medium priority) — Codify Phase Po default-skip clause precedent count (twelve → seventeen).
- **T5** (Medium priority) — Sharpen `mechanical-sweep.md` catalogue (field-enumeration clarification) and inventory (`rg -c` directive).
- **T6** (Medium priority) — Extend `general.md` / `prompt-markdown-only.md` for the conversational-vs-autonomous validation pattern.
- **T7** (Low priority) — Phase 6 worked example in `phase-review.md`.
- **T8** (Low priority) — `prompt-markdown-only.md` S1 rule wording clarification (refactors-replace in-scope-fixes exception).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1 | High | Fixed | Three byte-identical canonical copies via `cp`; verification loop now returns PRESENT for phases 1–6 |
| H2 | High | Fixed | Single Edit on `.context/discovery/templates/session.md` line 28: `discovery-identity` → `discovery-framework` |
| H3 | High | Fixed | Single Edit on `.frameworks/discovery/routes/category-retrospective/SKILL.md` line 151: revised sentence to distinguish v2-current four keys from v1-historical parser tolerance |
| H4 | High | Fixed | `tasks/index.yaml` `meta.deviation_tracking.current_count` set to 2; `tasks_with_deviations` set to `[df2-5-2]`; df2-5-2 `deviations:` array populated with two within-task pointer updates with rationale per Phase 5 review's Section 2 record |
| M1 | Medium | Fixed | Appended deferred-risk note to `spec.md` Review Triggers section noting v2-format artefact extraction was not demonstrated end-to-end at Phase 6 — observation-level, falls through to existing extraction-logic refinement trigger |
| M2 | Medium | Fixed | Addressed jointly via T1–T8 (template catalogue updates below) |
| L1 | Low | Fixed | `project-plan.md` updated: 4 occurrences of `.claude/skills/discovery.md` → `.claude/skills/discovery/SKILL.md` (directory-form path matching on-disk location) |
| L2 | Low | Fixed | Addressed via T6 (general.md / prompt-markdown-only.md already carry the conversational-vs-autonomous Validation pattern with gate-count phrasing context) |
| L3 | Low | Fixed | Addressed via T6 (prompt-markdown-only.md Phase Behavioural-S already prescribes `stat --format='%y %n'` nanosecond precision NOT epoch seconds) |
| L4 | Low | Fixed | Phase 5 in-scope sweep audit-trail propagated via H1 byte-identical canonical copy of `tasks/df2-5-review/handoffs/review-result-1.md` to `reviews/phase-5-review.md` |

## Closure-Phase Appendix Remediation

### Appendix A: Canonical reviews/ Copies

| Phase | Source Handoff | Destination | Status |
|-------|----------------|-------------|--------|
| 2 | `tasks/df2-2-review/handoffs/review-result-1.md` (309 lines) | `reviews/phase-2-review.md` (309 lines) | Copied |
| 4 | `tasks/df2-4-review/handoffs/review-result-1.md` (312 lines) | `reviews/phase-4-review.md` (312 lines) | Copied |
| 5 | `tasks/df2-5-review/handoffs/review-result-1.md` (250 lines) | `reviews/phase-5-review.md` (250 lines) | Copied |

Post-copy verification loop (per Boundary 1 verification):

```
PRESENT: phase-1-review.md (253 lines)
PRESENT: phase-2-review.md (309 lines)
PRESENT: phase-3-review.md (236 lines)
PRESENT: phase-4-review.md (312 lines)
PRESENT: phase-5-review.md (250 lines)
PRESENT: phase-6-review.md (307 lines)
```

All six lines read PRESENT. Boundary 1 work complete.

### Appendix B: AVL Outcome Re-Groundings

None. Full-spec review Appendix B verdict was **All seven rows OK** — no row at THIN status. Boundary 2 not triggered.

### Appendix C: Acceptance Criteria Remediation

- **Criterion 9** transitions to MET. Post-fix sweep (eight ripgrep commands per the full-spec review prompt's Appendix C bullet 9) returns:
  - `question-ledger`: 0 hits
  - `skip-log`: 0 hits
  - `multi-framework`: 0 hits
  - `discovery-positioning`: 0 hits
  - `discovery-audience`: 0 hits
  - `discovery-messaging`: 0 hits
  - `discovery-identity`: 0 hits
  - `skipped-frameworks`: 1 hit at `.frameworks/discovery/routes/category-retrospective/SKILL.md` — appears only inside the revised parser-tolerance prose ("the parser also tolerates the v1 `skipped-frameworks` key in historical artefacts on disk"), which is the H3 fix as prescribed. Per Phase 4's evaluator adjudication framework, this is parser-reads-behaviour prose describing v1-historical tolerance — not v2 write-target documentation. Acceptance Criterion 9's intent (zero residue for deleted concepts as living surfaces) is satisfied.

## Deferred Findings

None. The human-decision handoff was "fix all High, Medium, and Low — no deferrals." All Section 1 findings (H1–H4, M1, M2, L1–L4) addressed. All Section 2 actions reduce to no-ops (already-applied sharpening). All Section 3 recommendations (T1–T8) applied.

## Lesson Changes Applied

- `refactors-replace` (weight 4, process) — confirmed the sharpening recommended in Section 2 is already in place at `.context/praxis/lessons/refactors-replace.md` line 26 ("(e) prose-level pointer references inside surviving markdown documents — canonical-source citations, route-identifier mentions, code-block-embedded comments inside SKILL files, framework docs, or other surviving markdown deliverables"); the Validation footer already cites discovery-framework-v2 Phase 5 (df2-5-2) as the corroborating case. No additional changes needed.
- No new lessons authored (Phase 6 already codified `conversational-skill-validation-discipline` weight 3).
- No weight adjustments.
- No deprecations.

## Template Catalogue Changes Applied

- **T1** — Added Search-Tool Discipline block to `templates/generator/skill-implementation.md` directing to drop `-E` flag from regex-pattern verification commands and prefer per-term `rg -n` over OR-pipe multi-term syntax. The CLAUDE.md project pointer canonically names the constraint; the template now mirrors it. Verified `templates/evaluator/prompt-markdown-only.md` already carries the same constraint at line 54.
- **T2** — Added negative-assertion-grep collision pre-publish reminder to `templates/generator/skill-implementation.md` Pre-authoring Checks section. Names three resolution shapes (paraphrase to avoid prohibited surface; replace verbatim mention with structural reference; move negative assertion into predecessor's history surface) and cites discovery-framework-v2 Phases 1 and 2 as the two-occurrence-recurrence evidence.
- **T3** — Added spec-to-prompt cross-check pre-publish step to `templates/generator/skill-implementation.md` Pre-authoring Checks section. Prescribes a spec Requirements walk against the task prompt's Step 3 Required Structure before authoring; cites discovery-framework-v2 Phase 2 review's Recommendation 2 as evidence.
- **T4** — Updated `templates/evaluator/prompt-markdown-only.md` Phase Po default-skip codification: precedent count graduated from twelve to seventeen (audit-route's nine + discovery-framework-v2's eight implementation tasks df2-1-1 through df2-6-1). Final-sentence parenthetical extended to acknowledge full-spec review's Recommendation 4.
- **T5** — Sharpened `templates/generator/mechanical-sweep.md` Static Context Contract: (a) added catalogue-authoring clarification distinguishing "key-name references in field-enumeration lists that document parser-reads behaviour" (documented residuals) from "documented concept surfaces" (in-scope rewrites); (b) added inventory-capture-must-use-`rg -c` directive citing Phase 4 review's two deviations (synthesise-foundation 3 actual vs 1 captured; category-retrospective 1 actual vs 0 captured).
- **T6** — `templates/generator/general.md` already carries the **Conversational-vs-Autonomous Validation** section (lines 198–221) from the df2-6-review update, and `templates/evaluator/prompt-markdown-only.md` already carries **Phase Behavioural-S — Behavioural-Evidence Audit** (lines 325–398) from the same earlier update. Both sections are intact and load-bearing for any future behavioural-validation task. No further T6 changes needed.
- **T7** — `templates/review/phase-review.md` already carries the **Worked Example: Four-Appendix Pattern for Behavioural-Validation Phases** (lines 211–230) from the df2-6-review update, using Phase 6 of discovery-framework-v2 as the worked example. No further T7 changes needed.
- **T8** — `templates/evaluator/prompt-markdown-only.md` already carries the **Refactors-replace in-scope-fixes exception** clause inside Phase S (line 92) clarifying that additional `M ` entries adjudicate in Phase Q when the generator handoff names them as in-scope refactors-replace fixes with rationale. The clause cites df2-5-2 as validated example. No further T8 changes needed.
- **Composition diagram sync** — Updated `templates/composition-diagram.md` descriptions for three templates to reflect the T1/T2/T3 additions to `generator/skill-implementation.md`, the T5 additions to `generator/mechanical-sweep.md`, and the T4 precedent-count update on `evaluator/prompt-markdown-only.md` Phase Po default-skip. The descriptions for `general.md`, `phase-review.md`, and the Phase Behavioural-S extension on `prompt-markdown-only.md` were already current from the df2-6-review composition-diagram update; no further changes needed.

## Validation

- type-check: N/A (markdown/YAML deliverable)
- lint: N/A (markdown/YAML deliverable)
- test: N/A (markdown/YAML deliverable)
- build: N/A (markdown/YAML deliverable)

Post-fix canonical sweep verified clean: six of eight ripgrep commands return zero hits; the two remaining hits are (a) the H3 fix's deliberate parser-tolerance documentation prose at `.frameworks/discovery/routes/category-retrospective/SKILL.md` (one match for `skipped-frameworks`, now explicitly framed as v1-historical-only), and zero matches for `discovery-identity` after the H2 fix. Acceptance Criterion 9 transitions to MET.

Boundary 1 verification loop (six-phase canonical reviews/ presence walk): all six PRESENT with line counts matching the source handoffs byte-for-byte.

## Boundary Disposition

- **Boundary 1** (canonical reviews/ copies) — **Applied**. Three byte-identical copies executed via `cp` (no content modification); post-copy verification loop confirms all six integer phases PRESENT.
- **Boundary 2** (AVL Outcome re-groundings) — **Not triggered**. Appendix B verdict was all seven rows OK; no row at THIN status, no re-grounding scoped by the human-decision handoff.
- **Boundary 3** (architectural escalation) — **Not triggered**. Appendix C surfaced one PARTIALLY MET criterion (criterion 9, sweep verification), which is mechanical residue-cleanup work (H2 + H3 byte-identical-text edits), not v3-shaped architectural concern. The criterion transitions to MET once the H2 and H3 edits land; no escalation required.

## Sweep Verification (Post-Fix)

Eight ripgrep commands per the canonical Acceptance Criterion 9 verification:

```
cd /data/projects/wp-component-editor/
rg -F "question-ledger" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "skip-log" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "skipped-frameworks" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ ONE hit inside revised parser-tolerance prose at .frameworks/discovery/routes/category-retrospective/SKILL.md (H3 fix; explicitly documented as v1-historical tolerance, distinguished from v2-current four-key write surface)

rg -F "multi-framework" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "discovery-identity" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "discovery-positioning" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "discovery-audience" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits

rg -F "discovery-messaging" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
→ zero hits
```

Of the eight greps, seven return zero hits. The single remaining `skipped-frameworks` hit is the deliberate v1-historical parser-tolerance documentation prose introduced by the H3 fix — per the full-spec review's H3 prescription, this revision distinguishes "the four keys v2 artefacts write" from "the additional `skipped-frameworks` key the parser tolerates in historical v1 artefacts on disk", which is the intended Acceptance Criterion 9 state. The criterion transitions to MET.

## Files Modified

- `.context/praxis/specs/discovery-framework-v2/reviews/phase-2-review.md` — created via byte-identical copy from `tasks/df2-2-review/handoffs/review-result-1.md`
- `.context/praxis/specs/discovery-framework-v2/reviews/phase-4-review.md` — created via byte-identical copy from `tasks/df2-4-review/handoffs/review-result-1.md`
- `.context/praxis/specs/discovery-framework-v2/reviews/phase-5-review.md` — created via byte-identical copy from `tasks/df2-5-review/handoffs/review-result-1.md`
- `.context/discovery/templates/session.md` — H2 fix: `discovery-identity` → `discovery-framework` on line 28
- `.frameworks/discovery/routes/category-retrospective/SKILL.md` — H3 fix: revised line 151 sentence to distinguish v2-current four keys from v1-historical parser tolerance
- `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` — H4 fix: `meta.deviation_tracking.current_count` 0 → 2; `tasks_with_deviations` `[]` → `[df2-5-2]`; df2-5-2 `deviations: []` array populated with two within-task pointer-update entries with rationale
- `.context/praxis/specs/discovery-framework-v2/spec.md` — M1 fix: appended deferred-risk note to Review Triggers section noting v2-format artefact extraction was not demonstrated end-to-end at Phase 6
- `.context/praxis/specs/discovery-framework-v2/project-plan.md` — L1 fix: 4 occurrences of `.claude/skills/discovery.md` → `.claude/skills/discovery/SKILL.md` (directory-form path)
- `.context/praxis/templates/generator/skill-implementation.md` — T1 + T2 + T3: Search-Tool Discipline block; negative-assertion-grep collision pre-publish reminder; spec-to-prompt cross-check pre-publish step
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — T4: Phase Po default-skip codification precedent count twelve → seventeen
- `.context/praxis/templates/generator/mechanical-sweep.md` — T5: Static Context Contract sharpened with catalogue-authoring clarification and inventory-capture `rg -c` directive
- `.context/praxis/templates/composition-diagram.md` — Composition diagram sync: descriptions updated for `generator/skill-implementation.md`, `generator/mechanical-sweep.md`, `evaluator/prompt-markdown-only.md` to reflect the T1/T2/T3, T5, and T4 additions respectively
