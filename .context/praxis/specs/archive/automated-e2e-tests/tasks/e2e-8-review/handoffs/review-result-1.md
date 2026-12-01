# Phase 8 Review — Handoff Copy (review-result-1)

This file is the per-task handoff copy of `reviews/phase-8-review.md`, per the dual-write discipline e2e-7.6-review codified. Identical content below.

---

# Code Review: automated-e2e-tests - Phase 8: Documentation + lessons capture

## Summary

Phase 8 contained a single implementation task (e2e-8-1) whose deliverable is markdown/YAML only: lessons capture, Assumption Validation Log audit, Phase 7.6 carry-forward closure, and defer/no-op decisions for optional reference docs and the architecture diagram. The generator authored six new lesson detail files (Candidates 1, 2, 4, 5, 6, 8) under `.context/praxis/lessons/`, folded Candidates 3 and 7 into existing lessons (`bundle-rebuild-precondition-for-typescript-regressions` and `premature-abstraction` respectively), and deferred Candidate 9 to Phase 9 with explicit evidence-base rationale. The lessons index was updated (`total_lessons: 47 → 53`) with byte-identical cross-source schema parity for all six new entries. spec.md A2 / A8 / A10 rows were updated with Phase 8 audit content; A2 and A8 carry forward to Phase 9 (heuristic and pwtrace not exercised against real failures during Phases 7.5 / 7.6); A10 status updated from "Invalidated" to "Invalidated — Phase 9 architectural review required" with the C5 finding (PHP `ConfigLoader::resolveHandles()` pre-resolution making the else branch architecturally unreachable from the browser) named explicitly. All three Phase 7.6 carry-forwards were addressed (folded / applied / deferred-with-rationale). All three optional run-e2e reference docs were addressed with defer rationale. Diagram no-op decision is documented in both generator and documentation handoffs.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/lessons/static-context-briefing-inaccuracy-as-iter-1-signal.md` | New (+18) | PASS |
| `.context/praxis/lessons/regression-audit-fixture-reachability-preflight.md` | New (+18) | PASS |
| `.context/praxis/lessons/regression-net-layer-2-surfaces-real-production-bugs.md` | New (+18) | PASS |
| `.context/praxis/lessons/kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md` | New (+18) | PASS |
| `.context/praxis/lessons/docker-exec-container-name-hardcoding-coupling.md` | New (+18) | PASS |
| `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md` | New (+18) | PASS |
| `.context/praxis/lessons/index.yaml` | +38/-3 (six new entries, total_lessons increment) | PASS |
| `.context/praxis/lessons/premature-abstraction.md` | +2/-1 (Candidate 7 fold-in) | PASS |
| `.context/praxis/specs/automated-e2e-tests/spec.md` | A2 / A8 / A10 rows updated | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Markdown/YAML only deliverable |
| Lint | N/A | Markdown/YAML only deliverable |
| Tests | N/A | Markdown/YAML only deliverable |
| Build | N/A | Markdown/YAML only deliverable |
| Lesson-count parity | PASS | `ls *.md \| wc -l` = 53; `total_lessons` = 53; `rg -c "^  - id: "` = 53 |
| Six-section conformance | PASS | All six new lesson files contain h1 + What we learned + Origin story + When it applies + Counter-examples + Validation |
| Handoff-path citations | PASS | Every Origin story section cites at least one task ID and at least one `handoffs/...` path |
| Cross-source schema parity | PASS | id / file / category / weight byte-identical across all six entries (index ↔ detail file) |
| spec.md scope discipline | PASS | Only A2 / A8 / A10 rows modified; Initial Status column preserved on all three |
| Phase 7.6 carry-forward closure | PASS | All three carry-forwards explicitly addressed (folded / applied / deferred-with-rationale) |
| Optional reference docs | PASS | All three named in Files Changed with explicit defer rationale; only `SKILL.md` exists in `.frameworks/praxis/routes/run-e2e/` |
| Diagram no-op | PASS | Generator + documentation handoffs both document the no-op decision with rationale |

## What's Good

- **Substantive Acceptance Reasoning**: The generator's eleven-criterion mapping is concrete — every criterion cites file paths, line ranges, and explicit evidence. No boilerplate. Criteria 6–8 walk each spec.md row field-by-field. Criterion 9 names each carry-forward's disposition.
- **Disciplined fold-in decisions**: Candidate 3 (JS bundle lifecycle) and Candidate 7 (POM extraction) were correctly identified as substantially overlapping existing lessons after reading the existing detail files. The generator's deviation note for Candidate 3 (briefing recommended "author separately"; generator chose fold-in after reading `bundle-rebuild-precondition-for-typescript-regressions.md`) is the right exercise of the briefing's case-by-case latitude — the briefing flagged it as a question, the generator answered it empirically.
- **Cross-source-schema-parity discipline**: All six new lessons have byte-identical agreement across filename ↔ index `id:` ↔ index `file:` (verified by reading index lines 294–328 and matching against `ls .context/praxis/lessons/*.md`). Categories valid (process / testing / platform). Weights valid integers in [1, 5].
- **Initial Status preservation**: The A2 / A8 / A10 row updates correctly preserved column 3 (Initial Status). Only Current Status (A10), Validated When, Validation Method, and Outcome fields were modified per the audit discipline.
- **Honest A10 verdict**: A10 status was not flipped to "Confirmed" or silently left at "Invalidated" — the generator added a status qualifier ("Invalidated — Phase 9 architectural review required") that names the C5 architectural finding and routes it to Phase 9 with explicit rationale. This matches the kitchen-sink-chain-coverage-gap-as-honest-audit-verdict lesson's own framing.
- **Defer-audit completeness**: All three optional reference docs are listed in the generator handoff's Files Changed section with explicit per-doc rationale (SKILL.md sections well-integrated; no extraction pressure surfaced; friction lives elsewhere). The defer decisions are auditable for Phase 9 review.
- **Lesson coherence**: Each new lesson's Origin story task IDs align with the phases its "What we learned" claim names. No fabricated phase coverage. Counter-examples sections are concrete (not vague paraphrases of "doesn't apply elsewhere").

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Validation method drift between A2 / A8 (style consistency, low impact)**

The A2 row's Validation Method column reads `Phase 8 audit (e2e-8-1): pwtrace was not exercised...` and uses periods to separate observations. The A8 row uses similar prose but slightly different punctuation patterns. Both are clear and substantive; the difference is purely stylistic. Cosmetic only — no action required for Phase 8. If a future Phase 9 audit rewrites the rows, the prose-style consistency could be reviewed.

### Process Observations

#### Common Friction Points

None reported across the three process reflections (generator / evaluator / documentation). The deliverable's narrow scope (markdown/YAML only, well-bounded by the briefing) and the orchestrator-supplied research briefing (which condensed 25+ task handoffs into a candidate menu) made this task low-friction by design.

The single friction point reported by the generator (`Reading spec.md Assumption Validation Log rows required knowing exact line numbers in advance`) was self-mitigated — line numbers from the predecessor-output briefing held, so no re-read was needed. Suggestion to add a "lines-may-shift" note to future Phase 8 briefings is reasonable but minor.

The evaluator's friction point (rg pattern returning verbose output for the section-marker check) is a tooling preference, not a structural issue.

#### Effective Patterns

- **Orchestrator-supplied research briefing as predecessor input**: The `lessons-candidate-briefing.md` file pre-condensed 25+ task handoffs into a candidate menu with phase evidence, case-by-case framing for fold-in candidates, and explicit defer / no-op recommendations. The generator did not re-read the underlying handoffs. This pattern (the orchestrator paying the context cost during create-next-task rather than having the generator pay it) demonstrably worked — first-attempt clean writes for all six lesson files, all eleven acceptance criteria met without iteration.
- **Mechanical Acceptance Reasoning**: The generator's per-criterion verification table (Criterion 4's parity table; Criterion 5's per-lesson task-ID + handoff-path enumeration) made the evaluator's Pass-2 independent verification straightforward — every claim had a specific file path or row reference to spot-check.
- **Step 3a Assumption Log audit as load-bearing checklist**: The documentation step's mechanical walk through A2 / A8 / A10 (lines 64, 70, 72) verified each row's column-by-column updates. This pattern caught nothing this time (everything was correctly applied), but the discipline is exactly what defends against the silent "Pending" drift the briefing flagged as the failure mode.

#### Prompt Improvement Recommendations

None for Phase 8 work itself. The Phase 8 review prompt's expanded eight-step validation dispatch (per the meta-review of e2e-8-review's task-creation handoff) was the right calibration — it gave the reviewer concrete commands to run rather than leaving the verification implicit.

---

## Section 2: Lesson Recommendations

**No new lessons recommended — Phase 8 e2e-8-1 was the lesson-capture phase.**

The review surfaced no patterns Phase 8 missed. The six new lessons + two fold-ins + one deferred candidate cover the substantive Phase 1–7.6 patterns surfaced by the orchestrator's research briefing. The generator's case-by-case decisions for Candidates 3 and 7 (fold-in) were sound — both existing lessons (`bundle-rebuild-precondition-for-typescript-regressions`, `premature-abstraction`) genuinely cover the candidate's framing, and authoring duplicates would create cross-source drift risk. Candidate 9 (review-driven phase carve-out pattern) is correctly deferred — two carve-outs (7.5 and 7.6) from one spec is too thin an evidence base for codification.

### Prescribed vs Applied Analysis

`tasks/index.yaml` prescribed `[acceptance-criteria, cross-source-schema-parity]` for e2e-8-1. The progress session (session-031) lists the same two lessons as `lessons_applied`. Code evidence:

- **acceptance-criteria** (weight 4, process): The generator's Acceptance Reasoning section maps each of the eleven criteria to specific verification steps with file paths and line ranges. No boilerplate. Effective application.
- **cross-source-schema-parity** (weight 5, process): The byte-identical agreement across detail-file filename ↔ index `id:` ↔ index `file:` for all six new lessons; the four-source parity table in Criterion 4; and the explicit framing of Candidate 3 / 7 fold-in decisions as "parity-preserving choice" all demonstrate effective application. The lesson's directive (audit before authoring; fold-in if too close to existing) was followed in spirit and in detail.

No discrepancies. No prescribed lesson was contradicted. No non-prescribed lesson was clearly violated.

### Suggested Actions

None. The lesson catalogue is well-balanced after Phase 8: 53 codified lessons, with the Phase 7.6 audit-procedure trio (`audit-procedure-as-template-deliverable`, `chain-as-codepath-pair-not-single-coverage`, `bundle-rebuild-precondition-for-typescript-regressions`) and the Phase 8 lessons-capture set (six new + two fold-ins) providing comprehensive coverage of the patterns automated-e2e-tests surfaced.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**e2e-8-1 task design** (only Phase 8 implementation task):

- **Prompt effectiveness**: The generator produced exactly what the task-creation reasoning intended. The `lessons-candidate-briefing.md` (orchestrator-supplied research briefing) was the load-bearing context — the generator used it as predecessor input rather than re-reading 25+ handoffs. Eleven acceptance criteria were all met without iteration.
- **Prompt issues**: One minor friction (line-number drift potential between briefing authorship and task dispatch) was self-mitigated and surfaced in the generator's process reflection as a future-improvement suggestion.
- **Template catalogue usage**: `generator/skill-implementation.md` was adapted (template_approach: adapting). The adaptation stripped its YAML/skill-frontmatter sections (lesson detail files don't carry frontmatter) and substituted task-specific guidance for lesson-candidate selection. The customisation was explicit in the manifest. Template fit was good for an adapted base.
- **Validations accuracy**: `validations: []` was correct — markdown/YAML deliverable doesn't compile/lint/test/build. Phase A (Two-Pass Acceptance Audit) was the right structural verification surface; Phase Po was correctly skipped per project-bound deliverable rationale.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-8-1 | templates/base/standard-pipeline.yaml | 3 customisations (generator / evaluator / documentation) | None — adapted skill-implementation.md cleanly; Phase Po skip and Phase A enable were explicit |

### Pattern Observations

Phase 8 is a single-task phase, so cross-task pattern analysis does not apply. Single-task observations:

- **Orchestrator-supplied research briefing is a viable pre-existing context pattern**: The orchestrator paid the 25+ handoff read cost during create-next-task and authored a candidate menu; the generator consumed the briefing as predecessor input. This is a meta-pattern about how context-heavy lessons-capture / spec-review tasks should be staged. Worth proposing as a template-catalogue note.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/skill-implementation.md` — possibly add a sibling variant `templates/generator/lessons-capture.md`
- **Change**: Codify the "orchestrator-supplied research briefing as predecessor input" pattern. Specifically: when the generator's deliverable is lessons-capture (or any context-heavy meta-deliverable that requires consolidating many predecessor handoffs), the orchestrator authors a `generator/lessons-candidate-briefing.md` (or `generator/research-briefing.md`) at create-task time with: (a) existing-catalogue summary; (b) candidate menu with proposed id / category / weight / summary / phase-evidence per candidate; (c) case-by-case framing flags for candidates that may overlap existing entries; (d) defer-with-rationale recommendations for optional deliverables; (e) carry-forward items from prior phase reviews. The generator does NOT re-read the underlying handoffs unless verifying a specific quote.
- **Evidence**: e2e-8-1 used this pattern successfully — eleven acceptance criteria met first-attempt; six lessons authored cleanly; case-by-case fold-in decisions made with confidence after reading the adjacent existing lesson detail files. The briefing's case-by-case framing (Candidates 3, 4, 6, 7) gave the generator explicit latitude rather than prescriptive directives, which was the right calibration. The generator's process reflection lists "case-by-case decisions quickly resolved after reading the adjacent existing lesson files" as a clean-runs item.
- **Rationale**: Lessons-capture / spec-review tasks have a context-cost problem: each predecessor handoff is large, and there are typically 20+ of them. Without orchestrator pre-aggregation, the generator either pays the full cost (slow + expensive) or skips reads (incomplete coverage). The orchestrator-research-briefing pattern resolves the trade-off by paying the cost once at create-task time.

**Recommendation 2** (priority: low)
- **Template**: `templates/documentation/standard.md` Step 3a (Assumption Validation Log Audit)
- **Change**: Add a procedural reminder: "If the prior phase had Pending rows, the audit MUST verify each row was either updated or explicitly carried forward with rationale. Silent Pending drift is a finding."
- **Evidence**: e2e-8-1's documentation step caught nothing here (everything was correctly applied), but the discipline is exactly what defends against silent drift. The Phase 7.6 review-fix flagged A2 + A8 as recurring carry-forwards (M3 finding); without the Step 3a discipline, Phase 8 could have left them at "Pending" with no Validated When / Validation Method content.
- **Rationale**: The procedural reminder makes the load-bearing nature of Step 3a explicit, reducing reliance on the documentation agent inferring it.

---

## Phase 8-Specific Analyses

### A2 / A8 / A10 Audit Verification

**A2 (pwtrace sufficiency)** — line 64, `spec.md`:
- Initial Status: `Assumed (medium confidence)` — UNCHANGED ✓
- Current Status: `Pending — carry forward to Phase 9` — preserved with Phase 8 audit rationale ✓
- Validated When: `Carry-forward to Phase 9 (full-spec review)` — populated ✓
- Validation Method: `Phase 8 audit (e2e-8-1): pwtrace was not exercised during Phases 7.5 or 7.6. The kitchen-sink produced no failing tests (all MISSED verdicts were deterministic chain-coverage gaps, not trace-driven failures). No real failure trace has been produced by any phase to date.` — populated with substantive content ✓
- Outcome: Phase 8 audit rationale (pwtrace remains unexercised; Phase 9 plan articulated) — populated ✓
- Verdict: PASS. Audit decision matches the briefing's default recommendation (Pending-carry-forward). Generator's reasoning aligns with the empirical evidence (no failing kitchen-sink test in Phases 7.5 / 7.6, hence no trace.zip).

**A8 (scope-change-vs-regression heuristic)** — line 70, `spec.md`:
- Initial Status: `Assumed (medium confidence)` — UNCHANGED ✓
- Current Status: `Pending — carry forward to Phase 9` — preserved with Phase 8 audit rationale ✓
- Validated When: `Carry-forward to Phase 9 (full-spec review)` — populated ✓
- Validation Method: `Phase 8 audit (e2e-8-1): Phases 7.5 and 7.6 did not produce a failure verdict where the heuristic was applied as a classification driver. All MISSED verdicts were structural (chain-coverage gaps); no CAUGHT verdict occurred. Deviation classifications in handoffs loosely applied scope-change reasoning, but no explicit heuristic decision was recorded.` — populated with substantive content ✓
- Outcome: Phase 8 audit rationale (heuristic unexercised against real failure; Phase 9 plan articulated) — populated ✓
- Verdict: PASS. Audit decision matches the briefing's default recommendation (Pending-carry-forward). Reasoning is internally coherent: structural MISSED verdicts ≠ heuristic-classification ambiguity, so the heuristic was never the discriminator.

**A10 (deliberate-regression catch)** — line 72, `spec.md`:
- Initial Status: `Assumed (high confidence)` — UNCHANGED ✓
- Current Status: changed from `Invalidated` to `Invalidated — Phase 9 architectural review required` ✓
- Validated When: appended with `; Phase 8 update (e2e-8-1)` ✓
- Validation Method: appended with C5 finding description (PHP `ConfigLoader::resolveHandles()` pre-resolution, making else branch architecturally unreachable; Chain 4.4's unresolvable-section-handle landing in seeded `_wce_data` not in field.sections) ✓
- Outcome: updated to name Phase 9 architectural review requirement; references `tests/e2e/shared/regression-test-evidence-rerun-2.md` for C5 analysis ✓
- Verdict: PASS. The status qualifier "Phase 9 architectural review required" is the right calibration — it preserves the "Invalidated" verdict from Phase 7.6 e2e-7.6-3 while explicitly routing the architectural question (is pa-8.5-2 retired or redesigned?) to Phase 9. The C5 finding is named verbatim with the consequence (TypeScript safety-net layer may not fire in any realistic production scenario) made explicit.

**Audit verification verdict**: PASS for all three rows. No silent Pending drift. No Initial Status mutation. No spec.md sections outside the Assumption Validation Log were modified.

### Phase 7.6 Carry-Forward Closure Verification

Per `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` lines 153–163, three carry-forwards were named for Phase 8:

1. **Verify or retire pa-8.5-2 as a regression candidate** (carry-forward of C1 / A10):
   - Disposition: **folded-into-kitchen-sink-chain-coverage-gap-as-honest-audit-verdict + A10 spec.md update**
   - Evidence: The new `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md` lesson's "When it applies" + "Counter-examples" sections explicitly name the architectural pre-emption finding (C5) and frame retirement-or-redesign as the appropriate response when the regressed code path is confirmed unreachable. The A10 spec.md row update routes the architectural verification to Phase 9 with explicit rationale.
   - Verdict: PASS. Explicit, substantive, audit-trail clear.

2. **A2 + A8 carry-forward audit** (M3 — recurring across reviews):
   - Disposition: **folded-into-spec.md-A2-A8-update**
   - Evidence: A2 and A8 row updates above. Both rows' Validated When / Validation Method / Outcome fields populated with Phase 8 audit rationale. M3 is closed at Phase 8.
   - Verdict: PASS.

3. **Review-driven phase carve-out pattern** (M4 — optional Candidate 9):
   - Disposition: **deferred-to-Phase-9-with-rationale**
   - Evidence: Generator's Decisions section lines 64–66: "Two carve-out phases (7.5 and 7.6) from one spec do not constitute sufficient evidence for codification. The pattern is real; the evidence base is thin. Deferred to Phase 9; if Phase 9 produces a third carve-out, the evidence base warrants authoring."
   - Verdict: PASS. The defer rationale is sound (two data points from one spec is insufficient for codifying a process pattern); the defer is explicit (not silent omission); the carry-forward criterion (third carve-out triggers authoring) is named.

**Phase 7.6 carry-forward closure verdict**: PASS. All three carry-forwards explicitly addressed with concrete dispositions. No silent omissions.

### Defer-with-Rationale Audit (Optional Reference Docs)

`ls .frameworks/praxis/routes/run-e2e/` returns only `SKILL.md` (the canonical, pre-existing). No optional reference docs were authored. The generator handoff's Files Changed section names all three candidates:

- **`report-shape.md`**: "considered, deferred, rationale: SKILL.md's 'Triage Summariser Report Shape' section is well-integrated and concise (~24 lines); no handoff or review across Phases 1–7.6 surfaced extraction pressure; defer unless Phase 9 cross-route cleanup-parity audit creates a need."
- **`cleanup-contract.md`**: "considered, deferred, rationale: SKILL.md's Cleanup Contract section is well-structured; no review flagged it as too-buried-to-find; defer unless Phase 9 cross-route review surfaces extraction need."
- **`docker-preflight.md`**: "considered, deferred, rationale: the Docker friction observed in Phase 7.5 review lives on the generator-prompt side (static-context briefing inaccuracies about live site state), not in the run-e2e route's reference docs; the fix belongs in spec-suite generator prompts; no extraction pressure on this route doc."

**Defer-audit verdict**: PASS. All three optional docs explicitly named with per-doc rationale. The defer decision matches the briefing's orchestrator-default. No silent omission.

### Diagram No-Op vs Update Audit

`git diff .context/praxis/diagrams/architecture/overall-architecture.md` returns empty (file unchanged in the e2e-8-1 commit). Both the generator handoff (Files Changed section, "No-op diagram decision" subsection) and the documentation handoff (`diagram_updates` block with `action: confirmed_no_op`) explicitly record the no-op decision with rationale: "Five-layer testing-ecology row evaluated against runtime-architecture focus. No Phase 1–7.6 handoff surfaced update request. Deferred per orchestrator briefing Section 4 recommendation."

**Diagram-audit verdict**: PASS. No-op decision documented in both handoffs (generator + documentation) with explicit rationale. No silent no-op risk.

### Lesson-Quality Spot-Check

Two lessons spot-checked in detail for distinct-from-existing-lesson content:

- **`regression-net-layer-2-surfaces-real-production-bugs` vs `out-of-scope-validation`** (Candidate 4 vs existing): Both lessons could plausibly cover the same ground. Read both. `out-of-scope-validation` (weight 5, process) covers "fix all issues you encounter, not just ones from current task" — a meta-discipline about validation-failure scope decisions. The new lesson covers "Layer 2 readback assertions surface real production bugs that Layer 1 misses" — a specific testing pattern about which assertion layer is the discovery surface. The new lesson's Origin story names the same e2e-7.5-3 / e2e-7.5-5 evidence but frames it as "Layer 2 as discovery mechanism" rather than "in-scope-fix discipline". Distinct framing; both lessons can coexist without duplication.

- **`docker-exec-container-name-hardcoding-coupling` vs `host-vs-container-path-discipline`** (Candidate 6 vs existing): Both are platform-category Docker-related. Read both. `host-vs-container-path-discipline` (weight 2, platform) covers path values crossing the Docker boundary (host paths vs container paths). The new lesson covers container identity (the container name in `docker exec` calls), with failure modes that surface differently (path: `is_dir() === false`; container-name: `container not found` from Docker CLI). Genuinely distinct concerns. Both lessons can coexist.

**Lesson-quality verdict**: PASS. The case-by-case fold-in / author-separately decisions are well-reasoned and produce a non-overlapping lesson catalogue.

---

## Recommendation: APPROVE

All eleven acceptance criteria from `tasks/e2e-8-1/manifest.yaml` are met:

1. ✓ Six new lesson detail files (5–8 expected; six is in range)
2. ✓ Six new index entries with all five fields
3. ✓ `total_lessons` incremented from 47 to 53
4. ✓ Cross-source-schema-parity byte-identical for all six lessons
5. ✓ All six Origin story sections cite specific Phase 1–7.6 task IDs and handoff paths
6. ✓ A2 row decision recorded with all four supporting fields populated
7. ✓ A8 row decision recorded with all four supporting fields populated
8. ✓ A10 row reconciled against Phase 7.6 e2e-7.6-3 verdict (Invalidated → Invalidated-Phase-9-required)
9. ✓ All three Phase 7.6 carry-forwards explicitly addressed (folded / applied / deferred-with-rationale)
10. ✓ All three optional reference docs addressed with explicit defer rationale
11. ✓ Acceptance Reasoning section substantively maps every criterion to specific verification

No findings at Critical, High, or Medium severity. One Low cosmetic note. Phase 7.6 carry-forwards closed. Defer / no-op decisions documented in both handoffs. Lesson catalogue is well-balanced after the six additions and two fold-ins. spec.md scope discipline is clean (Initial Status preserved on all three rows; no other sections touched).

The lessons capture is meaningful: the six new lessons cover patterns automated-e2e-tests surfaced that are genuinely distinct from the existing 47-lesson catalogue. The two fold-ins (Candidates 3 + 7) demonstrate the case-by-case discipline working as intended — the briefing flagged the questions; the generator answered them empirically by reading adjacent existing lessons. The deferred Candidate 9 (review-driven phase carve-out pattern) is correctly held back for evidence-base accumulation.

Phase 8 is complete. Ready to advance `current_phase: 8 → 999` and `next_task: e2e-8-review → e2e-review-full` after this review's documentation step lands.
