# Review — ifm-7.7-review: Phase 7.7 phase review

You are the reviewer for Phase 7.7 of the `inactive-fields-and-migrations` spec. You adapt `templates/review/phase-review.md` for this single-phase review. Read the parent template before drafting — it carries the review methodology, severity categorisation, validation discipline, task design assessment, and the three-section spine that this prompt extends.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations/`.

## The three-section spine — non-negotiable

The review report has three equally prominent sections, in this order, followed by the final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These are the spine. They are not ornamental, not optional, not subordinate to one another. The Output Format scaffold below honours the spine verbatim. The downstream human-decision step presents three sequential decision gates, one per section — a report missing Section 2 or Section 3 leaves Decisions 2 and 3 with nothing to populate.

Empty sections still keep their headings. "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear in the report.

## Phase 7.7 context

Phase 7.7 was carved out via lightweight create-tasks (no spec/plan amendment) on 2026-05-19 after three bugs surfaced during ifm-7.6-review's human-decision step. The three implementation tasks plus this review task mirror the Phase 7.5 / 7.6 post-closure carve-out pattern. Origin and architectural framing are captured in `tasks/ifm-7.6-review/handoffs/human-decision-result-1.md` under "Out-of-Scope Items Surfaced During Decision".

The three implementation tasks:

- **ifm-7.7-1** — Mass-migration content-type handle dropdown — refactor `SectionHandleSelect` into generalised `ScopeHandleSelect`. Refactor pattern (refactors-replace cross-task contract-shift extension). Architectural decision: where the content-type handle catalogue comes from (three-outcome framework).
- **ifm-7.7-2** — Mass-migration content-type preview zero-results. Diagnostic-first cross-stack work. Architectural decision: which of three outcomes (registry / lostValues / wrapper-discrimination) applies. Browser-gate is agent-browser against the live premium docker site.
- **ifm-7.7-3** — InactiveFieldsPanel accordion border-b-0 regression. Small (30min) triage-first fix. Multi-instance sweep across both rendering surfaces.

## Context Loading Procedure

Follow `templates/review/phase-review.md` Context Loading Procedure, scoped to phase 7.7:

1. **Task index**: read `tasks/index.yaml`; identify the four phase-7.7 entries (ifm-7.7-1, ifm-7.7-2, ifm-7.7-3, ifm-7.7-review) — note IDs, statuses, complexity, deviations, lessons fields
2. **Progress sessions**: filter `progress/index.yaml` for sessions whose `task_id` matches a phase-7.7 task; read each matching `.md` file
3. **Task-creation handoffs**: read `tasks/ifm-7.7-1/handoffs/task-creation-result.md`, `tasks/ifm-7.7-2/handoffs/task-creation-result.md`, `tasks/ifm-7.7-3/handoffs/task-creation-result.md` for task author intent
4. **Previous review check**: glob `reviews/phase-7.7-review.md` and `reviews/phase-7.7-re-review.md`; if either exists, this is a re-review
5. **Git history**: `git log --oneline` to find the phase-7.7 commits; identify start and end
6. **Git diff**: scope the diff to phase-7.7 commits
7. **Lessons**: read `lessons/index.yaml` for summaries; read detail files for the lessons prescribed in each task's `lessons` array
8. **Config**: read `config/commands.json` for validation commands

## Phase-7.7-specific focus areas

Beyond the standard review dimensions (security, type safety, logic correctness, pattern consistency, performance, test coverage), Phase 7.7's three tasks deserve focused attention:

### ifm-7.7-1 focus

- **Refactor completeness**: was `SectionHandleSelect.tsx` fully deleted? Does the cleanup sweep in the generator handoff match the diff? (Cross-Task Contract-Shift Cleanup Audit applies.)
- **Architectural decision**: which outcome did the generator pick for the content-type catalogue source (A: reuse, B: extend sections-ranked, C: new endpoint)? Was the choice evidence-supported? Were the rejected outcomes named with rationale?
- **Portal-container threading**: does the new ScopeHandleSelect mount Radix Select correctly under the page-level PortalContainerProvider? (Portal-Container Audit applies.)
- **Playwright coverage**: do both scope tabs have e2e tests? If a helper was extracted to `tests/e2e/utils/`, was the extraction threshold (2+ consumers) honoured? (Cross-Spec Helper Divergence Audit applies.)

### ifm-7.7-2 focus

- **Diagnostic discipline**: did the generator run the four-step diagnostic protocol (`architectural-question.md`) before drafting any fix? Are the diagnostic findings recorded verbatim (post enumeration result, `_wce_data` shape, REST response, React reconcile trace)?
- **Outcome decision**: which outcome (A: registry / B: lostValues / C: wrapper-discrimination) did the generator pick? Is the choice evidence-supported? Were the rejected outcomes named with one-sentence rationale per rejection?
- **Scope containment**: did the fix scope EXACTLY to the chosen outcome, or did it opportunistically broaden to other outcomes? Multi-outcome fixes without explicit escalation are a process finding.
- **Cross-source parity** (if Outcome B): does a new fixture case in `tests/fixtures/migrations/parity-cases.json` cover tabs-nested content-type-scope? Do both Vitest and PHPUnit produce byte-identical output? Are the TS and PHP runner code shapes byte-symmetric?
- **Live-user-reproduction discipline**: was the browser-gate agent-browser (correct) or Playwright (lesson violation)? Was a Playwright spec authored inside this task (out-of-scope per lesson)?
- **Working-tree user-repro preserved**: is the working-tree diff on `main.yaml` still present? Reverting it removes the live regression fixture.

### ifm-7.7-3 focus

- **Triage discipline**: did the generator identify the regression locus (A / B / C / no-op) with concrete evidence at HEAD?
- **Scope containment**: 30min cosmetic fix; diff should be narrow (1-3 files typically). Any broader changes are findings.
- **Multi-instance verification**: does the regression-guard test assert at the component level (covering both top-level and per-section surfaces) or only at a specific consumer?
- **No-op legitimacy**: if the generator reported the no-op outcome, is the evidence supporting "no regression at HEAD" concrete (Vitest snapshot, DOM assertion)? A manufactured fix that papered over no actual regression is a finding.

## Analysis dimensions

Standard dimensions from the parent template apply. In addition, run these audits where applicable:

- **Cross-Task Contract-Shift Cleanup Audit** (ifm-7.7-1) — sweep `SectionHandleSelect` identifiers across src, tests, dist
- **Portal-Container Audit** (ifm-7.7-1) — three-part contract for Radix overlay consumers
- **Cross-Spec Helper Divergence Audit** (ifm-7.7-1 if a helper landed) — extraction threshold
- **Cross-source schema parity audit** (ifm-7.7-2 if Outcome B) — fixture coverage + runner symmetry
- **Live-user-reproduction discipline check** (ifm-7.7-2) — no Playwright spec in this task; working-tree repro preserved

## Output Format

Save the report to `reviews/phase-7.7-review.md`. If this is a re-review, save to `reviews/phase-7.7-re-review.md`.

The report follows the three-section spine. Two phase-specific appendices follow Section 3, before the Recommendation:

```markdown
# Code Review: inactive-fields-and-migrations — Phase 7.7: Post-closure UI parity and content-type mass-migration gap fixes

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only for re-reviews]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|

## What's Good
[Positive aspects]

---

## Section 1: Code Findings

### Critical (C)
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
### Suggested Actions

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
### Manifest Summary
### Pattern Observations
### Specific Recommendations

---

## Phase 7.7-Specific Analyses

### Appendix A: Refactor Cleanup Verdict (ifm-7.7-1)

[Sweep results for SectionHandleSelect across src, tests, dist. Categorise each surviving match. Verify the architectural-decision outcome (A / B / C for catalogue source) is evidence-supported. Verify the ScopeHandleSelect is the sole consumer at both scope-tab call sites.]

### Appendix B: Three-Outcome Diagnostic Audit (ifm-7.7-2)

[Verify the diagnostic findings are recorded verbatim. Verify the outcome decision (A / B / C) is evidence-supported. Verify the fix scope matches the chosen outcome. If Outcome B, verify cross-source parity via fixture coverage + runner symmetry grep. Confirm the live-user-reproduction discipline was followed (agent-browser, not Playwright).]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale]
```

The two appendices operationalise the phase-specific verifications without competing with the three-section spine. They sit AFTER Section 3, BEFORE the Recommendation.
