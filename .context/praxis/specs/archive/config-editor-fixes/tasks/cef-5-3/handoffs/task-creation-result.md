# Task Creation Result: cef-5-3

## Task Overview

- **ID**: cef-5-3
- **Title**: Build visual distinction between handle-ref and inline child sections in children-field editor
- **Phase**: 5
- **Dependencies**: `[cef-5-2]`
- **Origin**: Spawned from Phase 5 review (cef-5-review) H1 finding. The review verdict was REQUEST_CHANGES and the human-decision scoped H1 out of review-fix to this dedicated task because the issue represents a fundamental UX failure of what Phase 5 was meant to deliver (safe in-editor editing of inline nested sections).

## Problem Being Solved

During iteration-3 browser testing of cef-5-2, the evaluator accidentally deleted the pre-existing inline `meta_tag` section from `site/web/app/themes/sage/resources/views/blocks/content-22.yaml`. Root cause, per the reviewer's hypothesis: the UI renders handle-reference child sections (strings like `"child-section"`) identically to inline section objects (full `{label, handle, category, fields, ...}` dicts). A user opening the config editor cannot tell the two apart, and cef-5-2's evaluator presumably deleted the inline fixture thinking it was a handle-ref they had added. The committed regression is at `bec686da`.

cef-5-3 adds:
1. A pure predicate for shape discrimination (`isInlineSection` or equivalent)
2. A visually distinct render path for inline section entries (badge, border, icon, or subtitle — generator's choice)
3. A stronger delete affordance for inline entries (showing nested field count in the confirm step)
4. Recovery of `content-22.yaml` via `git checkout 9eee6f80 -- ...` as part of the commit

## Template Catalogue Patterns Used

- **Primary**: `templates/generator/react-component.md` — React component editing with shadcn/Tailwind/Radix conventions, hook patterns, FIELD_COMPONENTS registry awareness, test-rendering expectations
- **Combined with**: `templates/generator/general.md` — Predecessor Output section (reading cef-5-2's actual iteration-3 final state, particularly the `EditorStateContext` `sectionLists` threading that must NOT be broken), and cross-cutting-file-touches pattern (ChildrenField + ComponentCard + sectionLists/sectionsDataLayer + fixture recovery)
- **Evaluator**: `templates/evaluator/prompt.md` — adapted. Mechanical suite stripped to TypeScript-only (no `php-test`, no `lint-config-field-types`, no `lint-config`). Browser scenarios tuned to the H1 failure mode (distinguishable render, regression-free add-child-section, round-trip preservation, add-then-remove does not damage pre-existing fixtures)
- **Documentation**: `templates/documentation/standard.md` — used as-is. Task scope is constrained; no deviation variant needed.

## Template Approach

- **Generator**: combining (react-component.md + general.md)
- **Evaluator**: adapting (TypeScript-only mechanical suite + H1-focused browser scenarios)
- **Documentation**: as-is

## Predecessor Handoff Deviations Noted

cef-5-2 deviated from cef-5-1's spike in two ways:
1. `child-section.yaml`'s inner `sections:` uses `"pickerFieldTypes"` (not `"fieldTypes"`) — documented as an intentional tighter design
2. Parts D (FieldRenderer registry entry) and E (transformer case) from the generic add-field-type-yaml template were skipped because `child-section` is a SectionConfig handle, not a field-type `type:` value

Both deviations are architecturally sound and do not affect cef-5-3's work.

cef-5-2 also required an iteration-3 fix:
- `src/contexts/EditorStateContext.tsx` now imports `useSectionLists` and threads `sectionLists` into `addSectionWithPatches`. Without this, adding a child section crashes the React root. cef-5-3's generator prompt explicitly warns against regressing this.

## Validations Rationale

- **type-check** — cef-5-3 modifies `.tsx` and `.ts` files (`ChildrenField.tsx`, `ComponentCard.tsx`, `sectionLists.ts` or `sectionsDataLayer.ts`). Confirmed `npm run type-check` is present in `.claude/config/commands.json`.
- **lint** — same rationale. Confirmed `npm run lint` is present.
- **test** — unit tests are required for the predicate and the component render/delete behaviour. Confirmed `npm run test --` is present.
- **build** — confirms no production build regressions from import/export changes. Confirmed `npm run build` is present.
- **browser** — the critical validation for this task. The H1 failure mode is a UI perception issue that only browser testing can verify. Per `feedback_no_dev_harness_testing.md`, browser testing must use the WordPress app, not the dev harness. Both the scenario design and the generator's self-verification instruct this explicitly.

Stripped from the standard set:
- `php-test` — no PHP changes
- `lint-config-field-types` — no field-type YAML changes
- `lint-config` — no config YAML changes (the content-22.yaml recovery is a fixture, not a config source)

## Prompt Design Choices

### Generator
- **Scope fence** called out prominently. The prompt enumerates what NOT to change (transformer, resolveSections, field-type YAMLs, picker exclusion, EditorStateContext.addSection's sectionLists threading) because the temptation to "fix" at a deeper layer is natural but wrong.
- **Predecessor output** reads cef-5-2's generator-result-3.md (final iteration) rather than generator-result-1.md, because iteration 3 is what actually shipped.
- **Approach latitude** is intentional for the visual-cue mechanism. The prompt lists four viable cues (badge, border accent, icon, subtitle) and lets the generator pick whichever fits best, requiring only that the choice be documented. Over-specifying the visual treatment would inhibit the judgement calls the generator needs to make against existing Tailwind/shadcn vocabulary.
- **Recovery step** is bundled into the task's commit, not split out. The reviewer's suggested fix — a standalone `git checkout` commit — was rejected during human decision because recovery alone without the distinction cue just resets the clock on the same failure mode.

### Evaluator
- **Scenario F** (add-then-remove) is designed specifically to catch the H1 failure mode. The evaluator must verify that adding a handle-ref entry and then removing it leaves the pre-existing inline entry intact — the exact round-trip that failed in cef-5-2's iteration 3.
- **Scenario D** verifies the delete affordance difference. Handle-ref deletion gets the same two-click confirm as before; inline deletion gets the augmented confirm showing nested field count.
- **Verbatim error capture** emphasised because H1 was mis-diagnosed once already by an evaluator who accepted Scenario C.3 as "passed" despite the data-loss signal in the committed file.

### Documentation
- Minimal overlay on the standard template. Emphasises that Phase 5 is NOT complete after cef-5-3 — cef-5-review still needs a second review iteration.

## Lessons: recommended-but-not-yet-catalogued

During authoring, the phase review subagent flagged that two lessons referenced in an early draft of this manifest — `mutation-context-wiring` and `no-dev-harness-testing` — do not yet exist in the lessons catalogue. They are approved additions pending cef-5-review's review-fix step. Until the detail files exist, their guidance is embedded inline in cef-5-3's prompts rather than pointed to via lesson IDs:

- **mutation-context-wiring** (future lesson) — inline guidance: the generator prompt's "What you do NOT do" section and the "Predecessor output" section warn explicitly against breaking `EditorStateContext.addSection`'s `sectionLists` threading. The evaluator prompt's Phase 3 Qualitative Review (regression check) verifies the threading is intact.
- **no-dev-harness-testing** (existing feedback memory, not yet a catalogue lesson) — inline guidance: the generator prompt's step-4 validation section and the evaluator prompt's Phase 2 Browser Testing section both state "never the dev harness" and require use of the WordPress app.

The manifest's `lessons_applied` is therefore `[]` with a comment explaining the recommendation.

## Concerns and Risks

- **Iteration count**: The H1 finding was missed once already by cef-5-2's evaluator. There is a risk that cef-5-3's evaluator also misses the regression if they don't test Scenario F rigorously. The evaluator prompt calls out this exact failure mode.
- **Visual cue subtlety**: If the generator picks a cue that's too subtle (e.g., a tooltip-only indicator), the evaluator must catch it in Scenario B. The prompt instructs them to fail any cue that requires hover.
- **Scope creep**: The temptation to also address M1 (tab.yaml picker exclusion) or M2 (missing unit test in EditorStateContext) from within cef-5-3 is real. Those are scoped to cef-5-review's review-fix step, and cef-5-3's prompt explicitly fences them out.
- **Phase re-review sequencing**: After cef-5-3 passes, cef-5-review must re-run its review step (iteration 2) with the updated commit history. The orchestrator needs to recognise that cef-5-review is paused at the review-fix step with an earlier iteration still sitting in the handoff chain. The pragmatic approach is to treat cef-5-review's next execution as a full new-iteration pass: review → human-decision → review-fix (if scoped) → documentation. The existing handoff-result-1.md files remain as history but do not block a second iteration.

## Out-of-scope Items

- M1 — `tab.yaml` picker exclusion inconsistency (lives in cef-5-review review-fix)
- M2 — `EditorStateContext.addSection` unit test for `sectionLists` threading (lives in cef-5-review review-fix)
- M3 — `architecture/recursive-nesting.md` update (lives in cef-5-review review-fix)
- L1/L2 — `children.yaml` cosmetic cleanup + `EditorStateContext` symmetry (lives in cef-5-review review-fix)
- Template catalogue updates (`add-field-type-yaml.md`, Runtime Wiring Checklist, fixture test convention) — approved but routed through cef-5-review review-fix or a separate template-update task
- Lesson catalogue additions (`schema-generation-invariant`, `mutation-context-wiring`) and weight bump — routed through cef-5-review review-fix
