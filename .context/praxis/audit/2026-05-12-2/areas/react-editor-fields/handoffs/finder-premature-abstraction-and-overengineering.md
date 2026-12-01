# Finder: react-editor-fields / premature-abstraction-and-overengineering

Area: react-editor-fields
Category: premature-abstraction-and-overengineering
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results (grep fallback — ts-morph not available)

**Step 1 — exported interfaces/types:**
```
src/components/fields/SectionPickerField.tsx:16: export interface SectionPickerFieldProps
src/components/fields/SectionsField.tsx:9: export interface SectionsFieldProps
src/components/fields/FieldRenderer.tsx:163: export interface FieldRendererProps
src/components/fields/types.ts:9: export interface BaseFieldProps
src/components/fields/types.ts:33: export interface TextFieldProps
src/components/fields/types.ts:43: export type CompoundFieldProps
src/components/fields/types.ts:51: export interface MultiValueFieldProps
src/components/fields/types.ts:59: export interface ChildrenFieldProps
```

**Usage count analysis:**
- `FieldRendererProps`: declared + 3 usages (TabsField.tsx:7, TabsField.tsx:27, FieldRenderer.tsx:200) → 3 usage sites
- `SectionPickerFieldProps`: declared + 1 usage (SectionPickerField.tsx:122) — candidate
- `SectionsFieldProps`: declared + 1 usage (SectionsField.tsx:29) — candidate
- `BaseFieldProps`: declared in types.ts + imported throughout many field files → well-used
- `TextFieldProps`: declared in types.ts + imported in multiple text-type fields → well-used
- `CompoundFieldProps`: declared in types.ts + imported in ~15 field files → well-used
- `MultiValueFieldProps`, `ChildrenFieldProps`: similar broad usage

**Step 3 — factory-shaped exports:**
No `create*` / `make*` / `build*` / `factory*` exports found in `src/components/fields/`.

## Judgment pass

**SectionPickerFieldProps** — interface declared at SectionPickerField.tsx:16 and used only at SectionPickerField.tsx:122 (own component signature). However this interface extends `Omit<BaseFieldProps, 'value' | 'onChange' | 'config'>` and adds field-specific props. This is a local component props type, not a cross-plugin contract. Usage count is 1 (declaration + same-file use).

**SectionsFieldProps** — same shape: declared at SectionsField.tsx:9, used at SectionsField.tsx:29 only. Extends `Omit<BaseFieldProps, 'value' | 'onChange' | 'config'>`.

Per the catalogue guidance: these are per-component props interfaces. While usage count is 1+declaration, these serve as the public prop contract for each field component. The catalogue's Do NOT flag rule covers "public cross-plugin contracts" but these are not strictly cross-plugin. However, the premature-abstraction catalogue further advises: factory-of-one and generic-of-one are the canonical shapes; per-component interface-with-one-impl is borderline when the interface IS the component's prop type (React's standard pattern).

After applying the catalogue's Prompt fragment judgment: extracting a per-component Props interface in React is standard practice even for single-use interfaces. The abstraction provides a named type that improves IDE autocompletion and allows the component to be composed without inline prop definitions. This is NOT premature abstraction per the catalogue's `interface-with-one-impl` shape because these are component prop types, not service-layer abstractions.

```yaml
findings: []
notes: >
  Pre-filter (grep fallback, ts-morph unavailable) found 2 single-use
  exported interfaces (SectionPickerFieldProps, SectionsFieldProps).
  After judgment pass: both are per-component React props interfaces
  following standard React practice. Not flagged as premature abstraction
  — per-component Props types are intentional even at usage count 1.
  No factory-of-one or generic-of-one patterns found in this area.
```
