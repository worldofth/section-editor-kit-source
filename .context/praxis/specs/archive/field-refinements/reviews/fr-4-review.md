# Code Review: fr-4 - Phase 4: ToggleGroup Upgrade

## Summary

Phase 4 replaced ButtonGroupField's custom `<button>` elements with shadcn's ToggleGroup and ToggleGroupItem components backed by Radix UI. The work spanned four child tasks: installing the shadcn toggle-group component (fr-4-1), rewriting ButtonGroupField and its tests (fr-4-2), browser screenshot verification (fr-4-4), and changing the active state color from grey accent to primary blue (fr-4-5). The rewrite eliminated manual selection state management (`handleClick` with toggle logic), manual `aria-pressed` attributes, and custom CSS class switching in favor of Radix's built-in selection semantics, keyboard navigation, and `data-state` attributes. SVG sprite icon rendering was preserved unchanged. One deviation was recorded: Radix single-mode ToggleGroup renders items with `role="radio"` instead of `role="button"`, requiring test assertion updates. All 560 tests pass, type-checking is clean, lint is clean, and the production build succeeds.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/components/ui/toggle.tsx | +46 (new, shadcn CLI) | PASS |
| src/components/ui/toggle-group.tsx | +83 (new, shadcn CLI) | PASS |
| src/components/fields/ButtonGroupField.tsx | +47/-63 (rewrite) | PASS |
| src/components/fields/ButtonGroupField.test.tsx | +10/-9 (assertion updates) | PASS |
| .claude/specs/field-refinements/tasks.json | +59 (status updates, fr-4-5 added) | PASS |
| .claude/specs/field-refinements/progress/session-018.md | +25 (new) | PASS |
| .claude/specs/field-refinements/progress/session-019.md | +34 (new) | PASS |
| .claude/specs/field-refinements/progress/session-020.md | +28 (new) | PASS |
| .claude/specs/field-refinements/progress/session-021.md | +30 (new) | PASS |
| .claude/specs/field-refinements/progress/index.json | +43 (session entries) | PASS |
| screenshots/phase4-togglegroup-fields.png | binary (new) | PASS |
| screenshots/phase4-togglegroup-interaction.png | binary (new) | PASS |
| screenshots/phase4-togglegroup-blue-active.png | binary (new) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: JSDoc comment removed without replacement.** The previous ButtonGroupField had a descriptive JSDoc block (12 lines) explaining display modes, selection behavior, icon handling, and the dirty-state error pattern. The rewrite removed it entirely. While the code is readable, these comments served as quick-reference documentation for someone unfamiliar with the component's YAML config integration. The Phase 3 RangeField (which this implementation mirrors in style) also has no JSDoc, so this is consistent with the current direction, but worth noting as a pattern choice.

**M2: Task fr-4-5 JSON key ordering inconsistency.** In `tasks.json`, the fr-4-5 entry has `status`, `dependencies`, `validations`, etc. appearing before `id`, `title`, and `complexity`. All other tasks in the file have `id` and `title` as the first keys. This appears to be an artifact of `add-task` appending a dynamically created task where the script placed `id`/`title`/`complexity` at the end. Functionally harmless since JSON is unordered, but it makes the file harder to scan visually.

**M3: Session 19 progress note inaccuracy.** The progress session for fr-4-2 states that Radix uses "`role="radiogroup"` on the container, `role="radio"` on items." However, inspecting the actual Radix source code at `node_modules/@radix-ui/react-toggle-group/dist/index.mjs:107` reveals the container uses `role="group"`, not `role="radiogroup"`. The items do use `role="radio"` as described. This inaccuracy is propagated into the deviation details recorded on the task. The existing test correctly asserts `role="group"` on the container, so the code is fine, but the documentation is misleading.

### Low

**L1: Duplicated ToggleGroup JSX.** The `isMultiple` ternary in ButtonGroupField renders two nearly identical `<ToggleGroup>` blocks. The only differences are `type="multiple"` vs `type="single"`, `value={selected}` vs `value={selected[0] ?? ''}`, and the `onValueChange` handler. This is an intentional decision documented in session 19 to preserve TypeScript type safety (the value/callback signatures differ between single and multiple modes), and is a reasonable trade-off. However, 6 of the 8 props (`variant`, `aria-label`, `aria-invalid`, `aria-describedby`, `onBlur`, `children`) are identical, so a shared props object extracted above the ternary would reduce the surface area for divergence.

**L2: `"use client"` directive in toggle-group.tsx.** This is a Next.js-specific directive. The project is a Vite SPA, not a Next.js app. The directive is harmless (Vite ignores it), and it comes from the shadcn CLI which generates for the Next.js ecosystem by default. All other Radix-backed shadcn components in the project (checkbox, switch, radio-group, label) also have this directive, so the pattern is consistent. Not worth changing since it would create unnecessary diff churn.

**L3: `spacing` prop in toggle-group.tsx using CSS variable `--gap`.** The shadcn-generated toggle-group component uses `style={{ "--gap": spacing }}` with a Tailwind v4 `gap-[--spacing(var(--gap))]` class. The `spacing` prop defaults to `0` and ButtonGroupField never passes it, so this functionality is unused. The `data-[spacing=default]` selector in the className also appears to have no trigger path since `spacing` is a number, not the string `"default"`. This is all shadcn-generated code, so not worth modifying, but worth knowing that the spacing feature is currently inert.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | PASS | `npm run lint` clean |
| Tests | PASS | 560/560 passing (16 ButtonGroupField tests) |
| Build | PASS | Production build succeeds (23 Tailwind CSS warnings, pre-existing) |
| Browser | PASS | 3 screenshots confirm correct rendering |

## What's Good

The rewrite achieves a genuine reduction in component complexity. The old ButtonGroupField had 97 lines with manual selection state management (`handleClick` with conditional toggle/deselect logic), manual `aria-pressed` attribute binding, and hand-crafted CSS class switching for selected vs unselected states. The new version is 80 lines where all of that complexity is delegated to Radix. The `handleClick` function with its `if (isMultiple) { ... } else { ... }` branch, the `includes`/`filter`/spread toggle logic, and the conditional className construction are all gone, replaced by ToggleGroup's built-in behavior.

The decision to split into two explicit `<ToggleGroup>` branches (single vs multiple) rather than a single polymorphic component is a sound TypeScript pattern. Radix ToggleGroup's type-level discrimination means `type="single"` expects `value: string` and `onValueChange: (value: string) => void`, while `type="multiple"` expects `value: string[]` and `onValueChange: (value: string[]) => void`. A unified approach would require type assertions or unions that lose compile-time safety.

The test updates are minimal and surgical. Only the assertions that directly depended on the implementation details changed: `aria-pressed` became `data-state`, and `role="button"` became `role="radio"`. All behavioral tests (clicking toggles selection, multi-select comma-separated values, error gating, blur triggers dirty state) remained unchanged, which demonstrates that the functional contract is preserved.

The Phase 4 implementation follows the same structural pattern established in Phase 3 (Slider upgrade): install shadcn component, fix barrel import, rewrite field component, update tests for Radix semantics, verify with browser screenshots. This consistency makes the workflow predictable.

The primary blue active state change (fr-4-5) was applied at the CVA base level in `toggleVariants`, which is the right architectural layer. This ensures all future toggle and toggle-group usages inherit the blue selection indicator without per-instance overrides.

Browser screenshots confirm clean rendering across all three display modes (text-only for Text Size, icon-only for Content Position, icon+text multi-select for Social Platforms) with correct selection states and the blue active color.

## Recommendations

1. Consider extracting shared ToggleGroup props into a `const sharedProps` object above the ternary to reduce the 6-prop duplication between single and multiple branches. This is purely optional and a matter of taste given the small component size.

2. The session 19 progress note should be corrected to say `role="group"` rather than `role="radiogroup"` for the container. The deviation details on the fr-4-2 task could also be updated for accuracy, though this does not affect code.

## Recommendation: APPROVE

The Phase 4 ToggleGroup upgrade is a clean, well-executed component primitive replacement. It reduces complexity by delegating selection state to Radix, preserves all existing functionality including SVG sprite icons, maintains proper ARIA semantics, and follows the established pattern from Phase 3. All validations pass. The issues identified are documentation-level (M1, M2, M3) and code-style preferences (L1), none of which warrant blocking or requesting changes. The visual bug-free rendering is confirmed by three browser screenshots showing all three display modes with the correct blue active state.
