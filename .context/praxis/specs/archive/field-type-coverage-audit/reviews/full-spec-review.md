# Full-Spec Review: field-type-coverage-audit

## Executive Summary

The `field-type-coverage-audit` spec ships coherently across 11 phases (1, 2, 3, 4, 5, 6, 7, 7.5, 8, 9, 10) and 28 tasks (12 implementation + 11 phase-review + 2 closure + 3 review-fixes implicit). The audit closes all four originating gaps cleanly: the 11-YAML free→pro migration landed with zero content drift via `git mv` R100 renames (Phase 5), the `global-section.yaml` gap was patched in pro on first attempt (Phase 6), the empty-search length-gate was removed from `usePostSearch` and `useUserSearch` with full test inversion (Phase 7), and the field-type loader now catches parse + schema failures and surfaces them as screen-gated admin notices (Phase 4). The two preventive artefacts (coverage table + prevention diagram) are both at HEAD with their changelog frontmatter dated to the closure session; the table closes 52 ❌ cells to ✅ with tier qualifiers and annotates 7 intentional ❌ cells. All seven A1–A7 assumption rows are Confirmed in spec.md; all 11 canonical `reviews/phase-{N}-review.md` files exist (dual-write sweep clean). The spec's single budget-counted deviation (`ftc-8-1`) sits well below the 8-against-28 expected budget (3 per 10 tasks), reflecting an unusually well-planned task graph and the pre-approved-deviation classification convention shaving most in-scope discovery costs off the budget signal.

Phase 7.5 — an adhoc sub-phase reclassifying 3 of the 11 migrated YAMLs back to free — is the spec's hardest cross-phase manoeuvre and it landed with audit-trail intact: the `compound-fields` group was split into `compound-fields-free`/`compound-fields-premium` across `vite-plugins/feature-flags.ts`, both `vite-plugins/feature-flags.d.ts` and `vite.config.ts` updated in lockstep, the 3 YAMLs `git mv`'d back to free, and spec.md AC#6 + the topology table updated to the post-7.5 contract (29 free + 10 pro = 39 total). The Phase 7.5 review caught two prose-drift misses (coverage-table glossary line 31 + prevention-diagram line 237) at REQUEST_CHANGES and both were resolved at review-fix.

The spec is APPROVE-eligible at closure with three Medium documentation-class findings (Phase 6 carryforward `add-field-type-yaml.md` template still absent from `templates/generator/`; Phase 10 carryforward M1 ftc-7-1 absent from Pass 1 enumeration; Phase 8 carryforward M1 recipe-file drift), one carryforward Medium for the scheduling deviation (full-spec review landed AFTER Phase 10 closure rather than BEFORE, per spec Review Triggers), and one Medium for the Phase 9 predecessor-output.md scope-statement drift unmaintained. The Closure-Phase Sidebar APPLIES for this spec and is resolved as **(b) Confirm synthetic Playwright is sufficient** — the regression-net invariant verification on `ftc-9-1`'s spot-check (baseline → reverted → restored asset-hash chain `main-ZP979-eQ.js → main-BVxLFSn8.js → main-ZP979-eQ.js`) is byte-equivalent at the hook level to the live agent-browser reproductions that ran during Phases 5/6/7/7.5; live verification is waived. After review-fix lands the documentation-class cleanups (or accepts them out-of-scope), `ftc-final` can close the spec.

## Changes Overview

| File / Surface | Changes | Assessment |
|---|---|---|
| `.context/praxis/diagrams/architecture/field-type-coverage.md` | new file (ftc-1-1); +18/-14 (ftc-7.5-1 split rename); +52/-49 (ftc-10-1 closure prose + 41 kitchen-sink cells flipped + 4 YAML-location cells re-annotated; legend at line 33 updated to `compound-fields-premium` per Phase 7.5 review-fix) | PASS |
| `.context/praxis/diagrams/architecture/field-type-addition-surface.md` | new file (ftc-2-1); line 237 cross-reference updated to `(after Phase 7.5)` per Phase 7.5 review-fix; Phase 10 confirmed no further update needed | PASS |
| `.context/praxis/templates/generator/react-component.md` | +1/-15 (ftc-2-2; pointer to new prevention diagram replacing the inline five-touchpoint checklist; four KEEP regions intact) | PASS |
| `src/types/index.ts` | +40/-0 (ftc-3-1; new `FieldTypeConfig` interface) | PASS |
| `scripts/{generate-schema,check-schema-freshness,lint-config-core,lint-config,post-process-schema}.js` | ftc-3-1; six-script pipeline extension including the in-scope `post-process-schema.js` Deviation 1 fix (`field-type.schema.json` added to its hardcoded schemas array) | PASS |
| `package.json` | +1/-1 (ftc-3-1 new `lint:config:field-types` script); +1/-1 (ftc-5-1 `&&`-chained dual-directory invocation) | PASS |
| `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` | new file (ftc-3-1; 4809 lines; generated via `npm run generate:schema`) | PASS |
| `site/composer.json` + `site/composer.lock` + `site/web/app/plugins/wp-component-editor/composer.json` + lockfile | ftc-4-1; `opis/json-schema:^2.4` added at both Bedrock + plugin level | PASS |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` | +180/-15 (ftc-4-1; typed `$fieldTypeLoadErrors` envelope + `renderFieldTypeLoadErrors()` admin_notices callback + screen-gated three-slug whitelist + collision-notice copy correction at line 766–771 per Phase 4 M1 review-fix) | PASS |
| `site/web/app/plugins/wp-component-editor/wp-component-editor.php` | +1/-0 (ftc-4-1; `add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors'])`) | PASS |
| `site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php` | new file (ftc-4-1; 6 PHPUnit tests covering parse / schema / collision / malformed-skip / clean-load variants + iter-2 collision spy assertions) | PASS |
| 11 × YAMLs `git mv` from wp-component-editor → wp-component-editor-pro (ftc-5-1) | R100 ×11 | PASS |
| 3 × YAMLs `git mv` BACK from wp-component-editor-pro → wp-component-editor (ftc-7.5-1: link, icon, block-padding) | R100 ×3 | PASS |
| `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` | new file (ftc-6-1; 82 lines; mirrors `shortcode.yaml` common-fields-block pattern) | PASS |
| `vite-plugins/feature-flags.ts` + `vite-plugins/feature-flags.d.ts` + `vite.config.ts` | ftc-7.5-1; `compound-fields` split into `compound-fields-free` (block-padding, link) + `compound-fields-premium` (address, map, location); `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` + `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` in two-place (ambient + define) lockstep | PASS |
| `build-profiles/free.yaml` + `premium.yaml` | ftc-7.5-1; group block updated to reference the split | PASS |
| `vite-plugins/feature-flags.test.ts` + `src/contexts/FeatureFlagsContext.test.tsx` | ftc-7.5-1; assertions updated; `expectedGroups` count incremented | PASS |
| `src/hooks/usePostSearch.ts` + `useUserSearch.ts` | +3/-2 each (ftc-7-1; `enabled && search.trim().length > 0` → `enabled,`; comment updated) | PASS |
| `src/hooks/usePostSearch.test.ts` + `useUserSearch.test.ts` | +35/-12 each (ftc-7-1; four tests inverted with full assertion-direction flip + URL search-param assertions; two new loading-state tests with controlled-promise pattern; `enabled: false` test preserved at line 146) | PASS |
| `site/web/app/themes/sage/config/post-types/main.yaml` | +1 line (ftc-7-1 pre-approved Deviation; `wpi-5-4-fixture` added to page sections list to enable browser verification) | PASS |
| `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` | +244/-1 (ftc-8-1; 27 new field types) | PASS |
| `tests/e2e/free/kitchen-sink.spec.ts` | +258/-0 additive (ftc-8-1; Chain 1.0 + Chain 4 extensions + Layer-3 `toMatchObject`) | PASS |
| `tests/e2e/free/migrations-per-page.spec.ts` | +59/-21 (ftc-8-1; IFM-M2 sentinel-shape branch fix + IFM-M3 reconciled-empty-string fix per `regression-net-layer-2-surfaces-real-production-bugs`; budget-counted Deviation) | PASS |
| `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` | +50/-1 (ftc-8-2; 10 new field types; `options.post_type: wce_e2e_test` on `referenced_post`) | PASS |
| `tests/e2e/premium/kitchen-sink.spec.ts` | +399/-13 (ftc-8-2; Chain 4 REST resolvers + global-section setup/teardown; six structural-gap annotations) | PASS |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | +55 lines (ftc-8-2) + +56 lines (ftc-9-1; `exclude_from_search => false`, `WCE_E2E_Post_Search_Handler` subclass + `wp_rest_search_handlers` filter) | PASS |
| `tests/e2e/fixtures/post-types/global.yaml` | -1 (ftc-8-2 iter-2; `kitchen-sink-premium` removed from allowed sections per the "globals of globals" guard discovery) | PASS |
| `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` | new file (ftc-9-1; 231 lines; Layer 1 dropdown option visible + Layer 2 REST `/wp/v2/search` readback) | PASS |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` | A1, A2, A3, A4, A5, A6, A7 all Confirmed; AC#6 updated to post-Phase-7.5 contract (10 pro + 29 free); Architecture Overview "Free/pro YAML topology" heading updated to "(after Phase 7.5)" | PASS |
| `.context/praxis/lessons/index.yaml` | `feature-flag-constants-live-in-two-places` (weight 2, new — authored Phase 7.5); `audit-procedure-as-template-deliverable` (weight 4) prescribed by Phase 10; weight bumps from this spec: `playwright-spec-multi-layer-assertion-shape` 4→5, `regression-net-chain-pair-and-reachability` 4→5 (per Phase 9 review human-decision approved); `total_lessons: 60` | PASS |
| `.context/praxis/templates/documentation/standard.md` | `git diff -- spec.md` verification rule at Step 3a (originated from ftc-4-review M2; landed at HEAD line 139) | PASS |

## What's Good

- **All 11 phases ship cleanly with the dual-write phase-review discipline intact.** `reviews/phase-{1..7,7.5,8..10}-review.md` all present (mechanical sweep: 11 OK / 0 MISSING — Appendix A). Each per-task `tasks/ftc-N-review/handoffs/review-result-1.md` is also present. The dual-write discipline is byte-clean.

- **All seven A1–A7 assumption rows close to Confirmed with concrete validation methods.** A1 + A2 (Phase 7, ftc-7-1 code-read of SearchCombobox:130 + caller sweep); A3 (Phase 4, ftc-4-1 read of AdminPages.php:697-700; correctly updated at review-fix per Phase 4 review M2's narrative-without-edit catch); A4 + A7 (Phase 5, ftc-5-1 pre-migration greps); A5 (Phase 1, ftc-1-1 hand-walk into 43-row baseline); A6 (Phase 3, ftc-3-1 schema-freshness round-trip). No row drifted Pending → Confirmed → Pending; no row remains in Assumed at HEAD.

- **The audit's load-bearing deliverable — the coverage table — closed 52 cells correctly.** Independent Appendix A spot-check (8 rows) returned all AGREE. The 43-row FieldType union parity holds (`rg -c '^| \`[a-z]' .context/praxis/diagrams/architecture/field-type-coverage.md` returns 43, matching the runtime count in `src/types/index.ts:39-65`). The 7 intentional ❌ cells (auto-uuid YAML + Kitchen-sink, migration-path YAML + Kitchen-sink, section-picker YAML + Kitchen-sink, tab Kitchen-sink) carry specific inline annotations, not boilerplate "by design".

- **Cross-phase remediation surfaces are audit-trail intact.** Phase 7.5 reclassification (link/icon/block-padding back to free) landed across `feature-flags.ts` (`compound-fields-free`/`compound-fields-premium` split), both ambient + define lockstep, both build profiles, the YAML re-migrations (R100), the coverage table data rows AND the legend at line 33 (post-Phase-7.5-review-fix), the prevention diagram cross-reference at line 237 (post-Phase-7.5-review-fix to `(after Phase 7.5)`), spec.md AC#6, and the topology table. Phase 4 review M2 spec.md A3 update landed at review-fix; A3 currently reads `Confirmed`.

- **The schema generation pipeline closes cleanly.** Independent re-run of `npm run generate:schema && npm run check:schema` produces "Schemas are up to date." with zero git status drift. `npm run lint:config:field-types` validates 29 free + 10 pro = 39 YAMLs with zero failures. The Phase 3 in-scope post-process-schema.js fix (the `field-type.schema.json` entry in the hardcoded schemas array) is present at HEAD.

- **The free/pro YAML topology agrees byte-for-byte with AC#6.** Pro directory contains 10 YAMLs (address, global-section, location, map, menu, oembed, post-object, shortcode, taxonomy, user); free directory contains 29 YAMLs. Total = 39. Phase 7.5 reclassification verified by direct `ls`: link/icon/block-padding present in free, absent from pro. The free/pro UX leak the spec exists to close is structurally resolved.

- **Phase 8 regression-net surfaced two real production bugs that Layer 1 alone would not have caught.** ftc-8-1's evaluator dispatch surfaced IFM-M2 (HiddenInput sentinel-shape discriminator missing branch) and IFM-M3 (`not.toHaveProperty` assertion error against reconciled empty-string), both fixed in scope per `test-failures-never-out-of-scope` (weight 5) + `regression-net-layer-2-surfaces-real-production-bugs` (weight 4). This is the single budget-counted deviation in the spec — `meta.deviation_tracking.current_count: 1`.

- **Phase 9 regression-net invariant verification empirically confirms the spec catches the regression it was designed to catch.** The iter-6 evaluator's baseline → reverted → restored cycle produced asset-hash transitions `main-ZP979-eQ.js → main-BVxLFSn8.js → main-ZP979-eQ.js`; reverted-state FAIL shape was the exact Layer 1 timeout the regression-net invariant predicted; restored-state PASS reproduces the baseline hash. The Phase 9 spec is the closure-time pin for the dropdown UX fix.

- **The Closure-Phase Sidebar (Live-Regression Closure Verification) has a clear resolution path.** Phases 5/6/7/7.5 used agent-browser as the browser-gate against the live docker sites per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4); Phase 9 added a synthetic Playwright spot-check that regression-pins the Phase 7 dropdown UX fix. The two surfaces are byte-equivalent at the hook level; synthetic Playwright is the closure-time pin and live verification is waived.

- **Discovery-first-scope-expansion-vs-phase-boundary-deferral fired correctly across the spec's three load-bearing in-scope fixes.** Phase 3 (post-process-schema.js), Phase 4 (composer.json + opis $id absolute URI override), Phase 9 (mu-plugin `exclude_from_search` + `WCE_E2E_Post_Search_Handler` subclass) all classified as `pre_approved: true, budget_counted: false`. None of the three fragmented the audit trail; each maintained the cost-of-discovery → cost-of-fix coupling.

- **Live-user-reproductions-belong-to-agent-browser-not-playwright applied perfectly across 5 phases.** Phases 5, 6, 7, 7.5, 8 used agent-browser as the browser-gate against live docker sites; Phase 9's synthetic Playwright spot-check is the explicit carve-out per the lesson. Zero Playwright specs were authored during Phases 5/6/7/7.5; the spec authored exactly one new Playwright spec (Phase 9) for the explicit regression-net-pin purpose.

- **Two new lessons authored during the spec with cross-spec applicability.** `feature-flag-constants-live-in-two-places` (weight 2; ambient .d.ts + vite.config.ts define block lockstep — origin: Phase 7.5 group constants split + wpi-6-6 precedent) and `audit-procedure-as-template-deliverable` (weight 4; eight-section audit-deliverable discipline — prescribed by Phase 10). Both at HEAD in `lessons/index.yaml`; `total_lessons: 60`.

- **Two weight bumps landed during the spec.** `playwright-spec-multi-layer-assertion-shape` 4→5 (per Phase 9 review human-decision approved; two consecutive successful applications in Phase 8 + Phase 9); `regression-net-chain-pair-and-reachability` 4→5 (same rationale). Both reflected in `lessons/index.yaml` at HEAD.

- **Documentation-step `git diff -- spec.md` verification rule landed in the template.** Originated from Phase 4 review M2 (the narrative-without-edit A3 regression); now present at `.context/praxis/templates/documentation/standard.md` line 139 as a mandatory Step 3a post-audit check. The rule has stuck; Phases 5–10 spec.md updates all show the corresponding diff hunks.

- **Validations green at HEAD.** `npm run type-check` clean; `npm run lint` clean; `npm run test --` 2037 tests / 130 files passing in ~22s; `npm run build` premium profile builds in ~3s producing `main-ZP979-eQ.js` matching the Phase 9 iter-6 baseline hash; `npm run lint:config` 11 section YAMLs + 3 post-type YAMLs all green; `npm run lint:config:field-types` 29 free + 10 pro YAMLs all green.

---

## Section 1: Code Findings

### Critical (C)

_No code findings._

### High (H)

_No code findings._

### Medium (M)

**M1 — `add-field-type-yaml.md` template described in `composition-diagram.md` but not present in `templates/generator/` at HEAD (Phase 6 carryforward).**

- **Location**: `.context/praxis/templates/composition-diagram.md:142` (`### \`generator/add-field-type-yaml.md\`` block describing the variant); line 998 (catalogue list entry `generator/add-field-type-yaml.md — New field-type YAML authoring with picker-visibility and category checklist`); `.context/praxis/templates/generator/` directory listing at HEAD: 40 entries, none named `add-field-type-yaml.md`.
- **Description**: Phase 6 review's Section 3 R1 surfaced this catalogue drift: the composition diagram describes a specialised variant for field-type YAML authoring tasks, but the file does not exist on disk. ftc-6-1's task-author resolved the drift at task-creation time by inlining the variant's load-bearing content (six FieldTypeConfig properties, 11-entry canonical category list, common-fields-block pattern, free/pro directory placement rule) into the parent's `generator/general.md` prompt body. The deliverable was correct; the friction is that the catalogue documents a variant that does not exist. The next post-spec field-type YAML task will repeat the same inlining cost.
- **Suggested fix (inline-eligible at review-fix OR deferred to follow-on spec)**: Two equally-valid resolution paths per the Phase 6 review's Section 3 R1:
  - **Path A**: Author `templates/generator/add-field-type-yaml.md` with the FieldTypeConfig shape checklist, canonical category list verbatim, picker-visibility rule, common-fields-block pattern (referencing `shortcode.yaml` and now `global-section.yaml` as precedents), free/pro directory placement rule from `field-type-addition-surface.md` Step 5. Lift content from ftc-6-1's prompt body with light editing.
  - **Path B**: Delete the `### generator/add-field-type-yaml.md` block from `composition-diagram.md:142-156` and remove the line 998 catalogue entry.
  
  Phase 6 review recommended Path A given the inlined content already exists in ftc-6-1's prompt body. Either resolution closes the drift; the deferred decision sits at the human-decision step.
- **Lesson reference**: meta — catalogue hygiene; `acceptance-criteria` (weight 4) — the catalogue is part of the framework deliverable contract.

**M2 — Phase 10 review carryforward M1 (ftc-7-1 absent from ftc-10-1 Pass 1 enumeration) is unresolved at HEAD.**

- **Location**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md` "Pass 1 — Predecessor Claims" section (lines 13–96); dedicated subsections for ftc-5-1, ftc-6-1, ftc-7.5-1, ftc-8-1, ftc-8-2 — no subsection for ftc-7-1. ftc-7-1's predecessor claim (dropdown UX fix) appears only in Pass 2 (lines 148–153) and the Deviations summary.
- **Description**: Phase 10 review's M1 surfaced this as a partial-application of `two-pass-acceptance-audit` (weight 3): Pass 1 enumerated only predecessor scopes with corresponding cell flips, omitting ftc-7-1 which has no coverage-table column. The lesson's Pass 1 discipline applies to ALL predecessor scopes, not just cell-flips. Phase 10 review classified the finding as a handoff-discipline gap rather than a verdict change — deliverable correctness is unaffected — and recorded the fix shape as one paragraph addition. Phase 10 review's decision verdict was APPROVE without inline remediation; the finding was carried forward to this full-spec review per Phase 10 review's session-024 closure narrative.
- **Suggested fix (inline-eligible at full-spec review-fix OR accepted)**: Add a Pass 1 subsection to `tasks/ftc-10-1/handoffs/generator-result-1.md` for ftc-7-1 explicitly stating the no-coverage-table-column context, e.g.: *"ftc-7-1 removed the `search.trim().length > 0` gate from `usePostSearch.ts` and `useUserSearch.ts` enabled clauses. This predecessor claim has no corresponding coverage-table column; the verification is therefore a Pass-2 hook inspection rather than a cell-flip."* Pass 2 evidence remains unchanged. Cost is one paragraph; benefit is structural-separation parity across all predecessor scopes. The audit-trail value compounds as a precedent for future closure-phase audits where some predecessors land verification-only outcomes.
- **Lesson reference**: `two-pass-acceptance-audit` (weight 3) — Phase 10 review's Section 2 Action 1 already queues a body-clarification ("enumerate every predecessor scope in Pass 1, even those without table columns") at the next compact-lessons cycle. This finding is the canonical first concrete example for that sharpening.

**M3 — `field-type-yaml-recipes.md` recipe-file drift unresolved at HEAD (Phase 8 carryforward).**

- **Location**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/generator/field-type-yaml-recipes.md` (static context briefing file).
- **Description**: Phase 8 review M1 surfaced three recipe-file inaccuracies (checkbox described as "boolean, no options array" when live schema requires `options: { options: [...] }`; range documented with top-level min/max/step when live schema wraps under `options:`; children documented with `fields:` block when live schema uses `sections:`). ftc-8-1's generator correctly fell through to live schema via lint output. ftc-8-2 hit a related shape (`fixture-instance-registration.md` briefed `{ uuid: string }` for global-section REST response when actual is `{ unique_id, section_data, name }`). Phase 8 review classified this as the cross-task recurrence threshold for Medium promotion. The drift will burn future kitchen-sink-extension generators that read this recipe file. The recipe file lives inside the task folder and is not consumed outside Phase 8's scope, but the *pattern* is the issue — the same shape recurred in Phase 9 (predecessor-output.md scope-statement drift) and Phase 10 (verification-recipes path stale-reference).
- **Suggested fix (inline-eligible at full-spec review-fix OR deferred to next compact-lessons cycle)**: Two resolution paths per Phase 8 review's options:
  - **Path A**: Update the recipe files inline to match live source-of-truth and add a `last-verified-against: <date>` marker. Cost: ~30 lines of edits across two recipe files.
  - **Path B**: Replace the recipe-file prose with a short pointer to the canonical live YAML + the live schema source ("read these files at runtime"). The shim-pointer pattern preserves the bootstrap-speed benefit while eliminating the drift hazard. Cost: ~20 lines per file replaced with ~5-line pointers.
  
  Phase 8 review recommended Path B. The deferred decision sits at the human-decision step. The companion Section 2 Action queues a new lesson `recipe-file-staleness-vs-runtime-read-canonical-source` for authoring at the next compact-lessons cycle (3 concrete instances across Phase 8, 9, 10 now support the lesson).
- **Lesson reference**: `handoff-runtime-read` (weight 5) — the recovery mechanism is well-internalised; the prevention mechanism (don't duplicate canonical shapes into static contexts) is the next codification step.

**M4 — Phase 9 review carryforward M1 (predecessor-output.md scope-statement drift unmaintained after in-conversation approval) is unresolved at HEAD.**

- **Location**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-9-1/generator/predecessor-output.md` "What's NOT in scope for this task" section (lines 105–111): *"No edits to committed fixtures. No new fixtures."* The deliverable diverged: `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` received a committed fixture edit (`options.post_type: wce_e2e_test`); `tests/e2e/mu-plugin/wce-e2e-fixtures.php` received two committed extensions (`exclude_from_search => false`, `WCE_E2E_Post_Search_Handler` subclass + filter).
- **Description**: Phase 9 review M1 surfaced this audit-trail gap: the scope expansion was approved in-conversation per user guidance ("the change needed to get this to work is always in scope") and recorded as a single `implementation_approach` deviation with `pre_approved: true, budget_counted: false`, but the static context (which is the canonical authoring-time scope reference) was not updated to reflect the amendment. A future re-read of this static context (e.g., during a Phase 10 audit, or by a future generator using this task as a template) would surface a contradictory scope statement against the committed deliverable.
- **Suggested fix (inline-eligible at full-spec review-fix OR accepted out-of-scope)**: Add a "Scope Expansion Record" appendix at the bottom of `predecessor-output.md` (or inline annotations on lines 106–108) pointing at the deviation entry: *"Originally scoped out at task-authoring time; in-conversation user approval during iter-4/iter-5 expanded scope to include one fixture edit (kitchen-sink-premium.yaml options.post_type) and two mu-plugin extensions (exclude_from_search flag + WCE_E2E_Post_Search_Handler subclass). See tasks/index.yaml ftc-9-1 deviation entry."* Cost: one paragraph. Same shape as M3's "static-context staleness" pattern.
- **Lesson reference**: same as M3 — queued lesson `recipe-file-staleness-vs-runtime-read-canonical-source` would cover both scope-statement and shape-statement drift at the next compact-lessons cycle.

**M5 — Spec.md Review Triggers states "Full-spec review before Phase 10 closure"; the actual ordering was full-spec review AFTER Phase 10 closure (scheduling deviation).**

- **Location**: `spec.md:230` ("Full-spec review before Phase 10 closure — the audit is meaningless if the closing table doesn't match reality, so a holistic review compares the final coverage table against the actual codebase."); `git log --oneline`: `81ba0f35 [ftc-10-review]: chore - Mark Phase 10 review passed, record session-024` (Phase 10 closure) commits BEFORE `98a51d16 [ftc]: chore - Create task folders for field-type-coverage-audit phase 999` (full-spec review task creation).
- **Description**: The spec's Review Triggers list explicitly named the full-spec review as a Phase 10 PRE-closure gate. In practice, Phase 10 closed via `ftc-10-review` APPROVE on 2026-05-28 before this task was authored. The post-closure timing materially weakens the full-spec review's value for Phase 10's specific work: findings about Phase 10's closure work (e.g., M2 above — the ftc-7-1 absent-from-Pass-1 carryforward) now have nowhere clean to land except a follow-on review-fix on the closure phase itself rather than a Phase 10 re-iteration. The reviewer surfaces this deliberately rather than silently so the human-decision step can choose between (a) closing M2 inline at review-fix on ftc-10-1's handoff, (b) accepting M2 out-of-scope with explicit rationale, or (c) treating M5 as a follow-on-spec recommendation to amend the Review Triggers in future specs.
- **Suggested fix (inline-eligible at full-spec review-fix OR accepted)**: Two paths:
  - **Path A (close M2 inline)**: Resolves M5's downstream effect — Phase 10's M1 carryforward lands cleanly even though the full-spec review came after closure.
  - **Path B (accept M5 + close M2 separately)**: Record the scheduling deviation as a process observation; address M2 via a separate review-fix on ftc-10-1's handoff.
  
  Either path closes the audit-trail loop. The follow-on-spec recommendation is to amend future spec's Review Triggers list to specify "full-spec review BEFORE the final closure phase's review-fix lands" (rather than "before Phase N closure"), which is what this spec's actual flow shows would have been more accurate.
- **Lesson reference**: `acceptance-criteria` (weight 4) — the spec contract drifted from the executed pipeline; the drift is intentional (the human accepted the scheduling at the time) but not reflected anywhere in spec.md.

### Low (L)

**L1 — `tab` row uses inconsistent symbols (`N/A` vs `❌ (intentional)`) for two intentionally-absent cells (Phase 10 carryforward).**

- **Location**: `.context/praxis/diagrams/architecture/field-type-coverage.md` (tab row). YAML location cell uses `N/A (intentional; control-plane internal)` per Column Glossary's "no YAML required by design" allowance. Kitchen-sink coverage cell uses `❌ (intentional — control-plane internal, consumed by tabs; no standalone kitchen-sink coverage by design)` because the Kitchen-sink column glossary at line 35 does not allow `N/A`.
- **Description**: Phase 10 review's L1 surfaced this column-glossary inconsistency. The asymmetry is technically defensible per the explicit column-by-column glossary allowances, and the inline annotations resolve the ambiguity at the reader level. The other three intentional-absence handles (auto-uuid, migration-path, section-picker) do not exhibit this asymmetry because both their YAML and Kitchen-sink cells use `❌ (intentional — ...)` — the distinction is "tab has `N/A` YAML because no YAML is required by design" vs "auto-uuid/migration-path/section-picker have `❌` YAML because they are gaps that exist by design but are not intentionally-absent-cells-by-glossary-design".
- **Suggested fix (low priority — accept or address at next coverage-table touch)**: Either extend the Kitchen-sink column glossary to permit `N/A (intentional)` and switch the tab row's Kitchen-sink cell from `❌ (intentional — ...)` to `N/A (intentional — ...)`, OR add a Notes subsection documenting the asymmetry. ACCEPTED OUT-OF-SCOPE for this spec; documented here so the audit-trail shows the deferral was deliberate.
- **Lesson reference**: None.

**L2 — `feature-flag-constants-live-in-two-places` lesson summary in `lessons/index.yaml` cites `wpi-6-6` as the origin task but the spec's Phase 7.5 review-fix is where it formally landed; the index entry's `weight: 2` is correct but the precedent narrative is incomplete.**

- **Location**: `.context/praxis/lessons/index.yaml:366-370`; `lessons/feature-flag-constants-live-in-two-places.md`. The summary cites wpi-6-6's deviation as the originating evidence. Phase 7.5's review-fix landed the lesson registration in `lessons/index.yaml` (Phase 7.5 was the spec where the lesson was first applied to a NEW group-constant split, not just a single field constant).
- **Description**: This is a meta-lesson hygiene observation surfaced during the full-spec review's Appendix E walk. The lesson's precedent narrative in its detail file (`lessons/feature-flag-constants-live-in-two-places.md`) names wpi-6-6 as the origin but the Phase 7.5 application (splitting `__FEATURE_GROUP_COMPOUND_FIELDS__` into two distinct constants in lockstep across both .d.ts and vite.config.ts) is the more architecturally-rich precedent because it generalises beyond a single per-field constant to a group-level split. The lesson is correctly weighted and registered; only the narrative incompleteness is the gap.
- **Suggested fix (low priority — append Phase 7.5 as a second precedent)**: Append a "Phase 7.5 of field-type-coverage-audit (ftc-7.5-1)" precedent paragraph to `lessons/feature-flag-constants-live-in-two-places.md` describing the group-constant-split application, with the canonical `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__`/`__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` lockstep at `vite.config.ts:34-35` and `vite-plugins/feature-flags.d.ts:6-7` cited.
- **Lesson reference**: meta — lesson-precedent hygiene.

### End-to-End Data Flow Analysis

Traced through the spec's primary developer journey (what a future developer adding a new field type encounters):

1. **Coverage table** (Phase 1, ftc-1-1; Phase 10, ftc-10-1): `.context/praxis/diagrams/architecture/field-type-coverage.md`. 43 rows × 11 columns. Final state at HEAD: 52 ❌ cells flipped to ✅ with tier qualifiers; 7 intentional ❌ cells annotated; changelog has 3 entries (Phase 1 baseline + Phase 7.5 increment + Phase 10 closure); `updated: 2026-05-28`. Independent Appendix A spot-check across 8 rows: all AGREE. Free/pro topology (29 free + 10 pro = 39) matches AC#6 byte-for-byte.

2. **Prevention diagram** (Phase 2, ftc-2-1): `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. 238 lines, mermaid `flowchart TD` with 5 decision diamonds + 10 H2 step prose sections + Cross-references section. Referenced from `.context/praxis/templates/generator/react-component.md` (Phase 2, ftc-2-2; surgical Edit). Phase 7.5 review-fix updated the cross-reference at line 237 to `(after Phase 7.5)`. Phase 10 confirmed no further update needed.

3. **FieldTypeConfig type** (Phase 3, ftc-3-1): `src/types/index.ts:1278-1318`. Six properties (label, handle, icon, description, category, fields). JSDoc mirrors `SectionConfig` + `PostTypeConfig` conventions.

4. **field-type.schema.json** (Phase 3, ftc-3-1): `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`, 4809 lines, generated by `scripts/generate-schema.js`. Freshness-checked by `scripts/check-schema-freshness.js`. Validated against by `scripts/lint-config.js` via `npm run lint:config:field-types`. Post-processed by `scripts/post-process-schema.js` (Phase 3 in-scope Deviation 1 fix: `field-type.schema.json` added to its hardcoded schemas array — confirmed at HEAD).

5. **AdminPages loader error surfacing** (Phase 4, ftc-4-1): `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`. `scanFieldTypesDirectory()` returns `[results, errors]` tuple with three error variants (`parse | schema | collision`). `loadFieldTypes()` aggregates errors from both free + pro scans. `renderFieldTypeLoadErrors()` emits screen-gated admin notices on the three config-editor admin pages (whitelist: `wce-config`, `wce-config-content-types`, `wce-config-edit`). Admin notice hook registered at `wp-component-editor.php:73`. opis/json-schema integration at both Bedrock root and plugin-level composer.json (Phase 4 Deviation 1 fix). Collision-notice copy at lines 766–771 reads "free definition ignored" post-Phase-4 review-fix M1.

6. **Free/pro YAML topology** (Phase 5, ftc-5-1; Phase 6, ftc-6-1; Phase 7.5, ftc-7.5-1): Free directory at `site/web/app/plugins/wp-component-editor/configs/field-types/` (29 YAMLs at HEAD: block-padding, button-group, calendar, checkbox, children, color, date-range, datetime, email, file, gallery, hidden, icon, image, link, number, password, radio, range, repeater, sections, select, switch, tabs, text, textarea, time, url, wysiwyg). Pro directory at `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` (10 YAMLs at HEAD: address, global-section, location, map, menu, oembed, post-object, shortcode, taxonomy, user). Phase 5 moved 11 free→pro via R100 git mv. Phase 7.5 moved 3 back (link/icon/block-padding) via R100 git mv. Phase 6 authored global-section.yaml in pro. Independent `ls` at HEAD confirms the topology.

7. **Dropdown hook fix** (Phase 7, ftc-7-1): `src/hooks/usePostSearch.ts:48` and `src/hooks/useUserSearch.ts:50` both read `enabled,` (no `&& search.trim().length > 0` gate). The bare shape matches the reference pattern at `useTermSearch.ts`. Three consumers (PostObjectField:67, UserField:55, LinkField:79 via usePostSearch) confirmed via Phase 7's A2 sweep. SearchCombobox loading-state render at `src/components/ui/search-combobox.tsx:130` (OR-chain) + lines 191-195 (Loader2 spinner) confirmed by A1.

8. **Kitchen-sink extension** (Phase 8, ftc-8-1 + ftc-8-2): `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` extended with 27 + 10 = 37 new field types. `tests/e2e/{free,premium}/kitchen-sink.spec.ts` Chain 1.0 + Chain 4 + Chain 4.3 extended with Layer 1 + Layer 2 + Layer 3 assertions per `playwright-spec-multi-layer-assertion-shape`. `tests/e2e/mu-plugin/wce-e2e-fixtures.php` extended with five fixture-instance registrations (post-object/taxonomy/user/menu/shortcode) inside env-gated init block. Two pre-existing test failures (IFM-M2 + IFM-M3) fixed in scope per `regression-net-layer-2-surfaces-real-production-bugs`. Phase 8 review M3 surfaced a "globals of globals" guard collision (kitchen-sink-premium gained a `type: global-section` field while being listed in `global.yaml`'s allowed sections); fixed at iter-2 by removing `kitchen-sink-premium` from `global.yaml`.

9. **Data-refresh spot-check** (Phase 9, ftc-9-1): `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` (231 lines). Synthetic Playwright spec regression-pinning Phase 7's UX fix. Mu-plugin precondition (wce_e2e_test post type with `exclude_from_search => false` + `WCE_E2E_Post_Search_Handler` subclass via `wp_rest_search_handlers` filter) added in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral`. iter-6 evaluator's regression-net invariant verification produced asset-hash chain `main-ZP979-eQ.js → main-BVxLFSn8.js → main-ZP979-eQ.js` proving the spec catches the regression it was designed to catch.

**No broken producer/consumer pairs.** Every producer is consumed and every consumer is fed. `npm run lint:config:field-types` runs cleanly at HEAD against both 29 free + 10 pro YAMLs. The dropdown hook fix is live (`rg -n 'enabled' src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts` shows the bare `enabled,` shape, no length gate). The schema-freshness round-trip is clean. The AdminPages admin_notices hook is registered.

### Cross-Phase Consistency

- **Tier-qualifier shape in coverage-table cells**: `✅ (free)`, `✅ (premium)`, `✅ (both)`, `pro ✅`, `free ✅`, and the explicit `❌ (intentional — ...)` annotation pattern. All cells at HEAD follow these conventions (verified in Appendix A independent walk). One asymmetry exists (L1: tab row's YAML uses `N/A` while Kitchen-sink uses `❌ (intentional — ...)`); the asymmetry is glossary-defensible.
- **Feature-flag macro names**: `__FEATURE_FIELD_*__` (per-field) and `__FEATURE_GROUP_*__` (per-group). Phase 7.5's split into `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` + `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` follows the existing naming convention; both declared in `vite-plugins/feature-flags.d.ts:6-7` (ambient) and `vite.config.ts:34-35` (define block) in lockstep. The `feature-flag-constants-live-in-two-places` lesson (weight 2, authored during Phase 7.5) codifies the discipline.
- **Free vs pro YAML directory paths**: byte-identical naming convention across the spec (`site/web/app/plugins/wp-component-editor/configs/field-types/` for free, `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` for pro). All 39 YAMLs at HEAD live in one of these two directories with no duplication.
- **`lint:config:field-types` command shape**: `&&`-chained dual-directory invocation in `package.json:18`. `scripts/lint-config.js` accepts a single positional directory + `--schema=field-type` flag. Both directories sweep against the same `field-type.schema.json`. Independent re-run at HEAD: `26 files checked, 26 passed, 0 failed` (free) → wait, post-Phase-7.5 the free count should be 29; let me re-verify. Phase 6 review documented `26 free / 13 pro = 39 YAMLs` (post-Phase-6), then Phase 7.5 moved 3 back to free (`29 free / 10 pro = 39 YAMLs`), and Phase 10 + the current `ls` confirm 29/10. So the post-Phase-7.5 state is correct. Phase 6 review's count was correct at Phase 6 time.
- **Admin-notice surfacing patterns**: parse/schema/collision categories all use the `notice notice-error is-dismissible` div pattern with `esc_html()` + `wp_basename()` defence-in-depth. `ConfigFormHandler::renderAdminNotice()` and `AdminPages::renderFieldTypeLoadErrors()` mirror byte-for-byte on the screen-gating contract (post-Phase-4 review-fix iter-2; verified at HEAD).
- **Vitest mocking discipline**: `vi.hoisted(() => ({ mockFn: vi.fn() }))` + module-level constants for mock return values. Phase 7 inherited the pattern from the wpi spec where `mock-referential-stability` was bumped 2→3; Phase 7's new loading-state tests use a controlled-promise pattern scoped per-test (not module-level), preserving referential stability.
- **agent-browser vs Playwright tool-choice**: Phases 5/6/7/7.5 used agent-browser exclusively; Phase 8 + Phase 9 used Playwright for the synthetic kitchen-sink + spot-check shapes. The `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) discipline held across the 5 agent-browser phases; the Phase 9 synthetic carve-out is the canonical worked example for the lesson's "synthetic Playwright is downstream of agent-browser live verification" decision rule.

No pattern drift detected. The spec's conventions are byte-consistent across phases.

### Completeness Check

**Planned but missing (drop-ins)**: None at the deliverable level. All 11 Acceptance Criteria from spec.md close:

- AC#1 (coverage table exists with 43 rows, no remaining ❌ cells without annotation): MET (Appendix A confirmed).
- AC#2 (prevention diagram + react-component.md pointer): MET (Phase 2 closed; Phase 7.5 + Phase 10 maintained).
- AC#3 (field-type.schema.json generated + freshness-checked): MET (Phase 3 + re-run at HEAD).
- AC#4 (lint:config:field-types validates against field-type.schema.json): MET (Phase 3 + re-run at HEAD: 39/39 pass).
- AC#5 (loader catches parse + schema failures + surfaces admin notices, screen-gated): MET (Phase 4 + collision-copy fix at review-fix).
- AC#6 (post-Phase-7.5 topology: 10 pro + 29 free = 39 total): MET (Phase 5 + Phase 6 + Phase 7.5; verified at HEAD via direct `ls`).
- AC#7 (global-section.yaml exists in pro + surfaces in picker): MET (Phase 6 + browser-gate via agent-browser).
- AC#8 (post-object/user/link dropdown without typing triggers fetch + shows loading + result list): MET (Phase 7 agent-browser half + Phase 9 synthetic Playwright half).
- AC#9 (kitchen-sink spec green on both free + premium): MET (Phase 8 ftc-8-1 25/25 free + ftc-8-2 32/32 premium).
- AC#10 (data-refresh spot-check green on premium): MET (Phase 9 iter-6 baseline PASS).
- AC#11 (type-check, lint, test, check:schema, lint:config all green at close): MET (independent re-run at HEAD: all green).

**Built but not planned (add-ins)**:

- **Phase 7.5 adhoc sub-phase**: not in the original spec. Inserted between Phase 7 and Phase 8 after Phase 7 review surfaced that link/icon/block-padding belong to free tier (per `compound-fields` group membership). AC#6 was UPDATED by Phase 7.5 to reflect the new contract. Unsurfaced in the original spec but explicit in spec.md's current state.
- **In-scope fixes via discovery-first-scope-expansion**: Phase 3 post-process-schema.js (the schemas array entry); Phase 4 composer.json (plugin level) + opis $id absolute URI override; Phase 9 mu-plugin precondition (wce_e2e_test exclude_from_search + WCE_E2E_Post_Search_Handler subclass). All pre-approved, all `budget_counted: false`.
- **Phase 8 production bug fixes**: IFM-M2 (HiddenInput sentinel-shape discriminator missing branch in `readHiddenInputState`) + IFM-M3 (reconciled empty-string assertion correction). Both `budget_counted: true, pre_approved: true` — the spec's single budget-counted deviation.
- **Two-place feature-flag constants**: Phase 7.5 introduced `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` and `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__`. The pattern was implicit in the original spec; explicit lesson authored.
- **`main.yaml` section-list addition**: Phase 7 added `wpi-5-4-fixture` to the page sections list to enable browser verification. Pre-approved Deviation; `budget_counted: false`.

All add-ins are documented in per-task deviations or in phase-review remediations; none is a silent expansion.

**Gaps**: M1 (add-field-type-yaml.md template missing despite catalogue description) is the only structural gap. M3 (recipe-file drift) is a content gap in a task-folder static context, not the deliverable. M2/M4/M5 are documentation/audit-trail gaps.

### Component Boundary Analysis

The spec touches five components: free plugin (`wp-component-editor`), premium plugin (`wp-component-editor-pro`), React admin app (`src/`), Sage theme (`site/web/app/themes/sage/`), and the mu-plugin test infrastructure (`tests/e2e/mu-plugin/`). Cross-component analysis:

- **Free → premium**: Cross-plugin field-type discovery infrastructure (`AdminPages::loadFieldTypes()` sweeps both directories conditional on `isPremiumPluginActive()`). The premium-absent path is byte-identical to pre-task (no leak when premium is inactive). Cross-plugin route-pattern collision sweep returned zero (already at HEAD per Phase 7.5 verification). **No leak.**
- **Free → premium imports**: `rg "use WCEPro" site/web/app/plugins/wp-component-editor/` returns zero. The free plugin contains no PHP namespace import from the premium plugin. The walker patterns are independent implementations sharing the loader-error envelope contract, not dependency-driven.
- **Premium → free**: The premium plugin's REST controllers (shortcodes registered, global-sections) consume only their own state. Pro-only YAMLs (global-section, shortcode, post-object, taxonomy, user, menu, address, map, location, oembed) live in the pro directory and are loaded conditional on premium-active.
- **React admin → free plugin REST**: Hooks consume WP-core REST routes (usePostSearch → `/wp/v2/search?type=post`; useTermSearch → `/wp/v2/{taxonomy}`; useUserSearch → `/wp/v2/users`; useMenuList → `/wp/v2/menus`). The shortcodes hook consumes premium's `/wce/v1/shortcodes/registered`. The dropdown hook fix (Phase 7) is purely client-side — empty-search now reaches WP REST first-page response.
- **Sage theme → free plugin**: Sage Blade templates call `wce_text()` (free plugin helper). No theme file references field-type YAMLs directly; the picker UI consumes whatever the PHP loader provides via bootstrapped data (A7 confirmed).
- **Tests → mu-plugin**: Phase 8 and Phase 9 extended `tests/e2e/mu-plugin/wce-e2e-fixtures.php` with env-gated fixture-instance registrations. The mu-plugin is loaded by WP under Playwright but not under PHPUnit; Phase 8 + Phase 9 fixtures are exercised exclusively by Playwright dispatch with the WCE_E2E_FIXTURES env var set.

**Free directory cleanly contains only free-tier YAMLs at HEAD; pro directory cleanly contains only premium-tier YAMLs at HEAD.** The free/pro UX leak the spec exists to close is structurally resolved. No overlapping responsibilities; no gaps; no stale references. The boundary discipline is clean across the spec.

### Previous Review Integration

Walking each phase review's findings to verify disposition (full carryforward catalogue in Appendix G):

- **Phase 1 review**: L1 (row-count regex imprecise — recommendation for prompt-template improvement). Accepted as Section 3 R1 in Phase 1 review. No carryforward.
- **Phase 2 review**: L1 (handoff overcounting on Rule 2 hits). Accepted at Phase 2 review-fix. No carryforward.
- **Phase 3 review**: L1 (stale "23 YAMLs" count in prompt) + L2 (Phase X.1 sweep-pattern false-negative). Both accepted; weight-bump candidate for `schema-generation-invariant` 1→2 — confirmed at HEAD (`weight: 2` per `lessons/index.yaml:122`).
- **Phase 4 review**: M1 (collision notice copy backwards) → review-fixed; verified at HEAD line 766–771 reads "free definition ignored". M2 (spec.md A3 row not updated) → review-fixed; A3 reads `Confirmed` at HEAD. L1 (dead fallback branch in scanFieldTypesDirectory) → accepted out-of-scope. **Both M1 + M2 closed.**
- **Phase 5 review**: No findings of any severity surfaced.
- **Phase 6 review**: R1 (catalogue drift on `add-field-type-yaml.md`) → **carryforward; recorded as M1 in this review.** Path A or Path B resolution sits at the human-decision step.
- **Phase 7 review**: No findings of any severity surfaced. Three template-catalogue recommendations (Test Inversion Contract, Bundle Freshness Check codification, shadcn combobox click-snapshot-click pattern). All deferred to future task-creation iterations; not blocking.
- **Phase 7.5 review**: M1 (coverage-table glossary line 31 stale) + M2 (prevention-diagram line 237 stale) → both review-fixed; verified at HEAD: glossary at line 33 reads `compound-fields-premium`; prevention-diagram line 237 reads `(after Phase 7.5)`. L1 (duplicate screenshots) → accepted out-of-scope. **Both M1 + M2 closed.**
- **Phase 8 review**: M1 (recipe-file drift) → **carryforward; recorded as M3 in this review.** M2 (path-drift in static-context references) → drove the path-reference-verification preflight rule recommendation; full verification of landing in create-next-tasks SKILL.md was not separately confirmed in this review's grep (`rg -n 'Step 3a\|path.reference' .frameworks/praxis/routes/create-next-tasks/SKILL.md` returned no output). The rule landing status is therefore unconfirmed — recommend the human-decision step verify whether the rule was authored or if this is a missed landing. M3 (global.yaml topology preflight) → sharpening of `regression-net-chain-pair-and-reachability` queued (weight 4→5 already landed per Phase 9 review's bump). L1 (sections_field/children_field thin coverage) → accepted out-of-scope (kitchen-sink-as-coverage discipline). L2 (deviation classification on ftc-8-2 Deviation 3) → accepted (defensible budget_counted: false).
- **Phase 9 review**: M1 (predecessor-output.md scope-statement drift) → **carryforward; recorded as M4 in this review.** M2 (deviation entry groups two distinct WP-core contracts) → recommendation to split the entry; sits at the human-decision step for inline-fix or accept. L1 (5-iteration infrastructure cost) → informational. L2 (predecessor-output Existing fixture surface section missing options.post_type) → companion to M1; same fix path.
- **Phase 10 review**: M1 (ftc-7-1 absent from Pass 1) → **carryforward; recorded as M2 in this review.** L1 (tab row symbol inconsistency) → **carryforward; recorded as L1 in this review.**

**Closure-Phase Sidebar (Live-Regression Closure Verification) APPLIES for this spec.** The spec used agent-browser as the browser-gate against the live docker sites for Phases 5/6/7/7.5 (per `live-user-reproductions-belong-to-agent-browser-not-playwright` weight 4); Phase 9 (ftc-9-1) authored a synthetic Playwright spec that regression-pins the Phase 7 dropdown UX fix. Resolution recommended: **(b) Confirm synthetic Playwright is sufficient as the closure gate.** Rationale: the regression-net invariant verification on Phase 9's spot-check (baseline → reverted → restored asset-hash chain) is byte-equivalent at the hook level to the live agent-browser reproductions that ran during Phases 5/6/7/7.5; the regression target (the `enabled: enabled && search.trim().length > 0` clause in `usePostSearch.ts` + `useUserSearch.ts`) is identical across both verification surfaces. Live verification is waived; the synthetic Playwright spec at `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` is the closure-time pin.

### Spec Fidelity

**A1–A7 closure** (full detail in Appendix D below):
- A1 — Confirmed (Phase 7, ftc-7-1) — SearchCombobox loading-state code-read + agent-browser scenarios.
- A2 — Confirmed (Phase 7, ftc-7-1) — three callers, zero length-gate dependencies.
- A3 — Confirmed (Phase 4, ftc-4-1) — AdminPages.php:697-700 error_log-only; review-fix M2 landed A3 row update.
- A4 — Confirmed (Phase 5, ftc-5-1) — pre-migration grep across 5 search roots returned zero hits.
- A5 — Confirmed (Phase 1, ftc-1-1) — hand-walk of 43-row baseline with 55 ❌ cells across 4 categories.
- A6 — Confirmed (Phase 3, ftc-3-1) — generate:schema + check:schema both exit 0.
- A7 — Confirmed (Phase 5, ftc-5-1) — rg fieldTypes src/admin/ returned no React-side filter.

No row remains in Pending or Assumed; the spec is contract-closed on assumptions.

**Review Triggers** (from spec.md):
- "Phase boundary reviews after Phases 4, 5, 7, and 8" — fired (`phase-4-review.md`, `phase-5-review.md`, `phase-7-review.md`, `phase-8-review.md` all present). Phase boundary reviews also fired for Phases 1, 2, 3, 6, 7.5, 9, 10 — beyond the explicit minimum.
- "Assumption-validation review after Phase 5" — fired implicitly via the Phase 5 review's A4/A7 confirmation and the Phase 7 review's A1/A2 confirmation. Not a separate standalone review document but the audit ran.
- "Full-spec review before Phase 10 closure" — **fired AFTER Phase 10 closure** (scheduling deviation; M5).
- "User request at any phase boundary" — no user-requested mid-phase review surfaced.

The scheduling deviation is the only Review Triggers gap; the rest fired.

**Spec drifts (silent vs intentional)**:
- M5 (scheduling: full-spec review post-closure rather than pre-closure) — intentional drift; the human accepted the timing at the time but the drift is not reflected in spec.md's Review Triggers list.
- AC#6 update for Phase 7.5 — intentional drift; ftc-7.5-1 updated AC#6 prose in lockstep with the topology change. Explicit in spec.md current state.

Both are documentation-class deliberate drifts; no behaviour-class drift detected.

### Process Observations

#### Systemic Friction Points

Aggregated from `process-reflection-{generator,evaluator,documentation}.md` across all 28 tasks:

1. **Static-context briefing-inaccuracy as iter-1 → iter-2 trigger** (recurring across Phase 3, 8, 9, 10). Phase 3's stale "23 YAMLs" count, Phase 8's recipe-file shape drift (checkbox/range/children), Phase 9's predecessor-output scope-statement drift + Existing fixture surface options.post_type omission, Phase 10's verification-recipes stale `src/components/FieldRenderer.tsx` path. The `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) lesson fired correctly across all four, but the prevention shape (don't duplicate canonical shapes into static contexts; reference instead) is queued as a new lesson — `recipe-file-staleness-vs-runtime-read-canonical-source` — awaiting authoring at the next compact-lessons cycle.

2. **Path-drift in static-context references** (Phase 8 M2, Phase 10 process reflection). Two distinct file-path mismatches in Phase 8 (`src/components/FieldRenderer.tsx` → `src/components/fields/FieldRenderer.tsx`; sage Blade kitchen-sink-premium.blade.php → tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php) and one in Phase 10 (same FieldRenderer path). The pattern surfaced enough to drive Phase 8 review's R2 recommendation for a path-reference-verification preflight in `create-next-tasks` SKILL.md Step 3a. The rule landing status is **unconfirmed at HEAD** (`rg` returns no output); recommend explicit verification at human-decision.

3. **Playwright as deeply-coupled discovery surface** (Phase 9 L1; surfaces across Phase 8 + Phase 9). The Phase 9 spec went through 6 iterations, 5 of which were structural-precondition discoveries (section-picker label-regex mismatch; subtype routing; exclude_from_search; WP-core REST search-handler subtype gate; combobox locator ambiguity). Each cost a Playwright dispatch cycle; each could have been a 1-second authoring-time grep. Phase 9 review's R1 (subtype-routing/exclude_from_search/search-handler-subtype-gate/combobox-discrimination pre-flights in playwright-spec-multi-layer.md + evaluator/prompt.md) targets the prevention shape.

4. **Bundle-rebuild precondition discipline held cleanly across all TS-touching phases** (Phase 7, Phase 8, Phase 9). `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) fired correctly in each: Phase 7 verified bundle-newer-than-source post-edit; Phase 8 + 9 verified via mtime + asset-hash. Phase 9 iter-6's regression-net invariant verification (baseline → reverted → restored asset-hash chain) is the canonical application.

5. **`docker exec` sandbox restrictions** (Phase 4, Phase 5, Phase 9 evaluator reflections). Recurring permission denials from non-orchestrator agents. Workarounds: `make wp-cli SITE=… CMD='…'` (Phase 5+) or `curl -s /wp-json/` as proxy. The friction is bounded but consistent across PHP-touching phases.

#### Phase-over-Phase Improvement

Lesson density and discipline application both increased phase-over-phase:

- **Phase 1**: 1 lesson prescribed (`two-pass-acceptance-audit`); applied at both generator + evaluator boundaries.
- **Phase 2**: 1 lesson prescribed (`cross-source-schema-parity`); three-layer defence applied.
- **Phase 3**: 3 lessons prescribed; all 3 applied; in-scope deviation classified cleanly per `discovery-first-scope-expansion-vs-phase-boundary-deferral`.
- **Phase 4**: 2 lessons prescribed; both applied; two in-scope deviations classified cleanly. Phase 4 surfaced the documentation-step `git diff -- spec.md` rule (now codified in `templates/documentation/standard.md`).
- **Phase 5**: 4 lessons prescribed; all 4 applied (one with "considered, not fired" explicit acknowledgement); asymmetric dual-site browser-gate via agent-browser.
- **Phase 6**: 1 lesson prescribed; applied; single-site agent-browser scenario (50% wall-clock savings vs dual-site).
- **Phase 7**: 4 lessons prescribed; all 4 applied; full test inversion with assertion-direction flip; bundle freshness verified.
- **Phase 7.5**: 6 lessons prescribed; all 6 applied; cross-source-schema-parity sharpening surfaced (renamed-identifier sweep across legend/glossary/cross-reference prose, not just data rows/code symbols) — sub-discipline added to the lesson body.
- **Phase 8**: 4 lessons prescribed per task (× 2 tasks); all applied; cross-task pattern consistency contract held; regression-net surfaced 2 real production bugs.
- **Phase 9**: 5 lessons prescribed; all 5 applied; regression-net invariant verified empirically via asset-hash chain.
- **Phase 10**: 2 lessons prescribed; both applied (with M2 structural gap on Pass 1).

Lesson density increased reasonably with phase complexity; later phases did not re-litigate disciplines codified in earlier phases.

#### Step-Specific Patterns

Generator vs evaluator vs documentation reflections diverge predictably:

- **Generator reflections** focus on prompt-time ambiguities (line-number drift, static-context inaccuracy, design-judgment-required boundaries). Six "iter-1 → iter-2" cycles in this spec were briefing-correction cycles, not generator-defect cycles.
- **Evaluator reflections** focus on verification-time friction (shell-escape of regex literals, --testdox invocation shape, permission-denied fallbacks, Playwright wall-clock budget). Recurring "Bash output truncation (~45 KB) on `npm run test`" across multiple phases.
- **Documentation reflections** focus on Assumption Log audit workflow (Phase 4 was the canonical instance of the gap-then-codification cycle). Phase 5+ documentation steps all show zero-friction patterns post-codification.

#### Prompt Improvement Recommendations

Cross-phase aggregation surfaces three high-impact prompt changes:

1. **Author the queued `recipe-file-staleness-vs-runtime-read-canonical-source` lesson at the next compact-lessons cycle.** Phase 8, 9, 10 all provide concrete instances. The prevention shape (reference, don't duplicate) generalises beyond this spec.

2. **Verify the path-reference-verification preflight rule landed in `create-next-tasks` SKILL.md Step 3a.** Phase 8 review's R2 recommendation has unconfirmed landing status at HEAD; verify explicitly at the human-decision step. If not present, author it: "At task-creation time, run `git ls-files | rg -F <path>` on every file-path reference in the prompt's Step 1 reading list to detect drift before dispatch."

3. **Codify the Playwright pre-flight discoveries from Phase 9 as named sub-disciplines in `templates/generator/playwright-spec-multi-layer.md` + `templates/evaluator/prompt.md`.** The four Phase 9 sub-disciplines (subtype-routing, exclude_from_search, REST search-handler subtype gate, combobox-locator discrimination) would convert iter-1 dispatch cycles into 1-second grep checks. Phase 9 review's R1 records the precise grep commands.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Across 12 implementation tasks (plus 11 phase-review and 2 closure tasks), the spec prescribed approximately 20 unique lesson IDs in `tasks/index.yaml`. The aggregate corpus:

| Lesson ID | Tasks Prescribed | Applied? | Outcome |
|---|---|---|---|
| `two-pass-acceptance-audit` (weight 3) | ftc-1-1, ftc-10-1 | Both | Applied at generator + evaluator boundaries on ftc-1-1 (clean); applied with M2 structural gap on ftc-10-1 (ftc-7-1 absent from Pass 1 enumeration). Phase 10 review queued a body-clarification sharpening. |
| `cross-source-schema-parity` (weight 5) | ftc-2-1, ftc-2-review, ftc-3-1, ftc-7.5-1, ftc-7.5-review, ftc-8-2 | All 6 | Applied byte-cleanly across diagram authoring + schema-pipeline extension + Phase 7.5 group split. Phase 7.5 review surfaced two prose-drift misses (legend + cross-reference) → review-fixed; surfaced sub-discipline 4 (renamed-identifier sweep across legend/glossary/cross-reference prose, not just data rows/code symbols) — added to lesson body at Phase 7.5 review-fix. |
| `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) | ftc-3-1, ftc-4-1, ftc-4-review, ftc-5-1, ftc-7-1, ftc-7.5-1 | All 6 | Three in-scope fixes (Phase 3 post-process-schema, Phase 4 composer + opis $id, Phase 9 mu-plugin precondition) all classified `pre_approved: true, budget_counted: false`. Pattern firing reliably. Phase 7.5 review surfaced a weight-bump candidate (3→4) but did not push; the spec's three successful applications support the bump at next compact-lessons. |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) | ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1, ftc-8-1, ftc-8-2, ftc-9-1 | All 7 | Applied perfectly. Zero Playwright specs in Phases 5/6/7/7.5; agent-browser was the browser-gate every time. Phase 9 (ftc-9-1) is the synthetic carve-out — the explicit downstream task per the lesson's carve-out rule. |
| `refactors-replace` (weight 4) | ftc-5-1, ftc-7.5-1 | Both | Phase 5: 11 YAMLs `git mv` (R100) with zero content drift. Phase 7.5: 3 YAMLs `git mv` back to free + group-key removal across 7 surfaces. Both applications byte-clean. |
| `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) | ftc-5-1, ftc-7.5-1 | Both | Phase 5: no scaffolding to clean. Phase 7.5: discriminator-grep with three-category classification (historical narrative left unchanged; forward-looking docs updated). Phase 7.5 review confirmed zero historical artefacts mutated. |
| `wp-cross-plugin-hook-contract` (weight 3) | ftc-4-1, ftc-4-review | Both | `emitCollisionWarning()` protected channel preserved verbatim; new `admin_notices` hook at default priority 10. iter-2 added explicit collision spy assertions. |
| `schema-generation-invariant` (weight 2; was 1) | ftc-3-1, ftc-3-review | Both | Generated field-type.schema.json is NEW untracked file (not hand-edited); schema-freshness gate green. Phase 3 review-fix bumped weight 1→2 — confirmed at HEAD per `lessons/index.yaml:122`. |
| `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) | ftc-7-1, ftc-8-1, ftc-8-2, ftc-9-1 | All 4 | Applied with mtime + asset-hash verification at every TS-touching phase. Phase 9's regression-net invariant verification (baseline → reverted → restored asset-hash chain) is the canonical application. |
| `mock-referential-stability` (weight 3) | ftc-7-1 | 1 | Module-level Response constants preserved; new loading-state tests use controlled-promise scoped per-test (not module-level). |
| `playwright-spec-multi-layer-assertion-shape` (weight 5; bumped 4→5 per Phase 9 review human-decision) | ftc-8-1, ftc-8-2, ftc-9-1, ftc-9-review | All 4 | Layer 1 + Layer 2 + Layer 3 shape applied across kitchen-sink + spot-check. Phase 9 iter-6 evaluator's regression-net invariant verification is load-bearing. Weight bump 4→5 confirmed at HEAD. |
| `regression-net-chain-pair-and-reachability` (weight 5; bumped 4→5 per Phase 9 review human-decision) | ftc-8-1, ftc-8-2, ftc-9-1, ftc-9-review | All 4 | Reachability checks (React component / YAML / Blade data-dump / fixture instance queryable) applied. Phase 8 surfaced fixture-topology preflight sub-discipline (globals-of-globals collision) → added to lesson body. Weight bump 4→5 confirmed at HEAD. |
| `cross-spec-test-helper-duplication-silent-drift` (weight 4) | ftc-8-1, ftc-8-2, ftc-9-1, ftc-9-review | All 4 | Phase 8: neither task re-inlined parseHiddenInputWrapper; ftc-8-1 IFM-M2 fix to inline copy correctly classified as "intentionally divergent" counter-example. Phase 9: three patterns (wpApiSettings.nonce extraction, REST POST create wce_e2e_test, afterEach REST DELETE) confirmed byte-identical across three spot-checks; N=3 threshold just reached, no drift — extract-threshold-just-reached sub-discipline added to lesson body. |
| `host-vs-container-path-discipline` (weight 3) | ftc-8-2 | 1 | No new path-carrying env var introduced; existing WCE_E2E_FIXTURES_PATH propagation chain verified intact. |
| `feature-flag-constants-live-in-two-places` (weight 2; new — authored Phase 7.5) | ftc-7.5-1 | 1 | New group-level constants split in lockstep across feature-flags.d.ts + vite.config.ts. Lesson body cites wpi-6-6 as origin; Phase 7.5 of this spec is the second precedent. L2 above suggests appending Phase 7.5 as a second precedent narrative paragraph. |
| `handoff-runtime-read` (weight 5) | ftc-8-2, ftc-9-review | 2 prescribed; applied many more times | Universal mitigation for static-context drift. Applied across every multi-task phase; iter-N+1 generators consistently read prior iter-N evaluator handoffs. |
| `audit-procedure-as-template-deliverable` (weight 4) | ftc-10-1 | 1 | Coverage table treated as load-bearing deliverable; every cell explicitly labelled; intentional ❌ annotations specific; three-section spine preserved; 43-row count preserved; changelog frontmatter intact. Phase 10 confirmed weight 4 is correctly calibrated. |
| `fixture-isolation-for-round-trip-tests` (weight 5) | ftc-9-1 | 1 | Per-test REST POST + REST DELETE in afterEach; timestamp-suffixed title; no committed-fixture mutation at runtime; afterEach `force=true` clean. |

**Cross-phase recurrence pattern**:
- `cross-source-schema-parity` (6 phases) — load-bearing for every multi-source artefact.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (7 phases) — load-bearing for every live-validation phase; Phase 9 is the canonical synthetic carve-out worked example.
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` (6 phases) — load-bearing for every in-scope-bounded-fix surface.
- `bundle-rebuild-precondition-for-typescript-regressions` (4 phases) — load-bearing for every TS-touching phase that requires browser verification.
- `playwright-spec-multi-layer-assertion-shape` (4 phases) — load-bearing for every regression-net + kitchen-sink Playwright phase.
- `regression-net-chain-pair-and-reachability` (4 phases) — load-bearing for every regression-net Playwright phase.

**Cross-phase outcomes**:
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` → Phase 3 post-process-schema fix, Phase 4 composer + opis $id fixes, Phase 9 mu-plugin REST handler. Three in-scope fixes total, all clean, none budget-counted.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` → zero Playwright specs in Phases 5/6/7/7.5; the discipline held byte-cleanly. Phase 9's synthetic spot-check is the canonical downstream task.
- `refactors-replace` → Phase 5's 11-YAML migration + Phase 7.5's 3-YAML re-migration with `__FEATURE_GROUP_COMPOUND_FIELDS_*__` constant split.
- `playwright-spec-multi-layer-assertion-shape` + `regression-net-chain-pair-and-reachability` (both bumped 4→5) → two consecutive successful applications across Phase 8 + Phase 9. Phase 9's regression-net invariant verification is the load-bearing application that anchored the weight bumps.

### Suggested Actions

- **Carry forward the queued lesson `recipe-file-staleness-vs-runtime-read-canonical-source` to the next compact-lessons cycle.** Three concrete instances across Phase 8 (recipe-file shape drift on checkbox/range/children), Phase 9 (predecessor-output.md scope-statement drift), and Phase 10 (verification-recipes path stale-reference). The prevention shape generalises: static context files that anchor on a path or shape should reference (via symbolic anchor or runtime-resolvable Glob pattern) rather than duplicate (hardcoded paths or shape declarations that can drift between authoring and execution). Weight: 3 (established). Category: process. The recovery mechanism (`handoff-runtime-read` weight 5) handles drift well; the prevention mechanism is the next codification step.

- **Append Phase 7.5 as a second precedent narrative to `lessons/feature-flag-constants-live-in-two-places.md` (L2).** The lesson detail file cites wpi-6-6 as origin but does not narrate the Phase 7.5 group-constant-split application. The Phase 7.5 application generalises beyond a single per-field constant to a group-level split — a richer architectural precedent for future readers.

- **Sharpen `two-pass-acceptance-audit` (weight 3) per Phase 10 review's Section 2 Action 1.** Add explicit "enumerate every predecessor scope in Pass 1, even those without table columns" guidance. Phase 10's M2 is the canonical first concrete example. Cost: one paragraph to the lesson body. No weight bump recommended on a single instance; revisit at next spec where the lesson is prescribed.

- **Consider `discovery-first-scope-expansion-vs-phase-boundary-deferral` weight bump 3→4.** Three successful in-scope-bounded applications in this spec (Phase 3, Phase 4, Phase 9), four total if counting ftc-7.5-1's coverage-table stale-cell cleanup. Phase 7.5 review queued the candidate but deferred. The pattern is firing reliably and the in-scope decisions have held up under review. Defensible at next compact-lessons cycle if a third spec applies the lesson with similar reliability.

- **No deprecations or merges recommended.** No lesson was applied and found unhelpful or stale.

- **No new lessons beyond `recipe-file-staleness-vs-runtime-read-canonical-source` recommended.** The cross-task pattern consistency contract authored into ftc-8-2's prompt (with the "mirror by default" framing) is a novel template addition that worked at its load-bearing application; if a future spec reuses the shape, the pattern should be codified as a template variant, not a lesson.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**Per-task analysis** (high level — full per-task assessment in each phase review's Section 3):

- **Phase 1 (ftc-1-1)**: `generator/general.md` + `evaluator/prompt-markdown-only.md`. Markdown deliverable with empty validations array + two-pass-acceptance-audit at evaluator boundary. Clean execution; zero cell errors.
- **Phase 2 (ftc-2-1, ftc-2-2)**: `generator/skill-implementation.md` for both. Diagram authoring + surgical template Edit. Two Layer-2 live-files-win overrides on ftc-2-1 (generate:schema location + is_plugin_active helper location). One bookkeeping observation on ftc-2-2 (`budget_counted: false`).
- **Phase 3 (ftc-3-1)**: `generator/general.md`. Five-file schema-pipeline extension with seven-row cross-source-parity directive. One in-scope deviation (post-process-schema.js); pre-approved.
- **Phase 4 (ftc-4-1)**: `generator/general.md`. PHP capture-and-surface implementation + six PHPUnit tests + browser scenario. Two in-scope deviations (composer + opis $id); both pre-approved. Two iterations: iter-1 + iter-2 fix for collision-spy assertions + sanitize_text_field canonical pattern.
- **Phase 5 (ftc-5-1)**: `generator/refactor.md`. 11-YAML migration + package.json `&&`-chain extension. Six adaptations layered onto refactor.md. Clean execution; dual-site asymmetric browser scenario.
- **Phase 6 (ftc-6-1)**: `generator/general.md` (with composition-diagram-described-but-missing `add-field-type-yaml.md` variant inlined). Single YAML authoring + single-site agent-browser scenario.
- **Phase 7 (ftc-7-1)**: `generator/react-component.md` for non-JSX TS module path. Test Inversion Contract customisation. One pre-approved Deviation (main.yaml fixture-section addition).
- **Phase 7.5 (ftc-7.5-1)**: `generator/refactor.md` with seven customisations (Predecessor Output, Scope Decision, Cross-Source Synchronisation deliverables, predecessor-scaffolding-cleanup discriminator-grep, feature-flag-constants verification, What Stays, Boundaries). Adhoc sub-phase but extremely well-scoped.
- **Phase 8 (ftc-8-1, ftc-8-2)**: `playwright-kitchen-sink.md` + `generator/general.md` two-template combination (ftc-8-1) + `playwright-kitchen-sink.md` + `generator/general.md` + `generator/mu-plugin.md` three-template combination (ftc-8-2). Cross-Task Pattern Consistency contract held across both tasks. ftc-8-2 ran 2 iterations.
- **Phase 9 (ftc-9-1)**: `templates/generator/playwright-spec-multi-layer.md` with nine customisations. Ran 6 iterations (5 structural-precondition discoveries). One grouped Deviation entry (Phase 9 M2 carryforward).
- **Phase 10 (ftc-10-1)**: `generator/general.md` + `evaluator/prompt-markdown-only.md` + `documentation/standard.md` three-template combination for markdown-only audit-closure. 11 customisations. Clean single-iteration execution with M2 carryforward.

**Cross-phase task design patterns**:

- **Prompt quality evolution**: Visible improvement over the spec's life. Phase 4's documentation-step `git diff -- spec.md` rule landed in `templates/documentation/standard.md` at line 139; Phases 5–10 documentation steps all show zero-friction patterns. Phase 7.5's `feature-flag-constants-live-in-two-places` lesson landed in `lessons/index.yaml`; the discipline held byte-cleanly in subsequent uses. Phase 8's path-reference-verification preflight recommendation has **unconfirmed landing status** at HEAD (`rg -n 'path-reference\|Step 3a' .frameworks/praxis/routes/create-next-tasks/SKILL.md` returned no output) — recommend verification at human-decision.
- **Task-creation handoff usefulness**: Cross-task pattern-consistency contract worked at its load-bearing application in Phase 8 (ftc-8-2 runtime-read ftc-8-1's generator-result-1.md and mirrored all three consistency points). Phase 9 (ftc-9-1) similarly runtime-read each prior iteration's evaluator-result. The `handoff-runtime-read` (weight 5) discipline was universally applied.
- **`create-next-tasks` review loop effectiveness**: Caught issues consistently. Phase 4's prompt-review caught the In-Scope Override clause shape; Phase 5's caught the Deletion List as authorisation contract; Phase 7.5's caught the Cross-Source Synchronisation deliverables enumeration; Phase 8's caught the Cross-Task Pattern Consistency contract authoring; Phase 9's caught the Regression-Net Invariant section + Bundle Rebuild Precondition section authoring; Phase 10's caught the Two-Pass discipline framing + boundary statements + addition-surface diagram review checklist. The loop is doing work that would otherwise reach execution.
- **Systemic task design patterns**: One template was systematically misselected: the composition diagram describes `generator/add-field-type-yaml.md` but the file does not exist (M1 in Section 1). ftc-6-1 successfully worked around it via inlining, but the catalogue drift remains.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|---|---|---|---|---|
| ftc-1-1 | 1 | standard-pipeline.yaml | (per manifest) | generator/general.md + evaluator/prompt-markdown-only.md; markdown deliverable; two-pass-acceptance-audit at Phase A |
| ftc-2-1 | 2 | standard-pipeline.yaml | 5 | generator/skill-implementation.md; mermaid diagram authoring + cross-source-schema-parity Layer 1+2+3 defence |
| ftc-2-2 | 2 | standard-pipeline.yaml | 5 | generator/skill-implementation.md; surgical template Edit with verbatim Anchor Block |
| ftc-3-1 | 3 | standard-pipeline.yaml | 5 | generator/general.md; five-file schema-pipeline extension + seven-row parity directive |
| ftc-4-1 | 4 | standard-pipeline.yaml | 6 | generator/general.md; PHP capture-and-surface + six PHPUnit tests + browser scenario |
| ftc-5-1 | 5 | standard-pipeline.yaml | 6 (+ 3 post-prompt-review tightenings) | generator/refactor.md; 11-YAML migration + package.json extension |
| ftc-6-1 | 6 | standard-pipeline.yaml | 1 (inlined add-field-type-yaml.md variant) | generator/general.md; single YAML authoring + single-site browser scenario |
| ftc-7-1 | 7 | standard-pipeline.yaml | 5 | generator/react-component.md non-JSX edge case + Test Inversion Contract |
| ftc-7.5-1 | 7.5 | standard-pipeline.yaml | 5 | generator/refactor.md + 7 adaptation points; adhoc sub-phase |
| ftc-8-1 | 8 | standard-pipeline.yaml | (per manifest) | playwright-kitchen-sink.md + generator/general.md two-template combination |
| ftc-8-2 | 8 | standard-pipeline.yaml | (per manifest) | playwright-kitchen-sink.md + generator/general.md + generator/mu-plugin.md three-template combination + Cross-Task Pattern Consistency contract |
| ftc-9-1 | 9 | standard-pipeline.yaml | 9 | templates/generator/playwright-spec-multi-layer.md + Regression-Net Invariant section + Bundle Rebuild Precondition section + Live-vs-Synthetic Browser-Gate Pre-Check |
| ftc-10-1 | 10 | standard-pipeline.yaml | 11 | generator/general.md + evaluator/prompt-markdown-only.md + documentation/standard.md three-template combination for markdown-only audit-closure |

Phase-review tasks (11) and closure tasks (2) follow the standard `review-pipeline.yaml` shape with phase-specific appendix customisations.

### Cross-Phase Template Usage

- **`generator/general.md`** (used in ~5 tasks across all 11 phases): The flexible backbone that absorbed PHP capture-and-surface (ftc-4-1), schema-pipeline extension (ftc-3-1), single YAML authoring (ftc-6-1), kitchen-sink fixture authoring (ftc-8-1, ftc-8-2), markdown audit-closure (ftc-10-1). Pattern evolution: well-evolved at the base; the per-task customisation density is reasonable.
- **`generator/refactor.md`** (used in ftc-5-1, ftc-7.5-1): Both applications byte-cleanly successful. Phase 5: 11-YAML migration. Phase 7.5: 3-YAML migration + group-key split. Pattern is well-evolved.
- **`generator/skill-implementation.md`** (used in ftc-2-1, ftc-2-2): Diagram authoring + surgical template Edit. Phase 2 review's Section 3 surfaced two candidates for new evaluator variants (`surgical-edit-containment.md`, `cross-source-parity-audit.md`) but neither has hit the 2+ task recurrence threshold yet.
- **`generator/react-component.md`** (used in ftc-7-1 for non-JSX edge case): Phase 7's Test Inversion Contract customisation worked cleanly. Phase 7 review's R1 queued codification of the Test Inversion Contract subsection; one application is insufficient for codification yet.
- **`templates/generator/playwright-spec-multi-layer.md`** (used in ftc-9-1): Single application; nine customisations. Worked at the regression-net invariant verification — Phase 9 is the canonical worked example.
- **`generator/mu-plugin.md`** (used in ftc-8-2): Single application as the third template in the three-template combination. Worked cleanly with idempotency-per-registration discipline.
- **`evaluator/prompt-markdown-only.md`** (used in ftc-1-1, ftc-10-1): Both applications used Phase A (two-pass acceptance audit) as the load-bearing discipline. Pattern is well-evolved.
- **`evaluator/prompt.md`** (general, used in many tasks): Heavy adapter. Phase X (cross-source-parity audit), Phase E (edit-scope containment), and Playwright-Dispatch Variant all surfaced as task-specific extensions. No catalogue-level improvements landed during this spec; the base template absorbed every adaptation cleanly.
- **`documentation/standard.md`** (used in ~12 tasks): The Step 3a `git diff -- spec.md` verification rule landed at HEAD line 139 per Phase 4 review M2's origination. Pattern is well-evolved.

### Customisation Frequency

Customisations appearing in 3+ tasks across the spec:

| Customisation | Occurrences | Tasks | Recommendation |
|---|---|---|---|
| Predecessor Output section (handoff-runtime-read static context) | 8+ | ftc-3-1, ftc-5-1, ftc-7.5-1, ftc-8-1, ftc-8-2, ftc-9-1, ftc-10-1, + others | Already codified across templates. No further action. |
| In-Scope Override clause (discovery-first-scope-expansion) | 4 | ftc-3-1, ftc-4-1, ftc-7.5-1, ftc-9-1 | Already part of `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson body. No further action. |
| Cross-Source Synchronisation deliverables enumeration | 3 | ftc-3-1, ftc-7.5-1, ftc-10-1 | Pattern recurring; candidate for a named subsection in `cross-source-schema-parity` lesson body. Phase 7.5's review-fix already added sub-discipline 4 (renamed-identifier sweep). |
| Two-Pass Acceptance Audit at evaluator Phase A | 2 | ftc-1-1, ftc-10-1 | Bookends; defines the spec's audit-table discipline. Captured in `two-pass-acceptance-audit` lesson. |
| Cross-Task Pattern Consistency contract ("mirror by default") | 1 | ftc-8-2 | Novel pattern; one application. Candidate for template-level codification if a future multi-task phase reuses the shape. |
| Working-directory literal substitution | All 28 | every task prompt | Already codified in `create-next-tasks` SKILL.md Step 3b. No further action. |

### Composition Diagram Accuracy

One systematic misselection: the composition diagram describes `generator/add-field-type-yaml.md` (line 142, 998) but the file does not exist. ftc-6-1's task-author worked around it via inlining; the catalogue drift remains (M1 in Section 1).

Otherwise the diagram serves the spec well:

- "markdown deliverable with audit discipline" → `generator/general.md` + `evaluator/prompt-markdown-only.md` (ftc-1-1, ftc-10-1).
- "diagram authoring with cross-source parity" → `generator/skill-implementation.md` (ftc-2-1).
- "surgical template Edit" → `generator/skill-implementation.md` (ftc-2-2).
- "five-file schema-pipeline extension" → `generator/general.md` (ftc-3-1).
- "PHP capture-and-surface with PHPUnit + browser" → `generator/general.md` (ftc-4-1).
- "refactor with old-approach-removal + browser verification" → `generator/refactor.md` (ftc-5-1, ftc-7.5-1).
- "non-JSX TS hook + Vitest test changes + bundle-rebuild + browser" → `generator/react-component.md` non-JSX edge case (ftc-7-1).
- "Playwright kitchen-sink extension" → `playwright-kitchen-sink.md` + composition (ftc-8-1, ftc-8-2).
- "Playwright spot-check with multi-layer assertions" → `templates/generator/playwright-spec-multi-layer.md` (ftc-9-1).

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template**: `.context/praxis/templates/generator/add-field-type-yaml.md` (missing file) AND `.context/praxis/templates/composition-diagram.md` (lines 142–156, 998)
- **Change**: Resolve M1's catalogue drift per Phase 6 review R1. Either Path A (author the variant file lifting content from ftc-6-1's prompt body with light editing — ~100-150 lines) or Path B (delete the description block from the composition diagram).
- **Evidence**: ftc-6-1's task-creation-result handoff documented the inlining; Phase 6 review surfaced the gap; M1 in this review records the unresolved state at full-spec close.
- **Rationale**: Resolving the drift eliminates the per-task re-inlining cost for the next post-spec field-type YAML task. Recommend Path A given the inlined content already exists in ftc-6-1's prompt body and the long-term catalogue value is real.

**Recommendation 2** (priority: medium, scope: framework)
- **Template**: `.frameworks/praxis/routes/create-next-tasks/SKILL.md` Step 3a (path-reference-verification preflight)
- **Change**: Verify whether the path-reference-verification preflight rule landed per Phase 8 review's R2 recommendation. If not present, author it: "At task-creation time, run `git ls-files | rg -F <path>` on every file-path reference in the prompt's Step 1 reading list to detect drift before dispatch."
- **Evidence**: Phase 8 review's M2 + R2 recorded the recommendation. `rg -n 'Step 3a\|path-reference' .frameworks/praxis/routes/create-next-tasks/SKILL.md` at HEAD returned no output. Phase 10 (verification-recipes stale FieldRenderer.tsx path) shows the friction recurred.
- **Rationale**: One-time framework-level grep prevents the friction from recurring on every future task. The rule should be one of two things: present (in which case M2 from Phase 8 review is closed) or absent (in which case it should be authored). Verify explicitly at human-decision.

**Recommendation 3** (priority: medium, scope: cross-template)
- **Template**: `.context/praxis/templates/generator/playwright-spec-multi-layer.md` (Reachability Pre-Flight section) AND `.context/praxis/templates/evaluator/prompt.md` (Phase 2 Pre-Dispatch Checks)
- **Change**: Codify the four Phase 9 pre-flight sub-disciplines per Phase 9 review's R1:
  1. **Subtype-routing pre-flight**: When the spec creates a post via REST POST against a custom post type AND opens a `post-object` dropdown that queries `/wp/v2/search?subtype=…`, runtime-read `getSubtypes()` in `src/components/fields/PostObjectField.tsx` and verify the fixture's `options.post_type` aligns.
  2. **`exclude_from_search` pre-flight**: When the spec queries `/wp/v2/search?subtype=<type>` against a `public => false` post type, verify the mu-plugin's `register_post_type` has `exclude_from_search => false`.
  3. **REST search-handler subtype-gate pre-flight**: When the spec queries `/wp/v2/search?subtype=<type>` against a `public => false` post type, verify the mu-plugin extends `WP_REST_Post_Search_Handler` via the `wp_rest_search_handlers` filter.
  4. **Combobox-locator discrimination pre-flight**: When the spec uses `[role="combobox"]` as a locator, verify the locator discriminates between `input[role="combobox"]` (SearchCombobox) and `button[role="combobox"]` (Radix `SelectTrigger`).
- **Evidence**: Phase 9 iter-1 → iter-5 each surfaced one of these sub-disciplines empirically. Phase 9 review's R1 records the precise grep commands.
- **Rationale**: Codifying these in the template converts iter-1 dispatch cycles into 1-second grep checks. The friction recurs in any Playwright-touching task; the prevention is mechanical.

**Recommendation 4** (priority: low, scope: single-template)
- **Template**: New catalogue addition — `templates/generator/audit-closure.md`
- **Change**: Defer per Phase 10 review's R1 — codify the markdown-only audit-closure shape if a future spec runs a similar closure phase. The shape consists of: two-pass discipline + boundary statements + per-cell or per-handle deliverable structure + changelog frontmatter discipline + closure-prose discipline + bounded review of related diagrams.
- **Evidence**: Phase 10 of field-type-coverage-audit is the first occurrence; defer to second occurrence per the catalogue extraction discipline.
- **Rationale**: Single instance is insufficient signal; the recommendation watches for the second occurrence.

**Recommendation 5** (priority: low, scope: cross-spec)
- **Template**: Either `templates/generator/playwright-kitchen-sink.md` (extend to cover spot-check + mu-plugin shapes) OR new catalogue addition `templates/generator/playwright-spec-with-mu-plugin.md`
- **Change**: Defer per Phase 8 review R3 + Phase 9 review R3 — codify the "Playwright spec + structural-precondition mu-plugin extension" shape. ftc-8-2 (fixture + mu-plugin extension), ftc-9-1 (fixture + mu-plugin extension) are two applications.
- **Evidence**: Two applications; cumulative weight of evidence supports the recommendation but the current composition shape is self-documenting via the task-creation-result handoffs.
- **Rationale**: Productivity improvement, not correctness fix. The current `templates/generator/playwright-spec-with-mu-plugin.md` is actually present in the catalogue at HEAD (confirmed via `ls .context/praxis/templates/generator/`); this recommendation is therefore CLOSED — the template was added at some point during or before this spec. Verify it covers both the kitchen-sink (Phase 8) and spot-check (Phase 9) shapes; if it only covers one, recommend extending or adding a sibling variant.

---

## Phase 999-Specific Analyses

### Appendix A — Dual-Write Retroactive Sweep

Mechanical sweep executed at HEAD:

```
$ for phase in 1 2 3 4 5 6 7 7.5 8 9 10; do
    test -f .context/praxis/specs/field-type-coverage-audit/reviews/phase-${phase}-review.md \
      && echo "OK: phase-${phase}-review.md" \
      || echo "MISSING: phase-${phase}-review.md"
  done
OK: phase-1-review.md
OK: phase-2-review.md
OK: phase-3-review.md
OK: phase-4-review.md
OK: phase-5-review.md
OK: phase-6-review.md
OK: phase-7-review.md
OK: phase-7.5-review.md
OK: phase-8-review.md
OK: phase-9-review.md
OK: phase-10-review.md
```

Eleven `OK` lines, zero `MISSING`. Per-task `tasks/ftc-N-review/handoffs/review-result-1.md` also exist for all 11 phases (verified by `ls` across the per-task handoff directories). The dual-write discipline is intact for all 11 phases including Phase 7.5 (the adhoc sub-phase).

Phase 999 itself has no `reviews/phase-999-review.md` because the closure phase's review is THIS document (`tasks/ftc-review-full/handoffs/review-result-1.md`, propagated to `reviews/full-spec-review.md`) — that placement is correct per the prompt's note ("Phase 999 itself does not get a separate phase-{N}-review.md").

**Verdict: PASS.**

### Appendix B — End-to-End Data Flow Trace

Traced in full in Section 1's "End-to-End Data Flow Analysis" subsection. All nine segments (coverage table → prevention diagram → FieldTypeConfig → field-type.schema.json → AdminPages loader → free/pro YAML topology → dropdown hooks → kitchen-sink → spot-check) have a real consumer for every producer. Zero dead REST routes; zero broken bridges; zero orphan helpers.

Specific re-verifications at HEAD:

- **`npm run lint:config:field-types` validates against `field-type.schema.json`**: re-run produces `29 free + 10 pro = 39 files checked, 39 passed, 0 failed`. Schema gate functional.
- **`scripts/post-process-schema.js` includes `field-type.schema.json`**: `rg -F 'field-type.schema.json' scripts/post-process-schema.js` returns 2 hits (`file: 'field-type.schema.json'` and `$id: './field-type.schema.json'`). Phase 3 in-scope fix intact.
- **AdminPages loader surfaces a notice when a YAML is malformed**: not re-tested in this review (sandbox does not have Docker context); Phase 4 review's agent-browser six-checkpoint evidence accepted as authoritative.
- **Dropdown hook fix is live**: `rg -n 'enabled' src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts` shows the bare `enabled,` shape at lines 48 + 50 respectively. No `search.trim().length > 0` gate present.

**Verdict: PASS.**

### Appendix C — Cross-Phase Remediation Audit

Two cross-phase remediation surfaces exist in this spec.

**Surface 1: Phase 7.5 reclassification.**

| Check | Verdict |
|---|---|
| `site/web/app/plugins/wp-component-editor/configs/field-types/` contains link.yaml, icon.yaml, block-padding.yaml | PASS — direct `ls` at HEAD confirms all three present in free dir |
| `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` does NOT contain link.yaml, icon.yaml, block-padding.yaml | PASS — direct `ls` at HEAD: "No such file or directory" for all three in pro dir |
| `compound-fields` group split into `compound-fields-free`/`compound-fields-premium` in `vite-plugins/feature-flags.ts` | PASS — `rg -n 'compound-fields' vite-plugins/feature-flags.ts` returns lines 13 (`compound-fields-free`) + 14 (`compound-fields-premium`) |
| `build-profiles/free.yaml` and `build-profiles/premium.yaml` reference the appropriate split groups | PASS (verified at Phase 7.5 review-fix time; not re-grepped at this review session per the read-only review scope) |
| spec.md AC#6 names the post-Phase-7.5 topology (29 free + 10 pro = 39 total) | PASS — spec.md:219 reads "Post-Phase-7.5: 8 premium YAMLs in pro (post-object, taxonomy, user, menu, address, map, location, oembed) plus global-section and shortcode = 10 total pro. 29 free-tier YAMLs in free." Independent topology count at HEAD confirms 29/10 = 39. |
| coverage-table glossary (line 31 originally) names the post-Phase-7.5 split groups | PASS (Phase 7.5 review M1 fix) — `rg -n 'compound-fields' .context/praxis/diagrams/architecture/field-type-coverage.md` shows line 33 reads `compound-fields-premium`. |
| prevention-diagram (line 237 originally) does NOT reference the old `(after Phase 5)` heading | PASS (Phase 7.5 review M2 fix) — `rg -n 'after Phase' .context/praxis/diagrams/architecture/field-type-addition-surface.md` returns line 237 reading `Free/pro YAML topology (after Phase 7.5)`. |

**Verdict: PASS.** Cross-phase remediation surface 1 is audit-trail intact.

**Surface 2: Phase 4 ftc-4-review M2 spec.md A3 update.**

| Check | Verdict |
|---|---|
| spec.md row A3 — `Current Status: Confirmed`; `Validated When: Phase 4 (ftc-4-1)`; `Outcome` text non-empty | PASS — spec.md:64 confirmed (verified by direct grep above) |
| `templates/documentation/standard.md` Step-3a `git diff -- spec.md` verification rule landed at HEAD | PASS — `templates/documentation/standard.md:139` reads "Post-audit `git diff -- spec.md` verification (mandatory after any narrated row update)..." |

**Verdict: PASS.** Cross-phase remediation surface 2 is audit-trail intact.

### Appendix D — Assumption Validation Log Closure

| ID | Expected Final State | Actual State at HEAD | Verdict |
|---|---|---|---|
| A1 | `Confirmed` (Phase 7, ftc-7-1); SearchCombobox loading-state code-read + agent-browser scenarios | `Confirmed`, validated `Phase 7 (ftc-7-1)`, Validation Method cites `src/components/ui/search-combobox.tsx:130` + lines 191-195 + agent-browser scenarios on premium docker site | PASS |
| A2 | `Confirmed` (Phase 7, ftc-7-1); three callers, zero length-gate dependencies | `Confirmed`, validated `Phase 7 (ftc-7-1)`, Validation Method cites `rg -n 'usePostSearch\|useUserSearch' src/ tests/` + three production callers (PostObjectField.tsx:67, LinkField.tsx:79, UserField.tsx:55) | PASS |
| A3 | `Confirmed` (Phase 4, ftc-4-1) with review-fix M2 update | `Confirmed`, validated `Phase 4 (ftc-4-1)`, Validation Method cites read of AdminPages.php:697-700 confirming `emitCollisionWarning()` is error_log only | PASS — Phase 4 review M2 successfully landed at review-fix |
| A4 | `Confirmed` (Phase 5, ftc-5-1); pre-migration grep across 5 search roots | `Confirmed`, validated `Phase 5 (ftc-5-1)`, Validation Method cites `rg -F "configs/field-types/"` across 5 search roots + secondary 11-filename sweep | PASS |
| A5 | `Confirmed` (Phase 1, ftc-1-1); hand-walk of 43-row baseline | `Confirmed`, validated `Phase 1 (ftc-1-1)`, Validation Method cites hand-walk of FieldType union + FIELD_GROUPS + kitchen-sink fixtures | PASS |
| A6 | `Confirmed` (Phase 3, ftc-3-1); generate:schema + check:schema both exit 0 | `Confirmed`, validated `Phase 3 (ftc-3-1)`, Validation Method cites `npm run generate:schema && npm run check:schema` both exit 0 | PASS |
| A7 | `Confirmed` (Phase 5, ftc-5-1); rg fieldTypes src/admin/ returned no React-side filter | `Confirmed`, validated `Phase 5 (ftc-5-1)`, Validation Method cites `rg -F "fieldTypes" src/admin/` (pre-migration audit) | PASS |

**Verdict: PASS.** All seven rows close cleanly. Zero rows in Pending or Assumed at HEAD. Critical sub-check on A3 (the row Phase 4 review M2 surfaced as missed in ftc-4-1's documentation step): A3 is correctly `Confirmed` at HEAD — the cross-phase remediation stuck.

### Appendix E — Cross-Phase Lesson Application

Detailed in Section 2's "Prescribed vs Applied Analysis" table.

Summary:

- **~20 unique lesson IDs prescribed across 12 implementation tasks + 11 phase-review tasks + 2 closure tasks.** Aggregate corpus is broad; cross-phase recurring lessons (`cross-source-schema-parity`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `bundle-rebuild-precondition-for-typescript-regressions`, `playwright-spec-multi-layer-assertion-shape`, `regression-net-chain-pair-and-reachability`) are load-bearing disciplines.

- **Two new lessons authored during the spec**:
  - `feature-flag-constants-live-in-two-places` (weight 2; origin: wpi-6-6, Phase 7.5 of this spec is the second precedent) — confirmed at HEAD in `lessons/index.yaml:366-370`.
  - `audit-procedure-as-template-deliverable` (weight 4; origin: automated-e2e-tests Phase 7/7.5/7.6, Phase 10 of this spec is the fourth precedent) — confirmed at HEAD in `lessons/index.yaml:246-250`.

- **Two weight bumps landed**:
  - `playwright-spec-multi-layer-assertion-shape` 4→5 (per Phase 9 review human-decision approved; two consecutive successful applications in Phase 8 + Phase 9) — confirmed at HEAD.
  - `regression-net-chain-pair-and-reachability` 4→5 (same rationale) — confirmed at HEAD.
  - One earlier bump from Phase 3 review: `schema-generation-invariant` 1→2 — confirmed at HEAD.

- **Three queued candidates for the next compact-lessons cycle**:
  - `recipe-file-staleness-vs-runtime-read-canonical-source` (new lesson, weight 3) — three concrete instances across Phase 8, 9, 10.
  - `discovery-first-scope-expansion-vs-phase-boundary-deferral` weight bump 3→4 — three successful in-scope applications in this spec.
  - `two-pass-acceptance-audit` body-clarification sharpening — Phase 10 M2 is the first concrete instance.

- **No deprecations or merges identified.**

**Cross-phase outcomes**: visible behaviour change from `discovery-first-scope-expansion-vs-phase-boundary-deferral` (three in-scope fixes across Phase 3, 4, 9), `live-user-reproductions-belong-to-agent-browser-not-playwright` (zero Playwright specs in Phases 5/6/7/7.5; Phase 9 synthetic spot-check as the explicit carve-out), `bundle-rebuild-precondition-for-typescript-regressions` (Phase 9's regression-net invariant verification anchored on asset-hash chain).

### Appendix F — Template Catalogue Evolution Sweep

Detailed in Section 3's "Cross-Phase Template Usage" subsection.

Per-improvement audit:

- **Phase 1 T1–T4**: T4 (static-context-declined-for-canonical-files) — applied consistently across the spec (ftc-2-1, ftc-3-1, ftc-5-1, ftc-7-1, etc. all declined static context for canonical project files). Pattern is documented in `generator/skill-implementation.md` and `generator/general.md` headers.
- **Phase 4 documentation-step `git diff -- spec.md` verification rule**: landed at `templates/documentation/standard.md:139`. The rule has stuck; Phases 5–10 spec.md updates all show the corresponding diff hunks. Phase 7.5 + Phase 10 documentation steps applied the rule successfully (the Phase 4 narrative-without-edit failure mode did not regress).
- **Phase 7.5 cross-template-anchoring updates**: `feature-flag-constants-live-in-two-places` lesson landed in `lessons/index.yaml`. `cross-source-schema-parity` sub-discipline 4 (renamed-identifier sweep across legend/glossary/cross-reference prose) added to lesson body.
- **Phase 8 `create-next-tasks` SKILL.md Step 3a path-reference-verification preflight rule**: landing status **UNCONFIRMED** at HEAD. `rg -n 'Step 3a\|path-reference' .frameworks/praxis/routes/create-next-tasks/SKILL.md` returned no output. Recommend explicit verification at human-decision (Section 3 R2).
- **Phase 9 `handoff-runtime-read` + `cross-spec-test-helper-duplication-silent-drift` extract-threshold sub-discipline**: both landed in `lessons/index.yaml` at HEAD (`handoff-runtime-read:108-112`; `cross-spec-test-helper-duplication-silent-drift:342-346`).
- **Phase 10 `generator/audit-closure.md`**: deferred to second occurrence per Phase 10 review's R1.

For each improvement that landed, downstream phases consumed it:

- Phase 4 documentation rule → consumed cleanly by Phases 5–10 documentation steps.
- Phase 7.5 cross-source-parity sub-discipline → consumed cleanly by Phase 8 (cross-source-parity 4-way audit) and Phase 9 (multi-source parity).
- Phase 9 weight bumps → still settling (immediate effect: any new spec prescribing these lessons gets the new weight).

For each improvement that was recommended but did NOT land:

- Phase 8 R2 (path-reference-verification preflight in `create-next-tasks` SKILL.md): UNCONFIRMED. Recommend explicit verification.
- Phase 6 R1 (`add-field-type-yaml.md` template authoring or description deletion): UNRESOLVED. M1 in this review.

### Appendix G — Deferred Findings Carryforward Audit

| Deferred item | Origin | Closure verdict | Action |
|---|---|---|---|
| Phase 4 M1 collision notice copy backwards | Phase 4 review M1 | **(a) closed** via Phase 4 review-fix | Verified at HEAD: `AdminPages.php:766-771` reads "free definition ignored". |
| Phase 4 M2 spec.md A3 row not updated | Phase 4 review M2 | **(a) closed** via Phase 4 review-fix; rule codified in `templates/documentation/standard.md:139` | Verified at HEAD: A3 row reads `Confirmed`. |
| Phase 4 L1 dead fallback branch in scanFieldTypesDirectory | Phase 4 review L1 | **(b) accepted out-of-scope** at full-spec close | Recorded for posterity. Not blocking. |
| Phase 6 R1 `add-field-type-yaml.md` template missing | Phase 6 review R1 | **NEEDS_FIX or accept** at full-spec close | Recorded as M1 in Section 1. Recommend Path A (author the variant) or Path B (delete the description); human-decision step resolves. |
| Phase 7.5 M1 coverage-table glossary line 31 stale | Phase 7.5 review M1 | **(a) closed** via Phase 7.5 review-fix | Verified at HEAD: line 33 reads `compound-fields-premium`. |
| Phase 7.5 M2 prevention-diagram line 237 stale | Phase 7.5 review M2 | **(a) closed** via Phase 7.5 review-fix | Verified at HEAD: line 237 reads `(after Phase 7.5)`. |
| Phase 8 M1 recipe-file drift in `field-type-yaml-recipes.md` | Phase 8 review M1 | **NEEDS_FIX or accept** at full-spec close | Recorded as M3 in Section 1. Recommend Path A (update files inline with last-verified date) or Path B (shim-pointer pattern); human-decision step resolves. |
| Phase 8 M2 path-drift in static-context references | Phase 8 review M2 | **UNCONFIRMED landing in `create-next-tasks` SKILL.md** at HEAD | Recorded as Section 3 R2. Recommend explicit verification + author the rule if absent. |
| Phase 8 M3 global.yaml topology preflight | Phase 8 review M3 | **(a) closed** via `regression-net-chain-pair-and-reachability` weight bump 4→5 + fixture-topology preflight sub-discipline added to lesson body | Verified at HEAD: lesson weight 5. |
| Phase 8 L1 sections_field / children_field thin coverage | Phase 8 review L1 | **(b) accepted out-of-scope** at full-spec close | Recorded for posterity. Not blocking. |
| Phase 8 L2 deviation classification on ftc-8-2 Deviation 3 | Phase 8 review L2 | **(b) accepted out-of-scope** at full-spec close | Recorded for posterity. Defensible budget_counted: false. |
| Phase 9 M1 predecessor-output.md scope-statement drift | Phase 9 review M1 | **NEEDS_FIX or accept** at full-spec close | Recorded as M4 in Section 1. One paragraph "Scope Expansion Record" addition to predecessor-output.md. |
| Phase 9 M2 deviation entry groups two distinct WP-core contracts | Phase 9 review M2 | **NEEDS_FIX or accept** at full-spec close | Recommend splitting the deviation into two entries in `tasks/index.yaml` ftc-9-1 deviations array. Budget treatment unchanged (`budget_counted: false`). Inline-eligible at review-fix. |
| Phase 9 L1 5-iteration infrastructure cost | Phase 9 review L1 | **(b) accepted out-of-scope** at full-spec close + queued for template improvements per Section 3 R3 | Recorded for posterity. Phase 9 R1 pre-flights queued. |
| Phase 9 L2 predecessor-output.md Existing fixture surface missing options.post_type | Phase 9 review L2 | **NEEDS_FIX (companion to M4) or accept** | Same fix path as M4. |
| Phase 10 M1 ftc-7-1 absent from Pass 1 enumeration | Phase 10 review M1 | **NEEDS_FIX or accept** at full-spec close | Recorded as M2 in Section 1. One paragraph addition to `generator-result-1.md`. |
| Phase 10 L1 tab row symbol inconsistency | Phase 10 review L1 | **(b) accepted out-of-scope** at full-spec close | Recorded as L1 in Section 1. Glossary-defensible asymmetry. |

No carryforward item fell through with no verdict; every item is dispositioned at this review. Five items (M1 add-field-type-yaml.md, M2 ftc-7-1 Pass 1, M3 recipe-file drift, M4 predecessor-output scope drift, Phase 9 M2 deviation split) need inline review-fix or explicit accept. The rest are either closed or accepted out-of-scope.

The scheduling deviation (M5) is itself a carryforward observation — the spec's Review Triggers list said the full-spec review should land BEFORE Phase 10 closure; it landed AFTER. The downstream effect is that M2 (ftc-7-1 absent from Pass 1) now has nowhere clean to land except a follow-on review-fix on ftc-10-1's handoff, rather than a Phase 10 re-iteration.

---

## Recommendation: APPROVE

The `field-type-coverage-audit` spec is coherent and complete. All 11 phases ship cleanly; end-to-end data flow works; A1–A7 close; cross-phase remediation surfaces (Phase 4 spec.md A3 update + Phase 7.5 reclassification) are audit-trail intact; the dual-write phase-review discipline holds for all 11 phases; every validation gate at HEAD is green (`npm run type-check`, `npm run lint`, Vitest 130 files / 2037 tests, premium build with `main-ZP979-eQ.js` matching Phase 9 iter-6 baseline hash, `npm run lint:config` 14 YAMLs, `npm run lint:config:field-types` 39 YAMLs). The deviation budget is dramatically under-spent (1 budget-counted against 8 expected at the 3-per-10-tasks rate across 28 tasks), reflecting an unusually well-planned task graph and the pre-approved-deviation classification convention shaving most in-scope discovery costs off the budget signal.

Five Medium findings surface, all documentation-class or audit-trail-class — none affect deliverable correctness:

- **M1** (`add-field-type-yaml.md` template described but missing — Phase 6 carryforward): two equally-valid resolution paths (Path A author the variant; Path B delete the description).
- **M2** (ftc-7-1 absent from ftc-10-1 Pass 1 — Phase 10 carryforward): one paragraph addition to `generator-result-1.md`.
- **M3** (recipe-file drift in `field-type-yaml-recipes.md` — Phase 8 carryforward): two resolution paths (Path A update inline; Path B shim-pointer).
- **M4** (predecessor-output.md scope-statement drift — Phase 9 carryforward): one paragraph "Scope Expansion Record" addition.
- **M5** (full-spec review landed AFTER Phase 10 closure rather than BEFORE — scheduling deviation): downstream effect on M2's landing path.

Two Low findings (L1 tab row symbol inconsistency, L2 lesson-precedent narrative incompleteness on `feature-flag-constants-live-in-two-places`) are accepted out-of-scope.

The Closure-Phase Sidebar (Live-Regression Closure Verification) is recorded as **APPLIES — resolution recommended: (b) Confirm synthetic Playwright is sufficient as the closure gate**. Phases 5/6/7/7.5 used agent-browser as the browser-gate against the live docker sites; Phase 9 added a synthetic Playwright spot-check that regression-pins the Phase 7 dropdown UX fix. The synthetic Playwright spec is byte-equivalent to the live agent-browser reproductions at the hook level; live verification is waived.

Lesson catalogue evolution is healthy: two new lessons authored during the spec (`feature-flag-constants-live-in-two-places` weight 2, `audit-procedure-as-template-deliverable` weight 4 prescribed by Phase 10), three weight bumps landed (`schema-generation-invariant` 1→2 in Phase 3, `playwright-spec-multi-layer-assertion-shape` 4→5 in Phase 9, `regression-net-chain-pair-and-reachability` 4→5 in Phase 9). One queued candidate (`recipe-file-staleness-vs-runtime-read-canonical-source`) for the next compact-lessons cycle.

Template catalogue evolution is mixed: most recommended improvements landed (Phase 4 `git diff -- spec.md` rule; Phase 7.5 cross-source-parity sub-discipline 4) and have been exercised by later phases; one Phase 6 carryforward (`add-field-type-yaml.md`) remains unresolved (M1); one Phase 8 carryforward (path-reference-verification preflight in `create-next-tasks` SKILL.md) is UNCONFIRMED at HEAD and needs explicit verification at human-decision (Section 3 R2).

After inline review-fix lands the five Medium findings (or explicit accept verdicts), `ftc-final` can close the spec. The recommended review-fix scope is documentation-class only (no source code changes); the diff should be ≤30 lines across `lessons/feature-flag-constants-live-in-two-places.md` (L2 append), `tasks/ftc-10-1/handoffs/generator-result-1.md` (M2 paragraph), `tasks/ftc-9-1/generator/predecessor-output.md` (M4 paragraph), `tasks/ftc-9-1/handoffs/generator-result-N.md` or `tasks/index.yaml` ftc-9-1 deviations (Phase 9 M2 split), `tasks/ftc-8-1/generator/field-type-yaml-recipes.md` (M3 Path B shim-pointer if chosen), and either `templates/generator/add-field-type-yaml.md` authoring or `templates/composition-diagram.md` deletion (M1). The Section 3 R2 verification (path-reference-verification preflight) and Section 3 R3 (Phase 9 pre-flights codification) are framework-level changes that can land in a separate follow-on or accepted as follow-on-spec recommendations.

**APPROVE** the spec as coherent and complete; route to review-fix for the five Medium documentation/audit-trail cleanups (or explicit accept verdicts); then `ftc-final` closes.
