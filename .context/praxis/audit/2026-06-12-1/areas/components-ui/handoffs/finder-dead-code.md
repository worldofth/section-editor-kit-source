# Finder: Dead Code — components-ui
## Audit: 2026-06-12-1 | Area: src/components/ui/ | Category: dead-code

**Author:** finder agent (audit-finder dispatch)
**Working tree at start:** clean (git status shows no staged or unstaged changes outside deliverable)
**Target path:** `src/components/ui/`
**Category:** dead-code
**LSP server:** available and used as primary evidence mechanism

---

## Summary

Pre-filter (rg export enumeration + workspace text-count + LSP `findReferences`) returned 14 confirmed dead-export candidates. `tsc --noUnusedLocals --noUnusedParameters` returned zero results for this area. No unused locals or parameters were flagged by the compiler.

| Severity | Count |
|----------|-------|
| medium   | 7     |
| low      | 7     |
| **total**| **14**|

`tsc` Command 2 result: no output — zero unused locals or parameters in `src/components/ui/`.

---

## Pre-filter Raw Output

### Command 1a — exported symbol enumeration

```
rg -n --type ts '^export ' src/components/ui/
```

Full export statement list extracted from area (multi-line export blocks resolved via Read):

**dialog.tsx:** DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger  
**popover.tsx:** Popover, PopoverAnchor, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger  
**select.tsx:** Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue  
**accordion.tsx:** Accordion, AccordionContent, AccordionItem, AccordionTrigger  
**button.tsx:** Button, buttonVariants  
**calendar.tsx:** Calendar, CalendarDayButton  
**checkbox.tsx:** Checkbox  
**combobox-select.tsx:** ComboboxSelect, ComboboxSelectProps  
**input.tsx:** Input  
**label.tsx:** Label  
**multi-select.tsx:** MultiSelect, MultiSelectOption, MultiSelectProps  
**radio-group.tsx:** RadioGroup, RadioGroupItem  
**search-combobox.tsx:** SearchCombobox, SearchComboboxProps  
**skeleton.tsx:** Skeleton  
**slider.tsx:** Slider  
**sonner.tsx:** Toaster  
**switch.tsx:** Switch  
**tabs.tsx:** Tabs, TabsContent, TabsList, TabsTrigger  
**textarea.tsx:** Textarea  
**time-picker.tsx:** TimePicker, TimePickerProps  
**toggle-group.tsx:** ToggleGroup, ToggleGroupItem  
**toggle.tsx:** Toggle, toggleVariants  
**tooltip.tsx:** Tooltip, TooltipContent, TooltipProvider, TooltipTrigger  

### Command 1b — workspace text-count narrow (src/ only, count ≤ 2)

Dead-export candidates (count ≤ 2 in `src/`):

```
2 DialogClose
2 DialogTrigger
2 PopoverAnchor
2 PopoverDescription
2 PopoverHeader
2 PopoverTitle
2 SearchComboboxProps
2 SelectGroup
2 SelectLabel
2 SelectSeparator
2 TimePickerProps
```

Count=3 candidates investigated for internal-only references:

```
3 CalendarDayButton
3 ComboboxSelectProps
3 MultiSelectOption
3 MultiSelectProps
3 SelectScrollDownButton
3 SelectScrollUpButton
```

### Command 2 — tsc --noUnusedLocals --noUnusedParameters

```
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json
```

Result: no output — zero unused locals or parameters across the project (no findings from this command for this area).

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
          result: "2 references across 1 file — declaration (line 48) + export statement (line 86); no external callers"
        - tool: rg
          command: "rg -rn 'PopoverHeader' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/popover.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 58) + export statement (line 87); no external callers"
        - tool: rg
          command: "rg -rn 'PopoverTitle' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/popover.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 68) + export statement (line 88); no external callers"
        - tool: rg
          command: "rg -rn 'PopoverDescription' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/popover.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 6) + usage as type annotation at line 38; no external callers"
        - tool: rg
          command: "rg -rn 'SearchComboboxProps' /data/projects/wp-component-editor/src/ --type ts | rg -v 'src/components/ui/search-combobox.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 5) + usage as type annotation at line 43; no external callers"
        - tool: rg
          command: "rg -rn 'TimePickerProps' /data/projects/wp-component-editor/src/ --type ts | rg -v 'src/components/ui/time-picker.tsx'"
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
    verifier_status:
    verifier_notes:

  - finding_id: "components-ui-dead-code-6"
    file: src/components/ui/multi-select.tsx
    line: 216
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/components/ui/multi-select.tsx:10:13 (MultiSelectOption)"
          result: "3 references across 1 file — declaration (line 10), usage within MultiSelectProps (line 16), and export statement (line 216); no external callers"
        - tool: lsp
          command: "findReferences src/components/ui/multi-select.tsx:15:11 (MultiSelectProps)"
          result: "3 references across 1 file — declaration (line 15), usage within MultiSelect props annotation, and export statement (line 216); no external callers"
        - tool: rg
          command: "rg -rn 'MultiSelectOption|MultiSelectProps' /data/projects/wp-component-editor/src/ --type ts | rg -v 'src/components/ui/multi-select.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "3 references across 1 file — declaration (line 5), usage as type annotation at line 39, and export statement (line 151); no external callers"
        - tool: rg
          command: "rg -rn 'ComboboxSelectProps' /data/projects/wp-component-editor/src/ --type ts | rg -v 'src/components/ui/combobox-select.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 29) + export statement (line 150); no external callers"
        - tool: rg
          command: "rg -rn 'DialogClose' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/dialog.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 15) + export statement (line 158); no external callers"
        - tool: rg
          command: "rg -rn 'DialogTrigger' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/dialog.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 42) + export statement (line 85); no external callers"
        - tool: rg
          command: "rg -rn 'PopoverAnchor' /data/projects/wp-component-editor/ -g '*.tsx' -g '*.ts' | rg -v 'src/components/ui/popover.tsx'"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 14) + export statement (line 182); no external callers"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 90) + export statement (line 184); no external callers"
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
    verifier_status:
    verifier_notes:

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
          result: "2 references across 1 file — declaration (line 130) + export statement (line 187); no external callers"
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
              ...
      references: []
    what: "SelectSeparator is exported but never imported in the codebase"
    why: "Standard shadcn Select sub-component for visual separation between option groups; no caller uses separators in this project"
    suggested_direction: "Remove together with SelectGroup and SelectLabel if grouped select UI patterns are not planned"
    tags: [fix]
    verifier_status:
    verifier_notes:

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
          result: "3 references across 1 file — internal usage as DayButton slot at line 163, declaration at line 180, and export statement at line 218; no external callers"
        - tool: rg
          command: "rg -rn 'CalendarDayButton' /data/projects/wp-component-editor/src/ --type ts | rg -v 'src/components/ui/calendar.tsx'"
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
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

- **Duplicate shadcn sub-component group exports**: The three Select sub-components (SelectGroup, SelectLabel, SelectSeparator) are dead exports that travel together — any fix should handle all three atomically. Same pattern applies to the Dialog group (DialogClose, DialogTrigger) and the Popover local-addition group (PopoverHeader, PopoverTitle, PopoverDescription). The downstream fix phase should batch these by family.

- **`SelectScrollDownButton` and `SelectScrollUpButton`** (not flagged): These two symbols had text-count=3 (declaration + internal JSX usage within SelectContent + export statement). LSP `findReferences` confirmed they are used at lines 74 and 84 inside `SelectContent` respectively. Their exports are technically dead externally, but they are assembled internally by SelectContent — removing the export of an internally-assembled component is lower priority than removing entirely unreferenced symbols. Not flagged per the shadcn-derived origin weighting in the dispatch notes.

- **`DialogOverlay` and `DialogPortal`** (not flagged): Text-count=4, LSP would likely show internal references within dialog.tsx's `DialogContent` composition. Not pre-filtered as dead candidates. Out of scope for this pass.

---

## Git status confirmation

Only the deliverable file and process-reflection file at `src/components/ui/handoffs/` are written. No source files were modified or staged. Working tree is clean outside the two deliverable files.
