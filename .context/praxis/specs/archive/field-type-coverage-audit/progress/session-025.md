## Session 025 - 2026-05-28T16:00:00Z

### Task: ftc-review-full - Full-spec review — field-type-coverage-audit

**Status**: passed
**Complexity**: 2hr (review-fix wave + documentation closure)

### Summary

The full-spec review of the field-type-coverage-audit spec landed with an APPROVE recommendation and five Medium documentation-class findings. The human-decision step requested inline remediation of all five findings (M1–M5, with M5 recorded as a process observation) plus one Low lesson-detail append (L2), routing the work to review-fix. The review-fix step applied all remediations cleanly: authored the missing `add-field-type-yaml.md` template (M1), added a Pass 1 subsection for ftc-7-1 to ftc-10-1's handoff (M2), replaced two recipe-file prose sections with canonical-source pointers (M3a/M3b), appended a Scope Expansion Record appendix to ftc-9-1's predecessor-output.md (M4), and appended a Phase 7.5 precedent paragraph to the feature-flag-constants lesson (L2). The Closure-Phase Sidebar resolved as (b) waive live verification, accepting the synthetic Playwright spot-check as the closure-time pin for Phase 7's dropdown UX fix. The spec now closes cleanly with all 11 phases, 28 tasks, 24 sessions (plus this closure), zero Critical/High code findings, five Medium findings all resolved inline or recorded as process observations, and both Low findings accepted/fixed. The spec is ready for `ftc-final`.

### Review Findings

**Critical**: None.

**High**: None.

**Medium (all resolved)**: 

- **M1** (`add-field-type-yaml.md` template missing): Fixed inline by review-fix via Path A (authored the template at `.context/praxis/templates/generator/add-field-type-yaml.md`). Content lifted from ftc-6-1's prompt body with light editing, including FieldTypeConfig shape checklist, canonical 11-category list, picker-visibility rule, common-fields-block pattern, and free/pro directory placement rule. Closes Phase 6 carryforward.

- **M2** (ftc-7-1 absent from ftc-10-1 Pass 1 enumeration): Fixed inline by review-fix via adding a dedicated subsection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md` documenting the no-coverage-table-column context. This ensures structural-separation parity across all predecessor scopes in the two-pass acceptance audit. Closes Phase 10 review's M1 carryforward.

- **M3** (Recipe-file drift in field-type-yaml-recipes.md): Fixed inline by review-fix via Path B (replaced recipe prose with canonical-source pointers). Two files affected: `ftc-8-1/generator/field-type-yaml-recipes.md` (checkbox/range/children shape inaccuracies replaced with 4-pointer canonical-source block) and `ftc-8-2/generator/fixture-instance-registration.md` (PHP/TypeScript recipe prose replaced with mu-plugin + REST shape pointers). Both edits document the drift origin and cite the handoff-runtime-read lesson. Closes Phase 8 review's M1 carryforward across two surfaces.

- **M4** (predecessor-output.md scope-statement drift): Fixed inline by review-fix by appending a "Scope Expansion Record" appendix documenting the in-conversation scope expansion (kitchen-sink-premium.yaml options.post_type edit + two mu-plugin extensions). Cross-references the tasks/index.yaml deviation entry as the canonical scope amendment. Closes Phase 9 review's M1 carryforward.

- **M5** (Scheduling deviation — full-spec review landed AFTER Phase 10 closure rather than BEFORE per spec Review Triggers): Recorded as a process observation per human-decision Path B. No file edits required for M5 itself. The downstream effect (Phase 10's M2 needing clean landing) was resolved inline at review-fix via the M2 edit above. The follow-on-spec recommendation (amend future spec's Review Triggers language to specify "full-spec review BEFORE the final closure phase's review-fix lands" instead of "before Phase N closure") is captured as a deferral for future spec authoring, not a new task in this spec.

**Low (1 accepted, 1 fixed)**:

- **L1** (tab row symbol inconsistency — N/A vs ❌ (intentional) for two intentionally-absent cells): Accepted out-of-scope per Phase 10 review's original disposition. The inline annotations resolve the ambiguity at the reader level. The asymmetry is glossary-defensible.

- **L2** (feature-flag-constants-live-in-two-places lesson narrative incomplete): Fixed inline by review-fix by appending a Phase 7.5 precedent paragraph to `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md` describing the group-constant-split application (the __FEATURE_GROUP_COMPOUND_FIELDS_FREE__ / __FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__ lockstep across vite-plugins/feature-flags.d.ts:6-7 and vite.config.ts:34-35). Generalises the lesson narrative beyond per-field constants to group-level splits. Weight promotion from 2→3 recommended in the detail file's Validation paragraph for the next compact-lessons cycle.

### Human Decisions

**Decision 1: Code Findings — REQUEST_CHANGES**

The human approved per-finding scope for all seven findings (5 Medium + 2 Low). Per-finding verdicts: M1 Path A (author template); M2 Path fix inline; M3 Path B (canonical-source pointers); M4 Path inline append; M5 Path B (process observation only, close M2 separately); L1 accept-as-is; L2 fix inline. All in-scope remediations landed in review-fix as documentation-only edits (~150 lines total across 6 target files).

**Decision 2: Lessons — Approve**

The human approved catalogue evolution. Two new lessons authored in-spec (feature-flag-constants-live-in-two-places, audit-procedure-as-template-deliverable) already landed. Three weight bumps already landed (schema-generation-invariant 1→2, playwright-spec-multi-layer-assertion-shape 4→5, regression-net-chain-pair-and-reachability 4→5). No new actions required beyond L2 (which is a lesson-detail narrative append, dispatched as part of Decision 1's L2 fix).

**Decision 3: Template Catalogue — Approve**

No new template catalogue recommendations beyond M1 (the missing add-field-type-yaml.md template, which was authored in Decision 1's M1 fix as Path A). Composition-diagram.md sync NOT required because the existing catalogue entries already accurately describe the new template's selection guidance and structure.

**Closure-Phase Sidebar — Resolution (b): Waive live verification**

The synthetic Playwright spec `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` is the closure-time pin for the Phase 7 dropdown UX fix. The agent-browser closures at ftc-5-1, ftc-6-1, ftc-7-1, and ftc-7.5-1 time stand as the live-verification trace. The iter-6 evaluator's regression-net invariant verification produced asset-hash chain `main-ZP979-eQ.js → main-BVxLFSn8.js → main-ZP979-eQ.js` empirically confirming the spec catches the regression it was designed to catch. Synthetic Playwright is byte-equivalent at the hook level to the live agent-browser reproductions; live verification is waived per the live-user-reproductions-belong-to-agent-browser-not-playwright lesson (weight 4).

### Remediation Applied

The review-fix step applied five inline remediations across six target files (all documentation):

- **M1**: Authored `.context/praxis/templates/generator/add-field-type-yaml.md` (NEW, ~180 lines). Template content includes FieldTypeConfig shape checklist, canonical 11-category list with per-category guidance, picker-visibility rule, common-fields-block pattern (referencing shortcode.yaml and global-section.yaml as precedents), free/pro directory placement rule, verification steps, and explicit boundaries of what the template does NOT do (no TypeScript, no schema regen, no PHP, no kitchen-sink fixture, no coverage table, no feature-flag plumbing).

- **M2**: Modified `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md`. Added a new `### From ftc-7-1 (Dropdown empty-search length-gate removal)` subsection in Pass 1 between ftc-6-1 and ftc-7.5-1 subsections. One paragraph states the no-coverage-table-column context and forward-points at Pass 2's hook-inspection verification.

- **M3a**: Modified `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/generator/field-type-yaml-recipes.md`. Replaced ~260 lines of recipe prose with a 4-pointer canonical-source block (field-type.schema.json via jq, src/types/index.ts discriminated union, live precedent YAMLs, lint feedback as runtime arbiter). Explicitly documents the three drifts the original file carried (checkbox/range/children shape inaccuracies) and cites the handoff-runtime-read lesson (weight 5).

- **M3b**: Modified `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-2/generator/fixture-instance-registration.md`. Replaced ~225 lines of PHP/TypeScript snippet prose with a 4-pointer canonical-source block (wce-e2e-fixtures.php mu-plugin template, live pro RestController.php, existing kitchen-sink.spec.ts REST setup pattern, templates/generator/mu-plugin.md env-gate-first discipline). Explicitly documents the { uuid: string } REST shape drift the original file carried and preserves the cross-source schema parity discipline + cleanup invariant as short-form summaries.

- **M4**: Modified `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-9-1/generator/predecessor-output.md`. Appended a new `## Scope Expansion Record` section at the bottom documenting the in-conversation amendment per the Shape B variant: names the affected files (kitchen-sink-premium.yaml options.post_type; wce-e2e-fixtures.php exclude_from_search flag + WCE_E2E_Post_Search_Handler subclass), cites the user-approval rationale, records the deviation entry classification, and forward-points at tasks/index.yaml as the canonical scope amendment.

- **L2**: Modified `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md`. Replaced the "1 application so far" sentence in the Validation section with a "2 applications so far" expansion citing the new Phase 7.5 precedent. New paragraph describes the __FEATURE_GROUP_COMPOUND_FIELDS_FREE__ / __FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__ split application and generalises the lesson narrative to group-level splits. Recommends weight promotion from 2→3 for the next compact-lessons cycle (second application crosses the recurrence threshold).

No composition-diagram.md updates were required because the existing catalogue entries at lines 142 + 998 already accurately describe the new add-field-type-yaml.md template's selection guidance and structure. Authoring the file makes the existing catalogue accurate.

### Follow-Up Verification Action

The Phase 8 path-reference-verification preflight rule's landing in `.frameworks/praxis/routes/create-next-tasks/SKILL.md` was flagged as UNCONFIRMED in the full-spec review Section 3 R2. This documentation step ran an `rg` sweep and confirmed the rule is present at SKILL.md:197–201, capturing the precondition (extract every file-path reference from the generator prompt's reading-list, verify each exists via `git ls-files | rg -F '<path>'` or `ls <path>`). Landing status: **CONFIRMED PRESENT**. The preflight rule has stuck and is operational.

### Assumption Log Audit (A1–A7 Closure)

All seven A1–A7 rows in spec.md are Confirmed at HEAD:

- **A1** (SearchCombobox renders loading state on empty search): Confirmed via Phase 7 code read of SearchCombobox:130 + caller sweep.
- **A2** (usePostSearch/useUserSearch use enabled gate): Confirmed via Phase 7 read of both hook files showing the bare `enabled,` shape (no length gate).
- **A3** (AdminPages can access loadErrors from envoy): Confirmed via Phase 4 read of AdminPages.php:697-700; updated at Phase 4 review-fix per narrative-without-edit M2; currently reads "Confirmed".
- **A4** (11 Closure-Phase premium YAMLs correctly identify field types): Confirmed via Phase 5 pre-migration greps.
- **A5** (43-element FieldType union exists): Confirmed via Phase 1 hand-walk into baseline; matches HEAD runtime count in src/types/index.ts:39-65 (independent count: 43 rows in coverage table at HEAD).
- **A6** (field-type.schema.json freshness): Confirmed via Phase 3 schema-freshness round-trip; re-run at review time produced "Schemas are up to date."
- **A7** (Dropdown UX fix works in prod): Confirmed via Phase 9 regression-net invariant verification (asset-hash chain baseline → reverted → restored); Phase 9 synthetic Playwright spec is the closure-time pin.

No row drifted Pending → Confirmed → Pending. No row remains in Assumed or Pending at HEAD. The Assumption Validation Log closes cleanly.

### Appendix Outcomes

**Appendix A (Dual-Write Sweep)**: All 11 canonical phase-review files present at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-{1,2,3,4,5,6,7,7.5,8,9,10}-review.md` (sweep: 11 OK / 0 MISSING). All per-task handoff review reports also present.

**Appendix B (End-to-End Data Flow)**: Traced through all nine data-flow checkpoints (coverage table → prevention diagram → FieldTypeConfig → field-type.schema.json → AdminPages loader → Free/pro YAML topology → Dropdown hook fix → Kitchen-sink extension → Data-refresh spot-check). No broken producer/consumer pairs. All lint and validation surfaces green at HEAD.

**Appendix C (Cross-Phase Remediation Audit)**: Phase 7.5 reclassification (link/icon/block-padding back to free) landed with audit-trail intact across feature-flags.ts, both ambient + define lockstep, both build profiles, YAML re-migrations (R100), coverage table data + legend, prevention diagram cross-reference, spec.md AC#6, and topology table. Phase 4 review M2 spec.md A3 update landed at review-fix; A3 currently reads "Confirmed".

**Appendix D (A1–A7 Closure)**: All seven rows Confirmed. No Pending or Assumed rows remain. The Assumption Validation Log closes cleanly (documented above).

**Appendix E (Cross-Phase Lesson Application)**: All prescribed lessons applied correctly. Two new lessons authored in-spec (feature-flag-constants-live-in-two-places, audit-procedure-as-template-deliverable) landed during Phase 7.5 and Phase 10 respectively. Three weight bumps (schema-generation-invariant 1→2, playwright-spec-multi-layer-assertion-shape 4→5, regression-net-chain-pair-and-reachability 4→5) already reflected in lessons/index.yaml at HEAD. The L2 lesson-precedent narrative append enriches the feature-flag-constants lesson detail file.

**Appendix F (Template Catalogue Evolution Sweep)**: M1 adds one new template file (.context/praxis/templates/generator/add-field-type-yaml.md). Composition-diagram.md existing entries at lines 142 + 998 already describe this template accurately — no catalogue update needed. No other template catalogue improvements in scope for review-fix; the Section 2 recommendations queue new-lesson authoring (recipe-file-staleness-vs-runtime-read-canonical-source) for the next compact-lessons cycle.

**Appendix G (Deferred Findings Carryforward Audit)**: M5 (scheduling deviation) is recorded as a process observation. The follow-on-spec recommendation (amend future spec's Review Triggers to specify "full-spec review BEFORE the final closure phase's review-fix lands") is captured as forward-looking guidance for next-spec authoring. L1 (tab row symbol inconsistency) is accepted out-of-scope per original Phase 10 review disposition. No carryforward findings remain open.

### Diagrams Evaluated

Neither `field-type-coverage.md` nor `field-type-addition-surface.md` was touched by the documentation-only review-fix edits. The M1 template authoring does not affect the diagrams. Diagram evaluation status: **no diagrams affected**.

### Validation

**N/A — markdown deliverable.** All five remediations (M1–M5, L2) are to markdown files under `.context/praxis/`. None touch `src/`, `site/web/app/plugins/`, `tests/`, `scripts/`, build configs, schemas, or any runtime/build-affecting surface. The scope-validation check passed: edit set is documentation-only. No type-check / lint / test / build / schema-freshness re-runs required.

### Spec Retrospective

The field-type-coverage-audit spec shipped coherently across 10 implementation phases (1–9 + 7.5 adhoc) plus a closure phase (10), spanning 28 tasks and 24 implementation sessions (plus this closure). Four substantive gaps were closed: the 11-YAML free→pro migration (Phase 5, with 3 back to free at Phase 7.5 via adhoc reclassification), the global-section.yaml authoring in pro (Phase 6), the dropdown empty-search length-gate removal (Phase 7, with full test inversion), and the field-type loader's parse + schema admin-notice surfacing (Phase 4). The spec's two preventive artefacts (coverage table + prevention diagram) now form the authoritative cross-source grounding for field-type addition, referenced from the react-component template and the newly-authored add-field-type-yaml template. The spec's disciplined learning applied three canonical load-bearing lessons: `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 4) across Phases 3/4/9 demonstrated three successful in-scope infrastructure discoveries; `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) gated Phases 5/6/7/7.5 agent-browser closures, with Phase 9's synthetic Playwright spot-check as the downstream carve-out; and `two-pass-acceptance-audit` (weight 3) crystallised Phase 10's closure discipline, with this full-spec review documenting the pattern's maturation into a template-deliverable (audit-procedure-as-template-deliverable, weight 4). The spec's notable deviance was minimal: one budget-counted regression-net discovery (ftc-8-1: two real production bugs in migrations-per-page.spec.ts) and Phase 8's pair of stale path-references that catalysed the path-reference-verification preflight rule now present in create-next-tasks SKILL.md. All 11 Acceptance Criteria closed. All seven A1–A7 assumptions Confirmed. The spec is closure-ready.

### Lessons Applied (Review-Fix Wave)

No lessons prescribed as directly applied by the review-fix step itself; the review-fix is documentation-only remediation dispatched by human-decision verdicts on the findings. The spec's lesson evolution is captured in the Remediation Applied section (M1 template carries cross-references to three lessons; M3a/M3b note the handoff-runtime-read lesson; L2 enriches the feature-flag-constants lesson narrative).

### Next Action

Spec closure via `ftc-final`: remove from active specs, add to completed specs.

---
