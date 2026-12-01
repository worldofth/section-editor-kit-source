# Vertical Synthesis — components-ui

**Area path:** `src/components/ui/`
**Audit:** 2026-06-11-1
**Recon plan reference:** `.context/praxis/audit/2026-06-11-1/recon-plan.yaml` (area: components-ui, effort: low)
**Total verified findings across all categories:** 8
**Severity distribution:** 0 critical, 0 high, 8 medium-or-below (all 8 are low severity)
**Confidence distribution:** 7 high-confidence, 1 medium-confidence

---

## Per-Category Sections

### dead-code

**Verified findings:** 5 | **Severity distribution:** 5 low (1 medium-confidence, 4 high-confidence)

The five verified findings are distributed across three files: `toggle.tsx`, `dialog.tsx`, and `popover.tsx`/`select.tsx`. The most structurally significant is `components-ui-dead-code-4` (`areas/components-ui/handoffs/verifier-dead-code.md`), which surfaces four simultaneously dead sub-primitive exports from `popover.tsx` — the largest single-file cluster in the category. Finding `components-ui-dead-code-5` (`areas/components-ui/handoffs/verifier-dead-code.md`) surfaces three dead exports in `select.tsx`, a heavily-used component with seven active consumers, all of which import the same narrow five-symbol subset. Finding `components-ui-dead-code-3` (`areas/components-ui/handoffs/verifier-dead-code.md`) carries medium confidence: `DialogClose` is a dead export with zero external callers, but it adds a `data-slot` attribute that could legitimately serve future custom-close-button composition outside `DialogContent`.

Verifier noted no coverage gaps: the finder's exclusions (`DialogOverlay`, `DialogPortal`, `SelectScrollDownButton`, `SelectScrollUpButton`, `CalendarDayButton`, and props-interface type exports) were reviewed and found sound — all excluded candidates are internally load-bearing or conventional shadcn props surfaces.

### inconsistent-patterns

**Verified findings:** 3 | **Severity distribution:** 3 low, all high-confidence

All three verified findings are concentrated in a single file: `sonner.tsx`. Finding `components-ui-inconsistent-patterns-1` (`areas/components-ui/handoffs/verifier-inconsistent-patterns.md`) documents that `sonner.tsx` uses an inline `export function` declaration while all 22 other source files in the area use a deferred `export { }` block. Finding `components-ui-inconsistent-patterns-2` (`areas/components-ui/handoffs/verifier-inconsistent-patterns.md`) documents that `sonner.tsx` is the sole file using single-quote import delimiters against a 22-file double-quote consensus. Finding `components-ui-inconsistent-patterns-3` (`areas/components-ui/handoffs/verifier-inconsistent-patterns.md`) surfaces that `skeleton.tsx` and `sonner.tsx` omit `import * as React from "react"` while using `React.ComponentProps<...>` in their component signatures, diverging from the 21-file consensus that includes the explicit namespace import.

The verifier ran all primary pre-filter commands (try/catch, .then(), await, naming-convention scans) and confirmed zero additional source-file candidates. No coverage gaps identified.

---

## Structural Patterns

**Pattern 1 — Shadcn generation-batch isolation as the root cause for both categories.**
The inconsistent-patterns findings (`components-ui-inconsistent-patterns-1`, `-2`, `-3` in `areas/components-ui/handoffs/verifier-inconsistent-patterns.md`) and the dead-code findings (`components-ui-dead-code-1` through `-5` in `areas/components-ui/handoffs/verifier-dead-code.md`) share a common explanation: each shadcn primitive was generated independently and dropped into the codebase without a normalisation pass. `sonner.tsx` was generated in a different authoring context (or with different CLI defaults) and never aligned to the 22-file consensus it joined; `toggle.tsx`, `dialog.tsx`, `popover.tsx`, and `select.tsx` were generated with their full shadcn API surfaces intact, and the codebase adopted only a narrow subset of each. The two categories are therefore not independent problems — they are two observational facets of the same per-file generation-and-drop pattern.

**Pattern 2 — Dead-code clustering in files with wider shadcn API surfaces, not in core primitives.**
The four files with dead exports (`toggle.tsx`, `dialog.tsx`, `popover.tsx`, `select.tsx`) are all shadcn primitives that expose compositional sub-components (Trigger, Anchor, Group, Label, Separator, Header, Title, Description) that the project's field-component layer does not use. By contrast, simpler primitives like `button.tsx`, `input.tsx`, `label.tsx`, `checkbox.tsx` carry no dead exports. This distribution reflects a project-usage pattern: the codebase adopts the primary interaction component from each shadcn module (Select, Popover, Dialog) but not the compositional building blocks — findings `components-ui-dead-code-4` and `components-ui-dead-code-5` (`areas/components-ui/handoffs/verifier-dead-code.md`) are the clearest evidence of this.

**Pattern 3 — Low-churn baseline correlates with accumulated but benign debt.**
The git log shows no `src/components/ui/` commits since `[pa-5-1]` (Sonner installation) and earlier wf/fr-phase work. The most recent significant authoring in this layer was the Sonner addition (`[pa-5-1]`) and the `ToggleGroup` installation (`[fr-4-2]`). The absence of churn since those phases means the area has been stable — but also that the inconsistency in `sonner.tsx` (findings `components-ui-inconsistent-patterns-1` through `-3`) has persisted since its introduction without a normalisation sweep. The low-churn status both explains the finding density (accumulation without correction) and bounds the risk (no active regressions).

---

## Area-Level Narrative

`src/components/ui/` is a low-churn, low-complexity layer of 23 shadcn-derived UI primitives that presents 8 verified low-severity findings across two categories. All findings are low severity and the layer passes type-check and lint cleanly. The dead-code findings (5 findings in 4 files) reflect a consistent pattern across the layer: shadcn primitives were installed with their full compositional API surfaces, but the codebase adopts only a narrow primary-component subset from each, leaving sub-primitives (Trigger, Anchor, Group, Label, Separator, Header, Title, Description) as dead exports with zero external callers. The inconsistent-patterns findings (3 findings, all in `sonner.tsx` plus one shared with `skeleton.tsx`) trace to a generation-batch isolation: `sonner.tsx` was added without alignment to the 22-file conventions already established in the layer (deferred export block, double-quote imports, explicit React namespace import). Together the findings paint a picture of maintenance debt that is structurally minor — low severity, no regressions, clean static analysis — but would benefit from a single normalisation pass at the next planned touch to this layer.

---

## Out-of-Scope Observations

None identified during synthesis. All structural observations above are grounded in verified findings; no additional candidates were surfaced during reading that no verifier file covers.
