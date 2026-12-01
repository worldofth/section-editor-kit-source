# Phase 8 Review — discovery-framework

**Phase**: 8 (Orchestrator and end-to-end validation)
**Tasks reviewed**: disc-8-1 (discovery orchestrator SKILL.md), disc-8-2 (end-to-end audit + routes.md Status finalisation)
**Review type**: initial review (no prior phase-8-review.md)
**Verdict**: **APPROVE** (with two Medium recommendations and one Low — all resolvable later)

---

## Summary

Phase 8 closes the framework's user-invocable surface. disc-8-1 authored the ninth and final route — `.frameworks/discovery/routes/discovery/SKILL.md` — composing praxis `review-progress` (analyse-then-display-then-wait) with the eight-H2 sibling idiom established in Phases 4–7. disc-8-2 produced the framework's first integration trace, `e2e-validation.md`, statically auditing all nine routes and finalising the routes.md Status paragraph.

The orchestrator's eight-H2 contract is clean. The five decision options are present (count exactly 5), each pairing a state predicate over Element 1's state vector with a verbatim sibling skill name. Recommend-Don't-Dispatch is housed correctly as Element 3 (not a ninth standalone H2 — the disc-6-1 drift trap was avoided), and after iteration 2 carries the verbatim discipline-naming phrases `present options` and `wait for user choice` at line 122. The Phase 3 gate is strong (no-auto-invoke explicit, explicit-user-invocation language present). Single-branch Pre-init Refusal preserved with rationale. Per-Option Surfacing Notes carry option-specific anchors per paragraph.

The audit applied the Autonomous-vs-Live Boundary discipline correctly: scope assertion in Header, "Live facilitation not exercisable autonomously" verbatim out-of-scope observation, concrete percentage (approximately 65%) named, no-simulation discipline held (zero hits on hypothetical-answer grep). Fixture-isolation discipline was applied "in spirit" — `.context/discovery/` was absent at audit start, so the procedure's mv/restore cycle reduced to a documented no-op disposition, with byte-identical absence asserted at Step 7. The routes.md edit was bounded to the Status paragraph; no entry-body content changed. No high or critical findings surfaced from the audit.

Two cross-skill integration verifications surfaced clean: (1) all nine SKILL.md files verified for structural shape (eight H2s for the eight-H2-idiom routes; init's five-step structure for its different shape); (2) cross-source schema parity holds across the three established axes (init File 2 → category-session Element 4; init File 3 → category-retrospective Element 3; init File 4 → synthesise-foundation Element 1). The orchestrator's read of the framework registry and skip-log entries is consistent with init's File 1 schema and review-questions' mutation paths.

Two iterations occurred — disc-8-1's iteration-1 evaluator finding (Element 3 missing verbatim discipline phrases) and disc-8-2's iteration-1 evaluator finding (unsupported `partial | 1` Summary count) — both targeted, both resolved cleanly on iteration 2. Failure counts of 1 each are appropriate signal that the evaluators did their work and the generators responded precisely.

The single standing finding from the audit (M-3: `.context/discovery/` absent from disk, meaning live-facilitation acceptance criteria cannot be autonomously verified) is an Out-of-Scope Observation routed forward rather than a structural defect. Spec assumption rows A3 and A4 remain Pending — they depend on real session usage to validate, and the audit surfaced no autonomously verifiable evidence in either direction.

---

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/discovery/routes/discovery/SKILL.md` | +172 (new) | PASS — eight H2s, three element H3s + three phase H3s, five options, verbatim Recommend-Don't-Dispatch phrases, single-branch refusal, zero-write assertion stated twice, portability grep clean |
| `.frameworks/discovery/routes.md` | +1/-1 (Status paragraph rewrite) | PASS — bounded to Status paragraph, no entry-body changes, removes "target-only" and "planned" markers, prose-style fit clean |
| `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` | +180 (new) | PASS — seven-section audit deliverable, per-step verdict table covers Steps 0/1/2/3×4/4×3/5/6/7, Autonomous-vs-Live Boundary applied, fixture-isolation disposition documented |
| `.context/praxis/specs/discovery-framework/progress/session-027.md` + `session-028.md` | +2 sessions (new) | PASS — session narratives match handoff and commit evidence |
| `.context/praxis/specs/discovery-framework/progress/index.yaml` | +22 lines | PASS — `total_sessions: 28`, two new entries with correct task IDs and lessons_applied arrays |
| `.context/praxis/specs/discovery-framework/tasks/index.yaml` | +18 lines | PASS — disc-8-1 and disc-8-2 marked passed with `failure_count: 1` retained, `next_task: disc-8-review` |
| `.context/praxis/specs/discovery-framework/tasks/disc-8-{1,2}/` (handoffs, generator/evaluator/documentation prompts) | task folders | PASS — frozen artefacts |

---

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | NOT-APPLICABLE | No TypeScript changes; deliverables are markdown |
| Lint | NOT-APPLICABLE | No lintable code changes |
| Tests | NOT-APPLICABLE | No test surface; `validations: []` for both Phase 8 tasks |
| Build | NOT-APPLICABLE | No buildable artefacts |
| Portability grep | PASS | Both deliverables (orchestrator SKILL.md, audit deliverable) confirmed zero hits on `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` across both iterations |
| Audit per-step verdict integrity | PASS | After iteration 2 fix, Summary `partial | 1` is backed by review-questions row in Step 4 sub-table; counts arithmetically consistent (3 pass + 1 partial + 7 requires-live-run + 2 out-of-scope + 0 fail) |

For Phase 8 the audit's per-step verdicts are the primary verification signal in lieu of runtime tests. After iteration 2 they are internally coherent and mapped to specific structural evidence in each route's SKILL.md.

---

## What's Good

- **Pattern composition handled cleanly.** disc-8-1 composed praxis `review-progress` (state-inspection dashboard) with the discovery eight-H2 idiom without drift on either side. The Phase 6 first-of-kind drift trap (a ninth standalone H2 promoting an element-level mandate, originally surfacing on disc-6-1) was successfully avoided here — Recommend-Don't-Dispatch is housed as Element 3 (an H3 under Element 5), not as its own H2. The task-creation prompt named the trap explicitly with two orchestrator-specific anchors ("Five Decision Options" and "Recommend-Don't-Dispatch") and the generator's iteration-1 deliverable held against both.

- **Iteration-1 evaluator finding for disc-8-1 was a precise, low-cost fix.** The `present options` / `wait for user choice` grep-keyword absence in Element 3 was a discipline-naming-phrase audit miss, not a semantic gap. The iteration-2 single-sentence patch at line 122 ("The orchestrator's role is to present options and wait for user choice — the user invokes the chosen sibling skill explicitly") added both phrases verbatim while preserving prose flow and not weakening the surrounding semantic. The fix demonstrates how grep-auditability of discipline keywords can be added cheaply without rewriting prose.

- **Audit's Autonomous-vs-Live Boundary discipline applied with appropriate calibration.** The 65% live-facilitation figure is concrete and defensible — seven of nine routes are conversational, and their core acceptance criteria depend on real user dialogue that no static trace can simulate. The audit named live facilitation as out-of-scope and the orchestrator's static trace as the one fully autonomously exercisable end-to-end behaviour. This is the right calibration: it does not over-claim what was verified, and it does not under-claim by hiding the seven-of-nine conversational dependence behind a generic out-of-scope blanket.

- **Fixture-isolation handling of the absent-tree case is the right disposition.** When `.context/discovery/` is absent, the round-trip-test corruption risk that motivates the lesson is also absent. Performing a no-op mv/restore cycle would be theatre. The audit confirmed the absence in the Header section, recorded the no-op disposition explicitly, and asserted byte-identical state (still absent) at Step 7. The lesson's intent (prevent committed shipped fixtures from being corrupted by save tests) was honoured by the structural confirmation that no fixture exists to corrupt. This is a useful adaptation of the lesson to a pre-init validation context that the lesson's origin story (cef-5-3 Phase 5) did not anticipate.

- **No-fix carve-out respected in disc-8-2.** The audit flagged M-3 (absent context tree) and routed it to disc-8-review's scope rather than running init to remediate. Two pre-flight findings (M-1, M-2 trigger-phrase drift candidates for discovery-identity / discovery-audience) were raised and then withdrawn in-line on closer reading rather than silently dropped — the audit trail preserves the false-positive reasoning, which is good audit hygiene.

- **routes.md Status paragraph rewrite is a clean prose rewrite, not a fragmentary edit.** "All nine routes are now authored and usable" opens the new paragraph; the previous "target-only" framing for the orchestrator was removed cleanly along with the routing-protocol caveat about unauthored routes (no longer applicable). No tacking, no awkward sentence stitching.

- **Process reflections show low-friction execution overall.** disc-8-1 generator: zero friction patterns; all five context files resolved in a single parallel batch; eight-H2 verification on first check. disc-8-2 generator: two adaptive frictions (absent-tree fixture handling, trigger-phrase drift false positives raised then withdrawn) but no rework retries. Both evaluators ran fast-path on iteration 2 correctly. Documentation steps for both tasks ran with zero friction.

---

## Section 1: Code Findings

### Critical

None.

### High

None.

### Medium

**M1 — Spec Assumption Validation Log row A2 still marked `Confirmed` from Phase 6 review with no Phase 8 cross-reference**

`.context/praxis/specs/discovery-framework/spec.md` row A2 ("Prose + structured appendix session format works for retrospectives") is marked `Confirmed` as of 2026-04-26 with Phase 6 evidence. Phase 8's audit (e2e-validation.md Step 4 sub-table for category-retrospective) re-verified the same parity at the structural level — Element 1 reads the five hyphenated appendix keys (questions-deployed, lenses-touched, skipped-frameworks, session-retrospective-notes, re-entry-markers) and explicitly cross-references discovery-identity's Element 4 as canonical source, with init File 2 / File 3 alignment confirmed. The audit re-affirmed A2's Confirmed status without contradicting evidence. The spec.md row should pick up a brief Phase 8 cross-reference so future readers can see the assumption survived a second authoring-time check.

This is not a code defect — A2 is correctly classified — but the spec.md log is the contract surface for the Assumption Validation discipline and the row's evidence section should accumulate cross-phase confirmations rather than freezing at Phase 6. Suggested fix: append a short Phase 8 sentence to A2's Outcome cell ("Re-affirmed at Phase 8 audit (e2e-validation.md Step 4 sub-table) — schema parity against init File 2 / File 3 held without drift across category-retrospective's Element 1 read"). Severity Medium because the spec is the framework's contract; future readers consulting the log to understand which assumptions held need to see when they were re-verified, not just when they first cleared.

**M2 — Spec Assumption Validation Log rows A3 and A4 remain Pending with no audit-surfaced wording refinement**

Rows A3 (manual coverage tracking sufficient for v1) and A4 (sibling-numbered file versioning is adequate) remain `Pending` in spec.md. The audit correctly notes both depend on real session usage and surfaces no autonomously verifiable evidence to move them in either direction. However, the audit did surface a structural observation that could refine the wording of A3: the orchestrator's Element 1 state aggregation reads coverage signal indirectly through session counts and synthesis flags rather than reading a coverage-vector field directly. This is a structural design choice — coverage is reconstructed from artefact-presence rather than tracked as first-class state — and is autonomously verifiable from the orchestrator's read shape.

A3 could be refined from "Manual coverage tracking sufficient for v1" to something like "Coverage tracking is reconstructed from session/synthesis presence rather than tracked as first-class state; sufficiency for v1 depends on real session usage" without moving the Pending status. The refinement is a nuance, not a status change. Phase 8 is the last accumulation point before the full-spec review; updating A3's wording now (rather than at Phase 999) keeps the log's evidence chain proximate to the audit that produced the observation.

A4 (sibling-numbered file versioning) has no analogous structural observation from the audit — the orchestrator reads files by glob with the `-v{n}` suffix pattern, but that is the consumption side, not the versioning side, and produces no evidence about whether the convention scales. A4 is appropriately left Pending without wording change.

Severity Medium because the spec.md log is the contract for Assumption Validation discipline and Phase 8 is the last phase-scoped opportunity to refine wording before the full-spec review.

### Low

**L1 — disc-8-2 audit deliverable mixes withdrawn findings (M-1, M-2, L-1) with standing findings (M-3) under the same Findings heading**

The Findings section of `e2e-validation.md` lists M-1 and M-2 with explicit "Revised assessment: ... withdrawn on closer read" sub-paragraphs, then immediately presents M-3 (the standing finding) under the same Medium heading. Reading the findings section linearly, a future reader has to track which findings stand and which were withdrawn. The Summary table line 29 says "One medium finding (routes.md trigger-phrase drift for discovery-identity) and one medium finding (routes.md trigger-phrase drift for discovery-audience) are logged and routed to disc-8-review" — this is contradicted by the Findings section's withdrawal notes, where both M-1 and M-2 are explicitly withdrawn before they reach disc-8-review's scope.

This is a presentation-layer inconsistency that does not affect the audit's substantive correctness — the withdrawn-then-restated reasoning is documented correctly in the body, and the iteration-2 fix corrected the supported-vs-unsupported verdict count separately. But the Summary's prose paragraph at line 29 reads from a state that no longer holds after the in-line withdrawals. A future reader scanning the Summary would conclude two medium findings stand when only M-3 actually does.

Suggested fix (deferrable, no urgency): rewrite the Summary's paragraph at line 29 to read "Two trigger-phrase drift candidates (discovery-identity, discovery-audience) were raised during the audit and withdrawn on closer reading — the trigger-phrase sets are identical between SKILL.md frontmatter and routes.md entries; only ordering differs, which is semantically irrelevant. The one standing medium finding (M-3: `.context/discovery/` absent from disk) is logged and routed to disc-8-review's scope." Severity Low because the audit's verdicts and counts are now correct after iteration 2, and the prose paragraph is a presentation-layer artefact — not a defect in the audit's findings or the framework's structure.

### Process Observations

#### Common Friction Points

**Phase P discipline-keyword grep semantics in markdown-only evaluator (disc-8-1 evaluator reflection)**

The disc-8-1 evaluator reported one substantive friction: Phase P step 5's instruction to grep for discipline-naming words (`recommend`, `present options`, `wait for user choice`) was ambiguous between two interpretations — "these phrases must appear verbatim in the file for grep auditability" versus "these are indicative semantic keywords to guide qualitative reading." The evaluator made the strict-grep call (correctly, given the audit-by-grep design intent), but reported the call as a judgment requiring re-reading. The evaluator's suggestion was to clarify the prompt with a note such as "these phrases must appear verbatim in Element 3 so that an auditor can confirm the discipline by rg alone."

This friction was specific to the orchestrator-style evaluator's Phase Q checks where the keyword list is intended for grep-auditability rather than semantic guidance. For other discovery evaluators, the keyword lists are typically used semantically (e.g., the no-simulation grep in disc-8-2 uses `the user said|hypothetical answer` as anti-pattern detection words, where presence is the failure condition). The two semantics are different and the prompts have not consistently distinguished them.

This is the only common friction point across both Phase 8 tasks. The disc-8-1 generator, disc-8-2 evaluator, and both documentation steps reported zero or near-zero friction.

**Audit-procedure absent-tree case (disc-8-2 generator reflection)**

The disc-8-2 generator reported the audit-procedure.md Step 2 fixture-isolation procedure anticipates a populated `.context/discovery/` tree and instructs moving it to /tmp; the tree was absent at audit start, so the step reduced to a static read with no mv/restore cycle. The generator reasoned correctly from the lesson's intent that the discipline was satisfied (no fixture to isolate means no fixture risk) and documented the disposition in the Header section. However, the procedure file's text only describes the populated-tree case, leaving the auditor to reason from first principles when the tree is absent.

The generator's suggestion was to extend the procedure file's Step 2 text to explicitly document the absent-tree case as moot. This would remove the first-principles reasoning step and make the no-op disposition a documented procedure path rather than an inferred one.

**Trigger-phrase drift false positives (disc-8-2 generator reflection)**

The audit raised two medium findings (M-1, M-2) for trigger-phrase drift candidates and then withdrew both on closer reading — the trigger phrase sets were identical, only ordering differed. The withdrawal reasoning is documented in the Findings section (good audit hygiene), but the audit's authoring time was extended by the false-positive cycle. The generator's suggestion was for the procedure file to require an explicit side-by-side comparison table extraction step before declaring a finding, rather than relying on prose reading.

#### Effective Patterns

- **Front-loaded multi-file parallel reads.** disc-8-1 generator: all five context files (prompt, predecessor-output, acceptance-reasoning-spec, lessons/index, progress/index) read in a single parallel batch with zero re-reads required during drafting. disc-8-2 generator: parallel batches of context, predecessor-output, audit-procedure, and discovery SKILL.md files. disc-8-2 evaluator: parallel reads of prompt, generator-result, and evaluator-result-1 across iterations. The pattern reduces round-trips and keeps evidence-gathering coherent.
- **Fast-path iteration-2 verification.** disc-8-1 evaluator iteration 2 and disc-8-2 evaluator iteration 2 both correctly applied the fast-path rule: only the named single-fix and Phase Po were re-verified, not the full structural re-run. Both resolved on first targeted grep with no friction. The fast-path discipline is appropriate when the iteration-2 generator handoff explicitly names a targeted fix and asserts no structural change — it saves significant evaluator time without sacrificing rigor.
- **Acceptance Reasoning section as enumerable contract.** disc-8-1's generator handoff has a ten-element Acceptance Reasoning section (frontmatter, eight H2s, three-phase structure, three element H3s, Pre-init Refusal, Per-Option Surfacing, Boundaries assertion, routes.md alignment, portability grep, self-containment). Each element maps to a specific structural verification in the deliverable. This is the `acceptance-criteria` lesson applied at handoff-authoring time, and the evaluator's two-pass audit (Phase A) ran cleanly against it. The one inaccuracy in iteration 1 (the claim that all three discipline-naming words were present, contradicted by the file's lack of `present options` / `wait for user choice` verbatim) was caught precisely by the two-pass audit's pass 2 independent re-read — exactly the failure mode the lesson was promoted from emerging to weight 2 to catch.

#### Prompt Improvement Recommendations

These are not in scope for Phase 8 review-fix (no critical or high issues to remediate); they are recorded for the full-spec review's template-evolution pass.

1. **Disambiguate keyword-grep semantics in markdown-only evaluator Phase P / Phase Q checks** — the prompt and any future orchestrator-style evaluator templates should distinguish two semantics:
   - "Verbatim grep auditability" (the listed phrases must appear in the file as exact substrings so an auditor can confirm by rg alone)
   - "Anti-pattern grep" (the listed phrases are failure-detection words; presence indicates a violation)
   - "Indicative semantic keywords" (the listed phrases guide qualitative reading; absence is not by itself a finding)
   
   The disc-8-1 evaluator reflection identified this friction explicitly. Add to `.context/praxis/templates/evaluator/prompt-markdown-only.md` a one-paragraph rubric distinguishing the three semantics with one-line examples. Cite the disc-8-1 iteration-1 finding as the validating evidence.

2. **Document the absent-tree no-op disposition in audit-procedure.md** — extend Step 2's text to explicitly cover the case where `.context/discovery/` is absent at audit start. The current text describes the populated-tree case; the absent-tree case is a valid path that the disc-8-2 generator handled correctly by inference but should be documented as a procedure path rather than left to first-principles reasoning. This is generator-side prompt improvement (audit-procedure.md is the runbook); add a new sub-step "If `.context/discovery/` does not exist at Step 2 entry, record the absent-tree disposition in the Header section with an explicit no-op assertion and proceed to Step 3 — no mv/restore cycle is required because no fixture exists to isolate."

3. **Add a side-by-side trigger-phrase comparison sub-step to the audit procedure** — disc-8-2's generator extracted trigger-phrase lists from SKILL.md frontmatter and routes.md entries by prose reading and surfaced two false positives in the process. A small procedure addition — "extract the trigger-phrase set from each source into an explicit side-by-side comparison table; only declare a finding when the sets differ by content, not by order" — would prevent ordering-difference false positives. Low priority because the false positives were caught by the audit's own discipline (raised, then withdrawn) and did not propagate; medium impact on audit-authoring time savings if Phase 999's full-spec review includes a similar trigger-phrase verification.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**disc-8-1: prescribed `[acceptance-criteria]`** (weight 4, process)

- Prescribed: `acceptance-criteria` (one lesson)
- Self-reported applied: session-027 records `lessons_applied: [acceptance-criteria]`; generator-result-1 narrates application via the ten-element Acceptance Reasoning section with line references.
- Code evidence: All ten contract elements present in the deliverable with line references confirmable by independent grep — exactly 8 H2s (lines 12, 22, 39, 64, 92, 130, 142, 156), exactly 5 decision options each with state predicate + recommended sibling skill (lines 110–118), three-phase gate sentences (lines 74, 82, 90), three element H3s (lines 96, 106, 120), single-branch Pre-init Refusal (lines 39–63), Per-Option Surfacing Notes with five option-specific paragraphs (lines 132–140), Boundaries zero-write assertion verbatim at line 146 (echoed in What This Route Does NOT Do at line 162), all five routes.md trigger phrases verbatim in frontmatter description (line 3).
- Evaluator's iteration-1 catch: the handoff claimed all three Recommend-Don't-Dispatch discipline-naming words present in Element 3, but `present options` and `wait for user choice` were absent verbatim. The two-pass audit (Phase A pass 2 independent re-read) caught the inaccuracy. Iteration-2 fix added both verbatim at line 122. The inaccuracy in the iteration-1 handoff is exactly the failure mode the `two-pass-acceptance-audit` lesson was created to catch — and it was caught.

Verdict: `acceptance-criteria` was prescribed, applied, and demonstrably useful. The two-pass audit (an associated lesson, weight 2) was the mechanism that caught the only inaccuracy.

**disc-8-2: prescribed `[out-of-scope-validation, fixture-isolation-for-round-trip-tests]`**

- Prescribed: two lessons. The lessons array was extended at task-creation time (the plan's array was empty) by create-next-task with human approval at the proposed-structure gate.
- Self-reported applied: session-028 records `lessons_applied: [out-of-scope-validation, fixture-isolation-for-round-trip-tests]`; generator-result-1 narrates application: out-of-scope-validation throughout the no-fix discipline and Recommendations-for-successor handoff to disc-8-review; fixture-isolation by confirming the absent tree state and documenting the no-op disposition.
- Code evidence: 
   - `out-of-scope-validation`: M-3 (absent `.context/discovery/`) is logged as medium and routed to disc-8-review's scope, not remediated by running init. Live facilitation is named as out-of-scope with concrete percentage (65%). M-1 and M-2 raised-then-withdrawn pattern is documented inline rather than silently discarded. The discipline holds.
   - `fixture-isolation-for-round-trip-tests`: Header section (line 15) documents the absent-tree state and the no-op disposition explicitly. Step 7 (Git Status Confirmation) confirms `.context/discovery/` remains absent post-audit, byte-identical to pre-audit state. The lesson's intent (prevent committed shipped fixtures from being corrupted by save tests) is honoured by the structural confirmation that no fixture exists to corrupt — an adaptation to the absent-tree case the lesson's origin story did not anticipate but its intent supports.

Verdict: both lessons prescribed, applied, and effective. The fixture-isolation lesson received a useful generalisation: it now demonstrably applies to pre-init validation contexts where the discipline reduces to "confirm absence and document the no-op disposition," not just to populated-tree round-trip tests.

### Suggested Actions

**Promote `out-of-scope-validation` from weight 4 to weight 5 (fundamental).**

`out-of-scope-validation` was applied across multiple tasks in the discovery-framework spec — disc-3-2 (init audit, Phase 3), disc-8-2 (Phase 8 audit), and the disposition pattern echoes through multiple phase reviews where audit findings were correctly routed forward rather than silently fixed. Phase 8 specifically demonstrated the lesson's full operational shape on the most-complex audit in the spec: the audit could have run init to remediate M-3, simulated user dialogue to "complete" Step 3 / Step 4 traces, or fabricated session outcomes to populate the orchestrator's state-aggregation trace. It did none of these. The autonomously exercisable surface was named, the live-facilitation dimension was carved out with a concrete percentage, and the standing finding (M-3) was routed to disc-8-review rather than fixed.

The lesson is now demonstrably load-bearing across two distinct task shapes: integration audits (disc-3-2, disc-8-2) and conversational-skill validation tasks (disc-4-2). Its discipline operates against three failure modes — pass-with-caveat, silent-side-effect, and out-of-scope-fix-that-becomes-permanent — and Phase 8 specifically tested the third failure mode (the audit could have run init to populate the tree and then declared everything verified; it correctly refused). The track record is clean across multiple phases and multiple task shapes.

Weight 5 is appropriate because the lesson now operates at the framework-design level: it is what makes an audit's verdict trustworthy when the deliverable cannot be fully exercised in the autonomous environment. Cite the disc-8-2 audit Header section's autonomous-vs-live assertion as the canonical operational example.

**Promote `fixture-isolation-for-round-trip-tests` from weight 3 to weight 4.**

The lesson's origin story (cef-5-3 fixture corruption + cef-6-2 clone pattern) covered the populated-tree round-trip case. Phase 8 of the discovery-framework spec demonstrated the lesson generalises cleanly to the absent-tree validation case: the discipline reduces to "confirm absence and document the no-op disposition" with byte-identical pre/post assertion. The intent — prevent shipped fixtures from being corrupted by save tests — is honoured by the structural confirmation that no fixture exists to corrupt. This is a useful generalisation that the lesson's wording could pick up.

Suggested wording refinement to lessons/fixture-isolation-for-round-trip-tests.md: in the "When it applies" section, add "Pre-init validation contexts where the populated tree is expected to be absent — confirm absence at audit start, document the no-op disposition in the audit's Header section, and assert byte-identical absence at audit end." This makes the absent-tree case a documented procedure path rather than an inferred one. Promotion to weight 4 (core) reflects that the lesson now has two distinct application shapes (clone-vs-stash for populated trees, confirm-absent for missing trees) and applies across both sibling-replication and pre-init validation domains.

**Consider a new lesson: `audit-finding-disposition-discipline` (proposed weight 2).**

The disc-8-2 audit demonstrated a discipline not currently captured by any existing lesson: when an audit raises a finding and then withdraws it on closer reading, the withdrawal reasoning should be documented inline rather than silently dropped. This is what disc-8-2 did with M-1 (discovery-identity trigger-phrase drift) and M-2 (discovery-audience trigger-phrase drift). The audit trail preserves the false-positive reasoning, which is good audit hygiene — a future reader can see what the audit considered and why it was rejected, rather than reading a thinned-down "no findings here" summary.

The discipline is adjacent to `out-of-scope-validation` (which covers refusing to fix out-of-scope blockers) and `acceptance-criteria` (which covers handoff-claim accuracy) but is structurally different: it covers what an audit does with its own work-in-progress findings before final disposition. The proposed lesson would name three candidate dispositions (stand, withdraw with reasoning, route to successor) and require the withdrawal reasoning to be documented in the Findings section rather than removed.

This is a tentative suggestion, not a strong promotion candidate. One canonical application (disc-8-2) is below the bar for emerging-status promotion. Recommend deferral to the full-spec review's lesson-evolution sweep, where the cross-spec corpus of audit-style tasks (cef-5-3, cef-6-2, disc-3-2, disc-4-2, disc-8-2) can be examined collectively to see whether the discipline appears in multiple specs or only in the discovery-framework spec.

**No deprecation suggestions for Phase 8.**

Every prescribed lesson across Phase 8's two tasks was applied and effective. The lessons that have been weight-promoted across the spec's eight phases (`cross-source-schema-parity` 3 → 4 → 5; `acceptance-criteria` foundational from earlier specs; `two-pass-acceptance-audit` weight 2 with consistent application; `three-layered-portability-discipline` weight 3 with consistent application across all SKILL.md authoring phases) all continue to hold without violation in Phase 8.

**Cross-phase lesson-alignment summary across the spec's 8 phases**

The following lessons have been prescribed and demonstrably applied across multiple phases without contradicting evidence:

- `acceptance-criteria` (weight 4): prescribed and applied across Phases 2, 3, 4, 5, 6, 7, 8 — every authoring task with an enumerable contract carried it. Track record is clean. Weight 4 is appropriate.
- `two-pass-acceptance-audit` (weight 2): prescribed and applied across Phases 2, 5, 6 — every markdown-only task with an enumerable contract paired it with `acceptance-criteria`. Phase 8 demonstrated the lesson's specific operational value at disc-8-1 iteration 1 (the inaccurate claim about discipline-naming words was caught by pass 2's independent re-read). Consider promotion from weight 2 to weight 3 at the full-spec review's lesson-evolution pass — the lesson has now been applied in 6+ tasks across 4 phases with one canonical save (disc-8-1 iteration 1) where pass 2 caught what pass 1 missed.
- `three-layered-portability-discipline` (weight 3): prescribed and applied across Phases 1, 2, 3, 4, 5, 7 (and implicitly enforced in Phase 6 and Phase 8 via the markdown-only evaluator's Phase Po). All deliverables pass the portability grep across the spec. Weight 3 is appropriate.
- `cross-source-schema-parity` (weight 5): promoted across Phases 4 → 5 → 6 → 7 with three distinct canonical-source axes (sibling-replication, retrospective/corpus, synthesis). Phase 8 re-verified parity across all three axes via the audit's per-step traces (Step 4 sub-table). Weight 5 is appropriate.
- `out-of-scope-validation` (weight 4): see promotion suggestion above (4 → 5).
- `fixture-isolation-for-round-trip-tests` (weight 3): see promotion suggestion above (3 → 4).
- `conversational-vs-autonomous` (weight 4): prescribed and applied in Phases 4, 6 — every conversational skill carried the discipline. Phase 8's orchestrator extends the discipline structurally (the orchestrator is the routing-protocol-side of the conversational-vs-autonomous boundary — it surfaces options the user invokes explicitly, rather than dispatching). Weight 4 is appropriate.
- `cross-category-schema-parity-via-predecessor-read` (weight 2): prescribed and applied in Phases 5, 8. Phase 8's audit confirmed the parity holds. Weight 2 is appropriate; promotion is not yet warranted (only two phases of canonical application).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**disc-8-1 — orchestrator authoring**

- **Prompt effectiveness**: The task-creation reasoning intended a deliverable composing praxis `review-progress` (state inspection + analyse-then-display-then-wait flow) with the discovery eight-H2 idiom established in Phases 4–7, and named seven task-specific risks (eight-H2 drift, recommend-don't-dispatch softening, five-vs-six options, Phase 3 gate language, single-branch refusal, per-option-paragraph anchors, subject-identify absent case). The generator's iteration-1 deliverable held against six of the seven risks structurally; the seventh (recommend-don't-dispatch softening) was caught by the evaluator at the verbatim-keyword-grep level (a more granular check than the prompt's named risk). The prompt's explicit naming of the eight-H2 drift trap with two orchestrator-specific anchors ("Five Decision Options" hoisted out of Element 5; "Recommend-Don't-Dispatch" promoted) was effective — neither anchor was tripped.

- **Prompt issues**: The prompt's discipline-naming words for Element 3 (`recommend`, `present options`, `wait for user choice`) were intended as verbatim keywords for grep auditability, but the prompt did not explicitly state this — the evaluator's prompt mirrored the same listing, leading to the iteration-1 ambiguity (the generator wrote a semantically-equivalent line that did not contain the verbatim phrases). This was the only prompt-level issue. Iteration 2 resolved cleanly with a single-sentence patch.

- **Template catalogue usage**: `generator/skill-implementation.md` was adapted (per manifest.yaml customisations) for an orchestrator-shaped skill. The four customisations recorded in the manifest (review-progress composition, three-element contract substitution, Phase-Gated Orchestration Flow vs Synthesis Flow, evaluator's task-specific Phase Q checks) are clean and reusable. The standard documentation template was correctly defaulted to (no deviation report needed for a single-iteration evaluator finding that resolved on iteration 2).

- **Validations accuracy**: `validations: []` was correct — the deliverable is a single markdown file with no runtime check applicable. The evaluator's Phase S (single-file + 8 H2 + 3+3 H3 counts), Phase P (frontmatter + gate-sentence + five-decision-option + recommend-don't-dispatch + routes.md trigger alignment), Phase Po (portability grep), Phase A (two-pass audit), and Phase Q (seven task-specific checks) collectively provided rigorous assurance. The one missed check was the verbatim-vs-semantic ambiguity in Phase P step 5, caught manually by the evaluator and resolved in iteration 2.

**disc-8-2 — end-to-end audit + routes.md Status finalisation**

- **Prompt effectiveness**: The task-creation reasoning intended a static integration audit with the Autonomous-vs-Live Boundary discipline applied verbatim from the audit.md template, plus a small carved-out routes.md Status edit. The generator's iteration-1 deliverable applied the discipline correctly in the Header (autonomous scope assertion), Out-of-Scope Observations (live-facilitation verbatim observation, 65% percentage), and the per-step verdict table ("requires live run" applied to seven sub-rows). The carve-out for the routes.md Status edit was respected (the no-fix discipline applied to skill SKILL.md files and `.context/discovery/` state, but not to the routes.md Status paragraph as defined by the carve-out). The iteration-1 evaluator finding was an internal-coherence issue (Summary `partial | 1` count unsupported by per-step verdict table) — a precision issue, not a discipline issue — and was resolved on iteration 2 by adding a `review-questions` sub-row to Step 4.

- **Prompt issues**: The audit-procedure.md Step 2 fixture-isolation procedure assumed a populated `.context/discovery/` tree. The generator handled the absent-tree case correctly by inference but the procedure file did not document this case. This is a procedure-file improvement (suggested in process reflection 2 above), not a substantive prompt failure. The two false-positive trigger-phrase findings (M-1, M-2) added noise to the audit but were caught by the audit's own discipline (raised, then withdrawn with reasoning).

- **Template catalogue usage**: `generator/audit.md` + `generator/audit-procedure.md` pairing was used (per manifest.yaml customisations). The five customisations recorded are clean: end-to-end seven-step procedure, two-deliverable carve-out, Autonomous-vs-Live Boundary discipline, evaluator's two task-specific Phase Q checks, lessons array extended to `[out-of-scope-validation, fixture-isolation-for-round-trip-tests]` with human approval. The deviation documentation template was correctly defaulted to (e2e validation tasks routinely surface integration findings, even clean-pass audits typically have non-trivial out-of-scope observations).

- **Validations accuracy**: `validations: []` was correct. The evaluator's Phase S (deliverable structure + Autonomous-vs-Live assertion + verbatim out-of-scope observation + git-status scope check + routes.md edit boundedness), Phase P (per-step verdict table + verdict vocabulary + Recommendations naming disc-8-review + routes.md Status paragraph parity), Phase Po (portability grep), Phase Q (no-fix + no-simulation + fixture-isolation + Autonomous-vs-Live discipline correctness) collectively provided rigorous assurance.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| disc-8-1 | templates/base/standard-pipeline.yaml | 5 customisations | None — eight-H2 contract preserved cleanly; recommend-don't-dispatch correctly housed as Element 3, not as a ninth H2 |
| disc-8-2 | templates/base/standard-pipeline.yaml | 5 customisations | None — fixture-isolation absent-tree case handled by inference (suggested as procedure-file improvement) |

### Pattern Observations

**Customisation candidates.** The orchestrator-shaped skill pattern (review-progress dashboard composed with the discovery eight-H2 idiom) is a single-instance customisation in this spec. If future frameworks introduce orchestrator-shaped skills with similar shape (state-aggregation + decision-options + recommend-don't-dispatch semantic), the customisations recorded in disc-8-1's manifest (Phase-Gated Orchestration Flow vs Synthesis Flow; Element 1 = State Aggregation, Element 2 = Five Decision Options, Element 3 = Recommend-Don't-Dispatch) would form the basis of a new generator template variant `generator/orchestrator-skill.md`. This is not yet warranted — one canonical application is below the bar for template extraction. Recommend deferral until a second orchestrator-shaped skill emerges in another framework. If a third framework comes along that also needs an orchestrator, this becomes a higher-priority extraction candidate.

**Context removal candidates.** No context files appeared in 2+ task folders unused. Both disc-8-1 (5 context files) and disc-8-2 (4 context files including the audit-procedure.md runbook) had every context file actively used by the generator. The handoffs explicitly cite reads of every listed context file. No removal candidates.

**Optional step candidates.** No pipeline steps were skipped in 2+ tasks. Both tasks ran the full evaluator + documentation pipeline. The fast-path iteration-2 evaluator pattern (only re-verify the targeted fix + Phase Po) is a documented evaluator behaviour, not a skipped step.

**Handoff format candidates.** No handoff formats caused downstream parsing problems. The disc-8-2 generator's documentation handoff includes structured `audit_summary` block with headline counts (pass: 3, partial: 1, out-of-scope: 2, requires-live-run: 7, fail: 0; high: 0, medium: 1, actionable-low: 0) that the documentation step consumed cleanly. The structured-counts block is a useful pattern for audit-style task documentation handoffs and could be elevated as a template recommendation (see Specific Recommendations below).

### Specific Recommendations

**Recommendation 1** (priority: low, deferrable to full-spec review)

- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (the markdown-only evaluator template)
- **Change**: Add a one-paragraph rubric to Phase P / Phase Q distinguishing three keyword-grep semantics: verbatim grep auditability (the listed phrases must appear as exact substrings; absence is a finding), anti-pattern grep (presence is the failure condition), indicative semantic keywords (guides qualitative reading; absence is not by itself a finding). Cite the disc-8-1 iteration-1 finding (`present options` / `wait for user choice` keyword-phrase absence) as the validating evidence.
- **Evidence**: disc-8-1 evaluator process reflection explicitly identified the ambiguity as a friction point. The strict-grep call was correct in this case (the phrases were intended as verbatim audit anchors), but the call was made by judgment rather than from documented rubric.
- **Rationale**: The markdown-only evaluator template is used across 22+ tasks in this spec. A small rubric clarification would prevent the same ambiguity in future orchestrator-style or discipline-keyword-grep evaluators without affecting tasks that use keywords semantically.

**Recommendation 2** (priority: low, deferrable to full-spec review)

- **Template**: `.context/praxis/templates/generator/audit-procedure.md` (or this spec's local audit-procedure.md if that is the canonical)
- **Change**: Extend Step 2's text to explicitly cover the absent-tree case: "If `.context/discovery/` does not exist at Step 2 entry, record the absent-tree disposition in the Header section (no fixture to isolate; no mv/restore cycle required), assert byte-identical absence at Step 7, and proceed to Step 3. The fixture-isolation discipline reduces to a no-op confirmation when no fixture exists to corrupt."
- **Evidence**: disc-8-2 generator process reflection explicitly identified this gap. The generator handled the case correctly by inference but the procedure file's text only described the populated-tree case.
- **Rationale**: Audit-procedure runbooks are read at runtime as authoritative; gaps in the runbook force the generator into first-principles reasoning that should be unnecessary for a documented procedure.

**Recommendation 3** (priority: low, deferrable to full-spec review)

- **Template**: `.context/praxis/templates/documentation/standard.md` and `.context/praxis/templates/documentation/deviation.md` — both
- **Change**: Add an optional `audit_summary` structured block (with sub-keys `headline_counts`, `medium_finding`, `out_of_scope_observation`, `routes_audited`, `routes_status_edit`, etc.) to the documentation handoff format. The disc-8-2 documentation handoff included this block ad hoc; it was useful for the documentation step's parsing and could be useful for future audit-style documentation handoffs.
- **Evidence**: disc-8-2 documentation handoff. The block was generated by the documentation agent without prompt direction and consumed cleanly downstream (session-028 narrative incorporates the headline counts directly).
- **Rationale**: Audit-style tasks have stable handoff structure (headline counts, severity tally, standing-vs-withdrawn finding count). Recording this structure formally in the documentation template would enable consistent downstream consumption for the full-spec review and for future audit task documentation handoffs.

---

## Recommendation: APPROVE

Phase 8 closes the framework's user-invocable surface cleanly. The orchestrator's eight-H2 contract is intact; the audit's Autonomous-vs-Live Boundary discipline was applied correctly; the routes.md Status paragraph rewrite is bounded and prose-clean. Both tasks resolved their iteration-1 evaluator findings on iteration 2 with precise targeted fixes — the failure_count: 1 signature on each task is healthy two-pass-audit signal, not a quality concern. No critical, high, or new medium-severity structural findings.

The two Medium recommendations (M1: A2 cross-reference; M2: A3 wording refinement) are spec.md-edit hygiene items, not code defects. The one Low recommendation (L1: audit Summary paragraph references withdrawn findings) is a presentation-layer artefact that does not affect correctness. All three are acceptable to defer to a small Phase 8 review-fix or to roll forward into the full-spec review.

The lesson recommendations (promote `out-of-scope-validation` 4 → 5; promote `fixture-isolation-for-round-trip-tests` 3 → 4; consider deferring `audit-finding-disposition-discipline` as a new lesson candidate to the full-spec review; consider promoting `two-pass-acceptance-audit` 2 → 3 at the full-spec review) are weight-promotion proposals and a tentative new-lesson candidate — none are remediation requirements for Phase 8. The template catalogue recommendations (markdown-only evaluator keyword-grep rubric; audit-procedure absent-tree disposition; documentation audit_summary block) are also deferrable.

With Phase 8 approved, the framework is ready for the Phase 999 full-spec review. The integration trace surfaced no structural drift across the eight phases of authoring; cross-source schema parity holds across all three established axes; the orchestrator composes existing patterns without introducing new shapes that haven't been validated.

If the user prefers to address M1, M2, and L1 before the full-spec review, a small review-fix pass (one spec.md edit + one audit-deliverable Summary paragraph rewrite) is the appropriate scope. If the user prefers to roll these forward, they are recorded here for the full-spec review's lesson-evolution and template-catalogue passes.
