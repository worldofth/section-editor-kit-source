# Code Review: audit-remediation - Phase 2: Error-surfacing consistency

## Summary

Phase 2 has one implementation task, `ar-2-1`, which surfaces the `error`/`loading` state that three field components previously dropped from their data-hook return shapes, mirroring `IconField`'s canonical pattern, plus per-field Vitest. `ButtonGroupField` and `ColorField` consumed `useSvgSprite(svgPath)` and destructured only `renderIcon`; `ShortcodeField` consumed `useRegisteredShortcodes()` and surfaced `loading` (via the Select placeholder) but ignored `error`. The change makes all three louder — not `IconField` quieter — which is the directionality A3 was set up to reality-test.

The deliverable is small and well-bounded. The implementation is correct on every load-bearing axis the phase flagged: the `ShortcodeField` Error-object render derives a string (`{error.message}`), the surfaces are gated so text-only/swatch-only configs show no spurious loading line, the surfaces respect each component's structure (inline for `ButtonGroupField`'s popover-less ToggleGroup, inside `PopoverContent` for `ColorField`), `IconField.tsx` is untouched, and the tests exercise the rendered UI rather than mere mount. All five prescribed/applied lessons hold in the code. Validations are green (type-check, lint, 53/53 scoped tests). A3 is advanced in the spec's AVL with a substantive outcome.

This is a clean phase. No Critical, High, or Medium findings; two Low items (one a label-vs-substance nuance on the A3 outcome, one a doc-only lesson-capture opportunity).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/components/fields/ButtonGroupField.tsx | +10/-1 | PASS — destructures `loading`/`error`; inline surfaces gated on `showIcon`; no popover fabricated |
| src/components/fields/ColorField.tsx | +10/-1 | PASS — destructures `loading`/`error`; surfaces inside existing `PopoverContent`, gated on `svgPath` |
| src/components/fields/ShortcodeField.tsx | +6/-1 | PASS — destructures `error`; renders `{error.message}` (Error-object correct) |
| src/components/fields/ButtonGroupField.test.tsx | +96/-11 | PASS — converted to vi.hoisted + module-level-constant-states; 4 new loading/error/gate-off tests |
| src/components/fields/ColorField.test.tsx | +96/-11 | PASS — same conversion; 4 new loading/error/gate-off tests |
| src/components/fields/ShortcodeField.test.tsx | +24/-0 | PASS — added `MOCK_RETURN_ERROR` (real `Error` instance) + 1 new error-message test |
| .context/praxis/specs/audit-remediation/spec.md | +1/-1 | PASS — A3 AVL row advanced Pending → Confirmed with outcome text |

`src/components/fields/IconField.tsx` is **not** in the diff — confirmed unchanged (the reference must stay canonical; quieting it would invert A3's directionality).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (tsc -b --noEmit) clean |
| Lint | PASS | `npm run lint` (eslint .) clean, no warnings |
| Tests | PASS | `npm run test` scoped to the three `.test.tsx` files: 53/53 passing (20 ButtonGroupField, 24 ColorField, 9 ShortcodeField) |
| Build | N/A | Component-internal change; no build-output or tree-shaking implication. Correctly excluded from the task's `validations` array. |

## What's Good

- **The load-bearing Error-object render is exactly right.** `ShortcodeField` renders `{error.message}` (ShortcodeField.tsx:154), and its error-state test mocks `error: new Error('Failed to load shortcodes')` (ShortcodeField.test.tsx:54) — a real `Error` instance — then asserts the message text renders (line 307). A regression to `{error}` would throw "Objects are not valid as a React child" and the test would catch it. The asymmetry (string for `useSvgSprite`, `Error` for `useRegisteredShortcodes`) was the single most likely silent break and it was handled correctly in both code and test.
- **Gating is principled and tested on both branches.** `ButtonGroupField` gates on `showIcon` (lines 76, 80); `ColorField` gates on `svgPath` (lines 77, 81). Each has positive tests (loading/error visible) AND negative gate-off tests (no spurious line for text-only ButtonGroup / swatch-only ColorField). This is the difference between "surfaced the state" and "surfaced the state without over-surfacing."
- **Structure respected, not forced.** `ButtonGroupField`'s surface is inline before the ToggleGroup (no popover fabricated — it has none); `ColorField`'s is inside the existing `PopoverContent`. The generator walked each component's JSX rather than trusting the plan's "popover content region" generalisation, which is accurate only for `ColorField`.
- **Test infrastructure upgraded cleanly.** Both `ButtonGroupField.test.tsx` and `ColorField.test.tsx` moved off the fixed inline `useSvgSprite` factory to the `vi.hoisted` + module-level-constant-states pattern, with `beforeEach` restoring `MOCK_RETURN_LOADED` so every pre-existing test still operates against the loaded state it always assumed. No pre-existing test was deleted or weakened.
- **Class/tone parity with IconField is exact.** Loading uses `text-xs text-muted-foreground`, error uses `text-xs text-destructive` across all three components, matching IconField verbatim.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The `{error}`-vs-`{error.message}` correctness check — the one High candidate the phase flagged — is handled correctly: `ShortcodeField` renders `error.message`, `ButtonGroupField`/`ColorField` render `{error}` against a `string | null` hook return. No raw Error-object render exists.

### Medium (M)

None. The A3 AVL row is advanced (Pending → Confirmed with substantive outcome) — the inverse of the "unadvanced row" Medium that would have applied had this row been left Pending after its validating phase.

### Low (L)

**L1 — A3 outcome is labelled "Confirmed" where "Refined" more precisely captures the principled adaptations (documentation-only nuance).** The AVL outcome cell correctly enumerates the three adaptations the pattern required (inline surface for ButtonGroup vs IconField's popover; gating that IconField does not need; `error.message` for ShortcodeField vs IconField's `{error}`), so the substance is fully captured. The label "Confirmed" is defensible — the pattern transferred and the adaptations are spelled out — but a strict reading of the Confirmed/Refined/Challenged taxonomy would call a pattern that "held but needed principled adaptation" **Refined**. This is a wording nuance, not a correctness gap: a future reader gets the complete picture from the outcome text either way. No action required; noted for taxonomic precision only. (See Appendix D for the full A3 verdict.)

**L2 — The sibling-hook Error-shape asymmetry is worth capturing as a lesson (doc-only).** The string-vs-`Error`-object asymmetry between `useSvgSprite` and `useRegisteredShortcodes` is the kind of cross-hook trap that recurs whenever a component mirrors a sibling's surfacing pattern across hooks with different `error` shapes. It was caught here by an explicit prompt warning + evaluator check, but it is not yet a standing lesson. See Section 2 / Section 3 for the recommendation.

### Process Observations

#### Common Friction Points

None. All three process reflections (`process-reflection-generator.md`, `-evaluator.md`, `-documentation.md`) report empty `tool_friction` arrays. The generator reports all 9 reads, 6 edits, and 3 validation runs succeeded first attempt; the evaluator reports zero-friction validation runs and clean source spot-reads; the documentation step reports clean AVL-row, progress-index, and tasks-index edits located by exact-match.

#### Effective Patterns

- **Empty-`context`-array + annotated runtime-read-list** (carried from `ar-1-1`): every file the generator needed (IconField, the three targets, their test files, both hooks) was a stable canonical path read live. Zero staleness risk, zero friction — the generator located component state by identifier (component/hook name), not by prompt line number, consistent with `handoff-runtime-read`.
- **Plan-framing correction front-loaded as current-state fact**: the task-creation step verified against live code that the plan's "popover content region for the sprite-backed fields" is accurate only for ColorField and pinned ButtonGroup's inline surface as a fact. The generator honoured it with zero deviation.
- **Evaluator check mirrors the generator's highest-risk instruction**: the Error-object-vs-string asymmetry was pinned in both prompts, so the single most likely silent break had two independent gates.

#### Prompt Improvement Recommendations

None traceable to friction (there was none). The one forward-looking recommendation is a catalogue/lesson capture of the sibling-hook Error-shape asymmetry (Section 2 L-rec and Section 3 Recommendation 1) — sourced from the task design's success, not from a friction pattern.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ar-2-1`'s `tasks/index.yaml` `lessons` array prescribes **`mock-referential-stability`** and **`acceptance-criteria`**. The progress session and generator handoff self-report five lessons applied: those two plus `vi-hoisted-for-vi-mock-factory`, `test-failures-never-out-of-scope`, and `handoff-runtime-read`. Per-lesson verification against the code evidence:

- **`mock-referential-stability` (prescribed, weight 3)** — CONFIRMED in code. `MOCK_RETURN_LOADED/LOADING/ERROR` and the `renderIcon` function are module-level constants in all three test files (ButtonGroupField.test.tsx:20-31, ColorField.test.tsx:20-31, ShortcodeField.test.tsx:33-55). No inline object literals are fed to the mocked hooks whose returns participate in `useCallback`/`useMemo` dependency arrays (`renderIcon` in `useSvgSprite`; `fieldValue`-derived callbacks in ShortcodeField). The lesson demonstrably prevented the referential-identity churn it exists to prevent.
- **`acceptance-criteria` (prescribed, weight 4)** — CONFIRMED in code. Every new test asserts the specific UI element renders (a match on `Loading icons...` / `Failed to fetch SVG sprite` / `Failed to load shortcodes`) or asserts it does NOT render (gate-off cases via `queryByText(...).not.toBeInTheDocument()`). No mount-only test was added for the new surfaces. The acceptance criteria verify the stated goal (the new UI actually renders), not merely a checklist of "tests pass."
- **`vi-hoisted-for-vi-mock-factory` (self-reported, weight 2)** — CONFIRMED in code. `ButtonGroupField.test.tsx` and `ColorField.test.tsx` were converted from a fixed inline factory to `vi.hoisted(() => ({ mockUseSvgSprite: vi.fn() }))` (lines 8-14 in both), enabling per-test `mockReturnValue`. `ShortcodeField.test.tsx` already used the pattern; only `MOCK_RETURN_ERROR` + one test were added without structural change.
- **`test-failures-never-out-of-scope` (self-reported, weight 5)** — CONFIRMED. 53/53 pass; type-check and lint clean. Independently re-run for this review.
- **`handoff-runtime-read` (self-reported, weight 5)** — CONFIRMED via the generator process reflection's `predecessor_reads: []` and the runtime-read narrative; single-task phase, no load-bearing predecessor handoffs expected.

No discrepancies: every prescribed lesson is genuinely followed, no non-prescribed lesson is violated, and the self-reports match the code evidence.

### Suggested Actions

- **New lesson candidate (low-priority, doc-only): sibling-hook Error-shape asymmetry.** When a component mirrors a sibling's surfacing pattern but the two consume hooks whose `error` differs in shape (`string | null` vs `Error | null`), the object case must render a derived string (`error.message`), not the object — a `{error}` render throws "Objects are not valid as a React child" at runtime and is invisible to a unit test that only mocks `error: null`. This phase caught it via an explicit prompt warning + evaluator check + a test that mocks an actual `Error` instance. Capturing it as a standing lesson (suggested weight 2, category react) would generalise the discipline beyond this one task. This is the inverse-direction complement to `acceptance-criteria`: it is specifically about the *negative-mock fidelity* (mock a real `Error`, not `null`) that makes the test able to catch the regression.
- **No weight adjustments.** `mock-referential-stability` (3) and `acceptance-criteria` (4) both landed cleanly with no friction; one clean application this phase is not grounds for a ±1 change. `vi-hoisted-for-vi-mock-factory` (2) drove a real two-file conversion successfully — a candidate to watch for a future increase if it recurs, but one phase is insufficient.
- **No summary rewrites, deprecations, or merges.** All prescribed lesson one-liners guided implementation correctly.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ar-2-1` has a `task-creation-result.md` handoff. Comparing intent against execution:

- **Prompt effectiveness** — Excellent. The task author pinned five load-bearing facts (ButtonGroup inline / no popover; ColorField PopoverContent; ShortcodeField `error.message`; gating on sprite-consumed; ShortcodeField loading already present). The generator honoured all five with zero deviation (`deviations: []`), and the documentation audit independently confirmed each. The generator produced exactly what the task-creation reasoning intended.
- **Prompt issues** — None. No generator struggle is traceable to ambiguous, missing, or conflicting instructions; all three process reflections report empty `tool_friction`.
- **Template catalogue usage** — `generator/react-component.md` matched the task shape (three `.tsx` + co-located `.test.tsx`, hook-mock test patterns). `evaluator/prompt.md` was correctly scoped to type-check + lint + test with the Phase-2 browser/Docker/build/php machinery stripped (none applied). `documentation/deviation.md` (not `standard.md`) was selected because the generator makes genuine per-component design decisions; it degraded cleanly to the standard shape when no deviation occurred.
- **Validations accuracy** — The `[type-check, lint, test]` array was correct and complete. `build`/`php-test`/`browser` were correctly excluded (component-internal change, no PHP, per-field Vitest is the deterministic acceptance evidence). The evaluator caught what it should — its qualitative pass independently confirmed all five load-bearing facts and the gating-test coverage. Validations were neither too strict nor too loose.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ar-2-1 | templates/base/standard-pipeline.yaml | 7 customisations (react-component adaptation; plan-framing correction; Error-shape asymmetry pin; gating guidance; test discipline; evaluator scoping; deviation-variant documentation) | None — generator followed template structure; documentation used the deviation variant which degraded cleanly to standard (no deviation reported) |

### Pattern Observations

Single-task phase — the 2+-task thresholds for customisation/context-removal/optional-step/handoff-format candidates cannot be met by one task. Observations carried forward for the full-spec retrospective:

- **Customisation candidates**: The Error-shape-asymmetry pin and the plan-framing-correction-as-current-state-fact are both task-specific customisations of `react-component.md`. Neither is yet a 2-task pattern, but the Error-shape asymmetry is a generalisable trap worth promoting to template guidance (see Recommendation 1).
- **Context removal candidates**: None — the empty-`context`-array + runtime-read-list arrangement means there are no staged context files to assess for removal. (This arrangement is itself a positive pattern, observed now in `ar-1-1` and `ar-2-1`.)
- **Optional step candidates**: None skipped.
- **Handoff format candidates**: None — all handoffs (generator, evaluator, documentation, three process reflections) parsed cleanly and gave the next step sufficient context.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/generator/react-component.md`
- **Change**: Add a short note under the hook-consumption/test guidance: "When a component surfaces a hook's `error`, confirm the hook's `error` shape before choosing the render. A `string | null` error renders directly (`{error}`); an `Error | null` error must render a derived string (`{error.message}`) — a raw `{error}` render of an Error object throws 'Objects are not valid as a React child' at runtime and is invisible to a test that mocks only `error: null`. The error-state test must mock an actual `Error` instance so a regression to `{error}` fails the test."
- **Evidence**: `ar-2-1` — the asymmetry between `useSvgSprite` (`string | null`) and `useRegisteredShortcodes` (`Error | null`) was the single most likely silent break; it had to be pinned by hand in both the generator and evaluator prompts because the template did not carry it. Promoting it to the template removes the per-task hand-pinning for future tasks that mirror surfacing across sibling hooks.
- **Rationale**: This is the most reusable single insight from the phase. It converts a hand-authored per-task warning (which a future task author could forget) into standing template guidance, and it pairs with the negative-mock-fidelity discipline (mock a real `Error`) that makes the regression catchable.

---

## Phase 2-Specific Analyses

### Appendix A — IconField-Parity Surfacing Verdict

Independent verification that each component now surfaces its hook's state consistently with `IconField`, and that `IconField` is unchanged.

| Component | Loading surface | Error surface | Tone/classes vs IconField | Verdict |
|-----------|-----------------|---------------|---------------------------|---------|
| IconField (reference) | `text-xs text-muted-foreground` "Loading icons..." inside PopoverContent | `text-xs text-destructive` `{error}` inside PopoverContent | — (reference) | UNCHANGED (not in diff) |
| ButtonGroupField | `text-xs text-muted-foreground` "Loading icons..." inline (line 76-78) | `text-xs text-destructive` `{error}` inline (line 80-82) | Exact class/tone match | PASS |
| ColorField | `text-xs text-muted-foreground` "Loading icons..." in PopoverContent (line 77-79) | `text-xs text-destructive` `{error}` in PopoverContent (line 81-83) | Exact class/tone match | PASS |
| ShortcodeField | (pre-existing) Select placeholder "Loading shortcodes…" | `text-xs text-destructive` `{error.message}` before tag picker (line 153-155) | Exact error class/tone match; loading via placeholder (existing pattern) | PASS |

`IconField.tsx` is absent from `git diff 506c4202..a490f4da` — confirmed unchanged. Assumption A3's directionality (make the quiet fields louder, not IconField quieter) is honoured.

### Appendix B — ShortcodeField Error-Object Render Check (load-bearing)

- **Render derives a string**: `ShortcodeField.tsx:154` renders `{error.message}`, NOT `{error}`. CONFIRMED.
- **Hook returns an Error object**: `useRegisteredShortcodes` returns `error: query.error` (useRegisteredShortcodes.ts:107), typed `Error | null` via TanStack Query — NOT a string. So `{error.message}` is the correct render; a raw `{error}` would throw at runtime.
- **Test mocks a real Error instance**: `ShortcodeField.test.tsx:54` defines `MOCK_RETURN_ERROR` with `error: new Error('Failed to load shortcodes')`, and the new test (lines 292-308) asserts `screen.getByText('Failed to load shortcodes')`. A regression to `{error}` would throw "Objects are not valid as a React child" and fail this test. CONFIRMED.
- **Sibling contrast**: `ButtonGroupField`/`ColorField` render `{error}` against `useSvgSprite`'s `error: string | null` (useSvgSprite.tsx:18) — correct for the string case. Their `MOCK_RETURN_ERROR` uses `error: 'Failed to fetch SVG sprite'` (a string), matching the real shape. CONFIRMED.

**Verdict: PASS.** This is the highest-value correctness point of the phase and it is handled correctly in implementation and test for all three components.

### Appendix C — Gating-Correctness Verdict

- **ButtonGroupField inline, no popover**: surfaces are inline `<p>` elements before the ToggleGroup (lines 76-82); no `PopoverContent` was fabricated (the component renders a Radix `ToggleGroup`, has no popover). CONFIRMED.
- **ButtonGroupField gated on `showIcon`**: surfaces gated on `display === 'icon' || display === 'icon-text'` (line 32, 76, 80). A text-only field (`display: 'text'`) shows no loading/error line. CONFIRMED by negative tests (ButtonGroupField.test.tsx:375-405: "does not show loading indicator when display is text", "does not show error when display is text"), which mock `MOCK_RETURN_LOADING`/`MOCK_RETURN_ERROR` against `textConfig` and assert the line is absent.
- **ColorField inside existing PopoverContent, gated on `svgPath`**: surfaces inside `PopoverContent` (lines 77-83), gated on `svgPath` truthy. A swatch-only/freeform config (no `svgPath`) shows no loading/error line. CONFIRMED by negative tests (ColorField.test.tsx:547-577: "does not show loading indicator when no svgPath is set", "does not show error when no svgPath is set"), which mock the loading/error returns against `baseConfig` (no svgPath) and assert absence.
- **`useSvgSprite` initialises `loading: true` even for `svgPath === ''`** (useSvgSprite.tsx:17): confirmed the gating is the correct mitigation — without it, every text-only ButtonGroup and swatch-only ColorField would flash a spurious "Loading icons..." line on mount.

**Verdict: PASS.** Both surfaces are gated; neither over-surfaces; both branches (positive + negative) are tested.

### Appendix D — A3 Assumption Verdict

**Row A3**: "`IconField`'s error pattern is canonical to mirror." Spec AVL row (spec.md:80) advanced Pending → **Confirmed**, Validated When "Phase 2 (ar-2-1)", with outcome: "ButtonGroupField surfaces loading/error inline before ToggleGroup (gated on showIcon); ColorField surfaces them inside PopoverContent (gated on svgPath); ShortcodeField renders error.message; all three use consistent styling and all 53 per-field tests pass."

**Independent reviewer verdict: Refined (recorded as "Confirmed" with adaptations spelled out — acceptable).** The pattern held — all three components now surface error/loading consistently with IconField's tone/classes, backed by per-field Vitest. But it did not transfer verbatim; it needed three principled adaptations, all of which the outcome text documents:

1. **Surface location**: IconField surfaces inside its `PopoverContent`; `ButtonGroupField` has no popover and surfaces inline. `ColorField` matches IconField (inside `PopoverContent`).
2. **Gating**: IconField needs no gate (its sprite is always consumed); `ButtonGroupField` (gated on `showIcon`) and `ColorField` (gated on `svgPath`) require gating that IconField does not, because their sprite is conditionally consumed.
3. **Error shape**: IconField renders `{error}` (its hook's `error` is `string | null`); `ShortcodeField` renders `{error.message}` because its hook's `error` is an `Error` object.

A strict taxonomy reading would label this **Refined** ("held but needed principled adaptation"). The documentation step labelled it **Confirmed** while enumerating exactly these adaptations in the outcome cell, so the audit-trail substance is complete and a future reader is not misled. This is the inverse of `ar-1-review`, where an unadvanced AVL row was explicitly NOT a finding because no row was in scope; here a row WAS in scope and it was advanced with substantive evidence. The label-vs-taxonomy nuance is recorded as L1 (Low, doc-only); the row is correctly and substantively advanced. **No action required.**

### Appendix E — Per-Field Vitest Quality & Mock Structure

- **acceptance-criteria (weight 4)**: every new test asserts the new UI renders (or, for gate-off cases, does not render) — none is mount-only. ButtonGroupField gained 4 tests (loading visible, error visible, loading absent in text mode, error absent in text mode); ColorField gained 4 (same shape, gated on svgPath); ShortcodeField gained 1 error-message test (it already had loading coverage via the Select placeholder, so no duplicate loading test was added — correct). PASS.
- **mock-referential-stability (weight 3) + vi-hoisted-for-vi-mock-factory (weight 2)**: `ButtonGroupField.test.tsx` and `ColorField.test.tsx` moved off the fixed inline `useSvgSprite` factory to `vi.hoisted` + module-level `MOCK_RETURN_*` constants and a module-level `renderIcon`, the shape `ShortcodeField.test.tsx` already uses. No inline per-test object literal is fed to a mocked hook whose return participates in a dependency array. PASS.
- **No pre-existing test deleted or weakened**: the `beforeEach` `vi.clearAllMocks()` + `mockReturnValue(MOCK_RETURN_LOADED)` restores the loaded-state default the old fixed factory provided, so all pre-existing tests operate against the state they always assumed. Test counts (20/24/9 = 53) are consistent with additive-only changes. PASS.

---

## Recommendation: APPROVE

Phase 2 is a clean, well-bounded implementation that nails every load-bearing correctness axis it set out to address. The `ShortcodeField` Error-object render is correct and its test would catch a regression; gating prevents spurious loading lines on text-only/swatch-only configs and both branches are tested; the surfaces respect each component's structure; `IconField` is untouched; all five prescribed/applied lessons hold in the code; validations are green (type-check, lint, 53/53). A3 is advanced in the AVL with substantive evidence.

There are no Critical, High, or Medium findings. The two Low items are both documentation-only and neither blocks merge: L1 is a label-vs-taxonomy nuance on the A3 outcome (the substance is fully captured), and L2 is a forward-looking lesson-capture opportunity (the sibling-hook Error-shape asymmetry, also surfaced as Section 2's lesson recommendation and Section 3's Recommendation 1). These can be addressed at the human's discretion — they do not require a review-fix pass for code.
