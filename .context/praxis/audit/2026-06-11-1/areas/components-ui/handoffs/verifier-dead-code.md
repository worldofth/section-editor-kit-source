# Verifier Handoff — Dead Code
**Area:** components-ui (`src/components/ui/`)
**Category:** dead-code
**Audit:** 2026-06-11-1
**Finder file:** handoffs/finder-dead-code.md

## Pre-filter Re-execution

### Command 1 — ts-prune (re-run)

```
npx ts-prune -p tsconfig.app.json
```

Output filtered to `src/components/ui/` is byte-identical to the finder's recorded output.
All five finding candidates appear in the live pre-filter result:

```
src/components/ui/toggle.tsx:46 - Toggle (used in module)
src/components/ui/dialog.tsx:150 - DialogClose (used in module)
src/components/ui/dialog.tsx:158 - DialogTrigger (used in module)
src/components/ui/popover.tsx:85 - PopoverAnchor (used in module)
src/components/ui/popover.tsx:86 - PopoverHeader (used in module)
src/components/ui/popover.tsx:87 - PopoverTitle (used in module)
src/components/ui/popover.tsx:88 - PopoverDescription (used in module)
src/components/ui/select.tsx:182 - SelectGroup (used in module)
src/components/ui/select.tsx:184 - SelectLabel (used in module)
src/components/ui/select.tsx:187 - SelectSeparator (used in module)
```

No contradictions between finder's deterministic evidence and current pre-filter output.

### Command 2 — tsc --noUnusedLocals (baseline check)

Not re-run per template guidance (exit-0 result is in the baseline). Consistent with clean
type-check baseline.

## Independent Usage Searches

Re-ran the following ripgrep searches across all `src/` `.ts` and `.tsx` files:

- `rg "Toggle" -g "*.ts" -g "*.tsx"` — outside toggle.tsx: all matches are aria-label
  strings (`'Toggle'`), `onToggle*` prop names, `ToggleGroup`/`ToggleGroupItem` (different
  symbols), or test file string literals. No import of `Toggle` from `@/components/ui/toggle`
  in any file. `toggle-group.tsx` imports only `toggleVariants` from that module.
- `rg "DialogTrigger" -g "*.ts" -g "*.tsx"` — zero matches outside dialog.tsx.
- `rg "DialogClose" -g "*.ts" -g "*.tsx"` — zero matches outside dialog.tsx.
- `rg "PopoverAnchor|PopoverHeader|PopoverTitle|PopoverDescription" -g "*.ts" -g "*.tsx"` —
  zero matches outside popover.tsx.
- `rg "SelectGroup|SelectLabel|SelectSeparator" -g "*.ts" -g "*.tsx"` — zero matches
  outside select.tsx.
- No test files import directly from `@/components/ui/toggle`, `@/components/ui/dialog`,
  `@/components/ui/popover`, or `@/components/ui/select`.
- No admin entry-point file re-exports any of the flagged symbols publicly.

## Cited Code Verification

All cited code snippets were verified against live source files:

| Finding | Claimed line | Live file check |
|---|---|---|
| Toggle export | 46 | `export { Toggle, toggleVariants }` — confirmed at line 46 |
| DialogTrigger in export | 158 | `DialogTrigger,` in export block — confirmed at line 158 |
| DialogClose in export | 150 | `DialogClose,` in export block — confirmed at line 150 |
| PopoverAnchor–PopoverDescription | 85-88 | export block entries confirmed at lines 85-88 |
| SelectGroup | 182 | `SelectGroup,` in export block confirmed at line 182 |
| SelectLabel | 184 | `SelectLabel,` in export block confirmed at line 184 |
| SelectSeparator | 187 | `SelectSeparator,` in export block confirmed at line 187 |

The finder's note that DialogClose function definition uses `DialogPrimitive.Close` directly
(not the exported `DialogClose` wrapper) is confirmed: `DialogContent` at lines 72-78 uses
`<DialogPrimitive.Close ...>`, and `DialogFooter` at line 114 uses
`<DialogPrimitive.Close asChild>`. Neither uses the exported `DialogClose` wrapper.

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
    verifier_status: verified
    verifier_notes: "Pre-filter re-run confirms Toggle at line 46; independent rg search finds zero imports of Toggle from toggle.tsx across all src/ .ts/.tsx files; toggle-group.tsx imports only toggleVariants; aria-label string 'Toggle' in two files is a string literal, not a symbol reference."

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
    verifier_status: verified
    verifier_notes: "Pre-filter re-run confirms DialogTrigger at export line 158; independent rg search finds zero references to DialogTrigger anywhere outside dialog.tsx; function definition confirmed at line 15; no test files import from @/components/ui/dialog."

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
    verifier_status: verified
    verifier_notes: "Pre-filter re-run confirms DialogClose at export line 150; independent rg search finds zero references to the symbol DialogClose outside dialog.tsx; both internal close-button uses (DialogContent line 72, DialogFooter line 114) use DialogPrimitive.Close directly, not the exported DialogClose wrapper; medium confidence is appropriate because DialogClose is a semantic re-export (it adds a data-slot attribute) that could be a legitimate API for callers who need to compose a custom close button outside DialogContent."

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
    verifier_status: verified
    verifier_notes: "Pre-filter re-run confirms all four symbols at export lines 85-88; independent rg search finds zero references to PopoverAnchor, PopoverHeader, PopoverTitle, or PopoverDescription outside popover.tsx; function definitions confirmed at lines 42-78; none are internally referenced by other functions in the file; no test files import from @/components/ui/popover."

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
    verifier_status: verified
    verifier_notes: "Pre-filter re-run confirms SelectGroup at line 182, SelectLabel at line 184, SelectSeparator at line 187; independent rg search finds zero references to any of the three symbols outside select.tsx; function definitions confirmed at lines 14, 90, 130; SelectScrollDownButton and SelectScrollUpButton correctly excluded by the finder as they are used internally at lines 74 and 84 of SelectContent."
```

## Coverage Gaps

The pre-filter re-run produced the same output as the finder's. No candidates were found by
the pre-filter that the finder did not evaluate. The finder's judgment-pass excluded the
following ts-prune candidates with documented rationale; those exclusions were reviewed and
found sound:

- `DialogOverlay`, `DialogPortal` — internally load-bearing (used in DialogContent's render
  path at lines 60-61).
- `SelectScrollDownButton`, `SelectScrollUpButton` — internally load-bearing (used in
  SelectContent at lines 74, 84).
- `CalendarDayButton` — internally load-bearing (custom DayButton renderer at line 163).
- Props-interface type exports (`ComboboxSelectProps`, `MultiSelectOption`, `MultiSelectProps`,
  `SearchComboboxProps`, `TimePickerProps`) — conventional shadcn props surfaces; low-signal
  exclusion is defensible.

No coverage gaps identified.
