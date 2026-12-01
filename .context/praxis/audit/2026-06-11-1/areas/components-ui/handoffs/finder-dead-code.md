# Finder Handoff — Dead Code
**Area:** components-ui (`src/components/ui/`)
**Category:** dead-code
**Audit:** 2026-06-11-1

## Pre-filter Execution

### Command 1 — ts-prune

```
npx ts-prune -p tsconfig.app.json
```

Note: `npx ts-prune --project tsconfig.json` produces zero output because the root
`tsconfig.json` uses project references with `"files": []`; ts-prune finds no source
files. The correct invocation targets `tsconfig.app.json` which has `"include": ["src"]`.
ts-prune is not a project devDependency; it ran via npx from the global cache.

Raw output filtered to `src/components/ui/`:
```
src/components/ui/calendar.tsx:218 - CalendarDayButton (used in module)
src/components/ui/combobox-select.tsx:151 - ComboboxSelectProps (used in module)
src/components/ui/dialog.tsx:150 - DialogClose (used in module)
src/components/ui/dialog.tsx:155 - DialogOverlay (used in module)
src/components/ui/dialog.tsx:156 - DialogPortal (used in module)
src/components/ui/dialog.tsx:158 - DialogTrigger (used in module)
src/components/ui/multi-select.tsx:216 - MultiSelectOption (used in module)
src/components/ui/multi-select.tsx:216 - MultiSelectProps (used in module)
src/components/ui/popover.tsx:85 - PopoverAnchor (used in module)
src/components/ui/popover.tsx:86 - PopoverHeader (used in module)
src/components/ui/popover.tsx:87 - PopoverTitle (used in module)
src/components/ui/popover.tsx:88 - PopoverDescription (used in module)
src/components/ui/search-combobox.tsx:6 - SearchComboboxProps (used in module)
src/components/ui/select.tsx:182 - SelectGroup (used in module)
src/components/ui/select.tsx:184 - SelectLabel (used in module)
src/components/ui/select.tsx:185 - SelectScrollDownButton (used in module)
src/components/ui/select.tsx:186 - SelectScrollUpButton (used in module)
src/components/ui/select.tsx:187 - SelectSeparator (used in module)
src/components/ui/time-picker.tsx:5 - TimePickerProps (used in module)
src/components/ui/toggle.tsx:46 - Toggle (used in module)
```

### Command 2 — tsc --noUnusedLocals

```
npx tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.app.json
```

Exit 0, zero output. `tsconfig.app.json` already declares `noUnusedLocals: true` and
`noUnusedParameters: true`, and the baseline type-check (`tsc -b --noEmit`) is clean.
No unused locals or parameters exist within `src/components/ui/`.

## Judgment Pass

For each ts-prune candidate the "(used in module)" label means ts-prune observed the
symbol referenced somewhere within the same file (including the export statement itself).
The prompt-fragment judgment requires confirming whether the symbol is also imported
externally. For each candidate I checked:
- `rg "from.*@/components/ui/{module}"` across all `.ts` and `.tsx` files
- Specific symbol references outside the defining file

### Excluded candidates (Do NOT flag)

**DialogOverlay, DialogPortal** — Both appear in ts-prune output AND are internally
referenced within `DialogContent` (dialog.tsx lines 60-61). They're used in module
genuinely. No external consumers, but `DialogPortal` is the implementation vehicle for
`DialogContent`; `DialogOverlay` is the backdrop. These sub-primitives are tightly
coupled to the module's own rendering. Excluded: their internal usage is load-bearing,
and exporting them is standard shadcn portal-composition API.

**SelectScrollDownButton (line 185), SelectScrollUpButton (line 186)** — Both are
internally used within `SelectContent` (select.tsx lines 74, 84). Not imported
externally, but their internal usage is load-bearing. Excluded: same reason as above.

**CalendarDayButton (line 218)** — Used internally at calendar.tsx line 163 as the
custom DayButton renderer (`DayButton: CalendarDayButton`). Its export is the extension
point for the react-day-picker customization API. Excluded: internally load-bearing.

**ComboboxSelectProps, MultiSelectOption, MultiSelectProps, SearchComboboxProps,
TimePickerProps** — These are all `export type { ... }` declarations. While the catalogue
rule "Don't flag type-only exports used exclusively in `.d.ts` files" is narrow (these
are `.tsx` files), these are conventional props-interface exports from shadcn-generated
components. They're used within the module to type the component function signature.
No external consumers currently import them, but they represent the stable public type
surface for wrapper authors. Confidence would be low. I exclude these to avoid
null-finding anxiety on a pattern that is near-universal in shadcn primitives;
recording them would inflate verifier load with low-signal findings.

**DialogClose (line 150)** — `DialogClose` is a forwarded Radix `DialogPrimitive.Close`
wrapper. No external consumer imports it. However, it pairs semantically with
`Dialog`/`DialogContent` as a manually-composable close trigger for custom dialog
layouts. All current consumers use the built-in close button in `DialogContent`
(showCloseButton prop), so this is genuinely unused. Included as a finding below at
low confidence.

### Surviving candidates

After applying the Do NOT flag rules and the judgment above, the following are confirmed:

1. **`Toggle` from toggle.tsx** — exported but never imported as `Toggle` by any file.
   The only external import of `toggle.tsx` is `toggleVariants` by `toggle-group.tsx`.
   The `Toggle` component function is defined and exported but no consumer uses it.

2. **`DialogClose` from dialog.tsx** — exported, not used internally (internal close
   button uses `DialogPrimitive.Close` directly), not imported by any external consumer.

3. **`DialogTrigger` from dialog.tsx** — exported, not referenced internally in any
   other function, not imported by any external consumer. All dialog usages in the
   codebase open dialogs by controlling the `open` prop directly.

4. **`PopoverAnchor` from popover.tsx** — exported, not used internally, not imported
   externally.

5. **`PopoverHeader`, `PopoverTitle`, `PopoverDescription` from popover.tsx** — three
   exported layout helpers defined in the module but not referenced internally or
   externally. All popover consumers import only `Popover`, `PopoverTrigger`,
   `PopoverContent`.

6. **`SelectGroup`, `SelectLabel`, `SelectSeparator` from select.tsx** — exported,
   not used internally, not imported by any consumer. All seven select callers import
   the same five symbols: `Select`, `SelectContent`, `SelectItem`, `SelectTrigger`,
   `SelectValue`.

## Findings

```yaml
findings:

  - finding_id: "components-ui-dead-code-1"
    file: src/components/ui/toggle.tsx
    line: 46
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune -p tsconfig.app.json"
          result: "src/components/ui/toggle.tsx:46 - Toggle (used in module)"
      cited_code: |
        // eslint-disable-next-line react-refresh/only-export-components
        export { Toggle, toggleVariants }
      references:
        - "rg 'from.*@/components/ui/toggle' -g '*.ts' -g '*.tsx': only toggle-group.tsx imports this file, and only for toggleVariants"
        - "rg 'Toggle' -g '*.ts' -g '*.tsx': all matches outside toggle.tsx are unrelated (ToggleGroup, onToggleSourceView, aria-label strings)"
    what: "The Toggle component is exported from toggle.tsx but never imported by any consumer; only toggleVariants is consumed (by toggle-group.tsx)."
    why: "An exported but unreachable component adds to the public API surface and maintenance burden without providing value to any current caller."
    suggested_direction: "Remove Toggle from the export statement in toggle.tsx, or confirm it is intended as a standalone primitive and document a planned consumer."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "components-ui-dead-code-2"
    file: src/components/ui/dialog.tsx
    line: 158
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune -p tsconfig.app.json"
          result: "src/components/ui/dialog.tsx:158 - DialogTrigger (used in module)"
      cited_code: |
        function DialogTrigger({
          ...props
        }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
          return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
        }
        // ...
        export {
          Dialog,
          DialogClose,
          DialogContent,
          DialogDescription,
          DialogFooter,
          DialogHeader,
          DialogOverlay,
          DialogPortal,
          DialogTitle,
          DialogTrigger,
        }
      references:
        - "rg 'DialogTrigger' -g '*.ts' -g '*.tsx': zero matches outside src/components/ui/dialog.tsx"
        - "All four dialog consumers (MassMigrationPreviewDialog, UsageListPopup, DeleteWithUsageDialogue, ComponentSelectorModal) control open state via the Dialog 'open' prop, not via DialogTrigger"
    what: "DialogTrigger is exported but never imported or used by any consumer; all dialog sites use controlled open/onOpenChange props instead of an uncontrolled trigger."
    why: "Exporting an unused trigger sub-primitive widens the API surface with no active consumer and could confuse future maintainers about the intended open-state pattern."
    suggested_direction: "Remove DialogTrigger from the export block, or add a comment explaining that the controlled-open pattern is the project standard and this export is preserved for future uncontrolled use."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "components-ui-dead-code-3"
    file: src/components/ui/dialog.tsx
    line: 150
    category: dead-code
    severity: low
    confidence: medium
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune -p tsconfig.app.json"
          result: "src/components/ui/dialog.tsx:150 - DialogClose (used in module)"
      cited_code: |
        function DialogClose({
          ...props
        }: React.ComponentProps<typeof DialogPrimitive.Close>) {
          return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
        }
      references:
        - "rg 'DialogClose' -g '*.ts' -g '*.tsx': zero matches outside src/components/ui/dialog.tsx"
        - "DialogContent uses DialogPrimitive.Close directly for its built-in showCloseButton; DialogFooter uses DialogPrimitive.Close asChild"
        - "No external consumer has ever imported DialogClose"
    what: "DialogClose is exported from dialog.tsx but never imported by any consumer; the internal close-button machinery uses DialogPrimitive.Close directly."
    why: "Dead re-export of a Radix primitive adds surface area without providing a used abstraction; medium confidence because some consumers use DialogFooter's showCloseButton which internally relies on Radix Close."
    suggested_direction: "Remove DialogClose from the export block if all close-button needs are met by DialogContent's showCloseButton prop and DialogFooter's showCloseButton prop."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "components-ui-dead-code-4"
    file: src/components/ui/popover.tsx
    line: "85-88"
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune -p tsconfig.app.json"
          result: |
            src/components/ui/popover.tsx:85 - PopoverAnchor (used in module)
            src/components/ui/popover.tsx:86 - PopoverHeader (used in module)
            src/components/ui/popover.tsx:87 - PopoverTitle (used in module)
            src/components/ui/popover.tsx:88 - PopoverDescription (used in module)
      cited_code: |
        function PopoverAnchor({ ...props }) { ... }
        function PopoverHeader({ className, ...props }) { ... }
        function PopoverTitle({ className, ...props }) { ... }
        function PopoverDescription({ className, ...props }) { ... }

        export {
          Popover,
          PopoverTrigger,
          PopoverContent,
          PopoverAnchor,
          PopoverHeader,
          PopoverTitle,
          PopoverDescription,
        }
      references:
        - "rg 'PopoverAnchor|PopoverHeader|PopoverTitle|PopoverDescription' -g '*.ts' -g '*.tsx': zero matches outside src/components/ui/popover.tsx"
        - "Six popover consumers all import only { Popover, PopoverTrigger, PopoverContent }: HistoryPanel, CalendarField, DateRangeField, DatetimeField, IconField, ColorField"
        - "None of the four exported symbols are referenced internally by other functions in popover.tsx"
    what: "PopoverAnchor, PopoverHeader, PopoverTitle, and PopoverDescription are exported from popover.tsx but are not used internally or imported by any consumer."
    why: "Four dead exports in a single file represent shadcn primitives that were generated but never adopted by the codebase; they accumulate as maintenance surface without providing value."
    suggested_direction: "Remove the four unused sub-primitives from popover.tsx (both their function definitions and export entries), or keep if a planned consumer is in the pipeline."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "components-ui-dead-code-5"
    file: src/components/ui/select.tsx
    line: "182-187"
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune -p tsconfig.app.json"
          result: |
            src/components/ui/select.tsx:182 - SelectGroup (used in module)
            src/components/ui/select.tsx:184 - SelectLabel (used in module)
            src/components/ui/select.tsx:187 - SelectSeparator (used in module)
      cited_code: |
        function SelectGroup({ ...props }) { ... }
        function SelectLabel({ className, ...props }) { ... }
        function SelectSeparator({ className, ...props }) { ... }

        export {
          Select,
          SelectContent,
          SelectGroup,
          SelectItem,
          SelectLabel,
          SelectScrollDownButton,
          SelectScrollUpButton,
          SelectSeparator,
          SelectTrigger,
          SelectValue,
        }
      references:
        - "rg 'SelectGroup|SelectLabel|SelectSeparator' -g '*.ts' -g '*.tsx': zero matches outside src/components/ui/select.tsx"
        - "Seven select consumers (ScopeHandleSelect, PathPickerDropdown, BlockPaddingField, ShortcodeField, LinkField, MenuField, SelectField) all import the same five symbols: Select, SelectContent, SelectItem, SelectTrigger, SelectValue"
        - "SelectGroup, SelectLabel, SelectSeparator are not referenced in any other function within select.tsx"
        - "Note: SelectScrollDownButton and SelectScrollUpButton are used internally by SelectContent (lines 74, 84) and are excluded from this finding"
    what: "SelectGroup, SelectLabel, and SelectSeparator are exported from select.tsx but are neither used internally nor imported by any of the seven select consumers in the codebase."
    why: "Three dead sub-primitive exports from a heavily-used component indicate the select API surface is larger than required; none of the project's select usages need grouped options, labeled groups, or separators."
    suggested_direction: "Remove SelectGroup, SelectLabel, and SelectSeparator from select.tsx (definitions and export entries) to narrow the API surface to what the project actually uses."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Out-of-Scope Observations

- **ts-prune invocation quirk**: `npx ts-prune --project tsconfig.json` exits 0 with no
  output because the root `tsconfig.json` has `"files": []` and uses project references.
  The catalogue entry's prescribed command (`npx ts-prune --project tsconfig.json`) will
  silently miss all source files on this project. The correct invocation is
  `npx ts-prune -p tsconfig.app.json`. This is a catalogue entry gap — the command
  should specify `tsconfig.app.json` for Vite + project-references setups.

- **Whole-module orphans**: All 23 non-test `.tsx` files in `src/components/ui/` have at
  least one external importer. No whole-module dead files exist in this area.

- **Type exports not flagged**: `ComboboxSelectProps`, `MultiSelectOption`,
  `MultiSelectProps`, `SearchComboboxProps`, `TimePickerProps` are exported via
  `export type { ... }` and have no current external consumers. They were excluded
  because flagging all unexported props interfaces in shadcn primitives would produce
  low-signal findings; this judgment is recorded here for the verifier to override if
  the project policy differs.
