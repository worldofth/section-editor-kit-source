# Finder Handoff — Dead Code
**Area:** components-fields (`src/components/fields/`)
**Category:** dead-code
**Audit run:** 2026-06-12-1
**Agent:** finder (Phase 3)
**Working tree at start:** clean (no src/ changes since 2026-06-11-1 audit commit; confirmed via recon-plan.yaml out_of_scope_observations baseline-signal entry)

---

## Pre-filter Output

### Command 1 — Exported symbols enumeration

```
rg -n --type ts '^export (const|function|async function|class|abstract class|interface|type|enum) ' src/components/fields/
```

Returned 61 export declarations across 45 files (full list processed; only low-frequency candidates carried forward). The exported symbols fall into three categories:

- **Component functions** (e.g., `TextField`, `SelectField`, `GalleryField`): all are directly imported by `FieldRenderer.tsx` via static or lazy dynamic imports; reachable via the TypeScript import graph. Not candidates.
- **Shared prop interfaces** in `types.ts` (`BaseFieldProps`, `TextFieldProps`, `CompoundFieldProps`, `MultiValueFieldProps`, `ChildrenFieldProps`): used across multiple files in the area; `MultiValueFieldProps` is imported in `FieldRenderer.tsx`; `ChildrenFieldProps` is imported in `ChildrenField.tsx`. Not candidates.
- **File-local interfaces exported unnecessarily** (`SectionsFieldProps`, `SectionPickerFieldProps`, `ShortcodeFieldValue`): text-occurrence count ≤ 2 workspace-wide (declaration + same-file usage only); confirmed by LSP `findReferences`.
- **Re-exported types** (`TransferListProps`, `TransferListOption`): declared `interface` (no `export`) at lines 32/37 in `TransferList.tsx`, then re-exported via `export type { ... }` at line 589; LSP confirms no external consumers.
- **`COMMON_OPTION_HANDLES`** (line 165) and **`FieldRendererProps`** (line 173) in `FieldRenderer.tsx`: LSP confirms live usages in `TopLevelFields.tsx`, `ComponentBody.tsx`, and `TabsField.tsx`. Not candidates.

### Command 2 — tsc --noUnusedLocals --noUnusedParameters

```
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json
```

Exit 0, zero output. No unused locals or parameters in the area (or anywhere in the project). This is consistent with the clean baseline type-check in `baseline/type-check.txt`.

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:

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
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

None. All candidates examined were within the `src/components/fields/` area boundary.

---

## Notes

- The TypeScript LSP server was fully operational throughout this pass. All four findings carry high-confidence LSP `findReferences` evidence.
- `tsc --noUnusedLocals --noUnusedParameters` returned exit 0 with zero output, confirming no unused *locals* or *parameters* in the area. All four findings are dead *exports* (unused outside their declaring file), not unused locals, which is why tsc's default compilation does not surface them.
- The field component functions themselves (e.g., `SectionsField`, `SectionPickerField`, `ShortcodeField`) are live: they are consumed by `FieldRenderer.tsx` via static or lazy dynamic imports. Only the accompanying Props interfaces or value-type interfaces are dead exports.
- The `TransferList` component export at line 588 (`export { TransferList }`) is live — imported by `SelectField.tsx`. Only the type re-exports on line 589 are dead.
- No dynamic registry pattern (YAML key → component name → runtime window lookup) was found in this area. `FieldRenderer.tsx` uses explicit static and lazy TypeScript imports; the registry maps field type strings to component references (not string-keyed symbol lookups), so the TypeScript import graph is authoritative for determining liveness of these interfaces.
- No candidates matched the `## Do NOT flag` exclusions: no `_`-prefixed suppressions, no `// @ts-ignore`/eslint-disable directives on the flagged lines, and none of the four dead exports originate from a file that is a public entry-point export (confirmed by reading `src/main.tsx`).

---

## Git status confirmation

Source files are read-only. Only deliverable files in `.context/praxis/audit/2026-06-12-1/areas/components-fields/handoffs/` were written. No source file was modified or staged.
