# Full-Spec Review: config-editor-v2

## Executive Summary

The config-editor-v2 spec has been delivered coherently across 8 implementation phases (plus a fractional Phase 6.5). The architectural pivot from a single showWhen-morphing meta-config to per-field-type YAML definitions landed cleanly: the PHP-to-React data flow is tight, ConfigTransformer round-trip coverage is extensive (70+ test methods), all old meta-configs and namespace-prefixed handles have been removed, and .wce.yml onboarding meets WordPress security expectations. One high-severity gap remains: the field-type picker modal is fed every YAML in `configs/field-types/` without filtering structural types (`tab`, `children`, `sections`) that the spec explicitly calls out as non-user-selectable.

## Changes Overview

This review assesses the accumulated result of all phases. The Changes Overview table is intentionally coarser than a phase review — per-file diffs are covered in phase reviews. The assessment column reflects state as of HEAD (`91bcc7a`).

| Area | Changes | Assessment |
|------|---------|------------|
| `configs/field-types/*.yaml` (37 files) | All created | PASS (see H1 re: picker filter) |
| `configs/meta/section.yaml`, `configs/meta/content-type.yaml` | Deleted | PASS |
| `includes/AdminPages.php` | Field-type loader, inline config branches, .wce.yml handler added | PASS |
| `includes/ConfigTransformer.php` | Namespace prefixes removed; field-type-aware mapping | PASS |
| `includes/ConfigFormHandler.php` | Comment updates only (cleanup) | PASS |
| `tests/ConfigTransformerTest.php` | ~2500 LOC of round-trip coverage | PASS |
| `tests/AdminPagesTest.php` | .wce.yml creation, validation, security tests | PASS |
| `src/components/ComponentSelectorModal.tsx` + items | Multi-select mode added | PASS |
| `src/components/fields/SectionPickerField.tsx` (new) | Sections-handle UI | PASS |
| `src/lib/sectionLists.ts` (new) | Named-list resolver | PASS |
| `src/main.tsx`, `src/App.tsx` | Wire field-types payload + sectionLists | PASS |
| `src/types/index.ts` | FieldType union extended with `section-picker` | PASS |

## What's Good

- **Clean data-flow seam**: AdminPages emits two JSON scripts (`data-config` for the editor form shape, `data-field-types` for named section lists). `main.tsx` parses both; `sectionLists.ts` provides a pure resolver. Each component has a clear responsibility and no one reaches across the seam.
- **Transformer coverage is exhaustive**: ConfigTransformerTest.php covers all ~28 user-selectable types plus structural combinations (tabs-with-entries, repeater-with-fields, children-with-inline-sections, contentType round-trips with tabs hierarchy). Round-trip fidelity is demonstrated with both editor→config and config→editor directions.
- **Security posture on .wce.yml endpoint is solid**: nonce + capability + sanitization + traversal rejection + tilde prefix rejection + control-character rejection + overwrite guard + non-fatal mkdir. Test coverage is comprehensive (nine test methods in AdminPagesTest).
- **Phase 8 removal was thorough**: `rg "configs/meta"` returns zero matches; `rg "numberMin|selectDisplay|selectMultiple|selectSearchable"` returns zero live references (one historical-contrast comment in ConfigTransformer.php:326 is legitimate).
- **showWhen preservation was respected**: Only config-editor-specific dead code was removed; the content editor's showWhen engine is untouched.
- **Phase 6.5 recovered a stuck trajectory**: When cev2-6.5-4 failed three times against a recursive `injectChildrenSections` bug, the team correctly stepped back, superseded it with cev2-6.5-7 (static config + named section references), and the replacement landed cleanly.
- **Lesson application is observable in code**: `refactors-replace` (Phase 8 deleted rather than archived), `premature-abstraction` (validateDirectoryPath stayed private), `reconciliation-awareness` (sectionsDataLayer + sectionLists integration explicitly guards against reconciliation silent-drop), `acceptance-criteria` (Phase 5 tests assert round-trip identity, not just "runs").
- **The multi-select modal extension is additive**: single-select callers continued to work without change; `mode === 'multi-select'` flips behaviour without duplication.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1: Field-type picker shows structural types that the spec excludes**

The spec (spec.md lines 82–84) explicitly states: *"Field types excluded from the picker (not user-selectable): tab (only valid inside tabs), children (structural), hidden (special purpose), sections (content-type field)."*

However, `AdminPages::loadFieldTypes()` (AdminPages.php:363) globs every `*.yaml` in `configs/field-types/` with no filtering. Files present today include:

- `tab.yaml` (category Layout) — added during Phase 1 (cev2-1-4)
- `children.yaml` (category Layout) — added in Phase 6.5 (cev2-6.5-3)
- `sections.yaml` (category Layout) — added in Phase 6.5 (cev2-6.5-fix-1)

`hidden` is correctly absent (no YAML file). But the three above are loaded into the `fieldTypes` named list, and the section editor's inline config uses `sections: "fieldTypes"` to populate the "Add Field" modal. Combined with `resolveSections()` in `src/lib/sectionLists.ts:21-38` — which returns the full named list when the reference matches a key — the user sees `tab`, `children`, and `sections` as selectable field types inside the section editor's "Add Field" picker.

This breaks the stated picker contract. The YAMLs themselves are legitimate (they're addressed by handle for use inside tabs and for the sections-handle picker), but they should be filtered out of the broad `fieldTypes` list shown in the "Add Field" modal. Phase 1 review did catch that `hidden` should not exist (and correctly: no `hidden.yaml` was authored), but the later additions in 6.5 reintroduced structural YAMLs into the flat glob without updating any filter.

Suggested fix: either (a) filter by a new `hiddenFromPicker: true` property in the YAML, (b) filter by a known handle list in `loadFieldTypes()`, or (c) partition into separate named lists (`fieldTypes` for user-selectable, `structural` for handle-addressable only).

Evidence trail:
- `site/web/app/plugins/wp-component-editor/configs/field-types/{tab,children,sections}.yaml`
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:363-392`
- `src/lib/sectionLists.ts:21-38`
- `src/components/fields/SectionPickerField.tsx` consumes the same list

### Medium (M)

**M1: `section-picker` FieldType has no field-type YAML (by design) but the convention is undocumented**

Phase 6.5-fix-1 added `section-picker` to the TypeScript `FieldType` union (src/types/index.ts:61) for the sections-handle UI. There is no `section-picker.yaml` in `configs/field-types/` because it is internally-wired, not user-selectable. The spec's "excluded from picker" list in spec.md:82-84 does not mention `section-picker` because it didn't exist when the spec was written. The fact that some runtime FieldTypes are user-selectable and some aren't, with no machine-readable marker, is undocumented convention. This interacts with H1 — if H1 is addressed via a YAML property, `section-picker` and `hidden` need to be captured in the same convention.

**M2: `loadFieldTypes()` reads from disk on every admin page render, no cache**

The loader parses ~37 YAML files per request. YAML parsing is not free and the directory contents only change on plugin deploys. A simple `wp_cache_get`/`wp_cache_set` or a static property cache would be straightforward. Not critical (admin-side, no hot path), but worth noting for the accumulated-debt tracker. Phase 2 review did not flag this; the spec's data-flow claim was "bundled plugin configs loaded by PHP" without any explicit performance requirement, so this is not a spec-fidelity finding, just a forward-looking observation.

**M3: `file_put_contents` in `handleCreateConfig` uses default umask, not explicit mode**

`AdminPages.php:498` writes `.wce.yml` without specifying permissions. The subsequent `mkdir` uses explicit `0755`. For consistency and predictability across hosts with differing umasks, the `.wce.yml` write should set explicit perms (e.g., via `chmod` after write, or documented expectation). Low-risk because the file is not secret and WordPress admin context is already privileged, but inconsistent with the adjacent `mkdir` pattern.

### Low (L)

**L1: Residual "meta-config" naming in PHP variable names**

AdminPages.php uses `$metaConfigData` and `$metaConfig` internal variable names despite the architecture no longer using meta-configs. Already noted in Phase 8 review (L1 there) as cosmetic. Carrying forward as an unresolved low finding — a 2-minute rename would close it.

**L2: `@file_put_contents` suppression loses diagnostic info**

AdminPages.php:498 uses `@` to suppress warnings and relies solely on return-value check. This is intentional per the session-032 reasoning, but a `try { } catch` around an explicit exception or a logged `error_log()` on false return would give operators more signal when writes fail.

**L3: `children.yaml` uses `category: Layout` but is excluded from picker**

If H1 is fixed by filtering before categorisation, this is cosmetic only. Worth flagging because a reader browsing the YAMLs might reasonably assume every category-tagged file appears in the Layout tab of the picker.

**L4: `next_task` in tasks/index.yaml still points at `cev2-review-full`**

Intentional at the time of authoring, but once this review completes and cev2-final runs, the file needs to be updated or removed from active specs. Mentioned for the downstream `cev2-final` task to close the loop.

### End-to-End Data Flow Analysis

Tracing the primary data path:

1. **Authoring** — Field-type YAMLs live at `site/web/app/plugins/wp-component-editor/configs/field-types/*.yaml` (37 files). Each has SectionConfig shape: handle, label, icon, description, category, fields.
2. **PHP load** — `AdminPages::loadFieldTypes()` globs the directory, parses each YAML with Symfony YAML, returns an array of parsed configs. Failures are silently skipped (matches ConfigFileManager resilience pattern).
3. **PHP emit** — `AdminPages::renderEditorPage()` emits two JSON scripts inside the editor page: `data-config` (the inline editor-form shape, with a top-level `content` field whose `sections` is the string `"fieldTypes"`), and `data-field-types` (named section lists: `fieldTypes` = loaded YAML configs; `sections` = theme section configs from `ConfigFileManager::listSections()`).
4. **React parse** — `main.tsx:78-89` parses `data-field-types` into a `SectionLists` record. `reconcileValues` runs pre-mount with `sectionLists` so initial state is aligned.
5. **React resolve** — `sectionLists.ts:resolveSections` is called whenever a field's `sections` property is a string. For `"fieldTypes"` it returns the full loaded list. For `"tab"` it finds the tab config by handle. For inline arrays it passes through.
6. **React render** — `SectionList` / `ComponentSelectorModal` render each SectionConfig as a grid/list item. User selects → form renders per field-type's `fields`.
7. **Save** — Form values flow through ConfigTransformer::editorToConfig() which reshapes per the field's type. Output matches original YAML shape (round-trip proven by tests).
8. **YAML write** — ConfigFileManager::saveSection / savePostType writes to theme `resources/views/blocks/` or `config/post-types/`.

**Flow breaks identified**: H1 (structural YAMLs bleed into picker). No other discontinuities — every produced datum has a consumer and every consumer has a producer.

### Cross-Phase Consistency

- **Handle naming** — Direct handles (`min`, `display`, `format`) are used consistently across all field-type YAMLs and the transformer; no namespace-prefixed survivors.
- **SectionConfig shape** — All field-type YAMLs share the top-level five properties. `category` naming is consistent (Title Case with `&` for "Date & Time", "WordPress Media", "WordPress Relational", "WordPress Content").
- **Common fields block** — Phase 1's common block (label, handle, description, showWhen, validation, adornment, triggersPreviewRefresh) is present across all user-selectable types. Structural YAMLs (tab, children, sections) have narrower blocks, which is appropriate.
- **Transformer field types** — Tests cover all types. Minor drift: `children_field_with_inline_sections_round_trip` was added in Phase 6.5 after `children.yaml` authoring; the original Phase 5 tests did not cover children at all. Phase 6.5 correctly closed the gap.
- **Modal mode prop** — `mode: 'single-select' | 'multi-select'` is the only behavioural branch; rendering, search, categories, view toggle are uniform. Consistent with Phase 3 task intent.

### Completeness Check

- **Planned capabilities delivered**: all phases shipped. Assumption log (A1–A5) is implicitly validated by the working system — the `ConfigTransformer` did simplify meaningfully (namespace-prefix logic is gone), `SectionConfig` shape did work for field-type entries without special-casing, recursive nesting works via `resolveSections` + `children`/`tabs`/`repeater` YAMLs, existing PHP save infrastructure was reusable (ConfigFormHandler changes were minimal), and ~28 YAMLs have proved maintainable through multiple edit cycles in Phase 6.5.
- **Unplanned addition — Phase 6.5**: Inserted after Phase 6 to address manual-test findings (metadata editing, filename editing, children YAML, nav fix, modal clipping, content-type editor rewrite). The rewrite (6.5-4) failed three times, was superseded by 6.5-7 (named-section-references approach), which landed cleanly. Phase 6.5 plus `cev2-6.5-fix-1` (section-picker UI) fully closed the gap. No residual Phase 6.5 motivation remains unaddressed.
- **Acceptance criteria**: reviewed each line of spec.md:162-173. All met except H1's wording ("…produces valid section YAML that the content editor consumes without changes.") — this is still true, but the picker visibility contract is violated.
- **Assumption validation log status**: still shows all rows as "Pending" in spec.md. The spec was not updated post-implementation to record validation outcomes. Not blocking, but the spec is the contract — future readers will not know these were validated. This feeds Section 2 below as a process observation.

### Component Boundary Analysis

- **AdminPages ↔ ConfigTransformer ↔ ConfigFileManager**: AdminPages doesn't call ConfigTransformer directly for loading; ConfigFormHandler bridges form POSTs → ConfigTransformer → ConfigFileManager. Boundaries are clean. No stale references.
- **Single-select vs multi-select modal boundary**: clean — `mode` prop, no duplicated component. Single-select callers never see multi-select state.
- **Section config editor vs content-type editor**: share the same React pipeline (App → FieldRenderer → ComponentList). Difference is purely in the inline `data-config` emitted by PHP. This is the right seam: infrastructure shared, shape-per-mode.
- **Overlap check**: no two components compete for the same responsibility. `SectionPickerField` (a FieldRenderer branch for type === 'section-picker') is specifically for the sections-handle input in sections.yaml; `ComponentSelectorModal` (multi-select mode) is for the content-type sections picker. They are visually similar but architecturally distinct, with no overlap in input/output contracts.
- **Gap check**: H1 is the one gap — nothing filters the picker list.

### Previous Review Integration

- Phase 1: APPROVE with minor findings. All addressed in cev2-1-review fix.
- Phase 2: APPROVE. No deferred findings.
- Phase 3: APPROVE with M1, M2, L1-L3 — all fixed per commit `d98584e`.
- Phase 4: APPROVE with M1, L1 + template fixes — all fixed per commit `e76c444`.
- Phase 5: APPROVE. Content-type test gap was flagged and addressed in Phase 6.5.
- Phase 6: APPROVE with inline fixes — all addressed.
- Phase 6.5: APPROVE. The three Ms (M1, M2, M3) were fixed inline; the Critical was escalated to cev2-6.5-7.
- Phase 7: REQUEST_CHANGES → H1, M1, M2, L1 all fixed inline (session-033). `.wce.yml.bak` restored, tilde prefix, null-byte check, overwrite guard.
- Phase 8: APPROVE. One Low (variable naming) carried forward — see L1 here.

Nothing fell through the cracks. The only unresolved carry-forward is the cosmetic "metaConfig" variable naming (L1 here).

### Spec Fidelity

- **Deviations recorded**: Phase 6.5 insertion is documented in `meta.phases` and in session logs. Replacement of 6.5-4 by 6.5-7 is documented across commits. These are intentional.
- **Silent drift**: H1 is silent drift — structural field-type YAMLs were added without updating the "excluded from picker" mechanism. No progress session acknowledges this gap.
- **Assumption Validation Log**: not updated. Intentional deviation (time-bounded), but worth capturing in review-spec output before closing the spec.
- **Review triggers**: Review after Phase 4 — satisfied (phase-4-review.md). Full-spec review after Phase 8 — this document.

### Process Observations

#### Systemic Friction Points

Aggregating process reflections (sampling across phases via progress sessions since the reflections live in each task folder):

1. **Reconciliation surprise** — Multiple phases (5, 6, 6.5) hit "silent data drop" due to reconcileValues running pre-mount and deciding what to preserve based on config shape. Phase 6.5 finally codified this as the `reconciliation-awareness` lesson. Earlier phases rediscovered the same foot-gun.
2. **Browser-only discovery** — Several findings (cev2-6.5 series) emerged only via manual browser testing that wasn't part of the pipeline's validation step. The MEMORY already documents "never use dev harness for testing — always test in WordPress app." The spec's review-trigger set could be extended to include post-Phase 4 and post-Phase 6 browser smoke tests as explicit validations.
3. **Worktree/test sync** — `worktree-test-sync` was codified after the fact. Docker mounts main, not parallel worktree, so PHP test updates in a worktree aren't run until merge. This bit at least one task.

#### Phase-over-Phase Improvement

Earlier phases (1–3) have sparser `lessons_applied` in session indexes (all empty). By Phase 6.5 and later, lessons arrays are populated with multi-lesson entries. Evidence of increasing lesson-awareness over time. Validation completeness improved: Phase 1 used only `lint-config`; Phase 6.5+ runs full suites. This reflects learning-by-doing rather than template-driven foresight.

#### Step-Specific Patterns

Generator reflections across phases focused on file-location and shape-discovery friction ("I had to read the entire 1063-line meta YAML" appears in multiple phases). Evaluator reflections focused on diff-scope ambiguity ("how much of the non-touched context should I review?"). These differ in kind and both could inform template changes.

#### Prompt Improvement Recommendations

1. **Generator template `general.md`**: add a "shape discovery checklist" that lists canonical patterns for the current repo (where SectionConfig lives, where FieldType union lives) so the generator does not have to rediscover each phase. Evidence: Phases 1, 2, 5 all re-read `src/types/index.ts` independently.
2. **Evaluator template**: codify "for deletion/cleanup tasks with large deleted diffs, use `rg` completeness checks instead of line-by-line" — observed in Phase 8 evaluator reflection.
3. **Review template `phase-review.md`**: add an "assumption validation log update" action item when the phase validates a spec assumption. This would close the loop on spec.md assumption statuses.
4. **Task author prompt (`create-next-task`)**: add a check "does this task add a new entry to `configs/field-types/` that should be filtered from the user-selectable picker?" The absence of such a prompt is the proximate cause of H1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Lesson | Phases Prescribed | Applied in Code | Notes |
|--------|------------------|-----------------|-------|
| `acceptance-criteria` | 4, 5, 6.5, 7 | Yes | Tests assert round-trip identity; not just "runs." Consistently applied. |
| `refactors-replace` | 2, 5, 6, 7, 8 | Yes | Phase 8 deletes outright; Phase 7 updates pre-existing tests rather than adding parallel ones. |
| `fix-all-errors` | 2, 6, 7 | Yes | Evaluator findings addressed same-iteration. |
| `premature-abstraction` | 2, 6, 7 | Yes | `validateDirectoryPath` stayed private; no speculative utility extraction. |
| `mock-referential-stability` | 3, 6 | Yes | Module-level mock factories in new tests. |
| `barrel-files` | 6 | Yes | No new index.ts barrels introduced. |
| `reconciliation-awareness` | 6.5 (post-hoc), fix-1, review | Yes | Driven by painful discovery. |
| `worktree-test-sync` | 6.5 review | Yes | Tests were synced after initial miss. |
| `portal-container-radix` | 6.5-4 (failed task) | N/A — task superseded | Would have applied if task had succeeded. |

### Suggested Actions

- **New lesson candidate: "structural-vs-selectable-field-types"** (weight 2, category architecture). Summary: "When adding a new field-type YAML, verify whether it should appear in the user-selectable picker and filter accordingly — structural types (tab, children, sections) must be addressable by handle but excluded from the flat picker list." Evidence: H1 in this review; Phases 6.5-3 and 6.5-fix-1 both introduced structural YAMLs without addressing picker visibility.
- **Weight adjustment: `reconciliation-awareness` → 3** (from 2). It bit at least three phases (5, 6, 6.5) before being codified. That is established-pattern territory, not emerging.
- **Summary rewrite: `fix-all-errors`** — Current summary is generic. Suggest: "Fix all validation errors encountered (pre-existing ones too) — they accumulate into a broken-windows pattern that makes real failures harder to spot." Already roughly this, but making "broken-windows" explicit in the one-liner helps.
- **No deprecations suggested** — all 21 lessons were either prescribed or observed in this spec.
- **Merge candidates**: none strongly. `acceptance-criteria` and `out-of-scope-validation` are adjacent but cover distinct failure modes (under-testing vs bypass-passing).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Highlights

- **cev2-1-1 through cev2-1-4**: `generator/general.md` was correct — YAML authoring with light validation. Task-creation handoffs established a common-fields template that subsequent tasks referenced. This worked well; the pattern was repeated reliably. Low prompt friction, single-iteration passes.
- **cev2-2-1**: `generator/general.md` for PHP work. The prompt effectively guided the author to reuse ConfigFileManager's `listSections()` pattern. Minor friction: generator independently re-derived the "where does SectionConfig live" knowledge.
- **cev2-3-1**: `generator/react-component.md` for modal mode. Prompt correctly scoped "don't break single-select." Iterations minimal. Multi-select testing pattern (hook mock stability) flagged `mock-referential-stability` as a lesson.
- **cev2-4-1 / cev2-4-2**: Wiring + recursive nesting. cev2-4-2 is the highest-risk React task in the spec and passed in one iteration, which is strong evidence the Phase 3 work landed cleanly.
- **cev2-5-1 / cev2-5-2**: Transformer + tests. The tests-as-documentation template matched — round-trip assertions document the contract.
- **cev2-6.5-4**: The one true failure (3 retries). Root cause was an architectural bug in `injectChildrenSections` that the task prompt couldn't anticipate. Superseding with cev2-6.5-7 was the right call. Task-creation handoff for 6.5-7 explicitly cites the 6.5-4 failure reasons — good predecessor-awareness.
- **cev2-7-1**: PHP + browser task. REQUEST_CHANGES outcome is a healthy review gate catching development-environment damage (.wce.yml rename) that validation wouldn't flag.
- **cev2-8-1**: `generator/refactor.md` + "What Stays" section was well-targeted for cleanup. Single-iteration pass.

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution**: Later tasks (6.5+) use richer customisation arrays in manifests (Predecessor Output sections, What Stays sections, explicit out-of-scope lists). Templates improved via customisation, but the customisations have not been backported into the base templates.
- **Task-creation handoff usefulness**: cev2-6.5-7's handoff explicitly cites 6.5-4's failure. cev2-review-full's handoff cites the full spec context. This is the right pattern.
- **Create-next-task review loop effectiveness**: The review gate caught H1-level issues only sporadically. The spec's "excluded from picker" clause in spec.md:82 was not machine-consumable and no task-author prompt surfaced it during Phase 6.5 YAML additions. This is the main catalogue-level miss.
- **Systemic task design patterns**: The "add-a-yaml-file" task shape is common across 4 tasks (cev2-1-1..4, cev2-6.5-3, cev2-6.5-fix-1) and could justify a dedicated `generator/add-field-type-yaml.md` sub-template that includes the picker-visibility checklist.

### Manifest Summary (sampled)

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| cev2-1-1..4 | 1 | generator + lightweight evaluator | common-fields template baked in | None |
| cev2-2-1 | 2 | generator + evaluator + documentation | PHP-specific integration points | None |
| cev2-3-1 | 3 | generator + evaluator | mode-prop spec + "don't break single-select" | None |
| cev2-4-1/2 | 4 | full pipeline + browser | explicit out-of-scope (no save round-trip yet) | None |
| cev2-5-1/2 | 5 | full pipeline + php-test | round-trip-as-documentation | None |
| cev2-6-1/2 | 6 | full pipeline + browser | multi-select + confirmation pattern refs | None |
| cev2-6.5-4 | 6.5 | full pipeline + browser | recursive nesting; superseded | 3 retries then superseded |
| cev2-6.5-7 | 6.5 | generator-only (refactor shape) | predecessor failure cited | None |
| cev2-7-1 | 7 | full pipeline + browser | WP security checklist injected | None |
| cev2-8-1 | 8 | refactor + full validation | Predecessor Output + What Stays | None |

Full manifests live under each task's `manifest.yaml`.

### Cross-Phase Template Usage

- `generator/general.md` — 7+ uses (all PHP/YAML tasks). Works well; adding a "shape discovery checklist" (see prompt improvement #1 above) would reduce generator re-derivation cost.
- `generator/react-component.md` — 4+ uses. Consistently paired with full validation suite. Works well.
- `generator/refactor.md` — 1 use (cev2-8-1). Custom sections added (Predecessor Output, What Stays) proved valuable; worth backporting.
- `review/phase-review.md` — 9 uses (every phase). Generally works; the "assumption validation log update" checklist is the one obvious gap.

### Customisation Frequency

Customisations appearing in 3+ tasks (aggregated from manifests sampled):

- "Predecessor Output section with explicit line-number citations" — Phases 5, 6.5-7, 8 → **candidate for refactor.md / react-component.md base template**
- "What Stays section" — Phases 7, 8 → **candidate for base refactor template**
- "Browser testing explicitly excluded with rationale" — Phases 1, 2, 5, 8 → already handled per-task, but the evaluator template could auto-include a "was browser testing correctly scoped?" micro-check.

### Composition Diagram Accuracy

Template selections were consistently appropriate for task shape. No miscategorisations observed. The one failure (cev2-6.5-4) was an implementation bug, not a template mismatch.

### Specific Recommendations

1. **Add `generator/add-field-type-yaml.md` sub-template**
   - Scope: single-template
   - Change: new template for the "add-a-yaml-to-configs/field-types/" task shape that includes a "picker visibility" checklist item.
   - Evidence: cev2-1-1..4 + cev2-6.5-3 + cev2-6.5-fix-1 all use `generator/general.md` with near-identical YAML-authoring scaffolding; H1 in this review traces to no prompt surfacing the structural-vs-selectable distinction.
   - Priority: high (addresses H1 root cause at the prompt layer).

2. **Backport "Predecessor Output" and "What Stays" sections into `generator/refactor.md`**
   - Scope: single-template
   - Change: these customisations have proved valuable in 2–3 tasks.
   - Evidence: cev2-5-1, cev2-6.5-7, cev2-8-1 all benefited.
   - Priority: medium.

3. **Update `review/phase-review.md` to include "assumption validation log update" action**
   - Scope: single-template
   - Change: append a checklist item: "If this phase validated any spec assumption, update spec.md's Assumption Validation Log."
   - Evidence: all 5 assumptions (A1–A5) in spec.md remain "Pending" despite being validated in practice.
   - Priority: medium.

4. **Add "shape discovery checklist" to `generator/general.md`**
   - Scope: single-template (but high-leverage)
   - Change: top-of-prompt pointer block citing canonical locations (FieldType union, SectionConfig, ConfigFileManager patterns).
   - Evidence: generator reflections across Phases 1, 2, 5 repeatedly re-read the same canonical files.
   - Priority: medium.

5. **Composition diagram: no changes**
   - Template selections were correct across the spec. Keep.

---

## Recommendation: REQUEST_CHANGES

The spec is architecturally sound and the vast majority of findings from phase reviews were addressed. H1 (picker shows structural types) is a direct violation of an explicit spec acceptance clause (spec.md:82-84) and is trivially fixable with a filter. Closing the spec with this gap present would codify an incorrect user-facing behaviour.

Recommended resolution before approving `cev2-final`:

1. **Required**: Address H1 — filter structural types out of the user-selectable picker list (pick one of the three suggested approaches).
2. **Required**: Update spec.md Assumption Validation Log (A1–A5) to reflect actual validation outcomes — the spec is the contract and should record what was learned.
3. **Recommended**: Close out L1 (metaConfig variable rename) in the same pass — it's a 2-minute edit.
4. **Recommended**: Add the "structural-vs-selectable" lesson (Section 2) and the `add-field-type-yaml.md` sub-template (Section 3 #1) so this class of finding is prevented on the next spec that extends field types.

Findings M1–M3 and L2–L4 can be deferred to follow-up work without blocking spec closure.
