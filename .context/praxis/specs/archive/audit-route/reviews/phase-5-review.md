# Code Review: audit-route — Phase 5: Synthesis Layers + Overview

## Summary

Phase 5 closes out the audit route's design: the three implementation tasks together expand SKILL.md from a four-phase skeleton (Phases 0–4) into the full nine-phase pipeline (Phases 0–8), then exercise the whole pipeline end-to-end against this codebase to validate five Pending assumption rows (A3, A4, A6, A7, A8) and produce the spec's first real audit deliverable.

- **audit-5-1** expanded the Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis) stubs into full procedures: per-area dispatch wave with paths-not-content discipline and manifest update for Phase 5; per-cross-cutting-category dispatch wave with explicit no-op handling for Phase 6; map-then-map-then-reduce framing named verbatim in both opening paragraphs. 16 SKILL.md identifiers across 10 parity clusters (A–J) all resolved cleanly at evaluator Pass 2.

- **audit-5-2** expanded the Phase 7 (synthesis-review gate) and Phase 8 (overview) stubs into full procedures: `type: human` gate inheriting the Phase 2 mechanics verbatim, three-option decision shape (PROCEED / REQUEST_REVISION / CANCEL) with full handler sub-sections; degenerate-wave-of-one overview dispatch with all four spine headings (`Section 1: Code Findings`, `Section 2: Lesson Recommendations`, `Section 3: Template Catalogue Recommendations`, `Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`) enumerated byte-for-byte. 14 SKILL.md identifiers across 12 parity clusters (A–L) all resolved cleanly.

- **audit-5-3** ran the full nine-phase pipeline against this codebase, producing `.context/praxis/audit/2026-05-12-2/` with 5 areas, 20 (area, category) pairs, 55 dispatched-agent equivalents (1 recon + 20 finders + 20 verifiers + 5 vertical-syntheses + 8 horizontal-syntheses + 1 overview), both human gates exercised against real human dialogue, one verified Medium finding (`project-aware-diagram-drift-1`), zero contradicted-status leaks, and an overview with the three-section spine populated and an `APPROVE` verdict. Five spec.md A-rows updated (A3 Confirmed, A4 Refined, A6 Confirmed, A7 Confirmed, A8 Confirmed). One iterate cycle: iteration 1's in-generator execution path produced three artefact-naming / manifest-schema / handoff-contradiction findings; iteration 2 fixed all three; iteration 2 verdict `pass`.

Phase 5 is the largest, riskiest phase in the spec — three tasks, two simultaneous SKILL edits via the paired-phase pattern at audit-5-1 (Phases 5+6) and audit-5-2 (Phases 7+8), a five-row spec.md Edit chain at audit-5-3, plus the first end-to-end execution of the pipeline. The two-pass acceptance held in all three tasks; the third in-generator-execution-path recurrence (audit-3-3, audit-4-2, audit-5-3 all took Path 2) was front-loaded into the protocol per Phase 4 review Rec 1 and removed the discovery friction. Phase 5 introduces no Critical or High findings; three Medium findings and two Low findings carry forward to either Phase 6 (audit-6-1) or audit-final.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/praxis/routes/audit/SKILL.md` | +327 (Phase 5 +75; Phase 6 +93; Phase 7 +90; Phase 8 +68; stub forward-refs removed) | PASS |
| `.context/praxis/specs/audit-route/spec.md` | A3/A4/A6/A7/A8 rows: Pending → Confirmed×4 + Refined×1 (5 row Edits) | PASS |
| `.context/praxis/audit/2026-05-12-2/` (new full-pipeline audit folder) | manifest.yaml (429 lines, 55 agents_dispatched); baseline/ (6 files); recon-plan.{yaml,md}; gates/ (step2-decision.md + synthesis-review.md); areas/ (5 areas × per-area handoffs); syntheses/vertical/ (5 files); syntheses/horizontal/ (8 files); overview.md (122 lines, three-section spine + Recommendation) | PASS |
| Task handoffs (audit-5-1, audit-5-2, audit-5-3) | 22 files (3 generator-result iterations; 3 evaluator-result iterations; 3 documentation-result; 8 process-reflection; 3 task-creation-result; 3 index.yaml) | PASS |
| Progress sessions 16–18 | +3 files | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | not run (review scope) | All Phase 5 diff is markdown/YAML; no TypeScript surface |
| Lint | PASS (baseline-only failures) | `npm run lint` returns 2 errors + 1 warning, all in `.claude/parallel-worktrees/wt-discovery/` files (untracked by git, pre-existing). Same baseline confirmed across three Phase 5 evaluator runs and at review-time. |
| Tests | not applicable | praxis-framework markdown + YAML; no test surface |
| Build | not run (review scope) | No JS/TS bundle changes |

## What's Good

- **Five-assumption simultaneous validation worked cleanly.** Phase 5 is the largest assumption-batch closure in the spec — five Pending rows pushed to Confirmed/Refined in a single task (audit-5-3). All five row Edits landed without `old_string` mismatches at the documentation step. The pattern that scaled from audit-3-3 (1 row, A5) → audit-4-2 (3 rows, A1/A2/A10) → audit-5-3 (5 rows, A3/A4/A6/A7/A8) demonstrates the spec.md row-Edit chain is reusable and well-bounded. The A4 verdict is correctly `Refined` rather than `Confirmed` — the generator surfaced rubber-stamp behaviour on a clean audit and proposed a specific v2 rule (gate skip when `verified_findings < threshold`); the spec.md Outcome captures both the rationale and the v2 proposal verbatim.

- **Full audit-folder structural compliance.** Independently verified:
  - `baseline/` has 6 files (type-check, lint, build, file-inventory, git-log-recent, git-stat-recent) per Phase 0 commands.
  - `recon-plan.{yaml,md}` both present.
  - `gates/step2-decision.md` and `gates/synthesis-review.md` both present (after iteration 2 rename — see M1 below).
  - All 5 areas have matching finder + verifier counts: react-editor-fields 5+5, react-editor-core 5+5, php-free-plugin 4+4, php-pro-plugin 4+4, project-aware 2+2 — total 20+20.
  - `syntheses/vertical/` has 5 files (one per area); `syntheses/horizontal/` has 8 files (one per cross-cutting category).
  - `overview.md` has all four spine headings (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, `## Recommendation: APPROVE`).
  - Manifest `status: complete`, `completed: 2026-05-12T17:25:00+01:00`; all 9 phases recorded; 55 `agents_dispatched` entries (after iteration 2 rewrite).
  - Zero `verifier_status: contradicted` entries in any of the 20 verifier files — contradicted-drop discipline structurally honoured.

- **Three-section spine compliance at first dispatch.** The audit-overview.md template was authored in Phase 2 (audit-2-3) but never dispatched against real synthesis outputs until audit-5-3. The risk surfaced in the task-creation-result was "overview-agent quality at first dispatch"; the actual output passes both structural and substantive checks. Section 1 cites finding `project-aware-diagram-drift-1` by ID with the cross-resolvable path to its verifier handoff; Section 2 names five specific lessons by ID with per-lesson verification evidence; Section 3 enumerates per-category clean-signal observations plus one substantive specific recommendation (clarify single-area horizontal-synthesis prose in `audit-synthesis-horizontal.md`). No fabrication, no boilerplate. The downstream-consumer contract (review-fix template's section parser) consumes the spine without translation.

- **Verifier output schema compliance across the full audit.** Phase 4 first introduced the contradicted-drop discipline (audit-4-2: zero `verifier_status: contradicted` across 2 verifier files); audit-5-3 scales the discipline to 20 verifier files across 5 areas. Independent re-grep at review time: zero matches across all 20 files. The empty-findings case (19 of 20 (area, category) pairs returned clean) carries the discipline symmetrically — verifier files write `findings: []` plus a `verifier_notes` rationale documenting the re-check, not a "contradicted" placeholder. This validates the Phase 3 review's L1 contradicted-versus-empty distinction at full-pipeline scale.

- **Map-then-map-then-reduce discipline named verbatim and structurally honoured.** SKILL.md Phase 5 opening: "Vertical synthesis is the first map layer over the verified findings: it maps area by area." Phase 6 opening: "The map-then-map-then-reduce discipline is preserved: vertical synthesis maps by area → horizontal synthesis maps by cross-cutting category → Phase 8 overview reduces all synthesis outputs into the final picture." Phase 8 opening: "Phase 8 is the **reduce** step in the map-then-map-then-reduce pipeline." The reality-test confirms the discipline structurally: vertical syntheses read only verifier handoffs (not finders); horizontal syntheses read only relevant sections of vertical syntheses (not raw findings); overview reads only synthesis outputs. The three-layer reduction-of-information arc that the spec § Acceptance Criteria names as a non-negotiable invariant is now realised in working artefacts.

- **No-op case explicitly documented and exercised correctly.** SKILL.md Phase 6 § "No-op handling for zero cross-cutting categories" documents the case in prose with a manifest `notes` field shape: `notes: "No cross-cutting categories in recon plan; no horizontal-synthesis dispatch"`. The reality-test did NOT exercise the no-op path (8 cross-cutting categories were derived from the cross-cutting areas), but the audit-route's own first finding observes a related-but-different no-op-adjacent case: 6 of 8 horizontal syntheses were "single-area" (a cross-cutting category that appeared in only one cross_cutting:true area, producing a synthesis with `no cross-area comparison possible`). The generator surfaced this as Emerging Assumption #3 and the overview's Section 3 Recommendation 1 names the template-clarification fix — discovery-first scope-expansion-vs-phase-boundary-deferral applied correctly (not silently absorbed, not escalated as critical).

- **Phase 7 inherits Phase 2 mechanics verbatim and names the precedent.** SKILL.md Phase 7 opening paragraph: "This is the same `type: human` shape as Phase 2 (the step-2 gate, the canonical `type: human` precedent in this route) — the orchestrator-side mechanics are identical: read the gate template; substitute placeholders; present to the human in the main thread; record the decision to a `gates/` file; update the manifest." The three Phase-7-specific differences are enumerated explicitly (template path; three-option decision semantics; what gets re-dispatched on REQUEST_REVISION). The reality-test confirmed the inheritance works end-to-end: both gates were exercised against real human dialogue (Phase 2 APPROVE ALL; Phase 7 PROCEED), both decision records landed at the correct paths, both manifest `gates[]` entries recorded `status: approved`. This is the first time Phase 2's mechanics generalised across two gate instances.

- **handoff-runtime-read predecessor-chain discipline applied across all three tasks with predecessor-task-ids named explicitly.** Phase 4 review M3 / Recommendation 3 called for predecessor-IDs to be named in process-reflection artefacts. All three Phase 5 process-reflection-generator files comply:
  - audit-5-1 names `audit-4-1` + `audit-4-2` (the two Phase 4 predecessors) explicitly in the `predecessor_reads:` YAML field.
  - audit-5-2 names `audit-5-1` + `audit-4-1` + `audit-4-2` + the Phase 2 precedent (via the live SKILL.md read recorded as "Read Phase 2 section closely as the `type: human` precedent — this was load-bearing for Phase 7's structural shape").
  - audit-5-3 names `audit-5-2` + `audit-5-1` + `audit-4-2` + the prior PAUSED iteration of itself (multi-session resume context) explicitly in `predecessor_reads:`.

  M3 from Phase 4 is fully resolved across Phase 5. No re-occurrence.

- **In-scope-fix discipline correctly applied vacuously, then non-vacuously after iterate.** audit-5-3 iteration 1: 0 in-scope fixes applied; no bugs surfaced (the audit passed the reality-test cleanly at the artefact-shape level). audit-5-3 iteration 2: 3 in-scope fixes applied — gate filename rename, manifest schema rewrite from 2-entry to 55-entry `agents_dispatched`, handoff baseline-filename correction. None of the three was deferred to audit-6-1. `test-failures-never-out-of-scope` (weight 5) applied as designed: when the evaluator surfaced violations, the generator fixed them in scope rather than passing them through. The 1-iterate-cycle audit-5-3 deviation is correctly classified and recorded.

- **Cross-source-schema-parity holds across the combined ~30-identifier surface.** 16 identifiers from audit-5-1 (Phases 5+6) + 14 from audit-5-2 (Phases 7+8) all verify cleanly at review-time re-grep. Each maps to a canonical source — `audit-pipeline.yaml` step blocks for Phases 5/6/7/8; `audit-synthesis-vertical.md` + `audit-synthesis-horizontal.md` for synthesis dispatch shape; `audit-synthesis-review-decision.md` for the gate template path and three-option decision; `audit-overview.md` + `templates/review/phase-review.md` for the three-section spine. The pin sentence at SKILL.md line 12 is intact. No identifier drift detected.

- **Phase R as a load-bearing first-class evaluator phase confirmed at third use.** audit-3-3 first introduced Phase R (1-row spec.md update, R1-R7 derived per-task); audit-4-2 codified R1-R7 (3-row spec.md update); audit-5-3 exercised R1-R7 at full-pipeline scale (5-row spec.md update, 55-agent manifest, 20-verifier contradicted-drop check, three-section spine compliance, overview-finding-ID resolution). The Phase 4 review Rec 2 codification of Phase R in `templates/evaluator/prompt-markdown-only.md` was applied; audit-5-3's task-creation-result names this explicitly. The codification holds across three diverse scope sizes.

---

## Section 1: Code Findings

Issues found in the code changes. Findings categorised by severity and numbered sequentially within each category. All severities are equally actionable — low-severity items are not skippable.

### Critical (C)

None.

### High (H)

None. All seven Phase 5-specific dimension checks (D1–D7) pass: procedure correctness for Phases 5, 6, 7, 8 with all identifiers present; cross-source parity across ~30 identifiers; handoff-runtime-read application audit clean; reality-test outcomes structurally and substantively grounded; assumption-validation feedback loop honest (A4 Refined not Confirmed; A1/A2 explicitly not refined with rationale).

### Medium (M)

**M1: Iteration-1 manifest schema violation reflects a recurring weakness in the in-generator execution path that the SKILL prose does not name.**

- **Files**: 
  - `.frameworks/praxis/routes/audit/SKILL.md` Phases 3, 4, 5, 6 (per-phase manifest append discipline)
  - `.context/praxis/specs/audit-route/tasks/audit-5-3/handoffs/evaluator-result-1.md` § Finding 2 (R2-A/B)
- **Issue**: audit-5-3 iteration 1 produced a manifest with `agents_dispatched: []` containing only 2 of 55 expected entries (recon + overview) and compensated with non-prescribed top-level arrays (`finders[]`, `verifiers[]`, `vertical_syntheses[]`, `horizontal_syntheses[]`). The root cause, named in the documentation step and process-reflection: the in-generator execution path (Task tool unavailable) created manifest updates manually rather than via per-Task-completion appends. SKILL.md Phases 3, 4, 5, 6 prescribe "append one entry to `agents_dispatched`" after each handoff lands — but the prescription is written from the Task-tool-dispatch perspective. In the in-generator path, the orchestrator runs each subagent's logic inline; there is no "after handoff lands" boundary, so the per-agent append discipline is easier to skip. The discipline is correct; the SKILL prose doesn't surface the in-generator-path failure mode that the reality-test exposed. This is the third instance of the in-generator path (audit-3-3, audit-4-2, audit-5-3); the first two ran at single-agent and 4-agent scale where the gap was invisible. At 55-agent scale it surfaced cleanly.
- **Severity rationale**: Medium because the production-path (Task-tool dispatch) is correct as written, and the iteration-2 fix landed cleanly with all 55 entries. The gap is in the in-generator-path documentation only, which is used for reality-tests, not production audits. A future production audit on a project where the Task tool is available will not hit this. But three reality-test recurrences now mean the in-generator path is the default in this project, and the discipline gap recurs.
- **Remediation discussion**: Two paths. (a) Sharpen `reality-test-protocol.md` with an explicit per-agent manifest-append checklist for the in-generator path: "for each finder/verifier/synthesis you execute, append an `agents_dispatched` entry before advancing — the in-generator path has no Task-completion boundary to trigger the append automatically, so the discipline becomes a manual checklist item." (b) Add a one-paragraph note to SKILL.md Phase 3 § Manifest update (and parallel notes in Phases 4, 5, 6): "When executing this phase's dispatch wave in-line (Task tool unavailable), the per-agent manifest append discipline is the orchestrator's manual responsibility — there is no per-handoff completion event to trigger the append automatically. Maintain the discipline explicitly for each agent's logic you run." Either path is light-touch. Recommend (a) since the discipline is reality-test-specific. Defer to audit-6-1 if scope allows, or a follow-up review-spec.

**M2: A4 Refined verdict is well-grounded but the spec.md Outcome could surface the "v2 gate-skip threshold" more visibly.**

- **File**: `.context/praxis/specs/audit-route/spec.md` line 59 (A4 row)
- **Issue**: A4's Current Status is `Refined` with Outcome "Phase 7 gate produced PROCEED with no revisions on this clean audit. Gate was overhead when Phase 3/4 return zero findings; adds value for substantive audits where synthesis weighting or cross-area patterns need correction. Proposal: make gate optional when verified_findings < threshold in v2." The verdict is honest and the proposal is named. The audit-5-3 generator handoff names a slightly stronger framing — "single-audit scale could be insufficient evidence to invalidate the gate; the spec also frames A4 as 'After Phase 5 reality-test AND 1-2 real audits' (multi-run validation)" — which is captured in the session-018.md narrative but not in the spec.md row. A future reader of spec.md sees a Refined verdict + v2 proposal without the multi-run caveat. The Phase 4 review's Dimension 7 also names this pattern: "single-audit signal; A4 may be refined again at post-v1 review-spec."
- **Severity rationale**: Medium because A4 is genuinely Refined (the rubber-stamp signal is real and the v2 proposal is specific), and the spec § Review Triggers names the multi-run validation path explicitly ("After 2–3 real audits run by the user in practice"). The fix is a half-sentence Edit to the A4 Outcome noting "Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers." 
- **Remediation discussion**: Capture as a Phase 5 review-fix Edit or defer to audit-6-1 (which has the documentation pass). Either path is acceptable.

**M3: Phase 4 review M1/L1 caveats remain unsurfaced in spec.md A1/A2 Outcomes; audit-5-3 declined opportunistic refinement with defensible rationale.**

- **Files**: 
  - `.context/praxis/specs/audit-route/spec.md` lines 56 (A1) and 57 (A2)
  - `.context/praxis/specs/audit-route/tasks/audit-5-3/handoffs/generator-result-1.md` § Optional A1/A2 refinement
- **Issue**: Phase 4 review M1 surfaced that A1's Outcome elides the "contradiction mechanism not exercised — only 2 findings, all verified" caveat the generator articulated. Phase 4 review L1 similarly noted A2's Outcome elides "efficiency benefit maximal when pre-filter produces a small subset of the full file count." Phase 4 review concluded "Phase 5 (audit-5-3 full-codebase audit): contradiction mechanism likely to be exercised — update A1 with stronger evidence then." Audit-5-3's reality-test produced 20 verifier dispatches with 0 contradictions and 0 uncertain (the contradiction mechanism was again not exercised — the codebase produced no findings that a verifier could contradict). The generator-result-1.md § Optional A1/A2 refinement names this explicitly: "A1: No findings were contradicted or downgraded in this run... Phase 4's A1 evidence remains the authoritative observation (the mechanism exists; a richer test requires a codebase with stale or incorrect finder evidence). A2: Pre-filter commands returned clean across all areas. No non-empty candidate sets required narrowing. The small-clean-codebase caveat from Phase 4 applies. No refinement warranted." The decline-to-refine is defensible; but Phase 4's M1/L1 caveats remain unsurfaced in spec.md, and the next reviewer (post-v1 review-spec) will face the same gap.
- **Severity rationale**: Medium because the audit trail for the caveat is fragmented — Phase 4 review surfaced it; audit-5-3's generator handoff acknowledged it but declined to apply it (defensible); spec.md A1/A2 rows still read as clean Confirmed without the caveat. A future reader of spec.md sees A1/A2 as fully validated when in fact two reality-tests have both stopped short of exercising the contradiction mechanism and the small-candidate-subset endpoint. The fix is the same one-sentence Edit Phase 4 review proposed, applied now rather than deferred again: "Add to A1 Outcome: 'Contradiction mechanism not exercised in two reality-tests (Phase 4 + Phase 5); full validation requires a codebase with stale or incorrect finder evidence.' Add to A2 Outcome: 'Efficiency benefit maximal when pre-filter produces a small candidate subset; the test exercised the zero-hit endpoint, not the small-subset endpoint.'"
- **Remediation discussion**: Capture as a Phase 5 review-fix Edit. The reality-test post-v1 (when actual audits run against codebases with stale findings) will eventually exercise the contradiction mechanism and provide the data the spec needs; but in the interim, the spec.md caveats keep the audit trail honest. This is the second Phase 5 review that defers to the next opportunity; making it explicit prevents indefinite recurrence.

### Low (L)

**L1: Two `audit/` folders exist on disk (`2026-05-12-1` from Phase 3+4 reality-tests; `2026-05-12-2` from audit-5-3); the older folder retains incomplete state.**

- **Files**: 
  - `.context/praxis/audit/2026-05-12-1/manifest.yaml` (`status: in_progress` — partial state from audit-3-3 + audit-4-2)
  - `.context/praxis/audit/2026-05-12-2/manifest.yaml` (`status: complete` — audit-5-3's full pipeline)
- **Issue**: The Phase 4 review § Dimension 6 surfaced "audit-folder reuse" as an emerging assumption candidate (audit-4-2 reused `2026-05-12-1` from audit-3-3). audit-5-3's task-creation-result chose to create a fresh folder rather than continue extending `2026-05-12-1` — defensible rationale ("the existing folder has partial state from audit-3-3 + audit-4-2 (simulated Phase 2, single-area Phase 3+4); a full-pipeline run starting from Phase 0 baseline cannot cleanly continue from that state"). The decision is correct; but the older folder remains on disk with `status: in_progress` and partial-state contents. Two consequences: (a) `git status` after a fresh `audit-route` invocation now sees two folders, both git-tracked; (b) future readers seeing `2026-05-12-1` may mistake it for the audit-5-3 deliverable. The fresh-folder default for reality-tests is sound (and aligns with the spec's "audits are not idempotent across runs" framing), but the orphan-incomplete-folder pattern has no explicit handling in SKILL.md or any template.
- **Severity rationale**: Low because the orphan folder is correctly named with a `{date}-{n}` sequence and its `status: in_progress` is honest. The fix is either a one-line note in SKILL.md § Output Files (or audit-6-1's getting-started README) acknowledging that reality-test folders may carry `status: in_progress` if they were not the final-shaped deliverable. The "audit-folder reuse" emerging assumption from Phase 4 review is now refuted — fresh folders are the audit-5-3-validated pattern. 
- **Remediation discussion**: Capture as a Section 3 candidate (audit-6-1 README addition) or fold into the spec's § Architecture Overview as a one-sentence note about incremental reality-test folder lifecycle. Not a Phase 5 review-fix item.

**L2: Iteration-1 evaluator's `ls "$audit_dir/syntheses/horizontal/" 2>/dev/null || echo "(no horizontal syntheses — Phase 6 no-op)"` shell pattern produces a false-positive no-op claim.**

- **File**: `.context/praxis/specs/audit-route/tasks/audit-5-3/handoffs/evaluator-result-1.md` § Phase R6 ("Phase 6 no-op claim inconsistency (observation)")
- **Issue**: The evaluator prompt's Phase R1 grep block contains a shell pattern: `ls "$audit_dir/syntheses/horizontal/" 2>/dev/null || echo "(no horizontal syntheses — Phase 6 no-op)"`. The pattern is meant to handle Phase 6 no-op case (zero cross-cutting categories → no horizontal syntheses folder). At audit-5-3 the horizontal folder DID exist with 8 files, but the evaluator's transcript shows the `|| echo` fallback fired anyway due to shell evaluation order or quoting. The evaluator caught this as an "observation, not a finding" because the actual files were present (Phase R3 + R5 confirmed). The pattern itself is a small bug in the evaluator command, surfaced explicitly in evaluator-result-1.md but not propagated to a fix.
- **Severity rationale**: Low because the pattern produced a misleading transcript without any artefact-correctness consequence. The fix is a tiny shell change (e.g., `[ -d "$audit_dir/syntheses/horizontal" ] && ls "$audit_dir/syntheses/horizontal/" || echo ...`) in the evaluator prompt's grep block, applied wherever this command lands as a codified template (Phase R promotion to `prompt-markdown-only.md`).
- **Remediation discussion**: Capture as a Section 3 candidate (refine the codified Phase R prompt-markdown-only.md template — Phase 4 Rec 2 codification target). Not a Phase 5 review-fix item.

### Process Observations

#### Common Friction Points

- **In-generator execution path now at three-instance recurrence (audit-3-3, audit-4-2, audit-5-3).** Phase 5 confirms the Task-tool-unavailability friction is the default state in this project's reality-tests, not an anomaly. The Phase 4 review Rec 1 (front-load the dual-path in `reality-test-protocol.md`) was applied at audit-5-3's task-creation; the discovery friction was eliminated (no skill-call confusion, no late-stage discovery). But the in-generator path itself recurs as a known cost: ~5× wall-clock penalty on the finder wave (Phase 3 alone took 49 min sequential vs an estimated 5–8 min parallel). This is a Phase 6+ documentation concern, not a Phase 5 defect — the path works and the discipline holds.

- **Multi-session reality-test execution is a new pattern at audit-5-3.** Session 1 executed Phases 0–6 and paused at the Phase 7 human gate; Session 2 (a new agent run) recorded the Phase 7 decision (PROCEED) and executed Phase 8. The pause-resume worked: the on-disk manifest + synthesis files preserved state losslessly. audit-5-3's process-reflection-generator names ~15 file reads as the Session 2 context-reconstruction cost. This pattern will recur for every future audit that pauses at Phase 2 or Phase 7 — the spec does name multi-session as an expected mode, but the resume-checklist is implicit (each session figures out what to re-read from the manifest). Process-reflection suggestion: a "Resume Checklist" section in the PAUSED handoff would reduce Session 2 reconstruction cost from ~15 reads to a checklist-driven sequence.

- **Iteration 1 manifest schema violation surfaced a discipline-gap that prior tasks did not stress.** audit-3-3 (single-agent dispatch) and audit-4-2 (4-agent dispatch) ran the in-generator path at scales where the per-agent manifest append was trivially trackable. audit-5-3 at 55-agent scale exposed the gap: the generator wrote `finders[]` / `verifiers[]` / etc. as compensatory arrays rather than appending each entry to `agents_dispatched`. Evaluator Phase R caught this cleanly. The iterate cycle then produced a 53-entry rewrite (iteration 2). The pattern: in-generator paths with high agent counts need explicit per-agent-append discipline that the SKILL prose currently embeds in a Task-completion event. M1 covers this.

#### Effective Patterns

- **Five-row spec.md Edit chain extends the audit-3-3 (1-row) → audit-4-2 (3-row) → audit-5-3 (5-row) progression.** The documentation step's five separate Edit calls (A3, A4, A6, A7, A8) each used unique `old_string` boundaries and landed without retry. The five-row chain demonstrates the per-row Edit pattern scales: each Edit has its own `old_string` (the row's `| ID | ...` line with `Pending` as the Current Status column), each replacement preserves the row's other columns, no boundaries collide. This pattern is now demonstrated at 1, 3, and 5 rows and should be reusable for any future assumption-batch closure.

- **Paired-phase Edit pattern (audit-5-1: Phases 5+6; audit-5-2: Phases 7+8) demonstrated for two consecutive tasks.** Both tasks authored two phase sections in one dispatch via two separate Edit calls (one per phase boundary), each with its own parity-table claims, each closing with a transition sentence. The pattern's stability is now confirmed: 4 phase-section authorings across 2 tasks, all 4 stub-replacements landed cleanly with byte-for-byte `old_string` matches. audit-5-1's first instance set the convention; audit-5-2's second instance applied it without adaptation. The two-Edit shape is a candidate for codification as a generator-prompt variant (Section 3 candidate).

- **Parity self-check grep blocks consolidated to single bash calls.** All three Phase 5 tasks' evaluator prompts use a single bash command running 10–14 grep commands in sequence; each evaluator ran the block in one Bash call with no discovery loop. The pattern (Phase 3 review Rec; sustained through Phase 4) is now four-task consistent.

- **Phase R as first-class evaluator phase at three-instance use.** audit-3-3 (single-row, R1-R7 derived per-task); audit-4-2 (three-row, R1-R7 codified); audit-5-3 (five-row, full-pipeline coverage). The codification from Phase 4 review Rec 2 was applied at audit-5-3's task-creation. The R1-R7 sub-checks operated cleanly in all three instances. Phase R is now empirically supported as a first-class optional evaluator phase.

- **Front-loaded Task-tool-availability dual-path in reality-test-protocol.md eliminated discovery friction at audit-5-3.** Phase 4 review Rec 1 explicitly targeted this; audit-5-3's task-creation-result names the application. Audit-5-3's process-reflection-generator shows no skill-call confusion or discovery loop — the dual-path was understood up-front. The remediation worked; the pattern is settled at three-instance recurrence.

#### Prompt Improvement Recommendations

1. **Add per-agent manifest-append checklist to reality-test-protocol.md for the in-generator path** (M1 above). The discipline is already prescribed in SKILL.md from the Task-dispatch perspective; the in-generator path needs an explicit manual-checklist framing. One-paragraph addition. Validates by the next reality-test (if any) running the in-generator path at moderate agent count without skipping appends.

2. **Add a "Resume Checklist" section to PAUSED generator-result handoffs that include human gates.** When a generator pauses at Phase 2 or Phase 7 (real human gate), the PAUSED handoff should enumerate (a) the phase to resume at; (b) the files to re-read for context reconstruction; (c) the manifest's last-saved state. audit-5-3's process-reflection-generator surfaces this as Suggestion 1 ("the current PAUSED handoff records what was done but doesn't prescribe the minimal re-read set for the resuming session"). One-line shape: a `## Resume Instructions` section in the handoff template variant for human-gate-bearing tasks.

3. **Surface the "single-area horizontal synthesis is an expected outcome" note in `audit-synthesis-horizontal.md`.** audit-5-3's overview Section 3 Recommendation 1 (carried forward from the synthesis agent's emerging-assumption #3) names this. The synthesis template currently doesn't acknowledge the case; agents self-discover the "no cross-area comparison possible" note. Template-level acknowledgement reduces friction for any future single-area-dominant audit.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

**`handoff-runtime-read` (weight 5, fundamental)** — prescribed for audit-5-1 and audit-5-2 (not audit-5-3, which has a different prescription).

- **audit-5-1** (double-predecessor case: audit-4-1 + audit-4-2): Applied per the generator-result handoff's Lessons applied section enumerating six reads: audit-4-1 generator-result-1.md, audit-4-2 generator-result-1.md, live SKILL.md (byte-for-byte for both Edits' `old_string` matches), audit-pipeline.yaml, audit-synthesis-vertical.md, audit-synthesis-horizontal.md, recon-plan.yaml, manifest.yaml, and three templates. Process-reflection's `predecessor_reads:` field explicitly names `audit-4-1` and `audit-4-2` by task-id. Both SKILL Edits landed on first attempt. **Effective; M3 from Phase 4 review fully addressed at the reflection-artefact level.**

- **audit-5-2** (triple-predecessor case: audit-5-1 + audit-4-1 + audit-4-2): Applied per the generator-result handoff's Lessons applied section enumerating seven reads: audit-5-1 generator-result-1.md (paired-phase pattern reference), audit-4-1 generator-result-1.md, audit-4-2 generator-result-1.md, live SKILL.md (with focused read of Phase 2 prose as the `type: human` precedent), audit-pipeline.yaml, audit-synthesis-review-decision.md, audit-overview.md, phase-review.md. Process-reflection's `predecessor_reads:` field explicitly names all three Phase 4 / Phase 5 predecessors. Both SKILL Edits landed on first attempt. The Phase 2 precedent read is named as a dedicated sub-section ("Phase 2 transferability to Phase 7") — load-bearing for Phase 7's structural shape. **Effective.**

**`test-failures-never-out-of-scope` (weight 5, fundamental)** — prescribed for audit-5-3.

- audit-5-3 applied the lesson in two modes. Iteration 1 (clean reality-test): zero baseline failures, zero in-scope bugs surfaced — preventive application, "if a baseline failure surfaces in scope, fix it; don't scope-creep unrelated paths" vacuously satisfied. Iteration 2 (after iterate verdict): three in-scope fixes applied (gate filename rename, manifest schema rewrite, handoff filename correction) without deferring any to audit-6-1. The lesson's discipline ("don't defer fixable bugs to later phases") was honoured at the most stressful point in the spec (5-row spec.md Edit chain, 55-agent manifest, multi-session execution). **Effective at both modes.**

**`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)** — prescribed for audit-5-3.

- Applied at two distinct decision points. (a) Single-area horizontal synthesis observation (6 of 8 horizontal syntheses were single-area): logged as Emerging Assumption #3 in the generator-result, surfaced in overview Section 3 Recommendation 1, and routed to a template-prose clarification candidate. Not silently absorbed, not escalated as critical — correct scope placement. (b) Three iteration-1 evaluator findings: all classified as iterate-drivers requiring in-scope fix, not "log for audit-6-1." Both decisions match the lesson's discipline ("discover fully; flag critical issues for iteration; log lower-priority observations for future work"). **Effective.**

**`cross-source-schema-parity` (weight 5, fundamental)** — NOT formally prescribed for any Phase 5 task, but enforced via parity tables at audit-5-1 (16 identifiers across 10 clusters) and audit-5-2 (14 identifiers across 12 clusters). Combined ~30-identifier surface verified cleanly at both evaluators and at review-time. **Implicitly applied; consistent with audit-4-1's parity-enforced-but-not-formally-prescribed precedent.**

### Suggested Actions

**No new lesson promotions from Phase 5 are required.** The four implicated lessons (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `cross-source-schema-parity`) all operated effectively across the three tasks. Phase 5 is the largest-scope phase in the spec; if any of these lessons had been insufficient, the failure surface would have surfaced something. The four lessons covered Phase 5 cleanly.

**Refinements to consider (light-touch, defer to compact-lessons or next review-spec):**

1. **`handoff-runtime-read` detail file refinement: name the multi-session resume case.** audit-5-3's two-session execution is a new application context — the Session 2 generator re-read the PAUSED Session 1 handoff plus the manifest plus 13 synthesis files (~15 reads) to reconstruct context before executing Phase 8. The lesson should name this case: "When a generator pauses at a human gate and resumes in a later session, the resuming session must re-read the PAUSED handoff, the manifest, and any phase outputs produced in the prior session. The on-disk artefacts are the resume substrate; in-memory state from the prior session is lost." One-paragraph addition. The carry-forward Phase 4 review refinements (iter-2 carry-forward; grep-content-anchor live-verification; predecessor-reads audit-trail) remain pending and could land together.

2. **`test-failures-never-out-of-scope` detail file refinement: name the two-mode application (preventive when clean; corrective on iterate).** audit-5-3's two iterations demonstrate both modes cleanly — iteration 1 preventive ("clean means verified clean, not skipped checks"); iteration 2 corrective ("when evaluator surfaces in-scope bugs, fix in scope rather than deferring"). The lesson currently emphasises the corrective mode; the preventive-mode application at iteration 1 is equally important and is the more common case. Half-paragraph addition.

3. **`discovery-first-scope-expansion-vs-phase-boundary-deferral` detail file refinement: name the "log as emerging assumption" route.** audit-5-3's single-area horizontal-synthesis observation was routed to an Emerging Assumption #3 entry rather than a Critical Deviation or a silent absorption. The lesson currently has the binary "escalate" vs "log for later" framing; the "log as emerging assumption candidate" middle path is a third route that's now demonstrated. One-paragraph addition.

**Possible new lesson candidate (defer to Phase 6 confirmation or post-v1 compact-lessons):**

- **`reality-test-as-acceptance-criterion`** (carried forward from Phase 3 and Phase 4 reviews — three-instance recurrence now confirmed). audit-3-3 (single-row, single-area dispatch) → audit-4-2 (three-row, single-area finder+verifier reality-test) → audit-5-3 (five-row, full-pipeline reality-test). The pattern shape is stable: generator embeds a live exercise of the procedure in its deliverable; evaluator's Phase R verifies both artefact existence and observation grounding; documentation step Edits spec.md assumption rows from Pending to verdict. The three-instance recurrence across three phases is the right time to promote this to a weight-3 lesson with a detail file naming the pattern shape. Phase 4 review proposed this as a Phase 5 confirmation; Phase 5 confirms.

**No weight adjustments, summary rewrites, deprecations, or merges suggested for Phase 5.**

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**audit-5-1** — *Implement Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis)*. The paired-phase Edit pattern was a novel design choice; the prompt called for two separate Edits (one per phase boundary) with shared opening-paragraph conventions and per-phase parity claims. The double-predecessor (audit-4-1 + audit-4-2) runtime-read protocol matched audit-4-2's pattern. The four static context files (predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md — no reality-test-protocol.md since this task has no reality-test) provided sufficient context. The 16-identifier parity surface across 10 clusters (A–J) verified cleanly with zero drift. The map-then-map-then-reduce framing absorbed into opening paragraphs (rather than separate H3 sub-sections) was a generator-side adaptation that the evaluator accepted as matching audit-4-1 convention. **Prompt effectiveness: high.** No friction observed; both Edits landed first-attempt; parity self-check returned ≥1 hit for all 16 identifiers on first run.

**audit-5-2** — *Implement Phase 7 (synthesis-review gate) and Phase 8 (overview agent)*. Inherits the paired-phase pattern from audit-5-1 (second instance). The triple-predecessor (audit-5-1 + audit-4-1 + audit-4-2) runtime-read protocol was the largest predecessor chain in the spec; all three reads completed first-attempt. The Phase 2 precedent read (from live SKILL.md) was load-bearing for Phase 7's `type: human` mechanics — the prompt named this explicitly and the generator's process-reflection acknowledged the transferability. The 14-identifier parity surface across 12 clusters (A–L) verified cleanly. The three-section spine enumeration (all four headings verbatim in a dedicated H3) makes the downstream-consumer contract self-contained. **Prompt effectiveness: high.** The Phase 2 precedent reference reduced Phase 7 authoring effort to "fill in the gate-specific details" — the structural shape was already well-established.

**audit-5-3** — *Reality-test full audit run on this codebase; update assumption-validation log*. Single-hat design (executor only, not generator+executor) was a deliberate departure from audit-3-3 and audit-4-2 (both two-hat). The five static context files (predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md + reality-test-protocol.md + the SKILL.md as runtime-read context) plus the explicit Task-tool-availability dual-path FRONT-LOADED at the top of reality-test-protocol.md (per Phase 4 review Rec 1) provided full context up-front. The iteration-1 evaluator surfaced three artefact-shape findings; iteration-2 generator fixed all three; iteration-2 evaluator verified pass. The 5-row spec.md Edit chain at documentation step landed cleanly. **Prompt effectiveness: high in the framing/discovery dimension; medium in the in-generator-path manifest-append discipline dimension** (iteration-1 missed the per-agent append at 55-agent scale — see M1). The iterate cycle worked as designed; no bugs deferred.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| audit-5-1 | `templates/base/standard-pipeline.yaml` | skill-implementation generator + prompt-markdown-only evaluator with Phase Po SKIP, no Phase R; standard documentation; paired-phase Edit briefing | None — paired-phase Edit pattern within scope |
| audit-5-2 | `templates/base/standard-pipeline.yaml` | skill-implementation generator + prompt-markdown-only evaluator with Phase Po SKIP, no Phase R; standard documentation; paired-phase Edit briefing (second instance) | None |
| audit-5-3 | `templates/base/standard-pipeline.yaml` | skill-implementation generator + prompt-markdown-only evaluator with Phase R ON at full-pipeline coverage + Phase Po SKIP (9th consecutive); deviation documentation with 5-row spec.md Edit chain; reality-test-protocol.md with FRONT-LOADED Task-tool-availability dual-path (per Phase 4 review Rec 1) | Iteration cycle: iteration-1 generator missed per-agent manifest append in in-generator-path; iteration-2 generator fixed via 53-entry manifest rewrite |

### Pattern Observations

- **Customisation candidates**: 
  - **Phase R as base-template phase**: confirmed across three diverse scopes (audit-3-3 1-row, audit-4-2 3-row, audit-5-3 5-row + full-pipeline). Phase 4 review Rec 2 codification target applied at audit-5-3. **Status**: holds at three-instance recurrence; no further customisation needed.
  - **Paired-phase Edit pattern**: now two-instance (audit-5-1, audit-5-2). The pattern is "two SKILL.md Edits in one task, one per phase boundary, with shared opening-paragraph conventions and per-phase parity claims." Worth codifying as a generator-prompt variant or naming explicitly in a `coding/skill-implementation-paired-phase.md` briefing. **New candidate.**
  - **Front-loaded Task-tool-availability dual-path**: applied at audit-5-3 per Phase 4 review Rec 1. The dual-path framing is now in `reality-test-protocol.md` at three-instance scope and removes discovery friction. **Status**: applied; pattern settled.

- **Context removal candidates**: None surfaced. All static-context files were referenced by all three generators.

- **Optional step candidates**: 
  - **Phase Po (Portability) SKIP**: ninth consecutive skip across audit-3-1, audit-3-2, audit-3-3, audit-4-1, audit-4-2, audit-5-1, audit-5-2, audit-5-3, plus audit-2-3 prior. Phase 3 review and Phase 4 review both recommended either default-skip-for-praxis-framework or promote a `prompt-markdown-only-praxis-framework.md` evaluator variant. Phase 5 confirms the recurrence is strong. **Action**: at Phase 6 review or audit-final, codify the skip via a shared briefing or a template variant. The evidence is overwhelming at nine consecutive instances.

- **Handoff format candidates**: 
  - **Reality-Test Execution Notes section in generator-result**: now three-instance use (audit-3-3, audit-4-2, audit-5-3). The pattern (audit-folder choice + path-choice rationale + per-phase execution summary + per-assumption verdict with grounded evidence + in-scope fixes or "None" + emerging assumptions / observations + optional carry-forward refinements) is now stable enough to codify as a generator-result template variant. Phase 4 review Rec 5 named this; Phase 5 confirms the third instance.
  - **PAUSED handoff Resume Checklist**: new candidate from audit-5-3's multi-session execution. The PAUSED handoff currently records what was done; it doesn't prescribe what the resuming session must re-read. A `## Resume Instructions` section in the handoff template variant for human-gate-bearing tasks would close this gap (Section 2 lesson refinement also captures this).

### Specific Recommendations

**Recommendation 1** (priority: medium) — *new from Phase 5*
- **Template**: `.context/praxis/templates/generator/skill-implementation.md` (paired-phase variant or briefing convention)
- **Change**: Codify the paired-phase Edit pattern that audit-5-1 introduced and audit-5-2 sustained. The shape: two SKILL.md Edits in one task (one per phase boundary), each with a parity table claims block, each closing with a transition sentence. Add either a `coding/skill-implementation-paired-phase.md` briefing variant or a one-paragraph note in `coding/skill-implementation.md` naming the pattern and its discipline.
- **Evidence**: audit-5-1 (first instance, Phases 5+6); audit-5-2 (second instance, Phases 7+8). Both ran without adaptation friction; both Edits landed first-attempt in both tasks; the pattern's stability is confirmed at four phase-section authorings across two tasks.
- **Rationale**: The paired-phase pattern is the canonical shape for any task that authors two SKILL.md phase sections together (e.g., a future hypothetical "audit-7-1: Phase 9 + Phase 10"). Codifying prevents drift and provides a reusable reference. Light-touch.

**Recommendation 2** (priority: medium) — *Phase 4 review Rec 5 confirmed at third instance*
- **Template**: `templates/handoff/generator-result.md` (reality-test variant)
- **Change**: Codify the `## Reality-Test Execution Notes` section shape used in audit-3-3, audit-4-2, and audit-5-3 as a generator-result template variant. Sub-sections: audit-folder choice + rationale, per-phase execution summary with timing, per-assumption verdict with grounded evidence, in-scope fixes (or "None" + rationale), emerging assumptions / observations, optional carry-forward refinements (e.g., A1/A2 opportunistic refinement).
- **Evidence**: audit-3-3 (Phase 3 review Section 3 Pattern Observation); audit-4-2 (Phase 4 review Recommendation 5); audit-5-3 (this review, third instance). Three-instance pattern; the section structure is stable across single-row, three-row, and five-row reality-tests.
- **Rationale**: Three consecutive uses with consistent structure warrants codification. Codified template reduces drift risk and provides a reusable reference for any future reality-test-bearing task.

**Recommendation 3** (priority: medium) — *new from Phase 5*
- **Template**: `templates/handoff/generator-result.md` (PAUSED human-gate variant) OR a new `templates/handoff/generator-result-paused.md`
- **Change**: Add a `## Resume Instructions` section that PAUSED handoffs must populate when the task includes a `type: human` gate. The section enumerates: (a) the phase number to resume at, (b) the files the resuming session must re-read for context reconstruction (including the prior session's PAUSED handoff, the manifest, and any phase outputs produced in the prior session), (c) the manifest's last-saved state at pause time. 
- **Evidence**: audit-5-3 multi-session execution; process-reflection-generator Suggestion 1 ("the current PAUSED handoff records what was done but doesn't prescribe the minimal re-read set for the resuming session"). One instance; will recur for every future audit that pauses at Phase 2 or Phase 7.
- **Rationale**: Closes the audit trail for multi-session execution. The reconstruction cost is permanent — Session 2 always needs to re-read the manifest and prior-phase outputs. Codifying the resume instructions makes the discipline explicit and reduces session-resume friction.

**Recommendation 4** (priority: medium) — *new from Phase 5; related to M1*
- **Template**: Reality-test-bearing task's `reality-test-protocol.md` files (and `templates/generator/skill-implementation.md` reality-test variant if any)
- **Change**: Add an explicit per-agent manifest-append checklist for the in-generator execution path. Wording: "When executing this phase's dispatch wave in-line (Task tool unavailable), the per-agent manifest append discipline is the orchestrator's manual responsibility — there is no per-handoff completion event to trigger the append automatically. For each finder/verifier/synthesis you execute in-line, append an `agents_dispatched` entry to the manifest before advancing. Do NOT compensate with parallel top-level arrays (`finders[]`, `verifiers[]`, etc.) — those are not part of the prescribed manifest schema and will fail Phase R verification."
- **Evidence**: M1 above — audit-5-3 iteration-1 produced 2-entry `agents_dispatched[]` (out of 55 expected) and 4 non-prescribed top-level arrays; iteration-2 fixed it via a 53-entry rewrite. Three reality-tests have run the in-generator path; only audit-5-3 stressed the manifest-append discipline at 55-agent scale, but the gap is structural and will recur if any future in-generator-path run executes at moderate scale.
- **Rationale**: SKILL.md prescribes the discipline from the Task-tool-dispatch perspective; the in-generator path lacks the implicit "after Task completion" boundary that triggers the append. Naming the discipline in the reality-test protocol prevents recurrence. Light-touch.

**Recommendation 5** (priority: low) — *new from Phase 5*
- **Template**: `.context/praxis/templates/generator/audit-synthesis-horizontal.md`
- **Change**: Add a one-paragraph note clarifying that single-area horizontal syntheses (where a cross-cutting category appears in only one cross_cutting:true area) are expected outcomes. Wording: "When the assigned category appears in only one cross_cutting:true area, the horizontal synthesis has no cross-area comparison to perform. This is an expected outcome, not a synthesis gap. Note the limitation explicitly in the output (e.g., 'no cross-area comparison possible — category appeared in only one cross-cutting area') and produce the area-scoped summary as the synthesis content. The overview agent will treat this as routine, not as a deficient synthesis."
- **Evidence**: audit-5-3 overview Section 3 Recommendation 1, carried forward from the generator's Emerging Assumption #3. 6 of 8 horizontal syntheses in this run were single-area; each agent self-discovered the pattern. Template-level acknowledgement prevents future agents from treating single-area horizontal files as incomplete.
- **Rationale**: Reduces future friction. The pattern is structurally inherent to the cross-cutting derivation rule (union of categories from cross_cutting:true areas). Light-touch documentation fix.

**Recommendation 6** (priority: low) — *new from Phase 5; ninth Phase Po skip*
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (or a new praxis-framework variant)
- **Change**: Either (a) make Phase Po default-skipped for praxis-framework markdown tasks via a shared briefing reference; or (b) promote a `prompt-markdown-only-praxis-framework.md` evaluator variant that has Phase Po pre-skipped. The praxis-framework markdown ALWAYS contains project-bound identifiers (working-directory paths, npm commands) — Phase Po has been SKIPPED nine consecutive times with identical "praxis-framework content authored AT this project FOR this project's workflow" rationale.
- **Evidence**: Nine consecutive skips across audit-2-3, audit-3-1, audit-3-2, audit-3-3, audit-4-1, audit-4-2, audit-5-1, audit-5-2, audit-5-3. Phase 3 review and Phase 4 review both recommended this.
- **Rationale**: Codifying the skip eliminates nine consecutive per-task rationale repetitions. Either path is acceptable; (b) is more discoverable.

---

## Phase 5-Specific Analyses

### D1: Phase 5 procedure correctness (audit-5-1 deliverable)

All required identifiers present in the Phase 5 section:

| Identifier | Verbatim match | Hits | Location |
|---|---|---|---|
| `step: vertical-synthesis` | exact | ≥1 | Phase 5 opening |
| `model: sonnet` | exact | ≥1 | Phase 5 opening (and elsewhere) |
| `generator/audit-synthesis-vertical.md` | exact | 2 | opening + dispatch sub-section |
| `audit/{date}-{n}/syntheses/vertical/{area}.md` | exact | ≥3 | dispatch + handoff verification + manifest YAML |
| `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` (verifier input) | exact | ≥4 | Phase 4 carry-over + Phase 5 pre-dispatch check + dispatch wave |
| `agents_dispatched` | exact | ≥3 in Phase 5 | Read sub-section + Manifest update prose + YAML |
| `vertical-synthesis-{area}` | exact | ≥1 | Manifest update YAML block |
| `role: vertical-synthesis` | exact | ≥2 | abstract block + concrete example |

Phase 5 has 4 named H3 sub-sections (Read verifier outputs; Per-area dispatch wave; Handoff verification; Manifest update) with map-then-map-then-reduce framing absorbed into the opening paragraph (matches audit-4-1 / Phase 3 convention). Per-area dispatch shape is explicit (one Task call per area, all in single wave); paths-not-content discipline applied at both phase boundary and after wave; concrete YAML example uses `react-editor-fields` (the area from the reality-test manifest). **Pass.**

### D2: Phase 6 procedure correctness (audit-5-1 deliverable)

All required identifiers present in the Phase 6 section:

| Identifier | Verbatim match | Hits | Location |
|---|---|---|---|
| `step: horizontal-synthesis` | exact | ≥1 | Phase 6 opening |
| `model: sonnet` | exact | ≥1 | Phase 6 opening |
| `generator/audit-synthesis-horizontal.md` | exact | 2 | opening + dispatch sub-section |
| `audit/{date}-{n}/syntheses/horizontal/{category}.md` | exact | ≥1 | handoff verification + manifest YAML |
| `audit/{date}-{n}/syntheses/vertical/{area}.md` (input layer) | exact | ≥1 | dispatch sub-section |
| `cross_cutting: true` | exact | ≥6 | Phase 2 shape + Phase 6 YAML examples + derivation prose |
| `horizontal-synthesis-{category}` | exact | ≥1 | Manifest update YAML block |
| `role: horizontal-synthesis` | exact | ≥2 | abstract block + concrete example |

Phase 6 has 5 named H3 sub-sections (Identify cross-cutting categories; Per-category dispatch wave; No-op handling; Handoff verification; Manifest update). The cross-cutting flag derivation (area-level, not per-category) is documented with a concrete recon-plan YAML example showing two cross_cutting:true areas and one cross_cutting:false area, with the union-and-deduplicate derivation rule named. The no-op case is in a dedicated H3 sub-section with a manifest `notes` field example. Map-then-map-then-reduce discipline named in opening paragraph: "The map-then-map-then-reduce discipline is preserved: vertical synthesis maps by area → horizontal synthesis maps by cross-cutting category → Phase 8 overview reduces all synthesis outputs into the final picture." **Pass.**

### D3: Phase 7+8 procedure correctness (audit-5-2 deliverable)

**Phase 7** — All required identifiers present:

| Identifier | Verbatim match | Hits | Location |
|---|---|---|---|
| `step: synthesis-review` | exact | ≥1 | Phase 7 opening |
| `type: human` | exact | ≥1 | Phase 7 opening (and Phase 2 precedent) |
| `review/audit-synthesis-review-decision.md` | exact | ≥3 | opening + "Present the gate dialogue" + "Handle REQUEST_REVISION" |
| `audit/{date}-{n}/gates/synthesis-review.md` | exact | ≥2 | "Record the decision" + "Handle CANCEL" |
| `PROCEED` (whole word) | exact | ≥3 | opening + decision options + "After the gate completes" |
| `REQUEST_REVISION` (whole word) | exact | ≥4 | opening + decision options + dedicated handler sub-section |
| `gate: synthesis-review` | exact | 2 | abstract YAML block + concrete example |

Phase 7 has 6 named H3 sub-sections: Read synthesis outputs from the manifest; Present the gate dialogue; Record the decision; Handle REQUEST_REVISION; Handle CANCEL; Manifest update for Phase 7. The Phase 2 precedent reference is in the opening paragraph: "This is the same `type: human` shape as Phase 2 (the step-2 gate, the canonical `type: human` precedent in this route) — the orchestrator-side mechanics are identical." The three-option decision shape (PROCEED / REQUEST_REVISION / CANCEL) is enumerated in three places. The decision-to-manifest-status mapping is explicit (PROCEED → approved; REQUEST_REVISION → revised; CANCEL → cancelled). **Pass.**

**Phase 8** — All required identifiers present:

| Identifier | Verbatim match | Hits | Location |
|---|---|---|---|
| `step: overview` | exact | ≥1 | Phase 8 opening |
| `model: sonnet` | exact | ≥1 | Phase 8 opening |
| `generator/audit-overview.md` | exact | 2 | opening + dispatch sub-section |
| `audit/{date}-{n}/overview.md` | exact | ≥3 | Map-then-map-then-reduce framing + handoff verification + manifest YAML |
| `templates/review/phase-review.md` | exact | ≥2 | dispatch sub-section + "Three-section spine" sub-section |
| `agent_id: overview` | exact | 1 | Manifest update YAML block |

Phase 8 has 6 named H3 sub-sections: Map-then-map-then-reduce framing; Read synthesis outputs from the manifest; Dispatch the overview subagent; Handoff verification; Three-section spine — downstream consumer contract; Manifest update and audit completion. The three-section spine sub-section enumerates all four headings byte-for-byte (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`). The audit-completion `status: complete` manifest update is named verbatim. **Pass.**

### D4: Cross-source-schema-parity across three implementation tasks

Combined surface: 16 identifiers from audit-5-1 + 14 from audit-5-2 = 30 SKILL.md identifiers. (audit-5-3 mostly artefact-existence, not prose identifiers.)

**SKILL.md identifier parity (30 of 30)**: All identifiers verify cleanly at review-time re-grep. Each maps to a canonical source — `audit-pipeline.yaml` step blocks (steps `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`; `prompt:` fields; `handoff:` fields; `dynamic: handoffs:` for synthesis input chains); `audit-synthesis-vertical.md` + `audit-synthesis-horizontal.md` + `audit-overview.md` for the synthesis-and-overview dispatch shape; `audit-synthesis-review-decision.md` for the gate template and three-option decision; `phase-review.md` for the three-section spine. The pin sentence at SKILL.md line 12 (`This SKILL must agree with templates/base/audit-pipeline.yaml; any drift is a finding.`) is intact. No identifier drift detected.

**Overview structural compliance**: All three required headings + the Recommendation heading present in `2026-05-12-2/overview.md` (lines 13, 49, 72, 118). The downstream-consumer contract (review-fix template's section parser) consumes the spine without translation.

**Verifier contradicted-drop discipline across all areas**: Independently re-grepped via `find` + grep across all 20 verifier files in `.context/praxis/audit/2026-05-12-2/areas/*/handoffs/verifier-*.md`. Zero matches for `verifier_status: contradicted`. Discipline structurally honoured at full-pipeline scale. **Pass.**

**Audit folder structural compliance**: All required artefacts present per § D6a below.

### D5: handoff-runtime-read application audit

The Phase 4 review M3 / Recommendation 3 (predecessor task-ids named explicitly in process-reflection artefacts) is fully addressed across Phase 5:

- **audit-5-1** (two predecessors): process-reflection-generator's `predecessor_reads:` field names `audit-4-1` and `audit-4-2` explicitly. Both Edits landed on first `old_string` match. **Pass.**
- **audit-5-2** (three predecessors + Phase 2 precedent): process-reflection-generator's `predecessor_reads:` field names `audit-5-1`, `audit-4-1`, `audit-4-2` explicitly. The Phase 2 precedent read from live SKILL.md is named in the dedicated "Phase 2 transferability to Phase 7" sub-section of the reflection: "Read Phase 2 section closely as instructed. The `type: human` shape transferred directly to Phase 7 with minimal adaptation effort." Both Edits landed on first `old_string` match. **Pass.**
- **audit-5-3** (three predecessors + own PAUSED iteration): process-reflection-generator's `predecessor_reads:` field names `audit-5-2`, `audit-5-1`, `audit-4-2` explicitly, plus `audit-5-3` (own PAUSED iteration for Session 2 context reconstruction). The multi-session resume context is named explicitly. All predecessor handoffs read in Session 1; the PAUSED handoff and manifest re-read in Session 2. **Pass.**

M3 from Phase 4 review is fully resolved. No re-occurrence. The discipline is now stable at three-instance application across Phase 5.

### D6: Reality-test outcome assessment (audit-5-3 — the largest reality-test in the spec)

**D6a. Full audit-folder structural compliance**:

Independently verified:
- `manifest.yaml` (429 lines, `status: complete`, `completed: 2026-05-12T17:25:00+01:00`, 9 phases recorded, 55 agents_dispatched entries, 2 gates entries)
- `baseline/` (6 files: type-check.txt, lint.txt, build.txt, file-inventory.txt, git-log-recent.txt, git-stat-recent.txt)
- `recon-plan.yaml` + `recon-plan.md` (5 areas with 20 (area, category) pairs)
- `gates/step2-decision.md` (Phase 2 APPROVE ALL)
- `gates/synthesis-review.md` (Phase 7 PROCEED; renamed at iteration 2)
- `areas/{area}/handoffs/finder-*.md` + `verifier-*.md`: counts match per area (react-editor-fields 5+5, react-editor-core 5+5, php-free-plugin 4+4, php-pro-plugin 4+4, project-aware 2+2 — total 20+20)
- `syntheses/vertical/` (5 files, one per area)
- `syntheses/horizontal/` (8 files, one per cross-cutting category)
- `overview.md` (122 lines, three-section spine + Recommendation)

Zero `verifier_status: contradicted` entries across all 20 verifier files. **Pass.**

**D6b. Five-row spec.md Edit chain correctness**: All five rows (A3, A4, A6, A7, A8) have Current Status updated from Pending to a verdict (Confirmed×4 + Refined×1) AND Outcome columns populated. The Outcome columns match the generator-result-1.md § Reality-Test Execution Notes verdicts verbatim (the documentation step copied the audit-5-3 generator's verdict prose into the spec rows). A1 and A2 rows are unchanged from Phase 4 — the audit-5-3 generator explicitly declined opportunistic refinement with defensible rationale (M3 above). **Pass with M3 carry-forward.**

**D6c. A3/A4/A6/A7/A8 verdicts grounded in observations**:
- **A3 (Confirmed)** — cites "19 of 20 (area, category) pairs clean and 1 verified finding at low investigation cost"; names four excluded categories (test-quality, config-and-environment, boundary-contract-drift, subprocess-injection) with rationale; identifies project archetype (React TypeScript frontend + WordPress PHP plugin). **Grounded.**
- **A4 (Refined)** — cites Phase 7 PROCEED with no revisions on a clean audit; identifies the condition that triggers overhead (zero/near-zero Phase 3/4 findings); proposes specific v2 rule (gate optional when `verified_findings < threshold`). **Grounded.**
- **A6 (Confirmed)** — cites 114 min total wall-clock with per-phase breakdown (Phase 3: 49 min dominates), in-generator vs Task-tool-parallel comparison (~5× speedup estimated), falls within 30 min – 2 hr band. **Grounded.**
- **A7 (Confirmed)** — cites 388-line manifest (~375 estimated; actual 388 — minor estimation gap, acceptable directional), 55 agents_dispatched entries, 8 phase-boundary re-reads, manifest re-read cheapness observation. **Grounded.**
- **A8 (Confirmed)** — cites finding ID `project-aware-diagram-drift-1` as unique signal from diagram-drift; names five specific lessons checked by lessons-compliance (strict-mode-mounted-ref, wp-apifetch-parse-false, portal-container-radix, wp-cross-plugin-hook-contract, barrel-files); both project-aware categories' unique contributions named with evidence. **Grounded.**

None of the verdicts are boilerplate; each cites specific artefact data (finding IDs, category names, time measurements, manifest line count, lesson names) rather than "appears fine." The A4 Refined verdict is correctly distinguished from a Confirmed — the generator did not paper over the rubber-stamp signal. **Pass.**

**D6d. In-scope fixes targeting and justification**: Iteration 1: 0 in-scope fixes (clean reality-test). Iteration 2: 3 in-scope fixes applied at evaluator iterate (gate filename rename; manifest schema rewrite; handoff baseline-filename correction). None deferred to audit-6-1. Generator-result-2.md documents each fix with file path + change description + verification step. `test-failures-never-out-of-scope` applied as designed. **Pass.**

**D6e. Audit-5-3 overview structural compliance and prose quality**: All three section headings + the Recommendation heading present byte-for-byte (verified at evaluator Phase R3 and at review-time re-grep). Section 1 cites finding `project-aware-diagram-drift-1` by ID with resolvable evidence path; Section 2 names 11 v1-subset lessons confirmed and identifies the 5 most-checked by ID; Section 3 enumerates per-category clean-signal observations across all 10 audited categories + one substantive specific recommendation (template clarification for single-area horizontal syntheses). Process Observations sub-sections within Section 1 (Common Friction Points / Effective Patterns / Prompt Improvement Recommendations) populated with substantive content. Final Recommendation: APPROVE with one Medium finding (diagram update) named as the only action item. No boilerplate; no fabrication. The overview-agent's first dispatch produced substantive content matching the three-section spine and the downstream-consumer contract. **Pass.**

### D7: Assumption-validation feedback loop

Phase 5 closes out the largest assumption batch in the spec (5 rows). The verdicts reveal observations that feed back into the spec's assumption text and forward into Phase 6 / post-v1:

**A4 refinement (Refined verdict, in-scope)**: The audit-5-3 generator proposed a specific v2 rule — "gate optional when verified_findings < threshold" — and the spec.md Outcome captures this. This is the textbook "Refined" behaviour: the assumption holds in some conditions but not others; a specific condition is named; a v2 path is articulated. M2 above proposes a minor sharpening (the spec.md Outcome could surface the multi-run validation deferred to post-v1 per § Review Triggers).

**A1/A2 refinement opportunity declined with rationale (carry-forward from Phase 4 review M1/L1)**: The audit-5-3 generator explicitly considered opportunistic refinement and declined: "A1: No findings were contradicted or downgraded in this run. 20 verifiers, 0 contradictions. The contradiction mechanism was not exercised. Phase 4's A1 evidence remains the authoritative observation (the mechanism exists; a richer test requires a codebase with stale or incorrect finder evidence)." This is defensible — the codebase is in good health and produced no findings that a verifier could contradict. But Phase 4's M1 caveat ("contradiction mechanism not exercised — only 2 findings, all verified") now applies to two reality-tests; the spec.md A1 Outcome still reads as a clean Confirmed without surfacing the limitation. M3 above proposes the one-sentence Edit.

**Emerging assumption candidates surfaced by audit-5-3**:
- **In-generator-path manifest-append discipline gap at moderate scale**: surfaced by iteration-1 evaluator's R2 finding. M1 captures the SKILL-prose remediation. Not currently a spec-level assumption; could be added to the Assumption Validation Log as a refinement of the orchestrator-discipline assumptions (or rolled into A7's "manifest re-read scales" framing).
- **Single-area horizontal synthesis as a routine outcome**: surfaced by audit-5-3 generator's Emerging Assumption #3. Captured in overview Section 3 Recommendation 1 and Recommendation 5 above. Not an architectural concern; a template-prose clarification.
- **Multi-session audit continuity at human gates**: surfaced by audit-5-3's two-session execution. Captured in process-reflection Suggestion 1 and Recommendation 3 above. Not an architectural concern; a handoff-template enhancement.
- **Overview-agent quality at first dispatch**: pre-emptively named in audit-5-3 task-creation-result; the actual run produced a substantive, non-boilerplate overview. Risk retired.
- **Audit-folder choice (fresh vs reuse)**: the Phase 4 review § Dimension 6 surfaced "audit-folder reuse" as an emerging assumption candidate (audit-4-2 reused 2026-05-12-1 from audit-3-3). audit-5-3 chose fresh (`2026-05-12-2`) per the reality-test-protocol's "fresh folder default" guidance. Emerging assumption refuted: fresh folders are the validated pattern for whole-pipeline reality-tests. L1 above notes the orphan-incomplete-folder consequence.

**A-row demotions to Invalidated**: None. A4 is the row most-amenable to invalidation (a rubber-stamp gate), and the verdict is Refined (the gate has value for substantive audits) rather than Invalidated (the gate is always overhead). A6 was the row most-vulnerable to invalidation by wall-clock overshoot; 114 min is well within the 30 min – 2 hr budget. No row's evidence supported a fail verdict.

**No new A-rows added to the spec**: The four emerging-assumption candidates above are template- and lesson-level concerns, not architectural assumptions warranting a new A-row. Phase 6 review or post-v1 review-spec may revisit.

---

## Recommendation: APPROVE

Phase 5 is sound. All seven phase-specific dimension checks (D1–D7) pass cleanly. The four implicated lessons (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `cross-source-schema-parity`) were applied effectively as documented in handoffs and reflected in code evidence. The Phase 4 review's M3 (predecessor-task-ids named in process-reflection artefacts) is fully addressed across all three Phase 5 tasks — no re-occurrence. The reality-test execution validated five assumptions simultaneously (A3 Confirmed, A4 Refined, A6 Confirmed, A7 Confirmed, A8 Confirmed) with grounded evidence; the five-row spec.md Edit chain landed cleanly. The overview-agent's first dispatch produced a substantive three-section-spine overview with no fabrication and no boilerplate; the downstream-consumer contract holds.

Three Medium and two Low findings are recorded; none are blocking.

The Medium findings are:
- **M1**: In-generator-path manifest-append discipline gap at moderate scale — sharpen `reality-test-protocol.md` with an explicit per-agent manifest-append checklist for the in-generator path. The production-path discipline (Task-tool dispatch) is correct as written; the gap is in the in-generator-path documentation used in reality-tests.
- **M2**: A4 spec-row Outcome could surface the multi-run validation caveat — half-sentence Edit referencing § Review Triggers' post-v1 multi-run validation path. Honest about the single-audit signal.
- **M3**: Phase 4 review M1/L1 caveats remain unsurfaced in spec.md A1/A2 Outcomes — one-sentence Edits to both rows acknowledging that the contradiction mechanism has not been exercised in two reality-tests and that A2's small-subset endpoint was not tested. The audit-5-3 generator's defensible decline-to-refine is acceptable; the spec.md caveats keep the audit trail honest for post-v1 review-spec.

The Low findings are:
- **L1**: Two `audit/` folders exist on disk — orphan-incomplete-folder pattern from Phase 3+4 reality-test artefacts. SKILL.md § Output Files (or audit-6-1 README) could add a one-line note on the incremental reality-test folder lifecycle.
- **L2**: Iteration-1 evaluator's `ls ... || echo "(no horizontal syntheses)"` shell pattern produces a false-positive no-op claim. Codified Phase R prompt-markdown-only.md template should fix the shell pattern.

Section 2 (Lesson Recommendations) suggests three light-touch refinements to existing lesson detail files and confirms `reality-test-as-acceptance-criterion` as a possible new lesson at three-instance recurrence (defer to post-v1 compact-lessons).

Section 3 (Template Catalogue Recommendations) makes six recommendations:
- **Rec 1** (medium): Codify the paired-phase Edit pattern (audit-5-1 + audit-5-2; two-instance).
- **Rec 2** (medium): Codify the Reality-Test Execution Notes section (audit-3-3 + audit-4-2 + audit-5-3; three-instance; Phase 4 review Rec 5 confirmed).
- **Rec 3** (medium): Add a Resume Instructions section to PAUSED handoffs for human-gate-bearing tasks (new from audit-5-3 multi-session pattern).
- **Rec 4** (medium): Add a per-agent manifest-append checklist to `reality-test-protocol.md` for the in-generator path (related to M1).
- **Rec 5** (low): Clarify single-area horizontal synthesis as expected outcome in `audit-synthesis-horizontal.md` (carried forward from audit-5-3 overview Section 3).
- **Rec 6** (low): Codify the ninth-consecutive Phase Po skip via shared briefing or new praxis-framework evaluator variant.

None of these blocks Phase 6 (audit-6-1 documentation pass). The Phase 5 review-fix scope, if any, should be light: the three Medium findings are spec.md row Edits (one-sentence Edits to A1, A2, A4 Outcomes); the rest can be folded into audit-6-1 (which already plans the composition-diagram integration and getting-started README) or deferred to the full-spec review (audit-review-full / audit-final).

The audit route is complete in v1 form: all nine phases authored, the full pipeline exercised end-to-end against a real codebase, the assumption-validation log mostly closed (8 of 10 A-rows now Confirmed/Refined; A9 remains Pending per design, post-v1), and the overview's three-section spine validated structurally and substantively. Phase 6 (audit-6-1) is the closing documentation pass; the route is ready for it.
