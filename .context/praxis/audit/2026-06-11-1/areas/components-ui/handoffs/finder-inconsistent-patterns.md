# Finder Handoff: inconsistent-patterns — components-ui

area: components-ui
category: inconsistent-patterns
audit: 2026-06-11-1
area_path: src/components/ui/

## Pre-filter Output

### Error-handling sites (try/catch)
```
rg -n 'try \{' src/components/ui/
```
Result: no output — zero try/catch sites in area.

### Async-flow sites (.then())
```
rg -n '\.then\(' src/components/ui/
```
Result: no output — zero .then() sites in area.

### Async-flow sites (await)
```
rg -n 'await ' src/components/ui/
```
Result: matches in search-combobox.test.tsx and sonner.test.tsx only — all test files; excluded per "Do NOT flag" rule.

### Naming-convention sites
```
rg -n '^export (function|const) (get|fetch|load)[A-Z]' src/components/ui/
```
Result: no output — zero retrieval-function exports with `get`/`fetch`/`load` prefix in area.

The three primary pre-filter commands (try/catch, .then(), naming convention) returned zero candidates for source files. Supplementary judgment-pass scans were applied to the full 23-file candidate set to surface the shadcn-generation-divergence signal described in the dispatch context.

## Supplementary Scan Results

### Export style scan
```
rg -n '^export \{' src/components/ui/ (glob *.tsx)
rg -n '^export (function|const)' src/components/ui/ (glob *.tsx)
```
- 22 source files use deferred `export { ... }` block at end of file.
- 1 source file (`sonner.tsx`) uses inline `export function Toaster(...)` at declaration site.

### React import scan
```
rg -n 'import \* as React' src/components/ui/ (glob *.tsx)
```
- 21 source files include `import * as React from "react"`.
- 2 source files (`skeleton.tsx`, `sonner.tsx`) omit this import while using `React.ComponentProps<...>` in their code, relying on the global JSX transform.

### Quote style scan
```
rg -n "^import .* from '" src/components/ui/ (glob *.tsx, non-test)
```
- All source files use double-quote string literals in import statements.
- `sonner.tsx` alone uses single-quote string literals throughout.

## Findings

```yaml
findings:

  - finding_id: "components-ui-inconsistent-patterns-1"
    file: src/components/ui/sonner.tsx
    line: 1-16
    category: inconsistent-patterns
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n '^export (function|const)' src/components/ui/ --glob '*.tsx'"
          result: "src/components/ui/sonner.tsx:6:export function Toaster({ className, ...props }: ToasterProps)"
        - tool: rg
          command: "rg -n '^export \\{' src/components/ui/ --glob '*.tsx'"
          result: "22 files use deferred export { } block (accordion.tsx, button.tsx, calendar.tsx, checkbox.tsx, combobox-select.tsx, dialog.tsx, input.tsx, label.tsx, multi-select.tsx, popover.tsx, radio-group.tsx, search-combobox.tsx, select.tsx, skeleton.tsx, slider.tsx, switch.tsx, tabs.tsx, textarea.tsx, time-picker.tsx, toggle-group.tsx, toggle.tsx, tooltip.tsx)"
      cited_code: |
        # sonner.tsx (inline export function — divergent)
        export function Toaster({ className, ...props }: ToasterProps) {

        # accordion.tsx (representative of 22-file consensus pattern)
        function Accordion({ ...props }: ...) { ... }
        export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
      references: []
    what: "sonner.tsx uses inline `export function` declaration while all 22 other source files in src/components/ui/ use a deferred `export { ... }` block."
    why: "Convention divergence across equivalent-context files (all are shadcn UI primitives) means a contributor adding a new primitive cannot infer the canonical export pattern from the existing set."
    suggested_direction: "Align sonner.tsx export style with the deferred-export-block pattern used by all sibling primitives."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "components-ui-inconsistent-patterns-2"
    file: src/components/ui/sonner.tsx
    line: 1-2
    category: inconsistent-patterns
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n \"^import .* from '\" src/components/ui/ --glob '*.tsx'"
          result: |
            src/components/ui/sonner.tsx:1:import { Toaster as SonnerToaster } from 'sonner'
            src/components/ui/sonner.tsx:2:import { cn } from '@/lib/utils'
      cited_code: |
        # sonner.tsx (single-quote imports — divergent)
        import { Toaster as SonnerToaster } from 'sonner'
        import { cn } from '@/lib/utils'

        # accordion.tsx (representative double-quote consensus)
        import * as React from "react"
        import { ChevronDownIcon } from "lucide-react"
        import { cn } from "@/lib/utils"
      references: []
    what: "sonner.tsx uses single-quote string delimiters in all import statements while every other source file in src/components/ui/ uses double-quote string delimiters."
    why: "Import quote style is a low-signal but visible convention; the isolated divergence in one file is a marker of a generation cycle or authoring context different from the rest of the primitives."
    suggested_direction: "Normalise sonner.tsx import quotes to double-quote style to match all sibling primitives."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "components-ui-inconsistent-patterns-3"
    file: src/components/ui/skeleton.tsx
    line: 1-3
    category: inconsistent-patterns
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -l 'import \\* as React' src/components/ui/ --glob '*.tsx'"
          result: |
            21 source files include the import (accordion.tsx, button.tsx, calendar.tsx,
            checkbox.tsx, combobox-select.tsx, dialog.tsx, input.tsx, label.tsx,
            multi-select.tsx, popover.tsx, radio-group.tsx, search-combobox.tsx,
            select.tsx, slider.tsx, switch.tsx, tabs.tsx, textarea.tsx,
            time-picker.tsx, toggle-group.tsx, toggle.tsx, tooltip.tsx)
      cited_code: |
        # skeleton.tsx (no React import — divergent; uses React.ComponentProps at line 3)
        import { cn } from "@/lib/utils"

        function Skeleton({ className, ...props }: React.ComponentProps<"div">) {

        # accordion.tsx (representative — imports React namespace and uses it)
        import * as React from "react"
        function Accordion({ ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
      references:
        - "src/components/ui/sonner.tsx:4 — also omits React import and uses React.ComponentProps<typeof SonnerToaster>"
    what: "skeleton.tsx (and sonner.tsx) omit `import * as React from \"react\"` while using `React.ComponentProps<...>` in their component signatures, diverging from the 21-file consensus that includes the explicit namespace import."
    why: "The omission works under the JSX transform but is inconsistent with the rest of the file set; a contributor scanning the layer cannot tell whether the React namespace import is required, making the pattern ambiguous for future shadcn generations or manual additions."
    suggested_direction: "Add `import * as React from \"react\"` to skeleton.tsx and sonner.tsx to match the import pattern used by all sibling primitives."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Out-of-Scope Observations

- The three primary pre-filter commands (try/catch, .then(), naming convention) returned zero candidates. The findings above were surfaced by supplementary judgment-pass scans consistent with the "convention divergence between shadcn generation cycles" signal described in the dispatch context. These are inter-file divergence findings — not intra-file.
- `combobox-select.tsx`, `multi-select.tsx`, `search-combobox.tsx`, and `time-picker.tsx` also lack `data-slot=` attributes (present on 18 shadcn-generated files), indicating they were project-authored or generated from a different source. They do not diverge on import-style or export-style in ways that constitute inconsistent-patterns findings beyond what is already captured above.
