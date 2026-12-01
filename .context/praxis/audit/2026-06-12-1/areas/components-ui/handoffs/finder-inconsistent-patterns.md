# Finder Handoff: inconsistent-patterns — components-ui

area: components-ui
category: inconsistent-patterns
audit: 2026-06-12-1
area_path: src/components/ui/
finder_agent: audit-finder (2026-06-12-1 dispatch)
working_tree_at_start: clean (git status confirms no uncommitted src/ changes; last source commit predates this audit run)

## Pre-filter Output

### Error-handling sites (try/catch)
```
rg -n 'try \{' src/components/ui/
```
Result: no output — zero try/catch sites in the area.

### Async-flow sites (.then())
```
rg -n '\.then\(' src/components/ui/
```
Result: no output — zero `.then()` Promise chain sites in the area.

### Async-flow sites (await)
```
rg -n 'await ' src/components/ui/
```
Result: matches in `search-combobox.test.tsx` and `sonner.test.tsx` only — all test files; excluded per "Do NOT flag" rule (do not flag test files for inconsistency with source files).

### Naming-convention sites
```
rg -n '^export (function|const) (get|fetch|load)[A-Z]' src/components/ui/
```
Result: no output — zero retrieval-function exports with `get`/`fetch`/`load` prefix in the area.

The three primary pre-filter commands returned zero candidates for source files. Per the catalogue entry, this area (shadcn-derived UI primitives) is not expected to surface error-handling or async-flow inconsistencies. A supplementary judgment pass was applied to the full 23-file source set to surface structural divergence patterns consistent with the dispatch context.

## Supplementary Scan Results

### Export style scan
```
rg -n '^export function\b' src/components/ui/ -g '*.tsx'  (non-test)
```
- 1 source file (`sonner.tsx` line 6) uses inline `export function Toaster(...)` at the declaration site.
- All other 22 non-test source files declare functions without `export` on the declaration, then re-export via a deferred `export { ... }` block at the end of the file.

### React namespace import scan
```
rg -n 'import \* as React' src/components/ui/ -g '*.tsx'  (non-test)
```
- 21 source files include `import * as React from "react"`.
- 2 source files (`skeleton.tsx`, `sonner.tsx`) omit this import while using `React.ComponentProps<...>` in component signatures, relying on the ambient type resolution provided by the `react-jsx` JSX transform configured in `tsconfig.app.json`.

### Import quote style scan
```
rg -n "^import .* from '" src/components/ui/ -g '*.tsx'  (non-test)
```
- All 22 non-test source files except `sonner.tsx` use double-quote string delimiters throughout import statements (83 total double-quote imports).
- `sonner.tsx` alone uses single-quote string delimiters in both of its import statements (lines 1–2).

## Findings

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
          command: "rg -n \"^import .* from '\" src/components/ui/ -g '*.tsx' (non-test)"
          result: |
            src/components/ui/sonner.tsx:1:import { Toaster as SonnerToaster } from 'sonner'
            src/components/ui/sonner.tsx:2:import { cn } from '@/lib/utils'
        - tool: rg
          command: "rg -n '\"from \"' src/components/ui/ -g '*.tsx' (non-test) | wc -l"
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
    verifier_status:
    verifier_notes:
```

## Notes

The three primary pre-filter commands from the catalogue (try/catch, .then(), naming conventions) returned zero candidates for non-test source files in `src/components/ui/`. This is consistent with the previous audit run (2026-06-11-1), which found the same result. The three findings above were surfaced by supplementary judgment-pass scans applied to the full source file set — all are inter-file divergence findings, not intra-file inconsistencies.

All three findings were also present in the 2026-06-11-1 audit. No source code changes have landed since that audit (git-log-recent.txt and git-stat-recent.txt confirm no src/ changes between e110c6d0 and the current HEAD). The LSP server was available and used to confirm the reference count for `Toaster` (finding 1); it was not needed for findings 2 and 3, which are import-style divergences confirmed deterministically by rg.

The findings in this run are backed by LSP evidence where applicable (finding 1: `findReferences` on `Toaster`) and by deterministic rg evidence for findings 2 and 3.

## Out-of-Scope Observations

- `combobox-select.tsx`, `multi-select.tsx`, `search-combobox.tsx`, and `time-picker.tsx` have Props interfaces exported in two different styles: `time-picker.tsx` and `search-combobox.tsx` use inline `export interface TimePickerProps` / `export interface SearchComboboxProps`, while `combobox-select.tsx` and `multi-select.tsx` declare non-exported interfaces and re-export them at the bottom via `export type { ... }`. LSP confirms none of these interfaces are imported externally outside `src/components/ui/` (0 external references). Given that the inconsistency is entirely intra-area and the interfaces are not externally consumed, this does not rise to an inter-file inconsistency finding under the category's criteria (equivalent-context files for this layer are shadcn-generated primitives, not project-authored components with exported Props APIs). Recorded for human review.
- The baseline lint and type-check outputs are both clean; the React-omission pattern in `skeleton.tsx` and `sonner.tsx` is not flagged by the linter or type-checker because the `@types/react` ambient declaration makes `React.ComponentProps` available globally under the `react-jsx` transform.
