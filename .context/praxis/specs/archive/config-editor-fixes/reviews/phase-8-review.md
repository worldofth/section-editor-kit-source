# Code Review: config-editor-fixes - Phase 8: Full end-to-end through the config editor (Arc B)

## Summary

Phase 8 closes the gap Phase 7 left open: the kitchen-sink fixture was file-authored in Arc A, so the config-editor UI surface that this spec exists to fix had never been exercised end-to-end. Phase 8 audited that surface (cef-8-1), repaired the broken forms (cef-8-2), authored `kitchen-sink-arc-b.yaml` through the config-editor UI (cef-8-3), round-trip-verified it against the cef-7-7 Arc-A baseline (cef-8-4), and fixed the blocking findings that the verification surfaced (cef-8-5).

Five tasks landed in phase order. cef-8-1 audited 39 field-type forms and surfaced 2 Broken (repeater F-1, tabs F-2). cef-8-2 expanded beyond the narrow audit fix: human review caught that `pickerFieldTypes` + `hiddenFromPicker` existed solely to mask a misplacement of `child-section.yaml` / `tab.yaml` in `fieldTypes`. The ad-hoc cleanup inlined both schemas into their parent configs, deleted the standalone YAMLs, removed the emission + flag, and along the way surfaced two latent data-layer bugs (`findSectionConfigByPath` lost numeric-index context; `findSectionConfigByHandle` had no cycle guard). Both were fixed inside the same atomic commit (f603c37e) with a new regression test. cef-8-3 required five browser sessions (four failed due to `&&`-chained agent-browser races) but eventually authored all 35 Arc-A field types through the UI, surfaced B-1 (phantom nameless number field from missing Save validation) and B-2 (inline child-section schema has no `category` input). cef-8-4 applied the cef-7-7 browser-crash-fallback pattern: `kitchen-sink-arc-b` was absent from `main.yaml`'s content-edit picker (N-1), so the verifier used WP-CLI to populate the page directly, then verified DOM render. 31/35 fields at parity with Arc A; one regression (R-1, ksRange / ksRangeSingle handle mismatch); all five must-pass criteria (F-1 ksFile, F-2 ksSelectMultiple+ksCheckbox, F-3 ksRepeater, F-4 sectionId HEADLINE, F-7 ksGallery) pass at the DOM render layer — an improvement on cef-7-7 which was storage-only. cef-8-5 closed R-1 (YAML handle rename), N-1 (main.yaml registration), B-1 (new `SaveValidator.tsx` null-rendering component), and B-2 (added `category` field to the inline child-section schema in `children.yaml`). All four scenarios browser-verified by the evaluator.

Phase 8 answers the spec's primary question — does the config-editor surface produce a fixture that round-trips through the content-edit path? — affirmatively. After cef-8-5, Arc B is at parity with Arc A across all must-pass criteria.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` | +223/-0 | PASS — new fixture authored through the UI (cef-8-3) + 1-line handle rename (cef-8-5 R-1) |
| `site/web/app/themes/sage/config/post-types/main.yaml` | +1 | PASS — N-1 registration (cef-8-5) |
| `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml` | ±1 | PASS — `sections: []` → `sections: "fieldTypes"` (cef-8-2) |
| `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` | +43/-5 | PASS — inlined child-section schema + category field (cef-8-2, cef-8-5 B-2) |
| `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` | +28/-5 | PASS — inlined tab schema (cef-8-2) |
| `site/web/app/plugins/wp-component-editor/configs/field-types/child-section.yaml` | DELETED | PASS — schema moved inline (cef-8-2) |
| `site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml` | DELETED | PASS — schema moved inline (cef-8-2) |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` | +3/-7 | PASS — removed `pickerFieldTypes` emission + `hiddenFromPicker` filter (cef-8-2) |
| `site/web/app/plugins/wp-component-editor/schemas/*.schema.json` | -4 each | PASS — regenerated after `hiddenFromPicker` removal (cef-8-2) |
| `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` | +19/-26 | PASS — test assertions updated for new data contract |
| `src/contexts/ConfigContext.tsx` | +25/-4 | PASS — Fix B cycle guard on `findSectionConfigByHandle` (cef-8-2) |
| `src/lib/sectionsDataLayer.ts` | +67/-14 | PASS — Fix A + A.1 runtime `rootValues` threading and `section.values` narrowing (cef-8-2) |
| `src/lib/sectionsDataLayer.test.ts` | +103 | PASS — regression test for nested-tabs path traversal |
| `src/types/index.ts` | -4 | PASS — `hiddenFromPicker` removed (cef-8-2) |
| `src/components/SaveValidator.tsx` | +77 (new) | PASS — B-1 Save-validation guard mirroring FilePathSync pattern (cef-8-5) |
| `src/App.tsx` | +2 | PASS — SaveValidator mounted in editor content (cef-8-5) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean (0 diagnostics) |
| Lint | PASS | `npm run lint` clean (0 warnings) |
| Tests | PASS | 95 files / 1596 tests pass |
| Build | PASS | `npm run build` 31 chunks, 2.4s |
| lint-config | PASS | 10 files (9 blocks + 2 post-types, including the new kitchen-sink-arc-b.yaml) |
| lint-config-field-types | PASS | 37 files (down from 39 after deleting child-section.yaml + tab.yaml) |

All mechanical gates green at HEAD (commit 76f1a750).

## What's Good

- **The architectural cleanup in cef-8-2 is the standout win of Phase 8.** It eliminated three redundant mechanisms (`pickerFieldTypes` named list, `hiddenFromPicker` flag, two standalone YAML files) and exposed two latent data-layer bugs that would have surfaced sooner or later as user-facing failures. The session-037 deviation record is honest and thorough; the sweep table is explicit and auditable.
- **The must-pass criteria parity between Arc A and Arc B is the spec's primary evidence.** cef-8-4 achieved full DOM verification of all five F-N criteria — better than cef-7-7 which was storage-only due to the ksSections Blade crash (which itself was closed by commit b9d52f7f before Phase 8 began). F-4 (sectionId HEADLINE) is confirmed with Arc-B's distinct value `kitchen-sink-section-id`, proving the cef-7-6 fix holds under the config-editor-authored shape.
- **Arc-A fixture integrity held throughout Phase 8.** All four gates (cef-8-1, cef-8-3, cef-8-4, cef-8-5) protected `kitchen-sink.yaml` and `kitchen-sink.blade.php`. `git diff` confirms byte-identical to HEAD at every session checkpoint. The 5-session authoring grind in cef-8-3 did not leave any on-disk partial state because save had not been clicked; restore-on-exit held.
- **`SaveValidator.tsx` is the right architectural choice.** The config-editor's Save button is a native PHP HTML form submit, not a React button — extending `App.tsx` inline would have coupled form-specific validation to the app root. The null-rendering component pattern (precedent: `FilePathSync.tsx`) cleanly isolates the DOM-bridging listener lifecycle. The scope cap (label + handle non-empty, not schema-aware validation) matches the finding's actual shape.
- **The no-fix discipline held under pressure.** cef-8-3 surfaced B-1 and B-2 during an authoring grind where inline fixing would have been tempting; both were logged to `arc-b-authoring-notes.md` and left for cef-8-5. cef-8-4 attempted to edit `main.yaml` as a scope escalation, hit a permission denial, reverted cleanly, and pivoted to WP-CLI fallback — the correct response, even if the initial attempt was a misstep.
- **Spec-closure verdict propagation is honest.** cef-8-4's Recommendations section called BLOCKED (two must-resolve findings); cef-8-5 closed them both; the progress sessions record the verdict transitions transparently. The phase review does not have to second-guess the implementation chain.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — cef-8-4's "Arc-B-vs-Arc-A Parity" claim of "test-procedure improvements" conflates blocked→pass correctly but conflates pass→pass edges (ksTextarea cef-7-7 baseline).**

The deliverable (`arc-b-verification.md` line 256) claims "3 test-procedure improvements: ksColor, ksWysiwyg, ksTextarea appear as FIXED vs cef-7-7". However, the per-field table (line 71) assigns `ksTextarea` "pass" in both cef-7-7 and cef-8-4, with the cef-7-7 verdict listed as "partial" and the cef-8-4 verdict "pass (FIXED)". The `ksTextarea` row's Change? column reads "FIXED" — but the iteration-2 addendum in the process reflection specifically called out that `FIXED` should be reserved for genuine code fixes, and `unblocked (test-procedure)` should be used when the fix is in test methodology (WP-CLI bypassing `agent-browser fill` newline-handling artifacts). This is the same vocabulary gap the evaluator caught for `ksIcon` in iteration 1 — but the fix was applied to `ksIcon` only, not swept across other rows with the same pattern (`ksColor`, `ksWysiwyg`, `ksTextarea`). Minor deliverable-text inconsistency; does not change verdicts or unblock spec closure, but worth catching in future verification passes.

Suggested remediation: none required for spec closure (no functional impact). If the deliverable is ever re-authored, align `ksColor` / `ksWysiwyg` / `ksTextarea` Change? labels with the `unblocked (test-procedure)` vocabulary.

### Low (L)

**L1 — `SaveValidator.tsx` uses `window.alert()` for error surfacing.**

The session-040 deviation note acknowledges this is acceptable as interim UX while no inline React error component exists at the form level. However, `alert()` blocks the event loop and is accessibility-hostile. The scope cap in the cef-8-5 prompt explicitly allowed this path. Future polish: replace with a Radix-based toast or inline error surface co-located with the offending row. Not blocking.

**L2 — `SaveValidator.tsx` re-attaches the submit listener on every `values` change.**

```typescript
}, [values])
```

The comment acknowledges this is "cheap to re-attach on each render" — for a listener on a single `<form>` element, this is defensible. A stricter implementation would use a ref to hold the latest `values` and attach the listener once. Not performance-critical given editor forms are long-lived and `values` mutations are user-initiated. Acceptable.

**L3 — Section-level fields (`icon`, `description`) not authorable through the config-editor create form.**

cef-8-3 out-of-scope observation #1 notes that Arc-A's `kitchen-sink.yaml` has `icon: flask-conical` and a `description:` at section level but the config-editor create form's meta section does not expose Icon or Description inputs. These did not block Arc-B round-trip because they are non-required section metadata. Surfaced for a future housekeeping task, not for Phase 8.

**L4 — `_filePath` field's criticality is not surfaced in the create form UX.**

cef-8-3 process reflection #2 notes sessions 3 and 4 failed because `wce_config_path` was not set, and the `_filePath` editor field lacks a placeholder signalling its criticality. This cost ~15 minutes of debugging. Suggested placeholder: `e.g., my-section.yaml (REQUIRED for Save)`. Minor UX improvement, already surfaced as an out-of-scope observation; no action for Phase 8.

### Process Observations

#### Common Friction Points

1. **`&&`-chained agent-browser commands cause race conditions (cef-8-3).** This was the single largest friction point in Phase 8 — four of five authoring sessions crashed because of it, and even session 5 was bitten by a single accidental `&&` chain that produced the B-1 phantom field. The pattern is now well-documented in cef-8-3's process reflection and in the authoring-notes' out-of-scope observation #4. The fix is purely operational: always issue agent-browser snapshot/click commands as separate sequential Bash calls.

2. **`&&`-type friction did not carry cleanly into cef-8-4** because WP-CLI replaced most browser interaction. The lesson is that verification tasks relying on browser interaction alone are brittle; the browser-crash-fallback-via-analysis lesson (weight 3) was applied correctly twice in Phase 8 (cef-8-3 recovery + cef-8-4 picker-blocked pivot) and the combined evidence supports a weight increase (see Section 2).

3. **Compound-field recursion exposes latent data-layer bugs when architectures change (cef-8-2).** The narrow fix (`[]` → `"fieldTypes"`) would have closed F-1/F-2 at the symptom level. Architectural cleanup exposed Fix A and Fix B as genuine defects. The lesson is that data-layer walkers over recursive structures must be cycle-safe and context-aware; trying to disambiguate recursive structures by flat-map-then-find is fragile.

4. **Permission denial as scope enforcement (cef-8-4).** The attempt to edit `main.yaml` was correctly refused by the permission system. This is the first instance in this spec of the permission system acting as an out-of-scope gate for an audit-class task — previously, scope containment was enforced only by evaluator diff checks after the fact. Noted for future: the permission system can be proactively configured to scope-fence audit tasks.

5. **Lint-required vs UI-blank gap (cef-8-3).** The config-editor UI allows leaving Breakpoints/Presets/SVG Path/Icons blank on `ksIcon` and `ksBlockPadding`, but the JSON schema requires them. Iteration-1 miscategorised these as "authoring misses" (operator error) vs "UI schema gaps" (product defect). The process-reflection addendum correctly calls out the distinction: consult the JSON schema's `required:` arrays, not just Arc-A precedent. Worth adding to the authoring-procedure runbook.

#### Effective Patterns

1. **Audit-driven scope handoff (cef-8-1 → cef-8-2) worked cleanly.** The audit's Recommendations-for-cef-8-2 section gave cef-8-2 concrete fix targets with complexity estimates; cef-8-2 honoured them and expanded beyond on human review (session-037 deviation). The pattern is novel enough to surface as a template catalogue recommendation (see Section 3).

2. **Per-field verdict vocabulary (pass / fail-save / fail-render / partial / blocked) carried through cleanly from cef-7-7 to cef-8-4.** The evaluator caught the `FIXED` vs `unblocked (test-procedure)` distinction; the generator applied the fix. The vocabulary discipline is mature.

3. **WP-CLI as primary fallback channel.** cef-7-7 established this pattern as a last-resort; cef-8-4 elevated it to a first-class path when the UI was blocked. The `browser-crash-fallback-via-analysis` lesson (weight 3) has now been applied in three successful iterations and is a core pattern for this codebase.

4. **Atomic commit discipline in cef-8-2.** The ad-hoc architectural cleanup, both data-layer bug fixes, and the new regression test landed as a single atomic commit (f603c37e). The commit message is detailed and the session-037 progress record is honest about the scope expansion. This is exactly the orchestrator-owns-commits pattern working correctly.

5. **The documentation step's multi-outcome handling (cef-8-2 deviation variant).** The deviation template correctly absorbed an outcome the plan did not anticipate (scope expansion from narrow YAML fix to architectural cleanup). This is the third successful use of the deviation variant in this spec and reinforces the pattern's value.

#### Prompt Improvement Recommendations

See Section 3 (Template Catalogue Recommendations) for the actionable recommendations; they encompass the prompt changes the aggregated reflections support.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**cef-8-1**:
- Prescribed: `spec-category-assumption-verification`, `out-of-scope-validation`
- Self-reported: both applied
- Code evidence: both applied correctly. `spec-category-assumption-verification` ensured `tab`/`tabs`/`sections`/`child-section` each got individual audit treatment (all four appear in the per-type table). `out-of-scope-validation` held; git diff confirmed no source files were modified. Fully consistent.

**cef-8-2**:
- Prescribed: `fix-all-errors`, `reconciliation-awareness`, `schema-generation-invariant`
- Self-reported: all three applied, narrative in session-037
- Code evidence: `fix-all-errors` → session-037's sweep table is explicit, covers the sibling surface (repeater.yaml cross-check, all test assertions updated in same changeset); `reconciliation-awareness` → traced `reconcileFields` for the category-key round-trip before adding it; `schema-generation-invariant` → `npm run generate:schema` ran, both schemas regenerated, `hiddenFromPicker` removed from both. Fully consistent and textbook application.

**cef-8-3**:
- Prescribed: `fixture-isolation-for-round-trip-tests`, `browser-crash-fallback-via-analysis`, `spec-assumed-URL-verification`, `reconciliation-awareness`, `handoff-runtime-read`
- Self-reported: all five applied
- Code evidence: `fixture-isolation-for-round-trip-tests` → kitchen-sink.yaml byte-identical to HEAD at session-end (verified); `browser-crash-fallback-via-analysis` → applied to sessions 1–4 recovery (no partial state on disk; reload and restart); `spec-assumed-URL-verification` → both create-flow and edit-flow URLs confirmed before authoring; `reconciliation-awareness` → verified showWhen/adornment/triggersPreviewRefresh common-option keys survive save round-trip; `handoff-runtime-read` → cef-8-1 audit and cef-8-2 result read at runtime. Consistent.

**cef-8-4**:
- Prescribed: `browser-crash-fallback-via-analysis`, `fixture-isolation-for-round-trip-tests`, `spec-assumed-URL-verification`, `handoff-runtime-read`
- Self-reported: all four applied
- Code evidence: `browser-crash-fallback-via-analysis` → applied creatively (picker-blocked, not page-crashed; same fallback pattern); `fixture-isolation-for-round-trip-tests` → test page moved to Trash; three fixture diffs empty; `spec-assumed-URL-verification` → login + new-page URLs confirmed; `handoff-runtime-read` → cef-8-3 and cef-7-7 deliverables read at runtime. Consistent.

**cef-8-5**:
- Prescribed: `fix-all-errors`, `schema-generation-invariant`, `reconciliation-awareness`, `out-of-scope-validation`
- Self-reported: all four applied
- Code evidence: `fix-all-errors` → sweep confirmed no stale `ksRange` references, no parallel `category` gap in `repeater.yaml`'s inline row schema; `schema-generation-invariant` → no type surface changes triggered (validation at runtime level only); `reconciliation-awareness` → `reconcileFields` behaviour for the new `category` key traced; `out-of-scope-validation` → three observations explicitly deferred (window.alert() UX, top-level section field validation, `_filePath` guard). Consistent.

Lesson application across Phase 8 is uniformly high quality. No discrepancies where a lesson was claimed but the code contradicted it; no non-prescribed lessons clearly violated; no prescribed lessons silently ignored.

### Suggested Actions

- **`browser-crash-fallback-via-analysis` — recommend weight increase from 3 to 4.** Applied successfully in cef-7-7 (page-crash fallback), cef-8-3 (session-recovery pattern) and cef-8-4 (picker-blocked fallback). Three distinct failure modes, three successful applications, all with evidence-grounded verdicts. The lesson has matured beyond "emerging" — it is now a core discipline for this codebase's browser-dependent verification tasks.

- **`fixture-isolation-for-round-trip-tests` — recommend weight increase from 2 to 3.** Applied in cef-7-3, cef-7-7, cef-8-3, and cef-8-4, with cef-5-2's iteration-3 corruption still serving as the cautionary precedent. Four distinct gates held across Phase 7 and Phase 8 without a single fixture corruption incident. Established discipline.

- **`out-of-scope-validation` — recommend no change (weight 4 already reflects core status).** Applied heavily in cef-8-1 (no-fix audit), cef-8-3 (log bugs don't fix during authoring), cef-8-4 (scope-escalation reversal on main.yaml edit permission denial), cef-8-5 (three observations explicitly deferred). Four successful applications in Phase 8; the weight-4 classification is correct.

- **New lesson candidate: `audit-driven-scope-handoff`.** cef-8-1 → cef-8-2 demonstrates a novel pattern not captured in existing lessons: predecessor task's deliverable contains a Recommendations section with complexity estimates, and the successor task's prompt reads the Recommendations at runtime as its fix scope. This worked cleanly in cef-8-2 and is the third such instance in this spec (cef-3-1 → cef-4 series, cef-7-3 → cef-7-4/5/6, cef-8-1 → cef-8-2). Weight candidate: 2 (repeated).

- **New lesson candidate: `ui-schema-lint-gap`.** cef-8-3 surfaced the distinction between "UI allows blank input" and "JSON schema requires value", and explicitly classified B-2 as "UI schema gap" vs "authoring miss". This is a novel classification discipline: when authored YAML fails lint with "required property missing" and the UI has no corresponding input, it is a product defect, not an operator error. Weight candidate: 1 (emerging; first observation, but likely to recur as the config-editor UI surface grows).

- **No deprecation or merge suggestions.** All prescribed lessons saw faithful application in Phase 8.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**cef-8-1** — Prompt effectiveness: high. The audit.md adaptation for read-only UI inspection worked cleanly; the paired audit-procedure.md runbook kept step ordering explicit; the deliverable-structure.md enumeration prevented the auditor from re-deriving the shape. The `spec-category-assumption-verification` explicit naming of `tab`/`tabs`/`sections`/`child-section`/`hidden` prevented any structural type being silently skipped. One prompt friction: the audit cited "PHP AdminPages.php or the JS config-editor bridge" as F-2's suspected source — a red herring; cef-8-2's generator spent initial time reading PHP before pivoting to the data layer. The audit should flag when its suspected source is a best-guess across surfaces vs confirmed.

**cef-8-2** — Prompt effectiveness: medium-to-high. The coordinated-fix template + audit-driven-scope pattern worked. The narrow fix (iteration 1) passed the evaluator cleanly. Human review intervened post-evaluator-pass to expand scope — this is the session-037 deviation pattern. The prompt could not have predicted the architectural opportunity without the human in the loop, but the evaluator's post-hoc acceptance of the expanded scope was clean. Template catalogue recommendation below.

**cef-8-3** — Prompt effectiveness: high. The audit.md-adapted-for-authoring shape is novel; it preserved the single-deliverable discipline (arc-b-authoring-notes.md) while actively producing a YAML fixture. The no-fix discipline held under five sessions of pressure. The `_filePath` field criticality (sessions 3–4 failures) was not in the prompt but surfaced cleanly in the process reflection. Template catalogue recommendation below.

**cef-8-4** — Prompt effectiveness: high. The verification-pass shape inherited from cef-7-7 worked cleanly. The main.yaml permission denial forced a cleaner scope containment than a permissive edit would have allowed. The spec-closure verdict vocabulary (READY / BLOCKED / PARTIAL) propagated faithfully to cef-8-5 task authoring. One prompt improvement: an explicit "Step 0.5 — check main.yaml for section registration" would have prevented the initial scope-escalation attempt.

**cef-8-5** — Prompt effectiveness: high. Pre-specified scope (four findings with preferred fix shapes) gave the generator clear targets. The scope cap on B-1 (form-level label/handle validation, not schema-aware) prevented scope balloon. The Predecessor Output section naming session-037's deleted files prevented a generator from re-creating `child-section.yaml`. One friction: the prompt did not specify that the Save button is a native HTML form submit, not a React button; this required multi-file exploration to classify B-1's correct architecture (see process reflection).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cef-8-1 | templates/base/standard-pipeline.yaml | 4 | Audit adapted for read-only UI inspection; Phase 1 mechanical skipped (validations: []); Phase 2 browser used as inspection tool, not validation gate; deliverable-structure.md static context file |
| cef-8-2 | templates/base/standard-pipeline.yaml | 5 | Coordinated-fix with scope read at runtime from cef-8-1's deliverable; halt condition (>3hr) and no-op condition (0 findings) embedded inline; documentation outcome-branching for three outcomes |
| cef-8-3 | templates/base/standard-pipeline.yaml | 5 | Audit adapted for active YAML authoring (dual deliverable: markdown + YAML fixture); authoring-procedure.md paired runbook; Arc-A fixture protected by hard-gate diff check |
| cef-8-4 | templates/base/standard-pipeline.yaml | 5 | Audit adapted for verification-pass (cef-7-7 pattern inherited); verdict vocabulary enumeration; HEADLINE sectionId Critical-severity sub-phase; browser-crash fallback as first-class path |
| cef-8-5 | templates/base/standard-pipeline.yaml | 9 | Coordinated-fix with pre-specified scope from cef-8-4 deliverable; fixture-isolation fence; schema-regeneration enforced via evaluator re-run; Predecessor Output names session-037's deleted files |

### Pattern Observations

- **Customisation candidates**: `audit.md` saw three different adaptations in Phase 8 alone: read-only UI audit (cef-8-1), active-authoring audit (cef-8-3), verification-pass audit (cef-8-4). These are not one-off customisations — they represent three distinct auditor shapes that the current catalogue does not name. Recommendation 1 and 2 below propose first-class catalogue entries.
- **Context removal candidates**: None. Phase 8 tasks were context-lean; static context files were used only where they prevented re-derivation (deliverable-structure.md) or step-ordering ambiguity (audit-procedure.md / authoring-procedure.md / verification-procedure.md).
- **Optional step candidates**: None. All pipeline steps were used as specified.
- **Handoff format candidates**: The audit-deliverable format used by cef-8-1, cef-8-3, cef-8-4 is well-structured (Per-Field Verdict Table + Findings + Recommendations + Out-of-Scope Observations + Git Status Confirmation). This format has carried through Phase 7 and Phase 8 with minor per-task adjustments. It is mature enough to promote to a catalogue entry (see Recommendation 3).

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/generator/ui-authoring-audit.md` (new catalogue entry)
- **Change**: Promote cef-8-3's author-through-UI-with-no-fix-discipline shape to a first-class catalogue entry. The shape is: (a) auditor framing, (b) active fixture authoring through a UI surface, (c) log-bugs-don't-fix discipline, (d) dual deliverable (markdown notes + authored fixture), (e) structural comparison against a reference fixture, (f) common-options coverage floor, (g) paired authoring-procedure.md runbook.
- **Evidence**: cef-8-3 is the first instance of this pattern. It ran successfully (five browser sessions, one clean, all 35 field types covered, no fixture corruption). The template would codify the successful pattern for future config-editor authoring tasks (e.g., post-Arc-B coverage of new field types, v2 section fixtures).
- **Rationale**: Currently, cef-8-3's prompt adapts `audit.md` for authoring — a documented departure in the manifest. Naming the pattern eliminates the adaptation overhead for future tasks of this shape.

**Recommendation 2** (priority: medium)
- **Template**: `templates/generator/audit-driven-coordinated-fix.md` (new catalogue entry)
- **Change**: Promote cef-8-2's pattern of defining fix scope from a predecessor task's audit deliverable, with explicit halt (>3hr) and no-op (0 findings) outcomes. The current `coordinated-fix.md` assumes a pre-specified scope; the audit-driven variant reads scope at runtime from a named deliverable.
- **Evidence**: cef-8-2 is the first instance with an explicit halt condition. The pattern has appeared informally twice more in this spec (cef-3-1 → cef-4 series, cef-7-3 → cef-7-4/5/6) but only cef-8-2 formalised the halt/no-op outcomes.
- **Rationale**: Outcome-branching documentation and halt-condition coordinated fixes are a novel pattern worth catalogue promotion. The risks (scope > estimate, narrow fix masks architectural debt) have been observed concretely in session-037 and are worth documenting inline in the template.

**Recommendation 3** (priority: medium)
- **Template**: `templates/generator/audit.md` (existing, extend)
- **Change**: Extend the base audit template's deliverable-structure guidance to include a recommended section list (Per-Field Verdict Table or equivalent; Findings by severity; Recommendations-for-successor; Out-of-Scope Observations; Git Status Confirmation). Currently, each adopting task re-authors a `deliverable-structure.md` static context file. The base template should ship with a default structure that can be overridden per task.
- **Evidence**: cef-7-1, cef-8-1, cef-8-3, cef-8-4 all authored bespoke `deliverable-structure.md` files; the structures are substantially similar.
- **Rationale**: Reduces the per-task authoring overhead for audit-family tasks and standardises the downstream-consumer contract (the successor task always knows where to find Recommendations).

**Recommendation 4** (priority: low)
- **Template**: `templates/generator/audit.md` or audit-procedure.md
- **Change**: Add pre-flight guidance on agent-browser usage: explicit warning against `&&`-chained agent-browser commands, recommendation to always snapshot in a separate call, and guidance on the strict-mode-violation pattern (`find role button click --name` matching multiple elements).
- **Evidence**: cef-8-1 (stale refs after scroll — 8 occurrences); cef-8-3 (four of five authoring sessions crashed from `&&` chains; one phantom field B-1 caused by a single accidental chain).
- **Rationale**: The friction pattern is recurring and operational (not task-specific). Codifying it in the template would reduce the ~60 minutes of session-recovery time cef-8-3 absorbed.

**Recommendation 5** (priority: low)
- **Template**: `templates/generator/coordinated-fix.md`
- **Change**: Add guidance on Save-surface classification: if a fix target is "Save validation" or "form submission guard", the generator should first determine whether the Save button is a React component or a native PHP HTML form submit, because the architecture differs materially. The FilePathSync.tsx precedent is the null-rendering-component pattern for native-form DOM-bridging.
- **Evidence**: cef-8-5 process reflection — the generator read 6+ files (AdminPages.php, ConfigFormHandler.php, HiddenInput.tsx, FilePathSync.tsx, App.tsx, EditorStateContext.tsx) before concluding the correct pattern. A one-line prompt addition would have saved this cost.
- **Rationale**: Low-overhead addition to the template for a concrete recurring classification question.

---

## Cross-Cutting Concerns Specific to Phase 8

### Was the config-editor surface validated?

Yes, and this is the spec's primary positive finding. Phase 8 exercised the config-editor create-flow end-to-end through cef-8-3 (all 35 Arc-A field types authored, saved, and reconcile-verified on reload), then validated the resulting fixture through the content-edit path in cef-8-4 (31/35 at parity, 1 regression, 5/5 must-pass criteria at DOM layer). cef-8-5 closed the blocking findings. After cef-8-5, a content editor can:

1. Open the config-editor create-flow, author a section with any of the 39 field types (after cef-8-2's fixes), populate common-options, save to a new YAML file.
2. Open the Gutenberg content-edit picker (after N-1 fix), insert the new section, populate field values, save.
3. Render the public page, see every field type's value rendered correctly (modulo the Maps-API-gated blockers which are environmental, not code).

This is the spec's whole reason for existing. The config-editor surface is validated.

### Arc-A fixture integrity

Held throughout. `git diff kitchen-sink.yaml` and `git diff kitchen-sink.blade.php` are empty at HEAD. The Phase 5 cef-5-2 iteration-3 fixture corruption precedent (content-22.yaml overwrite) was a live concern at cef-8-3 (authoring a new YAML file with Save) and cef-8-4 (populating a content page). Both tasks used the fixture-isolation discipline: cef-8-3 created a new YAML file (no existing file was overwritten); cef-8-4 used WP-CLI against a new test post (ID 208) and trashed it at session end. No Phase 8 corruption occurred.

### cef-8-5 was authored post-verification

Per rule 37 in the task index. cef-8-4's Recommendations section called spec-closure BLOCKED with four findings; cef-8-5 was authored from those recommendations with the preferred fix shapes inlined in the prompt. The dependency chain held; the review step (this document) is the final gate before cef-final's spec closure.

### Spec-closure readiness verdict propagation

cef-8-4 verdict: BLOCKED. cef-8-5 closed R-1 and N-1 (the two BLOCKING findings) plus B-1 and B-2 (non-blocking carry-overs) in a single atomic fix commit (76f1a750). Browser verification by the evaluator confirmed all four scenarios pass:
- Scenario 1 (B-2): Category input round-trips in inline child-section form.
- Scenario 2 (B-1): Save blocked when Label/Handle empty; succeeds when filled.
- Scenario 3 (N-1): Kitchen Sink (Arc B) visible in Gutenberg component picker.
- Scenario 4 (R-1): ksRangeSingle renders value on public page.

All Phase 8 implementation tasks are `passed` in the task index. The spec-closure readiness verdict has correctly progressed BLOCKED → READY.

---

## Recommendation: APPROVE

**Rationale**:

Phase 8 closed the gap Phase 7 left open — the config-editor surface is now validated end-to-end through Arc B. All five must-pass criteria (F-1..F-7, with F-4 being the HEADLINE sectionId propagation) pass at the DOM render layer with distinct Arc-B values, proving the cef-7-6 hidden-field propagation fix holds under config-editor-authored YAML. The cef-8-2 architectural cleanup eliminated three redundant mechanisms (pickerFieldTypes, hiddenFromPicker, two misplaced YAML files) and fixed two latent data-layer bugs as a bonus. cef-8-5 closed all four findings that cef-8-4 surfaced; all mechanical gates are green at HEAD (type-check, lint, 1596 tests, build, lint-config, lint-config-field-types). The no-fix discipline held under authoring-session pressure; the fixture-isolation discipline held across four gates; the scope-containment discipline held through one permission-denial-enforced revert.

Only one Medium finding (M1, a minor deliverable-text vocabulary inconsistency in cef-8-4's Arc-B-vs-Arc-A parity paragraph — does not affect verdicts) and four Low findings (window.alert accessibility, listener re-attachment pattern, section-level icon/description gap, `_filePath` placeholder missing). None are blocking for spec closure; all are surfaced for deferral to a future housekeeping spec if the human chooses.

Five template-catalogue recommendations are proposed (two high/medium new catalogue entries for `ui-authoring-audit.md` and `audit-driven-coordinated-fix.md`, plus three lower-priority extensions). Three lesson weight recommendations (increase `browser-crash-fallback-via-analysis` 3 → 4; increase `fixture-isolation-for-round-trip-tests` 2 → 3; two new lesson candidates `audit-driven-scope-handoff` and `ui-schema-lint-gap`). These are promotion candidates for the Phase 8 post-review human decision.

**Recommended action for the human-decision step**: APPROVE. Proceed to cef-final (spec closure). Optionally author a small follow-up housekeeping spec or absorb L3/L4 into a future phase if continuing work surfaces a natural place to land them — they are not blocking and do not require immediate attention.
