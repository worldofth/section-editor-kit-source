# Task Creation Result: cef-4-3

## Task Overview

- **ID**: cef-4-3
- **Title**: Create hidden.yaml field-type with config-edit value control (DL-3)
- **Phase**: 4
- **Complexity**: 2hr (revised up from 1hr after the content-edit invisibility requirement was added)
- **What it accomplishes**: Adds a complete hidden field-type to the wp-component-editor: a `hidden.yaml` config-edit form (label, handle, description, value as text), a `HiddenField` React component that renders nothing in content-edit mode while preserving its value in saved data, and a possible transformer `case 'hidden'` (verify-then-add per the L2 implication in findings.md).

## Template Catalogue Patterns Referenced

### Generator: `templates/generator/add-field-type-yaml.md` (adapting)

Customisations:

- Pre-decided form-control shape (label, handle, description, value as `type: text`) per human design decision — agent does not propose alternatives or relitigate
- Added explicit content-edit invisibility requirement: HiddenField React component returns `null` from render but binds form state for save preservation
- Embedded the verify-then-fix pattern from findings.md L2 implication for the transformer case decision: create YAML and component first, trace the round-trip, only add `case 'hidden'` if needed
- Picker-visibility note: hidden fields ARE pickable (no exclusion needed) — per the template's default rule, do not over-engineer
- Predecessor Output instruction to read cef-4-1 and cef-4-2 handoffs at runtime for current `ConfigTransformer.php` state (line numbers from audit may have shifted)
- Embedded `reconciliation-awareness` via the form-controls-determine-preservation framing — emphasises that the form-control handles in `hidden.yaml` must match the keys the transformer reads/writes

### Evaluator: `templates/evaluator/php-evaluator.md` (adapting)

Customisations:

- Validations expanded beyond the default for php-evaluator: includes `type-check`, `lint`, `test`, `build` because the HiddenField React component is in `src/`. The php-evaluator template's emphasis on Docker preflight + browser scenario discipline is preserved.
- Pre-filled PHP/WordPress qualitative review dimensions retained (namespaces, sanitisation, capability, DB)
- Added React-side qualitative dimensions: HiddenField returns `null`, FIELD_COMPONENTS registry entry added, no barrel files
- Browser scenario expanded — TWO scenarios: (a) config-edit shows full four-control form for hidden field, saves correctly, round-trip preserves DL-3 properties; (b) content-edit renders nothing visible for the hidden field but the value is preserved across save cycles
- Expected-drift list updated: DL-1/DL-2/DL-4/SD-2a should already be fixed (regressions are hard failures); DL-3 must be fixed by this task; SD-1/SD-2b/cosmetic still expected
- Explicit non-skip clause for Scenario B: if the evaluator cannot reach content-edit mode, request iteration with a documented gap rather than passing without exercising it

### Documentation: `templates/documentation/standard.md` (as-is)

Standard variant. The doc agent will switch to `deviation.md` autonomously if the generator deviated significantly (e.g., chose a different transformer-case decision than expected, made unforeseen cross-cutting changes).

The documentation prompt explicitly instructs the doc agent to capture the **transformer-case decision** in the session prose — this is informationally important for Phase 4's understanding of how new field-type YAMLs interact with the transformer.

## Validations Rationale

`[type-check, lint, test, build, lint-config-field-types, php-test, browser]`

- `type-check` + `lint` + `test` + `build`: HiddenField is a React component — the full TS suite is needed
- `lint-config-field-types`: new YAML in `configs/field-types/` — the schema lint must pass
- `php-test`: possible new transformer case + general regression check on `ConfigTransformer.php`
- `browser`: round-trip is the load-bearing verification for DL-3 AND content-edit invisibility — neither can be confirmed by unit tests alone

All commands confirmed in `.claude/config/commands.json`.

## Prompt Design Choices

The prompt is optimised for a generator working across three layers (YAML, React, possibly PHP) with tight design constraints. Key choices:

- **DL-3 extracted to a separate context file** (`generator/findings-extract-dl3.md`) — includes the four pre-decided design decisions in a "do not re-litigate" block. The decisions are: form-control shape, picker visibility, content-edit invisibility, verify-then-fix on transformer.
- **Verify-then-fix delegated to the agent** for the transformer case decision. The prompt does not pre-decide; it asks the agent to trace the round-trip and add the case only if needed. This avoids preemptive coding while keeping the decision auditable.
- **Cross-cutting grep enforced** with three explicit ripgrep commands so the agent does not miss `type: hidden` references in showcase fixtures, PHP, or TypeScript.
- **Build step reminder** is explicit because the React change can land but go invisible to the browser test if dist is stale.
- **Predecessor Output points at runtime handoffs** for cef-4-1 and cef-4-2 — neither has executed yet at authoring time. The agent reads their actual state.

## Concerns and Risks

- **Content-edit URL discovery**: Scenario B may require the evaluator to figure out a content-edit page URL that uses the showcase section. The plugin's `wordpress.new-page-url` config provides `post-new.php?post_type=page` which is the likely starting point, but exact navigation depends on how the section template is registered. The evaluator prompt explicitly handles the "cannot reach content-edit" case by requesting iteration with a documented gap rather than passing without it.
- **Transformer-case decision**: the agent may add a `case 'hidden'` when it is not needed, OR skip it when it IS needed. The browser round-trip catches both directions, but a wrong call costs an iteration.
- **Category choice**: the canonical category list does not have an obvious "hidden / metadata" bucket. The agent picks and notes rationale; a follow-up review may suggest adding a category.
- **HiddenField returning null**: React components returning `null` are unusual and may interact oddly with parent layout (e.g., if a parent expects a non-null child for spacing). The browser test catches visible UI but may not catch parent-layout side effects. Acceptable risk — the alternative (returning a zero-size div) leaves DOM artifacts.
- **Cross-cutting Field union types**: if `Field` or `FieldType` is a discriminated TypeScript union, adding `'hidden'` requires updating that union. The prompt instructs the agent to handle these as necessary cross-cutting work, not scope creep.
- **No diagram impact**: `diagrams: []`. The change is additive — new field-type capability — and architectural diagrams already show "field-type registry" generically.

## Predecessor Deviations

cef-4-1 and cef-4-2 outcomes unknown at authoring time (this task is being authored alongside the others before the pipeline executes). The prompt instructs the generator to read both handoffs at runtime to discover any drift in line numbers, helper names, or transformer structure.
