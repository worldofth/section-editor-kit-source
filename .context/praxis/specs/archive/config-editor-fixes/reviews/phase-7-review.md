# Code Review: config-editor-fixes — Phase 7: End-to-End Render-Fidelity Validation

## Summary

Phase 7 is the largest and most structurally complex phase of the spec: ten tasks (cef-7-0 through cef-7-9) spanning catalogue housekeeping, a read-only inventory audit, a kitchen-sink fixture + Blade template authoring, a browser-driven render-fidelity verification, four Arc-A fix tasks cleaning up the findings, a verification pass with no workarounds, and two late-Arc-A tasks fixing live-preview / oembed regressions surfaced by manual user testing. Between cef-7-3 (findings capture) and cef-7-7 (verification pass) the headline cef-4-3 hidden-field end-to-end story finally closes cleanly: `sectionId` with a config-set `value: kitchen-sink-section-id` in `kitchen-sink.yaml` now stores `"kitchen-sink-section-id"` in `_wce_data` post meta (verified via WP-CLI in cef-7-7). cef-7-8 and cef-7-9 — authored outside the original Arc-A plan from user-reported render-pass findings — close two load-bearing editor-UX regressions (empty `sections[]` XHR on first add; oembed iframe flicker on sibling edits). Two impromptu fixes landed mid-phase: one PHP+JS `validateConfig` / nested-handle resolution cascade (session-026, two commits `851a3e2b` and `4632cb23`) to unblock cef-7-3, and one user-applied Blade fix for the ksSections crash discovered by cef-7-7 (session-032).

The kitchen-sink fixture is the single largest artefact produced by this spec and will remain a de-facto long-term regression canary unless explicitly retired. The cef-7-1 audit identified 39 field-type YAMLs; the cef-7-2 kitchen-sink exercises 35 of them (four WP-relational types deliberately excluded as requiring live seed data; one `section-picker` is an internal-only form control). Post cef-7-7 + the user's ksSections impromptu fix + cef-7-8 + cef-7-9, all exercised field types round-trip end-to-end in a way that has never previously been proven in this spec.

## Changes Overview

The phase touched 4 categories of files.

| Area | Files | Assessment |
|------|-------|------------|
| Praxis / catalogue (cef-7-0) | `.claude/CLAUDE.md`, `.claude/templates/generator/general.md`, `.claude/templates/generator/react-component.md`, `.claude/lessons/index.yaml`, `.claude/lessons/handoff-runtime-read.md`, `.claude/lessons/sweep-table-in-handoff.md`, `.claude/lessons/fixture-isolation-for-round-trip-tests.md` (new), `.claude/lessons/spec-assumed-URL-verification.md` (new) | PASS |
| Audit / fixtures (cef-7-1, cef-7-2) | `render-path-audit.md`, `kitchen-sink.yaml` (new), `kitchen-sink.blade.php` (new), `main.yaml` (edit), `src/types/index.ts` (+1 line, scope expansion), `component.schema.json` + `post-type.schema.json` (regenerated) | PASS (deviation documented and appropriate) |
| Fixture / findings (cef-7-3) | `render-fidelity-findings.md`, 6 screenshots in `cef-7-3/handoffs/screenshots/` | PASS |
| Arc-A fixes (cef-7-4, cef-7-5, cef-7-6) | `kitchen-sink.blade.php`, `src/types/index.ts`, `src/lib/sectionsDataLayer.ts` + test, `src/components/fields/FieldRenderer.tsx`, `src/components/fields/SelectField.tsx` + test, `src/components/fields/CheckboxField.tsx` + test, `src/components/fields/ButtonGroupField.tsx` + test, `src/components/fields/types.ts`, `src/components/fields/ChildrenField.tsx`, `component.schema.json` + `post-type.schema.json` (regenerated) | PASS |
| Verification + late-Arc-A (cef-7-7, cef-7-8, cef-7-9) | `verification-pass.md`, 5 cef-7-7 screenshots; `src/contexts/EditorStateContext.tsx` + test; `src/components/ComponentBody.tsx`, `src/components/fields/OEmbedField.tsx` | PASS |
| Impromptu fixes (session-026, session-032) | `src/lib/validateConfig.ts` + test, `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` + test, `src/lib/sectionLists.ts` + test, `kitchen-sink.blade.php` | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests | PASS | 1595 tests across 95 files |
| Build | PASS | `npm run build` 2.22s clean |
| lint-config | PASS | 9/9 block YAMLs + 2/2 post-type YAMLs |
| lint-config-field-types | PASS | 39/39 field-type YAMLs |
| php-test | not run (read-only review) | The Arc-A fix tasks that included `php-test` all recorded passes in their evaluator handoffs (session-025-30 progress narrative corroborates) |
| browser | not run (read-only review) | cef-7-7 verification-pass grounded via WP-CLI storage inspection + 5 screenshots; cef-7-8/cef-7-9 each recorded 3 browser checkpoint screenshots |

## What's Good

- **Fixture-isolation discipline held throughout**. Every browser-validation task (cef-7-3 iterations 1+2, cef-7-7) ended with `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` empty and the same for `kitchen-sink.yaml`. cef-7-3 iteration 2 explicitly applied the Option-A procedure from the new `fixture-isolation-for-round-trip-tests` lesson (comment problem blocks, verify, restore). This is the lesson's first repeat-application after cef-6-2 Scenario F, which promoted it to weight 2 in cef-7-0 in the first place — the lesson went from emerging to applied-in-anger inside a single phase.
- **Headline test closes cleanly**. cef-7-3 captured `sectionId = ""` in the DOM (fail-save); cef-7-6 shipped the symmetric `createEmptyValues` + `reconcileFields` branches + seeded tests; cef-7-7 verified `"sectionId":"kitchen-sink-section-id"` in `_wce_data` via WP-CLI. Every layer the `spec-category-assumption-verification` lesson warns about (YAML → transformer → TS type → React data layer → stored state → DOM) was traversed and verified.
- **Sweep-table discipline materialised**. cef-7-4's handoff contains a 40-row sweep table of every `{{ ... }}` expression in kitchen-sink.blade.php classifying each as safe/fix; cef-7-5's handoff contains an 8-row sweep table of multi-value candidate sites; cef-7-6's call-site sweep caught a parallel private `createEmptyValues` in `ChildrenField.tsx`. In three tasks the `sweep-table-in-handoff` lesson (promoted to weight 2 in cef-7-0 this phase) justified the promotion by catching the `mutation-context-wiring` case in cef-7-6 and the sibling Gallery/Repeater cases in cef-7-4.
- **Deviation discipline held**. All four deviations (cef-7-2 schema expansion, cef-7-3 Option-A Blade commenting, cef-7-5 approach-1 choice, cef-7-6 ChildrenField scope extension) are documented in session files and in `tasks/index.yaml` deviations arrays. None exceeded what the reviewer would classify as necessary. The schema-generation-invariant lesson (cef-7-2) and mutation-context-wiring lesson (cef-7-6) were each explicitly named as the justifying pattern.
- **Catalogue housekeeping completed without scope creep**. cef-7-0 applied exactly the 8 edits authorised by the full-spec-review human-decision step. The M1 spec.md stale-reference fix (explicitly skipped by the human) was not touched — verified: `spec.md:95` still reads "Showcase.yaml as informal regression canary" without qualifying the path. The two lesson promotions (handoff-runtime-read, sweep-table-in-handoff) demonstrably paid off in this phase: both lessons were cited multiple times in subsequent tasks.
- **Late-Arc-A tasks surfaced honest regressions, not false-positive flakiness**. cef-7-8's diagnosis ("state-slice gap" in `addSection`'s affected-path computation when navigating section.values indirection) is concrete and code-grounded. cef-7-9's profiler-confirmed diagnosis (unstable `onChange`/`onBlur`/`fieldPath` refs at the `ComponentBody` call site + missing `React.memo` on `OEmbedField`) is targeted, not a blanket memo application. Both fixes were evaluator-pass first iteration.
- **Verification pass applied the exact lesson from the review procedure**. cef-7-7 encountered the ksSections crash, did NOT fix it during verification (per audit-procedure Step 5 instruction 4), and grounded all five must-pass criteria via `browser-crash-fallback-via-analysis` (the new weight-2 lesson added in session-027's pattern and formalised before cef-7-7 ran). The lesson was validated against its own test case.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — cef-7-4 sweep table misclassified `ksSections` row as "array of strings; safe"; the miss caused a full render crash in cef-7-7's verification pass (RF-1).**

- **Location**: `kitchen-sink.blade.php` (pre-impromptu-fix) line 277; cef-7-4 generator-result-1.md sweep table row for line 277.
- **Description**: cef-7-4's sweep read the `ksSections` block and concluded `@foreach($ksSections as $sectionHandle) <li>{{ $sectionHandle }}</li>` was safe because `$sectionHandle` was "a string (array of section handles)". The actual stored shape is `[{id, handle, templatePath, values, order}]` — identical to the children field shape, which cef-7-4 correctly handled via `$child['values']['itemTitle']`. The sweep had the evidence in the same file (the ksChildren block two rows down) to conclude the opposite, but the sweep was based on Blade static analysis alone without reading `SectionsField.tsx` to confirm the stored shape.
- **Impact**: cef-7-7's verification pass crashed with a 500 at line 282 and had to grind through WP-CLI meta analysis to ground all five must-pass criteria. The user applied an impromptu Blade fix in session-032 to unblock Arc-A closure.
- **Severity rationale**: Medium, not High, because the fix was trivial (session-032, ~15 minutes by the user), the impromptu fix committed cleanly, and the must-pass criteria all passed via the fallback. But the sweep's "array of strings" assumption was a genuine reading error that a single `rg "type SectionsFieldValue"` or read of `SectionsField.tsx` would have caught.
- **Lesson hook**: The cef-7-7 verification-pass handoff already observes this and suggests "when building the cef-7-8 fix task, include a note to read `src/components/fields/SectionsField.tsx` to confirm stored shape before writing the Blade block." That is the right remediation signature — sweeps should consult at least one source file per compound or list-of-objects field type to confirm the actual value shape. Consider promoting this observation into a lesson refinement for `sweep-table-in-handoff` (see Lesson Recommendations).

**M2 — `ksOembed` in the kitchen-sink Blade echoes the raw URL rather than rendering an embed, and the fixture has never clarified whether that is intentional.**

- **Location**: `kitchen-sink.blade.php:51`, `<pre>{{ $data['ksOembed'] ?? 'EMPTY' }}</pre>`.
- **Description**: cef-7-3 classified this as "partial — design question". cef-7-7 preserved the same verdict. No subsequent task resolved the design question. The kitchen-sink fixture is the canonical per-type Blade accessor reference (per session-025: "The kitchen-sink fixture is the canonical reference for field-type Blade rendering patterns going forward"), so the design decision has downstream consequences for users copying its accessor patterns.
- **Impact**: Low in practice — users can always inspect the `oembed` field type's own documentation and choose `wp_oembed_get()` separately. But as a reference fixture, the current behaviour silently models "print the URL string", which is almost never what a production site wants.
- **Severity rationale**: Medium because it affects the fixture's role as a teaching artefact, not because it blocks verification. A one-line Blade edit (`{!! wp_oembed_get($data['ksOembed']) ?: ($data['ksOembed'] ?? 'EMPTY') !!}`) resolves it, with optional wp_kses_post wrapping for safety.

### Low (L)

**L1 — Screenshot naming conventions diverge between Phase 7 fix-tasks.**

- cef-7-3: 6 procedural screenshots (01–05) plus ~35 diagnostic screenshots interleaved (`color-picker.png`, `multi-select-done.png`, etc.).
- cef-7-4: 2 screenshots (`checkpoint-dom-all-three-fields.png`, `checkpoint-page-published.png`).
- cef-7-5: 3 checkpoint screenshots (`checkpoint-01-editor-selection.png`, etc.).
- cef-7-7: 5 procedural screenshots (01–05) — matches cef-7-3's convention.
- **Observation**: Browser task screenshot conventions are inconsistent. The 5-checkpoint convention from cef-7-3/7-7 is the "mandatory" procedure per the task prompts; the fix-task screenshots are more ad-hoc. For downstream reference, standardising on "numbered checkpoint" + optional "diagnostic-NN-desc" naming would help. Non-blocking.

**L2 — cef-7-3's handoffs/screenshots/ contains ~35 diagnostic screenshots that will bloat the repo over time.**

- Most (`color-hue-click.png`, `multi-select-type.png`, etc.) are transient debugging artefacts from interactive agent-browser sessions. They are not referenced by `render-fidelity-findings.md`.
- **Observation**: Procedural screenshots (01–05) are referenced and should stay; diagnostic screenshots could be pruned or gitignored going forward. Non-blocking; the data-integrity cost is zero because they are binary PNGs.

**L3 — `wce-sections.blade.php` `data-section-id` attribute on outer wrapper uses `$section['id']` (UUID) rather than `$section['values']['sectionId']` (field value).**

- Observed by cef-7-3 and cef-7-7 handoffs. The inner kitchen-sink div correctly reads the field value; the outer wrapper uses the WCE UUID. The headline hidden-field test only exercises the inner div's attribute.
- **Impact**: None on the cef-4-3 verification (headline test uses the inner div). But "which div does `data-section-id` mean?" is ambiguous for any future consumer who reads the outer wrapper expecting the field value.
- **Severity rationale**: Low because the current dual-use is not broken, it's just potentially confusing. Could be resolved by renaming one of the two attributes in a later spec or by documenting the convention in a comment on `wce-sections.blade.php`.

**L4 — cef-7-3's session-027 flagged the ksTextarea literal-`\n` storage as a test-procedure artifact, not a bug. This is probably correct (agent-browser fill inserts literal backslash-n), but the verdict verdicts this as `partial` in both cef-7-3 and cef-7-7 rather than `pass`. For a field type that's genuinely working, repeated "partial" verdicts across two sessions can look like an unresolved defect.**

- **Observation**: cef-7-7 retained the "partial" verdict; session-031 notes it as an out-of-scope observation. If the kitchen-sink is retained as a long-term canary, the test-values.md should document either (a) a fill approach that stores actual newlines (Shift+Enter keypress via `agent-browser key`) or (b) explicitly that `ksTextarea` is expected to store literal `\n` under automated testing and that this is not a field defect.
- **Severity rationale**: Low cosmetic.

### Process Observations

#### Common Friction Points

Aggregated from `process-reflection-generator.md` files in cef-7-3, cef-7-7, and partial data from cef-7-4, cef-7-5, cef-7-6:

1. **agent-browser interaction with portalled / Radix / cmdk components is systematically fragile.** Multiple process reflections reported:
   - Color picker hex input fills landing in unrelated fields (email) due to portal ref misidentification. (cef-7-3 count 2, cef-7-7 count 1)
   - Multi-select cmdk options not present in the accessibility tree. (cef-7-3)
   - Slider keyboard control requires JS eval focus + native key presses; slider step counts are not obvious from the YAML. (cef-7-3 count 1, cef-7-7 count 2)
   - TimePicker requires JS eval `focus → value → dispatch change → blur` rather than agent-browser fill+Tab. (cef-7-3 count 3)
   - Calendar navigation requires 3-click month sequences with ref invalidation after each interaction. (cef-7-3 count 4)
   - WYSIWYG code-mode textarea fill does not commit to React state. (cef-7-7 count 1)
   
   **This cluster is the single largest source of generator friction in Phase 7.** It is unlikely to be solved by prompt improvements alone — the interaction patterns are rooted in how Radix/cmdk portals expose (or hide) DOM from accessibility trees.

2. **`ksSections` "Add undefined" navigation hazard.** cef-7-3 reported the button label `"Add undefined"` and clicking it caused page navigation away from the editor (unsaved React state destroyed, twice). This was fixed by the session-026 impromptu nested-handle-resolution commits `851a3e2b` and `4632cb23`. But the original failure mode — a button rendering with literal `undefined` text — indicates an upstream rendering issue that could affect other sections field usages.

3. **Context compaction mid-session.** cef-7-7 reported "The prior conversation context was compacted before deliverable writing began. Required re-navigating to the Pages Trash view to capture the missing screenshot." This is a harness-level constraint (compaction strategy) rather than a prompt issue, but it suggests the 5-screenshot convention should emphasise "capture checkpoint 05 immediately after the trash action, before any further navigation" — a point the cef-7-7 process reflection already makes as a suggestion.

#### Effective Patterns

1. **Predecessor handoff runtime reads.** cef-7-3 iteration 1, cef-7-5, cef-7-6, cef-7-7, cef-7-9 all report smooth "located immediately via Glob → Read" patterns for predecessor handoffs. The weight-2 promotion of `handoff-runtime-read` in cef-7-0 was validated by this phase.
2. **WP-CLI post meta inspection for stored-shape verification.** Used in cef-7-3, cef-7-5, cef-7-6, cef-7-7. This is the load-bearing fallback when browser rendering is blocked or ambiguous. Confirmed clean on first call every time.
3. **Hidden-input JSON inspection for in-editor state verification.** cef-7-3 process reflection documented the `document.querySelectorAll('input[type="hidden"]')` pattern to verify field values without saving. Catches state loss from navigation incidents before wasting a save cycle.
4. **Sweep table in handoff.** Used verbatim in cef-7-4 (40 rows), cef-7-5 (8 rows), cef-7-6 (7 rows). Each successfully caught a sibling case that would otherwise have leaked (cef-7-4: no siblings in-scope, confirming completeness; cef-7-5: ButtonGroupField multi-mode; cef-7-6: ChildrenField.tsx private implementation).

#### Prompt Improvement Recommendations

1. **Add a "Radix / cmdk portal field interaction patterns" appendix to `generator/browser-procedure.md`.** cef-7-3 and cef-7-7 both independently surfaced the same friction (color picker, cmdk, slider, TimePicker, calendar). A patterns library inside the browser-procedure template would reduce re-discovery cost for future browser tasks. Specifically:
   - Color picker: target hex input via `document.querySelectorAll('input').filter(el => el.value === currentHex)` — not by agent-browser ref.
   - Multi-select (cmdk): `document.querySelector('input[placeholder="Select options..."]').click()` to open, then snapshot, then click option ref.
   - TimePicker: JS eval `focus → value → dispatch change → blur`.
   - Slider: JS eval `focus` + native key presses; note step count affects ArrowRight semantics.
   - Evidence: cef-7-3 process reflection (5 interaction patterns), cef-7-7 process reflection (re-documents color picker + slider + TimePicker).
2. **Add a "stored-shape verification before Blade writes" instruction to `generator/coordinated-fix.md` when the fix touches a Blade template.** cef-7-4's sweep misclassified ksSections because it read the Blade template in isolation. If the prompt had said "for any `@foreach` over a field value, confirm the stored shape by reading the React field component source (e.g., `SectionsField.tsx`, `ChildrenField.tsx`) before classifying the loop variable as safe", the M1 finding would have been caught. Evidence: M1 above, cef-7-7 RF-1, session-032.
3. **Add the "screenshot-05 captured-before-further-navigation" reminder to `generator/browser-procedure.md`.** cef-7-7 process reflection already suggests this. Evidence: cef-7-7 process reflection count 1.
4. **Add "ksTextarea stored-as-literal-`\n` is a test-procedure artifact, not a field defect" to `generator/test-values.md`.** Evidence: cef-7-3 and cef-7-7 both marked this as `partial` despite it being a test-harness concern; the test-values.md should clarify either the fill approach or the expected verdict.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Per-task prescribed lessons from `tasks/index.yaml` vs applied lessons from the progress session narratives:

| Task | Prescribed | Applied (per progress session) | Code evidence | Alignment |
|------|-----------|-------------------------------|---------------|-----------|
| cef-7-0 | refactors-replace, premature-abstraction | refactors-replace, premature-abstraction | Weight fields edited in-place (refactors-replace); 8 edits inlined, no helper files (premature-abstraction) | Confirmed |
| cef-7-1 | out-of-scope-validation, spec-category-assumption-verification | out-of-scope-validation, spec-category-assumption-verification | 5 out-of-scope observations catalogued but not fixed; all 39 field-types (including `tab`/`tabs`/`sections`/`child-section`) included in per-type table | Confirmed |
| cef-7-2 | handoff-runtime-read, spec-category-assumption-verification, config-enablement | handoff-runtime-read, spec-category-assumption-verification, config-enablement | render-path-audit.md read at runtime; tabs/tabs/sections all included in kitchen-sink; main.yaml registration added | Confirmed. Note: `schema-generation-invariant` surfaced as unexpected-necessary (the deviation) and was acknowledged as the covering lesson. |
| cef-7-3 | handoff-runtime-read, reconciliation-awareness, fixture-isolation-for-round-trip-tests, out-of-scope-validation, spec-assumed-URL-verification | All 5 applied (per session-027) | Byte-identical fixture confirmed; sectionId root-cause diagnosed as React init path; 6 findings logged not fixed; URL verification recorded | Confirmed. This is the largest prescribed-applied set in the phase and all held. |
| cef-7-4 | fix-all-errors, browser-crash-fallback-via-analysis | fix-all-errors (browser-crash-fallback not needed) | 40-row sweep table; `browser-crash-fallback` noted as "fallback option, did not need to exercise" | Confirmed. The `browser-crash-fallback-via-analysis` lesson was a precautionary prescription that didn't fire — appropriate use of prescription vs application distinction. |
| cef-7-5 | reconciliation-awareness, fix-all-errors, schema-generation-invariant, compound-field-storage | reconciliation-awareness, fix-all-errors, schema-generation-invariant, compound-field-storage (implicit) | reconcileFields migrates at load; all three multi-value types fixed; `generate:schema` ran; arrays stored end-to-end | Confirmed |
| cef-7-6 | reconciliation-awareness, mutation-context-wiring | reconciliation-awareness, mutation-context-wiring | symmetric createEmptyValues + reconcileFields branches; call-site sweep caught ChildrenField.tsx | Confirmed |
| cef-7-7 | browser-crash-fallback-via-analysis, fixture-isolation-for-round-trip-tests, spec-assumed-URL-verification | All 3 applied | WP-CLI storage verification used for all 5 criteria when Blade crashed; byte-identical fixture confirmed; login-url + new-page-url pre-verified | Confirmed — this is the cleanest lesson-application set in the phase. |
| cef-7-8 | mutation-context-wiring, reconciliation-awareness | mutation-context-wiring, reconciliation-awareness | `buildAffectedPath` wiring matches preview dispatcher expectations; `section.values` indirection threaded through navigation | Confirmed |
| cef-7-9 | (empty) | (none) | Implementation is targeted React.memo + useCallback + useMemo; Profiler-confirmed | No prescribed lessons, no reported applications. Acceptable — cef-7-9 is a narrowly-scoped React reference-stability fix. |

**Discrepancies**: None substantive. The cef-7-2 schema deviation was covered by the `schema-generation-invariant` lesson post-hoc (the human accepted the expansion explicitly). cef-7-4's prescribed `browser-crash-fallback-via-analysis` was not actually needed — this is a precautionary-prescription pattern that is correct.

### Suggested Actions

- **Promote `browser-crash-fallback-via-analysis` from weight 2 to weight 3** (established). The lesson was prescribed in cef-7-4 (not needed) and cef-7-7 (load-bearing — the verification pass would have been blocked without it). It has a formal procedure (10 steps) and concrete validation in session-027 (iteration 2) and session-031. Weight 3 reflects its role as an established pattern for any browser-validation task that might encounter fixture-template crashes. *Evidence*: session-027 iteration 2, session-031 verification pass, cef-7-7 handoff Method section.
- **Refine `sweep-table-in-handoff` summary to mention "for loop-body expressions on field values, confirm the value shape by reading the React field component source before classifying as safe".** The current summary is "When applying fix-all-errors, embed a candidate/decision/reason sweep table in the generator handoff." The refinement covers the M1 failure mode (cef-7-4 misclassifying ksSections because it relied on Blade static analysis alone). *Evidence*: M1 in Code Findings; cef-7-7 verification-pass "Out-of-scope observations" note about reading `SectionsField.tsx`.
- **No new lessons required.** The phase validated every lesson that was promoted or added in cef-7-0 (`handoff-runtime-read`, `sweep-table-in-handoff` promoted; `fixture-isolation-for-round-trip-tests`, `spec-assumed-URL-verification` added). Plus the newer `browser-crash-fallback-via-analysis` lesson (added post-cef-7-3 from session-027's pattern observation) was validated across cef-7-4 (precautionary, unused), cef-7-7 (load-bearing). The lessons system is actively working.
- **Consider promoting `spec-assumed-URL-verification` from weight 1 to weight 2.** It was applied in cef-7-3 (`handoff Method section: login-url, new-page-url, kitchen-sink registration all verified`) and cef-7-7 (same). That's two verified applications beyond the origin story incident. The summary is clear. *Evidence*: cef-7-3 handoff Method section, cef-7-7 verification-pass Method section. This is a weaker promotion than `browser-crash-fallback-via-analysis` — defer until a third incident or a clear "caught an error early" application. Mentioning here for context.
- **No deprecations**. All lessons currently in the catalogue were referenced or applied in Phase 7.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

Per-task comparison of task-creation-result.md intent vs execution outcome:

- **cef-7-0** — Task-creation intent (from `handoffs/task-creation-result.md`): "Apply 8 catalogue edits approved by full-spec-review Decisions 2 & 3. Use `skill-implementation.md` as backbone; embed work list as static context; two-step lesson write pattern explicit." Execution: cef-7-0 generator applied exactly 8 edits, T1 (Predecessor Handoff Runtime Read) was already present so zero-lines-changed, T3 was partially present (literal-brace note pre-existing) so only the glob-filter line was added. Evaluator passed on iteration 1 with 10/10 structural checks. **Assessment: prompt fully effective; no friction reported.**

- **cef-7-1** — Task-creation intent: "Read-only audit anchored on hidden-field config-set value path; no fixture mutation; per-type table covers all 39 YAMLs." Execution: 39-row table produced; hidden-field special-case section present with 3-layer binding trace; 8 out-of-scope observations catalogued. The spec-category-assumption-verification lesson was applied (child-section/tab/tabs/sections all listed). **Assessment: prompt fully effective.**

- **cef-7-2** — Task-creation intent: "Generator/general.md as backbone; coverage checklist as static context; explicit hidden-field `value:` requirement; main.yaml registration as third mandatory artefact." Execution: 35/39 field types in kitchen-sink; hidden field with `value: kitchen-sink-section-id`; Blade reads it via both `data-section-id` attribute AND inner `<pre>`; main.yaml registration added. Evaluator iteration 1 failed only on scope containment (schema expansion). Iteration not run — the human accepted the scope expansion as covered by `schema-generation-invariant` lesson. **Assessment: prompt correctly anticipated the risk (task-creation-result.md concerns section lists "Hidden-field omission is the worst-case failure" as the top risk). The schema-expansion was a foreseeable but unavoidable outcome; no prompt improvement would have prevented it without restructuring the fixture in a weaker way.**

- **cef-7-3** — Task-creation intent: "Audit.md as backbone; browser-procedure.md and test-values.md as static context; deterministic per-field values for reproducibility; sectionId headline test explicit." Execution: 2 iterations; iteration 1 hit ksFile/ksGallery page crash; iteration 2 applied Option-A (temporary Blade commenting). 35 field verdicts produced; sectionId headline test verdict explicit with DOM evidence excerpt. **Assessment: prompt effective but iterated once. The Option-A procedure was in the `fixture-isolation-for-round-trip-tests` lesson (added in cef-7-0 from cef-5-3's incident) and was applied textbook-correctly. Prompt-side issues surfaced by process reflection are all agent-browser interaction patterns (color picker, slider, TimePicker) — prompt improvements recommended above but not strictly task-design issues.**

- **cef-7-4** — Task-creation intent: "Coordinated-fix.md; single file scope (kitchen-sink.blade.php); sweep table required; browser validation only." Execution: 40-row sweep table; 3 targeted fixes; sweep found no sibling cases beyond F-1/F-3/F-7. **Assessment: prompt effective. Sweep missed M1 (ksSections classification) — see Code Findings M1 and Prompt Improvement Recommendation 2. This is a template-refinement opportunity, not a one-off miss.**

- **cef-7-5** — Task-creation intent: "Coordinated-fix + react-component combined; generator has latitude on React-vs-PHP surface; deviation variant documentation." Execution: Approach 1 chosen (React arrays, no PHP changes); all three multi-value types fixed; deviation variant documentation captured the choice. **Assessment: prompt fully effective.**

- **cef-7-6** — Task-creation intent: "React-component.md; primary edits in sectionsDataLayer.ts (not JSX); mutation-context-wiring for call-site sweep." Execution: symmetric createEmptyValues + reconcileFields branches; call-site sweep caught ChildrenField.tsx (scope extension). **Assessment: prompt fully effective. The prescribed `mutation-context-wiring` lesson paid off — the ChildrenField.tsx miss would have left a quiet bug.**

- **cef-7-7** — Task-creation intent: "Audit.md backbone; deliverable is verification-pass.md; no code changes to WCE source or Blade fixture; scope containment is THE primary check." Execution: no source mutations; ksSections crash logged as RF-1 finding per audit-procedure Step 5 instruction 4; all 5 must-pass criteria verified via WP-CLI storage inspection. **Assessment: prompt fully effective. The verification pass executed the exact procedure documented in `browser-crash-fallback-via-analysis`.**

- **cef-7-8** — Task-creation intent: "React-component.md; XHR trigger path identification; fix at source rather than delay." Execution: `EditorStateContext.tsx:addSection` navigation fixed; `buildAffectedPath` propagation fixed; 1 regression test added. **Assessment: prompt fully effective. The diagnosis was concrete and didn't resort to setTimeout/RAF workarounds.**

- **cef-7-9** — Task-creation intent: "React-component.md; profile via react-devtools Profiler before implementing; targeted memoisation vs blanket React.memo." Execution: ComponentBody.tsx extracts `FieldRow` memo'd component with useCallback + useMemo; OEmbedField wrapped with React.memo. Profiler evidence documented in handoff. **Assessment: prompt fully effective.**

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cef-7-0 | base/standard-pipeline.yaml | generator (strip skill-frontmatter section, add 8-edit work-list as static context, embed two-step write pattern, lesson application notes); evaluator (skip Phase 1, add frontmatter shape verification); documentation standard | None structural |
| cef-7-1 | base/standard-pipeline.yaml | generator (audit.md discipline spine + custom read-only audit-procedure.md, anchor on hidden-field concern); evaluator (skip Phase 1+2, deliverable-completeness check); documentation deviation | None structural |
| cef-7-2 | base/standard-pipeline.yaml | generator (general.md backbone, coverage-checklist as static context, handoff-runtime-read prescribed, main.yaml as mandatory artefact); evaluator (lint-config/lint-config-field-types/build; coverage completeness against audit); documentation standard | Schema-expansion deviation accepted via scope authorisation |
| cef-7-3 | base/standard-pipeline.yaml | generator (audit.md discipline, browser-procedure.md + test-values.md as static context); evaluator (browser-only; 5 checkpoint screenshots mandatory; verdict grounding spot-check); documentation deviation | Option-A Blade commenting (planned-for via `fixture-isolation-for-round-trip-tests` lesson) |
| cef-7-4 | base/standard-pipeline.yaml | generator (coordinated-fix.md, single-file scope, sweep table required); evaluator (browser only; DOM checkpoints for ksFile/ksGallery/ksRepeater); documentation standard | None structural; M1 sweep classification miss (see Code Findings) |
| cef-7-5 | base/standard-pipeline.yaml | generator (coordinated-fix.md + react-component.md combined); evaluator (full TS + php-test + browser; round-trip symmetry); documentation deviation | Approach-1 deviation documented |
| cef-7-6 | base/standard-pipeline.yaml | generator (react-component.md; data layer edits primary); evaluator (full TS + browser; createEmptyValues/reconcileFields symmetry; mutation-context-wiring call-site sweep); documentation standard | Scope extension to ChildrenField.tsx (mutation-context-wiring applied) |
| cef-7-7 | base/standard-pipeline.yaml | generator (audit.md discipline; verification-pass.md deliverable; reuses cef-7-3 test-values.md); evaluator (browser only; scope containment primary; 5 screenshot checkpoints); documentation standard | None structural; ksSections crash logged per procedure |
| cef-7-8 | base/standard-pipeline.yaml | generator (react-component.md; XHR trigger path diagnosis); evaluator (full TS + browser; mutation-context-wiring); documentation standard | None |
| cef-7-9 | base/standard-pipeline.yaml | generator (react-component.md; profile-before-implement); evaluator (full TS + browser; targeted vs blanket memo); documentation standard | None |

### Pattern Observations

- **Customisation candidates (templates needing customisation in 2+ tasks):**
  - `generator/audit.md` was customised in cef-7-1 (read-only variant), cef-7-3 (browser-driven variant), and cef-7-7 (verification variant). Each task produced its own audit-procedure.md tailored to its scenario. This is a repeated pattern: the audit.md template is genuinely generic (disciplined read-only work; deliverable-as-work-product; no-fix discipline), and the scenario-specific procedure lives in a paired file. The cef-7-3 + cef-7-7 browser-procedure.md files are very similar; consider extracting a shared `browser-audit-procedure.md` template.
  - `generator/react-component.md` was customised in cef-7-6 (data-layer primary, JSX secondary) and cef-7-8, cef-7-9 (context/hook + component). The template works well when primary edits are in React source; it's slightly awkward when primary edits are in the data layer with React as the secondary concern (cef-7-6). Consider mentioning in the template that "primary React source" includes hooks, contexts, and data-layer utilities, not just JSX components.
  - `generator/coordinated-fix.md` was customised in cef-7-4 (single-file Blade) and cef-7-5 (coordinated-fix + react-component combined). No structural template problem — the template is being composed correctly with other generators. No change needed.

- **Context removal candidates (context files appearing in 2+ task folders but unused)**: None observed.

- **Optional step candidates**: None observed. The base pipeline steps were all exercised in every Phase 7 task.

- **Handoff format candidates (formats that caused downstream problems)**: None.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.claude/templates/generator/coordinated-fix.md`
- **Change**: Add a "Sweep table methodology" sub-section stating: "For any `@foreach` loop over a field value or any Blade expression consuming a list of objects, confirm the stored shape by reading the source-of-truth React field component (e.g., `SectionsField.tsx`, `ChildrenField.tsx`) before classifying the loop variable as safe. Blade static analysis alone is insufficient."
- **Evidence**: cef-7-4 misclassified the ksSections row in its sweep table because it relied on Blade analysis alone; this miss caused the cef-7-7 verification pass to crash (RF-1, M1 in Code Findings). The correct classification would have come from reading `SectionsField.tsx`.
- **Rationale**: Prevents the exact same failure mode from recurring in future Blade sweep tasks. Low cost to add, high benefit if fixture templates continue to be the sweep target.

**Recommendation 2** (priority: medium)
- **Template**: `.claude/templates/generator/browser-procedure.md` (or extract as a new `.claude/templates/generator/browser-audit-procedure.md` that cef-7-3 and cef-7-7 both reference)
- **Change**: Add a "Radix / cmdk / Portal field interaction patterns" appendix with the 5 patterns cef-7-3's process reflection surfaced (color picker, multi-select, slider, TimePicker, calendar). Each pattern should have: "Failure signature", "Working approach (JS eval or snapshot technique)".
- **Evidence**: cef-7-3 process reflection (5 patterns), cef-7-7 process reflection (re-discovers color picker, slider, TimePicker — indicating re-discovery cost).
- **Rationale**: Reduces friction for future browser-task generators. Two independent process reflections surfaced the same patterns — systemic, not one-off.

**Recommendation 3** (priority: low)
- **Template**: `.claude/templates/generator/test-values.md` (or scenario-specific test-values.md files)
- **Change**: Add "ksTextarea literal `\n` stored is a test-harness artefact, not a field defect — expected verdict: `pass` with annotation; or use Shift+Enter keypress to store actual newlines."
- **Evidence**: cef-7-3 and cef-7-7 both marked ksTextarea as `partial` repeatedly. This is a classification noise issue, not a field bug.
- **Rationale**: Stops future verification passes from reporting the same "issue" repeatedly.

**Recommendation 4** (priority: low)
- **Template**: `.claude/templates/generator/browser-procedure.md`
- **Change**: Emphasise "Capture checkpoint screenshot 05 immediately after the trash action, before any further navigation. Context compaction or subsequent navigation can lose access to the Trash view state."
- **Evidence**: cef-7-7 process reflection count 1 (compaction-mid-session screenshot gap).
- **Rationale**: Procedural resilience against harness-level compaction events.

---

## Spec Closure Readiness Notes

### Kitchen-sink as long-term regression canary

The kitchen-sink section (`kitchen-sink.yaml` + `kitchen-sink.blade.php` + `main.yaml` registration) is structurally suited to remain as an ongoing regression canary after the spec closes:

- It exercises 35 of 39 field-type YAMLs end-to-end (the 4 excluded WP-relational types need live seed data and the 1 excluded section-picker is internal-only).
- After Phase 7's fix cascade, every exercised field type has a verified round-trip.
- It is the first fixture ever to exercise the hidden-field config-set `value:` path end-to-end.
- Its Blade template is the canonical per-field-type accessor reference (per session-025 disposition shift).

**Recommendation**: Retain the kitchen-sink as an explicit long-term canary. Consider adding a comment at the top of `kitchen-sink.yaml` noting its role ("Phase 7 verification fixture — retained as long-term regression canary; any new field type added to `configs/field-types/` should be mirrored here"), so future spec authors understand its purpose.

### `category: examples` grouping

Both `showcase.yaml` and `kitchen-sink.yaml` declare `category: examples`. Showcase has no Blade (confirmed in cef-7-1 observation #1) — it's a round-trip fixture only; kitchen-sink has a Blade and is WordPress-reachable. The current `examples` category is a catch-all.

**Recommendation**: Consider splitting the category or leaving a single `examples` category with in-file comments clarifying intent. A split (`examples-fixtures` for non-rendering, `examples-rendering` for WordPress-reachable) would be cleaner but adds taxonomy. The current conflation is workable because the two fixtures are the only members. Defer to Phase 8 or later.

### Hidden-field canonical outcome

The cef-4-3 implementation (hidden field type YAML + ConfigTransformer cases) is now proven end-to-end. cef-7-6 shipped the React data-layer fix that was the final missing piece. cef-7-7 verified `"sectionId":"kitchen-sink-section-id"` in `_wce_data`. **Phase 7 closes cef-4-3's primary motivation cleanly.** No remaining gap.

### Deviation budget

Phase 7 tasks with deviations: cef-7-2 (schema expansion, `implementation_approach`), cef-7-3 (Option-A Blade commenting, `technical_constraint`), cef-7-5 (approach-1 React storage, `implementation_approach`), and cef-7-6 (ChildrenField scope extension — not tracked as a deviation in index.yaml but noted in session-030; see below). That's 3 tracked deviations across 10 tasks. The spec-wide `expected_per_10_tasks: 3` target is met exactly for this phase (3/10). The spec-wide `current_count: 6` across `tasks_with_deviations: [cef-4-5, cef-5-3, cef-6-2, cef-7-2, cef-7-3, cef-7-5]` is accurate for these six tasks. cef-7-6's ChildrenField scope extension is a legitimate tracked deviation (session-030 Files Changed "Expected scope: sectionsDataLayer.ts + sectionsDataLayer.test.ts. Actual scope: Added ChildrenField.tsx") but is NOT listed in `tasks/index.yaml`'s `tasks_with_deviations` array or the task's own `deviations:` field. Consider adding it for consistency with the tracking convention.

Phase 7 is within the expected deviation budget. No deviation pattern concerns.

### Two impromptu fixes landed mid-phase

- **session-026**: `validateConfig` crash + nested-handle resolution (PHP + JS, 2 commits `851a3e2b` + `4632cb23`). Blocker surfaced before cef-7-3 generator dispatch; without the fix, content-edit pages crashed with `Symbol.iterator` error. Tests added on both sides. Listed as an impromptu-fix session in progress index.
- **session-032**: ksSections Blade crash fix. Applied manually by the user after cef-7-7 surfaced it as RF-1. Follows the same guarded-array + sub-key-extraction pattern from cef-7-4.

Both are correctly documented in progress/index.yaml with `type: impromptu-fix`. No issues.

---

## Recommendation: APPROVE

Phase 7 achieved its primary and secondary objectives:

1. **Primary**: The cef-4-3 hidden-field implementation is verified end-to-end. The headline test that motivated Phase 7 (`sectionId` with config-set `value: kitchen-sink-section-id` stores correctly in `_wce_data` and round-trips to the DOM) passes.
2. **Secondary**: 35 of 39 field types round-trip end-to-end; the 4 exclusions are deliberate (WP-relational needing live data) and documented.
3. **Tertiary**: Two late-surfaced regressions (live-preview XHR empty sections, oembed flicker on sibling edits) were diagnosed, fixed with targeted changes, and verified. The phase closes with a clean Arc A.

The catalogue housekeeping from cef-7-0 produced lessons that were validated by the subsequent tasks (weight promotions earned; new lessons applied). Fixture isolation and browser-crash fallback were both applied in anger and worked. Deviation count is within budget.

**Findings**: 0 Critical, 0 High, 2 Medium (M1 sweep-table misclassification — covered by session-032 impromptu fix + recommended template refinement; M2 ksOembed raw-URL echo — low-impact design question), 4 Low (screenshot naming, diagnostic screenshot volume, `wce-sections.blade.php` `data-section-id` dual-use, ksTextarea literal-`\n` verdict classification).

**Follow-up actions** (all optional, none block phase approval):

1. **Medium priority (Template refinement)**: Apply Recommendation 1 (sweep table methodology note in `coordinated-fix.md`) and Recommendation 2 (Radix/cmdk interaction patterns appendix in `browser-procedure.md`).
2. **Lesson weight adjustment**: Promote `browser-crash-fallback-via-analysis` from weight 2 to weight 3 (established). Evidence: cef-7-4 precautionary + cef-7-7 load-bearing applications.
3. **Lesson summary refinement**: Update `sweep-table-in-handoff` summary with the "read React source for field value shape" note (see Lesson Recommendations). Minor.
4. **Deviation tracking bookkeeping**: Add cef-7-6 to `tasks/index.yaml` `deviation_tracking.tasks_with_deviations` array and to cef-7-6's own task `deviations:` field for consistency with cef-7-2/7-3/7-5's tracking convention. Minor.
5. **Spec closure items** (defer to cef-final): Consider retaining the kitchen-sink as an explicit long-term canary with an intent comment; defer the `category: examples` split decision.

**Phase 7 is ready to close. Phase 8 (Arc B — authoring the kitchen-sink through the config-editor UI) can proceed.**
