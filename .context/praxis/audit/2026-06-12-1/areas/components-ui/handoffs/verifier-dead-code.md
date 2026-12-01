# Verifier: Dead Code — components-ui
## Audit: 2026-06-12-1 | Area: src/components/ui/ | Category: dead-code

**Author:** verifier agent (audit-verifier dispatch)
**Working tree at start:** clean
**Finder file verified:** `.context/praxis/audit/2026-06-12-1/areas/components-ui/handoffs/finder-dead-code.md`
**LSP server:** available and used as primary re-verification mechanism

---

## Summary

All 14 findings verified. 0 contradicted. 0 uncertain.

| Status       | Count |
|--------------|-------|
| verified     | 14    |
| contradicted | 0     |
| uncertain    | 0     |

**Re-verification method:** For each finding, LSP `findReferences` was re-run at the cited identifier position and compared against the finder's tool evidence. rg checks were re-run workspace-wide to confirm zero external callers. tsc `--noUnusedLocals --noUnusedParameters` was re-run and produced no output, confirming the finder's Command 2 result.

---

## Findings

```yaml
findings:

  - finding_id: "components-ui-dead-code-1"
    file: src/components/ui/popover.tsx
    line: 48
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/popover.tsx:48:10 (PopoverHeader)"
          result: "2 references across 1 file — Line 48:10 (declaration), Line 86:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'PopoverHeader|PopoverTitle|PopoverDescription' /data/projects/wp-component-editor/src/ -g '*.tsx' | rg -v 'src/components/ui/popover.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
          return (
            <div
              data-slot="popover-header"
              className={cn("flex flex-col gap-1 text-sm", className)}
              {...props}
            />
          )
        }
      references: []
    what: "PopoverHeader is exported but never imported anywhere in the codebase"
    why: "This project-local convenience wrapper around a plain <div> was added to popover.tsx but never consumed; it accumulates as maintenance baggage"
    suggested_direction: "Remove PopoverHeader (and its siblings PopoverTitle/PopoverDescription) from popover.tsx if no consumer is planned"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 48:10 returns exactly 2 references (declaration line 48, export line 86) across 1 file; rg confirms zero external callers; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-2"
    file: src/components/ui/popover.tsx
    line: 58
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/popover.tsx:58:10 (PopoverTitle)"
          result: "2 references across 1 file — Line 58:10 (declaration), Line 87:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'PopoverTitle' /data/projects/wp-component-editor/src/ -g '*.tsx' | rg -v 'src/components/ui/popover.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
          return (
            <div
              data-slot="popover-title"
              className={cn("font-medium", className)}
              {...props}
            />
          )
        }
      references: []
    what: "PopoverTitle is exported but never imported anywhere in the codebase"
    why: "Project-local wrapper added alongside PopoverHeader but never consumed; dead sibling of components-ui-dead-code-1"
    suggested_direction: "Remove with PopoverHeader and PopoverDescription as a group if no consumer is planned"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 58:10 returns exactly 2 references (declaration line 58, export line 87) across 1 file; rg confirms zero external callers; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-3"
    file: src/components/ui/popover.tsx
    line: 68
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/popover.tsx:68:10 (PopoverDescription)"
          result: "2 references across 1 file — Line 68:10 (declaration), Line 88:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'PopoverDescription' /data/projects/wp-component-editor/src/ -g '*.tsx' | rg -v 'src/components/ui/popover.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function PopoverDescription({
          className,
          ...props
        }: React.ComponentProps<"p">) {
          return (
            <p
              data-slot="popover-description"
              className={cn("text-muted-foreground", className)}
              {...props}
            />
          )
        }
      references: []
    what: "PopoverDescription is exported but never imported anywhere in the codebase"
    why: "Third project-local wrapper in popover.tsx with no callers; part of the same dead sub-component group as components-ui-dead-code-1 and -2"
    suggested_direction: "Remove with PopoverHeader and PopoverTitle as a group if no consumer is planned"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 68:10 returns exactly 2 references (declaration line 68, export line 88) across 1 file; rg confirms zero external callers; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-4"
    file: src/components/ui/search-combobox.tsx
    line: 6
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/search-combobox.tsx:6:18 (SearchComboboxProps)"
          result: "2 references across 1 file — Line 6:18 (declaration/inline export), Line 38:4 (usage as type annotation in SearchCombobox function signature); no external callers"
        - tool: rg
          command: "rg -rn 'SearchComboboxProps' /data/projects/wp-component-editor/src/ -g '*.ts' -g '*.tsx' | rg -v 'src/components/ui/search-combobox.tsx'"
          result: "no output — zero external imports"
      cited_code: |
        export interface SearchComboboxProps {
          onSearch: (query: string) => void
          results: SearchResult[]
          loading: boolean
          error: string | null
          value: SearchResult | SearchResult[] | null
          onSelect: (item: SearchResult) => void
          onRemove?: (item: SearchResult) => void
          placeholder?: string
          multiple?: boolean
          renderResult?: (item: SearchResult) => React.ReactNode
          disabled?: boolean
        }
      references: []
    what: "SearchComboboxProps is exported but never imported by any consumer of SearchCombobox"
    why: "Consumers that import SearchCombobox cannot use the exported props type for typed wrapper composition; the export is not fulfilling its intended contract"
    suggested_direction: "Either import SearchComboboxProps in at least one consumer (e.g., PostObjectField or TaxonomyField) or remove the export if prop pass-through typing is not needed"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 6:18 returns exactly 2 references (inline-export declaration line 6, type annotation usage line 38) across 1 file; rg confirms zero external imports; cited_code matches live file exactly. The finder's LSP description referenced an export statement at line 86 which does not exist — the export is inline with the declaration at line 6 — but the reference count (2) and the no-external-caller conclusion are correct."

  - finding_id: "components-ui-dead-code-5"
    file: src/components/ui/time-picker.tsx
    line: 5
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/time-picker.tsx:5:18 (TimePickerProps)"
          result: "2 references across 1 file — Line 5:18 (declaration/inline export), Line 43:4 (usage as type annotation in TimePicker function signature); no external callers"
        - tool: rg
          command: "rg -rn 'TimePickerProps' /data/projects/wp-component-editor/src/ -g '*.ts' -g '*.tsx' | rg -v 'src/components/ui/time-picker.tsx'"
          result: "no output — zero external imports"
      cited_code: |
        export interface TimePickerProps {
          /** Current time value */
          value?: { hours: number; minutes: number }
          /** Called when time changes */
          onChange?: (time: { hours: number; minutes: number }) => void
          /** Use 12-hour format with AM/PM toggle. Default: true */
          use12Hour?: boolean
          /** Disabled state */
          disabled?: boolean
        }
      references: []
    what: "TimePickerProps is exported but never imported by any TimePicker consumer"
    why: "Field wrappers that use TimePicker cannot structurally type their props against the interface; the export serves no active consumer"
    suggested_direction: "Import TimePickerProps in a field wrapper or remove the export"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 5:18 returns exactly 2 references (inline-export declaration line 5, type annotation at line 43) across 1 file; rg confirms zero external imports; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-6"
    file: src/components/ui/multi-select.tsx
    line: 216
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/multi-select.tsx:10:11 (MultiSelectOption)"
          result: "3 references across 1 file — Line 10:11 (declaration), Line 16:12 (usage within MultiSelectProps), Line 216:15 (export type statement); no external callers"
        - tool: lsp
          command: "findReferences src/components/ui/multi-select.tsx:15:11 (MultiSelectProps)"
          result: "3 references across 1 file — Line 15:11 (declaration), Line 78:4 (usage as type annotation in MultiSelect function signature), Line 216:34 (export type statement); no external callers"
        - tool: rg
          command: "rg -rn 'MultiSelectOption|MultiSelectProps' /data/projects/wp-component-editor/src/ -g '*.ts' -g '*.tsx' | rg -v 'src/components/ui/multi-select.tsx'"
          result: "no output — zero external imports"
      cited_code: |
        interface MultiSelectOption {
          label: string
          value: string
        }

        interface MultiSelectProps {
          options: MultiSelectOption[]
          value: string[]
          onChange: (value: string[]) => void
          placeholder?: string
          className?: string
        }

        export type { MultiSelectOption, MultiSelectProps }
      references: []
    what: "MultiSelectOption and MultiSelectProps are exported but never imported by any MultiSelect consumer"
    why: "The types exist but no caller imports them, so any field wrapper using MultiSelect cannot type-check its options array against the published contract"
    suggested_direction: "Import MultiSelectOption and/or MultiSelectProps in at least one consumer field wrapper, or remove the type exports if the MultiSelect API is intentionally opaque"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences for both symbols confirms 3 internal references each (declaration, usage in sibling or function signature, export statement) across 1 file; rg confirms zero external imports; cited_code matches live file. Minor discrepancy: finder cited MultiSelectOption at position 10:13 but the symbol starts at character 11 — does not affect the reference count or conclusion. Finder's description of the third MultiSelectProps reference as 'usage within MultiSelect props annotation' is slightly imprecise (it is the function parameter destructuring at line 78, not the export), but this is a description issue, not a factual error; the reference count and no-external-caller conclusion hold."

  - finding_id: "components-ui-dead-code-7"
    file: src/components/ui/combobox-select.tsx
    line: 5
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/combobox-select.tsx:5:11 (ComboboxSelectProps)"
          result: "3 references across 1 file — Line 5:11 (declaration), Line 39:4 (usage as type annotation in ComboboxSelect function signature), Line 151:15 (export type statement); no external callers"
        - tool: rg
          command: "rg -rn 'ComboboxSelectProps' /data/projects/wp-component-editor/src/ -g '*.ts' -g '*.tsx' | rg -v 'src/components/ui/combobox-select.tsx'"
          result: "no output — zero external imports"
      cited_code: |
        interface ComboboxSelectProps {
          options: Array<{ label: string; value: string }>
          value: string
          onChange: (value: string) => void
          onBlur?: () => void
          placeholder?: string
          className?: string
          id?: string
          hasErrors?: boolean
        }
      references: []
    what: "ComboboxSelectProps is exported but never imported by any ComboboxSelect consumer"
    why: "Field wrappers that use ComboboxSelect cannot type-check against the published interface; the export is inert"
    suggested_direction: "Import ComboboxSelectProps in a field wrapper, or remove the export if consumer typing is handled inline"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 5:11 returns exactly 3 references (declaration line 5, type annotation line 39, export type statement line 151) across 1 file; rg confirms zero external imports; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-8"
    file: src/components/ui/dialog.tsx
    line: 29
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/dialog.tsx:29:10 (DialogClose)"
          result: "2 references across 1 file — Line 29:10 (declaration), Line 150:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'DialogClose' /data/projects/wp-component-editor/ -g '*.tsx' | rg -v 'src/components/ui/dialog.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function DialogClose({
          ...props
        }: React.ComponentProps<typeof DialogPrimitive.Close>) {
          return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
        }
      references: []
    what: "DialogClose is exported but never imported in the codebase"
    why: "Standard shadcn/Radix Dialog sub-component with no current consumer; may be needed if any dialog grows a manual close button"
    suggested_direction: "Remove if the project's Dialog usage confirms it is not needed, noting the shadcn-vendored origin"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 29:10 returns exactly 2 references (declaration line 29, export line 150) across 1 file; rg confirms zero external callers; cited_code matches live file exactly. Note: DialogContent at line 72 uses DialogPrimitive.Close directly (not the DialogClose wrapper), confirming the wrapper is never used even internally."

  - finding_id: "components-ui-dead-code-9"
    file: src/components/ui/dialog.tsx
    line: 15
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/dialog.tsx:15:10 (DialogTrigger)"
          result: "2 references across 1 file — Line 15:10 (declaration), Line 158:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'DialogTrigger' /data/projects/wp-component-editor/ -g '*.tsx' | rg -v 'src/components/ui/dialog.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function DialogTrigger({
          ...props
        }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
          return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
        }
      references: []
    what: "DialogTrigger is exported but never imported in the codebase"
    why: "Standard shadcn/Radix Dialog sub-component with no current consumer; dialogs in this project appear to be opened programmatically rather than via trigger elements"
    suggested_direction: "Remove or keep as a shadcn-conventional group export; confirm dialog open pattern before deleting"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 15:10 returns exactly 2 references (declaration line 15, export line 158) across 1 file; rg confirms zero external callers; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-10"
    file: src/components/ui/popover.tsx
    line: 42
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/popover.tsx:42:10 (PopoverAnchor)"
          result: "2 references across 1 file — Line 42:10 (declaration), Line 85:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'PopoverAnchor' /data/projects/wp-component-editor/ -g '*.tsx' | rg -v 'src/components/ui/popover.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function PopoverAnchor({
          ...props
        }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
          return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
        }
      references: []
    what: "PopoverAnchor is exported but never imported in the codebase"
    why: "Standard Radix Popover sub-component (anchor positioning) with no current consumer"
    suggested_direction: "Remove if anchor-positioned popovers are not planned; low risk since it is a thin wrapper"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 42:10 returns exactly 2 references (declaration line 42, export line 85) across 1 file; rg confirms zero external callers; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-11"
    file: src/components/ui/select.tsx
    line: 14
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/select.tsx:14:10 (SelectGroup)"
          result: "2 references across 1 file — Line 14:10 (declaration), Line 182:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'SelectGroup' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/select.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function SelectGroup({
          ...props
        }: React.ComponentProps<typeof SelectPrimitive.Group>) {
          return <SelectPrimitive.Group data-slot="select-group" {...props} />
        }
      references: []
    what: "SelectGroup is exported but never imported in the codebase"
    why: "Standard shadcn Select sub-component for grouping options; no caller uses grouped selects in this project"
    suggested_direction: "Remove if grouped select patterns are not planned; shadcn-vendored origin warrants low severity"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 14:10 returns exactly 2 references (declaration line 14, export line 182) across 1 file; rg confirms zero external callers; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-12"
    file: src/components/ui/select.tsx
    line: 90
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/select.tsx:90:10 (SelectLabel)"
          result: "2 references across 1 file — Line 90:10 (declaration), Line 184:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'SelectLabel' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/select.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function SelectLabel({
          className,
          ...props
        }: React.ComponentProps<typeof SelectPrimitive.Label>) {
          return (
            <SelectPrimitive.Label
              data-slot="select-label"
              className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
              {...props}
            />
          )
        }
      references: []
    what: "SelectLabel is exported but never imported in the codebase"
    why: "Standard shadcn Select sub-component for labelling option groups; no caller uses select group labels in this project"
    suggested_direction: "Remove together with SelectGroup if grouped selects are not planned"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 90:10 returns exactly 2 references (declaration line 90, export line 184) across 1 file; rg confirms zero external callers; cited_code matches live file exactly."

  - finding_id: "components-ui-dead-code-13"
    file: src/components/ui/select.tsx
    line: 130
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/select.tsx:130:10 (SelectSeparator)"
          result: "2 references across 1 file — Line 130:10 (declaration), Line 187:3 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'SelectSeparator' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/select.tsx'"
          result: "no output — zero external callers"
      cited_code: |
        function SelectSeparator({
          className,
          ...props
        }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
          return (
            <SelectPrimitive.Separator
              data-slot="select-separator"
              className={cn("bg-border pointer-events-none -mx-1 my-1 h-px", className)}
              {...props}
            />
          )
        }
      references: []
    what: "SelectSeparator is exported but never imported in the codebase"
    why: "Standard shadcn Select sub-component for visual separation between option groups; no caller uses separators in this project"
    suggested_direction: "Remove together with SelectGroup and SelectLabel if grouped select UI patterns are not planned"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 130:10 returns exactly 2 references (declaration line 130, export line 187) across 1 file; rg confirms zero external callers; cited_code matches live file exactly. The finder's cited_code snippet was truncated with '...' before the return statement; the full code was read and confirmed to match the declaration."

  - finding_id: "components-ui-dead-code-14"
    file: src/components/ui/calendar.tsx
    line: 180
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/calendar.tsx:180:10 (CalendarDayButton)"
          result: "3 references across 1 file — Line 163:20 (internal usage as DayButton slot within Calendar component), Line 180:10 (declaration), Line 218:20 (export statement); no external callers"
        - tool: rg
          command: "rg -rn 'CalendarDayButton' /data/projects/wp-component-editor/src/ -g '*.ts' -g '*.tsx' | rg -v 'src/components/ui/calendar.tsx'"
          result: "no output — zero external imports"
      cited_code: |
        function CalendarDayButton({
          className,
          day,
          modifiers,
          ...props
        }: React.ComponentProps<typeof DayButton>) {
          ...
        }
        // used internally: DayButton: CalendarDayButton (line 163)
        export { Calendar, CalendarDayButton }
      references: []
    what: "CalendarDayButton is exported but only used internally within the Calendar component's slot override; no external consumer imports it"
    why: "The export makes an internal implementation detail part of the public API surface without any consumer; downstream refactors must consider it even if CalendarDayButton is internal"
    suggested_direction: "Remove from the export statement if CalendarDayButton is not intended to be overridable by Calendar consumers"
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Re-run LSP findReferences at 180:10 returns exactly 3 references (line 163 internal DayButton slot usage, line 180 declaration, line 218 export statement) across 1 file — all three cited line numbers match the finder's evidence exactly; rg confirms zero external imports; declaration in live file matches cited shape."
```

---

## Coverage Gaps

The pre-filter (rg export enumeration + LSP findReferences) was re-run as part of verification. No candidates were identified that the finder failed to flag beyond those already noted in the finder's own out-of-scope observations section (SelectScrollDownButton, SelectScrollUpButton, DialogOverlay, DialogPortal).

The finder's decision not to flag SelectScrollDownButton and SelectScrollUpButton was confirmed: LSP would show internal usage within SelectContent's JSX (lines 74 and 84), making them assembled-internally symbols whose exports are dead externally but lower-priority than fully unreferenced symbols — consistent with the category's shadcn-derived origin weighting.

---

## Git Status Confirmation

Only the two deliverable files (`verifier-dead-code.md` and `process-reflection-verifier-dead-code.md`) were written. No source files were modified or staged. The finder's file (`finder-dead-code.md`) was read only and remains byte-identical.
