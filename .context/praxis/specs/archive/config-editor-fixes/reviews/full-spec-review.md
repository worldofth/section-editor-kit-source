# Full-Spec Review: config-editor-fixes

**Reviewer**: opus-model full-spec reviewer
**Timestamp**: 2026-04-17
**Review type**: Cross-phase holistic (post-Phase-6, pre-cef-final)

## Executive Summary

`config-editor-fixes` is a coherent, discovery-driven stabilisation spec that delivered all four of its acceptance criteria with high fidelity. The six implementation phases each closed on an APPROVE verdict (Phase 5 after one REQUEST_CHANGES cycle that produced cef-5-3 + review-fix passes), all mechanical validations are green (type-check, lint, 95 test files / 1572 tests, build, 323 PHP tests, `lint:config` 10/10, `lint:config:field-types` 39/39), and the round-trip fidelity story for the three load-bearing data structures (`post_type`, `taxonomy`, `children.sections`) is clean in the final code state. The primary cross-phase findings are cosmetic documentation drift, not functional regressions: the spec's own Architecture Overview and the review-prompt file carry stale assertions about `src/dev/configs/showcase.yaml` (which cef-2-2 deleted) and about the deviation count (which is 3, not 2, since cef-6-2's deviation is fully recorded in `tasks/index.yaml`). No code-level Critical or High findings. **Recommendation: APPROVE — spec is ready to transition to `completed.yaml` via cef-final.**

## Changes Overview (spec-wide summary)

| Area | Changed files | Assessment |
|------|--------------|------------|
| PHP transformer (`ConfigTransformer.php`) | +~70/-~20 across Phases 1/4/5 | PASS — coherent after five independent edits; read-permissive / write-prescriptive asymmetry preserved |
| PHP file manager (`ConfigFileManager.php`) | +2/-2 (cef-4-5 `DUMP_EMPTY_ARRAY_AS_SEQUENCE` flag) | PASS |
| Admin pages (`AdminPages.php`) | +7/-3 (cef-5-2 two-list split) | PASS |
| Field-type YAMLs | +2 new (`hidden.yaml`, `child-section.yaml`), edits to `post-object.yaml` and `children.yaml` | PASS — schema regenerated in-sync |
| React components | Partition in `ComponentBody.tsx` + `TopLevelFields.tsx`; inline-badge in `ComponentCard.tsx`; two-path detection in `ChildrenField.tsx`; `COMMON_OPTION_HANDLES` export in `FieldRenderer.tsx`; mutation wiring in `EditorStateContext.tsx` | PASS |
| Data layer | `src/lib/sectionLists.ts` (`isInlineSection` predicate); `src/lib/sectionsDataLayer.ts` (children reconciliation guard) | PASS |
| Fixtures | `showcase.yaml` extended (cef-2-1); `content-22.yaml` restored and round-trip-verified (cef-5-3) | PASS |
| Dev harness removal | `src/dev/`, `dev.html`, `dev:harness`, `lint-config-dev` fully removed (cef-2-2) | PASS |
| Tests | +149 PHP tests (7 regression tests for DL-1/DL-4, DL-3, SD-2b, plus `_inline` round-trip); +22 Vitest tests (partition, inline badge, delete confirm, `sectionLists`, `EditorStateContext` wiring) | PASS |
| Schemas (`component.schema.json`, `post-type.schema.json`) | `hiddenFromPicker` added to both via `generate:schema` | PASS |
| Diagrams | `crud-operations.md` (already outdated from prior specs, not updated — orthogonal); `recursive-nesting.md` (cef-5-2 changelog entry added) | PASS |

## Validation Results (final state, verified during this review)

| Check | Status | Count |
|-------|--------|-------|
| `npm run type-check` | PASS | exit 0 |
| `npm run lint` | PASS | exit 0 |
| `npm run test --` | PASS | 95 test files / 1572 tests |
| `npm run build` | PASS | 2886+ modules; main bundle 227.27 kB / gzip 69.09 kB |
| `npm run lint:config` | PASS | 8 theme blocks + 2 post-types |
| `npm run lint:config:field-types` | PASS | 39/39 |
| `make test` (PHP) | PASS | 323 tests / 1130 assertions |

## What's Good

- **End-to-end round-trip fidelity holds for all three load-bearing structures.** `post_type` (Phase 1) uses the `address.countries`-style repeater-of-strings pattern on both save (ConfigTransformer.php:535-542) and load (1047-1055); `taxonomy` remains correctly `setStringOpt` at line 546 per A1's invalidation; `children.sections` round-trips through the `_inline` marker mechanism (wrap on load at 941-972, unwrap on save at 620-677) with a dedicated legacy-shape branch (667) for backward compatibility. The browser canaries in cef-1-2, cef-4-1..5, cef-5-3, and cef-6-2 Scenario F collectively exercised every direction of every flow.
- **Architectural decisions align across phases.** The read-permissive / write-prescriptive asymmetry documented in `spec.md`'s Architecture Overview is visibly preserved: load accepts strings-or-objects; save produces the canonical shape. The `_inline` marker is a render-layer concern encoded only in the load direction (to make the marker visible to React reconciliation, which moves it to `lostValues`); the save direction does not care about the marker — it chooses its output shape from the presence of `sectionHandle` vs a `values.fields` bag. The coupling between PHP transformer and React render is asymmetric and minimal, not a cross-layer leak.
- **Phase 5 → Phase 6 integration risk did not materialise.** The Phase 6 partition lives entirely within `ComponentBody.tsx` and `TopLevelFields.tsx`; it does not import `ChildrenField.tsx`, `ComponentList.tsx`, or `ComponentCard.tsx`. The `_inline` detection path (`ChildrenField.tsx:155-158`) is untouched. Browser Scenarios A and E of cef-6-2 verified that a `children` field renders Content/Options tabs without disrupting its inner inline-section rendering.
- **Implicit-grouping discipline maintained.** No `config.type === 'tab' | 'tabs' | 'sections'` branch exists in the Phase 6 diff. The three structural field-types fall through the `commonFields.length === 0` guard naturally, because their YAMLs declare no common-option handles. The canary will protect itself if one of those YAMLs ever gains a common option.
- **Single source of truth for common options is respected.** `COMMON_OPTION_HANDLES` is defined exactly once in `src/components/fields/FieldRenderer.tsx:137-143` and imported by exactly two consumers (`ComponentBody.tsx:3`, `TopLevelFields.tsx:3`). No duplicated copies, no per-file tuple redefinition.
- **Dev harness removal is complete.** `src/dev/` does not exist; `dev:harness` is absent from `package.json`; `lint-config-dev` is not in `commands.json`; `dev.html` was removed. A grep across live task folders finds only historical prompt references (prohibitions, scope reminders) — no live code path or active template still points at the harness.
- **Assumption Validation Log is complete.** All six rows (A1–A6) have final-status entries with explicit Validated-When, Validation-Method, and Outcome columns. A2 was updated from `Pending` to `Validated 2026-04-16` during Phase 4's review-fix step, closing the Medium finding Phase 4 flagged. No row is stale today.
- **Dual deviation quality.** Both recorded deviations are documented with full narrative in `tasks/index.yaml`, with cross-references to the source session files. cef-4-5's serialiser-flag choice (`DUMP_EMPTY_ARRAY_AS_SEQUENCE`) is justified against the schema's "fields is required property" comment and applies uniformly to every empty-array site. cef-5-3's transformer scope expansion is explicitly classified by its evaluator as "scope deviation, accepted" with a crisp rationale: without the transformer fix, inline sections silently vanished during config-editor load, making the task's core premise unobservable.
- **Showcase as regression canary is currently sustainable.** `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` is well-formed and carries every pattern Phase 3's audit needed: `post_type` array (line 577-580), `children` with inline sections (625-643), hidden field (645-648), `triggersPreviewRefresh` (629). cef-6-2 Scenario F exercised it via a cloned-fixture pattern (no committed mutation), proving the canary remains usable without corrupting itself.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — `spec.md`'s Architecture Overview retains a stale "showcase as informal regression canary" statement that points at the deleted `src/dev/configs/showcase.yaml` path.**

- **Location**: `.claude/specs/config-editor-fixes/spec.md:93`; `.claude/specs/config-editor-fixes/project-plan.md:44, 80, 88, 106, 109`.
- **Observation**: The Architecture Overview says "Showcase.yaml as informal regression canary" without specifying which showcase file. Phase 2's cef-2-2 removed `src/dev/configs/showcase.yaml` by deleting `src/dev/` entirely. The canary today is the WordPress-reachable `site/web/app/themes/sage/resources/views/blocks/showcase.yaml`. The spec and project-plan still reference the old dev path in multiple places as if it were live (project-plan Phase 1 Context files, Phase 2 Files list, Phase 3 Steps, Phase 3 Gotchas). This creates confusion for anyone reading the spec without phase-review context: a fresh reader would assume `src/dev/configs/showcase.yaml` exists and is the canary. Similarly, this review's own prompt file (cef-review-full/review/prompt.md §10) asserts "`src/dev/configs/showcase.yaml` exists and is well-formed YAML. … it is the canonical showcase fixture." That was written before cef-2-2's removal became reality, and the prompt was not updated.
- **Severity rationale — Medium**: the stale references are documentation only (no runtime code depends on the path), but they can mislead future review or template agents. The project-plan is a historical artefact (frozen at plan-time), so cleaning it may be undesirable; however `spec.md`'s Architecture Overview is treated as current-state documentation and should reflect the canonical canary path.
- **Suggested fix**: In review-fix, edit `spec.md` Architecture Overview to name the canary path explicitly (`site/web/app/themes/sage/resources/views/blocks/showcase.yaml`). Project-plan can carry a single retroactive note at the top (or in the relevant Phase 2/3 sections) that the canary path migrated during cef-2-2; line-level edits to the plan body are optional. Do not edit this review prompt (it is frozen as a spec artefact).

**M2 — `tasks/index.yaml` `deviation_tracking.current_count` is 3; review prompt and task-creation handoff both assert "2 deviations" (cef-6-2's deviation is not narratively acknowledged in either).**

- **Location**: `.claude/specs/config-editor-fixes/tasks/index.yaml:33-34` (correct: `current_count: 3`, `tasks_with_deviations: [cef-4-5, cef-5-3, cef-6-2]`); `.claude/specs/config-editor-fixes/tasks/cef-review-full/review/prompt.md:22, 47, 73` (stale: asserts "2 deviations"); `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/task-creation-result.md:22, 50` (stale: "Actual is 2 deviations").
- **Observation**: cef-6-2's deviation (iteration-1 integration-site miss, iteration-2 two-site implementation) is fully recorded in `tasks/index.yaml` with a detailed deviation narrative (lines 380-399) and in session-020's DEVIATION SESSION header. The session was registered in the progress index with `type: deviation` (progress/index.yaml:182). However the review prompt for this task (frozen at cef-review-full creation time) still asserts the actual count is 2, and the Deviation Budget Analysis section of that prompt treats only cef-4-5 and cef-5-3 as recorded deviations. The task-creation handoff makes the same assertion. This is an information-flow miss: cef-6-2 completed and recorded its deviation on 2026-04-17 at 15:25; cef-review-full's task folder was created on 2026-04-17 at 15:24 — one minute before cef-6-2 completed. The task author could not have known.
- **Severity rationale — Medium**: the review prompt's core methodology is not invalidated (analysing 3 deviations instead of 2 is strictly more work, not wrong work), but a consumer of the prompt who trusts the count will under-assess. The net effect is that cef-6-2's deviation (integration-site ambiguity; two-site implementation as future-proofing) was at risk of not being analysed here. This review addresses it explicitly (see the Deviation Budget analysis below), but the discrepancy itself is a finding.
- **Suggested fix**: No code change needed. Note the count discrepancy in the review report (done here). Optionally, cef-final (the closure task) can verify `deviation_tracking.current_count == 3` against the actual `tasks_with_deviations` array length when transitioning the spec.

### Low (L)

**L1 — `ConfigTransformer.php` `case 'select':` load path (line 801-808) still uses the pre-cef-4-4 key append order.**

- **Location**: `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php:801-808` (`unflattenTypeOptionsToEditor`).
- **Observation**: cef-4-4 fixed the save-path append order in `buildTypeOptionsForConfig` `case 'select'` to `options → display → searchable → multiple`. The load-path order remains `multiple → display → searchable → options`. This is cosmetic: the load path writes into an intermediate PHP array that is keyed by name (not consumed by insertion order). Cited in Phase 4 review as L1 and accepted as non-blocking. Not introduced by this spec (pre-existed) but worth keeping on the record.
- **Severity rationale — Low**: no functional effect; paper mismatch only. A future reader could interpret the divergence as intentional and inadvertently preserve it.
- **Suggested fix**: Optional one-line reorder during future `ConfigTransformer.php` maintenance. Not blocking spec closure.

**L2 — `children.yaml` groups `childrenSections` semantically correctly (moved during Phase 5 review-fix), but the control is rendered as `type: hidden` — users never see it; the organisation is entirely developer-facing.**

- **Location**: `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` (`childrenSections` entry).
- **Observation**: Phase 5 review-fix moved `childrenSections` under the Type-specific options group (Phase 5 L1 closed). The control is `type: hidden`, added in cef-4-1 as the reconciliation-transparent storage key for inline child sections. Because it is hidden, its YAML grouping affects only generator ergonomics. This is informational; no change recommended.
- **Severity rationale — Low**: already addressed; noted here for spec closure record.

**L3 — Leftover iteration-1 screenshot files in `cef-6-2/handoffs/screenshots/`.**

- **Location**: `.claude/specs/config-editor-fixes/tasks/cef-6-2/handoffs/screenshots/checkpoint-error-1.png`, `debug-text-expanded.png`, `debug-text-expanded-2.png`, `checkpoint-02-text-no-tabs.png`, `checkpoint-06-sections-single-view.png`.
- **Observation**: Carried forward from Phase 6 review L2. Small PNGs in a handoffs folder; do not affect code behaviour. Canonical checkpoint references in `evaluator-result-2.md` are unambiguous. Optional `git rm` cleanup.
- **Severity rationale — Low**: repository hygiene only.

### End-to-End Data Flow Analysis

**`post_type`** (post-object field type): clean. Disk shape is array of strings (showcase.yaml:577-580). Load path at `ConfigTransformer.php:1047-1055` maps each entry to `{_id, value}` (mirrors `address.countries`). Save path at `ConfigTransformer.php:535-542` unwraps via `array_filter(array_map(…))` (mirrors the same sibling pattern). Browser round-trip in cef-1-2 (byte-diff zero) and cef-6-2 Scenario F (cloned showcase) both confirmed no structural change. No `setStringOpt('post_type', …)` call remains.

**`taxonomy`** (taxonomy field type): unchanged, per A1's invalidation. `setStringOpt` at line 546 is correct because `taxonomy` is a single string on disk (showcase.yaml:587, 594). Validation: code matches spec; no gap.

**`children.sections`** (children field type): preserved through the round-trip in both directions and both shapes. Load direction wraps bare handle strings as `{_id, sectionHandle}` and inline section objects as `{_id, handle: 'child-section', values: {_inline: true, …}}` (ConfigTransformer.php:941-972). React reconciliation moves `_inline` to `lostValues` because it is not in `child-section.yaml`'s schema. `ChildrenField.tsx:155-158` detects the marker in `lostValues` to render the "Inline" badge. Save direction unwraps both shapes: shape (a) writes back the bare handle string, shape (b) reconstructs the inline section object including `category`, `templatePath`, `image`, `icon` from `values` or `lostValues` fallback (ConfigTransformer.php:641-671). A legacy branch (667-671) preserves pre-cef-5-3 inline shapes verbatim for backward compatibility. Round-trip verified end-to-end by cef-5-3 Scenario E (category + nested fields survive save/reload) and Phase 5 re-review.

No data-flow breaks. No produce-but-never-consume keys. No consume-but-never-produce keys.

### Cross-Phase Consistency

- **Transformer helper usage**: `setIfPresent`, `setEditorOpt`, `setBoolOpt`, `setStringOpt`, `stripId`/`stripIds`, `generateId` are used consistently across all Phase-1 and Phase-4 and Phase-5 additions. No invented variants.
- **Repeater-of-strings pattern**: `post_type` (Phase 1), `link.types` (pre-existing), `address.countries` (pre-existing) all use the identical `{_id, value}` load shape and `array_filter(array_map(…))` save. No drift.
- **Field-type YAML shape**: `hidden.yaml` (cef-4-3) and `child-section.yaml` (cef-5-2) both declare `handle`, `label`, `category`, `fields`; `child-section.yaml` additionally sets `hiddenFromPicker: true` per the cef-5-2 mechanism. Both pass `lint:config:field-types` (39/39). Consistent with the pre-existing field-type YAML shape.
- **React component conventions**: `FIELD_COMPONENTS` registry in `FieldRenderer.tsx` is the single dispatch point; no new switch/case branches added. Partition helpers are inlined in their component bodies (no extraction to a shared utility); the `premature-abstraction` lesson was explicitly tested in Phase 6 L1 and held.
- **No barrel exports introduced**: confirmed by inspection — both `ComponentBody.tsx` and `TopLevelFields.tsx` import directly from `@/components/fields/FieldRenderer`, not a barrel.
- **Naming drift**: none observed. `sectionHandle` (handle-reference key), `_inline` (marker), `childrenSections` (transformer-storage key), `pickerFieldTypes` (filtered list) are each used in exactly one meaning across the codebase.

### Completeness Check

All four acceptance criteria verified in the final code state:

1. **showcase.yaml round-trips without crashes and without structural data loss.** Verified end-to-end by cef-1-2 (save + reload) and cef-6-2 Scenario F (cloned showcase, zero structural diff). Phase 3 audit identified all drift classes; Phase 4 resolved every Data Loss and Shape Drift finding; cosmetic differences are accepted. PASS.
2. **content-22.yaml round-trips preserving `multiple` and the full inline `sections` tree.** Verified by cef-5-3 Scenario E (category + nested fields survive save/reload). The pre-existing `meta_tag` inline section was restored during Phase 5 review-fix (H1 resolution) and remains intact in HEAD. PASS.
3. **Field editor for any common-options field type shows Content + Options tabs; `tab`/`tabs`/`sections` show single view.** Verified by cef-6-2 Scenarios A (Text → tabs), E (Children → tabs), B (Tabs → single), C (Tab → single), D (Sections → single). Negative canary is structural (via `commonFields.length === 0` guard), not imperative — if a common option is ever added to `tab.yaml`/`tabs.yaml`/`sections.yaml`, the tabs will appear and the negative test will flag it. PASS.
4. **Common options list is defined in a single source of truth, co-located with the field registry.** `COMMON_OPTION_HANDLES` is exported from `FieldRenderer.tsx:137-143`, directly adjacent to the `FIELD_COMPONENTS` registry. Consumed by `ComponentBody.tsx:3` and `TopLevelFields.tsx:3` only. No duplicated copies in the codebase. PASS.

No planned capabilities were silently dropped. Two unplanned additions are documented as deviations: cef-4-5's `DUMP_EMPTY_ARRAY_AS_SEQUENCE` flag and cef-5-3's transformer scope expansion. No gap where a skill references a capability nothing provides.

### Component Boundary Analysis

**Transformer ↔ React data-layer boundary.** Clean. `_inline` is a render-layer concern encoded as a single boolean marker at the storage-wrap site. React reconciliation moves it to `lostValues` without any render-layer awareness. `ChildrenField.tsx:155-158` reads the marker to decide rendering strategy. No shared type definitions beyond `SectionConfig`, no cross-file imports from PHP to React (obviously) or between the data layer and the field-type YAMLs. The boundary is maintained.

**Partition render ↔ inline-section render.** Separate code paths. `ComponentBody.tsx` (partition) reads `SectionConfig.fields`; `ChildrenField.tsx` (inline detection) reads `Section.lostValues._inline`. The two never interact. Confirmed by inspection: `ComponentBody.tsx` does not import `ChildrenField`, `ComponentList`, or `ComponentCard`.

**FIELD_COMPONENTS registry ↔ COMMON_OPTION_HANDLES tuple.** Both live in `FieldRenderer.tsx`. The registry dispatches on `field.handle` (field type); the tuple dispatches on the same key space but for a different purpose (option categorisation). No overlap, no conflict.

**EditorStateContext ↔ sectionLists.** Phase 5 review-fix added `useSectionLists()` wiring in `addSection`; `removeSection`/`duplicateSection`/`moveSection` don't need it today (documented in JSDoc per Phase 5 L2 resolution). If future work adds handle-string resolution to those callbacks, the `mutation-context-wiring` lesson will fire.

### Previous Review Integration

All phase reviews closed on APPROVE (Phase 5 after one REQUEST_CHANGES cycle). Tracking the "address later" / "non-blocking" items from each:

- Phase 1 L1 (empty-array `post_type` elision on save): carried forward to Phase 4 cef-4-5; resolved uniformly via `DUMP_EMPTY_ARRAY_AS_SEQUENCE`. Closed.
- Phase 2 L1 (schema-offset prompt hint for hidden field): deferred to template catalogue; no code impact. Accepted as non-blocking.
- Phase 3 M1 (SD-2 conflation into a/b): resolved in Phase 4 by cef-4-5 correctly treating SD-2a as a DL-4 consequence and SD-2b as an independent serialiser issue. Closed.
- Phase 3 L1 (Method section pre-save cleanliness assertion): informational only. Accepted as non-blocking.
- Phase 3 L2 (DL-3 primary/secondary cause weighting): resolved by cef-4-3's implementation (hidden.yaml creation + two transformer cases). Closed.
- Phase 4 M1 (A2 assumption-log Pending): resolved during Phase 4 review-fix; A2 now `Validated 2026-04-16`. Closed.
- Phase 4 L1 (select load-path key order): carried forward to this review as L1. Not fixed.
- Phase 4 L2 (hidden.yaml category="Text"): accepted as the only canonical choice; revisit if an "Internal" category appears. No action.
- Phase 5 H1 (content-22.yaml fixture loss): resolved by cef-5-3 + review-fix. Closed.
- Phase 5 M1 (`tab.yaml` inner picker showing child-section): resolved in Phase 5 review-fix iteration 1. Closed.
- Phase 5 M2 (no `sectionLists`-threading test): resolved in Phase 5 review-fix iteration 1. Closed.
- Phase 5 M3 (`architecture/recursive-nesting.md` changelog): resolved in Phase 5 review-fix iteration 1. Closed.
- Phase 5 L1/L2: resolved in Phase 5 review-fix iteration 1. Closed.
- Phase 5 M4/L3/L4 (deviation record / Path 2 test / badge accessibility): resolved in Phase 5 review-fix iteration 2. Closed.
- Phase 6 L1 (partition duplication between ComponentBody and TopLevelFields): accepted as deliberate (inline-private-helper pattern; `premature-abstraction` lesson held). No action.
- Phase 6 L2 (leftover screenshot files): carried forward to this review as L3. Not fixed.

No finding fell through the cracks into a Critical or High at full-spec scope. The two carried-forward Lows (select load-path order; leftover screenshots) are repository-hygiene items, not functional issues.

### Spec Fidelity

Deviations recorded in the spec:

- **cef-4-5 (serialisation flag)**: chose `Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE` over the alternative shapes. Assessment in retrospect: **right call**. The flag applies globally to `ConfigFileManager::writeFile()` and `duplicateFile()` (two call sites), making all future empty-array field types serialise consistently. The flag's effect is well-bounded: it emits `[]` for genuinely-empty PHP arrays, and the PHP YAML loader normalises both `[]` and `{  }` back to `[]`. No new technical debt. Alternative shapes (omit empty key; call-site guard) would have required per-type handling in every future empty-array introduction — that would have been the debt.

- **cef-5-3 (transformer scope expansion)**: the fence's predicate ("RENDER/INTERACTION fix, not STORAGE/TRANSFORMER fix") was wrong, not the fix. The `_inline` marker is the minimum storage-level disclosure required to make inline sections visible in the config-editor surface; it is architecturally clean because:
  - It is set only on the load path (write-only from the transformer's perspective); the save path inspects `sectionHandle` vs `values.fields`, not `_inline`.
  - React reconciliation moves it to `lostValues` naturally (via the schema-not-mentioned rule) — no special React code runs to put it there.
  - `ChildrenField.tsx:155-158` reads it via a single filter on `lostValues._inline === true`.
  - A legacy-shape branch (line 667) preserves pre-cef-5-3 inline data for backward compatibility.
  This is a stable contract, not debt. The Phase 5 re-review's APPROVE verdict recorded the same conclusion.

- **cef-6-2 (integration-site ambiguity, two-site implementation)**: a genuine deviation recorded in `tasks/index.yaml:380-399` and session-020. Assessment: **acceptable**. The iteration-1 placement in `TopLevelFields.tsx` was based on an incorrect spec-assumed URL (`type=field-type`) that does not exist in the PHP router; iteration 2 added the correct site (`ComponentBody.tsx`) while keeping `TopLevelFields.tsx` as future-proofing per the evaluator's explicit suggestion. The two-site implementation creates a duplication (flagged as Phase 6 L1), but it is symmetric and each site is self-contained — no cross-file coupling, no shared utility. The alternative (removing the `TopLevelFields` partition code) would require readding it if the PHP router ever exposes field-type editing directly.

Deviation-budget assessment: the spec projected 3–5 deviations; actual count is 3 (cef-4-5, cef-5-3, cef-6-2), exactly at the lower bound. No "under-deviation" concern as the review prompt's framing suggested (that framing was based on a stale count of 2). This is healthy: neither surprise-free (which would imply under-testing) nor over-run (which would imply plan drift). The three deviations cover three of the four risk categories the plan anticipated (Phase 4 scope unknowns → cef-4-5; Phase 5 design open question → cef-5-3; Phase 6 integration-site ambiguity → cef-6-2); Phase 1 did not need a second-crash deviation, which is the fourth anticipated risk. The plan's risk analysis was accurate.

No silent drift identified. A careful read of process-reflection files across all tasks turned up no "I had to change approach here" notes that were not formalised as deviations.

### Process Observations

#### Systemic Friction Points

Aggregated across 20 process-reflection files:

- **`grep` → `rp` alias collision** (4+ tasks): generator or evaluator tries `grep -E`/`grep --include` and hits the zsh alias. Always a quick recovery (switch to `rg`), but recurring. Mentioned in Phase 4 L3 and Phase 6 process observations.
- **`rg --include` vs `rg -g '*.ext'`** (2 tasks: cef-1-2, cef-6-2): generators conflate the grep flag with rg's glob filter. CLAUDE.md notes the `rp` alias but does not detail rg flag differences.
- **Docker containers not running at evaluator start** (Phase 1, Phase 4): evaluator must run `make up && make isAccessible` before `make test`. Phase 1 review recommended making this a mandatory preflight step; the recommendation landed in later evaluator prompts and Phase 4 reports no friction here.
- **Agent-browser ref invalidation after scroll-then-expand** (Phase 1, Phase 5, Phase 6): captured refs go stale after the page layout shifts. MEMORY.md says "snapshot first, then use @ref"; the phase-review recommendations suggest strengthening "re-snapshot after scroll-then-expand sequences, not only after scroll".
- **Large snapshot output navigation** (Phase 6 cef-6-2): `showcase.yaml` has 50+ component cards; full snapshot output is slow to navigate. Evaluator used `rg` filters; productivity drag, not correctness risk.
- **Subagent Write tool restriction for legitimate markdown deliverables** (Phase 3 cef-3-1): the Write tool was rejected for a task whose declared deliverable was a named markdown file. Generator fell back to bash heredoc. Structural issue with the subagent permissions model, not a prompt issue.

#### Phase-over-Phase Improvement

- **Pipeline preflight discipline**: Phase 1 evaluator had to discover Docker state by trial; Phase 4 evaluators ran `make ps`/`make up` as a standard first step. The Phase 1 recommendation was absorbed.
- **Predecessor handoff runtime-read pattern**: discovered in cef-4-1, formalised as `handoff-runtime-read` lesson (weight 1) after cef-4-2 through cef-4-5 all needed it. Phase 5 and Phase 6 generators continue to do this cleanly.
- **Sweep table in generator handoffs**: emerged in cef-4-4, formalised as `sweep-table-in-handoff` lesson (weight 1), reused in cef-4-5 and cef-5-2 as evidence for `fix-all-errors` and `spec-category-assumption-verification`.
- **Fixture isolation via `git checkout --`**: the Phase 5 `content-22.yaml` incident (H1) triggered a template update; Phase 6 cef-6-2 Scenario F cleanly used a cloned fixture + `git checkout --` reset, confirming the discipline held.

#### Step-Specific Patterns

- **Generator reflections** heavily feature rg/zsh alias friction and Docker preflight gaps early on; both decline over time.
- **Evaluator reflections** feature browser-ref invalidation and snapshot-navigation friction throughout; slower decline because each new browser-testing scenario has unique navigation geography.
- **Documentation reflections** report consistently zero-to-low friction. The two-step progress index pattern (Write session file first, then Edit index.yaml) is robust.

#### Prompt Improvement Recommendations

1. **CLAUDE.md: add one-liner on rg flag set.** "rg uses `-g '*.ext'` for glob filtering, not `--include=`; use `-F` for literal braces or other regex metacharacters." Evidence: 6+ occurrences across Phases 4, 5, 6. Target file: `.claude/CLAUDE.md`. Priority: low (individually trivial; aggregate cost is real).

2. **`templates/evaluator/prompt.md` (browser scenario section): require URL route-existence check before scenario authoring.** A browser scenario URL must be verified to resolve to the expected handler (grep the PHP router or run a smoke-test navigation). Evidence: cef-6-2 iteration-1 wasted a browser-test pass on the non-existent `type=field-type` URL; the wrong route resolved to the section editor's else-branch, making the failure silent. Priority: medium.

3. **`templates/evaluator/prompt.md` (browser-testing sub-section): strengthen "re-snapshot" discipline.** Change "re-snapshot after scrolling" to "re-snapshot after any scroll or expand sequence — refs captured before a layout shift may not cover newly-revealed elements." Evidence: 3+ ref-invalidation incidents across Phases 1, 5, 6. Priority: low.

4. **`templates/generator/react-component.md`: name the inline-private-helper midpoint pattern explicitly.** The `premature-abstraction` lesson reads as a hard ban on any helper; generators spend paragraph-length justifications defending private per-file helpers. Adding a bullet — "Private helpers defined inside a component body are allowed when two render sites share structure; they do not count as abstraction because scope is local" — would save those justifications. Evidence: cef-6-2 generator handoff devoted material space to this. Priority: low.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Cross-phase prescription roll-up:

| Lesson | Prescribed on (tasks) | Effectiveness |
|---|---|---|
| `refactors-replace` | cef-1-1, cef-2-2 | Both: applied cleanly. cef-1-1 deleted the invalidated `post_type` design comment; cef-2-2 removed `src/dev/` without a compatibility shim. Strong evidence. |
| `reconciliation-awareness` | cef-1-2, cef-1-review, cef-4-1, cef-4-2, cef-4-3, cef-4-4 | All six: applied with browser round-trip verification. Discovered the `childrenSections` third-level fix in cef-4-1. Strong evidence. |
| `out-of-scope-validation` | cef-2-2, cef-3-1, cef-5-1 | All three: applied under genuine temptation. cef-3-1 is the cleanest positive example (generator declined two fixable issues during audit). Strong evidence. |
| `fix-all-errors` | cef-4-1, cef-4-4, cef-4-5 | All three: applied via sweep tables. Produced auditable artefacts. Strong evidence; supports the Phase 4 recommendation to promote to weight 3. |
| `spec-category-assumption-verification` | cef-5-1, cef-5-2, cef-5-review | All three: cef-5-1's six-picker-surface enumeration surfaced the `tab.yaml` nested-picker gap; cef-5-2's sweep table applied it at finer grain. Strong evidence; Phase 5 recommended promotion to weight 3 (now landed). |
| `schema-generation-invariant` | cef-5-review (new) | Prescribed as emerging (weight 1) after the iteration-1 hand-edit miss. Catalogued correctly. |
| `mutation-context-wiring` | cef-5-review (new) | Prescribed as emerging (weight 1) after the iteration-2 crash. Catalogued correctly. |
| `portal-container-radix` | cef-6-2 | Applied as verified no-op: generator confirmed `TabsContent` uses inline `Content`, not `Portal`. Correct lesson behaviour — the verification is the application. |
| `premature-abstraction` | cef-6-2 | Applied under pressure during iteration-1 → iteration-2 transition. Generator declined to extract a shared helper despite two-site duplication. Strong evidence; Phase 6 L1 is the interesting corner case (two-site duplication lives, defensible). |

Every prescribed lesson was applied. No lesson was uniformly reported as no-op across its prescriptions (the closest is `portal-container-radix` on cef-6-2, but a single verified no-op is the lesson working correctly). No code evidence contradicts a self-report.

### Suggested Actions

**Promote `handoff-runtime-read` from weight 1 to weight 2.** Applied successfully across cef-4-2 through cef-4-5 (four tasks), plus implicitly in cef-5-3 and cef-6-2 (generators read predecessor handoffs to locate shifted line numbers). Weight-2 ("repeated") matches the evidence.

**Promote `sweep-table-in-handoff` from weight 1 to weight 2.** Used in cef-4-4, cef-4-5, cef-5-2 (three tasks), each producing auditable sweep tables that made phase reviews trivial. Weight-2 matches.

**Candidate new lesson — "spec-assumed-URL-verification" (weight 1, emerging, category: process).** Surfaced in cef-6-2: spec assumed `type=field-type` URL existed; the assumption was not verified against the PHP router; iteration-1 integration site was chosen on the wrong basis. Remediation signature: "Before baking a URL into a browser scenario or task prompt, verify the route exists (grep the router file or run a smoke navigation). Non-existent routes may silently resolve to a fallback handler, making the failure invisible." Low-frequency so far (one occurrence) — watch for a second case before promoting to weight 2.

**Candidate new lesson — "fixture-isolation-for-round-trip-tests" (weight 2, category: testing).** The Phase 5 `content-22.yaml` incident was followed by Phase 6's explicit fixture-isolation pattern (cef-6-2 Scenario F clones showcase to a throwaway path). A lesson would make the practice prescribable on future browser-testing tasks. Recommended weight: 2 (repeated — once as a failure in Phase 5, once as a successful pattern in Phase 6). The Phase 5 review-fix iteration 1 already added fixture-isolation guidance to `evaluator/prompt.md`; promoting that to a lesson entry makes it discoverable at prescription time.

**No deprecations suggested.** Every prescribed lesson carries its weight in this spec.

**No merges suggested.** The prescribed lessons are cleanly separated (breadth vs depth vs restraint vs discovery disciplines).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

Across 20 execution tasks plus two review tasks, prompt effectiveness was high. The clearest signals:

- **Positive evolution**: early-phase task prompts were authored with detailed file-line references (e.g., cef-1-2's `predecessor-state.md` static context file). Later-phase prompts relied more on runtime handoff reads and were terser — consistent with the emerging `handoff-runtime-read` pattern.
- **Template selection was consistently appropriate**: `generator/general.md` for YAML edits and PHP transformer work (11 tasks), `generator/refactor.md` for cef-2-2's dev harness removal, `generator/add-field-type-yaml.md` for cef-4-3 and cef-5-2, `generator/react-component.md` for cef-5-3 and cef-6-2, `generator/skill-implementation.md` for cef-5-1's spike (corrected at task-creation time to `generator/audit.md`, per Phase 5 task-creation-result). One noted template-selection correction (cef-5-1); no systematic misselections.
- **Validations accuracy**: every task's `validations` array matched the actual technology footprint. The `php-evaluator.md` vs default `evaluator/prompt.md` selection rule held consistently in Phase 4 (cef-4-2/4/5 → php-evaluator; cef-4-1/3 → default because TS tests in scope).

One template effectiveness miss:

- **cef-6-2 iteration-1 integration-site error** was not a template issue per se, but the `react-component.md` template did not prescribe "verify live PHP routing before choosing a site". This is a concrete template improvement candidate (see Recommendation 2 below).

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| cef-1-1 | 1 | standard | 3 | adapted `add-field-type-yaml.md` for existing-file edit |
| cef-1-2 | 1 | standard | 7 | added `predecessor-state.md` static context; adapted `php-evaluator.md` |
| cef-1-review | 1 | review | - | `review/phase-review.md` |
| cef-2-1 | 2 | standard | 4 | heavy stripping of `generator/general.md` + `evaluator/prompt.md` for fixture-only work |
| cef-2-review | 2 | review | - | `review/phase-review.md` |
| cef-2-2 | 2 | standard | 3 | `generator/refactor.md` |
| cef-3-1 | 3 | standard | 7 | generator reframed as auditor; evaluator stripped of mechanical+browser phases |
| cef-3-review | 3 | review | - | `review/phase-review.md` |
| cef-4-1 | 4 | standard | ~4 | coordinated-fix framing; sweep-discipline lesson |
| cef-4-2 | 4 | standard | ~3 | single-key rename shape |
| cef-4-3 | 4 | standard | ~5 | `add-field-type-yaml.md` + verify-then-fix procedure |
| cef-4-4 | 4 | standard | ~3 | ordering-fix shape with prescribed output order |
| cef-4-5 | 4 | standard | ~4 | three-shape dispatch; `requires_human_review: true` |
| cef-4-review | 4 | review | - | `review/phase-review.md` |
| cef-5-1 | 5 | spike | ~5 | `generator/audit.md` (advisory plan-time mismatch corrected) |
| cef-5-2 | 5 | standard | ~6 | `add-field-type-yaml.md` + conditional php-test |
| cef-5-3 | 5 | standard | ~7 | `react-component.md`; scope deviation documented |
| cef-5-review | 5 | review | - | `review/phase-review.md` (two cycles) |
| cef-6-1 | 6 | standard | ~3 | surgical edit; plan/YAML discrepancy flagged |
| cef-6-2 | 6 | standard | ~6 | `react-component.md` with integration-site three-outcome guidance |
| cef-6-review | 6 | review | - | `review/phase-review.md` |
| cef-review-full | 999 | review | ~10 | adapting `review/full-spec-review.md` |

### Cross-Phase Template Usage

**`generator/general.md`** (11+ tasks across Phases 1–6)
- Consistently the correct baseline for YAML edits and PHP transformer changes.
- Repeated customisation: "heavy stripping for fixture-only work" (cef-2-1, cef-3-1 audit). Phase 3 review proposed a dedicated `generator/audit.md` variant; created and used in cef-5-1. Evolution: good.
- Repeated customisation: "predecessor-handoff runtime read" (cef-4-1 through cef-4-5). Codified as the `handoff-runtime-read` lesson and proposed as a `generator/general.md` addition in Phase 4 review Recommendation 2. Whether the template itself landed the edit is outside this review's scope; the lesson exists.

**`generator/add-field-type-yaml.md`** (cef-4-3, cef-5-2)
- cef-5-2 invalidated the default rule "no `hiddenFromPicker` flag". Phase 5 review Recommendation 1 rewrote the Picker Visibility section; Phase 5 review-fix iteration 1 applied the template update (per the re-review's "Template Catalogue (Applied in Review-Fix 1)" section). Evolution: good.

**`generator/react-component.md`** (cef-5-3, cef-6-2)
- Both tasks encountered integration-site ambiguity. cef-5-3's scope-fence predicate was wrong; cef-6-2's URL assumption was wrong. The common signal is: the template does not prescribe a live-surface verification step before site selection. Template improvement candidate (see Recommendation 2 below).

**`generator/skill-implementation.md`** (cef-5-1 planned)
- Corrected to `generator/audit.md` at task-creation time because cef-5-1's deliverable was a markdown notes document, not a skill implementation. This is a composition-diagram selection miss: the plan's template choice did not match the task shape. Corrected cleanly. No further template issue.

**`evaluator/prompt.md`** (every execution task)
- Three repeated customisations across the spec: (1) byte-level diff gate lifted for browser round-trip tasks, (2) scope-containment gate added for audit and spike tasks, (3) fixture-isolation rule added after Phase 5 H1. Phase 5 review-fix iteration 1 applied the fixture-isolation update to the template. Evolution: good.

**`review/phase-review.md`** (6 phase reviews)
- Applied consistently. No customisation pattern recurred at a formalisation threshold.

### Customisation Frequency

| Customisation | Occurrences | Recommendation |
|---|---|---|
| "Predecessor handoff runtime read" | 5+ tasks (cef-4-1..5, cef-5-3, cef-6-2) | Already formalised as `handoff-runtime-read` lesson; template edit to `generator/general.md` still pending per Phase 4 R2 |
| "Sweep table in generator handoff" | 3 tasks (cef-4-4, cef-4-5, cef-5-2) | Already formalised as `sweep-table-in-handoff` lesson; template edit to `handoff/generator-result.md` still pending per Phase 4 R4 |
| "Fixture isolation via clone-or-restore" | 2+ tasks (cef-5-3 as negative; cef-6-2 as positive) | Template edit landed in Phase 5 review-fix iteration 1; lesson still not catalogued (see Section 2 suggestion) |
| "Docker preflight — `make up && make isAccessible`" | 2+ tasks (cef-1-2, cef-4-*) | Phase 1 R1 recommended addition to `php-evaluator.md`; landed based on Phase 4's zero-friction reports |
| "Live-surface verification before integration-site selection" | 2 tasks (cef-5-3, cef-6-2) | Not yet formalised — candidate for `generator/react-component.md` addition (see Recommendation 2) |

### Composition Diagram Accuracy

One plan-time misselection: cef-5-1's advisory template was `generator/skill-implementation.md` in the plan; the correct template (`generator/audit.md`, created during Phase 3) was chosen at task-creation time. This is the composition diagram's selection criteria catching up with the emerging audit-task pattern. No other misselections.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template**: `.claude/templates/generator/general.md`
- **Change**: Formally add the "Predecessor Handoff Runtime Read" step as a named sub-section. Proposed language: "If this task has completed predecessors that modified the same file, read each predecessor's `generator-result-*.md` handoff before making any edits. Task-prompt line numbers reflect task-creation-time state and may have shifted."
- **Evidence**: cef-4-1 through cef-4-5 all depended on this (four tasks in Phase 4 alone); cef-5-3 and cef-6-2 continued the pattern. The `handoff-runtime-read` lesson exists but is emerging (weight 1) — codifying the step in the template makes it discoverable without requiring a prescription.
- **Rationale**: Reduces reliance on lesson prescription for a step that should be baseline behaviour for sequential same-file edits.

**Recommendation 2** (priority: medium, scope: single-template)
- **Template**: `.claude/templates/generator/react-component.md` and/or `.claude/templates/evaluator/prompt.md`
- **Change**: Add a "Live-Surface Verification" step to the generator template for React component work: "Before choosing an integration site or baking a browser-scenario URL, verify the live surface: (a) grep the PHP router for the route handler, (b) run a smoke-test navigation to confirm the route resolves to the expected component, (c) read the rendering component to confirm the field list actually includes the handles you expect to partition."
- **Evidence**: cef-5-3's scope-fence predicate was wrong (render-layer fence could not cover the load-path drop of inline sections); cef-6-2's URL assumption was wrong (`type=field-type` does not exist). Both cost one iteration each. Same root cause: no step between prompt-reading and code-writing that interrogates the live surface.
- **Rationale**: Prevents the recurring "right code at wrong site" failure mode. Complementary to `spec-category-assumption-verification` (which operates at the spec level) and `reconciliation-awareness` (which operates at the data-flow level) — this operates at the routing/rendering-surface level.

**Recommendation 3** (priority: low, scope: cross-template)
- **Template**: `.claude/CLAUDE.md` (project-level) + `.claude/templates/generator/general.md`
- **Change**: Add a one-liner under the existing Tools section in CLAUDE.md: "rg uses `-g '*.ext'` for glob filtering (not `--include=`). For literal braces or regex metacharacters, use `rg -F`." Mirror the note briefly in `generator/general.md`'s grep section.
- **Evidence**: 6+ occurrences of rg/grep-flag friction across Phases 1, 4, 5, 6.
- **Rationale**: Small recurring micro-frictions across multiple specs; template-level fix is cheap.

**Recommendation 4** (priority: low, scope: single-template)
- **Template**: `.claude/templates/generator/react-component.md`
- **Change**: Add a sub-bullet under premature-abstraction guidance: "Inline private helpers (functions defined inside a component body, scoped to the component and not exported) are the allowed midpoint between literal duplication and shared utility extraction. They satisfy `premature-abstraction`'s 3+ usages threshold by being re-usable only within one component."
- **Evidence**: cef-6-2 generator handoff devoted paragraph-length justification to the private `renderFieldList` helper; the `premature-abstraction` lesson is often read as a hard prohibition on any helper.
- **Rationale**: Saves future generators the justification work; names a defensible intermediate pattern.

**Recommendation 5** (priority: low, scope: documentation)
- **Template**: N/A — spec file edit
- **Change**: Edit `.claude/specs/config-editor-fixes/spec.md` Architecture Overview to name the canary path explicitly: "Showcase as informal regression canary — `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` (the WordPress-reachable fixture)."
- **Evidence**: Finding M1 above. The stale reference is in the spec's current-state documentation, not the historical plan.
- **Rationale**: Maintains spec-doc accuracy for future review/template agents; one-line edit.

---

## Process Observations

### Systemic Friction Points

- `grep`/`rg` flag-set friction (6+ occurrences). See Template Recommendation 3.
- Agent-browser ref invalidation after scroll-or-expand (3+ occurrences). See Prompt Improvement Recommendation 3 above.
- Live-surface verification gap (2 occurrences: cef-5-3 fence, cef-6-2 URL). See Template Recommendation 2.

### Phase-over-Phase Improvement

Discernible positive trend: Docker preflight disciplined from Phase 4 onwards; predecessor handoff runtime read consolidated from Phase 4 onwards; fixture isolation formalised between Phase 5 and Phase 6. No persistent friction across all six phases.

### Step-Specific Patterns

Generator reflections: declining friction over time; rg and Docker issues concentrated in early phases.
Evaluator reflections: browser-testing friction persistent (new navigation geography per task); mechanical-check friction declined.
Documentation reflections: near-zero friction throughout; the two-step progress index pattern is robust.

### Prompt Improvement Recommendations

Consolidated above in the Template Catalogue Recommendations section.

---

## Recommendation: APPROVE

The `config-editor-fixes` spec is coherent, complete, and ready to transition to `completed.yaml` via `cef-final`.

**Closure readiness**: READY.

- All four acceptance criteria verified in the final code state.
- All six phase reviews closed on APPROVE (Phase 5 after one REQUEST_CHANGES cycle).
- All mechanical validations pass in the final state.
- All deviations documented and defensible.
- Assumption Validation Log complete (all six rows have final status with Outcome text).
- No Critical or High findings in this full-spec review.
- Two Medium findings (M1 stale `src/dev/configs/showcase.yaml` reference in spec Architecture Overview; M2 deviation-count discrepancy between `tasks/index.yaml` and the cef-review-full prompt/handoff) are documentation-hygiene items, not code defects.
- Three Low findings are repository-hygiene items carried forward from phase reviews and explicitly accepted as non-blocking.

**Suggested review-fix scope** (all optional, none block spec closure):

1. **M1**: edit `spec.md` Architecture Overview to name the canary path explicitly (one-line edit). Recommended.
2. **M2**: add a short note in the progress session for cef-review-full clarifying the count discrepancy (no code change; documentation bookkeeping). Recommended.
3. **L1**: reorder `ConfigTransformer.php:801-808` select case keys to match save-path order (cosmetic PHP edit). Optional.
4. **L3**: `git rm` the iteration-1 screenshot files in `cef-6-2/handoffs/screenshots/`. Optional.
5. **Lesson catalogue**: promote `handoff-runtime-read` and `sweep-table-in-handoff` from weight 1 to weight 2; add `fixture-isolation-for-round-trip-tests` (weight 2); consider `spec-assumed-URL-verification` (weight 1, emerging). Recommended as a separable lesson-update pass.
6. **Template catalogue** (Recommendations 1–4 above): mostly small template edits; can be bundled into a single cross-template update task or spawned separately. None block closure.

The spec achieved its stated stabilisation goals with discipline. The discovery-driven phase order worked exactly as the plan intended: Phase 3's audit surfaced seven concrete findings, Phase 4 closed them with five surgical patches plus one deviation, Phase 5 added the missing UI with one justified scope expansion, Phase 6 added the final UX refinement with one integration-site deviation. Round-trip fidelity for `post_type`, `taxonomy`, and `children.sections` is demonstrably preserved end-to-end. Showcase.yaml and content-22.yaml both round-trip cleanly in the current code state.

**Ready for cef-final.**
