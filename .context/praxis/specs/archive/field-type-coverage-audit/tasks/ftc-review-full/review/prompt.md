# Full-Spec Review — field-type-coverage-audit

You are conducting the closing full-spec review for the `field-type-coverage-audit` spec. This is a holistic cross-phase review that assesses how Phases 1–10 fit together as a coherent whole, not a re-run of any individual phase review.

This prompt adapts `templates/review/full-spec-review.md` for this spec's specific scope. Read `full-spec-review.md` in full first — its three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is non-negotiable. This prompt adds spec-specific focus areas as appendices after Section 3, never as competing top-level sections. The Phase 10 review prompt in this spec (`tasks/ftc-10-review/review/prompt.md`) and the wordpress-integrations full-spec review (`.context/praxis/specs/wordpress-integrations/reviews/full-spec-review.md` plus its source prompt at `.context/praxis/specs/wordpress-integrations/tasks/wpi-review-full/review/prompt.md`) are the canonical worked examples — read both before authoring.

Working directory: `/data/projects/wp-component-editor/`

## Context

- `spec_name`: `field-type-coverage-audit`
- `spec_path`: `.context/praxis/specs/field-type-coverage-audit/`
- `review_type`: `full-spec-review`
- `phase_number`: 999 (closure phase)
- Scope: 10 implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5, 8, 9, 10) plus their per-phase reviews; closure phase 999 contains this task and `ftc-final`.

## Context Loading Procedure

Per `templates/review/full-spec-review.md` Context Loading section, in order:

1. **Spec and plan**: read `.context/praxis/specs/field-type-coverage-audit/spec.md` (including the Assumption Validation Log table A1–A7) and `.context/praxis/specs/field-type-coverage-audit/project-plan.md` (10 phases as planned; 28 tasks shipped per `tasks/index.yaml` meta count).

2. **Task index**: read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Note all 28 task entries across 12 phase groupings (10 implementation phases + phase 999 closure × 2 tasks). Capture the `meta.deviation_tracking` block — `expected_per_10_tasks: 3`, `current_count: 1` (`tasks_with_deviations: [ftc-8-1]`). The 1/3 under-count against ~28 tasks is itself a finding-input — assess whether the budget is calibrated correctly or whether the meta-counter undercounts (several pre-approved + budget_counted: false deviations are recorded across tasks but do not increment the counter by design).

3. **Task-creation handoffs**: for each implementation task across all 10 phases plus the 11 phase-review tasks, read `tasks/<task-id>/handoffs/task-creation-result.md`. This is the input for the Task Design Assessment dimension (Section 3) — compare author intent against actual execution outcome.

4. **All progress sessions**: read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`, then read ALL session `.md` files (not filtered by phase). The session arc is the canonical narrative of the spec's evolution; ~24 sessions are expected at this point (session-001 through session-024 confirmed on disk at task-creation time; further sessions may have landed before task execution).

5. **Previous phase reviews**: read all 11 phase reviews under `.context/praxis/specs/field-type-coverage-audit/reviews/`:
   - `phase-1-review.md`
   - `phase-2-review.md`
   - `phase-3-review.md`
   - `phase-4-review.md`
   - `phase-5-review.md`
   - `phase-6-review.md`
   - `phase-7-review.md`
   - `phase-7.5-review.md`
   - `phase-8-review.md`
   - `phase-9-review.md`
   - `phase-10-review.md`
   These define what was already caught and addressed; the full-spec review's job is to identify what spans across them.

6. **All changed files**: `git log --oneline` to identify the spec's commit range (start commit: hunt for the first commit prefixed `[ftc]` or `[ftc-1-1]`; end commit: HEAD or the most recent `[ftc-10-review]` commit). Then `git diff <first-spec-commit>~1..HEAD --name-only` for the full list. Read changed files in their current state for cross-phase consistency analysis.

7. **Lessons**: read `.context/praxis/lessons/index.yaml`, then read detail files for every lesson prescribed across any phase task. The aggregate set is large (~20 unique lessons across the 10 phases — confirmed by hand-walking each task's `lessons` array in the spec's `tasks/index.yaml`); read all of them — cross-phase lesson application assessment is in scope.

8. **Config**: read `.context/praxis/config/commands.json` for validation command identifiers.

## Cross-Phase Deviations Catalogue (Briefing)

Use this catalogue to ground the cross-phase analysis. Each entry quotes the load-bearing deviation description verbatim from the per-phase reviews and the spec's `tasks/index.yaml` deviation entries; do NOT paraphrase when referencing these in findings.

### Phase 2 — Orchestrator bookkeeping observation (not a deliverable defect)
> ftc-2-2: "Phase E1 finding that handoffs/index.yaml appeared in git diff --stat alongside react-component.md. Per orchestrator note, this is pipeline-side bookkeeping (orchestrator updates index.yaml between steps per skill spec) and not a defect in the generator's deliverable. Recorded for audit trail." — type: orchestrator_bookkeeping; budget_counted: false.

### Phase 3 — In-scope schema-pipeline gap
> ftc-3-1: "In-scope fix discovered during validation: scripts/post-process-schema.js did not include field-type.schema.json in its post-process list, causing npm run lint:config:field-types to report all 37 YAMLs as invalid (unknown field types). The fix (adding one array entry to post-process-schema.js) is latent infrastructure that was implicitly assumed but not implemented. Per discovery-first-scope-expansion-vs-phase-boundary-deferral lesson: fix is bounded, directly blocks primary verification target, introduces no architectural drift." — type: implementation_approach; pre_approved: true; budget_counted: false.

### Phase 4 — Latent infrastructure unblocking + cross-phase schema $id fix
> ftc-4-1: "Plugin-level composer.json not listed in task prompt's scope statement, but required for PHPUnit bootstrap autoload. Adding opis to plugin-level composer.json and regenerating its lockfile is bounded, self-contained, and directly unblocks make test. Per discovery-first-scope-expansion-vs-phase-boundary-deferral and In-Scope Override clause, fixed in scope." — pre_approved: true; budget_counted: false.
> ftc-4-1: "Phase 3 generated field-type.schema.json with relative $id (\"./field-type.schema.json\"). Opis\\JsonSchema requires absolute URI per JSON-Schema spec. Fix: override $id to \"https://schemas.wce/field-type.schema.json\" on in-memory schema object before registering with resolver (documented inline in buildSchemaValidator()). Schema file on disk unchanged. Latent cross-phase dependency resolved at consumption boundary. Per discovery-first-scope-expansion-vs-phase-boundary-deferral, fixed in scope." — pre_approved: true; budget_counted: false.
> Phase 4 review M1 (review-fixed): collision-notice copy backwards (free/pro merge direction).
> Phase 4 review M2 (review-fixed): spec.md A3 row not updated despite narrative intent — the canonical instance of the documentation-step Step-3a `git diff -- spec.md` verification rule that landed in `templates/documentation/standard.md` after this phase.

### Phase 5 — Reality-tested migration; A2/A4/A7 closed
The 11-YAML free→pro migration (git mv with R100 renames; zero content drift) landed cleanly. Dual-site agent-browser asymmetric verification was the browser-gate per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4). A2, A4, A7 transitioned Pending → Confirmed at this phase. No budget-counted deviations.

### Phase 6 — Catalogue drift surfaced
Phase 6 review noted `add-field-type-yaml.md` was described in `composition-diagram.md` but not present in `templates/generator/`. Catalogue-drift finding (carryforward — verify whether the template was authored, the description was removed, or the gap remains at HEAD).

### Phase 7 — Hooks fix + A1/A2 closure
> A1 (SearchCombobox loading state) — Confirmed via code-read at `src/components/ui/search-combobox.tsx:130` showing `loading` is part of the showDropdown OR-chain; lines 191–195 render the Loader2 spinner. Agent-browser scenarios on premium docker site captured the loading spinner on dropdown open without typing for post-object, user, and link fields.
> A2 (no usePostSearch/useUserSearch caller depends on empty-search-disabled) — Confirmed via `rg -n 'usePostSearch\|useUserSearch' src/ tests/`; three production callers; zero depended on the length-gate. No deviations.

### Phase 7.5 — Reclassification (sub-phase from Phase 7 review)
> ftc-7.5-1: Group split `compound-fields` → `compound-fields-free` / `compound-fields-premium`; 3 YAMLs (block-padding, link, icon) git-moved BACK to free directory; build-profiles + feature-flag constants updated. This materially shifts the spec's stated AC#6 contract: original spec said "11 premium YAMLs in pro"; post-Phase-7.5 it is "8 premium YAMLs in pro (post-object, taxonomy, user, menu, address, map, location, oembed) plus global-section + shortcode = 10 total in pro; 29 free-tier YAMLs in free". AC#6 was updated in the spec.md by this phase to reflect the new contract. Review verdict was REQUEST_CHANGES → review-fix landed two Medium fixes (coverage-table glossary line 31, prevention-diagram line 237) → APPROVE. No budget-counted deviations.

### Phase 8 — Kitchen-sink extension; regression-net surfaces real production bugs
> ftc-8-1: "Evaluator dispatch surfaced two pre-existing failures in tests/e2e/free/migrations-per-page.spec.ts. (1) IFM-M2 fix: Added Shape-1 sentinel handling ($wceWrapper: true) before legacy Shape-2 check in readHiddenInputState discriminator; HiddenInput.tsx emits sentinel shape when top-level lostValues are non-empty. (2) IFM-M3 fix: Changed not.toHaveProperty('newHandle') to expect(values['newHandle']).toBe('') because newHandle is a configured text field that always reconciles to ''. Both are real production-observable behaviour corrections per test-failures-never-out-of-scope rule." — type: regression-net-layer-2-surfaces-real-production-bugs; budget_counted: true; pre_approved: true. This is the spec's ONE budget-counted deviation; `meta.deviation_tracking.current_count: 1` reflects it.
> Phase 8 review M1 (carryforward — verify status): recipe-file drift in `field-type-yaml-recipes.md` (checkbox/range/children shapes stale against current YAML schema).
> Phase 8 review M2 (carryforward — verify status): path drift in static-context references (origin of the path-reference-verification preflight rule added to `create-next-tasks` SKILL.md Step 3a).
> Phase 8 review M3 (carryforward — verify status): global.yaml topology not checked at authoring time (touchpoint-set-vs-task-author-asymmetry).

### Phase 9 — Spot-check + mu-plugin REST handler
> ftc-9-1: "Mu-plugin precondition issues surfaced and resolved during evaluator iterations (iter-4 and iter-5): (1) wce_e2e_test post type registration lacked exclude_from_search flag (added for consistency with other test post types). (2) WordPress 6.9.1 REST /wp/v2/search handler only accepts public post types; created WCE_E2E_Post_Search_Handler subclass to append wce_e2e_test to valid-subtypes list via wp_rest_search_handlers filter. Both changes are latent infrastructure necessary for the spec's REST POST and REST GET calls to succeed. Per user guidance and discovery-first-scope-expansion lesson: 'the change needed to get this to work is always in scope.' Scope expansion was approved in-conversation and treated as in-scope." — pre_approved: true; budget_counted: false.
> Phase 9 review M1 (carryforward — verify status): predecessor-output.md scope-statement drift unmaintained after in-conversation approval.
> Phase 9 review M2 (carryforward — verify status): deviation entry groups two distinct WP-core contracts (post-type registration vs REST handler subtype gate).

### Phase 10 — Audit closure with two-pass acceptance audit
> ftc-10-1: Two-pass audit over the coverage table: Pass 1 enumerated predecessor claims (52 cells flipped ❌ → ✅ with tier qualifiers); Pass 2 independently verified each via `ls`/`rg`/`Read`. 7 intentional ❌ cells annotated with specific rationale. Closure prose flipped from baseline to closure; changelog entry dated 2026-05-28. No budget-counted deviations.
> Phase 10 review M1 (carryforward — verify status): ftc-7-1 absent from Pass 1 enumeration (collapses two-pass separation for non-cell-flip predecessor; deliverable correctness unaffected; inline-fix shape — one paragraph addition to the ftc-10-1 generator handoff).
> Phase 10 review L1 (carryforward — verify status): tab row uses inconsistent symbols for intentional absences across YAML-location and Kitchen-sink columns (technically defensible per column glossary).

## Analysis Dimensions

Apply all eight Standard Analysis Dimensions from `templates/review/full-spec-review.md`:

1. **End-to-End Data Flow** — see Appendix B for the full trace specific to this spec (coverage-table-as-deliverable + prevention-diagram-as-developer-anchor + FieldTypeConfig-as-shape-source + field-type.schema.json-as-validation-source + AdminPages-loader-as-admin-notice-surface + free/pro YAML topology + dropdown hooks + kitchen-sink + spot-check).

2. **Cross-Phase Consistency** — naming, patterns, conventions across the spec: tier-qualifier shape in coverage-table cells (e.g., `✅ (free)` / `✅ (premium)` / `✅ (both)`); deviation-note vocabulary in coverage-table intentional cells (vs vague phrases); feature-flag macro names (`__FEATURE_FIELD_*__` and `__FEATURE_GROUP_*__`); free vs pro YAML directory paths; lint:config:field-types command shape; admin-notice surfacing patterns (parse, schema, collision categories).

3. **Completeness** — compare spec.md Requirements + Acceptance Criteria (11 ACs) against what was actually built. AC#6 in particular was updated by Phase 7.5 to reflect the link/icon/block-padding reclassification; verify the spec.md state matches what shipped. AC#11 lists the validation commands that should be green at spec close: `npm run type-check`, `npm run lint`, `npm test`, `npm run check:schema`, and `npm run lint:config` — optionally re-run these to ground the review (advisory inputs per the spec's `validations: []` array on this task).

4. **Component Boundary Analysis** — free plugin / premium plugin / React app / Sage theme / WP integrations. Cross-plugin boundaries are the highest-risk surfaces. Particular focus: cross-plugin field-type discovery infrastructure (AdminPages sweeps both directories conditional on `is_plugin_active`); the loader-error surfacing's screen-ID gate; the schema generation pipeline's three-target list (component.schema.json + post-type.schema.json + field-type.schema.json) and its post-processing list (Phase 3's discovered gap).

5. **Previous Review Integration** — verify every finding in every phase review either landed remediation, was explicitly accepted, or carried forward to the ftc-review-full agenda. See Appendix G for the deferred-findings carryforward catalogue. Each carryforward needs an explicit verdict.

6. **Spec Fidelity** — A1–A7 assumption row states + the spec's own Review Triggers list (`Phase boundary reviews after Phases 4, 5, 7, and 8`; `Assumption-validation review after Phase 5`; `Full-spec review before Phase 10 closure`). The spec's review-trigger contract says the full-spec review should land BEFORE Phase 10 closure — instead it landed AFTER Phase 10 closure. Note this scheduling deviation in Spec Fidelity and assess whether the post-closure timing materially weakened the full-spec review's value (e.g., findings about Phase 10's closure work now have nowhere to land except a follow-on review-fix on the closure phase itself).

7. **Process Observations** — aggregate `process-reflection-generator.md`, `process-reflection-evaluator.md`, `process-reflection-documentation.md` from every task across all 10 phases. Identify systemic friction patterns. Many of these have already been captured as template-catalogue improvements at the phase review level (Phase 4's documentation-step `git diff -- spec.md` verification rule; Phase 8's path-reference-verification preflight rule in create-next-tasks; Phase 9's mu-plugin precondition handling) — the cross-phase view confirms whether the improvements stuck.

8. **Task Design Assessment + Template Evolution Analysis** — across the spec, ~20 unique lessons were prescribed and several weight bumps landed. Assess the catalogue's evolution trajectory and whether the create-next-tasks review loop caught issues that would otherwise have reached execution.

## Phase 999-Specific Appendices

After Section 3 (and BEFORE the final Recommendation), include `## Phase 999-Specific Analyses` with the following appendices. Each appendix layers ON TOP of the three-section spine; none of them subordinates or replaces a spine section.

### Appendix A — Dual-Write Retroactive Sweep

Per `full-spec-review.md` section 5a: for every entry in `meta.phases` of `tasks/index.yaml`, verify a canonical `reviews/phase-{N}-review.md` exists. Run the mechanical sweep:

```bash
cd /data/projects/wp-component-editor/ && \
  for phase in 1 2 3 4 5 6 7 7.5 8 9 10; do \
    test -f .context/praxis/specs/field-type-coverage-audit/reviews/phase-${phase}-review.md \
      && echo "OK: phase-${phase}-review.md" \
      || echo "MISSING: phase-${phase}-review.md"; \
  done
```

Expected: 11 `OK` lines. Phase 999 itself does not get a separate phase-{N}-review.md — its review is THIS task's output, written to `reviews/full-spec-review.md` not `reviews/phase-999-review.md`.

The dual-write discipline says every phase review must land in BOTH (a) the per-task `handoffs/review-result-{N}.md` AND (b) the canonical `reviews/phase-{N}-review.md`. Confirm both pairs are present for all 11 phases. Any `MISSING` line is a High-severity finding that requires propagation from the per-task handoff into the canonical reviews/ path.

### Appendix B — End-to-End Data Flow Trace

Trace the spec's primary developer journey (what a future developer adding a new field type encounters):

1. **Coverage table** (Phase 1, Phase 10) — `.context/praxis/diagrams/architecture/field-type-coverage.md` — 43 rows × 11 columns; one row per FieldType union member; one column per touchpoint. Final state per Phase 10 closure: 52 cells flipped ❌ → ✅; 7 intentional ❌ cells annotated.

2. **Prevention diagram** (Phase 2) — `.context/praxis/diagrams/architecture/field-type-addition-surface.md` — mermaid flowchart enumerating the 10-step touchpoint surface. Referenced from `.context/praxis/templates/generator/react-component.md` (Phase 2's template update). Phase 7.5 review touched the diagram and Phase 10 reviewed it for staleness (no further update needed).

3. **FieldTypeConfig type** (Phase 3) — `src/types/index.ts` — TypeScript interface that drives schema generation.

4. **field-type.schema.json** (Phase 3) — `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` — generated by `scripts/generate-schema.js`; freshness-checked by `scripts/check-schema-freshness.js`; validated against by `scripts/lint-config.js` via `npm run lint:config:field-types`; post-processed by `scripts/post-process-schema.js` (Phase 3's in-scope discovery).

5. **AdminPages loader error surfacing** (Phase 4) — `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — `scanFieldTypesDirectory()` returns `[results, errors]` tuple; `loadFieldTypes()` aggregates errors from both free + pro scans; `renderFieldTypeLoadErrors()` emits screen-gated admin notices; `opis/json-schema` validates each parsed YAML against the schema. Composer integration at plugin-level composer.json (Phase 4 deviation).

6. **Free/pro YAML topology** (Phase 5, Phase 6, Phase 7.5) — Free directory at `site/web/app/plugins/wp-component-editor/configs/field-types/` (29 YAMLs); Pro directory at `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` (10 YAMLs: post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode). Phase 5 moved 11 from free → pro; Phase 7.5 moved 3 back (link, icon, block-padding); Phase 6 added global-section.

7. **Dropdown hook fix** (Phase 7) — `src/hooks/usePostSearch.ts:47` and `src/hooks/useUserSearch.ts:49` — `enabled: enabled && search.trim().length > 0` → `enabled: enabled`. `SearchCombobox` renders the loading state on dropdown open with empty search (A1 confirmed via code read + agent-browser). Three consumers: PostObjectField, UserField, LinkField (via usePostSearch).

8. **Kitchen-sink extension** (Phase 8) — `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` extended with all previously-absent field types; `tests/e2e/{free,premium}/kitchen-sink.spec.ts` Chain 1 + Chain 4 extended with Layer 1 + Layer 2 (+ Layer 3 for compounds) assertions. Two pre-existing test failures fixed in-scope per `test-failures-never-out-of-scope` (the spec's single budget-counted deviation).

9. **Data-refresh spot-check** (Phase 9) — `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` — synthetic Playwright spec regression-pinning Phase 7's UX fix. Mu-plugin precondition (wce_e2e_test post type + WCE_E2E_Post_Search_Handler) added at scope-expanded time.

For each producer/consumer pair, verify a real consumer exists. Particular checks:

- Does `npm run lint:config:field-types` actually validate against `field-type.schema.json`? Run it; non-zero exit is a High finding.
- Does `scripts/post-process-schema.js` include `field-type.schema.json` in its post-process list? `rg -F 'field-type.schema.json' scripts/post-process-schema.js` should return at least one hit.
- Does the AdminPages loader actually surface a notice when a YAML is malformed? Either re-run the Phase 4 agent-browser scenario (deliberately malform `text.yaml`, navigate to config-editor admin page, confirm notice; restore; refresh; confirm gone) OR accept the Phase 4 review's evidence.
- Does the dropdown hook fix actually fire? `rg -n 'enabled' src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts` should show NO `search.trim().length > 0` gate.

Producer-without-consumer (dead REST route, dead helper) is a Medium finding; consumer-without-producer (broken link) is a High finding.

### Appendix C — Cross-Phase Remediation Audit

Two cross-phase remediation surfaces exist in this spec:

**Surface 1: Phase 7.5 reclassification.** Phase 7's review surfaced that 3 of the 11 migrated premium YAMLs (link, icon, block-padding) were actually free-tier per the build-profile membership; Phase 7.5 reclassified them. Audit:

- `site/web/app/plugins/wp-component-editor/configs/field-types/` contains link.yaml, icon.yaml, block-padding.yaml? `ls` returns three present entries.
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` does NOT contain link.yaml, icon.yaml, block-padding.yaml? `ls` returns zero matches for these three filenames.
- The `compound-fields` group in `vite-plugins/feature-flags.ts` (FIELD_GROUPS) is now split into `compound-fields-free` and `compound-fields-premium`? `rg -n 'compound-fields' vite-plugins/feature-flags.ts` returns both group names.
- `build-profiles/free.yaml` and `build-profiles/premium.yaml` reference the appropriate split groups?
- spec.md AC#6 prose names the post-Phase-7.5 topology (29 free + 10 pro = 39 total)?
- coverage-table glossary (line 31 of `.context/praxis/diagrams/architecture/field-type-coverage.md`) names the post-Phase-7.5 split groups (Phase 7.5 review M1 fix)?
- prevention-diagram (`.context/praxis/diagrams/architecture/field-type-addition-surface.md` line 237) does NOT reference the old `(after Phase 5)` heading (Phase 7.5 review M2 fix)?

Any gap is High severity (cross-phase remediation carries audit-trail load that single-phase fixes do not).

**Surface 2: Phase 4 ftc-4-review M2 spec.md A3 update.** Phase 4 review's M2 finding observed that the ftc-4-1 documentation step's narrative claimed an A3 update but the spec.md table cell stayed at `Pending`. Phase 4 review-fix corrected the spec.md row. This is the canonical instance that drove the `templates/documentation/standard.md` Step-3a `git diff -- spec.md` verification rule. Audit:

- `spec.md` row A3 — `Current Status: Confirmed`; `Validated When: Phase 4 (ftc-4-1)`; `Outcome` text non-empty?
- The `templates/documentation/standard.md` Step-3a verification rule landed in the template file at HEAD? `rg -n 'git diff.*spec\.md' .context/praxis/templates/documentation/standard.md` should return at least one hit.

Any gap is Medium severity (template-catalogue improvement that did not stick).

### Appendix D — Assumption Validation Log Closure

Walk the spec.md Assumption Validation Log row by row. Required final state for each row (from the spec.md table at task-creation time):

- **A1** — `SearchCombobox renders a loading state when query is in-flight with empty search` → expected: `Confirmed` (Phase 7, ftc-7-1). Evidence: code-read at `src/components/ui/search-combobox.tsx:130` showing `loading` is part of showDropdown OR-chain; lines 191–195 render Loader2 spinner; agent-browser captured spinner on dropdown open without typing for post-object/user/link.
- **A2** — `No usePostSearch/useUserSearch caller depends on empty-search-disabled behaviour` → expected: `Confirmed` (Phase 7, ftc-7-1). Evidence: `rg -n 'usePostSearch\|useUserSearch' src/ tests/`; three production callers; zero depended on length-gate.
- **A3** — `Existing field-type loader collision warning is error_log only` → expected: `Confirmed` (Phase 4, ftc-4-1). Evidence: `AdminPages.php:697-700` confirmed `emitCollisionWarning()` is `error_log` only; `renderFieldTypeLoadErrors()` preserves the channel and adds notice surfacing as a new capability. (This is the row that Phase 4 review M2 surfaced as missed in ftc-4-1's documentation step; should be updated at HEAD per the M2 review-fix.)
- **A4** — `No test/fixture hardcodes the 11 misplaced premium YAML paths` → expected: `Confirmed` (Phase 5, ftc-5-1). Evidence: `rg -F "configs/field-types/"` pre-migration audit + secondary 11-filename sweep returning zero hits.
- **A5** — `Phase 1's coverage table is the canonical missing-field list` → expected: `Confirmed` (Phase 1, ftc-1-1). Evidence: hand-walk of FieldType union + FIELD_GROUPS + kitchen-sink fixtures into the coverage table; 43-row baseline authored; 55 ❌ cells enumerated.
- **A6** — `Field-type schema generation integrates cleanly with existing schema-freshness test` → expected: `Confirmed` (Phase 3, ftc-3-1). Evidence: `npm run generate:schema && npm run check:schema` both exit 0.
- **A7** — `No React-side feature-flag filter surfaces premium field types beyond YAML discovery` → expected: `Confirmed` (Phase 5, ftc-5-1). Evidence: `rg -F "fieldTypes" src/admin/` pre-migration audit returns no React-side filter logic.

Any row still in `Pending` or `Assumed` state despite evidence existing in handoffs is a Medium finding — the spec is the contract. Particular focus on A3 (which Phase 4 review M2 already surfaced once); if A3 has regressed to Pending, that is a High finding (the cross-phase remediation did not stick).

### Appendix E — Cross-Phase Lesson Application

The spec prescribed ~20 unique lessons across its 10 phases. Load-bearing recurring lessons (lessons appearing in 3+ phases — verify by hand-walking each task's `lessons` array in `tasks/index.yaml`):

- **discovery-first-scope-expansion-vs-phase-boundary-deferral** — Phases 3, 4, 5, 7, 7.5; cited as the rationale for in-scope fixes in ftc-3-1 (post-process-schema), ftc-4-1 (composer + schema $id), and ftc-9-1 (mu-plugin precondition). The spec's strongest cross-phase pattern: bounded, self-contained, directly-blocks-primary-verification fixes are always in scope.
- **live-user-reproductions-belong-to-agent-browser-not-playwright** (weight 4) — Phases 5, 6, 7, 7.5, 8; agent-browser was the browser-gate for Phases 5/6/7/7.5 against the live docker sites; Phase 8 carved Playwright extension out separately; Phase 9's synthetic Playwright spot-check is the carve-out point where the lesson's distinction lands.
- **cross-source-schema-parity** (verify current weight in `lessons/index.yaml`) — Phases 2, 3, 7.5; FieldTypeConfig + field-type.schema.json + YAML files are three sources of truth aligned via the regeneration pipeline.
- **playwright-spec-multi-layer-assertion-shape** — Phases 8, 9; Layer 1 + Layer 2 + Layer 3 assertions in kitchen-sink + spot-check.
- **bundle-rebuild-precondition-for-typescript-regressions** — Phases 7, 8, 9; `npm run build:free && npm run build:premium` required before Playwright dispatch when TS source changed.
- **regression-net-chain-pair-and-reachability** — Phases 8, 9; chain-pair invariant + reachability gates.
- **two-pass-acceptance-audit** — Phases 1, 10; bookends — the spec opens and closes with two-pass audits.
- **cross-spec-test-helper-duplication-silent-drift** (weight 4) — Phases 8, 9; extraction-threshold-just-reached sub-discipline (ftc-9-review Section 2 Action 3) was authored in this spec.

Assess:

- **Cross-phase recurrence consistency**: did later applications relax or extend the lesson's interpretation, or did the discipline stay consistent?
- **Cross-phase outcomes**: which prescribed lessons produced visible behaviour change? E.g., `discovery-first-scope-expansion-vs-phase-boundary-deferral` → Phase 3 post-process fix, Phase 4 composer + $id fixes, Phase 9 mu-plugin REST handler. `live-user-reproductions-belong-to-agent-browser-not-playwright` → agent-browser was the actual browser-gate; Phase 8 carved Playwright extension separately; Phase 9 is the canonical synthetic-Playwright-vs-live distinction worked example.
- **New lessons created during the spec** (verify against `lessons/index.yaml` history): `handoff-runtime-read` (per ftc-9-review's `lessons` field), `feature-flag-constants-live-in-two-places` (per ftc-7.5-1), `audit-procedure-as-template-deliverable` (per ftc-10-1), `host-vs-container-path-discipline` (per ftc-8-2). Are they correctly weighted and indexed?
- **Weight bumps landed during the spec**: `schema-generation-invariant` 1→2 (per Phase 3 review-fix per the spec briefing); `cross-source-schema-parity` (verify current weight). Confirm these stuck in `lessons/index.yaml` at HEAD.

Surface findings in Section 1 (lesson-application gap = Code Finding) and recommendations in Section 2 (lesson catalogue evolution = Lesson Recommendation).

### Appendix F — Template Catalogue Evolution Sweep

Across the 11 phase reviews, multiple template-catalogue improvements landed. Audit each (find the template file at HEAD; verify the change is present; note if the improvement has been exercised by a later phase):

- **Phase 1**: T1–T4 — most relevant for this spec is the static-context-declined-for-canonical-files pattern (T4) — verify the pattern is documented and referenced.
- **Phase 4**: `templates/documentation/standard.md` Step-3a `git diff -- spec.md` verification rule (origin: ftc-4-review M2). Verify present at HEAD.
- **Phase 7.5**: any cross-template-anchoring updates (e.g., feature-flag-two-places guidance) — verify.
- **Phase 8**: `create-next-tasks` SKILL.md Step 3a path-reference-verification preflight rule (origin: ftc-8-review M2). Verify the rule appears in `.frameworks/praxis/routes/create-next-tasks/SKILL.md` Step 3a.
- **Phase 9**: handoff-runtime-read lesson + cross-spec-test-helper-duplication-silent-drift extraction-threshold-just-reached sub-discipline. Verify both landed.
- **Phase 10**: any new patterns for audit-closure (the Section 3 of phase-10-review asked whether `generator/audit-closure.md` should be a catalogue entry; verify the human-decision verdict and whether the file landed).

For each improvement that landed, assess whether a later phase has exercised it. An improvement that landed in Phase 1's template but was never invoked by Phases 2–10 is suspect — either the trigger pattern is rare or the template is in the wrong spot for discovery.

For each improvement that was recommended but did NOT land (read each phase review's "Section 3 Recommendations" and verify each item with `Approve` verdict from human-decision actually shows up in the template file), flag as Medium.

This dimension informs Section 3 of the full-spec report.

### Appendix G — Deferred Findings Carryforward Audit

Phase reviews explicitly deferred several findings. Audit each (verdict at closure: **(a) closed** — silently or via subsequent work; cite the closing artefact; **(b) accepted out-of-scope** — with explicit rationale; document for posterity; **(c) escalated to follow-on spec** — name the spec or open issue):

- **Phase 4 M1** (collision notice copy direction backwards): Phase 4 review-fixed; verify the fix landed at HEAD by reading `AdminPages.php` collision message.
- **Phase 4 M2** (spec.md A3 row not updated): Phase 4 review-fixed; verify spec.md A3 row state at HEAD per Appendix D.
- **Phase 6 catalogue drift** (`add-field-type-yaml.md` described in composition-diagram.md but not present in `templates/generator/`): verify whether the template was authored, the description was removed, or the gap remains.
- **Phase 7.5 M1** (coverage-table glossary line 31 named old `compound-fields` group): Phase 7.5 review-fixed; verify at HEAD via `rg -n 'compound-fields-free' .context/praxis/diagrams/architecture/field-type-coverage.md`.
- **Phase 7.5 M2** (prevention-diagram line 237 referenced old `(after Phase 5)` heading): Phase 7.5 review-fixed; verify at HEAD.
- **Phase 8 M1** (recipe-file drift in `field-type-yaml-recipes.md`): static-context-staleness pattern; verify whether the recipe file was updated or the pattern was deprecated.
- **Phase 8 M2** (path drift in static-context references): drove the create-next-tasks Step-3a path-reference-verification preflight rule; verify the rule is present in SKILL.md.
- **Phase 8 M3** (global.yaml topology not checked at authoring time): verify whether a follow-on recommendation landed.
- **Phase 9 M1** (predecessor-output.md scope-statement drift): verify whether the audit-trail discipline was applied or accepted.
- **Phase 9 M2** (deviation entry groups two distinct WP-core contracts): verify whether the entry was split or accepted.
- **Phase 10 M1** (ftc-7-1 absent from Pass 1 enumeration): one-paragraph inline-fix shape per Phase 10 review's M1 description; verify whether the fix landed in `tasks/ftc-10-1/handoffs/generator-result-1.md` (likely NOT — Phase 10 review-fix per session-024 chose APPROVE without remediation, so this is a candidate for full-spec closure scope).
- **Phase 10 L1** (tab row symbol inconsistency): technically defensible per column glossary; likely deferred forward.

Carryforward items that fell through with no verdict are Medium findings — the spec closes with a permanent gap in the audit trail. Items that landed correctly are positive evidence (record in "What's Good"). Items that were re-deferred forward (e.g., recommend addressing in a future create-next-tasks invocation for a follow-up spec) must be explicit, not silent.

## Closure-Phase Sidebar — APPLIES for this spec

`templates/review/human-decision.md` contains a Closure-Phase Sidebar ("Live-Regression Closure Verification") for specs whose acceptance criterion included "validate against named live-site posts" using `agent-browser`, where a synthetic Playwright spec serves as a closure-gate proxy.

For `field-type-coverage-audit`, this sidebar **APPLIES** and must be resolved in the human-decision step. Rationale:

- The spec used `agent-browser` against the live docker sites as the browser-gate for Phases 5 (free + premium asymmetric YAML topology verification), 6 (global-section picker appearance + config form rendering on premium), 7 (post-object/user/link dropdown UX on premium), and 7.5 (re-verification after the link/icon/block-padding reclassification) — per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).
- Phase 9 (`ftc-9-1`) authored a synthetic Playwright spec (`tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`) that regression-pins the Phase 7 dropdown UX fix. The synthetic Playwright spec is the closure-time pin for the dropdown UX fix.

The human-decision step's Closure-Phase Sidebar gives the human three resolution paths:

- **(a) Run the live agent-browser verification now** — open `agent-browser`, navigate to the relevant live posts on the premium docker site, exercise the dropdown UX surface manually (post-object / user / link without typing), and record the outcome inline in the Decision 1 rationale.
- **(b) Confirm synthetic Playwright is sufficient as the closure gate** — explicitly waive live verification with a one-line rationale (e.g., "Decision 1 APPROVE — synthetic Playwright spec ftc-9-1 is the closure-time pin; live verification waived as the contract is byte-equivalent at the hook level").
- **(c) BLOCK on live verification** — withhold APPROVE until live verification runs.

Note this explicitly in the review report's Section 1 / "Previous Review Integration" subsection so the human-decision step's Closure-Phase Sidebar can be resolved deliberately, not silently. The sidebar's purpose is to make the deferral choice visible; do NOT silently APPROVE a closure-phase review with an unresolved live-verification deferral.

## Recommendation Decision Criteria

Per `templates/review/full-spec-review.md` Recommendation Decision section:

- **APPROVE**: spec is coherent and complete; all 10 phases ship cleanly; end-to-end data flow works; A1–A7 closed; cross-phase remediation audit-trail intact (Phase 7.5 reclassification landed everywhere; Phase 4 ftc-4-review M2 spec.md A3 update landed); minor findings can land via the ftc-final closure or accepted out-of-scope.
- **REQUEST_CHANGES**: cross-phase inconsistencies, missing dual-write entries, broken end-to-end flow, unresolved carryforward findings, or unresolved Phase 10 review carryforwards (M1, L1) need to be fixed before spec closure. Most full-spec REQUEST_CHANGES findings are documentation/spec.md edits (inline-eligible) or follow-on-spec recommendations (notes for future work); avoid recommending new tasks in this spec unless the finding is genuinely blocking.
- **BLOCK**: fundamental architectural problems that undermine the spec's goals — e.g., the cross-plugin field-type discovery is broken at HEAD; the loader-error surfacing never reaches the admin page; the dropdown UX fix regressed under a later commit. Rare for a closure-phase review; if surfaced, escalate.

## Output Format

Write the report to `.context/praxis/specs/field-type-coverage-audit/reviews/full-spec-review.md`. This is a separate file from phase reviews and does not overwrite them.

Follow the canonical format in `full-spec-review.md` Output Format section: pre-spine headers (Executive Summary, Changes Overview, What's Good), Section 1 (Code Findings: Critical/High/Medium/Low + End-to-End Data Flow Analysis + Cross-Phase Consistency + Completeness Check + Component Boundary Analysis + Previous Review Integration + Spec Fidelity + Process Observations), Section 2 (Lesson Recommendations: Prescribed vs Applied Analysis + Suggested Actions), Section 3 (Template Catalogue Recommendations: Task Design Assessment + Manifest Summary + Cross-Phase Template Usage + Customisation Frequency + Composition Diagram Accuracy + Specific Recommendations), then the Phase 999-Specific Analyses appendices (A through G), then the Recommendation.

### Three-Section Spine Enforcement (Non-Negotiable)

The three-section spine MUST appear in full in every full-spec review report, regardless of content. This means:

- `## Section 1: Code Findings` always appears, even if zero findings exist. Empty severity buckets contain `_No code findings._` (one line) under the severity heading; the heading itself (Critical / High / Medium / Low) still appears with the empty-state marker.
- `## Section 2: Lesson Recommendations` always appears, even if no lesson changes are recommended. Both sub-headers (`### Prescribed vs Applied Analysis` + `### Suggested Actions`) still appear; empty subsections contain `_No lesson recommendations._`.
- `## Section 3: Template Catalogue Recommendations` always appears, even if no template changes are recommended. All sub-headers still appear; empty subsections contain `_No specific recommendations._`.

Phase 999-specific appendices layer AFTER Section 3 and BEFORE the Recommendation, NEVER as competing top-level sections that would erase the spine. The downstream `human-decision.md` step presents three sequential decision gates (one per section); a missing section means a silent gate reduction. The empty-state marker makes absence explicit and visible.

## Running Validations

The validation gates for this review are advisory inputs, not pass/fail blockers (per the spec's `validations: []` array on this task). Optionally run them to ground the report:

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build:free` and `npm run build:premium`
- `npm run check:schema`
- `npm run lint:config`
- `npm run lint:config:field-types` (this spec's new validation surface)
- `make test` (PHP, both free and premium suites — per `premium-suite-default-test`)
- Docker preflight: `make up SITE=free && make up SITE=premium && make isAccessible`

If any validation fails at HEAD, surface as a High finding (per `test-failures-never-out-of-scope`, weight 5; a closure-phase review whose validations are red is not pass-eligible).

## What You Do NOT Do

You do not modify source code or project files. You do not run git commands that change state. You do not re-run individual phase reviews (their findings are inputs to this review, not subject to re-litigation). You do not write the progress session or update task status — the documentation step handles that.

You do not spawn sub-agents. You read all context yourself and produce a single review report.
