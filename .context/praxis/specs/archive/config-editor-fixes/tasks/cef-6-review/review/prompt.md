# Review: cef-6-review — Phase 6 (Two-tab field editor UX)

You are an opus-model reviewer conducting a single-phase code review. The phase under review is **Phase 6 of the config-editor-fixes spec — Two-tab field editor UX**. You read all artifacts the phase produced, run validations, and produce a structured review report. The human-decision step that follows your report decides what happens next; you only recommend.

## Authoritative Methodology

The full review methodology lives in `.claude/templates/review/phase-review.md`. Read it in full at session start — it covers context loading procedure, analysis dimensions, task design assessment, process observations, template evolution analysis, severity categories, lesson alignment verification, validation, recommendation rules, and the output report structure.

This file is not a substitute for that template. It is a **phase-6-specific adaptation** that names the focus areas, lessons, and template-catalogue questions specific to this phase. Apply the template's methodology with the adaptations below.

## Phase Context

- **Spec**: `config-editor-fixes` at `.claude/specs/config-editor-fixes/`
- **Phase**: 6
- **Phase title**: "Two-tab field editor UX"
- **Tasks in scope**: cef-6-1 (COMMON_OPTION_HANDLES constant), cef-6-2 (partition render)
- **Predecessor**: Phase 5 fully passed; cef-5-3 had a scope expansion into ConfigTransformer.php for child-section inline-vs-handle-ref distinction (recorded as a deviation).
- **Phase shape**: two linear implementation tasks. cef-6-1 exports a constant; cef-6-2 consumes it and wraps the render.
- **Final implementation phase**: Phase 6 is the last code-producing phase. After this review, the only remaining tasks are `cef-review-full` (full-spec review) and `cef-final` (spec closure).

## Phase-6-Specific Focus Areas

When applying the template's analysis dimensions, give extra weight to these phase-specific concerns.

### 1. Implicit-grouping architectural discipline (highest priority)

The spec's architecture mandates "implicit grouping": the Content / Options partition emerges from `COMMON_OPTION_HANDLES` membership, not from any per-field-type override or layout-type special-case. The `tab`, `tabs`, and `sections` field-type YAMLs declare zero common-options handles, so the partition naturally produces an empty `commonFields` list and the render falls through to single-view mode.

Verify:

- cef-6-2's partition logic contains NO branch testing `config.type === 'tab'`, `config.type === 'tabs'`, or `config.type === 'sections'`. Any such branch — even as a "safety net" — is an architectural violation and a Medium finding (because it works but undermines the design intent).
- cef-6-2 did NOT add any field-type YAML edit to declare a `hiddenInOptions` or `pickerVisibility` flag. The grouping is editor-layer-only.
- The partition is at the data layer (`.filter(f => membershipCheck(f.handle))`), not the config layer.

### 2. COMMON_OPTION_HANDLES accuracy

cef-6-1's constant must contain exactly these five handle strings, matching the declarations in `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml`:

- `showWhenField`
- `showWhenValue`
- `validation`
- `adornment`
- `triggersPreviewRefresh`

The project-plan text informally mentions "4 common options" — this is a known trap because `showWhen` is split into two YAML handles. Verify:

- The constant declares 5 handles, not 4 or 6.
- Every handle string matches `text.yaml`'s declaration exactly (`adornment` singular, not `adornments` plural; `triggersPreviewRefresh`, not `triggersPreview`).
- The constant is declared with `as const` for literal-type inference.
- Placement is co-located with the `FIELD_COMPONENTS` registries in `src/components/fields/FieldRenderer.tsx`, not in a separate file, not inside the component body.

Run `rg '^  handle:' site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` to confirm the YAML handles before judging the constant.

### 3. Integration-site placement

cef-6-2's generator prompt instructed the generator to trace the config-editor render path and land the partition wherever a field's sub-field list is iterated through `FieldRenderer`. The three acceptable outcomes were:

- (a) Only `ComponentBody.tsx`
- (b) Both `ComponentBody.tsx` AND `TopLevelFields.tsx`, with a small shared internal component if the code would be a verbatim duplicate
- (c) Only `TopLevelFields.tsx`

Verify:

- The partition landed at the right layer — not inside `FieldRenderer.tsx` (too deep — splits individual fields not the list), not inside a specific field component like `TabsField`/`ChildrenField` (special-case layer), not in `App.tsx` (too high — no access to the field list).
- If the generator introduced a shared internal component (e.g., `FieldTabs`), the handoff justifies it with concrete duplication evidence — not speculative reuse. Per `premature-abstraction`, a helper that exists only "in case we need it" is premature.
- If the generator chose (a) or (c), the reasoning is sound given the config-editor render path.

Read the generator's handoff first to see which branch it chose, then spot-check by opening the chosen file(s) and confirming the partition is there.

### 4. Lesson alignment — portal-container-radix

The prescribed lesson applies to Radix portalled overlays. Phase 6's Tabs usage may or may not portal its content, depending on which Radix primitive the wrapper uses.

Verify:

- The generator's handoff documents the runtime check: did they `rg` for `TabsPrimitive.Content` vs `TabsPrimitive.Portal` in `src/components/ui/tabs.tsx`? (`TabsContent` at the time of task authoring uses `TabsPrimitive.Content` inline, not Portal.)
- If the check confirmed inline rendering, the lesson applies as a "no-op after verification" — this is valid, but the handoff must name the specific verification. A handoff saying "portal-container-radix: applied" without the verification is a lesson-alignment finding.
- If the wrapper DOES portal, the generator should have verified that the existing `PortalContainerProvider` in `App.tsx` covers the integration site via inheritance, and documented the inheritance chain. Missing provider coverage at any portalled site is a High finding (styles won't reach the portalled content).

### 5. Lesson alignment — premature-abstraction

The prescribed lesson warns against creating utility files for one-time operations. Phase 6's partition is used in at most two sites.

Verify:

- No new utility file was created (e.g., `src/lib/fieldPartition.ts`, `src/utils/commonOptions.ts`). The partition logic should be inline in the integration site(s).
- No `isCommonOption(handle: string)` helper. Callers use `.includes(...)` or Set membership directly on `COMMON_OPTION_HANDLES`.
- If a small internal component was introduced, the code-duplication evidence is concrete (identical-body across multiple sites), not speculative.

### 6. Acceptance criteria — both halves

The spec's acceptance criterion reads:

> "Field editor for any common-options field type shows a Content tab and an Options tab; field editor for `tab`, `tabs`, `sections` shows a single view."

This is a two-part criterion. Verify the evaluator's browser scenarios cover BOTH halves:

- **Positive**: text / post-object / children field-type editors render with Content + Options tabs (evaluator Scenarios A and E).
- **Negative**: tab / tabs / sections field-type editors render as single view with NO outer Content/Options tab triggers (evaluator Scenarios B, C, D).

A browser test set that only exercises the positive case is a finding — the implicit-grouping discipline needs the negative case to be visibly verified, because the only thing protecting tab/tabs/sections from the tabbed render is the absence of common-options handles in those YAMLs. If someone later adds `triggersPreviewRefresh` to `tabs.yaml`, the tabbed render would apply — and the negative browser scenario is the regression canary.

### 7. Adornment nested-tabs UX

The `adornment` handle is itself `type: tabs` (Pre/Post). When rendered inside the Options tab, the user sees outer Content/Options tabs at the top and inner Pre/Post tabs inside the adornment field.

Verify:

- Evaluator's Scenario A step 6 captured a screenshot showing the nested Pre/Post tabs rendering cleanly inside the Options tab.
- No tab-layer collision (e.g., the inner TabsList visually overlapping the outer one, or the inner TabsContent hiding the outer Options tab's other fields).
- The generator's handoff addresses the nesting explicitly — either confirming no conflict, or documenting any CSS adjustment that was needed.

If the screenshot is missing or the nesting was not verified, this is a Medium finding because the behaviour under `adornment` is the single most likely place UX issues would surface.

### 8. Fixture-isolation discipline in Scenario F

The evaluator template explicitly forbids saving through committed shipped fixtures as round-trip test beds (per the Phase 5 incident where `content-22.yaml` was corrupted in a commit). Phase 6's Scenario F exercises a save round-trip to verify no render-layer change regressed the transformer.

Verify:

- Scenario F cloned the fixture (`cp text.yaml /tmp/...`) OR stashed-save-restore (`git stash push -- text.yaml; ...save...; git stash pop`). Either pattern is acceptable.
- The final `git status` after evaluator Phase 2 shows no YAML fixture modified. Any modification committed to a shipped fixture is a High finding — this is the Phase 5 incident replaying.
- The generator-level handoff does not name a shipped fixture path as a save target.

### 9. Template catalogue assessment

The existing `templates/generator/react-component.md` covers partition-style render work well. Phase 6 is unlikely to surface a catalogue finding, but consider:

- If the generator faced friction because the template lacked specific guidance (e.g., "for tasks that consume a predecessor's exported constant, embed the import path in the Predecessor Output section") — that is a template improvement to propose.
- If a new pattern emerged — "implicit grouping via handle membership" — it may be worth codifying as a catalogue note or a new template variant. Assess whether the pattern is specific enough to be worth cataloguing, or too generic.

State explicitly in the report whether any catalogue change is proposed, or whether `react-component.md` covered this work without gaps.

### 10. Spec closure readiness

Phase 6 is the final implementation phase. The review should assess whether the spec is ready to hand off to `cef-review-full`:

- All spec-level acceptance criteria (showcase round-trip, content-22 round-trip, Content/Options tabs, tab/tabs/sections single-view) are satisfied by the full set of phases.
- No Phase 6 finding reopens a Phase 1–5 concern.
- No cross-phase debt remains (e.g., a Phase 4 drift that was punted to Phase 6 and then forgotten).

A final note in the review report either "ready for cef-review-full" or "not ready, specify unresolved concerns".

## Analysis Dimensions (From Template)

Apply every dimension from `templates/review/phase-review.md` — security, type safety, logic correctness, pattern consistency, performance, test coverage, assumption validation log. For Phase 6, the most load-bearing dimensions are:

- **Logic correctness** — the partition correctly categorises every field; no field is dropped or double-rendered.
- **Pattern consistency** — Tabs usage mirrors `TabsField.tsx`; no barrel imports; component/file naming matches neighbours.
- **Test coverage** — the partition's unit test covers both branches (empty commonFields → single view; mixed → two tabs).

## Validation Steps

Run the validations listed in cef-6-2's `validations` array to independently verify:

- `npm run type-check`
- `npm run lint`
- `npm run test --` (focus on the new partition test file if it exists)
- `npm run build`

Do not run the browser scenarios — that would duplicate the evaluator's work. Read the evaluator handoff and inspect screenshots in `cef-6-2/handoffs/screenshots/` instead.

## Report Structure

Follow `templates/review/phase-review.md` §Output section. Sections:

1. **Executive Summary** — one paragraph
2. **Code Findings** — grouped by severity (Critical / High / Medium / Low), each with file:line references
3. **Task Design Assessment** — per-task: did the prompt's intent match execution?
4. **Process Observations** — retries, deviations, friction
5. **Template Evolution Analysis** — catalogue changes proposed or not
6. **Lesson Alignment Findings** — per prescribed lesson, evidence of application
7. **Lesson Catalogue Recommendations** — proposed new lessons, weight changes, or "none"
8. **Validation Results** — type-check / lint / test / build outcomes from your re-run
9. **Recommendation** — APPROVE / REQUEST_CHANGES / BLOCK (per template rules)
10. **Phase-6-specific: Spec Closure Readiness** — is the spec ready for cef-review-full?

Write the report to `.claude/specs/config-editor-fixes/reviews/phase-6-review.md` (or `phase-6-re-review.md` on re-review, per template procedure).

## Process Reflection

After writing the review report, write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-6-review/handoffs/process-reflection-review.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you reviewed.
