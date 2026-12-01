# Verifier Handoff: inconsistent-patterns — components-ui

area: components-ui
category: inconsistent-patterns
audit: 2026-06-12-1
area_path: src/components/ui/
verifier_agent: audit-verifier (2026-06-12-1 dispatch)
finder_file: .context/praxis/audit/2026-06-12-1/areas/components-ui/handoffs/finder-inconsistent-patterns.md
working_tree_at_start: clean

## Verification Summary

- Total findings in finder output: 3
- Verified: 3
- Contradicted: 0
- Uncertain: 0
- Coverage gaps noted: 0

All three findings were confirmed by re-running the deterministic pre-filter commands and by reading the cited source files directly. LSP findReferences for finding 1 was re-run and matched the finder's cited result exactly.

## Pre-filter Re-run Results

All three primary pre-filter commands from the catalogue were re-run against `src/components/ui/`:

- `rg -n 'try \{' src/components/ui/` → no output (matches finder)
- `rg -n '\.then\(' src/components/ui/` → no output (matches finder)
- `rg -n '^export (function|const) (get|fetch|load)[A-Z]' src/components/ui/` → no output (matches finder)
- `rg -n 'await ' src/components/ui/ -g '*.tsx'` (non-test) → no output (matches finder)

No candidates surfaced by the primary pre-filter for the source file set. The supplementary scan results were re-run and confirmed.

## Verified Findings

```yaml
findings:

  - finding_id: "components-ui-inconsistent-patterns-1"
    file: src/components/ui/sonner.tsx
    line: 6
    category: inconsistent-patterns
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n '^export function\\b' src/components/ui/ -g '*.tsx'"
          result: "src/components/ui/sonner.tsx:6:export function Toaster({ className, ...props }: ToasterProps)"
        - tool: rg
          command: "rg -n '^export \\{' src/components/ui/ -g '*.tsx' (non-test)"
          result: "22 files use deferred export { } block: accordion.tsx, button.tsx, calendar.tsx, checkbox.tsx, combobox-select.tsx, dialog.tsx, input.tsx, label.tsx, multi-select.tsx, popover.tsx, radio-group.tsx, search-combobox.tsx, select.tsx, skeleton.tsx, slider.tsx, switch.tsx, tabs.tsx, textarea.tsx, time-picker.tsx, toggle-group.tsx, toggle.tsx, tooltip.tsx"
        - tool: lsp
          command: "findReferences src/components/ui/sonner.tsx:6:17 (Toaster)"
          result: "6 references across 3 files — src/components/ui/sonner.tsx:6, src/App.tsx:19, src/App.tsx:201, src/components/ui/sonner.test.tsx:4, sonner.test.tsx:12, sonner.test.tsx:21"
      cited_code: |
        # sonner.tsx line 6 (inline export function — divergent)
        export function Toaster({ className, ...props }: ToasterProps) {
          return (...)
        }

        # accordion.tsx lines 7–11 (representative of 22-file consensus pattern)
        function Accordion({ ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
          return <AccordionPrimitive.Root data-slot="accordion" {...props} />
        }
        ...
        export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
      references: []
    what: "sonner.tsx uses inline `export function` at the declaration site while all 22 other source files in src/components/ui/ use deferred `export { ... }` blocks."
    why: "Convention divergence across equivalent-context files (all are shadcn UI primitives sharing the same structural purpose) means a contributor cannot infer the canonical export pattern from the existing set."
    suggested_direction: "Align sonner.tsx export style with the deferred-export-block pattern used by all sibling primitives."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "rg re-run confirmed sonner.tsx:6 is the sole `export function` declaration in the area; all 22 other non-test source files use deferred `export { }` blocks (confirmed by rg -n '^export \\{' returning 22 distinct files). LSP findReferences re-run at sonner.tsx:6:17 returned exactly 6 references across 3 files (declaration site, App.tsx:19, App.tsx:201, and 3 test-file sites), matching the finder's cited result."

  - finding_id: "components-ui-inconsistent-patterns-2"
    file: src/components/ui/sonner.tsx
    line: 1-2
    category: inconsistent-patterns
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n \"^import .* from '\" src/components/ui/ -g '*.tsx' (non-test)"
          result: |
            src/components/ui/sonner.tsx:1:import { Toaster as SonnerToaster } from 'sonner'
            src/components/ui/sonner.tsx:2:import { cn } from '@/lib/utils'
        - tool: rg
          command: "rg -c 'from \"' src/components/ui/ -g '*.tsx' (non-test) | sum"
          result: "83 double-quote import statements across 22 files; 0 single-quote imports outside sonner.tsx"
      cited_code: |
        # sonner.tsx lines 1-2 (single-quote imports — divergent)
        import { Toaster as SonnerToaster } from 'sonner'
        import { cn } from '@/lib/utils'

        # accordion.tsx lines 1-5 (representative double-quote consensus)
        import * as React from "react"
        import { ChevronDownIcon } from "lucide-react"
        import { Accordion as AccordionPrimitive } from "radix-ui"

        import { cn } from "@/lib/utils"
      references: []
    what: "sonner.tsx uses single-quote string delimiters in all import statements while every other source file in src/components/ui/ uses double-quote string delimiters."
    why: "Import quote style is a low-signal but visible convention; a lone divergence in one file is a reliable marker of a generation cycle or authoring context different from the rest of the primitives, and it raises ambiguity for future additions."
    suggested_direction: "Normalise sonner.tsx import quotes to double-quote style to match all sibling primitives."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "rg re-run confirmed sonner.tsx lines 1-2 are the sole single-quote import statements across all 23 non-test source files; rg -c 'from \"' over non-test tsx files summed to exactly 83, all outside sonner.tsx. Live file read confirmed the cited_code matches exactly."

  - finding_id: "components-ui-inconsistent-patterns-3"
    file: src/components/ui/skeleton.tsx
    line: 1-3
    category: inconsistent-patterns
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'import \\* as React' src/components/ui/ -g '*.tsx' (non-test)"
          result: |
            21 source files include the import: accordion.tsx, button.tsx, calendar.tsx,
            checkbox.tsx, combobox-select.tsx, dialog.tsx, input.tsx, label.tsx,
            multi-select.tsx, popover.tsx, radio-group.tsx, search-combobox.tsx,
            select.tsx, slider.tsx, switch.tsx, tabs.tsx, textarea.tsx,
            time-picker.tsx, toggle-group.tsx, toggle.tsx, tooltip.tsx.
            skeleton.tsx and sonner.tsx do not appear in this list.
        - tool: lsp
          command: "findReferences src/components/ui/skeleton.tsx:3:47 (React.ComponentProps)"
          result: "Not run — component props type annotation is not a referable declaration site; absence of React import confirmed by file read and rg cross-check."
      cited_code: |
        # skeleton.tsx lines 1-3 (no React import — divergent; uses React.ComponentProps at line 3)
        import { cn } from "@/lib/utils"

        function Skeleton({ className, ...props }: React.ComponentProps<"div">) {

        # accordion.tsx lines 1-2 (representative — imports React namespace and uses React.ComponentProps)
        import * as React from "react"
        ...
        function Accordion({ ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
      references:
        - "src/components/ui/sonner.tsx:4 — also omits React import and uses React.ComponentProps<typeof SonnerToaster>"
    what: "skeleton.tsx (and sonner.tsx) omit `import * as React from \"react\"` while using `React.ComponentProps<...>` in their component signatures, diverging from the 21-file consensus that includes the explicit namespace import."
    why: "The omission works under the project's `react-jsx` JSX transform (tsconfig.app.json) but is structurally inconsistent with the rest of the file set; a contributor scanning the layer cannot tell whether the React namespace import is required, creating ambiguity for future shadcn generations or manual additions."
    suggested_direction: "Add `import * as React from \"react\"` to skeleton.tsx and sonner.tsx to match the import pattern used by all sibling primitives."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "rg re-run confirmed exactly 21 non-test source files contain `import * as React from \"react\"`; skeleton.tsx and sonner.tsx are the only two absent from that list. Live reads of both files confirmed neither contains the React namespace import while both use `React.ComponentProps<...>`. textarea.tsx (also uses React.ComponentProps) was confirmed to include the import at line 1. Baseline lint.txt and type-check.txt are both clean, consistent with the finder's note that the react-jsx transform makes the omission type-safe."
```

## Coverage Gaps

None. The primary pre-filter commands returned zero candidates for source files; no unaddressed candidates were produced. The supplementary scans were reproduced and produced the same findings as the finder. No coverage gaps to report.
