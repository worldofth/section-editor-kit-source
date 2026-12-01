# Verifier Handoff: inconsistent-patterns — components-ui

area: components-ui
category: inconsistent-patterns
audit: 2026-06-11-1
area_path: src/components/ui/
verifier_agent: verifier-inconsistent-patterns
finder_file: finder-inconsistent-patterns.md

## Verification Method

The category's three primary deterministic pre-filter commands (try/catch, .then(), await, naming-convention) were re-run scoped to `src/components/ui/`. Results matched the finder's reported output exactly: all three primary commands returned zero source-file candidates; `await` hits were confined to test files only. The supplementary judgment-pass scans (export style, React import, quote style) were re-run independently and their counts confirmed. Cited source files (`sonner.tsx`, `skeleton.tsx`, `accordion.tsx`) were read in full to verify cited_code accuracy.

## Pre-filter Verification Summary

| Command | Finder claim | Verifier result | Match |
|---|---|---|---|
| `rg -n 'try \{'` | no output | no output | yes |
| `rg -n '\.then\('` | no output | no output | yes |
| `rg -n 'await '` | test files only | test files only | yes |
| `rg -n '^export (function\|const) (get\|fetch\|load)[A-Z]'` | no output | no output | yes |
| `rg -n '^export (function\|const)' *.tsx` | sonner.tsx:6 only | sonner.tsx:6 only | yes |
| `rg -n '^export \{' *.tsx` count | 22 files | 22 files | yes |
| `rg -l 'import \* as React' *.tsx` count | 21 files | 21 files | yes |
| `rg -n "^import .* from '" *.tsx` (non-test) | sonner.tsx lines 1-2 only | sonner.tsx lines 1-2 only | yes |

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
    verifier_status: verified
    verifier_notes: "sonner.tsx line 6 reads `export function Toaster({ className, ...props }: ToasterProps)` exactly as cited; independent rg count confirms 22 other tsx source files use deferred export blocks; cited_code for accordion.tsx matches live file at lines 7 and 64 verbatim."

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
    verifier_status: verified
    verifier_notes: "sonner.tsx lines 1-2 match the cited_code exactly; rg re-run scoped to non-test tsx files confirms no other source file uses single-quote imports; accordion.tsx import lines match cited_code verbatim."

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
    verifier_status: verified
    verifier_notes: "skeleton.tsx line 1 contains only `import { cn } from \"@/lib/utils\"` (no React import), and line 3 uses `React.ComponentProps<\"div\">` exactly as cited; sonner.tsx line 4 uses `React.ComponentProps<typeof SonnerToaster>` with no React import present; rg confirms exactly 21 source tsx files include the React namespace import."
```

## Out-of-Scope Observations

None beyond what the finder recorded. The pre-filter produced no candidates from the three primary commands; supplementary scans confirmed the three findings above and no additional divergence patterns were detected.

## Coverage Gaps

The primary pre-filter commands (try/catch, .then(), await, naming-convention) returned zero source-file candidates, consistent with the finder's report. No unaddressed candidates were produced by the pre-filter. The supplementary scans were exhaustive across the 23 source files in the area. No coverage gaps identified.
