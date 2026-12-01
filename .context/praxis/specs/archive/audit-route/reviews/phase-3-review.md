# Code Review: audit-route — Phase 3: Route Skeleton + Recon + Baseline

## Summary

Phase 3 authored the audit route's orchestration prose end-to-end and validated assumption A5 with a live recon dry run against this codebase. Three implementation tasks landed in sequence: audit-3-1 created `.frameworks/praxis/routes/audit/SKILL.md` (394 lines: frontmatter, pin sentence, nine phase stubs, orchestrator-discipline citations, output-files tree, do-NOT list, commit guidance) and inserted the `## Audit` section into `.frameworks/praxis/routes.md`. audit-3-2 expanded the Phase 0 stub into a nine-subsection deterministic-baseline procedure with bash blocks for audit-folder creation, three validation commands, git churn, file inventory with four canonical exclusions, and manifest initialisation. audit-3-3 expanded Phase 1 (recon dispatch) and Phase 2 (three-decision human gate with cancellation path) into full procedures, then executed a live recon dry run producing `.context/praxis/audit/2026-05-12-1/` with baseline outputs, recon-plan.yaml, recon-plan.md, and manifest.yaml — confirming A5 ("recon agent can produce a usable plan from baseline + sample"). audit-3-3 required two evaluator iterations: iteration 1 surfaced two category-applicability violations in the recon plan (an uncatalogued ID and three TS-only categories assigned to PHP areas); iteration 2 corrected the recon-plan artefacts while leaving SKILL.md unchanged. The A5 row in spec.md was updated from Pending to Confirmed by the documentation step.

The Phase 3 surface is well-disciplined. Cross-source-schema-parity across the combined ~69-identifier surface (36 for audit-3-1 + 17 for audit-3-2 + 16 for audit-3-3) holds across all sampled identifiers. The pin sentence is intact at SKILL.md line 12. routes.md insertion is ordered correctly (Authoring → Execution → Audit → Maintenance → Reflection → Diagrams → Bootstrap). All five trigger phrases match between SKILL frontmatter and routes.md. The Phase R (Reality-Test Verification) evaluator phase introduced for audit-3-3 functioned as designed — it caught the two category-applicability violations the generator's self-check missed, demonstrating that the new evaluator phase is load-bearing rather than ornamental.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/praxis/routes/audit/SKILL.md` | +394 (new) | PASS |
| `.frameworks/praxis/routes.md` | +6 (new `## Audit` section) | PASS |
| `.context/praxis/specs/audit-route/spec.md` | A5 row: Pending → Confirmed | PASS |
| `.context/praxis/audit/2026-05-12-1/manifest.yaml` | +22 (new) | PASS |
| `.context/praxis/audit/2026-05-12-1/baseline/{6 files}` | +20,707 (new, deterministic outputs) | PASS |
| `.context/praxis/audit/2026-05-12-1/recon-plan.yaml` | +179 (new) | PASS |
| `.context/praxis/audit/2026-05-12-1/recon-plan.md` | +219 (new) | PASS |
| Task handoffs (audit-3-1/-3-2/-3-3) | +28 files | PASS |
| Progress sessions 9–11 | +180 lines | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | not run (review scope) | All three evaluator passes ran `npm run lint` as the prescribed task validation |
| Lint | PASS (per evaluators) | iteration 2 for audit-3-3 confirmed clean lint |
| Tests | not applicable | markdown/YAML praxis-framework content; no test surface |
| Build | not run (review scope) | audit-3-3 reality-test ran `npm run build` successfully (2.74s, both bundles); captured to `baseline/build.txt` |

## What's Good

- **Pin-sentence-anchored cross-source-schema-parity discipline held at phase scale.** All five sampled identifiers (`step: baseline`, `type: orchestrator`, `type: human`, `audit/{date}-{n}/recon-plan.yaml`, `work-next/SKILL.md:583–592`) appear in SKILL.md AND in their canonical source files. The 36+17+16 identifier surfaces did not show a single drift incident across all three generator-result handoffs. The three-layer defence (prompt directive + identifier table; predecessor-briefing + canonical-sources + cross-source-parity-table static-context files; Acceptance Reasoning per-cluster enumeration with Pass-2 independent re-greps) is operating as a cohesive system rather than three loosely-coupled checks.
- **Phase R (Reality-Test Verification) as a load-bearing evaluator phase.** The novel evaluator phase introduced for audit-3-3 was exactly the discipline anchor it was designed to be: iteration 1 caught two factual misstatements in the generator's Acceptance Reasoning (`dependency-direction` claimed valid, `boundary-contract-drift` claimed only in TS areas) that the cross-source-parity Phase Q alone would not have surfaced. The handoff explicitly says "two-pass acceptance discipline catches both procedural errors and factual misstatements" — the design intent verified in practice.
- **Reality-test outcome A5 verdict is grounded and explicit.** audit-3-3's handoff and the spec A5 row both name "Confirmed" with a specific rationale citing five area names, evidence-backed reasoning fields, and full applicability-constraint compliance. No "needs more thought" hedging; no boilerplate. The rationale also notes the "Refined boundary" — the catalogue couldn't express two real signals (dependency-direction, PHP boundary-contract-drift) which are now documented in `out_of_scope_observations` as concrete catalogue-growth recommendations.
- **handoff-runtime-read application held cleanly across the sequential SKILL.md edit chain.** audit-3-2 read audit-3-1's generator-result + live SKILL.md before editing; audit-3-3 read both predecessors' generator-results + live SKILL.md. Both edits landed on first `old_string` match — no uniqueness failures, no Edit retries. The process reflections confirm the discipline was applied rather than skipped.
- **Stub-with-forward-reference pattern held end-to-end.** audit-3-1's stub-with-`see audit-3-2`/`see audit-3-3`/`see audit-4-1`/etc. pattern survived two sequential edits intact for the unfilled phases; the filled phases (Phase 0, 1, 2) had their forward references properly removed (`rg -F 'see \`audit-3-2\`'` and `rg -F 'see \`audit-3-3\`'` both return zero hits).
- **In-scope-fix discipline (`test-failures-never-out-of-scope`) was correctly applied.** audit-3-3's baseline ran clean (no validation failures), so no in-scope fixes were needed. The cache-path observation (44 PHP view-cache files in `site/web/app/cache/`) was correctly judged as out-of-scope-for-this-task (would require modifying audit-3-2's established four-exclusion procedure) and routed instead to `out_of_scope_observations` as a recon-plan recommendation. This is the discipline working as designed: discipline is not "fix everything found"; it's "if a baseline failure surfaces, fix it in scope and don't defer".

---

## Section 1: Code Findings

Issues found in the code changes. Findings categorised by severity. All findings are equally actionable — low-severity items are not skippable.

### Critical (C)

None.

### High (H)

None. All eight Phase 3-specific dimension checks pass cleanly (see appendix); no cross-source-schema-parity violation surfaced at review-time across the sampled identifier surface.

### Medium (M)

**M1: Generator's iteration-1 Acceptance Reasoning self-check claimed false facts that Phase R caught.**

- **File**: `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/generator-result-1.md` (the iteration-1 handoff, replaced by `generator-result-2.md` after evaluator iterate)
- **Issue**: audit-3-3's iteration-1 Acceptance Reasoning made two contradicted-by-artefact claims: (1) "all 14 category IDs referenced are valid entries from `categories/index.md`" — false; `dependency-direction` was not in the 14-entry catalogue. (2) "TypeScript-only categories (`barrel-files`, `dead-code`, `premature-abstraction-and-overengineering`, `boundary-contract-drift`) appear only in TypeScript areas" — false; `boundary-contract-drift` was assigned to both PHP areas and `dead-code` to `php-pro-plugin`.
- **Detection**: Evaluator iteration 1 Phase R + Phase A Pass 2 caught both. Iteration 2 corrected the artefacts and the Acceptance Reasoning.
- **Why this is a finding rather than just a deviation note**: The two-pass acceptance design assumes Pass 1 (handoff substantiveness) and Pass 2 (independent verification) compensate for each other. The generator's self-check enumerated specific applicability constraints and then asserted compliance — which gave Pass 1 substance but contradicted artefact reality. Pass 2 caught it, so the design held; but the cost was an iteration round that targeted-corrections were sufficient to clear.
- **Remediation discussion**: This is the kind of generator-side scanning error that the cross-source-parity table's `Discipline` section is supposed to prevent. audit-3-3's process reflection suggests "add a note that verbatim-grep identifiers like `step: recon` must appear in the YAML key form" — a related but narrower issue. The broader prevention is *the generator should run the same applicability-constraint enumeration the evaluator runs at Phase R §6*, not just the cross-source identifier greps. Capture as a Section 2 lesson sharpening (suggested under `cross-source-schema-parity` weight discussion) and a Section 3 template enhancement to the audit-recon.md prompt (add an explicit "verify every category_set ID is in categories/index.md" step before output).
- **Severity rationale**: Medium because the two-pass design caught it before merge, the iteration was scope-contained (recon-plan artefacts only, no SKILL.md change), and the discipline that catches it (Phase R) is now codified in the evaluator template.

**M2: Generator-result-1 from audit-3-2 had a minor bookkeeping inaccuracy in its rg-count claim.**

- **File**: `.context/praxis/specs/audit-route/tasks/audit-3-2/handoffs/generator-result-1.md` (Acceptance Reasoning § audit-pipeline.yaml identifiers)
- **Issue**: Claimed `rg -Fc 'audit/{date}-{n}/baseline/' SKILL.md` = 3 with the breakdown "Phase 0 opening paragraph ×2, Phase 1 prose ×1". Independent re-grep returns 2 (`rg -Fc` counts matching lines, not occurrences — two occurrences on a single line count as 1 line). Logged as observation by the evaluator; not a functional defect (presence ≥1 still holds; content is correct).
- **Why captured here**: This is a recurring failure mode for cross-source-parity self-checks (rg-line-count vs occurrence-count). It's hit twice now (audit-3-2 here; audit-3-3's `step: recon` Phase Q friction described a similar issue at a different layer). Worth a one-line note in the parity-table template's Discipline section that `rg -Fc` is line-based.
- **Severity rationale**: Low-leaning Medium because the inaccuracy was caught but not corrected (the handoff still claims 3); the audit-3-3 reflection independently raised a related concern, which means the pattern is real. Worth fixing in the next audit task's parity-table template if there is one (Phase 4–5 work).

### Low (L)

**L1: work-next/SKILL.md line citations (`:101–102`, `:287–296`, `:583–592`) are documentation anchors, not live-file line targets.**

- **Files**: `.frameworks/praxis/routes/audit/SKILL.md` lines 331, 269, 333, 335
- **Issue**: audit-3-1's generator-result called out that reading `work-next/SKILL.md` at line 583 returned `git add -A && git commit...` content, not the "What You Do NOT Do" content. The "What You Do NOT Do" header was at live line 635, the key discipline sentence at 644. The cited ranges were specified in the static-context briefing and project-plan, and were transcribed verbatim into SKILL.md per the directive. The evaluator captured this as an observation, not a finding.
- **Why captured**: The citations are useful as bibliographic anchors but won't help a reader who tries to line-jump to verify. The fix is either (a) update the canonical-sources.md briefing in future Phase 4–5 tasks to use grep-content anchors instead of line ranges, or (b) accept that line-numbers drift and document the convention.
- **Severity rationale**: Low because the citations functionally work as anchors and the drift is in the source files (work-next/SKILL.md), not in audit-route's prose.

**L2: Recon-plan's `lessons-compliance` is listed in both `react-editor-core` and `project-aware` areas.**

- **Files**: `.context/praxis/audit/2026-05-12-1/recon-plan.yaml` (areas[1].category_set and areas[4].category_set)
- **Issue**: `lessons-compliance` is `applicability: project-aware` — meaning it runs once for the whole project, not per-area. The recon plan includes it in `react-editor-core` per-area set AND in the `project-aware` singleton area, which would produce two dispatches at Phase 3. audit-3-3 noted this in its iteration-1 Deviations section ("minor gap; Phase 2 human gate should remove from per-area") but did not correct it in iteration 2 because the evaluator did not flag it (the evaluator's Phase R §6 focuses on language-applicability mismatches and uncatalogued IDs; project-aware-applicability is currently outside R6's check set).
- **Severity rationale**: Low because (a) the Phase 2 human-decision gate (`step2-decision`) explicitly authorises modifications to per-area category assignments and this is exactly the kind of correction it exists for; (b) the recon-plan is a *proposal*, not the final scope; (c) the cost of catching this at Phase 2 is just a `MODIFY` decision rather than a re-dispatch. Worth a one-line note in the Phase R checklist for Phase 4–5 evaluators to look for project-aware-applicability duplications in addition to language mismatches.

**L3: Phase 6 forward reference points to `audit-5-1`, but only that single Phase 6 mention exists.**

- **File**: `.frameworks/praxis/routes/audit/SKILL.md` line 305 ("Full procedure: see `audit-5-1`.")
- **Issue**: Phase 5 and Phase 6 both forward-reference `audit-5-1`. Looking at the project plan, audit-5-1's title is "Implement Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis)" — so the dual reference is correct by design. No defect here, just noting that a casual reader might wonder why Phase 5 and Phase 6 both point at the same task.
- **Severity rationale**: Low (informational); not actionable.

### Process Observations

#### Common Friction Points

- **Cross-source-parity self-check rg-counts conflate lines with occurrences** (audit-3-2 generator-result; audit-3-3 process reflection's `step: recon` discovery). The generator's pre-publish self-check returns line-counts via `rg -Fc`; the parity table's claims are usually phrased as occurrence-counts. A one-line note in the parity-table template's Discipline section ("`rg -Fc` returns line-count, not occurrence-count; verify with `rg -F | wc -l`") would prevent this category of bookkeeping inaccuracy.
- **Task tool unavailability during reality-test forced manual recon execution** (audit-3-3 process reflection). The reality-test-protocol.md fallback path worked, but the discovery friction is noted: "the fallback is buried in the 'how to run' steps; making it explicit would reduce discovery friction." For Phase 4–5 reality-tests, surface the fallback as a first-class alternative in the protocol's opening.
- **work-next/SKILL.md line citations are stale relative to the live file** (audit-3-1 generator-result). Already captured as L1 in Section 1.

#### Effective Patterns

- **Pre-authoring batch reads of canonical sources** (audit-3-2 process reflection: "two parallel batches — predecessor handoff + ls confirmation in one message, then SKILL.md + audit-pipeline.yaml + commands.json in one read batch"). The two-batch pattern kept the runtime-read protocol compact without dependency interleaving — the predecessor must be confirmed before the live-file is read.
- **Edit `old_string` copied verbatim from Read output**, not from the briefing's prediction. audit-3-2 process reflection: "A future prompt could note that copying the stub text directly from the Read output (rather than from the briefing's prediction) is always the correct approach — the briefing's prediction was accurate here, but runtime read is still authoritative." This is the live-file-wins override clause from `handoff-runtime-read`, and the reflection demonstrates it was internalised.
- **The two-pass acceptance Pass 2 (independent re-grep) caught discrepancies the generator's own self-check missed** in both audit-3-2 (the bookkeeping count) and audit-3-3 (the category-applicability violations). The design assumption that "generator claims do not self-validate" is empirically supported by Phase 3.

#### Prompt Improvement Recommendations

1. **Add an applicability-constraint enumeration step to the audit-recon.md template** (Section 3 candidate). Currently audit-recon.md asks the recon agent to assign categories per area; it does not require the agent to verify every assigned category against `categories/index.md`'s applicability field BEFORE writing output. The Phase R §6 evaluator check is where this lands today — but moving the discipline earlier (into the generator) would prevent iteration cycles. Recommended addition to `audit-recon.md`'s output procedure: "Before writing output, for each (area, category) pair, re-read the category's `applicability` field from `categories/index.md` and verify the pair is compatible. Reject any pair that would dispatch a language-specific category against an area with no matching files."

2. **Surface Task-tool-unavailability as a first-class fallback in reality-test-protocol.md** (audit-3-3 reflection suggestion). The current text reads "the generator dispatches the recon agent itself using the Task tool" with the fallback discovered mid-process. Move the fallback to the protocol's opening paragraph as an explicit dual-path: "If the Task tool is available in the generator's execution context, dispatch the recon subagent. If not (per the reality-test-protocol.md's manual-execution fallback), execute the recon-agent prompt's logic directly in the generator, reading the same inputs and producing the same outputs."

3. **Add `rg -Fc` vs occurrence-count discipline note to cross-source-parity-table.md template** (audit-3-2 evaluator observation + audit-3-3 process reflection). One line in the Discipline section: "`rg -Fc <pattern> <file>` returns the count of MATCHING LINES, not the count of pattern occurrences. If a line contains the pattern twice, `rg -Fc` counts it once. To count occurrences, use `rg -F <pattern> <file> | wc -l` only after removing duplicates, or use the per-claim location list."

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`cross-source-schema-parity` (weight 5, fundamental)** — prescribed for audit-3-1 and audit-3-2; applied implicitly in audit-3-3.

- **audit-3-1** (36-identifier surface, 5 sources): Applied through all three layers (identifier table, static-context files, Acceptance Reasoning enumeration). All 36 identifiers verified by the evaluator's Pass 2. No drift. **Effective.**
- **audit-3-2** (17-identifier surface, 3 sources): Applied through all three layers. All 17 identifiers verified by Pass 2 with one bookkeeping count discrepancy (M2 above) — not a content defect. **Effective with minor refinement worth absorbing into the template.**
- **audit-3-3** (16-identifier surface, formally prescribed): Applied to step IDs / template paths / handoff paths / dispatch markers / decision names / manifest fields / cancellation path. All 16 verified by Pass 2 at iteration 2. **Effective at the SKILL-edit layer.** The iteration-1 failure was in a DIFFERENT discipline (category-applicability validation in the recon-plan artefact) that cross-source-schema-parity does not strictly cover — the parity check is identifier-presence-or-absence, not constraint-validity. The lesson's scope didn't quite reach there; see "Possible new lesson candidate" below.

**`handoff-runtime-read` (weight 5, fundamental)** — prescribed for audit-3-2 and audit-3-3.

- **audit-3-2** (single-predecessor case, audit-3-1's generator-result + live SKILL.md): Applied cleanly per process reflection: "All tool calls succeeded on first attempt. Edit tool succeeded on first call. The old_string was copied verbatim from the live SKILL.md read (lines 31–39 stub body). No uniqueness failure." **Effective.**
- **audit-3-3** (multi-predecessor case, audit-3-1's + audit-3-2's generator-results + live SKILL.md, with latest-predecessor rule): Applied per process reflection: "Predecessor handoff reads (audit-3-1 + audit-3-2) both matched briefing expectations exactly — stub headings, forward reference text, H3 convention all confirmed with zero drift. Edit tool calls for Phase 1 and Phase 2 stub replacement both succeeded on first attempt." The live-file-wins override was triggered for the Decision-3 ADJUST-vs-REQUEST_CHANGES drift between the briefing and the live `audit-step2-decision.md` template. **Effective; demonstrated both the latest-predecessor rule and the live-file-wins override.**

**`test-failures-never-out-of-scope` (weight 5, fundamental)** — prescribed for audit-3-3.

- audit-3-3 baseline ran clean (type-check, lint, build all green). No bug surfaced; no in-scope fix was needed. The discipline was applied PREVENTIVELY (audit-3-3's session-011: "Applied preventively. ... The cache-path observation was evaluated for whether it constitutes a bug requiring fix: determined it does not"). The cache-path observation correctly routed to `out_of_scope_observations` rather than being scoped-creeped into a fifth-exclusion fix that would have changed audit-3-2's established procedure. **Effective in its preventive form.**

### Suggested Actions

**No new lesson promotions from Phase 3 are required.** The three prescribed lessons covered the Phase 3 surface as designed; Phase 3 is execution-of-established-discipline, not a lesson-discovery phase. The audit-3-3 reflection captures a generator-side scanning weakness that is a refinement of `cross-source-schema-parity`, not a separate lesson.

**Possible candidates worth flagging (defer to Phase 4–5 to confirm recurrence):**

1. **`reality-test-as-acceptance-criterion`** — Phase 3's audit-3-3 is the first task where a live exercise of the procedure (recon dry run) is embedded into the generator's deliverable. The pattern is: the generator runs the procedure end-to-end (or as far as the task scope allows), captures observations into the handoff, and the evaluator's Phase R verifies both artefact existence and observation grounding. Phase 4 (audit-4-2, single-area finder + verifier reality-test) and Phase 5 (audit-5-3, full-codebase reality-test) both repeat the pattern by design. If the pattern proves to be the difference-maker between "designed procedure" and "live-validated procedure", promote to a weight-3 lesson after Phase 5.

2. **`four-static-context-file-pattern`** — audit-3-3 used four static-context files (predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md + reality-test-protocol.md). audit-3-1 and audit-3-2 used three (the first three). The fourth file (reality-test-protocol.md) is task-specific. If Phase 4–5 also need a fourth task-specific protocol file (e.g., `single-area-audit-protocol.md` for audit-4-2 or `full-audit-protocol.md` for audit-5-3), the pattern recurs and is worth documenting. If not, the three-file pattern remains the default and audit-3-3's fourth file is an instance-specific extension.

3. **`applicability-constraint-as-parity-discipline`** — The audit-3-3 iteration-1 failure mode (category assigned to area with incompatible `applicability` field) is a parity check that is structurally similar to cross-source-schema-parity but operates on *constraint compatibility* rather than *identifier presence*. The lesson would say: "When a catalogue entry has applicability constraints (language, project-aware, scope-globbed), every reference to the entry must verify the constraint matches the consuming context. The verification is mechanical (read the entry's frontmatter, check against the consumer's context) and should happen at output-write time, not at evaluator time." This is a refinement of cross-source-schema-parity; whether it warrants a separate lesson depends on whether the pattern recurs in Phase 4 (finder dispatch with pre-filter applicability) and Phase 5 (synthesis-vertical and synthesis-horizontal applicability). Worth flagging for review-spec re-evaluation at Phase 7.

**No weight adjustments, summary rewrites, deprecations, or merges suggested for Phase 3.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**audit-3-1** — *Author the route SKILL.md and update routes.md*. The route-shell-with-successor-stubs approach was effective. The stub-with-`see audit-3-2`/`see audit-3-3`/etc. pattern held across two sequential edits (audit-3-2 cleanly replaced its stub, audit-3-3 cleanly replaced both of its). The three-layer cross-source-schema-parity defence caught zero identifier drift in evaluator Pass 2 across 36 identifiers — the largest single-task surface in Phase 3. **Prompt effectiveness: high.** The work-next-line-number citation drift (L1) was the only minor friction; the cited ranges are bibliographic anchors that work for that purpose. The static-context briefing pattern (three files) matched the audit-2-3 precedent and was sufficient.

**audit-3-2** — *Implement Phase 0 procedure*. The command-from-commands.json verbatim discipline produced a coherent Phase 0 procedure (9 H3 subsections, all bash blocks `cd /data/projects/wp-component-editor/`-prefixed, all three validation commands, four canonical exclusions, full manifest YAML block). `handoff-runtime-read` application surfaced no line-number drift (audit-3-1 had clean output). The 17-identifier parity surface verified cleanly with one bookkeeping count discrepancy (M2) that doesn't affect content. **Prompt effectiveness: high.** The only refinement is the rg-line-count discipline note (M2 / Process Observation 3).

**audit-3-3** — *Implement Phase 1 + Phase 2 procedures; reality-test recon dry run*. The four-static-context-file pattern (with reality-test-protocol.md as the novel fourth file) provided sufficient context for the multi-deliverable task. The reality-test-as-embedded-in-generator pattern worked: the generator executed Phase 0 baseline commands, executed the recon-agent logic (via the manual fallback because Task tool was unavailable), produced the four reality-test artefacts, and named A5 verdict with grounded rationale in the handoff. **Prompt effectiveness: high in the SKILL-edit dimension; sufficient-but-improvable in the recon-plan-quality dimension.** The iteration-1 category-applicability misses were not a prompt-design failure per se (the cross-source-parity-table.md briefing focuses on identifier presence, not constraint compatibility), but they suggest the audit-recon.md template should add an explicit applicability-constraint verification step before output (Process Observation 1).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| audit-3-1 | `templates/base/standard-pipeline.yaml` | skill-implementation generator + prompt-markdown-only evaluator with Phase Po SKIP; standard documentation | None |
| audit-3-2 | `templates/base/standard-pipeline.yaml` | skill-implementation generator + prompt-markdown-only evaluator with Phase Po SKIP; standard documentation | None |
| audit-3-3 | `templates/base/standard-pipeline.yaml` | skill-implementation generator + prompt-markdown-only evaluator with Phase R (Reality-Test Verification) NEW phase + Phase Po SKIP; deviation documentation | Phase R is a new evaluator phase (not adaptation of existing); deviation.md authorises spec.md edits (A5 row update) |

### Pattern Observations

- **Customisation candidates**: Phase R (Reality-Test Verification) as a new evaluator phase appeared in audit-3-3 only. Phase 4 (audit-4-2) and Phase 5 (audit-5-3) are both planned to embed reality-tests in their generators. If those tasks also need Phase R-shaped evaluator structure, propose codifying as a `prompt-markdown-only-with-reality-test.md` evaluator variant template, or extending the base `prompt-markdown-only.md` with an optional Phase R conditional on a task-level reality_test boolean. **Defer the decision to Phase 4's audit-4-2 task design** — that's the next reality-test moment.
- **Context removal candidates**: None for Phase 3. All four static-context files in audit-3-3 (and the three each in audit-3-1 / audit-3-2) were referenced by the generator. No unused-context-file pattern surfaced.
- **Optional step candidates**: Phase Po (Portability) was SKIPPED in all three Phase 3 tasks with the documented rationale "praxis-framework content authored AT this project FOR this project's workflow; project-bound identifiers (`npm run *`, `/data/projects/wp-component-editor/`, four exclusion paths) are expected, not portability leakage." Three consecutive skips with the same rationale = strong signal that praxis-framework markdown tasks should have Phase Po default-skipped rather than default-on-with-rationale. **Recommended for Phase 4 task-creation**: have the next audit task author note Phase Po as default-skipped for praxis-framework prose, with rationale referenceable from a shared briefing file.
- **Handoff format candidates**: audit-3-3's `## Reality-Test Execution Notes` section in the generator-result handoff is a novel sub-section that worked well for capturing the reality-test outcomes (baseline command list, recon-subagent dispatch path, files produced, qualitative assessment, A5 status, in-scope-fix discipline). If Phase 4 (audit-4-2) and Phase 5 (audit-5-3) also use this section shape, codify as a generator-result template variant for reality-test-bearing tasks.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/generator/audit-recon.md`
- **Change**: Add a new step to the output-write procedure: "Before writing `recon-plan.yaml` and `recon-plan.md`, for each (area, category) pair, re-read the category's `applicability` field from `.frameworks/praxis/routes/audit/categories/index.md` (or the category's detail file). Verify the pair is compatible: `language: ts` categories only in areas with TypeScript/TSX files; `language: php` only in PHP areas; `project-aware` only in the singleton `project-aware` area, not in per-area assignments; `scope-globbed` matches the area's path glob. Reject any incompatible pair and substitute with a language-agnostic alternative, recording the substitution in `out_of_scope_observations` as a catalogue-revision suggestion."
- **Evidence**: audit-3-3 iteration 1 produced four applicability violations (`dependency-direction` uncatalogued; `boundary-contract-drift` × 2 PHP areas; `dead-code` × 1 PHP area). All four were caught by evaluator Phase R §6; iteration 2 corrected them via the substitution pattern. Embedding the same check in the generator (before output-write) would have caught them at iteration 1 and eliminated the iterate cycle.
- **Rationale**: Phase R catches the violations but at the cost of an iterate round. Moving the discipline earlier reduces iteration cost without weakening the Phase R safety net (which still operates as a backup verification).

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Change**: Promote Phase R (Reality-Test Verification) from a task-specific adaptation to a first-class optional phase in the base template, behind a conditional ("Phase R runs only when the task has reality_test: true in its manifest"). The phase content already exists in audit-3-3's evaluator prompt — codify the shape with R1–R7 sub-sections (folder structure / yaml structure / md structure / assumption observation / manifest / sensibility check / in-scope fixes).
- **Evidence**: audit-3-3 is Phase 3's reality-test task and Phase R is novel. Phase 4 (audit-4-2: single-area finder + verifier reality-test) and Phase 5 (audit-5-3: full-codebase audit reality-test) are both planned with reality-tests embedded. Three consecutive reality-test tasks across three phases warrants codification.
- **Rationale**: Codifying Phase R as an optional base-template phase saves repeated per-task-evaluator adaptation work and reduces the risk that audit-4-2 or audit-5-3 omits a Phase R section that should be present.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/generator/cross-source-parity-table.md` (and its predecessor patterns wherever the rg-line-count discipline is documented)
- **Change**: Add a one-line note in the Discipline section: "`rg -Fc <pattern> <file>` returns the count of MATCHING LINES, not the count of pattern occurrences. A line containing the pattern twice counts as 1. For occurrence counts, use the per-claim location list rather than a single count."
- **Evidence**: audit-3-2 generator-result-1 claimed `rg -Fc 'audit/{date}-{n}/baseline/' SKILL.md` = 3 with breakdown "Phase 0 opening paragraph ×2, Phase 1 prose ×1"; actual `rg -Fc` returns 2. audit-3-3 process reflection independently noted "`step: recon` returned 1 (in a prose sentence...) but `step: step2-decision` returned 0", requiring Edit retries to align prose with the YAML-key-verbatim form expected by the parity check.
- **Rationale**: Two related friction points across two tasks suggests the pattern is real. The note is one line; the prevention is permanent.

**Recommendation 4** (priority: low)
- **Template**: Audit-route specific — `audit-3-3` reality-test prompt context file `reality-test-protocol.md`
- **Change**: Move the Task-tool-unavailability fallback ("the generator manually executes the recon-agent prompt's logic") from buried in the "how to run" steps to the protocol's opening paragraph as an explicit dual-path: "If the Task tool is available, dispatch via Task. If not, execute the recon-agent prompt's logic directly in this generator's context, reading the same inputs and producing the same outputs."
- **Evidence**: audit-3-3 process reflection: "The Task tool was not available... No friction beyond the initial discovery; the fallback is well-documented. Suggestions: explicitly document the Task-tool-unavailability fallback as a first-class alternative (not just an implied case)."
- **Rationale**: Phase 4 and Phase 5 reality-test tasks will face the same uncertainty about Task-tool availability. Surfacing the fallback up-front eliminates the discovery friction.

---

## Phase 3-Specific Analyses

### Dimension 1: Route shell completeness

**Frontmatter**: `---` delimiter present at lines 1 and 8. Six required fields all present: `name: audit`, `description: ...` (multi-sentence ending with trigger phrases), `user-invocable: true`, `argument-hint: [scope-arg]`, `model: opus`, `effort: max`. **Pass.**

**Pin sentence**: Present at line 12 verbatim: "This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding." **Pass.**

**Context Loading on Startup** at line 16. **Pass.**

**Nine phase sections** (Phase 0 through Phase 8) at lines 29, 118, 198, 267, 279, 289, 297, 307, 317. **Pass.**

**Orchestrator Discipline** at line 327, with all three work-next citations present (`:101–102`, `:287–296`, `:583–592`). **Pass.**

**Output Files** at line 339 with the full audit-folder tree. **Pass.**

**What You Do NOT Do** at line 365 with five negative-constraint items (don't read handoff content; don't modify source; don't run agents inline; don't author overview from raw findings; don't skip synthesis-review gate). **Pass.**

**Committing After Completion** at line 377 (optional per template; present here). **Pass.**

**Communication Style** at line 392 with reference to `.frameworks/praxis/references/communication-style.md`. **Pass.**

**H2 ordering**: Context Loading → Phase 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → Orchestrator Discipline → Output Files → What You Do NOT Do → Committing After Completion → Communication Style. Correct order. **Pass.**

No findings.

### Dimension 2: routes.md insertion correctness

**Section order in routes.md**: `## Authoring` (7) → `## Execution` (17) → `## Audit` (27) → `## Maintenance` (33) → `## Reflection` (45) → `## Diagrams` (53) → `## Bootstrap` (61). Audit is between Execution and Maintenance as required. **Pass.**

**Trigger-phrase parity**:

| Phrase | SKILL.md | routes.md |
|--------|----------|-----------|
| `run an audit` | 1 | 1 |
| `audit the codebase` | 1 | 1 |
| `audit \`src/\`` | 1 | 1 |
| `deep audit` | 1 | 2 |
| `code audit` | 1 | 1 |

All five phrases ≥1 in both files. The `deep audit` count of 2 in routes.md reflects the section preamble's "deep audit of the codebase" phrasing plus the trigger-phrases list — not a duplication defect. **Pass.**

No findings.

### Dimension 3: Phase 0 procedure correctness

**Command parity with commands.json**:

| Command | SKILL.md | commands.json |
|---------|----------|---------------|
| `npm run type-check` | 2 | 1 |
| `npm run lint` | 2 | 3 |
| `npm run build` | 4 | 4 |

All three commands present in both files. **Pass.**

**Exclusion-path correctness**: All four paths (`node_modules`, `vendor`, `dist`, `site/web/wp`) present in the `find` bash block and the prose explanation. **Pass.**

**Manifest field parity**: All seven top-level keys (`audit_id`, `created`, `scope`, `status`, `phases`, `agents_dispatched`, `gates`) present in SKILL.md's manifest YAML block and accompanying prose. **Pass.**

**audit-pipeline.yaml identifiers**: `step: baseline` (1), `type: orchestrator` (1), `audit/{date}-{n}/baseline/` (≥2). All present. **Pass.**

No findings beyond the bookkeeping discrepancy noted as M2 in Section 1 (rg-line-count vs occurrence-count claim for `audit/{date}-{n}/baseline/`; the count is wrong but presence is correct).

### Dimension 4: Phase 1 + Phase 2 procedure correctness

**Template paths**:
- `generator/audit-recon.md` — 2 hits (Phase 1 opening + dispatch sub-section). **Pass.**
- `review/audit-step2-decision.md` — 2 hits (Phase 2 opening + main-thread dispatch sub-section). **Pass.**

**Step IDs**:
- `step: recon` — 2 hits. **Pass.**
- `step: step2-decision` — 1 hit. **Pass.**

**Handoff paths**:
- `audit/{date}-{n}/recon-plan.yaml` — 7 hits. **Pass.**
- `audit/{date}-{n}/recon-plan.md` — 3 hits. **Pass.**
- `audit/{date}-{n}/gates/step2-decision.md` — 4 hits. **Pass.**

**Dispatch markers**:
- `type: human` — 3 hits (Phase 2 opening, Phase 2 main-thread dispatch, Phase 7 opening). **Pass.**

**Three decision names** (Phase 2 lines 212, 214, 216):
- **Decision 1: Areas** — present with `APPROVE` / `MODIFY` / `CANCEL` options.
- **Decision 2: Categories per Area** — present with `APPROVE` / `MODIFY` / `CANCEL` options.
- **Decision 3: Effort Estimates** — present with `APPROVE` / `ADJUST` / `CANCEL` options.

All three sequential decisions are named verbatim in the Three Sequential Decisions sub-section. The Decision 3 option `ADJUST` matches the live `audit-step2-decision.md` template (the static-briefing parity table had `REQUEST_CHANGES`, which audit-3-3 corrected per live-file-wins). **Pass.**

**Cancellation path**: Phase 2 § Cancellation path (line 254) explicitly names: (1) update `manifest.status` to `aborted`; (2) record timestamp; (3) write partial decision to `audit/{date}-{n}/gates/step2-decision.md`; (4) stop with "Cancellation is a documented endpoint, not an error." `rg -in 'aborted'` confirms 1 hit. **Pass.**

No findings.

### Dimension 5: Cross-source-schema-parity across 60+ identifier surface

Sampled identifiers (3 per task; 9 total):

**audit-3-1 sample**:
- Step ID `synthesis-review` — 6 hits in SKILL.md, confirmed canonical in `audit-pipeline.yaml`. **Pass.**
- Template path `generator/audit-overview.md` — 1 hit in SKILL.md, confirmed exists at `.context/praxis/templates/generator/audit-overview.md`. **Pass.**
- work-next citation `:583–592` — 1 hit in SKILL.md, confirmed pattern in canonical-sources briefing. **Pass.**

**audit-3-2 sample**:
- Command `npm run build` — 4 hits in SKILL.md, 4 hits in commands.json. **Pass.**
- Exclusion `site/web/wp` — 2 hits in SKILL.md (bash block + prose). **Pass.**
- Manifest field `agents_dispatched` — 4 hits in SKILL.md. **Pass.**

**audit-3-3 sample**:
- Step ID `step: step2-decision` — 1 hit in SKILL.md, confirmed canonical in `audit-pipeline.yaml`. **Pass.**
- Decision name `Decision 3: Effort Estimates` — present at SKILL.md line 216, matches `audit-step2-decision.md`'s ADJUST option. **Pass.**
- Cancellation marker `aborted` — 1 hit at Phase 2 cancellation path. **Pass.**

All 9 sampled identifiers verify cleanly. The pin sentence at SKILL.md line 12 anchors the surface against `audit-pipeline.yaml`. **No findings.**

The audit-3-3 iteration-1 failures (Recommendation 1) operated on a different parity axis (category-applicability constraint compatibility) than identifier-presence cross-source-schema-parity. The lesson's prescribed scope did not strictly cover that axis; see Section 2 candidates.

### Dimension 6: handoff-runtime-read application audit

**audit-3-2's process-reflection-generator.md**: Names the runtime-read protocol explicitly — "Runtime-read protocol (9 steps) executed in two parallel batches — predecessor handoff + ls confirmation in one message, then SKILL.md + audit-pipeline.yaml + commands.json in one read batch. All reads returned correct content on first attempt." Edit landed on first call; `old_string` was copied verbatim from the live read. **Discipline applied and reflection is explicit.**

**audit-3-3's process-reflection-generator.md**: Names the runtime-read protocol explicitly — "Predecessor handoff reads (audit-3-1 + audit-3-2) both matched briefing expectations exactly — stub headings, forward reference text, H3 convention all confirmed with zero drift. Edit tool calls for Phase 1 and Phase 2 stub replacement both succeeded on first attempt — old_string matched byte-for-byte after reading the live file immediately before editing." The latest-predecessor rule was applied (audit-3-2's H3 sub-heading conventions inside Phase 0 mirrored in Phase 1 + Phase 2). Live-file-wins override was triggered for the Decision-3 ADJUST-vs-REQUEST_CHANGES drift. **Discipline applied and reflection is explicit; multi-predecessor case handled correctly.**

No process findings. Both Edit operations landed without uniqueness failures, confirming the runtime reads were not skipped or insufficient.

### Dimension 7: Reality-test outcome assessment

**A5 verdict explicit and grounded**: audit-3-3's generator-result-2 names A5 as **Confirmed** with rationale citing five specific area names (react-editor-fields, react-editor-core, php-free-plugin, php-pro-plugin, project-aware), evidence-backed reasoning, and full applicability-constraint compliance after iteration-2 corrections. The rationale also notes the "Refined boundary" — the catalogue couldn't express dependency-direction and PHP-boundary-contract concerns. **Pass.**

**Reality-test artefacts on disk** (verified):
- `.context/praxis/audit/2026-05-12-1/` exists.
- `recon-plan.yaml` (179 lines), `recon-plan.md` (219 lines), `manifest.yaml` (22 lines) all exist.
- `baseline/` contains all six expected files: `type-check.txt`, `lint.txt`, `build.txt`, `git-log-recent.txt` (402 lines), `git-stat-recent.txt` (19,729 lines), `file-inventory.txt` (521 files).
- Empty subdirectories `areas/`, `gates/`, `syntheses/` are created per the audit-folder-creation procedure (correct — they're populated at later phases).

**Manifest status**: `status: in_progress` (correct — dry run stopped after Phase 1). `phases` array shows phase 0 and phase 1 both `complete` with timestamps. `agents_dispatched` has a single `role: recon` entry with `status: complete`. `gates: []` (correct — Phase 2 is the next phase, not yet run). `scope.areas: []` (correct — populated at Phase 2 step2-decision gate). **Pass.**

**In-scope fixes**: audit-3-3's reality-test surfaced zero baseline failures (type-check, lint, build all green). The cache-path observation (44 PHP view-cache files outside the four canonical exclusions) was correctly judged out-of-scope-for-this-task and routed to `out_of_scope_observations` as a future catalogue-procedure recommendation, NOT scoped into a fifth-exclusion fix. The two evaluator iteration-1 findings (uncatalogued category ID + language-mismatch violations) were corrected in iteration 2; they are recorded in the task's `deviations` array with `pre_approved: false`, `budget_counted: false` (correctly classified as evaluator-discoverable scanning errors, not generator procedural failures). **Pass.**

**A5 row in spec.md**: Line 60 confirms the row is updated:
- Current Status: `Confirmed` (was `Pending`)
- Validated When: `After Phase 3 reality-test (audit-3-3)`
- Validation Method: `Recon executed against baseline + source sample produced a sensible five-area split with category coverage aligned to catalogue constraints; all applicability constraints now satisfied.`
- Outcome: `Recon proposed five sensibly-scoped areas (react-editor-fields, react-editor-core, php-free-plugin, php-pro-plugin, project-aware) with evidence-backed reasoning; category coverage matched the 14-entry catalogue with all language and applicability constraints respected.`

**No L4 finding (documentation Edit slip) — the A5 row was correctly updated by the documentation step.**

No critical findings. The iteration-1 violations are captured as M1 in Section 1 (a discipline-refinement signal rather than a deviation worth blocking), and the recon-plan's per-area `lessons-compliance` duplication is captured as L2 (Phase 2 human-decision gate is designed to correct it).

---

## Recommendation: APPROVE

Phase 3 is sound. All seven phase-specific dimension checks pass cleanly. The three prescribed lessons (`cross-source-schema-parity`, `handoff-runtime-read`, `test-failures-never-out-of-scope`) were applied effectively as documented in handoffs and reflected in code evidence. The reality-test execution validated A5 with explicit grounding; the spec.md A5 row is updated. The novel Phase R (Reality-Test Verification) evaluator phase functioned as designed, catching two factual misstatements in the generator's Acceptance Reasoning that the cross-source-parity Phase Q alone would not have surfaced — confirming the two-pass acceptance design's value at phase scale.

Three Medium and three Low findings are recorded; none are blocking. The Medium findings (M1: generator-side applicability-check gap; M2: rg-line-count bookkeeping) are discipline refinements rather than defects, both correctable via the Section 3 template-catalogue recommendations (which would land naturally in Phase 4 task design). The Low findings (L1: work-next line citations as bibliographic anchors; L2: project-aware applicability duplication; L3: shared forward-reference; all informational) do not block phase advancement.

The most consequential review observations are the three template-catalogue recommendations:
1. Add applicability-constraint enumeration to `audit-recon.md` (medium priority; would have prevented audit-3-3's iteration-1 failure).
2. Promote Phase R to a first-class optional evaluator phase in `prompt-markdown-only.md` (medium priority; codifies a pattern that will recur in Phase 4 and Phase 5 reality-tests).
3. Add `rg -Fc` vs occurrence-count discipline note to `cross-source-parity-table.md` (low priority; one-line fix; recurs across tasks).

These are recommendations for the next phase-design pass, not remediation items for Phase 3. Phase 3 deliverables — the SKILL.md route shell with Phase 0 and Phase 1 + Phase 2 procedures, the routes.md `## Audit` section, the reality-test artefacts, and the A5 verdict — are ready for the next-phase human-decision gate to consume.

- **APPROVE**: Changes are sound; the three Section 3 template recommendations can be applied at Phase 4 task-creation time.
