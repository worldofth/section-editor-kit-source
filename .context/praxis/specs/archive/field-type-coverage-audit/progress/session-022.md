## Session 22 - 2026-05-28T14:45:00Z

### Task: ftc-9-review - Phase 9 review
**Status**: passed
**Complexity**: 1hr

### Summary

Phase 9 review verdict: **APPROVE**. The single load-bearing concern for Phase 9 — the Regression-Net Invariant Verification audit outcome (Appendix A) — is empirically confirmed with a **PASS** verdict. The asset-hash chain demonstrates that the synthetic Playwright spec correctly catches the regression it was designed to catch: baseline `main-ZP979-eQ.js` (PASS) → reverted `main-BVxLFSn8.js` (FAIL with Layer 1 timeout diagnosable as the length-gate reintroduction) → restored `main-ZP979-eQ.js` (PASS). The human approved the review verdict without requiring code-side remediation, and the review-fix step executed all recommended lessons and template updates.

### Review Findings

The review surfaced four findings, none representing deliverable defects:

**Medium findings:**
- **M1** (scope-statement drift): `predecessor-output.md` "What's NOT in scope" section became stale after in-conversation scope expansion. The static context statement claimed no fixture edits, but the deliverable includes a committed edit to `kitchen-sink-premium.yaml` and two mu-plugin extensions. Proposed fix: update the static context with a forward-pointer to the deviation entry. **Human decision: SKIP** — no code remediation.
- **M2** (deviation record visibility): The ftc-9-1 deviation entry groups two independent mu-plugin fixes (iter-4 `exclude_from_search` flag + iter-5 `WCE_E2E_Post_Search_Handler` subclass) under a single implementation_approach entry, reducing audit-trail clarity. Proposed fix: split into two entries. **Human decision: SKIP** — no code remediation.

**Low findings:**
- **L1** (iteration cost characteristic): 5 of 6 iterations were structural-precondition discoveries revealed at runtime by the Playwright dispatch surface. The underlying friction pattern (deeply-coupled discovery via Playwright) is captured in the R1 template additions' four pre-flight sub-disciplines. **Human decision: SKIP** — the prevention shape is captured in templates, not retroactive artefact edits.
- **L2** (missing annotation): `predecessor-output.md` "Existing fixture surface" section did not annotate the `options.post_type: wce_e2e_test` requirement for the SearchCombobox subtype routing. **Human decision: SKIP** — no code remediation.

### Regression-Net Invariant Verification Verdict

**PASS**. The three-asset transition is empirically confirmed:
- Baseline hash `main-ZP979-eQ.js` compiles and the spec passes all 2 tests
- Reverted hash `main-BVxLFSn8.js` fails with a diagnosable Layer 1 timeout on `getByRole('option', { name: testPostTitle })` at spec line 203, confirming the length-gate was the regression
- Restored hash `main-ZP979-eQ.js` reproduces the baseline PASS state

This confirms the synthetic Playwright regression-net is correctly pinned and prevents future regressions in the `usePostSearch`/`useUserSearch` empty-search behaviour.

### Multi-Layer Assertion Shape and Fixture Isolation

The review confirmed:
- **Layer 1 (empty-search code path)**: no `.fill()` / `.type()` before assertion — the pattern is correctly applied
- **Layer 2 (REST readback)**: `/wp/v2/search` POST followed by readback with `ok()` guard before `.json()`
- **Fixture isolation**: `git diff tests/e2e/fixtures/` at review time is clean; `afterEach DELETE` uses `force=true`; post title is timestamp-suffixed to prevent collision

### Cross-Source Schema Parity

Byte-identical parity confirmed:
- `wce_e2e_test`: 11 (spec) / 17 (mu-plugin) / 1 (fixture) = 29 total occurrences
- `referenced_post`: 1 (spec) / 0 (mu-plugin) / 1 (fixture) = 2 total
- No drift signals; counts agreed across spec + mu-plugin + fixtures

### Human Decisions

**Decision 1 — Code Findings**: All four findings (M1, M2, L1, L2) skipped. No code-side remediation required. The prevention shapes underlying L1 and M1 are captured in the template catalogue updates (R1 and R2), so future tasks benefit from the disciplines without retroactively touching Phase 9 historical artefacts.

**Decision 2 — Lessons**: Approved all four Section 2 actions:
- Promote `playwright-spec-multi-layer-assertion-shape` from weight 4 → 5 (second consecutive successful application after Phase 8)
- Promote `regression-net-chain-pair-and-reachability` from weight 4 → 5 (second consecutive successful application)
- Sharpen `cross-spec-test-helper-duplication-silent-drift` with extract-threshold-just-reached sub-discipline
- Validate Phase 8's queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson against Phase 9's scope-statement drift application (positive validation; both are instances of static-context claims drifting at runtime)

**Decision 3 — Template Catalogue**: Approved all four Section 3 recommendations:
- **R1 (high)**: Add four pre-flight discovery sub-disciplines to `templates/generator/playwright-spec-multi-layer.md` and `templates/evaluator/prompt.md` (subtype-routing, exclude_from_search, WP-core REST search-handler subtype-gate, combobox-locator discrimination)
- **R2 (medium)**: Add scope-statement amendment protocol to `templates/generator/predecessor-output.md` (disciplines for updating static context when in-conversation scope expansions occur)
- **R3 (low)**: Extract `templates/generator/playwright-spec-with-mu-plugin.md` combining Phase 8 R3 + Phase 9 R3 as a first-class joint-deliverable template
- **R4 (low)**: Promote three evaluator iter-N reflection suggestions to first-class rules in `templates/evaluator/prompt.md` (baseline-failure skip rule, permalink-check fallback rule, test-output truncation rule)

### Review-Fix Remediation Applied

The review-fix step executed the human-approved lessons and template updates:

**Lessons Updates:**
- Updated `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` to promote `playwright-spec-multi-layer-assertion-shape` and `regression-net-chain-pair-and-reachability` from weight 4 → 5
- Extended `/data/projects/wp-component-editor/.context/praxis/lessons/cross-spec-test-helper-duplication-silent-drift.md` with new "Extract-threshold-just-reached sub-discipline" section and Phase 9 worked example (byte-identical implementations at N=3 threshold; extraction optional rather than mandatory)
- Validated Phase 8's queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson (positive validation; the lesson covers both shape-drift and scope-drift when static context claims become stale; both Phase 8 and Phase 9 instances should be cited as worked examples in the lesson's authoring)

**Template Catalogue Updates:**
- Extended `templates/generator/playwright-spec-multi-layer.md` with new "Reachability Pre-Flight — Four WP / WCE Sub-Disciplines" section covering subtype-routing, exclude_from_search, REST search-handler subtype-gate, and combobox-locator discrimination pre-flights
- Extended `templates/evaluator/prompt.md` with new Pre-Dispatch Environmental Checks entry for the four WP / WCE pre-flight sub-disciplines
- Extended `templates/generator/predecessor-output.md` with new "Scope-statement amendment protocol" section covering acceptable amendment shapes (Shape A: inline strikethrough + bold note + forward-pointer; Shape B: Scope Expansion Record appendix), triggers, and timing constraints
- Created new file `templates/generator/playwright-spec-with-mu-plugin.md` codifying the joint-deliverable pattern (Playwright spec + mu-plugin extension) with order-of-operations guidance, three joint-specific mu-plugin disciplines (idempotent class declarations, inline WP-version-specific workaround rationale, scope-marking in mu-plugin comment block), and joint cross-source schema parity guidance
- Extended `templates/evaluator/prompt.md` Playwright-Dispatch Variant with three new first-class rules: baseline-failure skip rule, permalink-check fallback rule, test-output truncation rule

**Validation After Review-Fix:**
- Type-check: PASS — `tsc -b --noEmit` clean
- Lint: PASS — `eslint .` clean
- Tests: PASS — 2037 passed / 130 files / 20.99s
- Build: PASS — premium profile built; emitted `main-ZP979-eQ.js` matching the iter-6 baseline hash

No regressions introduced. The Playwright spec dispatch was NOT re-run (per review-fix prompt guidance: markdown-only template/lesson updates do not warrant re-dispatch when Layer 1 / Layer 2 assertion shape is unchanged).

### Carry-Forward to Phase 10

No direct carry-forward items from this review-fix. The lessons updates (weight bumps + sharpening + validation) are now recorded in the lessons catalogue. The template catalogue updates are available for future task-creation manifests. The Phase 8 deferred `recipe-file-staleness-vs-runtime-read-canonical-source` lesson candidate now has a Phase 9 validation citation; when the next compact-lessons cycle authors that lesson, both the Phase 8 shape-drift application and the Phase 9 scope-drift application should be cited as worked examples of the same root pattern (this is a compact-lessons-cycle carry-forward, not a Phase 10 carry-forward).

### Lessons Applied

This review-fix cycle applied no lessons directly to implementation (the remediation was lessons and templates catalogue work, not code changes). The lessons updates reinforce and sharpen five existing lessons:
- `playwright-spec-multi-layer-assertion-shape` (promoted from weight 4 → 5)
- `regression-net-chain-pair-and-reachability` (promoted from weight 4 → 5)
- `cross-spec-test-helper-duplication-silent-drift` (sharpened with extract-threshold sub-discipline)
- `recipe-file-staleness-vs-runtime-read-canonical-source` (queued from Phase 8; validated against Phase 9 scope-drift application)
- Implicit: `handoff-runtime-read` (the M1 finding surface pattern; the R2 discipline codifies the amendment-protocol gate)

### Next Action

Phase 9 is now complete. The next task is **ftc-10-1** (Two-pass audit + update coverage table to final state), which depends on all prior implementation phases (ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1, ftc-8-1, ftc-8-2) and is now unblocked by the Phase 9 review APPROVE verdict.

---
