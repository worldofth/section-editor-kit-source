# Verifier Handoff — Dead Code

**Area:** components-fields (`src/components/fields/`)
**Category:** dead-code
**Audit run:** 2026-06-12-1
**Agent:** verifier (Phase 4)
**Finder file verified:** `.context/praxis/audit/2026-06-12-1/areas/components-fields/handoffs/finder-dead-code.md`
**Working tree at verification:** clean (source files read-only; no modifications made)

---

## Verification Summary

| Finding ID | Symbol | Status |
|---|---|---|
| components-fields-dead-code-1 | `SectionsFieldProps` | verified |
| components-fields-dead-code-2 | `SectionPickerFieldProps` | verified |
| components-fields-dead-code-3 | `ShortcodeFieldValue` | verified |
| components-fields-dead-code-4 | `TransferListProps`, `TransferListOption` re-export | verified |

4 findings verified. 0 contradicted. 0 uncertain.

---

## Pre-filter Re-run

### Command 1 — Exported symbols enumeration

Re-ran:
```
rg -n --type ts '^export (const|function|async function|class|abstract class|interface|type|enum) ' src/components/fields/
```

Output confirmed the same 61 export declarations the finder observed. All four flagged candidates appear in the output:
- `SectionsField.tsx:9` — `export interface SectionsFieldProps`
- `SectionPickerField.tsx:16` — `export interface SectionPickerFieldProps`
- `ShortcodeField.tsx:18` — `export interface ShortcodeFieldValue`
- `TransferList.tsx:589` — `export type { TransferListProps, TransferListOption }` (captured by the re-export form, not the interface declarations at lines 32/37)

All candidates the finder reviewed but dismissed as live (component functions, types.ts shared interfaces, `FieldRendererProps`, `COMMON_OPTION_HANDLES`) remain present in the pre-filter output and were correctly excluded from findings.

### Command 2 — tsc --noUnusedLocals --noUnusedParameters

Re-ran:
```
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json
```

Exit code 0, zero output. Matches finder's claim exactly and matches the clean `baseline/type-check.txt`.

---

## Findings

```yaml
findings:

  - finding_id: components-fields-dead-code-1
    file: src/components/fields/SectionsField.tsx
    line: 9
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/fields/SectionsField.tsx:9:18 (SectionsFieldProps)"
          result: "2 references across 1 file — declaration (line 9) and same-file usage at line 29 only; no external consumers"
        - tool: rg
          command: "rg -rn 'SectionsFieldProps' src/"
          result: "0 matches outside SectionsField.tsx (confirmed; LSP result authoritative)"
      cited_code: |
        export interface SectionsFieldProps extends Omit<BaseFieldProps, 'value' | 'onChange' | 'config'> {
          config: SectionsConfig
          value: Section[]
          onChange: (value: Section[]) => void
        }
      references:
        - "src/components/fields/SectionsField.tsx:9 — declaration"
        - "src/components/fields/SectionsField.tsx:29 — function parameter type annotation (same file)"
    what: "SectionsFieldProps is exported but never imported outside its own file"
    why: "The export keyword widens the interface's surface unnecessarily; no other module consumes this type, so the export creates a nominal public API with no consumer"
    suggested_direction: "Remove the export keyword from the interface declaration; the type is only needed as a local annotation for the SectionsField function signature in the same file"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences re-run at SectionsField.tsx:9:18 returned exactly 2 references across 1 file (declaration + same-file usage at line 29); cited_code matches live source; rg confirms zero external consumers."

  - finding_id: components-fields-dead-code-2
    file: src/components/fields/SectionPickerField.tsx
    line: 16
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/fields/SectionPickerField.tsx:16:18 (SectionPickerFieldProps)"
          result: "2 references across 1 file — declaration (line 16) and same-file usage at line 122 only; no external consumers"
        - tool: rg
          command: "rg -rn 'import.*SectionPickerFieldProps' src/"
          result: "0 matches"
      cited_code: |
        export interface SectionPickerFieldProps extends Omit<BaseFieldProps, 'value' | 'onChange' | 'config'> {
          config: SectionPickerConfig
          value: string[]
          onChange: (value: string[]) => void
        }
      references:
        - "src/components/fields/SectionPickerField.tsx:16 — declaration"
        - "src/components/fields/SectionPickerField.tsx:122 — function parameter type annotation (same file)"
    what: "SectionPickerFieldProps is exported but never imported outside its own file"
    why: "Same shape as SectionsFieldProps above — an interface exported alongside its owning component function but never consumed by any caller; accumulates as unused public API surface"
    suggested_direction: "Remove the export keyword; the interface is only needed as a local type annotation within SectionPickerField.tsx"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences re-run at SectionPickerField.tsx:16:18 returned exactly 2 references across 1 file (declaration + same-file usage at line 122); cited_code and line 122 usage both match live source; rg confirms zero import consumers."

  - finding_id: components-fields-dead-code-3
    file: src/components/fields/ShortcodeField.tsx
    line: 18
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/fields/ShortcodeField.tsx:18:18 (ShortcodeFieldValue)"
          result: "4 references across 1 file — declaration (line 18), useMemo type argument (line 64), cast (line 65), local variable type annotation (line 137); no external consumers"
        - tool: rg
          command: "rg -rn 'import.*ShortcodeFieldValue' (entire project)"
          result: "0 TypeScript import matches; PHP files reference the concept in comments only (not an import)"
      cited_code: |
        export interface ShortcodeFieldValue {
          tag: string
          atts: Record<string, string>
          content?: string
        }
      references:
        - "src/components/fields/ShortcodeField.tsx:18 — declaration"
        - "src/components/fields/ShortcodeField.tsx:64 — useMemo<ShortcodeFieldValue>(...)"
        - "src/components/fields/ShortcodeField.tsx:65 — (value as ShortcodeFieldValue)"
        - "src/components/fields/ShortcodeField.tsx:137 — const newValue: ShortcodeFieldValue"
    what: "ShortcodeFieldValue is exported but never imported by any other TypeScript module"
    why: "The shortcode wire-format shape is a cross-language contract (TS stores it, PHP reads it) but the PHP side reads it as a plain JSON array — it does not import this TypeScript interface; the export is unused from the TypeScript import graph"
    suggested_direction: "Remove the export keyword; if the shape needs to be exposed as a cross-module contract in the future, that belongs in src/types/index.ts rather than in the field component file"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences re-run at ShortcodeField.tsx:18:18 returned exactly 4 references across 1 file matching all cited positions (lines 18, 64, 65, 137); cited_code and line 137 usage both match live source; rg import search returns zero external consumers."

  - finding_id: components-fields-dead-code-4
    file: src/components/fields/TransferList.tsx
    line: 589
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/fields/TransferList.tsx:37:11 (TransferListProps)"
          result: "3 references across 1 file — declaration (line 37), usage at line 156 (function signature), re-export at line 589; no external consumers"
        - tool: lsp
          command: "findReferences src/components/fields/TransferList.tsx:32:11 (TransferListOption)"
          result: "8 references across 1 file — declaration (line 32) plus 6 internal usages plus re-export at line 589; no external consumers"
        - tool: rg
          command: "rg -rn 'import.*TransferListProps|import.*TransferListOption' (entire project)"
          result: "0 matches"
      cited_code: |
        interface TransferListOption {    // line 32 — not exported at declaration
          label: string
          value: string
        }
        interface TransferListProps {     // line 37 — not exported at declaration
          options: TransferListOption[]
          value: string[]
          onChange: (value: string[]) => void
          onBlur?: () => void
          className?: string
          searchable?: boolean
        }
        ...
        export type { TransferListProps, TransferListOption }   // line 589 — dead re-export
      references:
        - "src/components/fields/TransferList.tsx:589 — the only re-export statement; no external file imports either type"
        - "src/components/fields/SelectField.tsx — imports TransferList component but not the type exports"
        - "src/components/fields/TransferList.test.tsx — imports TransferList component but not the type exports"
    what: "TransferListProps and TransferListOption are re-exported at line 589 but no external module imports them"
    why: "The re-export statement was likely added speculatively when TransferList was extracted as a sub-component, anticipating external usage that never materialised; it creates a dead nominal public contract"
    suggested_direction: "Remove the export type { TransferListProps, TransferListOption } statement at line 589; both interfaces are declared without export and are only needed as internal type annotations within TransferList.tsx"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences re-run at TransferList.tsx:37:11 (TransferListProps) returned 3 references across 1 file and at 32:11 (TransferListOption) returned 8 references across 1 file — both matching the finder's claim exactly; live source at lines 32, 37, and 589 matches cited_code verbatim; the export { TransferList } on line 588 is live (correctly excluded); rg import search returns zero external consumers for either type."
```

---

## Coverage Gaps

None. The pre-filter re-run produced the same candidate set as the finder reviewed. All non-flagged type/interface exports (`FieldRendererProps`, `BaseFieldProps`, `TextFieldProps`, `CompoundFieldProps`, `MultiValueFieldProps`, `ChildrenFieldProps`) have multiple external consumers confirmed by the finder; no additional dead-export candidates were found by the pre-filter that the finder omitted.

---

## Out-of-scope observations

None.

---

## Git status confirmation

Source files are read-only. Only deliverable files in `.context/praxis/audit/2026-06-12-1/areas/components-fields/handoffs/` were written. No source file was modified or staged.
