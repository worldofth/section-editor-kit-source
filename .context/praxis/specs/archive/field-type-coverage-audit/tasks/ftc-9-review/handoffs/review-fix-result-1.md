# Review-Fix Result — ftc-9-review (Phase 9)

## Scope (Resolved from Human-Decision Handoff)

Per `handoffs/human-decision-result-1.md`:

- **All Medium findings (M1, M2): SKIP** — no code or artefact changes.
- **All Low findings (L1, L2): SKIP** — no code or artefact changes.
- **Section 2 Lessons recommendations: APPROVE**.
- **Section 3 Templates recommendations: APPROVE**.

Scope reduced to lessons + templates updates only. NO code changes. NO task-deliverable fixes. NO predecessor-output amendments. NO deviation re-grouping in `tasks/index.yaml`.

## Findings Out of Scope per Human Decision

| Finding | Severity | Reason for Skip |
|---|---|---|
| M1 — `predecessor-output.md` scope-statement drift (lines 105-111: "No edits to committed fixtures" + "No new fixtures" carried after in-conversation amendment) | Medium | Human: "skip" |
| M2 — Deviation record groups two distinct WP-internal contracts (iter-4 `exclude_from_search` + iter-5 `WCE_E2E_Post_Search_Handler` subclass) under a single entry in `tasks/index.yaml` | Medium | Human: "skip" |
| L1 — 5-iteration infrastructure cost characteristic of "Playwright as deeply-coupled discovery surface" friction | Low | Human: "skip" (prevention shape captured in R1 template additions below) |
| L2 — `predecessor-output.md` "Existing fixture surface" section missing `options.post_type: wce_e2e_test` annotation | Low | Human: "skip" |

Note: the prevention-shape underlying L1 IS captured in the R1 template additions (the four pre-flight discovery sub-disciplines) and the prevention-shape underlying M1 IS captured in the R2 template addition (the scope-statement amendment protocol). The historical occurrences remain as documented; the disciplines carry forward into future tasks.

## Remediations Applied

### Section 2 — Lesson Updates (APPROVED)

**Action 1 — Promote `playwright-spec-multi-layer-assertion-shape` from weight 4 → 5.**

- **File**: `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml`
- **Category**: lessons-update
- **Edit shape**: Updated the `weight` field from `4` to `5` and extended the one-line summary with the Phase 8 + Phase 9 promotion rationale (two consecutive successful applications across `field-type-coverage-audit` Phase 8 ftc-8-2 kitchen-sink premium-tier extension and Phase 9 ftc-9-1 data-refresh dropdown spot-check; Layer 1 empty-search code path + Layer 2 REST `/wp/v2/search` readback with `ok()` guard before `json()` was the load-bearing structural contract for the regression-net invariant verification with PASS verdict via `main-ZP979-eQ.js → main-BVxLFSn8.js → main-ZP979-eQ.js` asset-hash chain).
- **No detail-file edit**: the existing `playwright-spec-multi-layer-assertion-shape.md` detail file already documents the Phase 7.7 reinforcement and the queued bump rationale (its "Phase 7 reinforcement" section explicitly says "queue for compact-lessons weight bump 4 → 5"); the index summary captures the Phase 9 confirmation cleanly without requiring a detail-file restructure.

**Action 2 — Promote `regression-net-chain-pair-and-reachability` from weight 4 → 5.**

- **File**: `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml`
- **Category**: lessons-update
- **Edit shape**: Updated the `weight` field from `4` to `5` and extended the one-line summary with the Phase 8 + Phase 9 promotion rationale (two consecutive successful applications across Phase 8 fixture-topology preflight and Phase 9 iter-6 DOM-topology reachability pre-flight reading `PostObjectField.tsx` + `search-combobox.tsx` + `select.tsx` + `LinkField.tsx` + `kitchen-sink-premium.yaml` before authoring the locator; the iter-6 pre-flight was load-bearing for the final locator-fix that closed Phase 9).
- **No detail-file edit**: the existing `regression-net-chain-pair-and-reachability.md` detail file already documents the Phase 8 fixture-topology preflight sub-discipline addition (added in ftc-8-review review-fix per the file's tail section); the index summary captures the Phase 9 confirmation cleanly.

**Action 3 — Sharpen `cross-spec-test-helper-duplication-silent-drift` (weight 4) with extract-threshold-just-reached sub-discipline.**

- **Files**:
  - `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` (index summary extended)
  - `/data/projects/wp-component-editor/.context/praxis/lessons/cross-spec-test-helper-duplication-silent-drift.md` (detail file extended with new "Extract-threshold-just-reached sub-discipline" paragraph + Phase 9 worked example)
- **Category**: lessons-update
- **Edit shape**: Added a new sub-discipline immediately after the existing "Threshold" section: "When N reaches 3 and all three implementations are byte-identical (no drift signal yet), extraction is optional rather than mandatory — the load-bearing trigger for extraction is the first observed drift, not the N=3 threshold itself; N=3 is necessary but not sufficient." The detail file additionally names the Phase 9 worked example (three spot-check specs each independently inline-defining the wpApiSettings.nonce / REST POST / afterEach DELETE patterns byte-identical, threshold just reached, no drift to consolidate, extraction deferred as informational rather than mandatory).
- **Index summary update**: Extended the one-line summary in `index.yaml` with the sub-discipline addendum citing the Phase 9 origin (ftc-9-review Section 2 Action 3).

**Action 4 — Validate Phase 8's queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson against Phase 9's scope-statement drift.**

- **Disposition**: Validated (positive). The Phase 8 queued lesson covers *shape-statement* drift (the static context duplicates a shape that lives in canonical source; the duplicate drifts silently). The Phase 9 M1 finding is *scope-statement* drift (the static context's "What's NOT in scope" boundary claim becomes stale after in-conversation amendment). Both drifts share the same root pattern: **a static context file's claim about scope or shape goes stale at runtime, the `handoff-runtime-read` discipline recovers it, but the static context itself remains stale and silently misleads future readers**.
- **Recommended for next compact-lessons cycle**: when the `recipe-file-staleness-vs-runtime-read-canonical-source` lesson is authored at the next compact-lessons cycle, the author should cite BOTH the Phase 8 shape-drift application (ftc-8-1 recipe-file prose drift + ftc-8-2 fixture-instance-registration briefing drift) AND the Phase 9 scope-drift application (ftc-9-1 predecessor-output "No edits to committed fixtures" / "No new fixtures" scope boundary becoming stale after in-conversation amendment). The lesson's prevention discipline generalises cleanly: **reference, don't duplicate; reflect runtime amendments back into the static context** applies symmetrically to both shapes and scopes.
- **No lesson-file edit at this review-fix step**: the lesson itself has not yet been authored (deferred from Phase 8 review-fix to next compact-lessons cycle per the deferred-bump-at-compact-lessons-time discipline). The validation result is recorded in this handoff so the next compact-lessons cycle finds both the Phase 8 origin AND the Phase 9 validation citation.

### Section 3 — Template Catalogue Updates (APPROVED)

**R1 (high) — Add four pre-flight discovery sub-disciplines to `templates/generator/playwright-spec-multi-layer.md` + `templates/evaluator/prompt.md`.**

- **Files**:
  - `/data/projects/wp-component-editor/.context/praxis/templates/generator/playwright-spec-multi-layer.md` (generator-side: new "Reachability Pre-Flight — Four WP / WCE Sub-Disciplines (ftc-9-review R1)" section added between "Carry-forward Reality Check" and "Independent-Spec Discipline")
  - `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md` (evaluator-side: new entry #5 "WP / WCE Pre-Flight Discovery Sub-Disciplines (ftc-9-review R1)" added to the Playwright-Dispatch Variant's Pre-Dispatch Environmental Checks list, with sub-entries 5.a through 5.d mirroring the four generator-side pre-flights)
- **Category**: templates-update
- **Edit shape — generator template**: Added a comprehensive new section with four pre-flight sub-disciplines:
  - **5.a / Subtype-routing pre-flight**: verify the consuming section fixture's `options.post_type` aligns with the spec's created post type. Names the `rg -F 'options.post_type'` mechanical check and the `getSubtypes` runtime-read in `PostObjectField.tsx`. Cites ftc-9-1 iter-2 / Phase 9 L2 finding.
  - **5.b / `exclude_from_search` pre-flight**: verify the mu-plugin's `register_post_type(...)` call has `exclude_from_search => false` for `public => false` post types. Names the `rg -A 30 ... | rg -F 'exclude_from_search'` mechanical check and the WP default behaviour rationale (defaults to `true` for non-public post types). Cites ftc-9-1 iter-4.
  - **5.c / WP-core REST search-handler subtype-gate pre-flight**: verify the mu-plugin extends `WP_REST_Post_Search_Handler` via the `wp_rest_search_handlers` filter on WP 6.9.1+. Names the mechanical sanity check (`rg -rn 'rest_post_search_subtypes' site/web/wp/wp-includes/` should return zero — confirming the non-existent filter is not named in briefings) AND the broader WP-filter-existence verification discipline (parallel to `predecessor-output.md`'s WP-core behaviour assertion discipline). Cites ftc-9-1 iter-5.
  - **5.d / Combobox-locator discrimination pre-flight**: verify the locator discriminates between `input[role="combobox"]` (SearchCombobox) and `button[role="combobox"]` (Radix SelectTrigger) via ancestor-scoping through field label text. Notes the `.filter({ hasText: '' })` no-op pitfall. Cites ftc-9-1 iter-5 → iter-6.
  - Closing "Pre-flight composition" paragraph names the joint discipline (run ALL applicable pre-flights; ~5 minutes authoring time saves ~60-90s per missed dispatch cycle).
- **Edit shape — evaluator template**: Added entry #5 to the Playwright-Dispatch Variant's Pre-Dispatch Environmental Checks list. Mirrors the four sub-disciplines with confirmatory grep targets, named expected outputs, and reference back to the generator-side sub-disciplines. The evaluator's role is to verify the generator applied each pre-flight that matches the spec's surface; a failing pre-flight is a hard precondition gap → finding for the generator, no dispatch.

**R2 (medium) — Add Scope-statement amendment protocol to `templates/generator/predecessor-output.md`.**

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/predecessor-output.md`
- **Category**: templates-update
- **Edit shape**: Added a new section "Scope-statement amendment protocol (ftc-9-review R2)" immediately before "Field-type Options interfaces" (which is one of the discrete sub-sections under the predecessor-output structure spec). The new section frames the discipline as the static-context-side mirror of `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3): the lesson covers the *decision* and the *deviation record*; this discipline covers the *static-context audit trail*.
- The section codifies two acceptable amendment shapes:
  - **Shape A (preferred)**: inline annotation on the affected boundary lines using strikethrough markup on the original statement + bold "Amended in-conversation at iter-N" note + forward-pointer to the `tasks/index.yaml` deviation entry. Preserves the original authoring-time intent visibly while making the amendment co-located with the boundary it amends.
  - **Shape B (acceptable)**: "Scope Expansion Record" appendix at the bottom of the file when 3+ amendments land or when the original boundary statement is too short to mark up. Lists the amendments by iter-N with rationale and forward-pointer.
- Names the triggers (user in-conversation approval overriding a boundary; deviation record with `pre_approved: true, budget_counted: false` touching files the boundary excluded; iter-N finding requiring out-of-scope fix absorbed with user approval).
- Names the timing constraint (amendment MUST land before the task's review step runs — the review reads `predecessor-output.md` per `handoff-runtime-read` weight 5 and an unamended boundary causes a spurious "scope-statement drift" finding as Phase 9 review M1 surfaced for ftc-9-1).
- Names the counter-example (routine bounded fixes that don't override a stated boundary — no amendment required, the deviation record alone is sufficient).
- Cites ftc-9-review M1 as the origin.

**R3 (low) — Extract `templates/generator/playwright-spec-with-mu-plugin.md` (combined Phase 8 R3 + Phase 9 R3).**

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/playwright-spec-with-mu-plugin.md` (NEW FILE)
- **Category**: templates-extraction
- **Edit shape**: Created a new generator template that codifies the joint-deliverable pattern (Playwright spec + mu-plugin extension in the same task). The template:
  - **Composes** rather than replaces: directs readers to read `generator/playwright-spec-multi-layer.md` (spot-check variant) OR `generator/playwright-kitchen-sink.md` (kitchen-sink variant) as the Playwright spec discipline, plus `generator/mu-plugin.md` for the mu-plugin discipline. The new template adds only the *joint-deliverable*-specific patterns.
  - **Cites three observed applications**: ftc-8-1 (Playwright + fixture, no mu-plugin), ftc-8-2 (Playwright + fixture + mu-plugin), ftc-9-1 (Playwright + fixture + mu-plugin) — covering both the spot-check and kitchen-sink combinations under one template, satisfying both Phase 8 R3 (kitchen-sink-with-mu-plugin) and Phase 9 R3 (spot-check-with-mu-plugin).
  - **Names the joint-deliverable order of operations**: (1) author mu-plugin FIRST, (2) run mu-plugin sanity check (`curl` / `docker exec`), (3) author spec body THIRD, (4) apply R1's four pre-flights. The ordering avoids burning Playwright dispatch cycles on missing-precondition errors.
  - **Adds three joint-deliverable-specific mu-plugin disciplines**: idempotent class declarations (`class_exists` guard for re-loadable mu-plugin classes — cites ftc-9-1 iter-5 `WCE_E2E_Post_Search_Handler` subclass shape); inline rationale for WP-version-specific workarounds (canonical four-line WP version + limitation + alternative comment block — cites ftc-9-1 iter-5); scope-marking the extension in the mu-plugin's exposed-surface comment block (parallels R2's scope-statement amendment protocol).
  - **Adds a joint validation step**: a `docker exec ... wp eval` (or `curl`) sanity check confirming the mu-plugin's exposed surface matches the spec's assumed shape, beyond cross-source schema parity.
  - **Adds joint cross-source schema parity guidance**: shared identifiers (post type name, REST URL path, subtype filter parameter, class name) must agree byte-for-byte across spec + mu-plugin + fixture + documentation. Cites the ftc-9-1 11/17/1 parity counts.
- **Catalogue placement**: Sibling of `playwright-spec-multi-layer.md` and `playwright-kitchen-sink.md`, not a child of either — the template is composable with both. The manifest convention for future tasks combining Playwright + mu-plugin should name this new template in the customisation manifest.

**R4 (low) — Promote three evaluator iter-N reflection suggestions to first-class rules in `templates/evaluator/prompt.md` Playwright-Dispatch Variant.**

- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md`
- **Category**: templates-update
- **Edit shape**: Added three new sub-sections to the Playwright-Dispatch Variant section, after "Triage Reference":
  - **R4.1 / Baseline-Failure Skip Rule for Regression-Net Invariant Verification**: when the baseline Playwright dispatch fails, skip the revert-and-restore steps (2-7) of the regression-net invariant verification entirely. The rationale: a failing baseline means a FAIL under revert is indistinguishable from the baseline FAIL; the "regression caught" claim is structurally ungrounded. The correct response is to surface the baseline failure as the iter-N finding. Cites ftc-9-1 evaluator iter-2 / iter-3 / iter-5 process reflections.
  - **R4.2 / Permalink-Check Fallback Rule**: when `docker exec <container> wp option get permalink_structure` is sandbox-blocked, fall back to `curl -s -o /dev/null -w '%{http_code}' https://<DOMAIN>/wp-json/`; a 200 with JSON body is sufficient evidence of non-empty permalink_structure. Names the generalised fallback shape (any `docker exec ... wp` blocked under sandbox restrictions → REST endpoint or `wp eval` against `_php_cli` container). Cites ftc-9-1 evaluator iter-3 reflection.
  - **R4.3 / Test-Output Truncation Rule**: when `npm run test --` output exceeds the Bash inline preview size, use `tail -20 <persisted-file-path>` against the file path shown in the tool response to surface the Vitest summary block. Names the parallel to the Phase 2 "Large Output Handling" rule (Read-vs-tail distinction). Cites ftc-9-1 evaluator iter-1 through iter-6 process reflections (the friction recurred across all six iterations).

## Validation Pass After Remediation

All edits are to markdown files under `.context/praxis/lessons/` and `.context/praxis/templates/`. None touch `.ts`, `.tsx`, `.php`, `.css`, `.yaml`, or any other build- or runtime-affecting surface. The mechanical validation chain re-run at review-fix completion:

| Check | Command | Exit Code | Result |
|---|---|---|---|
| Type-check | `npm run type-check` | 0 | PASS — `tsc -b --noEmit` clean |
| Lint | `npm run lint` | 0 | PASS — `eslint .` clean |
| Tests | `npm run test` | 0 | PASS — 2037 passed / 130 files / 20.99s |
| Build | `npm run build` | 0 | PASS — premium profile built in 2.92s; emitted `main-ZP979-eQ.js` matching the iter-6 baseline hash, confirming bundle integrity |

All gates pass clean exit 0. No regressions introduced. The `test-failures-never-out-of-scope` (weight 5) discipline is honoured trivially — there were no failing gates to absorb.

The Playwright spec dispatch was NOT re-run at this review-fix step. Per the review-fix prompt's guidance ("re-run the spec dispatch ... for substantive remediations (Layer 1 / Layer 2 assertion shape changes, fixture-isolation discipline corrections)"), the markdown-only template/lesson updates do not warrant a re-dispatch — the spec's assertion shape is unchanged, the fixture isolation contract is unchanged, and the regression-net invariant from Appendix A is preserved verbatim from the iter-6 evaluator. The bundle hash (`main-ZP979-eQ.js`) at review-fix completion matches the iter-6 baseline, providing a structural anchor that nothing in the build pipeline has shifted.

## Cleanup Invariant Confirmation

```
git status site/web/app/mu-plugins/  →  "nothing to commit, working tree clean"
git diff tests/e2e/fixtures/         →  empty
ls site/web/app/mu-plugins/          →  no test-only mu-plugin leftover
```

The cleanup invariant holds. No mu-plugin or fixture residue from the validation chain run. The only modified / new files are markdown under `.context/praxis/`:

- Modified: `.context/praxis/lessons/index.yaml`
- Modified: `.context/praxis/lessons/cross-spec-test-helper-duplication-silent-drift.md`
- Modified: `.context/praxis/templates/generator/playwright-spec-multi-layer.md`
- Modified: `.context/praxis/templates/generator/predecessor-output.md`
- Modified: `.context/praxis/templates/evaluator/prompt.md`
- Created: `.context/praxis/templates/generator/playwright-spec-with-mu-plugin.md`

(plus the previously-recorded review handoffs which the orchestrator left in untracked state from the upstream pipeline steps).

## Cross-Source Schema Parity (Post-Edit)

No identifiers were touched by the remediation. The Phase 9 cross-source schema parity counts are preserved at their iter-6 / review-time values:

| Identifier | Spec | Mu-plugin | Fixture | Total | Status |
|---|---|---|---|---|---|
| `wce_e2e_test` | 11 | 17 | 1 | 29 | unchanged |
| `referenced_post` | 1 | 0 | 1 | 2 | unchanged |
| `kitchen-sink-premium` | 1 | 0 | 2 | 3 | unchanged |

No parity sweep required at this step — the review-fix's edits are scoped to template / lesson markdown surfaces, not to any code surface where the identifiers appear.

## Regression-Net Invariant Re-Verification

Not applicable. The Layer 1 / Layer 2 assertion shape was NOT touched by this review-fix (the human decision skipped all four code-side findings; no spec edits were made). The regression-net invariant verification from the iter-6 evaluator (baseline `main-ZP979-eQ.js` PASS → reverted `main-BVxLFSn8.js` FAIL with Layer 1 timeout → restored `main-ZP979-eQ.js` PASS) is preserved verbatim.

Structural anchor: re-running `npm run build` at review-fix completion produces `main-ZP979-eQ.js` matching the iter-6 baseline hash, confirming the build pipeline output is identical to the regression-net's empirically-verified baseline state.

## Carry-Forward to Phase 10

None directly attributable to this review-fix. Phase 10 (`ftc-10-1`: two-pass audit + update coverage table to final state) was already unblocked by the Phase 9 review APPROVE verdict; the lessons + templates updates here do not introduce any new dependencies, scope changes, or precedent obligations on Phase 10.

The Phase 8 deferred `recipe-file-staleness-vs-runtime-read-canonical-source` lesson candidate now has a Phase 9 validation citation (Action 4 above); when the next compact-lessons cycle authors that lesson, both the Phase 8 shape-drift application AND the Phase 9 scope-drift application should be cited as worked examples of the same root pattern. This is a compact-lessons-cycle carry-forward, NOT a Phase 10 carry-forward.

The R3 new template (`playwright-spec-with-mu-plugin.md`) is now available for future task-creation manifests that combine a Playwright spec with mu-plugin extensions in the same task; Phase 10 itself does not consume this template (it is a documentation audit, not a Playwright-and-mu-plugin task), so no Phase 10 carry-forward.

## Summary

Phase 9 review-fix executed cleanly within the human-decision scope. All four code-side findings (M1, M2, L1, L2) skipped per human direction. All four lessons actions (weight bumps + sharpening + validation) applied to the lessons index + detail files. All four template recommendations (R1 pre-flight sub-disciplines in two templates, R2 scope-statement amendment protocol, R3 new combined-deliverable template, R4 three evaluator first-class rules) applied to the canonical template files plus one new template file created.

All four mechanical validation gates (type-check, lint, test, build) pass clean exit 0 at review-fix completion. The bundle hash matches the iter-6 baseline (`main-ZP979-eQ.js`), confirming structural integrity of the build pipeline. The fixture-isolation cleanup invariant holds. No regressions introduced.

The prevention-shape disciplines underlying the skipped code findings (L1 / M1) are now codified in R1 (pre-flight sub-disciplines preventing the L1 iteration friction in future tasks) and R2 (scope-statement amendment protocol preventing M1 drift in future tasks); future Phase-9-shaped tasks benefit from these codifications without retroactively touching the Phase 9 historical artefacts.

Iteration: 1. Next step: documentation.
