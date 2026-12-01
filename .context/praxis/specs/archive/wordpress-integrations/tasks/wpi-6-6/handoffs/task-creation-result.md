# Task Creation Result — wpi-6-6

## Task Overview

- **ID**: wpi-6-6
- **Title**: ShortcodeField React component (5-touchpoint integration) + Vitest
- **Phase**: 6
- **Complexity**: 3hr
- **Dependencies**: `[wpi-6-1, wpi-6-4, wpi-6-5]`
- **Validations**: `[type-check, lint, test, build:free, build:premium]`

The integration task that closes the Phase 6 in-editor authoring loop. Consumes wpi-6-1's feature flag, wpi-6-4's shortcode.yaml + wce_text fix, wpi-6-5's TanStack Query hook. Browser end-to-end verification is wpi-6-7's scope.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/react-component.md`. Direct match. The template's new-field-type 5-touchpoint discipline (lines 111-117), wrapper-component-bridging guidance, PortalContainerProvider requirement, and Primitive-Availability-Check sections all apply directly.
- **Evaluator**: `templates/evaluator/prompt.md` with the canonical Build-Invariants new-symbol-leak check from Phase 1's Build Invariants section applied to the free + premium dists.
- **Documentation**: `templates/documentation/deviation.md`. The generator has architectural latitude on the primitive-availability fallback (Combobox vs Select) and the attribute-editor UX shape; the deviation template's structured deviation recording is the right fit.

## Validations Rationale

| Validation | Included | Why |
|---|---|---|
| `type-check` | ✅ | Every 5-touchpoint omission surfaces here. The new ambient .d.ts entry is non-optional for compilation. |
| `lint` | ✅ | Style conventions. |
| `test` | ✅ | Vitest covers the seven component scenarios + the wpi-6-5 hook tests still run. |
| `build:free` | ✅ | Bundle tree-shake invariant: ShortcodeField MUST be absent from free dist (gated by __FEATURE_FIELD_SHORTCODE__=false). |
| `build:premium` | ✅ | Bundle inclusion invariant: ShortcodeField MUST appear in premium dist. |
| `php-test`, `browser` | ❌ | No PHP changes; browser is wpi-6-7's scope. |

## Prompt Design Choices

### Generator prompt is optimised for…

1. **5-touchpoint checklist embedded verbatim.** The new-field-type discipline from `react-component.md` is mechanical but easy to omit (the failure modes are delayed — type-check passes for omitted touchpoint 5, runtime fails). The prompt enumerates all five plus the COMPOUND_FIELD_TYPES bonus touchpoint with concrete edit locations.

2. **`__FEATURE_FIELD_SHORTCODE__` ambient .d.ts edit is THIS task's responsibility.** The wpi-6-1 prompt explicitly deferred the .d.ts edit to "the task that first references the constant" (wpi-6-6) per the `feature-flag-constants-live-in-two-places` lesson. Doing it here, alongside the first reference, keeps the two-place edit visible in one commit.

3. **CompoundFieldProps, not TextFieldProps.** Explicitly named. The wrapper-component-bridging guidance in react-component.md addresses the case where a field's value isn't string-shaped; ShortcodeField's `{tag, atts, content?}` is compound, so the COMPOUND_FIELD_TYPES set inclusion + CompoundFieldProps interface usage are paired requirements.

4. **PortalContainerProvider requirement named.** The Combobox primitive uses a popover; without the provider wrap, portalled overlays render outside the plugin's Tailwind scope and lose styling. Named upfront so the generator doesn't ship a "renders but looks broken" component.

5. **Primitive-availability fallback path pre-documented.** If `src/components/ui/combobox.tsx` doesn't exist, fall back to Select. The check is mechanical (`ls`), the fallback is canonical, and documenting the choice in the handoff makes the architectural latitude auditable.

6. **Attribute-editor row-key discipline named.** The "use uuid or stable counter per row, NOT the attribute name" guidance from react-component.md is critical for the freeform attribute editor — without it, editing the key field causes React reconciliation thrash (the row's React element gets unmounted/remounted on every keystroke, losing focus).

7. **Build tree-shake verification in self-checks.** The generator runs the dist greps before writing the handoff. Catches tree-shake failures (e.g., a wrong import path that bypasses the lazy() guard) at generator time rather than waiting for the evaluator.

8. **`npm run generate:schema` named as touchpoint 5.** The schema regeneration is mechanical but easy to forget. Without it, YAML config validation rejects shortcode field declarations at runtime — type-check passes, the failure surfaces in browser testing in wpi-6-7.

### Evaluator prompt is optimised for…

1. **5-touchpoint sweep audit** — eight named grep checks confirm each touchpoint landed.
2. **Bundle tree-shake invariants** — the canonical new-symbol-leak check from `evaluator/prompt.md` applied to both free + premium dists.
3. **PortalContainerProvider check** — if a Combobox/Select is rendered without the wrap, this is a finding.
4. **Schema diff is mechanical regeneration check** — guards against the generator running `generate:schema` against an inconsistent source-of-truth.
5. **Scope containment** — the expected file list is tightly scoped to the 5 touchpoint files + component/test + regenerated schemas.
6. **Barrel-files verification grep (per review-fix M6).** The evaluator's check 3c now includes an explicit `rg -F "./ShortcodeField" src/components/fields/FieldRenderer.tsx` sweep + paired `rg -F "from './index'"` zero-match check. The prescribed lesson `barrel-files` (weight 3) requires the direct-import discipline to be visible in the audit trail, not just in the code; the explicit grep step makes the verification reproducible.

## Concerns and Risks

- **`npm run generate:schema` runs against the entire `src/types/index.ts`.** If the generator made an unrelated change to FieldType union (e.g., accidentally touching another type's literal), the schema diff would include those changes too. The evaluator's check 3j inspects for mechanical-only regeneration.

- **Combobox availability is uncertain.** The prompt directs `ls src/components/ui/combobox.tsx` as the gate. If neither Combobox nor an acceptable fallback (Select) is suitable for the tag-picker UX, the generator should surface this as a blocker in the handoff rather than ship a degraded experience — wpi-6-7's browser test will catch a non-functional picker.

- **CompoundFieldProps interface existence uncertain.** `react-component.md` and `FieldRenderer.tsx` reference compound-field handling but the exact `CompoundFieldProps` interface name should be verified at generator-runtime. If it's `MultiValueFieldProps` or another shape, adapt to the actual interface name. The prompt's pseudocode names `CompoundFieldProps` as the intent but the runtime read is authoritative.

- **Attribute-editor UX is the freeform v1 design.** Per spec assumption A6 (Pending), this is a stated v1 assumption — the wpi-6-7 browser test will validate whether the freeform editor is sufficient or whether enhancements (attribute autocomplete from shortcode introspection, attribute schema hints, etc.) are needed in a follow-up. Document the v1 UX choice as deliberate in the wpi-6-6 deviation handoff.

- **Schema regeneration may produce noisy diffs.** Several hundred lines of JSON. The evaluator's check 3j is to make sure those changes are mechanical, not architectural — humans reviewing the PR shouldn't have to manually parse the schema diff.

## Manifest Customisations Summary

17 customisations covering template-selection rationale, the 5-touchpoint discipline, the COMPOUND_FIELD_TYPES bonus, the ambient .d.ts pairing, the CompoundFieldProps requirement, PortalContainerProvider wrap, attribute-editor row-key discipline, the Primitive-Availability fallback, the seven Vitest scenarios, the vi.hoisted discipline, the build tree-shake invariants, and the working-directory substitution.
