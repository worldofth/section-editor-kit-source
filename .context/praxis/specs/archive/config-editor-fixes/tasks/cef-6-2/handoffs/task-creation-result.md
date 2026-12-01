# Task Creation Result: cef-6-2

## Task Overview

- **ID**: cef-6-2
- **Title**: Wrap field editor render in implicit Content/Options tabs
- **Phase**: 6 — Two-tab field editor UX
- **Complexity**: 2hr
- **Depends on**: cef-6-1

cef-6-2 is the final implementation task of the config-editor-fixes spec. It consumes the `COMMON_OPTION_HANDLES` constant exported by cef-6-1 and partitions the field editor's sub-field list into a Content tab and an Options tab. Field-types that declare zero common-options handles (`tab`, `tabs`, `sections`) naturally produce an empty `commonFields` partition and fall through to single-view rendering — this is the spec's "implicit grouping" architecture and the reason no special-case code is permitted.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/react-component.md`, **adapting**. Task is real React render + test work. Adapted by prepending explicit runtime-read instructions (cef-6-1's handoff, ComponentBody, TopLevelFields, ui/tabs, TabsField, key YAMLs), adding an "investigation rule" telling the generator to trace the config-editor render path from App.tsx downward rather than guessing the integration site, embedding the full Predecessor Output from cef-6-1, calling out both prescribed lessons by name with concrete application criteria, listing four specific gotchas (adornment nesting, portal inheritance, triggersPreviewRefresh spelling, fixture-isolation guard), and explicitly fencing out every non-scope action (no field-type YAML edits, no PHP, no FieldRenderer changes, no generic helper file, no special-case branches for tab/tabs/sections).
- **Evaluator**: `templates/evaluator/prompt.md`, **adapting**. Full mechanical suite kept (type-check, lint, test, build). Browser phase expanded into six concrete scenarios covering the three view modes plus an adornment nested-tabs check plus a fixture-isolated save round-trip. PHP-specific review dimensions stripped. Qualitative review tuned to ten partition-specific gates: data-driven (no `config.type` special-case), no premature utility file, correct consumer import path (no barrel), valid integration site, Tabs UI pattern mirroring TabsField, English tab labels, co-located tests with specific assertions, no field-type YAML edits, no PHP edits, lesson-alignment evidence.
- **Documentation**: `templates/documentation/standard.md`, **as-is**. Default to standard; documentation agent switches to deviation variant autonomously if the generator's handoff reports a substantive deviation (e.g., partition landed in a different component than ComponentBody, or a shared internal component was introduced).

## Validations Rationale

`validations: [type-check, lint, test, build, browser]`.

- `type-check` — TypeScript source change, new tuple-to-Set typing and component prop interfaces
- `lint` — React component changes touch import conventions and formatting
- `test` — new unit test for partition logic is required
- `build` — bundle may be affected (new import path, possible new internal component); also needed before browser scenarios can load fresh assets
- `browser` — the feature is render-relevant; browser scenarios are the only way to verify the Content/Options tabs actually appear and the adornment nesting reads cleanly
- `php-test` excluded — no PHP changes expected
- `lint-config` / `lint-config-field-types` excluded — no YAML edits expected

Commands confirmed against `.claude/config/commands.json`: all five validation keys present (`type-check`, `lint`, `test`, `build`), plus browser testing via the `wordpress.wp-login-flow` and `agent-browser` harness.

## Prompt Design Choices

The generator prompt is optimised around three risks surfaced in the plan and in the precedent of Phase 5:

1. **Locating the integration site correctly.** The plan is explicit that the generator "must locate" the integration point between `ComponentBody.tsx` and `TopLevelFields.tsx`. The prompt makes this a first-class investigation step with a specific rule: trace the config-editor render path from `App.tsx` downward and put the partition wherever a field's sub-field list is iterated through `FieldRenderer`. The prompt accepts three outcomes (ComponentBody only / both / TopLevelFields only) and asks the generator to state which it chose in the handoff — making the choice observable to the reviewer.

2. **Implicit grouping, not explicit layout-type fencing.** The plan explicitly says no special-case for `tab/tabs/sections`. A generator acting on instinct might add `if (config.type === 'tabs') return singleView` as a safety net. The prompt has a bullet-level "NOT" list naming all three types by name, plus a re-statement in the evaluator: any `config.type === 'tab'/'tabs'/'sections'` branch in the new partition logic is a finding.

3. **Premature abstraction.** The prescribed `premature-abstraction` lesson's origin story is directly applicable: Phase 3 of an earlier spec created a utility file with 8 functions for one caller. The prompt embeds this by: (a) stating the partition is inline, (b) permitting a small shared internal component only if code duplication is concrete across multiple sites (not speculative), (c) having the evaluator grep for new utility files (`src/lib/fieldPartition.ts` or equivalent) and flag them.

The portal-container-radix lesson is applied empirically rather than prescriptively. Radix's `TabsContent` renders inline (not portalled) per this project's wrapper in `src/components/ui/tabs.tsx`. The prompt directs the generator to verify this at runtime and either report a no-op-after-verification or document the provider work needed.

The evaluator prompt mirrors the generator's discipline at every point: concrete browser scenarios (not "verify behaviour"), explicit fixture-isolation rule with clone/stash alternatives, named qualitative gates (not general "review the diff"), and a lesson-alignment check that requires concrete evidence in the diff.

Context files: none. Every reference (cef-6-1 handoff, ComponentBody, TopLevelFields, tabs primitives, field-type YAMLs) is a live file in the repo. Embedding copies would duplicate state and risk drift.

## Concerns and Risks

- **Integration-site ambiguity**: the plan names `ComponentBody.tsx` as the likely site and `TopLevelFields.tsx` as a secondary possibility. The actual answer depends on which component renders the field editor surface when a user navigates to `admin.php?page=wce-config-edit&type=field-type&path=text.yaml`. If `TopLevelFields` renders the OUTER config's fields and the config-editor shows the field-type YAML AS the outer config, then partitioning belongs in `TopLevelFields`. If `ComponentBody` is used for a separate drill-down, it belongs there. If both, a minimal shared component is the right call. The prompt accepts all three outcomes and requires the generator to document the choice. Risk: generator picks the wrong site and the browser test passes because the scenario happens to exercise the right page; misdiagnosable at evaluator time. Mitigation: the evaluator's integration-site-placement gate requires the partition to be where a field's sub-field list is iterated, and the browser scenarios cover all three field-type YAMLs (text, tabs, children), so a miss would surface at least one.

- **Adornment nesting visual conflict**: the adornment field is itself `type: tabs` (Pre/Post). When placed in the Options tab, the user sees outer Content/Options tabs at the top and inner Pre/Post tabs inside. This is correct behaviour per the spec, but CSS bleed or styling collision between the two tab layers is possible. Mitigation: browser Scenario A step 6 explicitly verifies the nested pattern with a screenshot. If the layers visually collide, the screenshot will show it and the iteration pays for itself.

- **Save path regression**: the change is render-only, but every save round-trip exercises the transformer. A bug in the new render (e.g., wrong key on a Tabs child, state that leaks between tab switches) could subtly change what the form submits. Mitigation: browser Scenario F is a no-edit round-trip on a cloned text.yaml with a byte-level diff assertion. The fixture-isolation rule (clone or stash, never save through shipped path) also protects against the Phase 5 incident recorded in the evaluator template.

- **Children field precedent**: Phase 5's cef-5-3 expanded the transformer to wrap inline child sections as `child-section` instances with a `_inline` marker in lostValues. This affects the `ChildrenField.tsx` render path but not the partition UI — `ChildrenField` handles its own sub-iteration and is rendered through `FieldRenderer`'s special-case dispatch before the partition layer. Risk: a generator reading cef-5-3's handoff and the new partition requirement together could think the partition also needs to touch `ChildrenField`. Mitigation: the prompt explicitly states the partition is for the outer field editor (label/handle/validation/adornment/etc. on the field config), not for any nested list, and instructs the generator to not edit `ChildrenField.tsx`.

- **Fixture isolation in the browser test**: the evaluator template has a strong rule against round-tripping committed shipped fixtures. The prompt's Scenario F clones `text.yaml` or uses `git stash`; both approaches are safe. The evaluator's qualitative review gate flags any scenario naming `src/dev/configs/showcase.yaml` or `site/web/app/themes/sage/resources/views/blocks/*.yaml` as a save target. Low residual risk.

- **Two lessons, both could go "applied as no-op"**: if the generator verifies portal behaviour and finds no work needed, and keeps the partition inline with no helper, both lessons end up as "applied after verification, no code change". That is a valid application per the skill guidance, but the documentation step must not report them as "not applicable" — the lessons influenced the decisions even though no code was added. The evaluator's lesson-alignment gate requires concrete evidence (either a check that was run or a code path that was not taken because of the lesson); the documentation prompt mirrors this distinction.
