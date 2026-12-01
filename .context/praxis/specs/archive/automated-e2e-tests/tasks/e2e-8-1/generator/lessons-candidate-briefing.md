# Lessons-Candidate Briefing — Phase 8 (e2e-8-1)

This briefing is the orchestrator-supplied predecessor input for e2e-8-1. It condenses 25+ task handoffs across Phases 1–7.6 of `automated-e2e-tests` into a candidate menu with phase evidence. **Do NOT re-read the underlying handoffs to re-derive this briefing — the orchestrator already paid that context cost.** Read individual handoffs only to verify a specific quote or fill a gap the briefing flagged as needing direct citation.

The briefing has seven sections:

1. Existing-lesson catalogue summary — what is already codified
2. Candidate new lessons (the menu) — what may warrant authoring
3. Optional route-reference-doc candidates — defer recommendation
4. Diagram-update signal — defer recommendation
5. Phase 7.6 review-fix carry-forwards — three items the orchestrator surfaced
6. Assumption Validation Log carry-forwards — A2, A8, A10 status
7. File-path surface — where you read from and write to

---

## 1. Existing-Lesson Catalogue Summary

The lessons index currently holds **47 codified lessons** at `.context/praxis/lessons/index.yaml` (`total_lessons: 47`). Phase 7.6 review-fix added three new lessons specific to automated-e2e-tests execution:

- `audit-procedure-as-template-deliverable` (weight 4, process)
- `chain-as-codepath-pair-not-single-coverage` (weight 4, testing)
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5, testing)

Load-bearing operational lessons already captured (informed by automated-e2e-tests work) include:

- `data-layer-context-flow` (weight 5, architecture) — the spec's headline lesson
- `acceptance-criteria` (weight 4, process)
- `test-failures-never-out-of-scope` (weight 5, process)
- `playwright-spec-multi-layer-assertion-shape` (weight 4, testing)
- `cross-source-schema-parity` (weight 5, process)
- `out-of-scope-validation` (weight 5, process)
- `handoff-runtime-read` (weight 4, process)
- `playwright-globalsetup-failure-skips-globalteardown` (weight 4, testing)
- `docker-runner-env-var-propagation-is-three-layers` (weight 3, platform)
- `host-vs-container-path-discipline` (weight 2, platform)
- `fixture-isolation-for-round-trip-tests` (weight 5, testing)
- `wp-apifetch-parse-false-rejects` (weight 2, platform)
- `browser-crash-fallback-via-analysis` (weight 4, testing)
- `subprocess-injection-via-args-array` (weight 2, architecture)
- `committed-binary-fixture-redaction-discipline` (weight 1, testing)
- `agent-git-discipline` (weight 3, platform)
- `premium-suite-default-test` (weight 2, process)
- `two-layer-data-loss-fix` (weight 4, architecture)

Audit the index before authoring to confirm any candidate below is genuinely net-new and not a re-statement of an existing lesson under a different name. The cross-source-schema-parity discipline applies — if a candidate is too close to an existing lesson, fold it in (extend the existing detail file's "When it applies" section) rather than authoring a duplicate.

---

## 2. Candidate New Lessons (Menu — Author 5–8)

The orchestrator favours authoring **candidates 1, 2, 3, 5, 8** (genuinely new patterns). Candidates 4, 6, 7 are case-by-case based on whether the existing lesson really covers them — read the existing lesson detail file before deciding to author or fold-in.

### Candidate 1: Static-Context Briefing Inaccuracy as Iter-1 Signal

- **Proposed id**: `static-context-briefing-inaccuracy-as-iter-1-signal`
- **Proposed category**: process
- **Proposed weight**: 3 (repeated three times in Phase 7.5; manageable cost)
- **Proposed summary**: Multi-task phases authoring against shared production APIs should treat iter-1 → iter-2 cycles for static-context briefing correction as low-cost iterations, not generator defects. Briefings authored from canonical-pattern presumption (e.g., wp/v2 REST routes, default Acorn factory binding, REST meta with show_in_rest defaults) routinely diverge from per-codebase reality; the evaluator surfacing the discrepancy empirically and the iter-N+1 generator adapting is the correct shape, not a regression.
- **Phase evidence**:
  - Phase 7.5 e2e-7.5-2 iter-1 → iter-2: Acorn factory vs container rebind (handoff: `tasks/e2e-7.5-2/handoffs/generator-result-2.md` Deviations section)
  - Phase 7.5 e2e-7.5-3 iter-1 → iter-2: custom-table `/wce/v1/global-sections/{unique_id}` REST routes vs presumed `wp/v2/wce_global` (handoff: `tasks/e2e-7.5-3/handoffs/generator-result-1.md` Deviations + `task-creation-result.md` rationale)
  - Phase 7.5 e2e-7.5-4 three iter-1 deviations: REST meta drop (`show_in_rest=false`), JSON envelope shape (`content` not `sections`), form-submit mechanism (`form#post.evaluate(submit)` not `#publish.click()`) (handoff: `tasks/e2e-7.5-4/handoffs/generator-result-1.md` Deviations)
- **Why not in index**: Existing `cross-source-schema-parity` (weight 5) covers parity *auditing* between N source files; this candidate is narrower and specific to the cost-vs-defect framing of static-context briefing iterations within multi-task phases.

### Candidate 2: Regression-Audit Fixture-Reachability Pre-Flight

- **Proposed id**: `regression-audit-fixture-reachability-preflight`
- **Proposed category**: testing
- **Proposed weight**: 4 (load-bearing for audit integrity; cost of missing is wasted ~18s suite cycles + a MISSED verdict that masks the real gap)
- **Proposed summary**: Before dispatching against a regressed tree in a deliberate-regression audit, verify via static code inspection (grep + source-code trace from the data source through to the regressed condition) that the regressed code path is reachable under the current fixture configuration. A two-line preflight surfacing unreachable branches prevents spending dispatch cycles only to discover structural chain-coverage gaps post-verdict.
- **Phase evidence**:
  - Phase 7.5 e2e-7.5-6 audit re-run identified C3 (Chain 4.3's fixture provides resolvable section handles; regressed `else` branch in `reconcileFields` was structurally unreachable). Handoff: `tasks/e2e-7.5-6/handoffs/generator-result-1.md` Deviations + `tests/e2e/shared/regression-test-evidence-rerun.md`
  - Phase 7.6 e2e-7.6-3 audit (third attempt) STILL produced MISSED, with new C5 finding: PHP `ConfigLoader::resolveHandles()` resolves all section-handle strings to inline objects before emitting the data-config JSON to the browser, making the else branch architecturally unreachable from the browser regardless of fixture configuration. Handoff: `tasks/e2e-7.6-3/handoffs/generator-result-1.md` + `tests/e2e/shared/regression-test-evidence-rerun-2.md`
- **Why not in index**: Existing `chain-as-codepath-pair-not-single-coverage` (weight 4) names "end-to-end reachability validation" as part of the chain-authoring contract but does not codify the pre-dispatch audit preflight as a separate discipline. The audit-preflight is operationally distinct — it runs before regression introduction, not chain authoring.

### Candidate 3: JS Bundle Pre-Built Artifact Lifecycle for E2E Audits

- **Proposed id**: `js-bundle-prebuilt-artifact-lifecycle-for-e2e-audits`
- **Proposed category**: testing
- **Proposed weight**: 4 (codified at template level via `bundle-rebuild-precondition-for-typescript-regressions`; this candidate is the narrower lifecycle cousin — confirm it doesn't duplicate before authoring)
- **Proposed summary**: The WordPress plugin's browser surface executes the compiled JS bundle in `site/web/app/plugins/*/dist/assets/`, NOT TypeScript source. The bundle is a pre-built untracked artifact that persists across test runs unless explicitly rebuilt; no Playwright lifecycle step (globalSetup, fixtures, beforeAll) rebuilds it. For TypeScript-layer regression audits, the surgical Edit to source is semantically inert in the browser unless `npm run build:free && npm run build:premium` runs after the Edit and before the dispatch.
- **Phase evidence**:
  - Phase 7.5 e2e-7.5-6 review identified C4 (bundle is pre-built; no test-lifecycle step rebuilds it; surgical TypeScript Edit never reached the bundle). Handoff: `tasks/e2e-7.5-review/handoffs/review-result-1.md`
  - Phase 7.6 e2e-7.6-1 codified the fix at template level via `bundle-rebuild-precondition-for-typescript-regressions` (already in index). Handoff: `tasks/e2e-7.6-1/handoffs/generator-result-1.md`
- **Why not in index**: The existing `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) is about *audit procedure*; this candidate is about the *lifecycle artifact pattern* (the bundle as a persistent untracked file with no rebuild-on-test-run hook). They overlap substantially. **Read `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md` before authoring.** If it already covers the lifecycle framing, fold the candidate in by extending its "When it applies" or "Origin story" sections rather than authoring a duplicate.

### Candidate 4: Regression-Net Layer 2 Surfaces Real Production Bugs (CASE-BY-CASE)

- **Proposed id**: `regression-net-layer-2-surfaces-real-production-bugs`
- **Proposed category**: testing
- **Proposed weight**: 4 (operational pattern proven twice in Phase 7.5)
- **Proposed summary**: The regression-net's Layer 2 readback (asserting on-disk artefacts, REST GET, database state) routinely surfaces real production-code bugs that Layer 1 (UI assertions) misses. When a Layer 2 assertion reveals a defect in production code, fix the defect in scope (rather than skipping the assertion) — the test's failure IS the signal; preserving the assertion preserves the regression-net's ability to catch future regressions of the same class.
- **Phase evidence**:
  - Phase 7.5 e2e-7.5-3 (Layer 2b PATCH re-save surfaced `GlobalSectionsRepository::update()` no-op classification bug; fix applied in scope per `out-of-scope-validation` + e2e-6-1 precedent). Handoff: `tasks/e2e-7.5-3/handoffs/generator-result-1.md` Deviations
  - Phase 7.5 e2e-7.5-5 (DOM warning audit surfaced premium `AssetLoader` missing screen gate; fix applied in scope). Handoff: `tasks/e2e-7.5-5/handoffs/generator-result-1.md` Deviations
- **Why not in index (case-by-case)**: Existing `out-of-scope-validation` (weight 5) covers the discipline "fix all issues you encounter, not just ones from current task". Read its detail file. If it covers the Layer-2-as-real-bug-discovery framing, fold this candidate in by extending its "When it applies" section. Otherwise author as a narrower testing-category cousin.

### Candidate 5: Kitchen-Sink Chain-Coverage Gap as Honest Audit Verdict

- **Proposed id**: `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict`
- **Proposed category**: testing
- **Proposed weight**: 4 (operational pattern; load-bearing for audit integrity)
- **Proposed summary**: For multi-chain kitchen-sink scenarios, when a deliberate-regression audit produces a MISSED verdict due to a chain-coverage gap (a regressed code path is not exercised by any active chain), the audit deliverable's Findings section must name the gap as a Critical finding and root-cause it to the fixture configuration, chain logic, or upstream architectural pre-emption — not dismiss the verdict as a false negative. Fabricating a CAUGHT chain to "rescue" the audit is the failure mode this lesson defends against. The MISSED verdict IS the signal; the audit is working as designed when it surfaces a structural gap honestly.
- **Phase evidence**:
  - Phase 7 e2e-7-2 audit produced first MISSED with C1 (Chain 5 globals skipped) and C2 (Chain 4.2 Layer 3 mu-plugin singleton bug). Handoff: `tasks/e2e-7-2/handoffs/generator-result-1.md` Deviations
  - Phase 7.5 e2e-7.5-6 audit produced second MISSED with C3 (Chain 4.3 fixture-reachability gap) and C4 (bundle not rebuilt). Handoff: `tasks/e2e-7.5-6/handoffs/generator-result-1.md` Deviations
  - Phase 7.6 e2e-7.6-3 audit produced third MISSED with C5 (PHP pre-resolution architectural pre-emption). Handoff: `tasks/e2e-7.6-3/handoffs/generator-result-1.md` Deviations + `tests/e2e/shared/regression-test-evidence-rerun-2.md`
- **Why not in index**: Adjacent to existing `acceptance-criteria` (weight 4, "task acceptance criteria must verify stated goals — otherwise tasks 'pass' while underlying problems remain unresolved") and `audit-procedure-as-template-deliverable` (weight 4, "the eight-section structure is the discipline"). Neither captures the specific kitchen-sink multi-chain MISSED-as-honest-signal framing. Verify by reading both detail files.

### Candidate 6: Docker Container Name Hardcoding Coupling (CASE-BY-CASE)

- **Proposed id**: `docker-exec-container-name-hardcoding-coupling`
- **Proposed category**: platform
- **Proposed weight**: 2 (operational pattern; local; recoverable)
- **Proposed summary**: When tests execute WP-CLI operations via `docker exec ... wp ...`, the container name (e.g., `wce_free_php_cli`, `wce_premium_php_cli`) is hardcoded in the test source. Any future Docker environment refactoring (multi-tenant setup, container-name change) will silently break the tests with confusing "container not found" errors. Extract container names to a shared config module or env var.
- **Phase evidence**: Phase 7.5 e2e-7.5-4 Chain 4.3 uses `execFileSync('docker', ['exec', ..., 'wce_{env}_php_cli'])` with hardcoded container names. Phase 7.5 review M4 finding flags this. Handoff: `tasks/e2e-7.5-4/handoffs/generator-result-1.md` + `tasks/e2e-7.5-review/handoffs/review-result-1.md`
- **Why not in index (case-by-case)**: Adjacent to existing `host-vs-container-path-discipline` (weight 2, "paths crossing Docker boundary"). This candidate is about container *identity* not path resolution. Read the existing lesson; if it does not cover container-naming coupling, author. If it does, fold in.

### Candidate 7: Page Object Model Inline-vs-Extraction Heuristic (CASE-BY-CASE)

- **Proposed id**: `e2e-page-object-model-extraction-threshold`
- **Proposed category**: testing
- **Proposed weight**: 2 (heuristic, not law)
- **Proposed summary**: Page Object Model (POM) logic in kitchen-sink chains should remain inline until duplication reaches 3+ chains; premature extraction creates phantom abstractions that diverge from their call sites. The inline POM discipline keeps each chain self-contained and readable; extract only when concrete duplication emerges across multiple chains, not when "this might recur" pattern-matching fires.
- **Phase evidence**: Phase 7 e2e-7-1 documentation explicitly chose inline POM with rationale ("Phase 6 precedent is inline; each chain self-contained; premature-abstraction discipline recommends inline at current scale"). Handoff: `tasks/e2e-7-1/handoffs/generator-result-1.md` Deviations. Phases 7.5 and 7.6 added chains (4.3, 4.4, 5.1) without extracting; no extraction recommended.
- **Why not in index (case-by-case)**: Adjacent to existing `premature-abstraction` (weight 2, "don't create utility files with helper functions 'just in case' — inline one-liners, extract only when 3+ concrete usages exist"). Read the existing lesson; if it covers the E2E POM application, fold in. Otherwise author as a testing-category narrower application.

### Candidate 8: Discovery-First Scope Expansion vs Phase-Boundary Deferral

- **Proposed id**: `discovery-first-scope-expansion-vs-phase-boundary-deferral`
- **Proposed category**: process
- **Proposed weight**: 3 (operational pattern across Phases 6–7.5; recurring)
- **Proposed summary**: When a task discovers prerequisite infrastructure gaps during implementation (Docker permalink configuration, theme activation, mu-plugin singleton correction, real production bugs), the task's documentation should record the fix as a Deviation (with rationale) rather than deferring to a successor phase. The alternative — deferring all discoveries to "Phase N+1 follow-up" — creates phantom task boundaries, defers signal, and fragments the audit trail. Deviation-first discipline keeps scope clear and preserves the cost-of-discovery → cost-of-fix coupling.
- **Phase evidence**:
  - Phase 6 e2e-6-1 iter-3 → iter-8 sequence: WP-CLI permalink fix, env-var propagation fix, AdminPages.php null-safety fix, dev-site WP_DEBUG_DISPLAY config, all recorded as Deviations not deferred. Handoff: `tasks/e2e-6-1/handoffs/generator-result-1.md` Deviations array (8 entries)
  - Phase 7.5 e2e-7.5-1 (Sage activation, recorded inline not deferred to Phase 8). Handoff: `tasks/e2e-7.5-1/handoffs/generator-result-1.md`
  - Phase 7.5 e2e-7.5-3 production-bug fix (`GlobalSectionsRepository::update()`); Phase 7.5 e2e-7.5-5 production-bug fix (`AssetLoader` screen gate). Handoffs as cited above.
- **Why not in index**: Existing `out-of-scope-validation` (weight 5) covers "out-of-scope blockers FAIL the test". This candidate is the inverse — the discipline of *expanding* scope when a discovery-first situation arises during implementation. Distinct enough to warrant separate codification. Confirm by reading `out-of-scope-validation.md`.

---

## 3. Optional Route-Reference-Doc Candidates (DEFER ALL THREE)

The orchestrator decision is **defer all three** with rationale documented in your handoff. Do NOT author these unless you find an evidence-based reason to override.

- **`.frameworks/praxis/routes/run-e2e/report-shape.md`** — Defer. SKILL.md's "Triage Summariser Report Shape" section is well-integrated and concise (~24 lines). No handoff or review surfaced extraction pressure.
- **`.frameworks/praxis/routes/run-e2e/cleanup-contract.md`** — Defer. SKILL.md's Cleanup Contract section is well-structured. No review flagged it as too-buried-to-find. Extract only if Phase 9 cross-route cleanup-parity audit needs it.
- **`.frameworks/praxis/routes/run-e2e/docker-preflight.md`** — Defer. The friction surfaced in Phase 7.5 review (Docker site state opacity) is on the *generator-prompt* side, not the run-e2e route documentation side. The fix lives in spec-suite generator prompts, not in the route's reference docs.

In your handoff Files-Changed section, explicitly list the three candidates as "considered, deferred, rationale: [defer-rationale]". This makes the defer decision auditable for Phase 9 review.

---

## 4. Diagram-Update Signal (NO UPDATE WARRANTED)

`tasks/index.yaml` declares `diagrams: [architecture/overall-architecture.md]` for e2e-8-1. The orchestrator decision based on the briefing is **no diagram update warranted**:

- `architecture/overall-architecture.md` — five-layer testing-ecology row mentioned in spec.md as a possible Phase 8 update. No handoff across Phases 1–7.6 surfaced a request to update the diagram. Phase 7.5 and Phase 7.6 reviews do not mention the diagram. The diagram presumably exists and is stable; the e2e infrastructure is parallel to runtime behaviour, not embedded in it.
- `architecture/validation-flow.md` — possible run-e2e entry-point update. e2e-4-1 and e2e-5-2 already updated this diagram per their `diagrams` arrays.

Document the no-op decision per `documentation/standard.md` Step 4 (Diagram Evaluation). If you decide the diagram DOES warrant a five-layer-row update, include it in scope and document.

---

## 5. Phase 7.6 Review-Fix Carry-Forwards (THREE ITEMS)

Per `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` "Phase 8 Task References" section (lines 153–163), the Phase 7.6 review-fix explicitly listed three carry-forwards for Phase 8:

1. **Verify or retire pa-8.5-2 as a regression candidate** (carry-forward of C1 / A10). Phase 7.6 e2e-7.6-3 audit produced its third MISSED verdict with C5 (architectural pre-emption: PHP `ConfigLoader::resolveHandles()` resolves section handles before browser). The pa-8.5-2 TypeScript safety-net layer may be unreachable in production as well as in tests, meaning the regression candidate may itself be invalid as a regression-net target. Phase 8 should document this in a new lesson (Candidate 5 covers the framing), defer architectural verification to Phase 9, OR retire the candidate with explicit rationale.

2. **A2 + A8 carry-forward audit** (M3 — recurring across reviews). Phase 8 should explicitly audit whether A2 (pwtrace sufficiency) or A8 (scope-change-vs-regression heuristic) was exercised during Phases 7.5 or 7.6, and either validate (Confirmed) or carry forward to Phase 9 with explicit rationale (Pending). Briefing's read of A2 / A8: A2 was NOT exercised because the kitchen-sink and audits all produced no failure traces (kitchen-sink green; audits MISSED but the catch-verdict was deterministic, not trace-driven). A8 was exercised loosely via deviation classifications but no explicit heuristic application was recorded. Default recommendation: carry both forward to Phase 9 with rationale.

3. **Review-driven phase carve-out pattern (M4)** — could become a fourth lesson candidate at Phase 8 time if more carve-outs occur. Phases 7.5 and 7.6 were both review-driven carve-outs from Phase 8's original scope. The pattern itself (review surfaces a gap → review-fix scaffolds a phase carve-out → carve-out closes the gap → next review either approves or surfaces another gap) is a process pattern. If you decide to author this as a lesson, propose id `review-driven-phase-carve-out-pattern` (process category, weight 2, summary: "When a phase review surfaces a gap that cannot be remediated within the review-fix scope, scaffold a numbered carve-out phase (e.g., 7.5, 7.6) rather than expanding the original phase scope"). Optional — only author if you decide it warrants its own entry.

---

## 6. Assumption Validation Log Carry-Forwards (A2, A8, A10)

Read `spec.md` lines 61–88 for the current Assumption Validation Log table. Current state:

- **A2** (pwtrace sufficiency): "Pending — carry forward to Phase 9". Last update at Phase 7-review.
- **A8** (scope-change-vs-regression heuristic): "Pending — carry forward to Phase 9". Last update at Phase 7-review.
- **A10** (deliberate-regression catch): "Invalidated". Last update at Phase 7.6 (e2e-7.6-3 third MISSED with C5).

Per `documentation/standard.md` Step 3a (Assumption Validation Log Audit), this task's documentation step is responsible for verifying the audit was applied. The generator's Acceptance Reasoning section MUST include a per-assumption decision:

- A2: change to Confirmed / Pending-carry-forward / Invalidated, with Validated When + Validation Method + Outcome populated
- A8: same discipline as A2
- A10: reconcile against Phase 7.6 e2e-7.6-3 verdict (already MISSED with C5 root cause; the question is whether to revise from "Invalidated" to "Invalidated-deferred-to-Phase-9-architectural-review" with explicit rationale, or leave as-is with carry-forward note)

**Default recommendations** (override with rationale if the actual handoff evidence pushes back):
- A2 → Pending-carry-forward (briefing finding: not exercised in 7.5 / 7.6)
- A8 → Pending-carry-forward (briefing finding: exercised loosely, no explicit heuristic application)
- A10 → no change to status; add a row-update entry naming the C5 architectural finding and carrying forward to Phase 9

---

## 7. File-Path Surface (Where You Read From and Write To)

**Read** (do not modify):
- `.context/praxis/lessons/index.yaml` — current shape, 47 lessons, lines 1–293
- `.context/praxis/lessons/{any}.md` — read 3–5 existing lesson detail files to internalise the six-section pattern (suggested: `data-layer-context-flow.md`, `cross-source-schema-parity.md`, `bundle-rebuild-precondition-for-typescript-regressions.md` for shape parity)
- `.context/praxis/templates/lesson-detail.md` — six-section template, 16 lines
- `.context/praxis/templates/lessons-index.yaml` — index entry shape, 11 lines
- `.context/praxis/specs/automated-e2e-tests/spec.md` — Assumption Validation Log section (lines 61–88)
- `.context/praxis/specs/automated-e2e-tests/project-plan.md` — Phase 8 section (lines 333–362)

**Write** (per scope_boundaries in manifest.yaml):
- `.context/praxis/lessons/{id-1}.md`, `{id-2}.md`, ... — N new lesson detail files (5–8 expected)
- `.context/praxis/lessons/index.yaml` — append N entries; increment `total_lessons: 47` to `total_lessons: 47+N`
- `.context/praxis/specs/automated-e2e-tests/spec.md` — Assumption Validation Log A2 / A8 / A10 row updates ONLY (Current Status, Validated When, Validation Method, Outcome fields)

**Optional write** (defer-with-rationale is the orchestrator default):
- `.frameworks/praxis/routes/run-e2e/report-shape.md`
- `.frameworks/praxis/routes/run-e2e/cleanup-contract.md`
- `.frameworks/praxis/routes/run-e2e/docker-preflight.md`

**Optional write** (no-op-with-rationale is the orchestrator default per the diagram-update signal section above):
- `.context/praxis/diagrams/architecture/overall-architecture.md`

**Do NOT write** (per scope_boundaries):
- Any handoff under `.context/praxis/specs/*/tasks/*/handoffs/`
- Any source code under `src/` or `tests/`
- `project-plan.md`
- `spec.md` outside the Assumption Validation Log section
- Any of the three Phase 7.6 review-fix lessons already in the index

---

## Handoff Closing Note

When you finish, your handoff's Acceptance Reasoning section is the input to the evaluator's Two-Pass Acceptance Audit (Phase A). Map each acceptance criterion in `manifest.yaml` to a specific verification step you performed, with file paths and line ranges where applicable. The evaluator will independently re-read each cited file to confirm your claims hold (Pass 2). A Pass-1 substantive Acceptance Reasoning section that drifts from the actual deliverable shape is the failure mode this discipline defends against.
