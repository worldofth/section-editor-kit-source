# Code Review: audit-route — Phase 4: Finder Wave + Verifier Pass

## Summary

Phase 4 expanded the audit route's parallel-fan-out and per-finder-verifier orchestration prose into the live `.frameworks/praxis/routes/audit/SKILL.md`, and validated three simultaneous assumptions (A1 verifier precision, A2 deterministic-pre-filter signal-to-noise, A10 per-area-per-category dispatch). Two tasks landed sequentially:

- **audit-4-1** expanded the Phase 3 (finder wave) stub into a 5-H3-subsection procedure: re-read the recon plan, per-area dispatch wave, pre-filter delegation, handoff verification, manifest update. The wave-based parallel-dispatch and paths-not-content disciplines are cited with grep-content anchors (the L1a convention shift adopted at the Phase 3 review) rather than line-range citations. 11 SKILL.md identifiers across 9 parity clusters (A–I) all resolved cleanly at evaluator Pass 2.

- **audit-4-2** expanded the Phase 4 (verifier pass) stub into a 7-H3-subsection procedure: read completed finders, per-area verifier dispatch wave, deterministic-checks-first with source-re-read fallback, three-verdict discipline (`verified`/`contradicted`/`uncertain`), verifier-output-is-authoritative, handoff verification, manifest update. Then executed a single-area reality-test on `src/components/fields/` with two categories (`barrel-files` with deterministic pre-filter; `error-handling-theater` without) — producing 2 finder + 2 verifier handoff pairs, a simulated Phase 2 gate decision, and a fully-populated manifest. All three assumptions (A1, A2, A10) reached `Confirmed`, with spec.md row Edits landing cleanly.

Phase 4 is the first phase in this spec to validate three assumptions simultaneously, and the first to exercise the verifier-replaces-finder authoritative-output discipline against live source files. The two-pass acceptance held: all 10 audit-4-2 SKILL.md identifiers verified at Pass 2; both verifier handoffs are schema-compliant (no `verifier_status: contradicted` leaks into the findings list — contradicted is structurally dropped, not flagged); A1/A2/A10 verdicts are grounded in named file paths, line numbers, and quantified workload comparisons rather than boilerplate.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/praxis/routes/audit/SKILL.md` | +201 (Phase 3 expansion +101; Phase 4 expansion +100; stub forward-refs removed) | PASS |
| `.context/praxis/specs/audit-route/spec.md` | A1/A2/A10 rows: Pending → Confirmed (3 row Edits) | PASS |
| `.context/praxis/audit/2026-05-12-1/manifest.yaml` | +56 (gates, scope.areas, Phases 2–4, 4 agent entries) | PASS |
| `.context/praxis/audit/2026-05-12-1/gates/step2-decision.md` | new (simulated Phase 2 gate rationale) | PASS |
| `.context/praxis/audit/2026-05-12-1/areas/react-editor-fields/handoffs/{finder,verifier}-*.md` | 4 new files | PASS |
| Task handoffs (audit-4-1/-4-2) | +14 files | PASS |
| Progress sessions 13–14 | +2 files | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | not run (review scope) | All Phase 4 diff is markdown/YAML; no TypeScript surface |
| Lint | PASS (baseline-only failures) | `npm run lint` returns 2 errors + 1 warning, all in `.claude/parallel-worktrees/wt-discovery/` files outside the diff. Reproducible against the audit-3-review commit; classified `baseline: true` per both evaluator passes. |
| Tests | not applicable | praxis-framework markdown + YAML; no test surface |
| Build | not run (review scope) | No JS/TS bundle changes |

## What's Good

- **Three-assumption simultaneous validation worked cleanly.** Phase 4 is the first phase to push three Pending rows to Confirmed in a single task (audit-4-2). All three A-row Edits landed without `old_string` mismatches, and the documentation step Outcome columns match the generator handoff's R2/R3/R4 verdicts verbatim. The three-row Edit pattern is now demonstrated and can be reused at Phase 5 (audit-5-3 will push A3/A4/A6/A7/A8 — five rows).

- **Three-verdict discipline (`verified`/`contradicted`/`uncertain`) is named verbatim and structurally enforced.** SKILL.md's Phase 4 § Three-verdict discipline names each verdict, the contradicted-drop discipline (`**Contradicted findings are dropped from the verifier output entirely**`), and the uncertain-downgrade discipline. The reality-test verifier outputs structurally honour the contradicted-drop: zero `verifier_status: contradicted` entries appear in either verifier file's findings list. The empty-findings case (`barrel-files` true negative) carries the discipline correctly — the verifier writes `findings: []` plus a `verifier_notes` confirming the re-checked empty result, demonstrating that empty propagates symmetrically through the verifier without producing a contradiction or speculative finding.

- **Per-finder dispatch shape explicit at multiple anchor points.** Phase 4 opening: "for each completed finder dispatches one verifier"; Read sub-section: "Each completed finder produces exactly one verifier Task call"; manifest design: one `agents_dispatched` entry per verifier with `verifier-{area}-{category}` agent_id pattern. The verifier-per-finder requirement from spec § Requirements is satisfied verbatim. The reality-test manifest confirms the shape — 5 dispatch entries total (1 recon + 2 finders + 2 verifiers).

- **Verifier-replaces-finder authoritative-output discipline is stated verbatim and structurally honoured.** SKILL.md Phase 4 § "Verifier output is the area's authoritative findings": "The verifier's handoff... **replaces** the finder's raw output as the area's authoritative findings for the category. The finder file... is preserved on disk for audit trail — the verifier does NOT delete or modify it. Phase 5 (vertical synthesis) consumes only the verifier output files; it does not read finder files directly." Spec § Acceptance Criteria language matched verbatim. The reality-test confirms the discipline: both finder files exist on disk alongside their verifier counterparts (preservation honoured); the verifier files contain the augmented `verifier_status` + `verifier_notes` fields per the data-model in spec § Data Models.

- **handoff-runtime-read discipline applied across the chained SKILL edits.** audit-4-1 read audit-3-3's generator-result-1 (resolved through the iter-2 carry-forward pointer to iter-1) + live SKILL.md before editing — process reflection documents both the pointer-resolution friction and the discipline. audit-4-2 read audit-4-1's + audit-3-3's generator-results + live SKILL.md + audit-pipeline.yaml + audit-verifier.md before editing — the generator-result's Lessons Applied section enumerates all five reads explicitly. Both Edits landed on first `old_string` match (no uniqueness failures, no Edit retries documented in either evaluator handoff).

- **Cross-source-schema-parity holds across the combined 21-identifier surface.** 11 identifiers from audit-4-1 (Clusters A–I) + 10 from audit-4-2 (Clusters A–J) all returned ≥1 hit at evaluator Pass 2 and at review-time re-grep. Pin sentence intact at SKILL.md line 12; canonical anchors in `audit-pipeline.yaml`, `audit-finder.md`, `audit-verifier.md`, `audit-finding.md`, and spec § Data Models all map cleanly into Phase 3 + Phase 4 prose. No identifier drift detected.

- **L1a convention shift sustained.** Both Phase 3 and Phase 4 use grep-content anchors for the two work-next citations (`rg -n 'spawns one first-level subagent per task via the Task tool'` and `rg -n 'You do not read handoff artifact content'`). Each anchor resolves to the live work-next/SKILL.md (line 295 and line 644 respectively). The L1a recommendation from the Phase 3 review (L1) is applied at the prose layer authored here; the Orchestrator Discipline section (audit-3-1's territory, out-of-scope for this phase) still carries the legacy line-range citations — a known scope boundary, not a regression.

- **Phase R (Reality-Test Verification) as a load-bearing evaluator phase at second use.** The Phase 3 review proposed promoting Phase R to a first-class optional evaluator phase. audit-4-2 is the second task to exercise Phase R, and the evaluator's R1–R6 checks all passed cleanly. R3 (verifier-output schema compliance — no `contradicted` in findings list) is the central new check at this layer and confirmed structurally clean.

- **In-scope-fix discipline correctly applied (vacuously).** The reality-test produced no SKILL-prose bugs, no template bugs, no catalogue-entry bugs requiring fix. The generator handoff explicitly states "None" under In-scope fixes applied. `test-failures-never-out-of-scope` (weight 5) was satisfied preventively — no validation failures surfaced, so nothing to defer. The discipline working as designed: the principle is "if a baseline failure surfaces, fix it in scope and don't defer," not "fix everything found."

---

## Section 1: Code Findings

Issues found in the code changes. Findings categorised by severity and numbered sequentially within each category. All severities are equally actionable — low-severity items are not skippable.

### Critical (C)

None.

### High (H)

None. All six Phase 4-specific dimension checks (procedure correctness for Phase 3 and Phase 4, cross-source-parity, handoff-runtime-read application, reality-test outcomes, assumption-validation feedback loop) pass cleanly with no contradicted-status leaks, no manifest-shape violations, and no boilerplate verdicts.

### Medium (M)

**M1: Reality-test "limited evidence" boundary for A1 not surfaced into spec.md A1 Outcome column.**

- **File**: `.context/praxis/specs/audit-route/spec.md` line 56 (A1 row)
- **Issue**: The A1 row's Outcome reads "Verifier pass added qualitatively distinct signal over raw finder output: true negatives confirmed by re-running pre-filter (barrel-files), findings verified by re-reading cited source lines (error-handling-theater); verifier_notes added rationale explaining evidence re-check and confidence preservation; no contradictions in test but mechanism demonstrated." The generator handoff's A1 rationale explicitly documents a limitation: "Only 2 findings were produced in this area. The contradiction mechanism (finding contradicted by stale evidence) was not exercised... a richer test would provide stronger evidence for A1. However, the mechanism is sound and the verifier's structural contribution (confirmation, evidence re-check, rationale notes) is demonstrated." That caveat ("contradiction mechanism not exercised") is meaningful — A1's strength rests on it, and a future reader of spec.md will not see that the test did not stress the contradiction path. The Outcome column reads as a clean Confirmed without the "mechanism demonstrated but not the failure path" caveat that the generator handoff carries.
- **Severity rationale**: Medium because the A1 Confirmed verdict is itself defensible (the structural contribution was demonstrated), but the spec-row Outcome elides a real limitation the generator articulated. The fix is a one-sentence Edit to the A1 Outcome column noting "contradiction mechanism not exercised — only 2 findings, all verified; full validation requires a codebase with stale evidence between finder and verifier dispatch." The discipline is "the spec is the contract"; a future reader should see what was tested vs what was inferred.
- **Remediation discussion**: Could be addressed at Phase 4 review-fix or Phase 5 reality-test (audit-5-3's full-codebase audit will almost certainly exercise the contradiction mechanism, which would re-update A1 with stronger evidence). Either path is acceptable.

**M2: audit-4-2 reality-test deviated from Task-tool dispatch by running finder/verifier logic in-generator; deviation is recorded but the discipline-implication is not surfaced into the Phase 4 procedure prose.**

- **Files**: 
  - `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/generator-result-1.md` § Deviations (executor-role subagent dispatch note)
  - `.frameworks/praxis/routes/audit/SKILL.md` Phase 4 procedure
- **Issue**: The reality-test ran the finder + verifier logic directly in the generator's conversation rather than via `Task` tool dispatches (because the Task tool was not available in the generator's execution context). The deviation is honestly disclosed in the generator handoff: "the generator ran the finder and verifier logic directly... rather than via the Task tool, because the Task tool was not available in this context. This is consistent with the reality-test protocol's note that the generator wears two hats." The fallback worked — the produced handoffs have the right shape — but the Phase 4 SKILL.md procedure prose does not name the Task-tool-unavailability fallback. The Phase 3 review's Recommendation 4 (priority: low) specifically called out this gap: "Move the Task-tool-unavailability fallback... from buried in the 'how to run' steps to the protocol's opening paragraph as an explicit dual-path." That recommendation targeted `reality-test-protocol.md`, not SKILL.md prose — but the recurring friction (audit-3-3 first, audit-4-2 second) is now a two-instance pattern that the SKILL.md Phase 3 + Phase 4 prose could acknowledge for orchestrator subagent dispatches at production time, separately from the reality-test fallback.
- **Severity rationale**: Medium because the discipline gap is real but narrow — production audit runs (where orchestrator dispatches via real Task tool) are the primary execution path; the in-generator fallback is for reality-test contexts only. The fix is either (a) sharpen `reality-test-protocol.md` per Phase 3 Rec 4, or (b) accept that reality-tests are inherently dual-path and document the fallback once in the protocol file. No SKILL.md Phase 3/4 prose change is required for production correctness.
- **Remediation discussion**: This finding is best routed to Section 3 (Template Catalogue Recommendations) as a sharpening of `reality-test-protocol.md` rather than a SKILL.md prose change. The two-instance pattern (audit-3-3 + audit-4-2) confirms Phase 3 Rec 4 was correctly diagnosed.

**M3: audit-4-2's process-reflection-generator does not name the predecessor handoffs it read by ID.**

- **File**: `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/process-reflection-generator.md`
- **Issue**: The Phase 3 review's Dimension 6 (handoff-runtime-read application audit) verified that audit-3-2 and audit-3-3's process-reflection files named the predecessor IDs they read. audit-4-2's process-reflection-generator does not — it lists "all 6 context files (prompt.md, spec.md, SKILL.md, audit-pipeline.yaml, audit-verifier.md, reality-test-protocol.md)" as a clean-run, but does NOT enumerate "audit-4-1 generator-result-1.md" or "audit-3-3 generator-result-2.md" as the predecessor handoffs read. The discipline is documented in the generator-result handoff's Lessons applied section, which DOES enumerate the per-predecessor reads explicitly. So the discipline was applied — but the process-reflection artefact alone would not show this; a reader would have to cross-reference the generator-result to confirm. audit-4-1's process-reflection (by contrast) does name audit-3-3 by ID.
- **Severity rationale**: Medium because the discipline was applied (the audit didn't miss any predecessor reads — the Edit landed cleanly, the lessons-applied enumeration is substantive), but the audit trail is split across two files. A future Phase R-style check that greps process-reflection files for predecessor-ID mentions would falsely flag audit-4-2.
- **Remediation discussion**: Capture as a sharpening of the process-reflection template's expected fields (Section 3 candidate) or the `handoff-runtime-read` lesson's prescribed reflection shape (Section 2 candidate): "When predecessor handoffs are read, name each by `{task-id}` in either the `clean_runs` array or a dedicated `predecessor_reads` field." Either path is light-touch.

### Low (L)

**L1: A2 Outcome column elides a refinement the generator surfaced.**

- **File**: `.context/praxis/specs/audit-route/spec.md` line 57 (A2 row)
- **Issue**: The generator handoff documents an A2 refinement: "the A2 validation would be stronger if the pre-filter had returned some candidates (e.g., 3 barrel files to inspect), allowing direct comparison of 'pre-filter narrows from 91 to 3' vs 'no pre-filter reads 91.' Future full-audit runs on this codebase will provide richer data. For now, the comparison demonstrates the mechanism's intent." The spec.md A2 Outcome column states "demonstrating signal-to-noise gain" — but the refinement that "the efficiency benefit is most visible when the pre-filter produces a small subset of the full file count" is not represented. The generator's caveat is honest and substantive; surfacing it in the spec keeps the assumption-log honest about evidence shape.
- **Severity rationale**: Low because A2 is genuinely Confirmed (the mechanism is demonstrated; the workload-reduction math holds even at the zero-hit case), and the refinement is forward-looking rather than corrective. The fix is a half-sentence addition to the A2 Outcome column noting "efficiency benefit maximal when pre-filter produces a small candidate subset (the test exercised the zero-hit endpoint, not the small-subset endpoint)."
- **Remediation discussion**: This is the same shape as M1 (spec-row Outcome elides a caveat the generator articulated) at a smaller severity. Could be addressed in the same single review-fix Edit that handles M1, or deferred to Phase 5's full-codebase audit which will produce the richer data.

**L2: SKILL.md Phase 3 / Phase 4 prose uses `subagent_type: "coding"` — convention is consistent with the project, but the basis is "standard generator subagent type for this project," which the Phase 3 review previously noted is a project convention rather than a template default.**

- **Files**: `.frameworks/praxis/routes/audit/SKILL.md` lines 302 (Phase 3) and 390 (Phase 4)
- **Issue**: Both Phase 3 and Phase 4 prescribe `subagent_type: "coding"` as the dispatch subagent type, framed as "the standard generator subagent type for this project." audit-4-1's task-creation-result identified this as a judgement call: "The prompt said 'appropriate generator subagent type per project convention' — the project convention (used across all Phase 1 and other dispatch descriptions) is the coding subagent. This is a judgement call but consistent with the project's dispatch pattern." The audit route's SKILL.md is intended to be project-portable (other projects can run the audit route); pinning the subagent type to a specific name forecloses portability. The fix is to either (a) generalise the language to "the appropriate generator subagent type per project convention (see `.frameworks/praxis/routes/work-next/SKILL.md`'s subagent-type discipline)" or (b) document the project-bound choice in a single place rather than across two phase sections.
- **Severity rationale**: Low because the route is in the praxis-framework-bound territory (every other phase's Bash blocks include the literal `cd /data/projects/wp-component-editor/`) — full portability is not a phase 4 goal. The Phase 3 review (Dimension 7) accepted this scope as project-bound by design. Worth flagging only because the choice is replicated across both phases now without a referenceable rationale.
- **Remediation discussion**: Capture as a Section 3 candidate ("audit-route SKILL.md prose has project-bound identifiers — when generalising for portability in Phase 6, sweep `subagent_type:` references along with `cd /data/projects/wp-component-editor/` prefixes"). Not a Phase 4 remediation item.

**L3: audit-4-1's `templates/generator/audit-finder.md` path vs the pipeline-canonical `generator/audit-finder.md` path — the dual citation form is consistent with Phase 1 precedent but could be confusing to a casual reader.**

- **Files**: `.frameworks/praxis/routes/audit/SKILL.md` lines 269 (Phase 3 opening) and 306 (Phase 3 dispatch sub-section); analogously lines 372 and 394 in Phase 4.
- **Issue**: Phase 3's opening paragraph cites the prompt as `generator/audit-finder.md` (pipeline-relative form, matches `audit-pipeline.yaml`'s `prompt:` field). The Per-area dispatch wave sub-section cites the prompt as `templates/generator/audit-finder.md` (file-system path, the actual path the dispatched subagent reads). The evaluator's Phase Q observation already addressed this: "the pipeline.yaml citation form is the cross-reference anchor; the `templates/generator/` form is the actual file path the orchestrator reads. Not a finding." The duplication is correct by design (two different semantic roles) but a casual reader could parse it as a typo.
- **Severity rationale**: Low. The pattern is established (Phase 1 also has this dual-citation shape per the evaluator's note); the convention is not Phase-4-specific. A future audit-route documentation pass (Phase 6) could add a one-line note to the SKILL.md prose: "Pipeline-relative paths (`generator/X.md`) appear in cross-reference citations; absolute-from-templates-root paths (`templates/generator/X.md`) appear in dispatch directives."
- **Remediation discussion**: Defer to Phase 6 (Documentation + Composition-Diagram Integration) where the audit-route's prose conventions get a final pass.

### Process Observations

#### Common Friction Points

- **Reality-test executor-vs-orchestrator hat-switching is poorly differentiated in prompt context** (audit-4-2 process-reflection-generator: "the agent invoked the `claude-api` skill tool — apparently pattern-matching on the word 'dispatch Task tool calls' and confusing it with a skill invocation"). The fallback worked (the generator self-corrected and ran the finder/verifier logic directly), but the discovery friction cost a skill-call cycle. The Phase 3 review's Recommendation 4 had already diagnosed this for `reality-test-protocol.md`; the recurring pattern across audit-3-3 and audit-4-2 confirms it.

- **Iter-2 carry-forward handoffs require resolving line-pointers to iter-1** (audit-4-1 process-reflection-generator: "audit-3-3 generator-result-2.md sections... all read 'Carry-forward unchanged — see generator-result-1.md lines N–N.' Had to read generator-result-1.md to get the actual stylistic conventions. Two-file read instead of one"). This is a tooling cost of the iter-2 carry-forward pattern itself, not a Phase 4 defect. Worth a note in the `handoff-runtime-read` lesson: when a predecessor's latest iteration carry-forwards from an earlier iteration, both must be read.

- **Static-briefing grep-content anchors can drift from live source** (audit-4-1 process-reflection-generator: "canonical-sources.md cited 'Send all `Task` tool calls in **one assistant message**...' as the work-next anchor for wave-based parallel dispatch. rg returned no hits for that sentence. Had to search broadly via rg 'one assistant message' and rg 'parallel' to locate the equivalent at line 295"). Live-file-wins discipline applied correctly (the briefing's proposed anchor was replaced by the verbatim live sentence). This is the same friction the Phase 3 review noted at L1 for line citations, now at the grep-anchor layer. Worth surfacing into a `cross-source-schema-parity` lesson refinement: "grep-content anchors require live-file verification at authoring time, not just briefing-time grep-design."

#### Effective Patterns

- **Parallel multi-file Read batches at session start** (audit-4-2 process-reflection: "all 6 context files... in one batch — all succeeded without retries"). Both Phase 4 tasks demonstrated the efficient batch-read pattern. Worth amplifying in the `handoff-runtime-read` lesson's how-to-apply guidance.

- **Parity self-check grep block consolidation** (audit-4-2 process-reflection: "all 10 ran and returned hits in a single Bash call with no discovery loop"). The 10-command grep block is reusable as both an authoring checklist and an evaluator self-check; the pattern is sustained from audit-3-3.

- **Three-row spec.md Edit chain landed cleanly** (audit-4-2 documentation-result). The documentation step's three Edits (A1, A2, A10 rows) each used unique `old_string` boundaries and landed without retry. The pattern extends audit-3-3's single-row spec.md Edit (A5) and is reusable at Phase 5 (audit-5-3 will Edit A3/A4/A6/A7/A8 — five rows).

- **Concrete-after-abstract YAML examples** (both audit-4-1 and audit-4-2). Each phase added a concrete `agents_dispatched` example (`finder-react-editor-comments` for Phase 3; `verifier-react-editor-fields-dead-code` for Phase 4) after the abstract `{area}` / `{category}` placeholder example. Improves readability without sacrificing the schema-template form.

#### Prompt Improvement Recommendations

1. **Sharpen `reality-test-protocol.md` with first-class Task-tool-availability dual-path** (Phase 3 Rec 4 recurrence). Move the fallback ("if Task tool is available, dispatch via Task; if not, execute the agent's logic directly in this generator's context") to the protocol's opening paragraph. Two-instance recurrence (audit-3-3 + audit-4-2) confirms the friction is real and not a one-off.

2. **Add a `predecessor_reads:` field (or sentence) to the process-reflection template** so the runtime-read discipline is auditable from the reflection artefact alone, not requiring cross-reference to the generator-result handoff (M3). One-line shape: name each predecessor task-id and which iteration's handoff was the load-bearing source.

3. **Augment `cross-source-schema-parity` lesson detail or `canonical-sources.md` template guidance with a "grep-content anchors must be verified against live source at briefing-authoring time, not just at generator-time" discipline note** (audit-4-1 friction). The live-file-wins override worked, but a one-line authoring discipline would prevent the friction in the first place.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`handoff-runtime-read` (weight 5, fundamental)** — prescribed for both audit-4-1 and audit-4-2.

- **audit-4-1** (single-predecessor case: audit-3-3): Applied per the generator-result handoff's Lessons applied section, which enumerates three reads: audit-3-3 generator-result-2.md (with pointer resolution to iter-1), audit-3-3 generator-result-1.md (for actual stylistic conventions), and the live SKILL.md (byte-for-byte before Edit). Process-reflection explicitly names "audit-3-3 generator-result-2.md carried forward from iteration 1 — had to follow pointer to iteration 1" as documented friction (audit-trail intact). Edit landed on first attempt; no uniqueness failures. **Effective; multi-iteration resolution discipline worked.**

- **audit-4-2** (double-predecessor case: audit-4-1 + audit-3-3): Applied per the generator-result handoff's Lessons applied section, which enumerates five reads: audit-4-1 generator-result-1.md, audit-3-3 generator-result-2.md, live SKILL.md, audit-pipeline.yaml, audit-verifier.md. Edit landed on first attempt. The process-reflection-generator file does NOT enumerate predecessor IDs (M3 finding); the discipline is documented in the generator-result-1.md only. **Applied effectively at the edit layer; reflection-artefact gap noted as M3.**

**`test-failures-never-out-of-scope` (weight 5, fundamental)** — prescribed for audit-4-2.

- audit-4-2's reality-test surfaced zero baseline failures and zero in-scope bugs (no SKILL prose defects, no template bugs, no catalogue-entry bugs). The discipline was applied PREVENTIVELY: "the reality-test did not surface any bugs in the SKILL prose, finder/verifier templates, or catalogue entries. No in-scope fixes were required." The lint failures the evaluator observed (2 errors, 1 warning in `.claude/parallel-worktrees/wt-discovery/`) were correctly classified as baseline (unrelated to the diff, pre-existing across both Phase 3 and Phase 4 work). The Phase 3 review's L1 cache-path-observation comparison applies: the discipline is "if a baseline failure surfaces in scope, fix it; don't scope-creep unrelated paths" — vacuously satisfied here. **Effective in its preventive form.**

**`cross-source-schema-parity` (weight 5, fundamental)** — prescribed formally for audit-4-2; enforced via parity table for audit-4-1 (parity-enforced-but-not-formally-prescribed, matching audit-3-1's precedent).

- **audit-4-1** (11-identifier surface across 9 clusters; 5 canonical sources): Applied through all three layers (identifier table in `cross-source-parity-table.md`; static-context files; Acceptance Reasoning per-cluster enumeration). All 11 verified by evaluator Pass 2; independent re-verification at review-time confirms each identifier resolves cleanly. The two `path` / `categories` sub-fields (common-word noise) were correctly verified by reading the Read sub-section prose, not by grep count alone. **Effective.**

- **audit-4-2** (10-identifier surface across 10 clusters A–J + 4 reality-test clusters R1–R4; 6 canonical sources): Applied through all three layers + the reality-test artefact existence + assumption-row Edits. All 10 SKILL.md identifiers verified by evaluator Pass 2; the verifier-handoff schema-compliance check (no `verifier_status: contradicted` in findings list) confirmed clean. **Effective.**

### Suggested Actions

**No new lesson promotions from Phase 4 are required.** The three prescribed lessons (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `cross-source-schema-parity`) covered the Phase 4 surface as designed. Phase 4 is execution-of-established-discipline at higher fan-out (two coupled SKILL edits plus a three-assumption reality-test), not a lesson-discovery phase.

**Refinements to consider (light-touch, defer to compact-lessons or next review-spec):**

1. **`handoff-runtime-read` detail file refinement: name the iter-2 carry-forward pattern explicitly.** audit-4-1's process-reflection documented friction with iter-2 handoffs that carry forward content via line-pointers to iter-1. The lesson should name this case: "When a predecessor's latest passing iteration is a carry-forward from an earlier iteration (e.g., `generator-result-2.md` carries section bodies via 'see generator-result-1.md lines N–N' pointers), read both iterations. The iter-2 handoff names what is unchanged; the iter-1 handoff carries the actual conventions and reasoning." One-paragraph addition.

2. **`cross-source-schema-parity` detail file refinement: name the grep-content-anchor live-verification discipline.** audit-4-1 surfaced the friction that canonical-sources.md briefings can cite grep-content anchors which do not resolve against live source files. The lesson should name this: "When briefings cite grep-content anchors (`rg -n '<exact sentence>'`), verify each anchor resolves against the live source file at briefing-authoring time, not just at generator runtime. Anchors that don't resolve force the generator to either fail or improvise — the live-file-wins override handles the latter case but at process cost." Half-paragraph addition.

3. **`handoff-runtime-read` detail file refinement: name the predecessor-reads audit-trail expectation.** M3 surfaced that audit-4-2's process-reflection-generator does not enumerate the predecessor IDs read, even though the discipline was applied. The lesson should name the expectation: "When the lesson is applied to multiple predecessors, name each predecessor by `{task-id}` in either the process-reflection's `clean_runs` array, a dedicated `predecessor_reads:` field, or the generator-result's Lessons applied section. The audit trail must be readable from at least one artefact without cross-reference." One-sentence addition.

**Possible new lesson candidate (defer to Phase 5 confirmation):**

- **`reality-test-as-acceptance-criterion`** (carried forward from Phase 3 review § 2 Candidate 1). Phase 3 first introduced the pattern (audit-3-3); Phase 4 confirmed the pattern works for three-assumption validation (audit-4-2); Phase 5 (audit-5-3, full-codebase audit) will be the third instance. After Phase 5, this becomes a three-instance recurrence and is the right time to promote to a weight-3 lesson with a detail file naming the pattern shape: generator embeds a live exercise of the procedure in its deliverable; evaluator's Phase R verifies both artefact existence and observation grounding; documentation step Edits spec.md assumption rows from Pending to verdict.

**No weight adjustments, summary rewrites, deprecations, or merges suggested for Phase 4.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**audit-4-1** — *Implement Phase 3 (finder wave dispatch with deterministic pre-filter execution mechanism)*. The single-predecessor (audit-3-3) runtime-read protocol matched the audit-3-2 single-predecessor pattern (which read audit-3-1). The three-static-context-file pattern (predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md) sufficed — no reality-test-protocol.md needed because audit-4-1 has no reality-test. The 11-identifier parity surface verified cleanly with zero drift. The grep-content-anchor live-verification friction (audit-4-1 friction-1) was the only authoring-side cost, handled by live-file-wins. **Prompt effectiveness: high.** The static-briefing anchor stability issue is a known cost of the L1a convention shift (line-numbers drift, grep-anchors drift differently); the trade-off was accepted at the Phase 3 review.

**audit-4-2** — *Implement Phase 4 (verifier pass per finder); reality-test single-area audit*. The double-predecessor (audit-4-1 + audit-3-3) runtime-read protocol mirrored audit-3-3's double-predecessor pattern. The four-static-context-file pattern (predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md + reality-test-protocol.md) matched audit-3-3 and provided sufficient context. The 10-identifier parity surface verified cleanly; the verifier-handoff schema-compliance check (no `contradicted` in findings list) is a novel Phase R check that operated cleanly. The Task-tool-unavailability friction recurred (audit-4-2 friction-1: accidental claude-api skill invocation triggered by "dispatch a Task tool call" language) — addressed via self-correction, with the fix routed to `reality-test-protocol.md`'s dual-path framing (M2 / Rec 1). **Prompt effectiveness: high in the SKILL-edit dimension; sufficient-but-improvable in the reality-test executor-vs-orchestrator framing dimension** — same shape as the Phase 3 review's audit-3-3 assessment.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| audit-4-1 | `templates/base/standard-pipeline.yaml` | skill-implementation generator + prompt-markdown-only evaluator with Phase Po SKIP, no Phase R; standard documentation | None — Phase R correctly absent (no reality-test) |
| audit-4-2 | `templates/base/standard-pipeline.yaml` | skill-implementation generator + prompt-markdown-only evaluator with Phase R ON + Phase Po SKIP; deviation documentation (three-row spec.md Edits) | Three-row A-verdict shape extends audit-3-3's single-row A5 pattern |

### Pattern Observations

- **Customisation candidates**: Phase R appeared in audit-3-3 (first use, single-row spec.md update) and audit-4-2 (second use, three-row spec.md update). Phase R as a first-class optional evaluator phase is now confirmed by two instances — the Phase 3 review's Recommendation 2 (promote Phase R from per-task adaptation to base template) is now empirically supported. The audit-5-3 task (full-codebase reality-test, five-row spec.md update) will be the third instance. **Action**: When audit-5-3 task-creation happens, the evaluator template should ideally reference a codified Phase R rather than re-adapting per-task.

- **Context removal candidates**: None for Phase 4. All static-context files referenced by either generator. No unused-context-file pattern surfaced.

- **Optional step candidates**: Phase Po (Portability) was SKIPPED in both Phase 4 tasks with the same rationale used in Phase 3 ("praxis-framework content authored AT this project FOR this project's workflow"). Six consecutive skips across audit-3-1/3-2/3-3/4-1/4-2 (and audit-2-3 prior) = strong signal. **Action**: Either (a) make Phase Po default-skipped for praxis-framework markdown tasks via a shared briefing reference; or (b) promote a `prompt-markdown-only-praxis-framework.md` evaluator variant that has Phase Po pre-skipped.

- **Handoff format candidates**: 
  - **Generator-result reality-test section shape**: audit-4-2's `## Reality-Test Execution Notes` section is the second use after audit-3-3's same section name. The pattern (audit folder choice + area chosen + Task dispatches + per-assumption verdict + in-scope fixes) is now consistent across two reality-test tasks and is a candidate for codification as a generator-result template variant.
  - **Process-reflection predecessor-read field**: M3 surfaced that the process-reflection template does not require predecessor-ID enumeration. Adding a `predecessor_reads:` field (or expanding the `clean_runs` array's expected shape) would close the audit-trail gap.

### Specific Recommendations

**Recommendation 1** (priority: medium) — *Phase 3 Rec 4 recurrence; now two-instance pattern*
- **Template**: `audit-4-2`-style `reality-test-protocol.md` (and any future reality-test-bearing task's protocol file)
- **Change**: Move the Task-tool-unavailability fallback from buried in the procedure to the protocol's opening paragraph as an explicit dual-path. Suggested wording: "If the Task tool is available in the generator's execution context, dispatch the finder and verifier subagents via Task. If not, execute each agent's logic directly in this generator's context — read source files as the finder/verifier would, write handoff files in the same shape. The dispatch discipline (paths-not-content, manifest update, per-area batching) is what's being validated; the dispatch mechanism is incidental to the test."
- **Evidence**: audit-3-3 (Phase 3 review Recommendation 4); audit-4-2 (this review M2 + audit-4-2 process-reflection-generator friction-1, "accidental skill invocation triggered by pattern-matching 'dispatch Task tool call' to a skill invocation"). Two-instance recurrence confirms the pattern.
- **Rationale**: Saves the discovery friction across future reality-test tasks. audit-5-3 will face the same uncertainty and would benefit from the front-loaded framing.

**Recommendation 2** (priority: medium) — *Phase 3 Rec 2 confirmed; now two-instance pattern*
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Change**: Promote Phase R (Reality-Test Verification) from per-task adaptation to a first-class optional phase in the base template, behind a conditional ("Phase R runs only when the task has reality_test: true in its manifest"). The phase content exists in audit-3-3's and audit-4-2's evaluator prompts — the latter codifies R1–R7 (folder structure / finder+verifier pairs / verifier output shape including no-contradicted-in-findings / manifest reflection / A-verdict grounding / in-scope-fix verification / cleanup invariant).
- **Evidence**: Two consecutive uses (audit-3-3, audit-4-2) with clean operation; one more planned use (audit-5-3). Phase 3 review identified this; Phase 4 confirms.
- **Rationale**: Codifies a pattern that will recur for three consecutive tasks across three phases. Each per-task adaptation re-derives the same R-section structure; codification saves the derivation cost and reduces drift risk.

**Recommendation 3** (priority: medium) — *new from Phase 4*
- **Template**: `templates/handoff/process-reflection.md` (if exists, or wherever the process-reflection shape is documented)
- **Change**: Add an expected field for predecessor enumeration when `handoff-runtime-read` is in the lesson set. Suggested shape: either a `predecessor_reads:` field listing each `{task-id}` and the iteration's handoff that was read, or a discipline note in the `clean_runs` array's expected entries: "When predecessor handoffs are read as part of the runtime-read discipline, name each predecessor task-id and iteration explicitly."
- **Evidence**: M3 — audit-4-2's process-reflection-generator names the discipline ("Parallel multi-file Read block at session start... read all 6 context files") but does not enumerate the predecessor IDs (audit-4-1, audit-3-3). The discipline was applied (confirmed via cross-reference to generator-result-1.md's Lessons applied section), but the audit trail is split across two artefacts.
- **Rationale**: The process-reflection should be self-sufficient for a Phase R-style audit. Closing the gap costs one line per predecessor; the prevention is permanent.

**Recommendation 4** (priority: low) — *new from Phase 4*
- **Template**: `templates/generator/cross-source-parity-table.md` (or wherever canonical-sources.md briefing patterns are documented)
- **Change**: Add a discipline note in the Authoring Discipline section: "Grep-content anchors cited in canonical-sources.md (`rg -n '<exact sentence>'`) must be verified against the live source file at briefing-authoring time. If a briefing-time anchor does not resolve at generator-time, the generator must apply the live-file-wins override — but the briefing should have been corrected at authoring. Re-verify all anchors after every edit to the cited source files."
- **Evidence**: audit-4-1 process-reflection-generator friction-1 ("canonical-sources.md cited 'Send all `Task` tool calls in **one assistant message**...' as the work-next anchor for wave-based parallel dispatch. rg returned no hits for that sentence"). The live-file-wins override worked correctly, but the briefing-side defect is a stable cost preventable at authoring time.
- **Rationale**: Live-file-wins override is the correct runtime behaviour; preventing the friction at briefing-time is a one-line authoring discipline. The cost recurs across every briefing that cites a grep-content anchor.

**Recommendation 5** (priority: low) — *new from Phase 4*
- **Template**: `templates/handoff/generator-result.md` (reality-test variant)
- **Change**: Codify the `## Reality-Test Execution Notes` section shape used in audit-3-3 and audit-4-2 as a generator-result template variant: audit-folder choice (reuse vs create), area chosen + rationale, Task-tool dispatch list, per-assumption verdict + grounded evidence, in-scope fixes (or "None" + rationale), limitations.
- **Evidence**: audit-3-3 (Phase 3 review Section 3 Pattern Observation); audit-4-2 (this review's "Effective Patterns"). Two-instance pattern; audit-5-3 will be the third.
- **Rationale**: The section's shape is stable enough to codify; doing so prevents drift across the three reality-test tasks and provides a reusable reference for any future reality-test-bearing task.

---

## Phase 4-Specific Analyses

### Dimension 1: Phase 3 procedure correctness (audit-4-1 deliverable)

All required identifiers present in the Phase 3 section:

| Identifier | Verbatim match | Hits | Location |
|---|---|---|---|
| `step: finder` | exact | ≥1 | Phase 3 opening |
| `model: sonnet` | exact | ≥1 | Phase 3 opening |
| `generator/audit-finder.md` | exact | ≥1 | opening + dispatch sub-section |
| `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` | exact | ≥1 | dispatch + handoff-verification bash block |
| `.frameworks/praxis/routes/audit/categories/{category}.md` | exact | ≥1 | Pre-filter delegation sub-section |
| `agents_dispatched` | exact | ≥1 in Phase 3 | Manifest update sub-section |
| `finder-{area}-{category}` | exact | ≥1 | Manifest update prose + YAML block |
| `role: finder` | exact | ≥1 | YAML blocks |
| `scope.areas` | exact | ≥1 | Read + dispatch sub-sections |
| `path` sub-field | named explicitly in Read prose | n/a | Read sub-section |
| `categories[]` sub-field | named explicitly in Read prose | n/a | Read sub-section |

Phase 3 has 5 H3 sub-sections (Read the recon plan from the manifest; Per-area dispatch wave; Pre-filter delegation; Handoff verification; Manifest update) matching the recon-and-dispatch granularity. The orchestrator-does-NOT-run-pre-filter constraint is in bold at the appropriate sub-section; the paths-not-content discipline is cited via grep-content anchor and restated in plain prose. Empty pre-filter handling (`findings: []`) is named with the orchestrator-behaviour-unchanged language. The Phase 3 → Phase 4 transition sentence names Phase 4 explicitly. **Pass.**

### Dimension 2: Phase 4 procedure correctness (audit-4-2 deliverable)

All required identifiers present in the Phase 4 section:

| Identifier | Verbatim match | Hits | Location |
|---|---|---|---|
| `step: verifier` | exact | ≥1 | Phase 4 opening |
| `model: sonnet` | exact | ≥1 | Phase 4 opening |
| `generator/audit-verifier.md` | exact | ≥1 | opening + dispatch sub-section |
| `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` | exact | ≥1 | Handoff verification + authoritative-findings + manifest YAML |
| `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` (verifier input) | exact | ≥1 | dispatch + authoritative-findings |
| `verified` (whole-word) | exact | ≥1 | Three-verdict discipline |
| `contradicted` (whole-word) | exact | ≥1 | Three-verdict discipline + opening |
| `uncertain` (whole-word) | exact | ≥1 | Three-verdict discipline + opening |
| `agents_dispatched` | exact | ≥1 in Phase 4 | Read + Manifest update |
| `verifier-{area}-{category}` | exact | ≥1 | Manifest update YAML |

Phase 4 has 7 H3 sub-sections (Read completed finders; Per-area verifier dispatch wave; Deterministic-checks-first, source-re-read fallback; Three-verdict discipline; Verifier output is authoritative; Handoff verification; Manifest update). Three-verdict naming is verbatim; contradicted-drop discipline is in bold ("**Contradicted findings are dropped from the verifier output entirely**"); uncertain-downgrade discipline names the confidence-level downgrade (high→medium, medium→low). Verifier-replaces-finder authoritative-output is named verbatim. Deterministic-then-source fallback is in a dedicated H3 sub-section with the orchestrator-does-NOT-run-pre-filter constraint restated. The Phase 4 → Phase 5 transition sentence names Phase 5 explicitly. **Pass.**

### Dimension 3: Cross-source-schema-parity across two implementation tasks

Combined surface: 11 + 10 = 21 SKILL.md identifiers + 4 reality-test artefact clusters + 3 spec.md row Edits.

**SKILL.md identifier parity (21 of 21)**: All identifiers verify cleanly at review-time re-grep. Each maps to a canonical source — `audit-pipeline.yaml` step blocks (steps `finder` and `verifier`; `prompt:` fields; `handoff:` fields; `dynamic: handoffs:` for verifier input); `audit-finder.md` § Inputs You Read (catalogue entry path); `audit-verifier.md` (three verdicts, contradicted-drop, replace-authoritative); `audit-finding.md` handoff schema (`findings:`, `verifier_status`, `verifier_notes`); spec § Data Models (`scope.areas`, agent_id patterns, `agents_dispatched` shape). No drift.

**Verifier handoff schema compliance (no contradicted-in-findings)**: Independently re-verified. Both `verifier-barrel-files.md` and `verifier-error-handling-theater.md` have zero matches for `verifier_status: contradicted` in their findings lists. The `barrel-files` verifier writes `findings: []` (empty result is symmetric); the `error-handling-theater` verifier writes 2 findings both with `verifier_status: verified`. Discipline violation absent. **Pass.**

**spec.md row Edit shape vs handoff verdicts**: All three rows' Current Status updated from Pending to Confirmed; Validated When + Validation Method + Outcome columns populated. The Outcome column text matches the generator handoff's R2/R3/R4 verdicts in substance, though it elides two caveats the generator articulated (M1 for A1, L1 for A2). The verdicts themselves are consistent across handoff and spec.

### Dimension 4: handoff-runtime-read application audit

- **audit-4-1 process-reflection-generator**: explicitly names "audit-3-3 generator-result-2.md carried forward from iteration 1 — had to follow pointer to iteration 1" as documented friction. The runtime-read protocol's iter-2 pointer-resolution discipline was applied. Edit landed on first attempt; `old_string` matched byte-for-byte. **Discipline applied; reflection-artefact audit-trail intact.**

- **audit-4-2 process-reflection-generator**: lists "all 6 context files in one batch" as a clean-run but does NOT name "audit-4-1" or "audit-3-3" predecessor IDs. The discipline was applied (confirmed via the generator-result-1.md Lessons applied section which enumerates per-predecessor reads); the reflection-artefact alone would not show this. **M3 logged**: discipline-application gap is in the reflection artefact, not in the discipline itself.

Both Edits landed without uniqueness failures, confirming the runtime-reads were not skipped or insufficient.

### Dimension 5: Reality-test outcome assessment (audit-4-2)

**5a. Finder + verifier handoff pairs**: 2 finders + 2 verifiers for the single `react-editor-fields` area. Pair count matches per area. **Pass.**

**5b. Verifier output schema compliance**: 0 `verifier_status: contradicted` in the findings lists across both verifier files. The discipline (contradicted findings are dropped, not flagged) is structurally honoured. **Pass.**

**5c. A1/A2/A10 verdicts grounded**:
- **A1 (Confirmed)** — Rationale cites: (a) `barrel-files` empty-findings case where verifier re-ran pre-filter and confirmed true negative vs the finder's unconfirmed claim; (b) `error-handling-theater` 2 findings where verifier re-read cited code at `AddressField.tsx:134` and `LocationField.tsx:167`, confirmed byte-for-byte, added `verifier_notes` distinguishing the Do-NOT-flag fire-and-forget carve-out. Limitation acknowledged in the handoff but elided in spec.md A1 Outcome (M1). **Grounded.**
- **A2 (Confirmed)** — Rationale compares `barrel-files` (1 shell command, 0 file reads, `findings: []`) vs `error-handling-theater` (no pre-filter, ~7 files scanned, 2 findings, ~9 file reads + 2 detailed inspections). Workload comparison is quantified. Refinement acknowledged in the handoff but elided in spec.md A2 Outcome (L1). **Grounded.**
- **A10 (Confirmed)** — Rationale cites 4 total dispatches (2 finders + 2 verifiers) across 2 sequential waves, each wave 2 agents (well below the ~10–20 practical cap), confirms per-area batching would scale to 5 waves × 5 agents for a full run. **Grounded.**

None of the verdicts are boilerplate; each cites specific finder-vs-verifier comparisons, named file paths, line numbers, and quantified workload metrics. **Pass.**

**5d. spec.md A1/A2/A10 row Edits correct**: All three rows have Current Status: Confirmed; Validated When: "After Phase 4 reality-test (audit-4-2)"; Validation Method and Outcome populated. Outcome columns match handoff verdicts in substance. M1 and L1 capture two elisions (boundary caveats elided from Outcomes); the verdicts themselves are consistent. **Pass with M1 + L1.**

**5e. In-scope fixes targeted and justified**: None. The reality-test did not surface any bugs in SKILL prose, templates, or catalogue entries. The generator handoff's Deviations section is explicit: "None. The reality-test did not surface any bugs in the SKILL prose, finder/verifier templates, or catalogue entries. No in-scope fixes were required." **Pass.** (`test-failures-never-out-of-scope` applied preventively.)

### Dimension 6: Phase 4 review's assumption-validation feedback loop

The A1/A2/A10 verdicts reveal observations that feed back into the spec's assumption text and forward into Phase 5:

**A1 refinement signal (medium):** The reality-test confirmed the verifier's structural contribution (re-running pre-filters, re-reading cited code, adding `verifier_notes` rationale) but did NOT exercise the contradiction mechanism (no findings were contradicted because both surviving findings were verified). A1's strength rests on the contradiction mechanism as much as on the verification mechanism. The spec.md Outcome elides this caveat (M1). Two paths:
- Phase 4 review-fix: edit A1 Outcome to acknowledge "contradiction mechanism not exercised; richer test (codebase with stale evidence) needed for full validation."
- Phase 5 (audit-5-3 full-codebase audit): contradiction mechanism likely to be exercised — update A1 with stronger evidence then.

**A2 refinement signal (low):** The reality-test exercised the zero-hit endpoint of the pre-filter (`barrel-files` returned 0 candidates). The pre-filter's signal-to-noise gain is maximally visible when the pre-filter narrows a large candidate set to a small subset (e.g., 91 → 3 in the project-aware language case), not at the zero-hit endpoint. The Outcome captures the workload-reduction math but not the endpoint-specific caveat (L1). Either Phase 4 review-fix Edit or Phase 5 audit-5-3 will provide stronger A2 data.

**A10 refinement signal (none):** The reality-test confirmed the per-area-per-category shape at 2-finder + 2-verifier scale. The "would scale to 5 waves × 5 agents per wave" extrapolation is reasonable but not exercised. audit-5-3 will provide the full-scale data. The A10 Confirmed is appropriate; no caveat elision (the Outcome already names the extrapolation as extrapolation).

**Emerging assumption candidate (audit-folder reuse):** audit-4-2 reused `2026-05-12-1` from audit-3-3 (Phase 2 simulated) rather than creating a fresh folder. The reuse worked cleanly — manifest re-population, Phase 2 simulation via the `step2-decision.md` gate file, and per-area handoff folder population all landed without friction. This pattern (incremental audit folder population across multiple reality-test tasks) is a reasonable v1 working pattern but is not documented in spec.md as an explicit operational mode. Worth flagging as a candidate emerging assumption for Phase 5 to confirm or codify: "Audit folders may be incrementally populated across multiple reality-test executions, with later phases simulated to validate later procedures."

**No A-row demotions to Invalidated.** None of A1, A2, A10 met the failure threshold. A10 is the row most-amenable to invalidation (large dispatch counts could surface friction); the 4-agent test did not stress this. Defer to Phase 5 (5 areas × 5 categories × 2 = 50 agents) for the genuine scale test.

---

## Recommendation: APPROVE

Phase 4 is sound. All six phase-specific dimension checks pass cleanly. The three prescribed lessons (`handoff-runtime-read`, `test-failures-never-out-of-scope`, `cross-source-schema-parity`) were applied effectively as documented in handoffs and reflected in code evidence. The reality-test execution validated three assumptions simultaneously (A1, A2, A10) with grounded evidence; the spec.md row Edits landed cleanly. The verifier-handoff schema-compliance check (no `verifier_status: contradicted` in findings list) — a novel Phase R check at this layer — confirmed the contradicted-drop discipline is structurally honoured, not just stated in prose.

Three Medium and three Low findings are recorded; none are blocking.

The Medium findings are:
- **M1**: A1 spec-row Outcome elides the contradiction-mechanism-not-exercised caveat — one-sentence Edit at review-fix time.
- **M2**: Reality-test Task-tool fallback recurrence (Phase 3 review Rec 4); the fix targets `reality-test-protocol.md`, not SKILL.md prose.
- **M3**: audit-4-2 process-reflection-generator does not name predecessor IDs; closes by adding a process-reflection field/discipline note.

The Low findings are:
- **L1**: A2 spec-row Outcome elides the small-subset endpoint refinement.
- **L2**: `subagent_type: "coding"` is project-bound by design; Phase 6 portability sweep candidate.
- **L3**: Pipeline-relative vs file-system paths for prompt citations — established pattern, defer to Phase 6 documentation.

The most consequential review observations are the five template-catalogue recommendations:

1. **Rec 1** (medium): Front-load Task-tool-availability dual-path in `reality-test-protocol.md` — two-instance recurrence confirms Phase 3 Rec 4.
2. **Rec 2** (medium): Promote Phase R to first-class optional in `prompt-markdown-only.md` — two-instance recurrence confirms Phase 3 Rec 2; audit-5-3 will be the third instance.
3. **Rec 3** (medium): Add `predecessor_reads:` discipline to process-reflection template — closes M3 gap permanently.
4. **Rec 4** (low): Add grep-anchor live-verification discipline note to `cross-source-parity-table.md` — one-line authoring discipline prevents recurring friction.
5. **Rec 5** (low): Codify the `## Reality-Test Execution Notes` section shape as a generator-result template variant — two-instance pattern; one more incoming.

These are recommendations for the next phase-design pass (Phase 5 task-creation), not remediation items for Phase 4. The Phase 4 deliverables — the SKILL.md Phase 3 and Phase 4 procedures, the reality-test artefacts (manifest + Phase 2 gate + 4 handoff files), and the three A-row updates in spec.md — are ready for the next-phase human-decision gate to consume.

- **APPROVE**: Changes are sound; the five Section 3 template recommendations (two confirmed two-instance patterns + three new from Phase 4) can be applied at Phase 5 task-creation time. M1 and L1 (spec-row Outcome caveat elisions) are minor and can be addressed either at Phase 4 review-fix time or at Phase 5's audit-5-3 (which will produce richer A1/A2 data and naturally re-update those rows).
